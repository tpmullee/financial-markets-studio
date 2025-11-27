# apps/api/openai_utils.py
import os
import json
from typing import Any, Dict, List

from openai import OpenAI

_client: OpenAI | None = None


def client() -> OpenAI:
    """Singleton OpenAI client using the OPENAI_API_KEY env var."""
    global _client
    if _client is None:
        _client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return _client


def summarize_transactions(txns: List[Dict[str, Any]]) -> str:
    """Summarize recent transactions for a personal‑finance view."""
    text = "\n".join(
        [
            f"- {t['date']} {t['merchant']}: ${t['amount']} "
            f"[{t.get('category', '?')}]"
            for t in txns[:100]
        ]
    )
    prompt = (
        "You are a finance analyst. Given recent transactions, produce: "
        "1) 3‑sentence spend summary "
        "2) 3 anomalies "
        "3) category totals + 2 savings ideas.\n"
        + text
    )
    rsp = client().chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
    )
    return rsp.choices[0].message.content


def extract_risks_from_filing(text: str) -> str:
    """Extract material risks from a 10‑K filing body."""
    rsp = client().chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "Extract material risks from SEC filings using terse bullets.",
            },
            {"role": "user", "content": text[:12000]},
        ],
        temperature=0.1,
    )
    return rsp.choices[0].message.content


def nlq_timeseries_to_query(user_q: str) -> Dict[str, Any]:
    """
    Map a natural‑language time‑series question to a data query spec.

    The model is asked to emit strict JSON with:
      * provider
      * symbol
      * timeframe ("YYYY-MM-DD:YYYY-MM-DD")
      * frequency (e.g. "day")
    """
    rsp = client().chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": (
                    "Return ONLY a JSON object with keys: "
                    "provider, symbol, timeframe, frequency. "
                    "No markdown, no prose."
                ),
            },
            {"role": "user", "content": user_q},
        ],
        temperature=0.0,
    )
    raw = rsp.choices[0].message.content
    try:
        parsed = json.loads(raw)
        parsed["raw"] = raw
        return parsed
    except Exception:
        # Fallback stub if the model didn't return valid JSON.
        return {
            "provider": "polygon",
            "symbol": "AAPL",
            "timeframe": "2020-01-01:2020-12-31",
            "frequency": "day",
            "raw": raw,
        }
