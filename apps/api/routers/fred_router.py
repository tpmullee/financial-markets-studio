from fastapi import APIRouter, Query

from ..clients.fred_client import FREDClient
from ..openai_utils import client

router = APIRouter()


@router.get("/fred/series/brief")
async def series_brief(series_id: str = Query("CPIAUCSL")):
    """
    Return the latest observations plus a natural‑language macro brief.

    The brief is generated via OpenAI (gpt‑4o‑mini) from the most recent
    observations for the requested FRED series.
    """
    observations = await FREDClient().series(series_id)
    latest = observations[:6]

    prompt = (
        f"Provide a plain‑English macro brief for FRED series {series_id} "
        f"with investor implications, 4 concise bullets.\n"
        f"Recent observations: {latest}"
    )

    completion = client().chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
    )
    brief = completion.choices[0].message.content
    return {"latest": latest, "brief": brief}
