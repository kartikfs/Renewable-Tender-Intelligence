import React from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import TenderCard from "../components/TenderCard";
import { getStats, listTenders, listSources, submitAlertInterest } from "../lib/api";
import { fmtDateTime, stateLabel, techLabel } from "../lib/format";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import {
  ArrowRight, Search, Sparkles, Zap, ShieldCheck, Globe2,
  TrendingUp, Clock, Database, CheckCircle2,
} from "lucide-react";
import SourceHealthBadge from "../components/SourceHealthBadge";
import { toast } from "sonner";

const TECHS = [
  { v: "solar", l: "Solar" },
  { v: "wind", l: "Wind" },
  { v: "hybrid", l: "Hybrid" },
  { v: "bess", l: "BESS / Storage" },
  { v: "transmission", l: "Transmission" },
];
const STATES = [
  { v: "", l: "All states" },
  { v: "pan_india", l: "Pan-India" },
  { v: "gujarat", l: "Gujarat" },
  { v: "rajasthan", l: "Rajasthan" },
  { v: "karnataka", l: "Karnataka" },
  { v: "tamil_nadu", l: "Tamil Nadu" },
  { v: "maharashtra", l: "Maharashtra" },
  { v: "uttar_pradesh", l: "Uttar Pradesh" },
];

