# apps/api/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import (
    poc_router,
    exchange_engine_router,
    sec_edgar_router,
    fred_router,
    event_amm_router,
    alpaca_router,
    ws_sim_router,
    polygon_router,
    dropcopy_router,
)

app = FastAPI(title="Fin Markets Lab", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core POC routes (existing)
app.include_router(poc_router.router)

# Supplemental “lab” functionality
app.include_router(exchange_engine_router.router)
app.include_router(sec_edgar_router.router)
app.include_router(fred_router.router)
app.include_router(event_amm_router.router)
app.include_router(alpaca_router.router)
app.include_router(ws_sim_router.router)
app.include_router(polygon_router.router)
app.include_router(dropcopy_router.router)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "routers": [
            "poc",
            "exchange_engine",
            "sec_edgar",
            "fred",
            "event_amm",
            "alpaca",
            "ws_sim",
            "polygon",
            "dropcopy",
        ],
    }
