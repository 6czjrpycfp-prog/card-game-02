// Staged screenshot states (?shot=cover|title|shop|result): real engine
// states, dressed to the busiest honest moment of each screen.

import { newRun, startDuel, rewardDraft, shopStock } from './engine.js';

export function shotState(name) {
  const run = newRun('campaign', 20261218, 0);
  run.route = 11; run.gold = 186; run.stars = 29; run.score = 1840;
  run.hp = 58; run.relics = ['brass-scale', 'wide-hold', 'pocket-kite'];
  run.deck.push('anvil2-sun', 'ballast2-kite', 'sail2-parcel', 'flare2-bell', 'spill2-anchor');
  run.wins = 11; run.losses = 1; run.trims = 23; run.overpacks = 6;
  const duel = startDuel(run, 11);
  if (name === 'cover') {
    duel.turn = 6; duel.hold = 8; duel.capacity = 12; duel.energy = 2;
    duel.player.hp = 58; duel.player.block = 14;
    duel.enemy.hp = 41; duel.enemy.block = 6;
    duel.enemy.intent = { kind: 'attack', amount: 17, label: 'SLAM 17' };
    duel.enemy.state = 'ATTACK';
    duel.hand = ['anvil2-sun', 'ram1-feather', 'ballast2-kite', 'sail2-parcel', 'flare1-bell'];
    duel.trimsThisDuel = 2; duel.overpacksThisDuel = 1; duel.spillBonus = 4;
    duel.banner = 'PERFECT TRIM! +18 damage, +8 block, draw 1';
    duel.bannerKind = 'trim';
    duel.log = [
      'Route 12: Velvet Dock — Rhea the Captain blocks the lane!',
      'Played Ballast Song (Anchor, weight 4) — hold 8/12.',
      'PERFECT TRIM at exactly 12! Ferry departs in ribbons.',
      'Rhea charges +11 — next hit slams!',
      'Played Sailcloth (Parcel, weight 2) — hold 8/12.',
      '4 kg to trim: Festival Anvil weighs 6 — overpack?',
    ];
    return { screen: 'fight', run, duel, selected: 0, t: 3, muted: false, paused: false, best: 1840 };
  }
  if (name === 'title') return { screen: 'title', run, duel, t: 3, muted: false, best: 1840 };
  if (name === 'shop') {
    const draft = ['anvil3-sun', 'ballast3-kite', 'mend2-anchor'];
    return { screen: 'shop', run, duel, draft, draftPicked: -1, shop: shopStock(run), t: 3, muted: false, best: 1840 };
  }
  // result: a win, with the season win/loss record panels
  duel.over = 'win'; duel.stars = 3; duel.goldWon = 51; duel.turn = 7;
  duel.trimsThisDuel = 3; duel.overpacksThisDuel = 1;
  run.hp = 58;
  return { screen: 'result', run, duel, t: 3, muted: false, best: 1840 };
}
export const SHOT_NAMES = ['cover', 'title', 'shop', 'result'];
