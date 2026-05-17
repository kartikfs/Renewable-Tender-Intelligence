"""Public APIs (no auth)."""
from __future__ import annotations
from fastapi import APIRouter, HTTPException, Query, Depends
from typing import List, Optional
from datetime import datetime, timezone, timedelta

from database import db
from models import AlertInterest, AlertInterestCreate
from services.llm_summary import generate_tender_summary
from scrapers.base import now_iso

router = APIRouter(prefix="/api", tags=["public"])


# ===== Stats =====

@router.get("/stats")
async def get_stats():
    now = datetime.now(timezone.utc)
    in_7d = (now + timedelta(days=7)).isoformat()
    now_iso_s = now.isoformat()

    total = await db.tenders.count_documents({"is_public": True})
    open_count = await db.tenders.count_documents({"is_public": True, "status": "open"})
    closing_soon = await db.tenders.count_documents({
        "is_public": True,
        "submission_deadline": {"$gte": now_iso_s, "$lte": in_7d},
    })
    sources_count = await db.sources.count_documents({})
    sources_healthy = await db.sources.count_documents({"status": "active"})
    last_run = await db.scrape_runs.find_one(
        {"status": "success"},
        {"_id": 0},
        sort=[("finished_at", -1)],
    )

    return {
        "total_tenders": total,
        "open_tenders": open_count,
        "closing_in_7_days": closing_soon,
        "sources_monitored": sources_count,
        "sources_healthy": sources_healthy,
        "last_successful_scrape_at": (last_run or {}).get("finished_at"),
        "last_successful_scrape_source": (last_run or {}).get("source_name"),
    }


# ===== Tenders =====

def _build_filter(
    q: Optional[str],
    technology: Optional[str],
    state: Optional[str],
    agency: Optional[str],
    status: Optional[str],
    source: Optional[str],
    published_from: Optional[str],
    published_to: Optional[str],
    deadline_from: Optional[str],
    deadline_to: Optional[str],
    capacity_min: Optional[float],
    capacity_max: Optional[float],
    has_documents: Optional[bool],
    confidence_min: Optional[float],
    include_non_public: bool = False,
) -> dict:
    f: dict = {}
    if not include_non_public:
        f["is_public"] = True
    if q:
        f["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"tender_reference": {"$regex": q, "$options": "i"}},
            {"agency_name": {"$regex": q, "$options": "i"}},
        ]
    if technology:
        techs = [t.strip() for t in technology.split(",") if t.strip()]
        if techs:
            f["technology"] = {"$in": techs}
    if state:
        states = [s.strip() for s in state.split(",") if s.strip()]
        if states:
            f["state"] = {"$in": states}
    if agency:
        agencies = [a.strip() for a in agency.split(",") if a.strip()]
        if agencies:
            f["agency_name"] = {"$in": agencies}
    if status:
        statuses = [s.strip() for s in status.split(",") if s.strip()]
        if statuses:
            f["status"] = {"$in": statuses}
    if source:
        sources_arr = [s.strip() for s in source.split(",") if s.strip()]
        if sources_arr:
            f["source_name"] = {"$in": sources_arr}
    if published_from:
        f.setdefault("published_date", {})["$gte"] = published_from
    if published_to:
        f.setdefault("published_date", {})["$lte"] = published_to
    if deadline_from:
        f.setdefault("submission_deadline", {})["$gte"] = deadline_from
    if deadline_to:
        f.setdefault("submission_deadline", {})["$lte"] = deadline_to
    if capacity_min is not None:
        f.setdefault("capacity_mw", {})["$gte"] = capacity_min
    if capacity_max is not None:
        f.setdefault("capacity_mw", {})["$lte"] = capacity_max
    if confidence_min is not None:
        f["confidence_score"] = {"$gte": confidence_min}
    return f


