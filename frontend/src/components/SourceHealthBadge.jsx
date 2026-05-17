import React from "react";
import { statusLabel } from "../lib/format";

const HEALTH_STYLES = {
  active: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  healthy: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  partial: "bg-amber-50 text-amber-700 border border-amber-100",
  blocked: "bg-red-50 text-red-700 border border-red-100",
  manual_seed_only: "bg-violet-50 text-violet-700 border border-violet-100",
  parser_changed: "bg-amber-50 text-amber-700 border border-amber-100",
  disabled: "bg-slate-100 text-slate-600 border border-slate-200",
  under_setup: "bg-[#EEF6FF] text-[#627D98] border border-[#D9EAF7]",
};

const HEALTH_DOT = {
  active: "bg-emerald-500",
  healthy: "bg-emerald-500",
  partial: "bg-amber-500",
  blocked: "bg-red-500",
  manual_seed_only: "bg-violet-500",
  parser_changed: "bg-amber-500",
  disabled: "bg-slate-400",
  under_setup: "bg-slate-400",
};

const HEALTH_LABEL = {
  active: "Healthy",
  healthy: "Healthy",
  partial: "Partial",
  blocked: "Blocked",
  manual_seed_only: "Manual Seed Only",
  parser_changed: "Parser Changed",
  disabled: "Disabled",
  under_setup: "Under Setup",
};

export default function SourceHealthBadge({ status }) {
  const style = HEALTH_STYLES[status] || HEALTH_STYLES.under_setup;
  const dot = HEALTH_DOT[status] || HEALTH_DOT.under_setup;
  const label = HEALTH_LABEL[status] || statusLabel(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${style}`}
      data-testid={`source-health-${status}`}
    >
      <span className={`dot ${dot}`} />
      {label}
    </span>
  );
}
