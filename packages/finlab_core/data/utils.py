from __future__ import annotations
import pandas as pd

EXPECTED = ["date","open","high","low","close","volume"]

def normalize_ohlcv_csv(content: bytes) -> pd.DataFrame:
    df = pd.read_csv(pd.io.common.BytesIO(content))
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]
    if "date" not in df.columns:
        for alt in ["timestamp","time","datetime"]:
            if alt in df.columns:
                df = df.rename(columns={alt: "date"})
                break
    if "close" not in df.columns:
        for alt in ["adj_close","adjclose","price","close_adj"]:
            if alt in df.columns:
                df["close"] = df[alt]; break
    keep = [c for c in EXPECTED if c in df.columns]
    if "date" not in keep or "close" not in keep:
        raise ValueError(f"CSV must include at least date & close. Got: {list(df.columns)}")
    df = df[keep].copy()
    df["date"] = pd.to_datetime(df["date"], errors="coerce").dt.strftime("%Y-%m-%d")
    return df.dropna(subset=["date","close"])
