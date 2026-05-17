import React from "react";
import Layout from "../components/Layout";
import SourceHealthBadge from "../components/SourceHealthBadge";
import { listSources } from "../lib/api";
import { fmtDateTime, stateLabel } from "../lib/format";
import { Skeleton } from "../components/ui/skeleton";
import { Globe2, Database, ShieldAlert, Building2, ExternalLink } from "lucide-react";

const PRIORITY_LABEL = { P0: "Priority 0 · Critical", P1: "Priority 1 · High", P2: "Priority 2 · Medium" };

export default function SourceCoverage() {
  const [sources, setSources] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    listSources()
      .then((d) => setSources(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const byPriority = React.useMemo(() => {
    const groups = { P0: [], P1: [], P2: [] };
    sources.forEach((s) => {
      const p = s.priority || "P2";
      if (!groups[p]) groups[p] = [];
      groups[p].push(s);
    });
    return groups;
  }, [sources]);

  return (
    <Layout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="mb-8">
          <div className="data-label">Source coverage</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102A43] mt-1">
            What we monitor &amp; how.
          </h1>
          <p className="mt-3 text-[#627D98] max-w-3xl leading-relaxed">
            We register every source explicitly, track its health, and disclose known
            limitations. We do not bypass CAPTCHA or scrape login-only content. Sources
            blocked by CAPTCHA are kept as "manual seed only" until permissioned access
            is available.
          </p>
        </div>

        {/* Health summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Sources registered", value: sources.length, icon: Database, c: "blue" },
            {
              label: "Healthy",
              value: sources.filter((s) => s.status === "active").length,
              icon: Globe2,
              c: "emerald",
            },
            {
              label: "Manual seed",
              value: sources.filter((s) => s.status === "manual_seed_only").length,
              icon: ShieldAlert,
              c: "violet",
            },
            {
              label: "Under setup",
              value: sources.filter((s) => s.status === "under_setup").length,
              icon: Building2,
              c: "amber",
            },
          ].map((s) => (
            <div key={s.label} className="surface-card p-5" data-testid={`coverage-stat-${s.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="data-label">{s.label}</span>
                <s.icon className={`w-4 h-4 text-[#2F80ED]`} />
              </div>
              <div className="font-display text-3xl font-bold text-[#102A43] font-mono">
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 bg-[#EEF6FF]" />
            ))}
          </div>
        ) : (
          <>
            {["P0", "P1", "P2"].map((priority) => {
              const list = byPriority[priority] || [];
              if (!list.length) return null;
              return (
                <section key={priority} className="mb-12" data-testid={`priority-section-${priority}`}>
                  <h2 className="font-display text-xl font-bold text-[#102A43] mb-4">
                    {PRIORITY_LABEL[priority]}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {list.map((s) => (
                      <article
                        key={s.id}
                        className="surface-card surface-card-hover p-5"
                        data-testid={`source-card-${s.source_key}`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="min-w-0">
                            <h3 className="font-display font-semibold text-[#102A43] leading-tight">
                              {s.name}
                            </h3>
                            <p className="text-xs text-[#627D98] mt-1">
                              {s.agency_name}
                            </p>
                          </div>
                          <SourceHealthBadge status={s.status} />
                        </div>

                        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs mb-4">
                          <div>
                            <div className="data-label">State</div>
                            <div className="text-[#102A43] mt-0.5">{stateLabel(s.state)}</div>
                          </div>
                          <div>
                            <div className="data-label">Type</div>
                            <div className="text-[#102A43] mt-0.5 capitalize">
                              {(s.source_type || "—").replace(/_/g, " ")}
                            </div>
                          </div>
                          <div>
                            <div className="data-label">Scraper</div>
                            <div className="text-[#102A43] mt-0.5 capitalize">
                              {(s.scraper_type || "—").replace(/_/g, " ")}
                            </div>
                          </div>
                          <div>
                            <div className="data-label">CAPTCHA Risk</div>
                            <div className="text-[#102A43] mt-0.5 capitalize">
                              {s.captcha_risk}
                            </div>
                          </div>
                          <div className="col-span-2">
                            <div className="data-label">Last successful scrape</div>
                            <div className="text-[#102A43] mt-0.5 font-mono">
                              {fmtDateTime(s.last_successful_run_at) || "Awaiting first run"}
                            </div>
                          </div>
                        </div>

                        {s.known_limitations && (
                          <p className="text-xs text-[#627D98] italic border-t border-[#D9EAF7] pt-3">
                            <span className="font-semibold not-italic text-[#102A43]">Known limitations: </span>
                            {s.known_limitations}
                          </p>
                        )}

                        <a
                          href={s.base_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2F80ED] hover:gap-2 transition-all"
                          data-testid={`source-link-${s.source_key}`}
                        >
                          Open official portal <ExternalLink className="w-3 h-3" />
                        </a>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )}
      </div>
      <div className="h-16" />
    </Layout>
  );
}
