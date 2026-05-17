import React from "react";
import { adminParserDebugger } from "../../lib/api";
import { Skeleton } from "../../components/ui/skeleton";
import { fmtDateTime } from "../../lib/format";
import { Bug } from "lucide-react";

export default function ParserDebugger() {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminParserDebugger()
      .then((d) => setItems(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-parser-debugger">
      <div className="mb-6">
        <div className="data-label">Parser debugger</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Parser Debugger
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          Failed and partial scrape runs with logs for inspection.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-40 bg-[#EEF6FF]" />
      ) : items.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="debugger-empty">
          <Bug className="w-8 h-8 mx-auto mb-3 text-[#BFE3FF]" />
          No failed runs to debug. All scrapers are operating normally.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <details
              key={r.id}
              className="surface-card overflow-hidden"
              data-testid={`debug-run-${r.id}`}
            >
              <summary className="cursor-pointer p-4 flex items-center justify-between gap-3 hover:bg-[#F0F8FF]">
                <div className="min-w-0">
                  <div className="font-semibold text-[#102A43]">{r.source_name}</div>
                  <div className="text-xs text-[#627D98] font-mono">
                    {fmtDateTime(r.started_at)} → {fmtDateTime(r.finished_at) || "running"}
                  </div>
                </div>
                <span className="pill bg-red-50 text-red-700 border border-red-100">
                  {r.status}
                </span>
              </summary>
              <div className="p-4 border-t border-[#D9EAF7] space-y-3 text-sm">
                {r.error_message && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-xs">
                    {r.error_message}
                  </div>
                )}
                <div>
                  <div className="data-label mb-2">Log</div>
                  <pre className="bg-[#F7FBFF] border border-[#D9EAF7] rounded-lg p-3 text-xs font-mono overflow-x-auto max-h-80">
                    {(r.log || []).join("\n") || "(no log)"}
                  </pre>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
