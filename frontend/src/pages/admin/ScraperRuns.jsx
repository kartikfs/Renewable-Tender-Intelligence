import React from "react";
import { adminListRuns } from "../../lib/api";
import { Skeleton } from "../../components/ui/skeleton";
import { fmtDateTime } from "../../lib/format";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "../../components/ui/dialog";

function StatusPill({ status }) {
  const styles = {
    success: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    failed: "bg-red-50 text-red-700 border border-red-100",
    partial: "bg-amber-50 text-amber-700 border border-amber-100",
    running: "bg-sky-50 text-sky-700 border border-sky-100",
  };
  return (
    <span className={`pill ${styles[status] || styles.running}`}>{status}</span>
  );
}

function RunDetailDialog({ run }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          className="text-xs font-semibold text-[#2F80ED] hover:underline"
          data-testid={`view-run-${run.id}`}
        >
          View logs
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display">{run.source_name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <div className="data-label">Started</div>
              <div className="font-mono text-[#102A43] mt-1">{fmtDateTime(run.started_at)}</div>
            </div>
            <div>
              <div className="data-label">Finished</div>
              <div className="font-mono text-[#102A43] mt-1">{fmtDateTime(run.finished_at) || "—"}</div>
            </div>
            <div>
              <div className="data-label">Status</div>
              <div className="mt-1"><StatusPill status={run.status} /></div>
            </div>
            <div>
              <div className="data-label">Found</div>
              <div className="font-mono text-[#102A43] mt-1">{run.records_found}</div>
            </div>
            <div>
              <div className="data-label">Created</div>
              <div className="font-mono text-[#102A43] mt-1">{run.records_created}</div>
            </div>
            <div>
              <div className="data-label">Updated</div>
              <div className="font-mono text-[#102A43] mt-1">{run.records_updated}</div>
            </div>
          </div>
          {run.error_message && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-xs">
              {run.error_message}
            </div>
          )}
          <div>
            <div className="data-label mb-2">Log</div>
            <pre className="bg-[#F7FBFF] border border-[#D9EAF7] rounded-lg p-3 text-xs font-mono overflow-x-auto max-h-80">
              {(run.log || []).join("\n") || "(no log)"}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ScraperRuns() {
  const [runs, setRuns] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminListRuns({ limit: 100 })
      .then((d) => setRuns(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-scraper-runs">
      <div className="mb-6">
        <div className="data-label">Scraper runs</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Scraper Runs
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          {runs.length} runs recorded.
        </p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 bg-[#EEF6FF]" />
          ))}
        </div>
      ) : runs.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="no-runs">
          No scraper runs yet. Trigger one from the Sources page.
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
                <tr className="text-left">
                  {["Source", "Started", "Finished", "Status", "Found", "Created", "Updated", ""].map(
                    (h) => (
                      <th
                        key={h}
                        className="py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-[#627D98]"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-[#D9EAF7]/60"
                    data-testid={`run-row-${r.id}`}
                  >
                    <td className="py-3 px-4 text-[#102A43] font-medium">
                      {r.source_name}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#627D98]">
                      {fmtDateTime(r.started_at)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#627D98]">
                      {fmtDateTime(r.finished_at) || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <StatusPill status={r.status} />
                    </td>
                    <td className="py-3 px-4 font-mono text-[#102A43]">
                      {r.records_found}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#102A43]">
                      {r.records_created}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#102A43]">
                      {r.records_updated}
                    </td>
                    <td className="py-3 px-4">
                      <RunDetailDialog run={r} />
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
