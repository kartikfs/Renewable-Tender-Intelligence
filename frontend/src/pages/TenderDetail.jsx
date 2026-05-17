import React from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import TechBadge from "../components/TechBadge";
import {
  getTender, getTenderDocs, getTenderEvents, summarizeTender,
} from "../lib/api";
import {
  fmtDate, fmtDateTime, fmtCapacity, stateLabel, daysUntil,
} from "../lib/format";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { toast } from "sonner";
import {
  ArrowLeft, ExternalLink, FileText, Sparkles, Clock,
  Building2, MapPin, Calendar, Zap, ShieldCheck, AlertCircle,
} from "lucide-react";

const FACTS_ORDER = [
  ["tender_external_id", "Tender ID"],
  ["tender_reference", "Reference No."],
  ["agency_name", "Agency"],
  ["agency_type", "Agency Type"],
  ["source_name", "Source Portal"],
  ["state", "State", (v) => stateLabel(v)],
  ["location_text", "Location"],
  ["published_date", "Published", (v) => fmtDate(v)],
  ["submission_deadline", "Submission Deadline", (v) => fmtDate(v)],
  ["bid_opening_date", "Bid Opening", (v) => fmtDate(v)],
  ["pre_bid_meeting_date", "Pre-bid Meeting", (v) => fmtDate(v)],
  ["capacity_mw", "Capacity", (v) => fmtCapacity(v)],
  ["capacity_mwh", "Energy (MWh)", (v) => (v != null ? `${v} MWh` : null)],
  ["tender_value_inr", "Tender Value (INR)", (v) => (v ? `₹ ${v.toLocaleString("en-IN")}` : null)],
  ["emd_inr", "EMD", (v) => (v ? `₹ ${v.toLocaleString("en-IN")}` : null)],
  ["document_fee_inr", "Document Fee"],
  ["contract_type", "Contract Type"],
  ["form_of_contract", "Form of Contract"],
  ["tender_category", "Category"],
  ["work_period_days", "Work Period (days)"],
  ["bid_validity_days", "Bid Validity (days)"],
];

function Fact({ label, value }) {
  return (
    <div>
      <div className="data-label">{label}</div>
      <div className="text-sm font-medium text-[#102A43] mt-1 font-mono break-words">
        {value || <span className="text-[#829AB1] font-sans">Not detected</span>}
      </div>
    </div>
  );
}

