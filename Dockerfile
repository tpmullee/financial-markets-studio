# Backend-only image for Fin Markets Lab
FROM python:3.12-slim AS base

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

# System deps (optional: gcc, etc., if lxml wheels are not available on your platform)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
 && rm -rf /var/lib/apt/lists/*

# Copy project metadata first (for better caching)
COPY pyproject.toml README.md ./

# Copy source code
COPY packages ./packages
COPY apps ./apps
COPY data ./data

# Install project
RUN pip install --upgrade pip \
 && pip install -e .

EXPOSE 8000

CMD ["uvicorn", "apps.api.main:app", "--host", "0.0.0.0", "--port", "8000"]
