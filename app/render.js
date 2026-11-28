// Rendering for the deal finder: the deal grid, the top-picks strip and the
// detail page. All markup is built from the deal data, so what the screenshots
// show is always the live site, never a mockup.

import { CHECKED_LABEL, DEALS } from './deals.js';
import { discountPct, formatPrice, saved, signalOf } from './signals.js';
import { similarDeals, topPicks } from './filters.js';

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function storeClass(store) {
  return 'store-' + store.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function signalBadge(deal) {
  const signal = signalOf(deal);
  return `<span class="signal signal-${deal.signal}" title="${escapeHtml(signal.blurb)}">${signal.label}</span>`;
}

export function priceBlock(deal) {
  const pct = discountPct(deal);
  return `<div class="prices">
    <span class="sale">${formatPrice(deal.sale)}</span>
    <span class="was">${formatPrice(deal.was)}</span>
    <span class="pct">−${pct}%</span>
  </div>
  <div class="saved">You save ${formatPrice(saved(deal))}</div>`;
}

export function dealCard(deal) {
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="cat">${escapeHtml(deal.category)}</span>
      <span class="store ${storeClass(deal.store)}">${escapeHtml(deal.store)}</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${escapeHtml(deal.name)}</a></h3>
    ${priceBlock(deal)}
    <div class="signal-row">${signalBadge(deal)}</div>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <p class="meta">${CHECKED_LABEL} · Source: ${escapeHtml(deal.source)}</p>
    <div class="actions">
      <a class="buy" href="${deal.link}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
      <a class="details" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

export function renderTopPicks(container) {
  const picks = topPicks(3);
  container.innerHTML = picks
    .map(
      (deal, index) => `<a class="pick" href="#/deal/${deal.id}">
        <span class="pick-rank">#${index + 1}</span>
        <span class="pick-name">${escapeHtml(deal.name)}</span>
        <span class="pick-price">${formatPrice(deal.sale)} <s>${formatPrice(deal.was)}</s> <b>−${discountPct(deal)}%</b></span>
        <span class="pick-store">${escapeHtml(deal.store)} · ${signalOf(deal).label}</span>
      </a>`,
    )
    .join('');
}

export function renderGrid(container, deals, total) {
  if (deals.length === 0) {
    container.innerHTML = `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
    return;
  }
  container.innerHTML = deals.map(dealCard).join('');
  const count = document.getElementById('result-count');
  if (count) {
    count.textContent = `Showing ${deals.length} of ${total} deals`;
  }
}

export function renderDetail(container, deal) {
  const pct = discountPct(deal);
  const signal = signalOf(deal);
  const alsoAt = (deal.alsoAt ?? [])
    .map(
      (other) =>
        `<tr><td>${escapeHtml(other.store)}</td><td>${formatPrice(other.price)}</td><td>${other.price < deal.sale ? 'Cheaper' : other.price === deal.sale ? 'Same price' : 'Costs more'}</td></tr>`,
    )
    .join('');
  const similar = similarDeals(deal)
    .map(
      (other) => `<a class="similar" href="#/deal/${other.id}">
        <span class="similar-name">${escapeHtml(other.name)}</span>
        <span class="similar-price">${formatPrice(other.sale)} <s>${formatPrice(other.was)}</s> <b>−${discountPct(other)}%</b> · ${escapeHtml(other.store)}</span>
      </a>`,
    )
    .join('');
  container.innerHTML = `<div class="detail">
    <p class="back"><a href="#/">← All deals</a></p>
    <div class="detail-head">
      <div class="card-top">
        <span class="cat">${escapeHtml(deal.category)}</span>
        <span class="store ${storeClass(deal.store)}">${escapeHtml(deal.store)}</span>
      </div>
      <h2>${escapeHtml(deal.name)}</h2>
      ${priceBlock(deal)}
      <div class="signal-row">${signalBadge(deal)}</div>
    </div>
    <div class="detail-grid">
      <section class="detail-box">
        <h3>Is it really a deal?</h3>
        <p>${escapeHtml(deal.evidence)}</p>
        <p class="signal-blurb">${escapeHtml(signal.blurb)}</p>
        <table class="math">
          <tr><th>Usual price</th><td>${formatPrice(deal.was)}</td></tr>
          <tr><th>Sale price</th><td>${formatPrice(deal.sale)}</td></tr>
          <tr><th>You save</th><td>${formatPrice(saved(deal))} (${pct}% off)</td></tr>
        </table>
      </section>
      <section class="detail-box">
        <h3>Where the price was checked</h3>
        <p>${CHECKED_LABEL}, Black Friday 2026.</p>
        <p>Source: ${escapeHtml(deal.source)}</p>
        <p>Prices change during the sale — confirm the price at checkout before you buy.</p>
        <a class="buy big" href="${deal.link}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
      </section>
    </div>
    ${
      alsoAt
        ? `<section class="detail-box compare">
          <h3>Same product at other stores</h3>
          <table class="math"><tr><th>Store</th><th>Price</th><th>Verdict</th></tr>${alsoAt}</table>
        </section>`
        : ''
    }
    <section class="detail-box">
      <h3>More ${escapeHtml(deal.category)} deals</h3>
      <div class="similar-list">${similar}</div>
    </section>
  </div>`;
}

export function dealById(id) {
  return DEALS.find((deal) => deal.id === id);
}
