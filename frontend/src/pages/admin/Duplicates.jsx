import React from "react";
import { adminDuplicates } from "../../lib/api";
import { Skeleton } from "../../components/ui/skeleton";
import { GitMerge } from "lucide-react";

export default function Duplicates() {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminDuplicates()
      .then((d) => setItems(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-duplicates">
      <div className="mb-6">
        <div className="data-label">Duplicate merge queue</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Duplicates
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          Tenders detected as possible duplicates across sources.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-40 bg-[#EEF6FF]" />
      ) : items.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="duplicates-empty">
          <GitMerge className="w-8 h-8 mx-auto mb-3 text-[#BFE3FF]" />
          No duplicate candidates yet. Duplicates are detected when the same tender
          surfaces on multiple sources with matching signals (reference, title hash,
          document checksum).
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
              <tr className="text-left">
                {["Tender A", "Tender B", "Match Score", "Signals", "Status"].map((h) => (
                  <th key={h} className="py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-[#627D98]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-[#D9EAF7]/60">
                  <td className="py-3 px-4 text-xs font-mono text-[#102A43]">{it.tender_id_a}</td>
                  <td className="py-3 px-4 text-xs font-mono text-[#102A43]">{it.tender_id_b}</td>
                  <td className="py-3 px-4 font-mono">{it.match_score}</td>
                  <td className="py-3 px-4 text-xs text-[#627D98]">{(it.signals || []).join(", ")}</td>
                  <td className="py-3 px-4 capitalize">{it.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