function StatCard({ label, value, sub, icon: Icon, accent = "blue" }) {
  const accents = {
    blue: "from-[#2F80ED]/8 to-transparent text-[#2F80ED]",
    cyan: "from-[#56CCF2]/12 to-transparent text-[#0E7BB8]",
    emerald: "from-emerald-500/8 to-transparent text-emerald-600",
    amber: "from-amber-500/8 to-transparent text-amber-600",
    violet: "from-violet-500/8 to-transparent text-violet-600",
  };
  return (
    <div className="surface-card p-5 relative overflow-hidden">
      <div
        className={`absolute inset-0 bg-gradient-to-br ${accents[accent].split(" ").slice(0, 2).join(" ")} pointer-events-none`}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <span className="data-label">{label}</span>
          <Icon
            className={`w-4 h-4 ${accents[accent].split(" ").slice(2).join(" ")}`}
            strokeWidth={2}
          />
        </div>
        <div className="font-display text-3xl font-bold text-[#102A43] font-mono tabular-nums">
          {value}
        </div>
        {sub && (
          <div className="text-[11px] text-[#627D98] mt-1.5 line-clamp-1">
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [stats, setStats] = React.useState(null);
  const [latest, setLatest] = React.useState([]);
  const [sources, setSources] = React.useState([]);
  const [keyword, setKeyword] = React.useState("");
  const [tech, setTech] = React.useState("");
  const [stateVal, setStateVal] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const [s, t, src] = await Promise.all([
          getStats(),
          listTenders({ sort: "first_seen_desc", limit: 6 }),
          listSources(),
        ]);
        setStats(s);
        setLatest(t.items || []);
        setSources((src.items || []).slice(0, 6));
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const onSearch = (e) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (tech) params.set("technology", tech);
    if (stateVal) params.set("state", stateVal);
    window.location.href = `/tenders?${params.toString()}`;
  };

  const onWaitlistSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      await submitAlertInterest({ email, company });
      toast.success("You're on the list! We'll notify you when alerts launch.");
      setEmail("");
      setCompany("");
    } catch (err) {
      toast.error("Could not save. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-24 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-[#56CCF2]/20 via-[#2F80ED]/10 to-transparent blur-3xl" />
          <div className="absolute -bottom-32 -left-24 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-[#BFE3FF]/40 to-transparent blur-3xl" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-12">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#D9EAF7] text-xs font-semibold text-[#2F80ED] mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                Phase 1 · Public Tender Discovery
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#102A43] leading-[1.05]">
                Track India's renewable energy{" "}
                <span className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] bg-clip-text text-transparent">
                  tenders
                </span>{" "}
                in one place.
              </h1>
              <p className="mt-5 text-lg text-[#627D98] max-w-2xl leading-relaxed">
                Solar, wind, hybrid, storage, and renewable transmission tenders from
                SECI, NTPC, POWERGRID, GUVNL, KREDL, MSEDCL, UPNEDA &mdash; with
                confidence scoring, deduplication and full source provenance.
              </p>

              {/* Search strip */}
              <form
                onSubmit={onSearch}
                className="mt-8 surface-card p-3 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center max-w-3xl shadow-[0_12px_40px_rgba(47,128,237,0.12)]"
                data-testid="hero-search-form"
              >
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#627D98]" />
                  <Input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Search tender title, reference, agency..."
                    data-testid="hero-search-input"
                    className="pl-9 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-11 text-[15px] placeholder:text-[#829AB1]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:flex gap-2">
                  <Select value={tech} onValueChange={setTech}>
                    <SelectTrigger
                      className="sm:w-[170px] h-11 border-[#D9EAF7] text-[#102A43] data-[placeholder]:text-[#829AB1]"
                      data-testid="hero-tech-select"
                    >
                      <SelectValue placeholder="Technology" />
                    </SelectTrigger>
                    <SelectContent>
                      {TECHS.map((t) => (
                        <SelectItem key={t.v} value={t.v}>
                          {t.l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={stateVal} onValueChange={(v) => setStateVal(v === "all" ? "" : v)}>
                    <SelectTrigger
                      className="sm:w-[170px] h-11 border-[#D9EAF7] text-[#102A43] data-[placeholder]:text-[#829AB1]"
                      data-testid="hero-state-select"
                    >
                      <SelectValue placeholder="State" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All states</SelectItem>
                      {STATES.slice(1).map((s) => (
                        <SelectItem key={s.v} value={s.v}>
                          {s.l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="submit"
                  className="h-11 px-5 bg-[#2F80ED] hover:bg-[#1E60B8] text-white font-semibold"
                  data-testid="hero-search-submit"
                >
                  Search
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap gap-2 max-w-2xl">
                {["solar", "wind", "hybrid", "bess", "rooftop"].map((t) => (
                  <Link
                    key={t}
                    to={`/tenders?technology=${t}`}
                    className="inline-flex items-center px-3 py-1.5 rounded-full bg-white border border-[#D9EAF7] text-xs font-medium text-[#102A43] hover:bg-[#F0F8FF] hover:border-[#BFE3FF] transition-colors"
                    data-testid={`hero-chip-${t}`}
                  >
                    {techLabel(t)} →
                  </Link>
                ))}
              </div>
            </div>

            {/* Right side: live stats preview */}
            <div className="lg:col-span-5 lg:pt-2">
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Tenders Tracked"
                  value={stats?.total_tenders ?? "—"}
                  sub="Renewable & adjacent"
                  icon={Database}
                  accent="blue"
                />
                <StatCard
                  label="Open Now"
                  value={stats?.open_tenders ?? "—"}
                  sub="Accepting bids"
                  icon={CheckCircle2}
                  accent="emerald"
                />
                <StatCard
                  label="Closing in 7 days"
                  value={stats?.closing_in_7_days ?? "—"}
                  sub="Urgent attention"
                  icon={Clock}
                  accent="amber"
                />
                <StatCard
                  label="Sources Monitored"
                  value={stats?.sources_monitored ?? "—"}
                  sub={`${stats?.sources_healthy ?? 0} healthy`}
                  icon={Globe2}
                  accent="cyan"
                />
              </div>
              <div className="mt-3 surface-card p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EEF6FF] inline-flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-[#2F80ED]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="data-label">Last successful scrape</div>
                  <div className="text-sm font-medium text-[#102A43] truncate">
                    {stats?.last_successful_scrape_at
                      ? `${stats?.last_successful_scrape_source || "Source"} · ${fmtDateTime(stats.last_successful_scrape_at)}`
                      : "Awaiting first scrape"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Latest tenders ===== */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="data-label">Latest discovered</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] mt-1">
              Most recent renewable tenders
            </h2>
          </div>
          <Link
            to="/tenders"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F80ED] hover:gap-2 transition-all"
            data-testid="latest-view-all"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {latest.length === 0 ? (
          <div className="surface-card p-10 text-center" data-testid="empty-latest">
            <p className="text-[#627D98]">
              We are setting up source monitoring. Try viewing Source Coverage or check
              back after the first scrape.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latest.map((t) => (
              <TenderCard key={t.id} tender={t} />
            ))}
          </div>
        )}
      </section>

      {/* ===== Source coverage preview ===== */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <div className="data-label">Source coverage</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] mt-1">
              What we monitor.
            </h2>
            <p className="mt-3 text-[#627D98] leading-relaxed">
              We track P0 central agencies and renewable-heavy state portals. Each source
              shows live health, last successful scrape, and known limitations.
            </p>
            <Link
              to="/sources"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2F80ED] hover:gap-3 transition-all"
              data-testid="sources-view-all"
            >
              Full source registry <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sources.map((s) => (
              <Link
                key={s.id}
                to="/sources"
                className="surface-card surface-card-hover p-4 flex items-start justify-between gap-3"
                data-testid={`source-preview-${s.source_key}`}
              >
                <div className="min-w-0">
                  <div className="font-display font-semibold text-[#102A43] truncate">
                    {s.name}
                  </div>
                  <div className="text-xs text-[#627D98] mt-1 truncate">
                    {s.agency_name} · {stateLabel(s.state)} · {s.priority}
                  </div>
                </div>
                <SourceHealthBadge status={s.status} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Trust strip ===== */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="surface-card p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "Public sources only",
              body: "We never bypass CAPTCHA or scrape login-only content. All data comes from official government portals.",
            },
            {
              icon: Sparkles,
              title: "Confidence scoring",
              body: "Each tender carries a confidence score. Low-confidence records go to internal review before publication.",
            },
            {
              icon: Zap,
              title: "Deadline accuracy",
              body: "We track every corrigendum and deadline extension and surface the latest date with full history.",
            },
          ].map((it) => (
            <div key={it.title} className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EEF6FF] inline-flex items-center justify-center">
                <it.icon className="w-5 h-5 text-[#2F80ED]" strokeWidth={2} />
              </div>
              <div className="font-display font-bold text-[#102A43]">{it.title}</div>
              <p className="text-sm text-[#627D98] leading-relaxed">{it.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Waitlist ===== */}
      <section
        className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-20"
        id="alerts-waitlist"
      >
        <div className="surface-card p-8 sm:p-10 lg:p-14 grid lg:grid-cols-2 gap-10 items-center bg-gradient-to-br from-white via-white to-[#F0F8FF] border-[#BFE3FF]">
          <div>
            <div className="data-label">Coming in phase 2</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] mt-1 leading-tight">
              Get notified when alert subscriptions launch.
            </h2>
            <p className="mt-3 text-[#627D98] leading-relaxed">
              Save filters, receive instant or digest alerts on new tenders, corrigenda,
              and deadline extensions. Email-first, no login required.
            </p>
          </div>
          <form
            onSubmit={onWaitlistSubmit}
            className="grid gap-3"
            data-testid="waitlist-form"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your work email *"
              className="h-12 bg-white border-[#D9EAF7] focus-visible:ring-[#2F80ED]"
              data-testid="waitlist-email-input"
            />
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company (optional)"
              className="h-12 bg-white border-[#D9EAF7] focus-visible:ring-[#2F80ED]"
              data-testid="waitlist-company-input"
            />
            <Button
              type="submit"
              disabled={submitting}
              className="h-12 bg-[#2F80ED] hover:bg-[#1E60B8] text-white font-semibold"
              data-testid="waitlist-submit-btn"
            >
              {submitting ? "Saving..." : "Join the waitlist"}
            </Button>
            <p className="text-xs text-[#627D98]">
              We only use your email to notify you about product availability. No spam.
            </p>
          </form>
        </div>
      </section>

      <div className="h-16" />
    </Layout>
  );
}
