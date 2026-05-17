import React from "react";
import { statusLabel } from "../lib/format";

const STATUS_STYLES = {
  open: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  closing_soon: "bg-amber-50 text-amber-700 border border-amber-100",
  closed: "bg-slate-100 text-slate-600 border border-slate-200",
  corrigendum_issued: "bg-sky-50 text-sky-700 border border-sky-100",
  deadline_extended: "bg-cyan-50 text-cyan-700 border border-cyan-100",
  awarded: "bg-violet-50 text-violet-700 border border-violet-100",
  cancelled: "bg-red-50 text-red-700 border border-red-100",
  retendered: "bg-indigo-50 text-indigo-700 border border-indigo-100",
  unknown: "bg-[#EEF6FF] text-[#627D98] border border-[#D9EAF7]",
};

const STATUS_DOT = {
  open: "bg-emerald-500",
  closing_soon: "bg-amber-500",
  closed: "bg-slate-400",
  corrigendum_issued: "bg-sky-500",
  deadline_extended: "bg-cyan-500",
  awarded: "bg-violet-500",
  cancelled: "bg-red-500",
  retendered: "bg-indigo-500",
  unknown: "bg-slate-400",
};

export default function StatusBadge({ status, size = "md" }) {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.unknown;
  const dot = STATUS_DOT[status] || STATUS_DOT.unknown;
  const sizeClass = size === "sm" ? "text-[10px] px-2 py-0.5" : "text-[11px] px-2.5 py-1";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wider ${sizeClass} ${styles}`}
      data-testid={`status-badge-${status || "unknown"}`}
    >
      <span className={`dot ${dot}`} />
      {statusLabel(status || "unknown")}
    </span>
  );
}
