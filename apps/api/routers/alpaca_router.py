from fastapi import APIRouter
import os

import httpx

router = APIRouter()


@router.get("/alpaca/account")
async def acct():
    """
    Return the authenticated Alpaca (paper) trading account.

    Requires env vars:
      * ALPACA_KEY_ID
      * ALPACA_SECRET_KEY
    """
    base = "https://paper-api.alpaca.markets"
    headers = {
        "APCA-API-KEY-ID": os.getenv("ALPACA_KEY_ID", ""),
        "APCA-API-SECRET-KEY": os.getenv("ALPACA_SECRET_KEY", ""),
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        r = await client.get(f"{base}/v2/account", headers=headers)
        r.raise_for_status()
        return r.json()
