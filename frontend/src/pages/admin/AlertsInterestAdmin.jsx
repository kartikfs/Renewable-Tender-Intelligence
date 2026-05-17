import React from "react";
import { adminAlertsInterest } from "../../lib/api";
import { Skeleton } from "../../components/ui/skeleton";
import { fmtDateTime } from "../../lib/format";
import { Mail } from "lucide-react";

export default function AlertsInterestAdmin() {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminAlertsInterest()
      .then((d) => setItems(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-waitlist">
      <div className="mb-6">
        <div className="data-label">Waitlist</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Email Waitlist
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          {items.length} sign-ups for the Phase 2 alerts launch.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-40 bg-[#EEF6FF]" />
      ) : items.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="waitlist-empty">
          <Mail className="w-8 h-8 mx-auto mb-3 text-[#BFE3FF]" />
          No waitlist sign-ups yet.
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
              <tr className="text-left">
                {["Email", "Company", "Role", "Signed up"].map((h) => (
                  <th key={h} className="py-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-[#627D98]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-[#D9EAF7]/60">
                  <td className="py-3 px-4 text-[#102A43] font-medium">{it.email}</td>
                  <td className="py-3 px-4 text-[#627D98]">{it.company || "—"}</td>
                  <td className="py-3 px-4 text-[#627D98]">{it.role || "—"}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[#627D98]">{fmtDateTime(it.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
