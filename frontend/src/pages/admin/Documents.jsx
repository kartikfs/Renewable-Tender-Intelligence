import React from "react";
import { adminDocuments } from "../../lib/api";
import { Skeleton } from "../../components/ui/skeleton";
import { fmtDateTime } from "../../lib/format";
import { FileText, ExternalLink } from "lucide-react";

export default function Documents() {
  const [docs, setDocs] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    adminDocuments({ limit: 200 })
      .then((d) => setDocs(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-documents">
      <div className="mb-6">
        <div className="data-label">Document browser</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">Documents</h1>
        <p className="text-sm text-[#627D98] mt-1">
          {docs.length} documents indexed.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 bg-[#EEF6FF]" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="docs-empty">
          <FileText className="w-8 h-8 mx-auto mb-3 text-[#BFE3FF]" />
          No tender documents have been downloaded yet. Documents are downloaded as
          scrapers discover linked PDFs.
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
                <tr className="text-left">
                  {["Type", "File", "Source URL", "Size", "Downloaded", ""].map((h) => (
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
                {docs.map((d) => (
                  <tr key={d.id} className="border-b border-[#D9EAF7]/60">
                    <td className="py-3 px-4 text-[#102A43] capitalize">{d.document_type}</td>
                    <td className="py-3 px-4 text-[#102A43]">{d.file_name || "—"}</td>
                    <td className="py-3 px-4 text-[#627D98] text-xs max-w-xs truncate">
                      {d.source_url}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#627D98]">
                      {d.file_size_bytes ? `${(d.file_size_bytes / 1024).toFixed(1)} KB` : "—"}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#627D98]">
                      {fmtDateTime(d.downloaded_at) || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <a
                        href={d.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#2F80ED] hover:underline inline-flex items-center gap-1"
                      >
                        Open <ExternalLink className="w-3 h-3" />
                      </a>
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
