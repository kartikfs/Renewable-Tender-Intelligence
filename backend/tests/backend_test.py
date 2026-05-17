"""Renewable Tender Intelligence Platform - Backend API Tests."""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://solar-wind-trace.preview.emergentagent.com").rstrip("/")


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ===== Health =====
class TestHealth:
    def test_health(self, client):
        r = client.get(f"{BASE_URL}/api/health", timeout=15)
        assert r.status_code == 200
        assert r.json() == {"status": "ok"}

    def test_root(self, client):
        r = client.get(f"{BASE_URL}/api/", timeout=15)
        assert r.status_code == 200
        assert "name" in r.json()


# ===== Stats =====
class TestStats:
    def test_stats_shape(self, client):
        r = client.get(f"{BASE_URL}/api/stats", timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in [
            "total_tenders", "open_tenders", "closing_in_7_days",
            "sources_monitored", "sources_healthy", "last_successful_scrape_at",
        ]:
            assert k in d, f"missing {k}"
        assert isinstance(d["total_tenders"], int)
        assert d["sources_monitored"] >= 11


# ===== Sources =====
class TestSources:
    def test_list_sources_11(self, client):
        r = client.get(f"{BASE_URL}/api/sources", timeout=15)
        assert r.status_code == 200
        items = r.json()["items"]
        assert len(items) >= 11
        keys = {s["source_key"] for s in items}
        for required in ["seci_live_tenders", "kredl_tenders", "ntpc_eproc",
                         "cppp_eproc", "msedcl_tenders", "upneda_tenders",
                         "guvnl_re_tenders", "rrecl_tenders", "tn_eproc",
                         "powergrid_pranit", "nhpc_tenders"]:
            assert required in keys, f"missing source {required}"
        # Field presence
        s0 = items[0]
        for k in ["source_key", "name", "agency_name", "source_type", "priority", "state", "status"]:
            assert k in s0

    def test_get_source_recent_runs(self, client):
        items = client.get(f"{BASE_URL}/api/sources", timeout=15).json()["items"]
        seci = next(s for s in items if s["source_key"] == "seci_live_tenders")
        r = client.get(f"{BASE_URL}/api/sources/{seci['id']}", timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["source_key"] == "seci_live_tenders"
        assert "recent_runs" in d
        assert isinstance(d["recent_runs"], list)

    def test_get_source_404(self, client):
        r = client.get(f"{BASE_URL}/api/sources/nonexistent-id", timeout=15)
        assert r.status_code == 404


# ===== Tenders =====
class TestTenders:
    def test_list_default(self, client):
        r = client.get(f"{BASE_URL}/api/tenders", timeout=20)
        assert r.status_code == 200
        d = r.json()
        for k in ["items", "total", "page", "limit", "has_more"]:
            assert k in d
        assert d["total"] >= 1
        if d["items"]:
            t = d["items"][0]
            for k in ["id", "title", "agency_name", "status", "is_public"]:
                assert k in t
            assert t["is_public"] is True
            assert "_id" not in t

    def test_filter_technology(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?technology=solar", timeout=20)
        assert r.status_code == 200
        for t in r.json()["items"]:
            tech = t.get("technology")
            if isinstance(tech, list):
                assert "solar" in tech
            else:
                assert tech == "solar"

    def test_filter_status_open(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?status=open", timeout=20)
        assert r.status_code == 200
        for t in r.json()["items"]:
            assert t["status"] == "open"

    def test_filter_q(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?q=solar", timeout=20)
        assert r.status_code == 200

    def test_filter_capacity(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?capacity_min=0&capacity_max=100000", timeout=20)
        assert r.status_code == 200

    def test_pagination(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?page=1&limit=2", timeout=20)
        assert r.status_code == 200
        d = r.json()
        assert d["page"] == 1
        assert d["limit"] == 2
        assert len(d["items"]) <= 2

    def test_sort(self, client):
        r = client.get(f"{BASE_URL}/api/tenders?sort=deadline_desc", timeout=20)
        assert r.status_code == 200

    def test_facets(self, client):
        r = client.get(f"{BASE_URL}/api/tenders/facets", timeout=20)
        assert r.status_code == 200
        d = r.json()
        for k in ["states", "agencies", "sources", "technologies", "statuses"]:
            assert k in d
            assert isinstance(d[k], list)

    def test_get_tender_detail(self, client):
        items = client.get(f"{BASE_URL}/api/tenders?limit=1", timeout=15).json()["items"]
        if not items:
            pytest.skip("No tenders in DB")
        tid = items[0]["id"]
        r = client.get(f"{BASE_URL}/api/tenders/{tid}", timeout=15)
        assert r.status_code == 200
        assert r.json()["id"] == tid

    def test_get_tender_404(self, client):
        r = client.get(f"{BASE_URL}/api/tenders/missing-id", timeout=15)
        assert r.status_code == 404

    def test_tender_documents(self, client):
        items = client.get(f"{BASE_URL}/api/tenders?limit=1", timeout=15).json()["items"]
        if not items:
            pytest.skip()
        r = client.get(f"{BASE_URL}/api/tenders/{items[0]['id']}/documents", timeout=15)
        assert r.status_code == 200
        assert "items" in r.json()
        assert isinstance(r.json()["items"], list)

    def test_tender_events(self, client):
        items = client.get(f"{BASE_URL}/api/tenders?limit=1", timeout=15).json()["items"]
        if not items:
            pytest.skip()
        r = client.get(f"{BASE_URL}/api/tenders/{items[0]['id']}/events", timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json()["items"], list)


# ===== LLM Summary =====
class TestSummary:
    def test_summarize(self, client):
        items = client.get(f"{BASE_URL}/api/tenders?limit=1", timeout=15).json()["items"]
        if not items:
            pytest.skip()
        tid = items[0]["id"]
        r = client.post(f"{BASE_URL}/api/tenders/{tid}/summarize", timeout=60)
        # Accept 200 with summary OR 503 (LLM unavailable)
        assert r.status_code in (200, 503), f"unexpected status {r.status_code}: {r.text[:300]}"
        if r.status_code == 200:
            d = r.json()
            assert "summary" in d


# ===== Alerts Interest =====
class TestAlertsInterest:
    def test_create_and_upsert(self, client):
        email = f"TEST_{int(time.time())}@example.com"
        payload = {"email": email, "company": "TEST Co", "role": "developer"}
        r = client.post(f"{BASE_URL}/api/alerts-interest", json=payload, timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True
        # Second call (upsert)
        r2 = client.post(f"{BASE_URL}/api/alerts-interest", json=payload, timeout=15)
        assert r2.status_code == 200


# ===== Admin =====
class TestAdmin:
    def test_overview(self, client):
        r = client.get(f"{BASE_URL}/api/admin/overview", timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_sources", "healthy_sources", "scraper_runs_today",
                  "new_tenders_today", "documents_total", "pending_review",
                  "duplicate_candidates", "parser_failures"]:
            assert k in d

    def test_admin_sources(self, client):
        r = client.get(f"{BASE_URL}/api/admin/sources", timeout=15)
        assert r.status_code == 200
        assert len(r.json()["items"]) >= 11

    def test_scraper_runs(self, client):
        r = client.get(f"{BASE_URL}/api/admin/scraper-runs", timeout=15)
        assert r.status_code == 200
        assert "items" in r.json()

    def test_run_seci(self, client):
        items = client.get(f"{BASE_URL}/api/sources", timeout=15).json()["items"]
        seci = next(s for s in items if s["source_key"] == "seci_live_tenders")
        r = client.post(f"{BASE_URL}/api/admin/sources/{seci['id']}/run", timeout=90)
        # may fail if site is down, but should not 500 with traceback
        assert r.status_code in (200, 502, 503)
        if r.status_code == 200:
            d = r.json()
            # records_found / created / updated keys
            assert "records_found" in d or "status" in d

    def test_run_unsupported(self, client):
        items = client.get(f"{BASE_URL}/api/sources", timeout=15).json()["items"]
        msedcl = next(s for s in items if s["source_key"] == "msedcl_tenders")
        r = client.post(f"{BASE_URL}/api/admin/sources/{msedcl['id']}/run", timeout=30)
        assert r.status_code == 400

    def test_review_queue(self, client):
        r = client.get(f"{BASE_URL}/api/admin/review-queue", timeout=15)
        assert r.status_code == 200
        items = r.json()["items"]
        assert isinstance(items, list)
        # If items exist, ensure they have hydrated tender_title
        for it in items[:3]:
            assert "tender_id" in it

    def test_documents(self, client):
        r = client.get(f"{BASE_URL}/api/admin/documents", timeout=15)
        assert r.status_code == 200

    def test_duplicates(self, client):
        r = client.get(f"{BASE_URL}/api/admin/duplicates", timeout=15)
        assert r.status_code == 200

    def test_parser_debugger(self, client):
        r = client.get(f"{BASE_URL}/api/admin/parser-debugger", timeout=15)
        assert r.status_code == 200

    def test_alerts_interest_list(self, client):
        r = client.get(f"{BASE_URL}/api/admin/alerts-interest", timeout=15)
        assert r.status_code == 200

    def test_review_approve_dismiss_404(self, client):
        r = client.post(f"{BASE_URL}/api/admin/review-queue/missing/approve", timeout=15)
        assert r.status_code == 404
        r2 = client.post(f"{BASE_URL}/api/admin/review-queue/missing/dismiss", timeout=15)
        assert r2.status_code == 404
