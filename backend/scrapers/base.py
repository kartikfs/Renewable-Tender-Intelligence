"""Base scraper utilities."""
import hashlib
import re
import unicodedata
from datetime import datetime, timezone
from typing import Optional
import dateparser


HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 13_5) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36 RenewableTenderIntel/1.0"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-IN,en;q=0.9",
}


def normalize_title(title: str) -> str:
    """Lowercase, strip diacritics + collapse whitespace."""
    if not title:
        return ""
    t = unicodedata.normalize("NFKD", title)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-zA-Z0-9 ]+", " ", t)
    t = re.sub(r"\s+", " ", t).strip().lower()
    return t


def title_hash(title: str) -> str:
    return hashlib.sha1(normalize_title(title).encode()).hexdigest()[:16]


def canonical_key(agency_slug: str, reference: Optional[str], title: str) -> str:
    parts = [agency_slug.lower()]
    if reference and reference.strip():
        parts.append(re.sub(r"\s+", "", reference.lower()))
    parts.append(title_hash(title))
    return "|".join(parts)


def parse_date_to_iso(s: str | None) -> Optional[str]:
    """Parse a date string into an ISO-8601 string in UTC. Returns None if unparseable."""
    if not s:
        return None
    s = s.strip()
    if not s:
        return None
    try:
        dt = dateparser.parse(
            s,
            settings={
                "TIMEZONE": "Asia/Kolkata",
                "RETURN_AS_TIMEZONE_AWARE": True,
                "DATE_ORDER": "DMY",
                "PREFER_DAY_OF_MONTH": "first",
            },
        )
        if not dt:
            return None
        return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        return None


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def safe_text(el) -> str:
    if el is None:
        return ""
    return re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip()
