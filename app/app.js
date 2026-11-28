// app.js — one job: wire the controls to the list, and keep the list in the URL
// hash so a filtered view can be shared and screenshotted (e.g. #cat=TVs).

import { DEALS, CATEGORIES, STORES, VERDICTS, CHECKED_NOTE } from "./deals.js";
import { applyFilters, compareGroups, discountPct, savingDollars, money } from "./filters.js";
import { renderDeals, renderCompare } from "./render.js";

const $ = (id) => document.getElementById(id);

const state = { q: "", category: "All", store: "All", minDiscount: "", verdict: "All", sort: "score" };

function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("q")) state.q = h.get("q");
  if (h.get("cat")) state.category = h.get("cat");
  if (h.get("store")) state.store = h.get("store");
  if (h.get("min")) state.minDiscount = h.get("min");
  if (h.get("verdict")) state.verdict = h.get("verdict");
  if (h.get("sort")) state.sort = h.get("sort");
}

function writeHash() {
  const h = new URLSearchParams();
  if (state.q) h.set("q", state.q);
  if (state.category !== "All") h.set("cat", state.category);
  if (state.store !== "All") h.set("store", state.store);
  if (state.minDiscount) h.set("min", state.minDiscount);
  if (state.verdict !== "All") h.set("verdict", state.verdict);
  if (state.sort !== "score") h.set("sort", state.sort);
  const s = h.toString();
  history.replaceState(null, "", s ? "#" + s : location.pathname);
}

function fillSelect(sel, values, labels) {
  sel.textContent = "";
  for (const v of values) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = labels ? labels[v] : v;
    sel.appendChild(o);
  }
}

function update() {
  const list = applyFilters(DEALS, state);
  renderDeals($("deals"), list);
  $("count").textContent =
    list.length + (list.length === 1 ? " deal" : " deals") +
    (list.length === DEALS.length ? " — all of them" : " of " + DEALS.length + " checked deals");
  $("empty").hidden = list.length !== 0;
  writeHash();
}

function buildStats() {
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const biggest = DEALS.reduce((a, b) => (savingDollars(b) > savingDollars(a) ? b : a));
  const best = DEALS.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a));
  $("stat-deals").textContent = DEALS.length;
  $("stat-lows").textContent = newLows;
  $("stat-big").textContent = money(savingDollars(biggest)) + " off " + biggest.name;
  $("stat-pct").textContent = discountPct(best) + "% off " + best.name;
}

function init() {
  readHash();
  fillSelect($("category"), ["All", ...CATEGORIES]);
  fillSelect($("store"), ["All", ...STORES]);
  fillSelect($("verdict"), ["All", ...Object.keys(VERDICTS)], { All: "All verdicts", ...Object.fromEntries(Object.entries(VERDICTS).map(([k, v]) => [k, v.label])) });
  $("search").value = state.q;
  $("category").value = state.category;
  $("store").value = state.store;
  $("minDiscount").value = state.minDiscount;
  $("verdict").value = state.verdict;
  $("sort").value = state.sort;
  $("checked-note").textContent = CHECKED_NOTE;
  buildStats();
  renderCompare($("compare"), compareGroups(DEALS));

  $("search").addEventListener("input", (e) => { state.q = e.target.value; update(); });
  $("category").addEventListener("change", (e) => { state.category = e.target.value; update(); });
  $("store").addEventListener("change", (e) => { state.store = e.target.value; update(); });
  $("minDiscount").addEventListener("change", (e) => { state.minDiscount = e.target.value; update(); });
  $("verdict").addEventListener("change", (e) => { state.verdict = e.target.value; update(); });
  $("sort").addEventListener("change", (e) => { state.sort = e.target.value; update(); });
  $("clear").addEventListener("click", () => {
    Object.assign(state, { q: "", category: "All", store: "All", minDiscount: "", verdict: "All", sort: "score" });
    $("search").value = "";
    $("category").value = "All";
    $("store").value = "All";
    $("minDiscount").value = "";
    $("verdict").value = "All";
    $("sort").value = "score";
    update();
  });
  update();
}

init();
