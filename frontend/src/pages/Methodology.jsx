import React from "react";
import Layout from "../components/Layout";
import { ShieldCheck, AlertTriangle, Database, FileCheck, Clock, Globe2 } from "lucide-react";

const SECTIONS = [
  {
    icon: Database,
    title: "Where the data comes from",
    body: `All tenders are sourced from public Indian government portals: SECI, NTPC eProcurement, CPPP (eProcure), POWERGRID, NHPC, state renewable agencies (KREDL, RRECL, UPNEDA, GUVNL), state DISCOMs (MSEDCL), and state eProcurement portals (Rajasthan, Tamil Nadu). Every tender record links back to its original source URL.`,
  },
  {
    icon: ShieldCheck,
    title: "What we will never do",
    body: `We do not bypass CAPTCHA. We do not scrape login-only content without explicit permission. We respect robots.txt where applicable and apply strict per-source rate limits. Sources currently behind CAPTCHA are tracked as "Manual seed only" until permissioned access is available.`,
  },
  {
    icon: FileCheck,
    title: "Confidence & relevance scoring",
    body: `Every tender carries a relevance score (0–100) and a confidence score (0–1). Renewable matches with score ≥ 70 and confidence ≥ 0.75 are auto-published. Records between 0.40 and 0.75 confidence land in an internal review queue. Anything below 30 is treated as irrelevant and hidden from the public feed.`,
  },
  {
    icon: Clock,
    title: "Freshness & timestamps",
    body: `We track three timestamps per record: 'Published' (from source), 'First seen' (when our platform discovered it), and 'Last checked' (the latest scrape that re-verified the record). When a deadline cannot be detected, we display 'Not detected' rather than guessing.`,
  },
  {
    icon: AlertTriangle,
    title: "What you should verify yourself",
    body: `Renewable tender requirements (EMD, eligibility, technical specs, financial bid) must be confirmed from the original source documents. We surface dates, references, and documents to help you find tenders faster — but the source documents are the binding artefacts.`,
  },
  {
    icon: Globe2,
    title: "Deduplication & corrigenda",
    body: `The same tender may surface on the agency portal, CPPP, and a state eProcurement portal. We build a canonical tender key from agency, reference, and normalized title to merge duplicates. Corrigenda are attached to parent tenders as timeline events, not as new tenders.`,
  },
];

export default function Methodology() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="mb-10">
          <div className="data-label">Methodology</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102A43] mt-1">
            How this data is collected.
          </h1>
          <p className="mt-3 text-[#627D98] leading-relaxed">
            A trustworthy intelligence layer starts with transparency. Here is exactly
            how we collect, classify, deduplicate, and surface India's renewable energy
            tenders.
          </p>
        </div>

        <div className="space-y-6">
          {SECTIONS.map((s, i) => (
            <article
              key={s.title}
              className="surface-card p-6 sm:p-8"
              data-testid={`methodology-section-${i}`}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#EEF6FF] inline-flex items-center justify-center flex-shrink-0">
                  <s.icon className="w-5 h-5 text-[#2F80ED]" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#102A43] mb-2">
                    {s.title}
                  </h2>
                  <p className="text-[#627D98] leading-relaxed">{s.body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 surface-card p-6 sm:p-8 bg-gradient-to-br from-white to-[#F0F8FF] border-[#BFE3FF]">
          <h3 className="font-display font-bold text-[#102A43] mb-2">
            Phase 1 acceptance criteria
          </h3>
          <ul className="space-y-2 text-sm text-[#627D98]">
            <li>· Public pages require no login</li>
            <li>· Tender feed supports search and filters</li>
            <li>· Tender detail page clearly shows source and documents</li>
            <li>· Source coverage page shows health and limitations</li>
            <li>· Mobile view is usable</li>
            <li>· Low-confidence records go to internal review before publication</li>
          </ul>
        </div>
      </div>
      <div className="h-16" />
    </Layout>
  );
}
