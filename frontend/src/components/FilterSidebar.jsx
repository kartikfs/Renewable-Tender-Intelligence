import React from "react";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Search, X, RefreshCw } from "lucide-react";
import { techLabel, stateLabel, statusLabel } from "../lib/format";

const TECHS = [
  "solar", "wind", "hybrid", "bess", "transmission",
  "rooftop", "floating_solar", "solar_pump",
];
const STATES = [
  "pan_india", "gujarat", "rajasthan", "karnataka", "tamil_nadu",
  "maharashtra", "uttar_pradesh", "multi_state", "unknown",
];
const STATUSES = [
  "open", "closing_soon", "closed", "corrigendum_issued",
  "deadline_extended", "awarded", "cancelled", "unknown",
];

function MultiCheck({ values, setValues, options, labelFn, testid }) {
  const toggle = (v) => {
    if (values.includes(v)) setValues(values.filter((x) => x !== v));
    else setValues([...values, v]);
  };
  return (
    <div className="space-y-2 pt-1" data-testid={testid}>
      {options.map((opt) => (
        <label
          key={opt}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <Checkbox
            checked={values.includes(opt)}
            onCheckedChange={() => toggle(opt)}
            data-testid={`${testid}-${opt}`}
            className="border-[#D9EAF7] data-[state=checked]:bg-[#2F80ED] data-[state=checked]:border-[#2F80ED]"
          />
          <span className="text-sm text-[#102A43] group-hover:text-[#2F80ED] transition-colors">
            {labelFn(opt)}
          </span>
        </label>
      ))}
    </div>
  );
}

export default function FilterSidebar({
  filters,
  setFilters,
  agencies = [],
  sources = [],
  onClear,
}) {
  const setMulti = (key) => (vals) =>
    setFilters((f) => ({ ...f, [key]: vals }));

  return (
    <aside
      className="surface-card p-5 sticky top-20 max-h-[calc(100vh-7rem)] overflow-y-auto"
      data-testid="filter-sidebar"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-[#102A43]">Filters</h3>
        <button
          onClick={onClear}
          data-testid="clear-filters-btn"
          className="text-xs font-semibold text-[#627D98] hover:text-[#2F80ED] inline-flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Search input */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#627D98]" />
        <Input
          value={filters.q || ""}
          onChange={(e) =>
            setFilters((f) => ({ ...f, q: e.target.value }))
          }
          placeholder="Search title, reference, agency..."
          data-testid="filter-search-input"
          className="pl-9 bg-white border-[#D9EAF7] focus-visible:ring-[#2F80ED] focus-visible:border-[#2F80ED]"
        />
        {filters.q && (
          <button
            onClick={() => setFilters((f) => ({ ...f, q: "" }))}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[#F0F8FF]"
          >
            <X className="w-3.5 h-3.5 text-[#627D98]" />
          </button>
        )}
      </div>

      <Accordion
        type="multiple"
        defaultValue={["technology", "state", "status"]}
        className="-mx-1"
      >
        <AccordionItem value="technology" className="border-[#D9EAF7]">
          <AccordionTrigger className="text-sm font-semibold text-[#102A43] hover:no-underline px-1">
            Technology
          </AccordionTrigger>
          <AccordionContent className="px-1">
            <MultiCheck
              values={filters.technology || []}
              setValues={setMulti("technology")}
              options={TECHS}
              labelFn={techLabel}
              testid="filter-technology"
            />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="state" className="border-[#D9EAF7]">
          <AccordionTrigger className="text-sm font-semibold text-[#102A43] hover:no-underline px-1">
            State
          </AccordionTrigger>
          <AccordionContent className="px-1">
            <MultiCheck
              values={filters.state || []}
              setValues={setMulti("state")}
              options={STATES}
              labelFn={stateLabel}
              testid="filter-state"
            />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="status" className="border-[#D9EAF7]">
          <AccordionTrigger className="text-sm font-semibold text-[#102A43] hover:no-underline px-1">
            Status
          </AccordionTrigger>
          <AccordionContent className="px-1">
            <MultiCheck
              values={filters.status || []}
              setValues={setMulti("status")}
              options={STATUSES}
              labelFn={statusLabel}
              testid="filter-status"
            />
          </AccordionContent>
        </AccordionItem>

        {agencies.length > 0 && (
          <AccordionItem value="agency" className="border-[#D9EAF7]">
            <AccordionTrigger className="text-sm font-semibold text-[#102A43] hover:no-underline px-1">
              Agency
            </AccordionTrigger>
            <AccordionContent className="px-1">
              <MultiCheck
                values={filters.agency || []}
                setValues={setMulti("agency")}
                options={agencies}
                labelFn={(s) => s}
                testid="filter-agency"
              />
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="capacity" className="border-b-0">
          <AccordionTrigger className="text-sm font-semibold text-[#102A43] hover:no-underline px-1">
            Capacity (MW)
          </AccordionTrigger>
          <AccordionContent className="px-1">
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Input
                type="number"
                placeholder="Min"
                value={filters.capacity_min ?? ""}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    capacity_min: e.target.value || undefined,
                  }))
                }
                data-testid="filter-capacity-min"
                className="border-[#D9EAF7] font-mono"
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.capacity_max ?? ""}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    capacity_max: e.target.value || undefined,
                  }))
                }
                data-testid="filter-capacity-max"
                className="border-[#D9EAF7] font-mono"
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </aside>
  );
}
