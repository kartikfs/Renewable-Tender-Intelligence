"""Scrape runner: orchestrates a single source scrape end-to-end.

- Calls the source-specific fetcher
- For each row: classify, dedupe (by canonical key), upsert tender
- Records scrape_run document
- Sends low-confidence to review queue
"""
from __future__ import annotations
import re
from datetime import datetime, timezone
from typing import Dict, Any, List

from database import db
from models import Tender, ScrapeRun, ReviewItem, TenderEvent
from classifier import classify_tender, extract_capacity, compute_status
from scrapers.base import canonical_key, normalize_title, now_iso
from scrapers.seci import fetch_seci_tenders
from scrapers.kredl import fetch_kredl_tenders


SCRAPER_REGISTRY = {
    "seci_live_tenders": {
        "fetcher": fetch_seci_tenders,
        "agency_name": "SECI",
        "agency_type": "central_psu",
        "agency_slug": "seci",
        "state": "pan_india",
    },
    "kredl_tenders": {
        "fetcher": fetch_kredl_tenders,
        "agency_name": "KREDL",
        "agency_type": "state_renewable_agency",
        "agency_slug": "kredl",
        "state": "karnataka",
    },
}


async def _upsert_tender_from_row(row: Dict[str, Any], source: Dict[str, Any], registry: Dict[str, Any]) -> Dict[str, Any]:
    """Insert or update a tender. Returns dict with action='created'|'updated'|'duplicate'."""
    title = row["title"]
    description = row.get("description") or ""

    classification = classify_tender(title, description)
    mw, mwh = extract_capacity(f"{title} {description}")

    agency_slug = registry["agency_slug"]
    ref = row.get("tender_reference")
    ckey = canonical_key(agency_slug, ref, title)

    # Compute status
    status = compute_status(row.get("submission_deadline"))

    existing = await db.tenders.find_one({"canonical_tender_key": ckey}, {"_id": 0})
    now = now_iso()

    if existing:
        # update last_seen_at and any new info
        update_fields = {
            "last_seen_at": now,
            "updated_at": now,
            "status": status,
        }
        # update deadline / published if newly discovered
        if not existing.get("submission_deadline") and row.get("submission_deadline"):
            update_fields["submission_deadline"] = row["submission_deadline"]
        if not existing.get("published_date") and row.get("published_date"):
            update_fields["published_date"] = row["published_date"]
        await db.tenders.update_one({"id": existing["id"]}, {"$set": update_fields})
        return {"action": "updated", "tender_id": existing["id"]}

    # Create new
    is_public = (
        classification["relevance_score"] >= 70
        and classification["confidence_score"] >= 0.75
    )
    review_status = "auto"
    needs_review = False
    review_reasons: List[str] = []
    if 50 <= classification["relevance_score"] < 70 or 0.4 <= classification["confidence_score"] < 0.75:
        review_status = "pending_review"
        needs_review = True
        review_reasons.append("low_confidence")
    # Missing deadline does NOT auto-hide a high-confidence renewable tender from public
    # (per PRD: show "Deadline not detected" instead). It only adds to review queue.
    if not row.get("submission_deadline"):
        review_reasons.append("missing_deadline")

    tender = Tender(
        title=title,
        description=description,
        agency_name=registry["agency_name"],
        agency_type=registry["agency_type"],
        source_name=source["name"],
        source_url=row.get("source_url") or source["base_url"],
        state=registry["state"],
        technology=classification["technology"],
        project_type=classification["project_type"],
        capacity_mw=mw,
        capacity_mwh=mwh,
        tender_reference=ref,
        published_date=row.get("published_date"),
        submission_deadline=row.get("submission_deadline"),
        canonical_tender_key=ckey,
        normalized_title=normalize_title(title),
        source_primary_id=source["id"],
        relevance_score=classification["relevance_score"],
        relevance_label=classification["relevance_label"],
        status=status,
        confidence_score=classification["confidence_score"],
        review_status=review_status,
        is_public=is_public and not needs_review,
        first_seen_at=now,
        last_seen_at=now,
        created_at=now,
        updated_at=now,
    )
    doc = tender.model_dump()
    await db.tenders.insert_one(doc)

    # add a "first_seen" event
    event = TenderEvent(
        tender_id=tender.id,
        event_type="discovered",
        event_title="Tender discovered by platform",
        event_date=now,
        source_url=tender.source_url,
        summary=f"First discovered on {source['name']}.",
    )
    await db.tender_events.insert_one(event.model_dump())

    if needs_review:
        rv = ReviewItem(
            tender_id=tender.id,
            issue_type=",".join(review_reasons),
            issue_description="Auto-flagged: " + ", ".join(review_reasons),
            priority="medium",
        )
        await db.review_queue.insert_one(rv.model_dump())

    return {"action": "created", "tender_id": tender.id, "needs_review": needs_review}


async def run_scraper(source_key: str) -> Dict[str, Any]:
    """Run the scraper for a given source_key. Returns the scrape_run document."""
    src = await db.sources.find_one({"source_key": source_key}, {"_id": 0})
    if not src:
        return {"error": f"Source not found: {source_key}"}
    if source_key not in SCRAPER_REGISTRY:
        return {"error": f"No scraper registered for {source_key}"}

    registry = SCRAPER_REGISTRY[source_key]

    run = ScrapeRun(
        source_id=src["id"],
        source_key=source_key,
        source_name=src["name"],
    )
    run_doc = run.model_dump()
    await db.scrape_runs.insert_one(dict(run_doc))  # copy so _id isn't mutated onto our local

    log: List[str] = [f"Starting scrape for {src['name']} ({source_key})"]
    status = "success"
    error_message = None
    records_found = 0
    records_created = 0
    records_updated = 0

    try:
        rows = await registry["fetcher"]()
        records_found = len(rows)
        log.append(f"Fetched {records_found} rows from source")
        for row in rows:
            try:
                result = await _upsert_tender_from_row(row, src, registry)
                if result.get("action") == "created":
                    records_created += 1
                elif result.get("action") == "updated":
                    records_updated += 1
            except Exception as e:
                log.append(f"Row error: {e}")
                continue
        log.append(f"Created {records_created}, updated {records_updated}")
    except httpx_exc_classes() as e:
        status = "failed"
        error_message = f"Network/parse error: {type(e).__name__}: {e}"
        log.append(error_message)
    except Exception as e:
        status = "failed"
        error_message = f"Unexpected error: {type(e).__name__}: {e}"
        log.append(error_message)

    finished_at = now_iso()
    await db.scrape_runs.update_one(
        {"id": run.id},
        {"$set": {
            "finished_at": finished_at,
            "status": status,
            "records_found": records_found,
            "records_created": records_created,
            "records_updated": records_updated,
            "error_message": error_message,
            "log": log,
        }}
    )

    # update source status
    source_update = {"updated_at": finished_at}
    if status == "success":
        source_update["last_successful_run_at"] = finished_at
        source_update["records_found_total"] = src.get("records_found_total", 0) + records_found
    else:
        source_update["last_failed_run_at"] = finished_at
    await db.sources.update_one({"id": src["id"]}, {"$set": source_update})

    run_doc.update({
        "finished_at": finished_at,
        "status": status,
        "records_found": records_found,
        "records_created": records_created,
        "records_updated": records_updated,
        "error_message": error_message,
        "log": log,
    })
    run_doc.pop("_id", None)
    return run_doc


def httpx_exc_classes():
    """Return tuple of httpx exceptions safely (avoids import at top)."""
    import httpx
    return (httpx.HTTPError, httpx.RequestError, httpx.TimeoutException)