@router.get("/tenders")
async def list_tenders(
    q: Optional[str] = None,
    technology: Optional[str] = None,
    state: Optional[str] = None,
    agency: Optional[str] = None,
    status: Optional[str] = None,
    source: Optional[str] = None,
    published_from: Optional[str] = None,
    published_to: Optional[str] = None,
    deadline_from: Optional[str] = None,
    deadline_to: Optional[str] = None,
    capacity_min: Optional[float] = None,
    capacity_max: Optional[float] = None,
    has_documents: Optional[bool] = None,
    confidence_min: Optional[float] = None,
    sort: str = "deadline_asc",
    page: int = 1,
    limit: int = 20,
):
    f = _build_filter(
        q, technology, state, agency, status, source,
        published_from, published_to, deadline_from, deadline_to,
        capacity_min, capacity_max, has_documents, confidence_min,
    )

    sort_map = {
        "deadline_asc": [("submission_deadline", 1)],
        "deadline_desc": [("submission_deadline", -1)],
        "published_desc": [("published_date", -1)],
        "first_seen_desc": [("first_seen_at", -1)],
        "relevance_desc": [("relevance_score", -1), ("submission_deadline", 1)],
    }
    sort_spec = sort_map.get(sort, sort_map["deadline_asc"])

    skip = max(0, (page - 1) * limit)
    cursor = db.tenders.find(f, {"_id": 0}).sort(sort_spec).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.tenders.count_documents(f)

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "has_more": skip + len(items) < total,
    }


@router.get("/tenders/facets")
async def get_facets():
    """Return distinct values for filters."""
    states = await db.tenders.distinct("state", {"is_public": True})
    agencies = await db.tenders.distinct("agency_name", {"is_public": True})
    sources = await db.tenders.distinct("source_name", {"is_public": True})
    technologies = await db.tenders.distinct("technology", {"is_public": True})
    statuses = await db.tenders.distinct("status", {"is_public": True})
    return {
        "states": [s for s in states if s],
        "agencies": [a for a in agencies if a],
        "sources": [s for s in sources if s],
        "technologies": [t for t in technologies if t],
        "statuses": [s for s in statuses if s],
    }


@router.get("/tenders/{tender_id}")
async def get_tender(tender_id: str):
    tender = await db.tenders.find_one({"id": tender_id}, {"_id": 0})
    if not tender:
        raise HTTPException(404, "Tender not found")
    return tender


@router.get("/tenders/{tender_id}/documents")
async def get_tender_documents(tender_id: str):
    docs = await db.tender_documents.find({"tender_id": tender_id}, {"_id": 0}).to_list(100)
    return {"items": docs}


@router.get("/tenders/{tender_id}/events")
async def get_tender_events(tender_id: str):
    events = await db.tender_events.find({"tender_id": tender_id}, {"_id": 0}).sort([("event_date", 1)]).to_list(100)
    return {"items": events}


@router.post("/tenders/{tender_id}/summarize")
async def summarize_tender(tender_id: str):
    """Generate LLM summary for a tender. Cached on the tender doc."""
    tender = await db.tenders.find_one({"id": tender_id}, {"_id": 0})
    if not tender:
        raise HTTPException(404, "Tender not found")
    if tender.get("summary"):
        return {"summary": tender["summary"], "cached": True}
    summary = await generate_tender_summary(
        title=tender.get("title", ""),
        description=tender.get("description", ""),
        agency=tender.get("agency_name", ""),
    )
    if summary:
        await db.tenders.update_one(
            {"id": tender_id},
            {"$set": {"summary": summary, "updated_at": now_iso()}},
        )
        return {"summary": summary, "cached": False}
    raise HTTPException(503, "Summary generation unavailable")


# ===== Sources =====

@router.get("/sources")
async def list_sources():
    sources = await db.sources.find({}, {"_id": 0}).sort([("priority", 1), ("name", 1)]).to_list(200)
    return {"items": sources}


@router.get("/sources/{source_id}")
async def get_source(source_id: str):
    src = await db.sources.find_one({"id": source_id}, {"_id": 0})
    if not src:
        raise HTTPException(404, "Source not found")
    # Get last 5 runs
    runs = await db.scrape_runs.find({"source_id": source_id}, {"_id": 0}).sort([("started_at", -1)]).limit(5).to_list(5)
    src["recent_runs"] = runs
    return src


# ===== Alerts Interest (Waitlist) =====

@router.post("/alerts-interest")
async def create_alert_interest(payload: AlertInterestCreate):
    item = AlertInterest(
        email=payload.email,
        company=payload.company,
        role=payload.role,
        interests=payload.interests,
    )
    # Upsert by email (one entry per email)
    await db.alerts_interest.update_one(
        {"email": item.email},
        {"$set": item.model_dump()},
        upsert=True,
    )
    return {"ok": True, "message": "We will notify you when alerts launch."}
