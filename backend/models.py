"""Pydantic models for the Renewable Tender Intelligence Platform."""
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid


# ============= Sources =============

class SourceBase(BaseModel):
    source_key: str
    name: str
    agency_name: Optional[str] = None
    source_type: str  # central_agency, state_renewable_agency, state_discom, etc.
    priority: str  # P0, P1, P2
    state: Optional[str] = None  # pan_india, gujarat, karnataka, etc.
    base_url: str
    scraper_type: str  # html_table, nic_eproc, manual_seed
    requires_browser: bool = False
    requires_login: bool = False
    captcha_risk: str = "unknown"  # low, medium, high
    backfill_supported: bool = False
    schedule_cron: Optional[str] = None
    status: str = "active"  # active, paused, blocked, disabled, manual_seed_only, parser_changed
    known_limitations: Optional[str] = None


class Source(SourceBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    last_successful_run_at: Optional[str] = None
    last_failed_run_at: Optional[str] = None
    records_found_total: int = 0
    records_published_total: int = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Tenders =============

class TenderBase(BaseModel):
    title: str
    description: Optional[str] = None
    agency_name: str
    agency_type: Optional[str] = None
    source_name: str
    source_url: str
    state: Optional[str] = None
    district: Optional[str] = None
    location_text: Optional[str] = None
    technology: List[str] = []
    project_type: List[str] = []
    capacity_mw: Optional[float] = None
    capacity_mwh: Optional[float] = None
    tender_reference: Optional[str] = None
    tender_external_id: Optional[str] = None
    published_date: Optional[str] = None
    submission_deadline: Optional[str] = None
    bid_opening_date: Optional[str] = None
    pre_bid_meeting_date: Optional[str] = None
    tender_value_inr: Optional[float] = None
    emd_inr: Optional[float] = None
    document_fee_inr: Optional[float] = None
    bid_processing_fee_inr: Optional[float] = None
    contract_type: Optional[str] = None
    form_of_contract: Optional[str] = None
    tender_category: Optional[str] = None
    work_period_days: Optional[int] = None
    bid_validity_days: Optional[int] = None


class Tender(TenderBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    canonical_tender_key: str
    normalized_title: Optional[str] = None
    source_primary_id: Optional[str] = None
    relevance_score: float = 0
    relevance_label: str = "low"  # high, medium, low, irrelevant
    status: str = "unknown"  # open, closing_soon, closed, corrigendum_issued, deadline_extended, awarded, cancelled, retendered, unknown
    confidence_score: float = 0
    review_status: str = "auto"  # auto, pending_review, approved, rejected
    is_public: bool = False
    summary: Optional[str] = None  # LLM-generated summary
    first_seen_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    last_seen_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Scrape Runs =============

class ScrapeRun(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_id: str
    source_key: str
    source_name: str
    started_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    finished_at: Optional[str] = None
    status: str = "running"  # running, success, partial, failed
    pages_visited: int = 0
    records_found: int = 0
    records_created: int = 0
    records_updated: int = 0
    duplicates_detected: int = 0
    documents_downloaded: int = 0
    error_count: int = 0
    error_message: Optional[str] = None
    log: List[str] = []


# ============= Tender Documents =============

class TenderDocument(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tender_id: str
    source_id: Optional[str] = None
    document_type: str  # nit, rfs, rfp, tender_document, boq, corrigendum, clarification, pre_bid_response, award, other
    file_name: Optional[str] = None
    source_url: str
    storage_url: Optional[str] = None
    mime_type: Optional[str] = None
    file_size_bytes: Optional[int] = None
    checksum_sha256: Optional[str] = None
    downloaded_at: Optional[str] = None
    ocr_status: str = "not_started"
    parse_status: str = "not_started"
    extracted_text: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Tender Events =============

class TenderEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tender_id: str
    event_type: str  # published, corrigendum_issued, deadline_extended, clarification, pre_bid_meeting, bid_opening, awarded, cancelled, retendered
    event_title: Optional[str] = None
    event_date: Optional[str] = None
    source_url: Optional[str] = None
    document_id: Optional[str] = None
    summary: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Review Queue =============

class ReviewItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tender_id: str
    issue_type: str  # low_confidence, missing_deadline, unknown_technology, possible_duplicate, missing_agency, conflicting_dates, etc.
    issue_description: Optional[str] = None
    priority: str = "medium"  # high, medium, low
    status: str = "open"  # open, resolved, dismissed
    resolved_at: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Duplicate Candidates =============

class DuplicateCandidate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tender_id_a: str
    tender_id_b: str
    match_score: float
    signals: List[str] = []
    status: str = "open"  # open, merged, kept_separate
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Alerts Interest (Waitlist) =============

class AlertInterestCreate(BaseModel):
    email: EmailStr
    company: Optional[str] = None
    role: Optional[str] = None
    interests: List[str] = []


class AlertInterest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    company: Optional[str] = None
    role: Optional[str] = None
    interests: List[str] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ============= Source Create / Update =============

class SourceCreate(SourceBase):
    pass


class SourceUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    known_limitations: Optional[str] = None
    schedule_cron: Optional[str] = None
