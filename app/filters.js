// filters.js — one job: turn the raw deal list into the list the shopper sees.
// Discounts and savings are always computed from the two prices, never typed.

import { VERDICTS } from "./deals.js";

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savingDollars(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

// Deal score, 0–100: how good this deal is for a shopper. A deep genuine cut
// scores high; a small cut, or a cut off an inflated list price, scores low.
export function dealScore(deal) {
  const pct = discountPct(deal);
  let score = pct;
  if (deal.verdict === "new-low") score += 18;
  else if (deal.verdict === "strong") score += 8;
  else if (deal.verdict === "routine") score -= 12;
  else if (deal.verdict === "inflated") score -= 18;
  if (savingDollars(deal) >= 200) score += 6;
  if (savingDollars(deal) >= 500) score += 4;
  return Math.max(1, Math.min(100, Math.round(score)));
}

export function verdictLabel(deal) {
  return VERDICTS[deal.verdict].label;
}

// state: { q, category, store, minDiscount, verdict, sort }
export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (state.category && state.category !== "All" && d.category !== state.category) return false;
    if (state.store && state.store !== "All" && d.store !== state.store) return false;
    if (state.minDiscount && discountPct(d) < Number(state.minDiscount)) return false;
    if (state.verdict && state.verdict !== "All" && d.verdict !== state.verdict) return false;
    return true;
  });
  const by = state.sort || "score";
  const sorts = {
    score: (a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || savingDollars(b) - savingDollars(a),
    saving: (a, b) => savingDollars(b) - savingDollars(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
  };
  out = out.slice().sort(sorts[by] || sorts.score);
  return out;
}

// Same product sold at more than one store: the comparison table.
export function compareGroups(deals) {
  const groups = new Map();
  for (const d of deals) {
    if (!d.group) continue;
    if (!groups.has(d.group)) groups.set(d.group, []);
    groups.get(d.group).push(d);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}
