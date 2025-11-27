# packages/finlab_core/models/risk.py
from __future__ import annotations
import numpy as np
import pandas as pd

def sharpe(returns: pd.Series, rf: float = 0.0) -> float:
    r = returns - rf/252.0
    if r.std(ddof=0) == 0: return 0.0
    return np.sqrt(252) * r.mean() / r.std(ddof=0)

def max_drawdown(equity: pd.Series) -> float:
    roll_max = equity.cummax()
    dd = equity/roll_max - 1.0
    return dd.min()

def cagr(equity: pd.Series, days: int) -> float:
    if days <= 0: return 0.0
    return equity.iloc[-1]**(252.0/days) - 1.0
