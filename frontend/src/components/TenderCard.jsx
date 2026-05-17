import React from "react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import TechBadge from "./TechBadge";
import { fmtDate, fmtCapacity, daysUntil, stateLabel } from "../lib/format";
import { Calendar, MapPin, Building2, Zap, ChevronRight } from "lucide-react";

export default function TenderCard({ tender }) {
  const d = daysUntil(tender.submission_deadline);
  const deadlineLabel = fmtDate(tender.submission_deadline);
  const deadlineUrgent = d != null && d >= 0 && d <= 7;

  return (
    <Link
      to={`/tenders/${tender.id}`}
      data-testid={`tender-card-${tender.id}`}
      className="block group fade-in-up"
    >
      <article className="surface-card surface-card-hover p-5 sm:p-6 h-full flex flex-col">
        {/* Top row: status + tech badges */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <StatusBadge status={tender.status} />
          {(tender.technology || []).slice(0, 3).map((t) => (
            <TechBadge key={t} tech={t} />
          ))}
          {tender.confidence_score != null && tender.confidence_score < 0.75 && (
            <span className="pill bg-amber-50 text-amber-700 border border-amber-100">
              Needs Review
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          className="font-display text-lg sm:text-xl font-semibold leading-snug text-[#102A43] line-clamp-2 mb-3 group-hover:text-[#2F80ED] transition-colors"
          data-testid={`tender-title-${tender.id}`}
        >
          {tender.title}
        </h3>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#627D98] mb-5">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="font-medium text-[#102A43]">{tender.agency_name}</span>
          </span>
          {tender.state && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              {stateLabel(tender.state)}
            </span>
          )}
          {tender.capacity_mw != null && (
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="font-mono font-semibold text-[#102A43]">
                {fmtCapacity(tender.capacity_mw)}
              </span>
            </span>
          )}
        </div>

        {/* Bottom row: published + deadline */}
        <div className="mt-auto pt-4 border-t border-[#D9EAF7] flex items-end justify-between gap-3">
          <div>
            <div className="data-label">Published</div>
            <div className="text-sm font-mono text-[#102A43] mt-0.5">
              {fmtDate(tender.published_date) || "—"}
            </div>
          </div>
          <div className="text-right">
            <div className="data-label">Deadline</div>
            <div
              className={`text-sm font-mono mt-0.5 font-semibold ${
                deadlineUrgent ? "text-amber-600" : "text-[#102A43]"
              }`}
            >
              {deadlineLabel || "Not detected"}
              {d != null && d >= 0 && d <= 30 && (
                <span className="ml-1.5 text-[11px] font-normal text-[#627D98]">
                  ({d}d)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Source + open arrow */}
        <div className="mt-4 flex items-center justify-between text-[11px] text-[#627D98] font-semibold tracking-wider uppercase">
          <span>via {tender.source_name}</span>
          <span className="inline-flex items-center gap-1 text-[#2F80ED] group-hover:gap-2 transition-all">
            View details <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}
