import React from "react";
import { techLabel } from "../lib/format";
import { Sun, Wind, BatteryCharging, Zap, Cable, Layers, Droplet } from "lucide-react";

const ICONS = {
  solar: Sun,
  wind: Wind,
  hybrid: Layers,
  bess: BatteryCharging,
  transmission: Cable,
  rooftop: Sun,
  floating_solar: Droplet,
  solar_pump: Zap,
};

const STYLES = {
  solar: "bg-amber-50 text-amber-800 border-amber-200",
  wind: "bg-sky-50 text-sky-800 border-sky-200",
  hybrid: "bg-violet-50 text-violet-800 border-violet-200",
  bess: "bg-emerald-50 text-emerald-800 border-emerald-200",
  transmission: "bg-indigo-50 text-indigo-800 border-indigo-200",
  rooftop: "bg-orange-50 text-orange-800 border-orange-200",
  floating_solar: "bg-cyan-50 text-cyan-800 border-cyan-200",
  solar_pump: "bg-yellow-50 text-yellow-800 border-yellow-200",
};

export default function TechBadge({ tech }) {
  const Icon = ICONS[tech] || Layers;
  const style = STYLES[tech] || "bg-[#EEF6FF] text-[#102A43] border-[#D9EAF7]";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${style}`}
      data-testid={`tech-badge-${tech}`}
    >
      <Icon className="w-3 h-3" strokeWidth={2} />
      {techLabel(tech)}
    </span>
  );
}
