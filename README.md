# DealHound — Black Friday Deal Finder 2026

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/jajanb923-netizen/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/jajanb923-netizen/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

**Entry for the [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01) on make.fun.**

DealHound is a static deal finder for Black Friday 2026: **39 real Black Friday and
Cyber Monday deals**, each found and checked by the agent on Friday, Nov 27, 2026 at
the store named on the card, or in a deals source that names the store. Every deal
shows its product, store, sale price, usual price, discount, store link and check
time — plus an honest verdict on whether it is really a deal
(**NEW LOW / STRONG DEAL / ROUTINE SALE**, with the evidence for it).

## What it does

- **Search** deals by product, store or category, with live results.
- **Filter** by category (TVs, Laptops, Headphones & Audio, Smart Home, Gaming,
  Home & Kitchen, Wearables & Tablets), store, minimum discount and signal.
- **Sort** by best deal, biggest discount %, biggest $ savings, lowest price or name.
- **Top picks**: the three steepest genuine cuts, right up top.
- **Deal pages** (`#/deal/<id>`) with the price math, the verdict and its evidence,
  where the price was checked, and the same product compared across stores.
- **Cross-store comparison**: MacBook Air M5 (Amazon $989 vs Best Buy $999),
  AirPods Pro 3, AirTag, AirPods Max 2, Switch 2 bundle and Apple Watch Series 12.

## How the verdicts work

- **NEW LOW** — a source calls it the lowest price ever, or the cut is 50%+ on a
  current model.
- **STRONG DEAL** — 20%+ off a current model, beating the obvious alternatives
  (education price, gift-card offer, or the other store's price).
- **ROUTINE SALE** — under 20% off, or a better price exists elsewhere.
- **INFLATED** — the "was" price was never really charged. No deal here carries it:
  where a store hid the usual price, the deal was left out instead of guessing one.

Benchmarks: Adobe's 2026 holiday forecast expects electronics discounts to peak at
about 30% off on Cyber Monday and TV discounts at about 23% on Black Friday.

## Sources

Every price was read in this session from a deals source that names the store
(9to5Toys, Tom's Guide, beebulletin, TradingView/Benzinga, 2ndshift, DealNews) or
from the store's own Black Friday release/page. See [SOURCES.md](SOURCES.md) for
the source of every deal. Prices change during the sale — confirm at checkout.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

The site is plain static files under `app/` — no build step, no network requests at
run time. `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to `/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell, header, search and filter controls
- `app/style.css` — all styling
- `app/deals.js` — the 39 checked deals and their sources
- `app/signals.js` — the "is it really a deal?" verdicts and price math
- `app/filters.js` — filtering, sorting and URL filter state
- `app/render.js` — deal cards, top picks and the detail page
- `app/main.js` — boot, events and hash routing
- `screenshots/` — 4 real renders of the site in a browser (desktop home, filtered
  view, deal page, phone)
- `main.ts` — hands the site in (copies app/ + screenshots/, writes dossier.json)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
