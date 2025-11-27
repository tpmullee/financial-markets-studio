# packages/finlab_core/models/regime.py
from __future__ import annotations
import numpy as np
import pandas as pd

def compute_features(df: pd.DataFrame, span_fast=20, span_slow=60) -> pd.DataFrame:
    df = df.copy()
    df["ret"] = np.log(df["close"]).diff().fillna(0.0)
    df["vol"] = df["ret"].ewm(span=span_fast, adjust=False).std().bfill()
    df["trend_fast"] = df["close"].ewm(span=span_fast, adjust=False).mean()
    df["trend_slow"] = df["close"].ewm(span=span_slow, adjust=False).mean()
    df["trend_slope"] = df["trend_fast"].pct_change().fillna(0.0)
    return df

def detect_regime(df: pd.DataFrame, z_thresh=1.0) -> pd.DataFrame:
    df = df.copy()
    # Z-score breakout on returns vs EWMA vol
    z = df["ret"] / (df["vol"].replace(0, np.nan))
    z = z.replace([np.inf, -np.inf], np.nan).fillna(0.0)
    # Long if trend is up and z positive enough; flat otherwise (risk-aware)
    df["signal"] = ((df["trend_fast"] > df["trend_slow"]) & (z > z_thresh)).astype(float)
    df["z"] = z
    # Regime classification (bull / bear / chop)
    conds = [
        (df["trend_fast"] > df["trend_slow"]) & (df["vol"] < df["vol"].median()),
        (df["trend_fast"] < df["trend_slow"]) & (df["vol"] >= df["vol"].median()),
    ]
    df["regime"] = np.select(conds, ["bull","bear"], default="chop")
    return df
