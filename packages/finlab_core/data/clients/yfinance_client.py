from __future__ import annotations
import pandas as pd
import datetime as dt
import yfinance as yf

def _normalize_cols(df: pd.DataFrame) -> pd.DataFrame:
    # Handle MultiIndex frames some tickers return
    if isinstance(df.columns, pd.MultiIndex):
        try:
            df = df.droplevel(1, axis=1)
        except Exception:
            df.columns = [c[0] if isinstance(c, tuple) else c for c in df.columns]

    # Bring index out and THEN standardize names
    df = df.reset_index()  # typically creates a 'Date' column
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]

    # Unify close
    if "close" not in df.columns:
        if "adj_close" in df.columns:
            df["close"] = df["adj_close"]
        elif "adjclose" in df.columns:
            df["close"] = df["adjclose"]
        else:
            raise ValueError(f"Downloaded data missing close column. Columns: {list(df.columns)}")

    # Keep standard OHLCV if present
    keep = [c for c in ["date", "open", "high", "low", "close", "volume"] if c in df.columns]
    df = df[keep]

    # Ensure ISO date string
    if "date" in df.columns:
        df["date"] = pd.to_datetime(df["date"], errors="coerce").dt.strftime("%Y-%m-%d")
    else:
        # Some exotic frames don't include date—synthesize row index
        df["date"] = pd.RangeIndex(start=0, stop=len(df)).astype(str)

    return df

class YFClient:
    def candles(self, symbol: str, start: str, end: str) -> pd.DataFrame:
        s = dt.datetime.fromisoformat(start)
        e = dt.datetime.fromisoformat(end)

        df = yf.download(
            symbol, start=s, end=e,
            interval="1d", progress=False, auto_adjust=True, threads=False
        )

        if df is None or df.empty:
            df = yf.download(symbol, period="max", interval="1d",
                             progress=False, auto_adjust=True, threads=False)
            if isinstance(df.index, pd.DatetimeIndex):
                df = df.loc[(df.index >= s) & (df.index <= e)]

        if df is None or df.empty:
            raise ValueError(f"No data for {symbol} in {start}..{end}")

        return _normalize_cols(df)
