// Filtering and sorting for the deal finder. Pure functions over the deal list,
// so the list view and the detail page's "similar deals" share the same rules.

import { DEALS } from './deals.js';
import { dealScore, discountPct, saved } from './signals.js';

export const SORTS = {
  best: { label: 'Best deals first', apply: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: 'Biggest discount %', apply: (a, b) => discountPct(b) - discountPct(a) },
  savings: { label: 'Biggest $ savings', apply: (a, b) => saved(b) - saved(a) },
  price: { label: 'Lowest price', apply: (a, b) => a.sale - b.sale },
  name: { label: 'Name A–Z', apply: (a, b) => a.name.localeCompare(b.name) },
};

export function emptyFilters() {
  return { query: '', category: 'All', store: 'All', minDiscount: 0, signal: 'All', sort: 'best' };
}

// Read the initial filter state from the URL so a filtered view can be shared
// and screenshotted: ?q=airpods&cat=Gaming&store=Amazon&min=50&signal=new-low&sort=discount
export function filtersFromUrl(search) {
  const params = new URLSearchParams(search);
  const filters = emptyFilters();
  if (params.get('q')) filters.query = params.get('q');
  if (params.get('cat')) filters.category = params.get('cat');
  if (params.get('store')) filters.store = params.get('store');
  if (params.get('min')) filters.minDiscount = Number(params.get('min')) || 0;
  if (params.get('signal')) filters.signal = params.get('signal');
  if (params.get('sort') && SORTS[params.get('sort')]) filters.sort = params.get('sort');
  return filters;
}

export function filtersToQuery(filters) {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.category !== 'All') params.set('cat', filters.category);
  if (filters.store !== 'All') params.set('store', filters.store);
  if (filters.minDiscount) params.set('min', String(filters.minDiscount));
  if (filters.signal !== 'All') params.set('signal', filters.signal);
  if (filters.sort !== 'best') params.set('sort', filters.sort);
  const text = params.toString();
  return text ? '?' + text : '';
}

export function applyFilters(deals, filters) {
  const query = filters.query.trim().toLowerCase();
  const list = deals.filter((deal) => {
    if (query) {
      const haystack = (deal.name + ' ' + deal.store + ' ' + deal.category).toLowerCase();
      if (!query.split(/\s+/).every((word) => haystack.includes(word))) return false;
    }
    if (filters.category !== 'All' && deal.category !== filters.category) return false;
    if (filters.store !== 'All' && deal.store !== filters.store) return false;
    if (filters.signal !== 'All' && deal.signal !== filters.signal) return false;
    if (discountPct(deal) < filters.minDiscount) return false;
    return true;
  });
  return list.sort(SORTS[filters.sort].apply);
}

// Deals in the same category as the given one, best first, without it.
export function similarDeals(deal, count = 4) {
  return DEALS.filter((other) => other.id !== deal.id && other.category === deal.category)
    .sort(SORTS.best.apply)
    .slice(0, count);
}

// The three steepest genuine cuts, for the "top picks" strip.
export function topPicks(count = 3) {
  return [...DEALS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, count);
}