function EventItem({ event, isLast }) {
  return (
    <li className="relative pl-8 pb-6 last:pb-0">
      <span className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-[#2F80ED] ring-4 ring-[#EEF6FF]" />
      {!isLast && (
        <span className="absolute left-[5px] top-5 bottom-0 w-px bg-[#D9EAF7]" />
      )}
      <div className="data-label">
        {event.event_type?.replace(/_/g, " ")}
      </div>
      <div className="text-sm font-semibold text-[#102A43] mt-1">
        {event.event_title || event.summary || "—"}
      </div>
      {event.event_date && (
        <div className="text-xs font-mono text-[#627D98] mt-1">
          {fmtDateTime(event.event_date)}
        </div>
      )}
    </li>
  );
}

export default function TenderDetail() {
  const { id } = useParams();
  const [tender, setTender] = React.useState(null);
  const [docs, setDocs] = React.useState([]);
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [summarizing, setSummarizing] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [t, d, e] = await Promise.all([
        getTender(id),
        getTenderDocs(id),
        getTenderEvents(id),
      ]);
      setTender(t);
      setDocs(d.items || []);
      setEvents(e.items || []);
    } catch (err) {
      toast.error("Could not load tender");
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    load();
  }, [load]);

  const onSummarize = async () => {
    setSummarizing(true);
    try {
      const r = await summarizeTender(id);
      setTender((t) => ({ ...t, summary: r.summary }));
      toast.success(r.cached ? "Loaded cached summary" : "Summary generated");
    } catch (err) {
      toast.error("Summary unavailable");
    } finally {
      setSummarizing(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Skeleton className="h-8 w-32 mb-6 bg-[#EEF6FF]" />
          <Skeleton className="h-12 w-3/4 mb-4 bg-[#EEF6FF]" />
          <Skeleton className="h-32 w-full mb-6 bg-[#EEF6FF]" />
          <Skeleton className="h-96 w-full bg-[#EEF6FF]" />
        </div>
      </Layout>
    );
  }

  if (!tender) {
    return (
      <Layout>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h2 className="font-display text-2xl text-[#102A43]">Tender not found</h2>
          <Link to="/tenders" className="text-[#2F80ED] mt-4 inline-block">
            ← Back to feed
          </Link>
        </div>
      </Layout>
    );
  }

  const d = daysUntil(tender.submission_deadline);

  return (
    <Layout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/tenders"
          className="inline-flex items-center gap-1.5 text-sm text-[#627D98] hover:text-[#2F80ED] mb-5"
          data-testid="back-to-feed"
        >
          <ArrowLeft className="w-4 h-4" /> Back to tender feed
        </Link>

        {/* Header */}
        <div className="surface-card p-6 sm:p-8 mb-6" data-testid="tender-header">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <StatusBadge status={tender.status} />
            {(tender.technology || []).map((t) => (
              <TechBadge key={t} tech={t} />
            ))}
            {tender.confidence_score != null && (
              <span className="pill bg-[#EEF6FF] text-[#102A43] border border-[#D9EAF7]">
                Confidence {Math.round((tender.confidence_score || 0) * 100)}%
              </span>
            )}
          </div>

          <h1
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#102A43] leading-tight"
            data-testid="tender-title"
          >
            {tender.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#627D98]">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span className="font-semibold text-[#102A43]">{tender.agency_name}</span>
            </span>
            {tender.state && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {stateLabel(tender.state)}
              </span>
            )}
            {tender.capacity_mw != null && (
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span className="font-mono font-semibold text-[#102A43]">
                  {fmtCapacity(tender.capacity_mw)}
                </span>
              </span>
            )}
            {tender.submission_deadline && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span className="font-mono font-semibold text-[#102A43]">
                  {fmtDate(tender.submission_deadline)}
                </span>
                {d != null && d >= 0 && d <= 30 && (
                  <span className="text-xs">({d} days left)</span>
                )}
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={tender.source_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="open-source-btn"
            >
              <Button className="bg-[#2F80ED] hover:bg-[#1E60B8] text-white">
                Open original source
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </a>
            <Button
              variant="outline"
              onClick={onSummarize}
              disabled={summarizing}
              className="border-[#D9EAF7] text-[#102A43] hover:bg-[#F0F8FF]"
              data-testid="generate-summary-btn"
            >
              <Sparkles className="w-4 h-4 mr-2 text-[#2F80ED]" />
              {summarizing ? "Generating..." : tender.summary ? "Refresh AI summary" : "Generate AI summary"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Key facts + Summary + Provenance */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Summary */}
            {tender.summary && (
              <div className="surface-card p-6" data-testid="ai-summary">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-[#2F80ED]" />
                  <h3 className="font-display font-bold text-[#102A43]">AI Summary</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ["scope_of_work", "Scope of Work"],
                    ["who_can_bid", "Who Can Bid"],
                    ["important_dates", "Important Dates"],
                    ["capacity_and_location", "Capacity & Location"],
                    ["fees_and_emd", "Fees & EMD"],
                    ["contract_model", "Contract Model"],
                    ["uncertainties", "Uncertainties"],
                  ].map(([k, label]) => (
                    <div key={k} className="border-l-2 border-[#BFE3FF] pl-3 py-1">
                      <div className="data-label">{label}</div>
                      <div className="text-sm text-[#102A43] mt-1 leading-relaxed">
                        {tender.summary[k] || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key facts */}
            <div className="surface-card p-6" data-testid="key-facts">
              <h3 className="font-display font-bold text-[#102A43] mb-5">Key facts</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
                {FACTS_ORDER.map(([k, label, fn]) => {
                  const v = tender[k];
                  const display = fn ? fn(v) : v;
                  return <Fact key={k} label={label} value={display} />;
                })}
              </div>
            </div>

            {/* Documents */}
            <div className="surface-card p-6" data-testid="documents-list">
              <h3 className="font-display font-bold text-[#102A43] mb-5">Documents</h3>
              {docs.length === 0 ? (
                <p className="text-sm text-[#627D98]">
                  No documents downloaded yet. Open the original source for the latest
                  tender documents.
                </p>
              ) : (
                <ul className="space-y-2">
                  {docs.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-[#D9EAF7] hover:bg-[#F0F8FF] transition-colors"
                    >
                      <FileText className="w-4 h-4 text-[#2F80ED]" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#102A43] truncate">
                          {doc.file_name || doc.document_type}
                        </div>
                        <div className="text-xs text-[#627D98]">
                          {doc.document_type} · {doc.mime_type || "unknown"}
                        </div>
                      </div>
                      <a
                        href={doc.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline" className="border-[#D9EAF7]">
                          Open
                        </Button>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Provenance */}
            <div className="surface-card p-6" data-testid="provenance">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="font-display font-bold text-[#102A43]">
                  Source Provenance
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Fact label="First seen by platform" value={fmtDateTime(tender.first_seen_at)} />
                <Fact label="Last checked" value={fmtDateTime(tender.last_seen_at)} />
                <Fact label="Source" value={tender.source_name} />
                <Fact
                  label="Confidence score"
                  value={`${Math.round((tender.confidence_score || 0) * 100)}%`}
                />
                <Fact label="Relevance" value={`${tender.relevance_score} (${tender.relevance_label})`} />
                <Fact label="Review status" value={tender.review_status} />
              </div>
              {tender.confidence_score < 0.75 && (
                <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  This record has lower-than-default confidence. Verify all details from
                  the original source before bidding.
                </div>
              )}
            </div>
          </div>

          {/* Right: Timeline */}
          <div className="space-y-6">
            <div className="surface-card p-6 sticky top-24" data-testid="event-timeline">
              <h3 className="font-display font-bold text-[#102A43] mb-5">Timeline</h3>
              {events.length === 0 ? (
                <p className="text-sm text-[#627D98]">No events yet.</p>
              ) : (
                <ul>
                  {events.map((e, i) => (
                    <EventItem key={e.id} event={e} isLast={i === events.length - 1} />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="h-16" />
    </Layout>
  );
}
