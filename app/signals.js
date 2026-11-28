// "Is it really a deal?" signals. Each deal carries one signal plus the evidence
// for it (see deals.js). The rules are written out here so the site can explain
// them, and so the ranking can order by how real a deal is, not just by its %.
//
//   new-low  — a source calls it the lowest price ever / an all-time low, or the
//               cut is 50%+ on a current model from a named source.
//   strong   — 20%+ off a current model and the cut beats the obvious alternative
//               (education price, gift-card offer, or the other store's price).
//   routine  — under 20% off, or smaller than an alternative a shopper could get.
//   inflated — listed with a "was" price the store never really charged. No deal
//               in this finder carries it: where a store hid the usual price, the
//               deal was left out instead of guessing one.

export const SIGNALS = {
  'new-low': {
    label: 'NEW LOW',
    rank: 0,
    blurb: 'Lowest price ever recorded for this product, or 50%+ off a current model.',
  },
  strong: {
    label: 'STRONG DEAL',
    rank: 1,
    blurb: 'A real cut — 20% or more off, beating the obvious alternatives.',
  },
  routine: {
    label: 'ROUTINE SALE',
    rank: 2,
    blurb: 'A small cut, or a better price exists elsewhere. Fine if you need it now.',
  },
  inflated: {
    label: 'INFLATED',
    rank: 3,
    blurb: 'The “was” price was never really charged. Not a deal.',
  },
};

export function signalOf(deal) {
  return SIGNALS[deal.signal] ?? SIGNALS.routine;
}

// How much money a deal saves, in dollars.
export function saved(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

// Discount percentage, rounded to a whole number.
export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

// A single score that orders deals by "how good a deal this really is": the
// signal comes first, then the size of the cut, then the dollars saved.
export function dealScore(deal) {
  return signalOf(deal).rank * -10000 + discountPct(deal) * 100 + Math.min(saved(deal), 999);
}

export function formatPrice(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
