import React from "react";
import { Link } from "react-router-dom";
import {
  adminReviewQueue, adminApproveReview, adminDismissReview,
} from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { Check, X, ExternalLink } from "lucide-react";
import { fmtDateTime } from "../../lib/format";
import { toast } from "sonner";

export default function ReviewQueue() {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const load = () => {
    setLoading(true);
    adminReviewQueue({ status: "open", limit: 200 })
      .then((d) => setItems(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  React.useEffect(load, []);

  const onApprove = async (id) => {
    try {
      await adminApproveReview(id);
      toast.success("Approved and published");
      load();
    } catch {
      toast.error("Approve failed");
    }
  };
  const onDismiss = async (id) => {
    try {
      await adminDismissReview(id);
      toast.success("Marked irrelevant");
      load();
    } catch {
      toast.error("Dismiss failed");
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-[1280px] mx-auto" data-testid="admin-review-queue">
      <div className="mb-6">
        <div className="data-label">Review queue</div>
        <h1 className="font-display text-3xl font-bold text-[#102A43] mt-1">
          Review Queue
        </h1>
        <p className="text-sm text-[#627D98] mt-1">
          {items.length} items awaiting review.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 bg-[#EEF6FF]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card p-10 text-center text-[#627D98]" data-testid="review-empty">
          🎉 No items in the review queue.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((it) => (
            <div
              key={it.id}
              className="surface-card p-5 flex items-start justify-between gap-4"
              data-testid={`review-item-${it.id}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="pill bg-amber-50 text-amber-700 border border-amber-100">
                    {it.issue_type}
                  </span>
                  {it.relevance_label && (
                    <span className="pill bg-[#EEF6FF] text-[#102A43] border border-[#D9EAF7]">
                      relevance: {it.relevance_label}
                    </span>
                  )}
                  {it.confidence_score != null && (
                    <span className="pill bg-[#EEF6FF] text-[#102A43] border border-[#D9EAF7]">
                      conf: {Math.round((it.confidence_score || 0) * 100)}%
                    </span>
                  )}
                </div>
                <h4 className="font-display font-semibold text-[#102A43] line-clamp-2">
                  {it.tender_title || "(no title)"}
                </h4>
                <div className="text-xs text-[#627D98] mt-1">
                  {it.agency_name} · {it.state} · created {fmtDateTime(it.created_at)}
                </div>
                {it.issue_description && (
                  <p className="text-xs text-[#627D98] mt-2 italic">
                    {it.issue_description}
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                <Link to={`/tenders/${it.tender_id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#D9EAF7]"
                    data-testid={`view-tender-${it.id}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    View
                  </Button>
                </Link>
                <Button
                  size="sm"
                  onClick={() => onApprove(it.id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  data-testid={`approve-${it.id}`}
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDismiss(it.id)}
                  className="border-red-200 text-red-700 hover:bg-red-50"
                  data-testid={`dismiss-${it.id}`}
                >
                  <X className="w-3.5 h-3.5 mr-1" /> Dismiss
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
