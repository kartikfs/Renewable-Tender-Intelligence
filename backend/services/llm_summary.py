"""LLM-powered tender summary using Emergent LLM key + Claude Sonnet 4.5."""
from __future__ import annotations
import os
import json
import logging
from typing import Optional

logger = logging.getLogger(__name__)

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

SYSTEM_PROMPT = """You are a renewable-energy tender analyst for India.

Given a renewable-energy tender title (and optional description), produce a concise summary that
a developer, EPC contractor, or analyst can scan in 30 seconds. Return STRICT JSON with these keys:

{
  "scope_of_work": "1-2 sentence summary of what the tender is procuring",
  "who_can_bid": "Likely eligibility (developers, EPC, OEM, MSME, etc.)",
  "important_dates": "Key dates if present in input",
  "capacity_and_location": "Capacity (MW/MWh) and location if mentioned",
  "fees_and_emd": "Fee or EMD details if mentioned",
  "contract_model": "PPA / BOO / BOOT / RESCO / EPC etc. if inferrable",
  "uncertainties": "Things a bidder must verify from official documents"
}

Keep each field 1-2 sentences. If a field cannot be inferred, write "Not specified in available data".
Output ONLY the JSON object, nothing else."""


async def generate_tender_summary(title: str, description: str = "", agency: str = "",
                                  extra_context: str = "") -> Optional[dict]:
    """Call Claude Sonnet 4.5 via emergentintegrations and return a structured summary dict.

    Returns None on failure (caller should fall back to deterministic summary).
    """
    if not EMERGENT_LLM_KEY:
        logger.warning("EMERGENT_LLM_KEY not set, skipping summary generation")
        return None

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage  # type: ignore
    except Exception as e:
        logger.warning(f"emergentintegrations not available: {e}")
        return None

    user_text = (
        f"Tender title: {title}\n"
        f"Issuing agency: {agency or 'Unknown'}\n"
        f"Description: {description or '(no description available)'}\n"
        f"Additional context: {extra_context or '(none)'}\n\n"
        "Produce the JSON summary now."
    )

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"tender-summary-{abs(hash(title))}",
            system_message=SYSTEM_PROMPT,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")

        msg = UserMessage(text=user_text)
        response = await chat.send_message(msg)
        if not response:
            return None
        # Parse JSON (be lenient if there's stray text)
        text = response.strip()
        if text.startswith("```"):
            text = text.strip("`")
            # remove json fence prefix
            if text.lower().startswith("json"):
                text = text[4:].strip()
        # find first { and last }
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            text = text[start:end + 1]
        data = json.loads(text)
        return data
    except Exception as e:
        logger.warning(f"LLM summary generation failed: {e}")
        return None
