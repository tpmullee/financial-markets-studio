# apps/api/clients/fred_client.py
import os
from typing import Any, Dict, List

import httpx


class FREDClient:
    """Thin async wrapper around the FRED `series/observations` endpoint."""

    def __init__(self) -> None:
        self.key = os.getenv("FRED_API_KEY")

    async def series(self, series_id: str, limit: int = 12) -> List[Dict[str, Any]]:
        if not self.key:
            raise RuntimeError("FRED_API_KEY environment variable is not set")

        async with httpx.AsyncClient(timeout=20) as client:
            r = await client.get(
                "https://api.stlouisfed.org/fred/series/observations",
                params={
                    "series_id": series_id,
                    "api_key": self.key,
                    "file_type": "json",
                    "sort_order": "desc",
                    "limit": limit,
                },
            )
            r.raise_for_status()
            payload = r.json()
            return payload.get("observations", [])
