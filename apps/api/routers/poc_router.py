from fastapi import APIRouter, Query, UploadFile, File
from fastapi.responses import JSONResponse
import pandas as pd

from packages.finlab_core.data.clients.yfinance_client import YFClient
from packages.finlab_core.data.storage.duckdb_cache import cache_read, cache_write, cache_drop
from packages.finlab_core.data.utils import normalize_ohlcv_csv
from packages.finlab_core.models.regime import compute_features, detect_regime

router = APIRouter()

# helpers
def _table_for_symbol(symbol: str) -> tuple[str, bool, str]:
    if symbol.upper().startswith("CUSTOM:"):
        name = symbol.split(":", 1)[1].strip().lower()
        return f"bars_custom_{name}", True, name
    return f"bars_{symbol.lower()}", False, ""

def _get_bars(symbol: str, start: str, end: str, refresh: bool):
    table, is_custom, _ = _table_for_symbol(symbol)
    if refresh and not is_custom:
        cache_drop(table)
    df = cache_read(table)
    if (df is None or df.empty) and not is_custom:
        df = YFClient().candles(symbol, start, end)
        cache_write(table, df)
    if df is None or df.empty:
        raise ValueError(f"No cached bars for {symbol}. Upload via /poc/data/upload or use a non-custom symbol.")
    return df

@router.get("/poc/regime/backtest")
def backtest(
    symbol: str = Query("SPY"),
    start: str = Query("2017-01-01"),
    end: str = Query("2025-11-01"),
    refresh: bool = Query(False),
    target_vol: float = Query(0.10, gt=0.0, le=0.5),
):
    try:
        df = _get_bars(symbol, start, end, refresh)
        df = compute_features(df); df = detect_regime(df)
        daily_target = target_vol / (252**0.5)
        vol = df["vol"].clip(lower=1e-6)
        weight = (daily_target / vol).clip(upper=3.0)
        pos = (df["signal"].clip(lower=0.0)) * weight
        strat_ret = pos * df["ret"]
        equity = (1.0 + strat_ret).cumprod()
        days = len(df)
        metrics = {
            "days": days,
            "cagr": (equity.iloc[-1]**(252.0/days) - 1.0) if days > 0 else 0.0,
            "sharpe": (252**0.5) * (strat_ret.mean() / (strat_ret.std(ddof=0) or 1e-12)) if days > 1 else 0.0,
            "max_drawdown": (equity / equity.cummax() - 1.0).min() if days > 0 else 0.0,
            "equity_end": float(equity.iloc[-1]) if days > 0 else 1.0,
            "last_signal": float(df["signal"].iloc[-1]) if days > 0 else 0.0,
            "last_vol": float(vol.iloc[-1]) if days > 0 else 0.0,
            "target_vol": target_vol,
        }
        sample = df.tail(5)[["date","close","regime","signal","vol","z"]].to_dict(orient="records")
        return {"ok": True, "symbol": symbol, "metrics": metrics, "sample": sample}
    except Exception as e:
        return JSONResponse(status_code=500, content={"ok": False, "error": str(e), "params": {"symbol": symbol}})

@router.get("/poc/regime/equity")
def equity(
    symbol: str = Query("SPY"),
    start: str = Query("2017-01-01"),
    end: str = Query("2025-11-01"),
    refresh: bool = Query(False),
    target_vol: float = Query(0.10, gt=0.0, le=0.5),
):
    try:
        df = _get_bars(symbol, start, end, refresh)
        df = compute_features(df); df = detect_regime(df)
        daily_target = target_vol / (252**0.5)
        vol = df["vol"].clip(lower=1e-6)
        weight = (daily_target / vol).clip(upper=3.0)
        pos = (df["signal"].clip(lower=0.0)) * weight
        strat_ret = pos * df["ret"]
        equity = (1.0 + strat_ret).cumprod()
        out = pd.DataFrame({"date": df["date"], "equity": equity})
        return {"ok": True, "symbol": symbol, "points": out.tail(2000).to_dict(orient="records")}
    except Exception as e:
        return JSONResponse(status_code=500, content={"ok": False, "error": str(e)})

@router.get("/poc/alpha/rolling")
def rolling(
    symbol: str = Query("SPY"),
    start: str = Query("2017-01-01"),
    end: str = Query("2025-11-01"),
    window: int = Query(60, ge=20, le=252),
):
    try:
        df = _get_bars(symbol, start, end, refresh=False)
        df = compute_features(df)
        r = df["ret"].fillna(0.0)
        roll_mean = r.rolling(window).mean()
        roll_std = r.rolling(window).std(ddof=0).replace(0, pd.NA)
        roll_sharpe = (roll_mean / roll_std) * (252**0.5)
        px = df["close"].astype(float)
        dd = (px / px.cummax()) - 1.0
        out = pd.DataFrame({"date": df["date"], "rolling_sharpe": roll_sharpe, "drawdown": dd}).dropna()
        return {"ok": True, "symbol": symbol, "points": out.tail(2000).to_dict(orient="records")}
    except Exception as e:
        return JSONResponse(status_code=500, content={"ok": False, "error": str(e)})

PRESETS = {
    "conservative": {"z_thresh": 1.5, "span_fast": 30, "span_slow": 90, "target_vol": 0.08},
    "balanced":     {"z_thresh": 1.0, "span_fast": 20, "span_slow": 60, "target_vol": 0.10},
    "aggressive":   {"z_thresh": 0.5, "span_fast": 10, "span_slow": 30, "target_vol": 0.15},
}
@router.get("/poc/preset/regime")
def preset(name: str = Query("balanced")):
    cfg = PRESETS.get(name.lower())
    if not cfg:
        return JSONResponse(status_code=404, content={"ok": False, "error": f"Unknown preset {name}"})
    return {"ok": True, "name": name, "config": cfg}

@router.post("/poc/data/upload")
async def upload_csv(name: str = Query(..., description="identifier, used as CUSTOM:<name>"), file: UploadFile = File(...)):
    try:
        content = await file.read()
        df = normalize_ohlcv_csv(content)
        table = f"bars_custom_{name.lower()}"
        cache_drop(table)
        cache_write(table, df)
        return {"ok": True, "table": table, "rows": len(df), "columns": list(df.columns)}
    except Exception as e:
        return JSONResponse(status_code=400, content={"ok": False, "error": str(e)})
