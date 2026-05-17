"""Technology + relevance classifier for renewable tenders.

Deterministic keyword-based scoring. Conservative — items that look
non-renewable get low scores and are filtered or sent to review.
"""
from typing import List, Tuple
import re


# ============= Technology keywords =============

SOLAR_KEYWORDS = [
    "solar", "photovoltaic", " pv ", "pv ", " pv,", "rooftop solar", "ground mounted",
    "floating solar", "solar park", "pm-kusum", "kusum", "solar pump",
    "grid connected solar", "solar pv", "spv ", " spv,", "solar power plant",
]
WIND_KEYWORDS = [
    "wind power", "wind turbine", "wtg", "wind farm", "wind energy", "wind project",
    "onshore wind", "offshore wind",
]
HYBRID_KEYWORDS = [
    "wind-solar hybrid", "wind solar hybrid", "hybrid renewable", "rtc renewable",
    "round the clock", "round-the-clock", "fdre", "firm and dispatchable",
    "peak supply", "peak power",
]
BESS_KEYWORDS = [
    "bess", "battery energy storage", "ess ", " ess,", "energy storage system",
    "battery storage", "pumped storage", "psp ", " psp,", "mwh",
]
TRANSMISSION_KEYWORDS = [
    "evacuation", "pooling station", "ists", "insts", "ctu ", " ctu,",
    " stu ", " stu,", "solar park transmission", "green energy corridor",
    "renewable evacuation", "pooling substation",
]
ROOFTOP_KEYWORDS = ["rooftop", "roof top", "resco", "ramps"]
FLOATING_KEYWORDS = ["floating solar", "floating pv"]
SOLAR_PUMP_KEYWORDS = ["solar pump", "kusum", "pm-kusum", "agricultural pump"]
EPC_KEYWORDS = ["epc", "engineering procurement", "design supply install",
                "supply installation commissioning", "o&m", "operation and maintenance",
                "operations and maintenance"]

# ============= Exclude (clearly non-renewable) =============

EXCLUDE_KEYWORDS = [
    "office furniture", "vehicle hiring", "printer cartridge", "stationery",
    "diesel generator", "office building", "civil maintenance", "housekeeping",
    "manpower supply", "security services", "canteen", "uniform",
    "boiler", "coal", "thermal plant", "ash handling", "fly ash",
]

# Soft exclude (energy adjacent but generic)
SOFT_EXCLUDE_KEYWORDS = [
    "cables", "electrical goods", "transformer oil", "lubricant",
]


def _contains_any(text: str, keywords: List[str]) -> List[str]:
    matched = []
    for kw in keywords:
        if kw.strip() in text:
            matched.append(kw.strip())
    return matched


