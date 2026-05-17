// Lightweight formatters
export const fmtDate = (iso, opts) => {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...(opts || {}),
    });
  } catch {
    return null;
  }
};

export const fmtDateTime = (iso) => {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return null;
  }
};

export const daysUntil = (iso) => {
  if (!iso) return null;
  try {
    const d = new Date(iso).getTime();
    const now = Date.now();
    return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
  } catch {
    return null;
  }
};

export const fmtCapacity = (mw) => {
  if (mw == null) return null;
  if (mw >= 1000) return `${(mw / 1000).toFixed(2)} GW`;
  if (mw >= 1) return `${mw.toFixed(mw % 1 === 0 ? 0 : 1)} MW`;
  return `${(mw * 1000).toFixed(0)} kW`;
};

export const titleCase = (s) => {
  if (!s) return "";
  return s
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const STATE_LABEL = {
  pan_india: "Pan-India",
  multi_state: "Multi-state",
  gujarat: "Gujarat",
  rajasthan: "Rajasthan",
  karnataka: "Karnataka",
  tamil_nadu: "Tamil Nadu",
  maharashtra: "Maharashtra",
  uttar_pradesh: "Uttar Pradesh",
  unknown: "Unknown",
};

export const stateLabel = (k) => STATE_LABEL[k] || titleCase(k);

export const TECH_LABEL = {
  solar: "Solar",
  wind: "Wind",
  hybrid: "Wind-Solar Hybrid",
  bess: "BESS / Storage",
  transmission: "Transmission",
  rooftop: "Rooftop Solar",
  floating_solar: "Floating Solar",
  solar_pump: "Solar Pump",
};
export const techLabel = (k) => TECH_LABEL[k] || titleCase(k);

export const STATUS_LABEL = {
  open: "Open",
  closing_soon: "Closing Soon",
  closed: "Closed",
  corrigendum_issued: "Corrigendum",
  deadline_extended: "Extended",
  awarded: "Awarded",
  cancelled: "Cancelled",
  retendered: "Retendered",
  unknown: "Status Unknown",
  under_setup: "Under Setup",
  manual_seed_only: "Manual Seed Only",
  active: "Healthy",
  blocked: "Blocked",
  parser_changed: "Parser Changed",
  disabled: "Disabled",
};
export const statusLabel = (k) => STATUS_LABEL[k] || titleCase(k);
