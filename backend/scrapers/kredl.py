"""KREDL (Karnataka Renewable Energy Development Limited) scraper.

KREDL publishes tenders / news / events under https://kredl.karnataka.gov.in.
The site uses Drupal-style menus; the main tender content sits under
/english (News & Events) and /english/tenders or /english/notifications.

Since the exact path may move, this scraper tries multiple known URLs and
extracts anchor tags pointing to PDF or notification pages with renewable
keywords. It's intentionally conservative and only emits rows whose title
contains at least one renewable / tender / RFP / EOI keyword.
"""
from __future__ import annotations
import httpx
from bs4 import BeautifulSoup
from typing import List, Dict, Any
from urllib.parse import urljoin

from .base import HEADERS, safe_text


KREDL_CANDIDATE_URLS = [
    "https://kredl.karnataka.gov.in/english",
    "https://kredl.karnataka.gov.in/page/Tenders/Tender+Notifications/en",
    "https://kredl.karnataka.gov.in/page/Home/Home/en",
]

TITLE_KEYWORDS = [
    "tender", "notification", "rfp", "rfs", "eoi", "expression of interest",
    "request for proposal", "request for selection", "bid", "auction",
    "empanelment", "rfq", "corrigendum",
]


async def fetch_kredl_tenders(timeout: float = 12.0) -> List[Dict[str, Any]]:
    rows_out: List[Dict[str, Any]] = []
    seen_urls = set()

    async with httpx.AsyncClient(timeout=timeout, headers=HEADERS, follow_redirects=True) as client:
        for url in KREDL_CANDIDATE_URLS:
            try:
                resp = await client.get(url)
                if resp.status_code != 200:
                    continue
                html = resp.text
            except Exception:
                continue

            soup = BeautifulSoup(html, "lxml")
            anchors = soup.find_all("a")
            for a in anchors:
                href = a.get("href")
                if not href:
                    continue
                title = safe_text(a)
                if not title or len(title) < 10:
                    continue
                tl = title.lower()
                if not any(k in tl for k in TITLE_KEYWORDS):
                    continue
                full_url = urljoin(url, href)
                if full_url in seen_urls:
                    continue
                seen_urls.add(full_url)
                rows_out.append({
                    "title": title,
                    "source_url": full_url,
                    "tender_reference": None,
                    "published_date": None,
                    "submission_deadline": None,
                    "raw": {"discovered_via": url},
                })
            # Don't hammer KREDL — break after first successful page
            if rows_out:
                break

    return rows_out