def classify_tender(title: str, description: str = "", extra_text: str = "") -> dict:
    """
    Returns a dict with:
      - technology: list[str] (e.g., ["solar", "rooftop"])
      - project_type: list[str] (e.g., ["epc"])
      - relevance_score: float 0-100
      - relevance_label: str (high|medium|low|irrelevant)
      - confidence_score: float 0-1
      - matched_keywords: list[str]
    """
    blob = f" {title or ''} {description or ''} {extra_text or ''} ".lower()
    blob = re.sub(r"\s+", " ", blob)

    technology: List[str] = []
    matched: List[str] = []
    project_type: List[str] = []

    solar_hits = _contains_any(blob, SOLAR_KEYWORDS)
    wind_hits = _contains_any(blob, WIND_KEYWORDS)
    hybrid_hits = _contains_any(blob, HYBRID_KEYWORDS)
    bess_hits = _contains_any(blob, BESS_KEYWORDS)
    trans_hits = _contains_any(blob, TRANSMISSION_KEYWORDS)
    rooftop_hits = _contains_any(blob, ROOFTOP_KEYWORDS)
    floating_hits = _contains_any(blob, FLOATING_KEYWORDS)
    pump_hits = _contains_any(blob, SOLAR_PUMP_KEYWORDS)
    epc_hits = _contains_any(blob, EPC_KEYWORDS)

    if solar_hits:
        technology.append("solar")
    if wind_hits:
        technology.append("wind")
    if hybrid_hits:
        technology.append("hybrid")
    if bess_hits:
        technology.append("bess")
    if trans_hits:
        technology.append("transmission")
    if rooftop_hits:
        technology.append("rooftop")
    if floating_hits:
        technology.append("floating_solar")
    if pump_hits:
        technology.append("solar_pump")
    if epc_hits:
        project_type.append("epc")

    # dedupe while preserving order
    technology = list(dict.fromkeys(technology))
    project_type = list(dict.fromkeys(project_type))

    matched = (solar_hits + wind_hits + hybrid_hits + bess_hits + trans_hits
               + rooftop_hits + floating_hits + pump_hits + epc_hits)

    exclude_hits = _contains_any(blob, EXCLUDE_KEYWORDS)
    soft_exclude_hits = _contains_any(blob, SOFT_EXCLUDE_KEYWORDS)

    # Score
    score = 0.0
    if hybrid_hits or (solar_hits and wind_hits):
        score = 95
    elif solar_hits or wind_hits:
        score = 90
    elif bess_hits:
        score = 85
    elif rooftop_hits or pump_hits or floating_hits:
        score = 80
    elif epc_hits and (solar_hits or wind_hits):
        score = 80
    elif trans_hits and (solar_hits or wind_hits or "renewable" in blob):
        score = 70
    elif trans_hits:
        score = 55  # transmission tender, weak renewable signal
    elif "renewable" in blob or "re project" in blob or "re power" in blob:
        score = 60
    else:
        score = 15

    # Penalize on excludes
    if exclude_hits and not (solar_hits or wind_hits or hybrid_hits or bess_hits):
        score = min(score, 20)
    if soft_exclude_hits and not (solar_hits or wind_hits or hybrid_hits or bess_hits or rooftop_hits):
        score = min(score, 35)

    # Confidence: based on number of clear hits
    confidence = 0.4
    distinct_hits = len(technology)
    if distinct_hits >= 2:
        confidence = 0.9
    elif distinct_hits == 1:
        if len(matched) >= 2:
            confidence = 0.8
        else:
            confidence = 0.65
    elif exclude_hits:
        confidence = 0.7  # confident it's excluded
    if not title or len(title) < 10:
        confidence = min(confidence, 0.5)

    # Label
    if score >= 70:
        label = "high"
    elif score >= 50:
        label = "medium"
    elif score >= 30:
        label = "low"
    else:
        label = "irrelevant"

    return {
        "technology": technology,
        "project_type": project_type,
        "relevance_score": round(score, 1),
        "relevance_label": label,
        "confidence_score": round(confidence, 2),
        "matched_keywords": matched,
        "excluded_keywords": exclude_hits,
    }


# ============= Capacity Extraction =============

CAPACITY_MW_RE = re.compile(r"(\d{1,5}(?:\.\d+)?)\s*(?:mw|mega ?watt|megawatts?)\b", re.IGNORECASE)
CAPACITY_MWH_RE = re.compile(r"(\d{1,5}(?:\.\d+)?)\s*(?:mwh|megawatt[- ]?hour|megawatt[- ]?hours)\b", re.IGNORECASE)
CAPACITY_KW_RE = re.compile(r"(\d{1,6}(?:\.\d+)?)\s*(?:kw|kilowatts?)\b", re.IGNORECASE)


def extract_capacity(text: str) -> Tuple[float | None, float | None]:
    """Return (capacity_mw, capacity_mwh)."""
    if not text:
        return None, None
    mw = None
    mwh = None
    m = CAPACITY_MW_RE.search(text)
    if m:
        try:
            mw = float(m.group(1))
        except Exception:
            pass
    mh = CAPACITY_MWH_RE.search(text)
    if mh:
        try:
            mwh = float(mh.group(1))
        except Exception:
            pass
    # If no MW, try kW
    if mw is None:
        kw = CAPACITY_KW_RE.search(text)
        if kw:
            try:
                mw = float(kw.group(1)) / 1000.0
            except Exception:
                pass
    return mw, mwh


# ============= Status logic =============

from datetime import datetime, timezone, timedelta


def compute_status(submission_deadline_iso: str | None,
                   awarded: bool = False,
                   cancelled: bool = False,
                   corrigendum: bool = False,
                   deadline_extended: bool = False) -> str:
    if cancelled:
        return "cancelled"
    if awarded:
        return "awarded"
    if not submission_deadline_iso:
        if corrigendum:
            return "corrigendum_issued"
        return "unknown"
    try:
        dt = datetime.fromisoformat(submission_deadline_iso.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
    except Exception:
        return "unknown"
    now = datetime.now(timezone.utc)
    if dt < now:
        return "closed"
    if dt <= now + timedelta(days=7):
        return "closing_soon"
    return "open"
