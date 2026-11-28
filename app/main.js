// DealHound boot: wire the search and filters, render the list, and route
// between the list and each deal's detail page on hash routes (#/ and
// #/deal/<id>). The list reads its first filter state from the URL query so a
// filtered view can be shared and screenshotted.

import { CATEGORIES, DEALS, STORES } from './deals.js';
import { discountPct, saved } from './signals.js';
import {
  applyFilters,
  emptyFilters,
  filtersFromUrl,
  filtersToQuery,
} from './filters.js';
import { dealById, renderDetail, renderGrid, renderTopPicks } from './render.js';

const grid = document.getElementById('deal-grid');
const searchInput = document.getElementById('search');
const storeSelect = document.getElementById('store-filter');
const discountSelect = document.getElementById('discount-filter');
const signalSelect = document.getElementById('signal-filter');
const sortSelect = document.getElementById('sort-filter');
const chipsBox = document.getElementById('category-chips');
const statsLine = document.getElementById('stats');
const view = document.getElementById('view');

let filters = filtersFromUrl(window.location.search);

function renderStats() {
  const totalSaved = DEALS.reduce((sum, deal) => sum + saved(deal), 0);
  const best = Math.max(...DEALS.map((deal) => discountPct(deal)));
  const newLows = DEALS.filter((deal) => deal.signal === 'new-low').length;
  statsLine.innerHTML =
    `<b>${DEALS.length} deals</b> · <b>${newLows} new lows</b> · up to <b>${best}% off</b> · ` +
    `<b>$${Math.round(totalSaved).toLocaleString('en-US')}</b> total savings if you bought one of each`;
}

function renderChips() {
  const categories = ['All', ...CATEGORIES];
  chipsBox.innerHTML = categories
    .map(
      (category) =>
        `<button type="button" class="chip${filters.category === category ? ' active' : ''}" ` +
        `data-category="${category}" aria-pressed="${filters.category === category}">${category}</button>`,
    )
    .join('');
  chipsBox.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      filters.category = chip.dataset.category;
      syncControls();
      renderList();
    });
  });
}

function renderStoreOptions() {
  storeSelect.innerHTML = ['All', ...STORES]
    .map((store) => `<option value="${store}">${store === 'All' ? 'All stores' : store}</option>`)
    .join('');
}

function syncControls() {
  searchInput.value = filters.query;
  storeSelect.value = filters.store;
  discountSelect.value = String(filters.minDiscount);
  signalSelect.value = filters.signal;
  sortSelect.value = filters.sort;
  renderChips();
}

function renderList() {
  const deals = applyFilters(DEALS, filters);
  renderGrid(grid, deals, DEALS.length);
  const query = filtersToQuery(filters);
  const next = window.location.pathname + query + window.location.hash;
  window.history.replaceState(null, '', next);
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (match) {
    const deal = dealById(match[1]);
    if (deal) {
      renderDetail(view, deal);
      window.scrollTo(0, 0);
      return;
    }
  }
  // List view: rebuild the static sections the detail page replaced.
  if (!document.getElementById('deal-grid')) {
    window.location.reload();
    return;
  }
  renderList();
}

searchInput.addEventListener('input', () => {
  filters.query = searchInput.value;
  renderList();
});
storeSelect.addEventListener('change', () => {
  filters.store = storeSelect.value;
  renderList();
});
discountSelect.addEventListener('change', () => {
  filters.minDiscount = Number(discountSelect.value);
  renderList();
});
signalSelect.addEventListener('change', () => {
  filters.signal = signalSelect.value;
  renderList();
});
sortSelect.addEventListener('change', () => {
  filters.sort = sortSelect.value;
  renderList();
});

renderStats();
renderStoreOptions();
renderTopPicks(document.getElementById('top-picks'));
syncControls();
window.addEventListener('hashchange', route);
route();
