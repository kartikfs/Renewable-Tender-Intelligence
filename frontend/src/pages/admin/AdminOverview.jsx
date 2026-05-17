import React from "react";
import { Link } from "react-router-dom";
import { adminOverview } from "../../lib/api";
import {
  Database, Activity, ClipboardCheck, FileText, GitMerge, Bug,
  TrendingUp, AlertTriangle, CheckCircle2,
} from "lucide-react";
import { Skeleton } from "../../components/ui/skeleton";

function Stat({ label, value, sub, icon: Icon, accent = "blue", to }) {
  const accents = {
    blue: "text-[#2F80ED]",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    red: "text-red-600",
    violet: "text-violet-600",
  };
  const Card = to ? Link : "div";
  return (
    <Card
      to={to}
      className={`surface-card p-5 block ${to ? "surface-card-hover" : ""}`}
      data-testid={`admin-stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="data-label">{label}</span>
        <Icon className={`w-4 h-4 ${accents[accent]}`} />
      </div>
      <div className="font-display text-3xl font-bold text-[#102A43] font-mono tabular-nums">
        {value}
      </div>
      {sub && <div className="text-[11px] text-[#627D98] mt-1.5">{sub}</div>}
    </Card>
  );
}

export default function AdminOverview() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminOverview()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <Skeleton className="h-10 w-64 mb-6 bg-[#EEF6FF]" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-28 bg-[#EEF6FF]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-overview">
      <div className="mb-8">
        <div className="data-label">Admin overview</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Tender Intelligence Control Center
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          System health, scraper status, and review queue at a glance.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Stat
          label="Total Sources"
          value={data?.total_sources ?? 0}
          sub={`${data?.healthy_sources ?? 0} healthy`}
          icon={Database}
          accent="blue"
          to="/admin/sources"
        />
        <Stat
          label="Scraper Runs Today"
          value={data?.scraper_runs_today ?? 0}
          icon={Activity}
          accent="violet"
          to="/admin/scraper-runs"
        />
        <Stat
          label="New Tenders Today"
          value={data?.new_tenders_today ?? 0}
          icon={TrendingUp}
          accent="emerald"
        />
        <Stat
          label="Pending Review"
          value={data?.pending_review ?? 0}
          icon={ClipboardCheck}
          accent="amber"
          to="/admin/review-queue"
        />
        <Stat
          label="Documents Stored"
          value={data?.documents_total ?? 0}
          icon={FileText}
          accent="blue"
          to="/admin/documents"
        />
        <Stat
          label="Duplicates"
          value={data?.duplicate_candidates ?? 0}
          icon={GitMerge}
          accent="violet"
          to="/admin/duplicates"
        />
        <Stat
          label="Parser Failures"
          value={data?.parser_failures ?? 0}
          icon={Bug}
          accent="red"
          to="/admin/parser-debugger"
        />
        <Stat
          label="Blocked Sources"
          value={data?.blocked_sources ?? 0}
          sub="CAPTCHA / manual seed"
          icon={AlertTriangle}
          accent="amber"
        />
      </div>

      {/* Health strip */}
      <div className="surface-card p-6 mb-6">
        <h2 className="font-display font-bold text-[#102A43] mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          System status
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <li className="flex items-center justify-between p-3 rounded-lg border border-[#D9EAF7]">
            <span className="text-[#627D98]">API</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="dot bg-emerald-500" /> Online
            </span>
          </li>
          <li className="flex items-center justify-between p-3 rounded-lg border border-[#D9EAF7]">
            <span className="text-[#627D98]">Database (MongoDB)</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="dot bg-emerald-500" /> Connected
            </span>
          </li>
          <li className="flex items-center justify-between p-3 rounded-lg border border-[#D9EAF7]">
            <span className="text-[#627D98]">LLM (Claude Sonnet 4.5)</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="dot bg-emerald-500" /> Configured
            </span>
          </li>
          <li className="flex items-center justify-between p-3 rounded-lg border border-[#D9EAF7]">
            <span className="text-[#627D98]">Scrapers</span>
            <span className="text-[#102A43] font-medium font-mono">
              SECI · KREDL
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
