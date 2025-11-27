# tests/test_regime.py
from packages.finlab_core.models.regime import compute_features, detect_regime
import pandas as pd

def test_regime_pipeline():
    df = pd.DataFrame({"date": pd.date_range("2024-01-01", periods=10, freq="D"),
                       "close": [100,101,102,100,99,101,103,104,103,105]})
    out = detect_regime(compute_features(df))
    assert "signal" in out.columns and len(out) == 10
