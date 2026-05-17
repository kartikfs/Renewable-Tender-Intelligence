"""Admin APIs."""
from __future__ import annotations
from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Optional, List
from datetime import datetime, timezone

from database import db
from models import SourceCreate, SourceUpdate, Source, ReviewItem
from services.scrape_runner import run_scraper, SCRAPER_REGISTRY
from scrapers.base import now_iso

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/overview")
async def admin_overview():
    total_sources = await db.sources.count_documents({})
    healthy_sources = await db.sources.count_documents({"status": "active"})
    blocked_sources = await db.sources.count_documents({"status": {"$in": ["blocked", "manual_seed_only"]}})
    failed_sources = await db.sources.count_documents({"status": "disabled"})

    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    runs_today = await db.scrape_runs.count_documents({"started_at": {"$gte": today}})

    new_tenders_today = await db.tenders.count_documents({"first_seen_at": {"$gte": today}})

    documents_count = await db.tender_documents.count_documents({})
    pending_review = await db.review_queue.count_documents({"status": "open"})
    duplicates_count = await db.duplicate_candidates.count_documents({"status": "open"})

    parser_failures = await db.scrape_runs.count_documents({"status": "failed"})

    return {
        "total_sources": total_sources,
        "healthy_sources": healthy_sources,
        "blocked_sources": blocked_sources,
        "failed_sources": failed_sources,
        "scraper_runs_today": runs_today,
        "new_tenders_today": new_tenders_today,
        "documents_total": documents_count,
        "pending_review": pending_review,
        "duplicate_candidates": duplicates_count,
        "parser_failures": parser_failures,
    }


# ===== Sources Admin =====

@router.get("/sources")
async def admin_list_sources():
    sources = await db.sources.find({}, {"_id": 0}).sort([("priority", 1), ("name", 1)]).to_list(500)
    return {"items": sources}


@router.post("/sources")
async def admin_create_source(payload: SourceCreate):
    existing = await db.sources.find_one({"source_key": payload.source_key}, {"_id": 0})
    if existing:
        raise HTTPException(400, "source_key already exists")
    src = Source(**payload.model_dump())
    await db.sources.insert_one(src.model_dump())
    return src.model_dump()


@router.patch("/sources/{source_id}")
async def admin_update_source(source_id: str, payload: SourceUpdate):
    src = await db.sources.find_one({"id": source_id}, {"_id": 0})
    if not src:
        raise HTTPException(404, "Source not found")
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if update:
        update["updated_at"] = now_iso()
        await db.sources.update_one({"id": source_id}, {"$set": update})
    return await db.sources.find_one({"id": source_id}, {"_id": 0})


@router.post("/sources/{source_id}/run")
async def admin_run_source(source_id: str, background_tasks: BackgroundTasks):
    src = await db.sources.find_one({"id": source_id}, {"_id": 0})
    if not src:
        raise HTTPException(404, "Source not found")
    if src["source_key"] not in SCRAPER_REGISTRY:
        raise HTTPException(400, f"No scraper implementation for {src['source_key']}. Marked as {src.get('status', 'unknown')}.")
    # Run synchronously for MVP so user immediately sees results
    result = await run_scraper(src["source_key"])
    return result


# ===== Scraper Runs =====

@router.get("/scraper-runs")
async def admin_list_scraper_runs(limit: int = 50, source_id: Optional[str] = None):
    f: dict = {}
    if source_id:
        f["source_id"] = source_id
    runs = await db.scrape_runs.find(f, {"_id": 0}).sort([("started_at", -1)]).limit(limit).to_list(limit)
    return {"items": runs}


@router.get("/scraper-runs/{run_id}")
async def admin_get_scraper_run(run_id: str):
    run = await db.scrape_runs.find_one({"id": run_id}, {"_id": 0})
    if not run:
        raise HTTPException(404, "Run not found")
    return run


# ===== Review Queue =====

@router.get("/review-queue")
async def admin_review_queue(status: Optional[str] = "open", limit: int = 100):
    f: dict = {}
    if status:
        f["status"] = status
    items = await db.review_queue.find(f, {"_id": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    # Hydrate tender_title
    for it in items:
        t = await db.tenders.find_one({"id": it["tender_id"]}, {"_id": 0, "title": 1, "agency_name": 1, "state": 1, "relevance_label": 1, "confidence_score": 1, "is_public": 1})
        if t:
            it["tender_title"] = t.get("title")
            it["agency_name"] = t.get("agency_name")
            it["state"] = t.get("state")
            it["relevance_label"] = t.get("relevance_label")
            it["confidence_score"] = t.get("confidence_score")
            it["is_public"] = t.get("is_public")
    return {"items": items}


@router.post("/review-queue/{review_id}/approve")
async def admin_approve_review(review_id: str):
    rv = await db.review_queue.find_one({"id": review_id}, {"_id": 0})
    if not rv:
        raise HTTPException(404, "Review not found")
    await db.review_queue.update_one({"id": review_id}, {"$set": {"status": "resolved", "resolved_at": now_iso()}})
    await db.tenders.update_one(
        {"id": rv["tender_id"]},
        {"$set": {"is_public": True, "review_status": "approved", "updated_at": now_iso()}}
    )
    return {"ok": True}


@router.post("/review-queue/{review_id}/dismiss")
async def admin_dismiss_review(review_id: str):
    rv = await db.review_queue.find_one({"id": review_id}, {"_id": 0})
    if not rv:
        raise HTTPException(404, "Review not found")
    await db.review_queue.update_one({"id": review_id}, {"$set": {"status": "dismissed", "resolved_at": now_iso()}})
    await db.tenders.update_one(
        {"id": rv["tender_id"]},
        {"$set": {"is_public": False, "review_status": "rejected", "updated_at": now_iso()}}
    )
    return {"ok": True}


# ===== Documents =====

@router.get("/documents")
async def admin_documents(limit: int = 100):
    docs = await db.tender_documents.find({}, {"_id": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    return {"items": docs}


# ===== Duplicates =====

@router.get("/duplicates")
async def admin_duplicates(limit: int = 100):
    items = await db.duplicate_candidates.find({}, {"_id": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    return {"items": items}


# ===== Parser Debugger =====

@router.get("/parser-debugger")
async def admin_parser_debugger(limit: int = 50):
    """Latest failed/partial runs with logs for inspection."""
    runs = await db.scrape_runs.find(
        {"status": {"$in": ["failed", "partial"]}},
        {"_id": 0},
    ).sort([("started_at", -1)]).limit(limit).to_list(limit)
    return {"items": runs}


@router.get("/alerts-interest")
async def admin_alerts_interest(limit: int = 200):
    items = await db.alerts_interest.find({}, {"_id": 0}).sort([("created_at", -1)]).limit(limit).to_list(limit)
    return {"items": items}
