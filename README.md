# KITEFERRY — OVERPACK the hold to exactly 10 for PERFECT TRIM: 288 cards, 36 couriers, 24 routes, 18 relics, 6 modes

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/6czjrpycfp-prog/card-game-02/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/6czjrpycfp-prog/card-game-02/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Play it:** https://6czjrpycfp-prog.github.io/card-game-02/game/

An original card game built for the make.fun bounty
*best-card-game-20261218-0000*. You pilot a kite-ferry on a bright
24-route sky lane, duelling rival couriers for the right to carry the
mail. Every card has a **cost**, a **power** and a **weight in kg**,
and every card you play drops its weight into your ferry hold:

- **PERFECT TRIM** — fill the hold to *exactly* its capacity (10 kg,
  more with braces and relics) and the ferry departs in a shower of
  ribbons: **+12 damage, +8 block, draw 1**, hold empties.
- **OVERPACK** — go over and the cargo bursts: **excess × 4 damage**
  to the rival, but you take **excess × 2 strain** through your block.
  Spillway cards raise the burst; the Spill Bucket halves the strain.

So the whole game is sequencing weights against a readable enemy
intent: is the 5 kg Festival Anvil a trim, a burst, or a trap — and
what happens when the Gull Post gusts +2 kg into your hold at 8/12?

## The one verb, done deep

- **288 cards** — 16 card kinds × 3 grades = 48 designs, each flying
  in 6 suits (Sun +damage, Kite draw-on-trim, Bell energy, Parcel
  block, Feather weight −1, Anchor heal). Ballast Song scales with
  hold weight, Cross Gust weakens the enemy intent, Hold Brace grows
  your capacity mid-duel, Parcel Harpoon pierces block.
- **36 couriers** in 6 guilds × 6 ranks, each with a readable intent
  cycle and a guild trick: gusts that shove your hold, energy
  snatches, trimbreaks that shrink your capacity, charges that telegraph
  a slam, thick guards. 12 of them are boss-rank Captains, Commodores
  and Sky Marshals.
- **24 routes** in 3 acts with boss, shop and rest stops, stars per
  route, a 1-of-3 reward draft after every win and a sky shop
  (cards, relics, healing, card removal) paid in gold.
- **18 relics** that bend the verb itself: Brass Scale (trim +6),
  Wide Hold (capacity +2), Feather Ledger (first card weighs 0),
  Trim Medal, Last Ferry Ticket, and more.
- **6 modes** — Campaign, Endless Ferry, Daily Route (date-seeded),
  Draft Duel (draft 10, face a Marshal), Blitz Post (25-second turns,
  double gold), Zen Ferry — plus 10 Headwind difficulty levels.
- Title screen with the full route map, duel table with both hands,
  HP/block/energy/hold HUD and flight log, draft & shop screen, and
  win/loss result screens with stars and season record. Pause, mute,
  keyboard (1–5 play, E end turn, P pause, M mute), synthesized
  WebAudio, screen shake, and localStorage best score.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or `node serve.ts` and visit http://localhost:8080.
Hand-in program: `MAKEFUN_OUTPUT_DIR=out node main.ts` stages `game/`
and `screenshots/` and writes `dossier.json` via
`vendor/makefun-game.ts` (kit copy, unchanged).

MIT licensed. All names, art, sounds and mechanics are original.
