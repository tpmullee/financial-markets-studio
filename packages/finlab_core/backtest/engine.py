# packages/finlab_core/backtest/engine.py
from __future__ import annotations
import pandas as pd
from ..models.risk import sharpe, max_drawdown, cagr

def run_backtest(df: pd.DataFrame, signal_col="signal", ret_col="ret", vol_col="vol") -> dict:
    # position sizing: target 10% annualized vol
    target_ann_vol = 0.10
    daily_target = target_ann_vol / (252**0.5)
    weight = (daily_target / (df[vol_col].clip(lower=1e-6))).clip(upper=3.0)
    pos = (df[signal_col].clip(lower=0.0)) * weight  # long/flat
    strat_ret = pos * df[ret_col]
    equity = (1.0 + strat_ret).cumprod()
    days = len(df)
    return {
        "days": days,
        "cagr": cagr(equity, days),
        "sharpe": sharpe(strat_ret),
        "max_drawdown": max_drawdown(equity),
        "last_signal": df[signal_col].iloc[-1],
        "last_vol": float(df[vol_col].iloc[-1]),
        "equity_end": float(equity.iloc[-1]),
    }
