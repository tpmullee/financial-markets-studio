![tests](https://img.shields.io/github/actions/workflow/status/tpmullee/fin-markets-lab/ci.yml?branch=main)
![python](https://img.shields.io/badge/python-3.12-blue)

# Fin Markets Lab

Fin Markets Lab is a personal quantitative playground under the broader **EDGE Lab**.
It combines a FastAPI service and a Next.js dashboard to experiment with market
data, regime signals, and simple backtests that are easy to show to executives.

## What it does

- Pulls historical OHLCV data (e.g. via Yahoo Finance) and stores it in a local
  DuckDB cache for fast, repeatable demos.
- Computes features and regime labels (trend / volatility buckets) for a single
  asset.
- Runs a volatility-targeted long/flat strategy and returns equity curves and
  summary metrics.
- Produces rolling Sharpe and drawdown windows for executive-friendly risk views.
- Accepts CSV uploads and registers them as `CUSTOM:<name>` so custom series can
  be used everywhere.
- Exposes a small web UI with tiles like “Edge Exchange”, “Regime Intelligence”,
  “Edge API Lab”, and “Data Fabric” that exercise the API.
- Adds an experimental **markets lab**:
  - Simple in-memory matching engine with dropcopy WebSocket.
  - Demo event AMM (LMSR).
  - FRED macro briefs, SEC 10‑K risk summaries, and Polygon NLQ → data bridge.
  - Alpaca paper account introspection.

## Repository layout

apps/
  api/           # FastAPI app (PoC routes + lab endpoints)
  web/           # Next.js dashboard (talks to the API)
components/      # Shared React components
data/
  market.duckdb  # DuckDB database used as the local cache
Dockerfile
docker-compose.yml
Makefile
pyproject.toml
README.md
The core quant logic is provided by a packages.finlab_core library
(data clients, DuckDB cache helpers, regime models, backtest engine).

Getting started
0. Prerequisites

Python 3.11 or 3.12

Node 20+ and npm (for the dashboard, optional)

make (optional but convenient)

1. Set up the Python environment

From the repo root:

python3.12 -m venv .venv       # or: python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate

pip install -U pip
pip install -e ".[dev]"        # or: pip install -e .


Ensure the packages.finlab_core package is available in this environment
(either included in the repo or installed separately).

Set environment variables for the lab features (optional but recommended):

export OPENAI_API_KEY="sk-..."          # required for OpenAI-powered routes
export POLYGON_API_KEY="..."           # for /polygon/nlq
export FRED_API_KEY="..."              # for /fred/series/brief
export SEC_USER_AGENT="email@domain"   # polite SEC EDGAR user agent
export ALPACA_KEY_ID="..."             # for /alpaca/account
export ALPACA_SECRET_KEY="..."


You can also put these in a .env file when using Docker/compose.

2. Run the FastAPI backend

Directly with uvicorn:

PYTHONPATH=. uvicorn apps.api.main:app --reload --port 8000


Or, using the Makefile:

make dev   # environment setup (once)
make run   # starts apps.api.main:app on port 8000


Now you can browse:

Swagger UI: http://127.0.0.1:8000/docs

Health check: http://127.0.0.1:8000/health

Primary PoC endpoints

GET /poc/regime/backtest – regime strategy with volatility targeting.

GET /poc/regime/equity – strategy equity curve and metrics.

GET /poc/alpha/rolling – rolling Sharpe and drawdown.

GET /poc/preset/regime – fetch preset regime configurations.

POST /poc/data/upload – upload OHLCV CSV; becomes CUSTOM:<name> across endpoints.

Lab endpoints (new)

Matching engine + dropcopy:

POST /exch/engine/submit – submit market/limit orders into an in‑memory book.

WEBSOCKET /exch/ws/dropcopy – live execution feed.

Demo market stream:

WEBSOCKET /demo/ws/market – subscribe to synthetic ticks.

POST /demo/tick – push a synthetic tick to connected clients.

Event AMM:

POST /evt/amm/quote – LMSR quote / cost for yes/no markets.

Macro & filings:

GET /fred/series/brief – FRED series observations + OpenAI macro brief.

GET /sec/10k/risks – fetch latest 10‑K for a CIK and summarize key risks.

Market data bridge:

GET /polygon/nlq – natural-language query → Polygon aggregate bars.

Brokerage:

GET /alpaca/account – Alpaca paper trading account snapshot.

3. Run the Next.js dashboard (optional)
cd apps/web
npm install
npm run dev


By default, the dashboard runs on http://localhost:3000
 and calls the API at
http://localhost:8000
. You can override this with NEXT_PUBLIC_API_BASE in
apps/web/.env.local if needed.

4. Data storage

Historic and uploaded data are stored in data/market.duckdb. Deleting this
file resets the cache completely.

5. Docker

You can run just the API via Docker/Compose:

# Build the image
docker compose build api

# Run the API
docker compose up api


The API will be available at http://localhost:8000
 and uses apps.api.main:app
as the entrypoint.

6. Disclaimer

This repository is for personal R&D, education, and demos only. It is not
investment advice and is not intended for live trading or production use.