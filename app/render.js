// render.js — one job: turn deals into cards and comparison rows in the DOM.

import { VERDICTS } from "./deals.js";
import { discountPct, savingDollars, dealScore, money } from "./filters.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

export function verdictBadge(deal) {
  const b = el("span", "badge badge-" + deal.verdict, VERDICTS[deal.verdict].label);
  b.title = VERDICTS[deal.verdict].hint;
  return b;
}

export function dealCard(deal) {
  const card = el("article", "card");
  const top = el("div", "card-top");
  top.appendChild(verdictBadge(deal));
  top.appendChild(el("span", "cat", deal.category));
  card.appendChild(top);

  card.appendChild(el("h3", "name", deal.name));

  const storeRow = el("p", "store", deal.store + "  ·  Deal score " + dealScore(deal) + "/100");
  card.appendChild(storeRow);

  const prices = el("p", "prices");
  const sale = el("span", "sale", money(deal.sale));
  const usual = el("span", "usual", money(deal.usual));
  const off = el("span", "off", "−" + discountPct(deal) + "%");
  prices.appendChild(sale);
  prices.appendChild(usual);
  prices.appendChild(off);
  card.appendChild(prices);

  card.appendChild(el("p", "save", "You save " + money(savingDollars(deal)) + " (" + discountPct(deal) + "% off)"));
  card.appendChild(el("p", "note", deal.verdictNote));
  card.appendChild(el("p", "meta", "Checked " + deal.checked + " · Source: " + deal.source + " · " + deal.ends));
  card.appendChild(el("p", "meta", deal.condition));

  const link = el("a", "buy", "View at " + deal.store + " →");
  link.href = deal.link;
  link.target = "_blank";
  link.rel = "noopener";
  card.appendChild(link);
  return card;
}

export function renderDeals(container, deals) {
  container.textContent = "";
  for (const d of deals) container.appendChild(dealCard(d));
}

export function renderCompare(container, groups) {
  container.textContent = "";
  for (const group of groups) {
    const box = el("div", "compare-box");
    box.appendChild(el("h3", null, "Same product, compared across stores: " + group[0].name));
    const table = document.createElement("table");
    const head = document.createElement("tr");
    for (const h of ["Store", "Sale price", "Usual price", "You save", "Verdict"]) {
      head.appendChild(el("th", null, h));
    }
    table.appendChild(head);
    const sorted = group.slice().sort((a, b) => a.sale - b.sale);
    for (const d of sorted) {
      const row = document.createElement("tr");
      const best = d === sorted[0];
      row.appendChild(el("td", null, d.store + (best ? " ★ cheapest" : "")));
      row.appendChild(el("td", "num", money(d.sale)));
      row.appendChild(el("td", "num", money(d.usual)));
      row.appendChild(el("td", "num", "−" + money(savingDollars(d))));
      const v = document.createElement("td");
      v.appendChild(verdictBadge(d));
      row.appendChild(v);
      table.appendChild(row);
    }
    box.appendChild(table);
    container.appendChild(box);
  }
}
