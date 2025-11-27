PYTHON ?= python3.12
VENV   ?= .venv
PIP    := $(VENV)/bin/pip
UVICORN:= $(VENV)/bin/uvicorn

.PHONY: dev run test lint fmt clean

dev:
	$(PYTHON) -m venv $(VENV)
	$(VENV)/bin/pip install -U pip
	$(PIP) install -e ".[dev]"

run:
	PYTHONPATH=. $(UVICORN) apps.api.main:app --reload --port 8000

test:
	$(VENV)/bin/pytest

lint:
	$(VENV)/bin/ruff check .

fmt:
	$(VENV)/bin/ruff check . --fix

clean:
	rm -rf $(VENV) .pytest_cache .mypy_cache
	find . -name "__pycache__" -type d -exec rm -rf {} +
