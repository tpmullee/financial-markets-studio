# packages/finlab_core/workflows/regime_graph.py
from __future__ import annotations
from langgraph.graph import StateGraph, END
from typing import TypedDict, Literal
import pandas as pd

class RegimeState(TypedDict):
    symbol: str
    start: str
    end: str
    data: pd.DataFrame | None
    result: dict | None

def build_graph(fetch_fn, features_fn, detect_fn, backtest_fn):
    g = StateGraph(RegimeState)

    def fetch(state: RegimeState):
        df = fetch_fn(state["symbol"], state["start"], state["end"])
        return {"data": df}
    def features(state: RegimeState):
        return {"data": features_fn(state["data"])}
    def detect(state: RegimeState):
        return {"data": detect_fn(state["data"])}
    def backtest(state: RegimeState):
        from ..backtest.engine import run_backtest
        return {"result": run_backtest(state["data"])}

    g.add_node("fetch", fetch)
    g.add_node("features", features)
    g.add_node("detect", detect)
    g.add_node("backtest", backtest)

    g.set_entry_point("fetch")
    g.add_edge("fetch", "features")
    g.add_edge("features", "detect")
    g.add_edge("detect", "backtest")
    g.add_edge("backtest", END)
    return g.compile()
