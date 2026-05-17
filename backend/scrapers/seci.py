"""SECI tender scraper.

SECI publishes a public tender list at https://www.seci.co.in/tenders.
The page renders a table of rows with columns roughly:
  - S.No. / SECI ID / Tender Title / Published Date / Closing Date / Detail link

We rely on httpx + BeautifulSoup. If the page structure changes the scraper
falls back to a heuristic where we look for any anchor tags inside a <table>
whose row contains date-like text.
"""
from __future__ import annotations
import httpx
from bs4 import BeautifulSoup
from typing import List, Dict, Any
from urllib.parse import urljoin

from .base import HEADERS, parse_date_to_iso, safe_text


SECI_LIST_URL = "https://www.seci.co.in/tenders"
SECI_BASE = "https://www.seci.co.in"


async def fetch_seci_tenders(timeout: float = 30.0) -> List[Dict[str, Any]]:
    """Fetch and parse SECI tender list.

    Returns a list of dicts with raw extracted fields. Caller is responsible
    for classification, dedupe, and persistence.
    """
    rows_out: List[Dict[str, Any]] = []

    async with httpx.AsyncClient(timeout=timeout, headers=HEADERS, follow_redirects=True) as client:
        resp = await client.get(SECI_LIST_URL)
        resp.raise_for_status()
        html = resp.text

    soup = BeautifulSoup(html, "lxml")

    # Strategy: find all tables; pick the table whose rows contain "tender"/"closing date"-ish content
    candidate_tables = soup.find_all("table")
    best_table = None
    best_score = 0
    for t in candidate_tables:
        body = t.get_text(" ", strip=True).lower()
        score = 0
        if "tender" in body:
            score += 2
        if "closing" in body or "last date" in body or "deadline" in body:
            score += 3
        if "published" in body or "issue date" in body:
            score += 2
        if score > best_score:
            best_score = score
            best_table = t
    if best_table is None and candidate_tables:
        best_table = candidate_tables[0]

    if best_table is None:
        # fallback: list-style markup
        return rows_out

    # Try to identify header columns
    headers: List[str] = []
    header_row = best_table.find("tr")
    if header_row:
        for th in header_row.find_all(["th", "td"]):
            headers.append(safe_text(th).lower())

    def header_index(*keywords):
        for kw in keywords:
            for i, h in enumerate(headers):
                if kw in h:
                    return i
        return None

    idx_title = header_index("title", "subject", "name of work")
    idx_published = header_index("publication", "published", "publish", "issue date", "issue")
    idx_closing = header_index("bid submission", "closing", "last date", "deadline", "due", "submission date", "submission")
    idx_ref = header_index("tender ref", "ref no", "tender no", "tender id", "seci id", "tender_id")

    # Iterate data rows
    data_rows = best_table.find_all("tr")[1:] if header_row else best_table.find_all("tr")
    for tr in data_rows:
        cells = tr.find_all(["td", "th"])
        if not cells or len(cells) < 2:
            continue

        title_cell = cells[idx_title] if (idx_title is not None and idx_title < len(cells)) else max(cells, key=lambda c: len(safe_text(c)))
        title = safe_text(title_cell)
        if not title or len(title) < 6:
            continue

        # Find any anchor inside the row for the detail/source link
        link = None
        a = title_cell.find("a") or tr.find("a")
        if a and a.get("href"):
            link = urljoin(SECI_BASE, a.get("href"))

        published_raw = safe_text(cells[idx_published]) if (idx_published is not None and idx_published < len(cells)) else None
        closing_raw = safe_text(cells[idx_closing]) if (idx_closing is not None and idx_closing < len(cells)) else None
        reference = safe_text(cells[idx_ref]) if (idx_ref is not None and idx_ref < len(cells)) else None

        # Skip header-like fallback rows
        if title.lower() in ("title", "tender title", "subject"):
            continue

        rows_out.append({
            "title": title,
            "source_url": link or SECI_LIST_URL,
            "tender_reference": reference or None,
            "published_date": parse_date_to_iso(published_raw),
            "submission_deadline": parse_date_to_iso(closing_raw),
            "raw": {
                "published_raw": published_raw,
                "closing_raw": closing_raw,
            },
        })

    return rows_out
