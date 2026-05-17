import React from "react";
import { adminListSources, adminRunSource } from "../../lib/api";
import SourceHealthBadge from "../../components/SourceHealthBadge";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { Play, Loader2, ExternalLink } from "lucide-react";
import { fmtDateTime, stateLabel } from "../../lib/format";
import { toast } from "sonner";

export default function SourceRegistry() {
  const [sources, setSources] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [running, setRunning] = React.useState({});

  const load = () => {
    setLoading(true);
    adminListSources()
      .then((d) => setSources(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  React.useEffect(load, []);

  const onRun = async (s) => {
    setRunning((r) => ({ ...r, [s.id]: true }));
    try {
      const res = await adminRunSource(s.id);
      if (res.status === "success") {
        toast.success(
          `${s.name}: ${res.records_found} found · ${res.records_created} created · ${res.records_updated} updated`
        );
      } else {
        toast.error(`${s.name} failed: ${res.error_message || "unknown error"}`);
      }
      load();
    } catch (err) {
      const detail = err.response?.data?.detail || err.message;
      toast.error(`Run failed: ${detail}`);
    } finally {
      setRunning((r) => ({ ...r, [s.id]: false }));
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-sources">
      <div className="mb-6">
        <div className="data-label">Source registry</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">Sources</h1>
        <p className="text-sm text-[#627D98] mt-1">
          {sources.length} sources registered. Trigger a scrape for any source with an
          implemented scraper.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 bg-[#EEF6FF]" />
          ))}
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
                <tr className="text-left">
                  {["Source", "Agency", "State", "Priority", "Status", "Last Run", ""].map((h) => (
                    <th
                      key={h}
                      className="py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-[#627D98]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-[#D9EAF7]/60 hover:bg-[#F0F8FF] transition-colors"
                    data-testid={`admin-source-row-${s.source_key}`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#102A43]">{s.name}</div>
                      <div className="text-[11px] text-[#627D98] font-mono">
                        {s.source_key}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#102A43]">{s.agency_name}</td>
                    <td className="py-3 px-4 text-[#627D98] text-xs">
                      {stateLabel(s.state)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#102A43]">{s.priority}</td>
                    <td className="py-3 px-4">
                      <SourceHealthBadge status={s.status} />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#627D98]">
                      {fmtDateTime(s.last_successful_run_at) || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 justify-end">
                        <a
                          href={s.base_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open portal"
                          className="p-2 rounded hover:bg-[#EEF6FF] text-[#627D98]"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <Button
                          size="sm"
                          onClick={() => onRun(s)}
                          disabled={running[s.id]}
                          className="bg-[#2F80ED] hover:bg-[#1E60B8] text-white h-8"
                          data-testid={`run-source-btn-${s.source_key}`}
                        >
                          {running[s.id] ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> Running
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 mr-1" /> Run now
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
