# PRD — Renewable Tender Intelligence Platform

## Original Problem Statement (excerpt)
Build a no-login public dashboard called **Renewable Tender Intelligence** that tracks Indian government renewable energy tenders (solar, wind, hybrid, BESS, RTC, rooftop, solar pump, renewable transmission/evacuation). Phase 1 = scrape + display. Phase 2 = email alerts + login.

Stack chosen for this build (per user): **React + FastAPI + MongoDB**.

## Architecture

- **Frontend**: React 19 (CRA), Tailwind CSS, shadcn/ui, lucide-react, sonner toasts, React Router 7.
- **Backend**: FastAPI + Motor (MongoDB).
- **Scrapers**: httpx + BeautifulSoup4 (no Playwright). SECI (HTML table) and KREDL (anchor-extraction) implemented.
- **LLM**: Claude Sonnet 4.5 via `emergentintegrations` (Emergent LLM key) for tender summaries.
- **Auth**: No auth on admin pages for MVP (per user choice).
- **Email**: No email integration. Waitlist captured in DB only.

## User Personas

1. **Renewable Developers** — Large utility-scale tender hunters (SECI/NTPC/GUVNL).
2. **EPC Contractors** — EPC, O&M, rooftop, solar pump, transmission tenders.
3. **Consultants & Tender Teams** — Daily monitoring, corrigenda, summaries.
4. **Analysts & Investors** — Statewise pipeline, agency activity, MW/MWh trends.

## Pages Built (Phase 1)

### Public (no login)
1. `/` Home — hero + search strip + live stats + latest 6 + source preview + trust strip + waitlist
2. `/tenders` Tender Feed — filter sidebar (search, technology, state, status, agency, capacity) + card/table view toggle + sort + pagination
3. `/tenders/:id` Tender Detail — header, AI summary, key facts grid, documents, provenance, timeline
4. `/sources` Source Coverage — health badges, last-run timestamps, known limitations, grouped by priority (P0/P1/P2)
5. `/methodology` Methodology — long-form trust content (data sources, no-CAPTCHA pledge, confidence scoring, freshness rules)
6. `/alerts-interest` Waitlist (Phase 2 prep)

### Admin (no auth)
7. `/admin` Overview — 8 KPI tiles + system status
8. `/admin/sources` Source Registry — table, "Run now" button per source
9. `/admin/scraper-runs` Scraper Runs log — status, log dialog
10. `/admin/review-queue` Review Queue — approve / dismiss low-confidence items
11. `/admin/documents` Document Browser
12. `/admin/duplicates` Duplicate Merge Queue
13. `/admin/parser-debugger` Failed Run Inspector
14. `/admin/alerts-interest` Waitlist viewer

## What's been implemented (16 May 2026)

- ✅ Backend models, sources registry seeded (11 sources: SECI, KREDL, NTPC, CPPP, MSEDCL, UPNEDA, GUVNL, RRECL, TN-eProc, POWERGRID, NHPC)
- ✅ SECI scraper extracting 14 live tenders with real titles, refs, published/deadline dates
- ✅ KREDL scraper (graceful when site is slow)
- ✅ Technology + relevance classifier (8 buckets, keyword-based, deterministic)
- ✅ Capacity extractor (MW + MWh + kW→MW)
- ✅ Status logic (open / closing_soon / closed / unknown / awarded / cancelled / corrigendum_issued / deadline_extended)
- ✅ Canonical tender key for dedupe (agency + reference + title hash)
- ✅ Public APIs: stats, tenders list/detail/facets, documents, events, sources, alerts-interest, summarize
- ✅ Admin APIs: overview, sources, scrape-runs, review-queue, documents, duplicates, parser-debugger, alerts-interest
- ✅ Tender feed with filters (q, technology, state, agency, status, capacity)
- ✅ Tender detail with AI summary (Claude Sonnet 4.5) — cached on tender doc
- ✅ Source health badges (Healthy / Manual seed only / Under setup / Blocked / Disabled / Parser changed)
- ✅ Frontend design: sky-blue + white + navy, Plus Jakarta Sans + Inter + JetBrains Mono fonts
- ✅ All 14 pages built and routed

## Prioritized Backlog (P0/P1/P2)

### P0 (next session)
- More scrapers: MSEDCL, UPNEDA, GUVNL (currently "under setup")
- PDF document download + OCR + extraction
- Corrigendum detection (re-scrape + diff)

### P1
- Duplicate candidate detection job (scheduled)
- Background scheduler (Celery or APScheduler) to scrape periodically
- LLM-powered classification (boost low-confidence cases)

### P2 (Phase 2 build)
- Email alerts (Resend/SendGrid integration)
- Saved searches + magic-link login
- Corrigendum alerts, deadline reminders

## Next Action Items
- Implement remaining state-level scrapers (MSEDCL, UPNEDA, GUVNL)
- Add PDF download pipeline + storage
- Wire scheduled background scraping
