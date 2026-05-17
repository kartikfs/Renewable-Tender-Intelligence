import React from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import TenderCard from "../components/TenderCard";
import FilterSidebar from "../components/FilterSidebar";
import { listTenders, getFacets } from "../lib/api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet";
import { Search, SlidersHorizontal, LayoutGrid, Table as TableIcon } from "lucide-react";

const SORT_OPTIONS = [
  { v: "deadline_asc", l: "Closing soonest" },
  { v: "published_desc", l: "Recently published" },
  { v: "first_seen_desc", l: "Recently discovered" },
  { v: "relevance_desc", l: "Most relevant" },
];

function emptyFilters(initial = {}) {
  return {
    q: initial.q || "",
    technology: initial.technology ? initial.technology.split(",") : [],
    state: initial.state ? initial.state.split(",") : [],
    status: initial.status ? initial.status.split(",") : [],
    agency: [],
    capacity_min: initial.capacity_min,
    capacity_max: initial.capacity_max,
  };
}

export default function TenderFeed() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = React.useState(() =>
    emptyFilters(Object.fromEntries(searchParams.entries()))
  );
  const [sort, setSort] = React.useState("deadline_asc");
  const [items, setItems] = React.useState([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [view, setView] = React.useState("cards"); // cards | table
  const [facets, setFacets] = React.useState({ agencies: [], states: [] });

  React.useEffect(() => {
    getFacets()
      .then(setFacets)
      .catch(() => {});
  }, []);

  const loadTenders = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sort,
        page,
        limit: 24,
      };
      if (filters.q) params.q = filters.q;
      if (filters.technology?.length) params.technology = filters.technology.join(",");
      if (filters.state?.length) params.state = filters.state.join(",");
      if (filters.status?.length) params.status = filters.status.join(",");
      if (filters.agency?.length) params.agency = filters.agency.join(",");
      if (filters.capacity_min) params.capacity_min = filters.capacity_min;
      if (filters.capacity_max) params.capacity_max = filters.capacity_max;

      const data = await listTenders(params);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters, sort, page]);

  // Debounce search
  React.useEffect(() => {
    const t = setTimeout(loadTenders, 300);
    return () => clearTimeout(t);
  }, [loadTenders]);

  // Reset page on filter change
  React.useEffect(() => {
    setPage(1);
  }, [filters, sort]);

  const onClear = () => {
    setFilters(emptyFilters());
    setSearchParams({});
  };

  return (
    <Layout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <div className="data-label">Tender feed</div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102A43] mt-1">
              All renewable tenders
            </h1>
            <p className="mt-1.5 text-sm text-[#627D98]">
              <span
                className="font-mono font-semibold text-[#102A43]"
                data-testid="results-total"
              >
                {total.toLocaleString("en-IN")}
              </span>{" "}
              {total === 1 ? "tender" : "tenders"} matching your filters.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Mobile filter trigger */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="lg:hidden border-[#D9EAF7] text-[#102A43]"
                  data-testid="mobile-filter-trigger"
                >
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                <FilterSidebar
                  filters={filters}
                  setFilters={setFilters}
                  agencies={facets.agencies || []}
                  onClear={onClear}
                />
              </SheetContent>
            </Sheet>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger
                className="w-[180px] border-[#D9EAF7]"
                data-testid="sort-select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.v} value={o.v}>
                    {o.l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="hidden sm:flex border border-[#D9EAF7] bg-white rounded-lg p-0.5">
              <button
                onClick={() => setView("cards")}
                className={`p-2 rounded-md transition-colors ${
                  view === "cards"
                    ? "bg-[#EEF6FF] text-[#2F80ED]"
                    : "text-[#627D98] hover:bg-[#F0F8FF]"
                }`}
                data-testid="view-cards-btn"
                aria-label="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView("table")}
                className={`p-2 rounded-md transition-colors ${
                  view === "table"
                    ? "bg-[#EEF6FF] text-[#2F80ED]"
                    : "text-[#627D98] hover:bg-[#F0F8FF]"
                }`}
                data-testid="view-table-btn"
                aria-label="Table view"
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="hidden lg:block lg:col-span-3">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              agencies={facets.agencies || []}
              onClear={onClear}
            />
          </div>

          {/* Main */}
          <div className="lg:col-span-9 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="surface-card p-6 h-[260px] shimmer"
                    data-testid={`skeleton-${i}`}
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div
                className="surface-card p-12 text-center"
                data-testid="empty-feed"
              >
                <Search className="w-10 h-10 text-[#BFE3FF] mx-auto mb-4" />
                <h3 className="font-display text-lg font-semibold text-[#102A43] mb-2">
                  No tenders match your filters
                </h3>
                <p className="text-sm text-[#627D98] mb-5">
                  Try adjusting filters or check back after the next scrape.
                </p>
                <Button
                  onClick={onClear}
                  className="bg-[#2F80ED] hover:bg-[#1E60B8] text-white"
                  data-testid="empty-clear-filters-btn"
                >
                  Clear all filters
                </Button>
              </div>
            ) : view === "cards" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {items.map((t) => (
                  <TenderCard key={t.id} tender={t} />
                ))}
              </div>
            ) : (
              <TableView items={items} />
            )}

            {/* Pagination */}
            {!loading && total > 24 && (
              <div className="mt-8 flex items-center justify-between border-t border-[#D9EAF7] pt-5">
                <p className="text-sm text-[#627D98]">
                  Page <span className="font-mono font-semibold text-[#102A43]">{page}</span> of{" "}
                  <span className="font-mono font-semibold text-[#102A43]">
                    {Math.ceil(total / 24)}
                  </span>
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="border-[#D9EAF7] text-[#102A43]"
                    data-testid="pagination-prev"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    disabled={page * 24 >= total}
                    onClick={() => setPage((p) => p + 1)}
                    className="border-[#D9EAF7] text-[#102A43]"
                    data-testid="pagination-next"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="h-16" />
    </Layout>
  );
}

function TableView({ items }) {
  return (
    <div
      className="surface-card overflow-hidden"
      data-testid="tender-table"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#F7FBFF] border-b border-[#D9EAF7]">
            <tr className="text-left">
              {["Title", "Agency", "State", "Capacity", "Deadline", "Status"].map((h) => (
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
            {items.map((t) => {
              const dl = t.submission_deadline
                ? new Date(t.submission_deadline).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "Not detected";
              return (
                <tr
                  key={t.id}
                  className="border-b border-[#D9EAF7]/60 hover:bg-[#F0F8FF] cursor-pointer transition-colors"
                  onClick={() => (window.location.href = `/tenders/${t.id}`)}
                  data-testid={`table-row-${t.id}`}
                >
                  <td className="py-3 px-4 max-w-md">
                    <div className="font-medium text-[#102A43] line-clamp-2">
                      {t.title}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#102A43]">{t.agency_name}</td>
                  <td className="py-3 px-4 text-[#627D98] text-xs">
                    {t.state || "—"}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#102A43]">
                    {t.capacity_mw != null ? `${t.capacity_mw} MW` : "—"}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#102A43]">{dl}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs text-[#102A43] capitalize">
                      {(t.status || "unknown").replace(/_/g, " ")}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
