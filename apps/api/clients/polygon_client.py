# apps/api/clients/polygon_client.py
import os
from typing import Any, Dict, List

import httpx


class PolygonClient:
    """Minimal async client for Polygon.io aggregates (bars) API."""

    def __init__(self) -> None:
        self.key = os.getenv("POLYGON_API_KEY")

    async def bars(
        self,
        symbol: str,
        start: str,
        end: str,
        timespan: str = "day",
        multiplier: int = 1,
    ) -> List[Dict[str, Any]]:
        """
        Fetch aggregate bars for a symbol between `start` and `end`.

        Args:
            symbol: Ticker symbol, e.g. "AAPL".
            start: Start date (YYYY-MM-DD).
            end: End date (YYYY-MM-DD).
            timespan: Aggregate timespan, default "day".
            multiplier: Aggregate window size, default 1.

        Returns:
            A list of raw bar dicts from Polygon's `results` field.
        """
        if not self.key:
            raise RuntimeError("POLYGON_API_KEY environment variable is not set")

        url = (
            f"https://api.polygon.io/v2/aggs/ticker/{symbol}/range/"
            f"{multiplier}/{timespan}/{start}/{end}"
        )
        async with httpx.AsyncClient(timeout=30.0) as client:
            r = await client.get(
                url,
                params={
                    "adjusted": "true",
                    "sort": "asc",
                    "limit": 50000,
                    "apiKey": self.key,
                },
            )
            r.raise_for_status()
            data = r.json()
            return data.get("results", []) or []
