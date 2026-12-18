// KITEFERRY duel engine: the OVERPACK verb and everything around it.
// Fill the ferry hold to exactly its capacity for PERFECT TRIM
// (+damage, +block, draw, the ferry departs and the hold empties).
// Go over and the OVERPACK burst deals excess x4 but strains you.

import { CARDS, COURIERS, ROUTES, RELICS, STARTER_DECK, cardByUid, mulberry, shuffle } from './data.js';

export const TRIM_DAMAGE = 12, TRIM_BLOCK = 8, OVERPACK_MULT = 4;

export function newRun(mode = 'campaign', seed = 1, headwind = 0) {
  const rnd = mulberry(seed);
  return {
    mode, seed, headwind, route: 0, gold: 40, hp: 72, maxHp: 72,
    deck: STARTER_DECK.slice(), relics: [], stars: 0, trims: 0,
    overpacks: 0, wins: 0, losses: 0, score: 0, log: [],
    draftLeft: mode === 'draft' ? 10 : 0, rndState: Math.floor(rnd() * 1e9),
  };
}
function rndOf(run) { return mulberry(run.rndState = (run.rndState * 1103515245 + 12345) % 2147483648); }
export const hasRelic = (run, id) => run.relics.includes(id);

export function startDuel(run, routeIndex = run.route) {
  const route = ROUTES[Math.min(23, routeIndex)];
  const base = COURIERS[route.courier];
  const lap = Math.floor(routeIndex / 24);
  const hp = Math.round((base.hp + routeIndex * 7 + lap * 60) * (1 + run.headwind * 0.08));
  const duel = {
    run, route, routeIndex, turn: 1, over: null,
    player: { hp: run.hp, maxHp: run.maxHp, block: hasRelic(run, 'spare-sail') ? 10 : 0 },
    enemy: { ...base, hp, maxHp: hp, block: 0, charge: 0, intent: null, state: 'READY', attack: base.attack + Math.floor(routeIndex / 3) },
    energy: 3, energyNext: 0, hold: 0, capacity: 10 + (hasRelic(run, 'wide-hold') ? 2 : 0),
    hand: [], drawPile: shuffle(run.deck, rndOf(run)), discard: [], exhaust: [],
    spillBonus: 0, playedThisTurn: 0, trimsThisDuel: 0, overpacksThisDuel: 0,
    log: ['Route ' + (routeIndex + 1) + ': ' + route.name + ' — ' + base.name + ' blocks the sky lane!'],
    banner: '', bannerKind: '', particles: [], shake: 0, floaters: [],
  };
  if (hasRelic(run, 'steam-heart')) duel.energy += 1;
  drawCards(duel, 5 + (hasRelic(run, 'pocket-kite') ? 1 : 0));
  setIntent(duel);
  if (hasRelic(run, 'courier-badge')) duel.enemy.intent.amount = Math.max(0, duel.enemy.intent.amount - 4);
  return duel;
}

export function drawCards(duel, n) {
  for (let i = 0; i < n; i++) {
    if (!duel.drawPile.length) {
      if (!duel.discard.length) return;
      duel.drawPile = shuffle(duel.discard, rndOf(duel.run));
      duel.discard = [];
    }
    if (duel.hand.length < 10) duel.hand.push(duel.drawPile.pop());
    else duel.discard.push(duel.drawPile.pop());
  }
}

// Enemy AI: a readable state cycle. Guild decides the trick in the cycle.
export function setIntent(duel) {
  const e = duel.enemy, t = duel.turn;
  const trick = { 'Gull Post': 'gust', 'Brass Union': 'guard', 'Velvet Route': 'snatch',
    'Tide Runners': 'trimbreak', 'Ember Freight': 'charge', 'North Ledger': ['gust', 'snatch', 'trimbreak', 'guard'][t % 4] }[e.guild];
  let intent;
  if (e.charge > 0) intent = { kind: 'attack', amount: e.attack + e.charge, label: 'SLAM ' + (e.attack + e.charge) };
  else if (t % 4 === 2) intent = trickIntent(trick, e);
  else if (t % 4 === 0) intent = { kind: 'guard', amount: 8 + e.rank * 2, label: 'GUARD +' + (8 + e.rank * 2) };
  else intent = { kind: 'attack', amount: e.attack + Math.floor(t / 3), label: 'ATTACK ' + (e.attack + Math.floor(t / 3)) };
  e.intent = intent;
  e.state = intent.kind.toUpperCase();
}
function trickIntent(trick, e) {
  if (trick === 'gust') return { kind: 'gust', amount: 2, label: 'GUST +2 HOLD WEIGHT' };
  if (trick === 'snatch') return { kind: 'snatch', amount: 1, label: 'SNATCH -1 ENERGY' };
  if (trick === 'trimbreak') return { kind: 'trimbreak', amount: 1, label: 'TRIMBREAK capacity -1' };
  if (trick === 'charge') return { kind: 'charge', amount: 8 + e.rank, label: 'CHARGE +' + (8 + e.rank) };
  return { kind: 'guard', amount: 10 + e.rank * 2, label: 'GUARD +' + (10 + e.rank * 2) };
}

export function damageEnemy(duel, amount, pierce = false) {
  const e = duel.enemy;
  let left = amount;
  if (!pierce && e.block > 0) { const used = Math.min(e.block, left); e.block -= used; left -= used; }
  e.hp -= left;
  duel.floaters.push({ text: '-' + amount, side: 'enemy', kind: 'damage' });
  if (e.hp <= 0 && !duel.over) endDuel(duel, 'win');
  return left;
}
export function damagePlayer(duel, amount, ignoreBlock = false) {
  const p = duel.player;
  let left = amount;
  if (!ignoreBlock && p.block > 0) { const used = Math.min(p.block, left); p.block -= used; left -= used; }
  p.hp -= left;
  duel.floaters.push({ text: '-' + amount, side: 'player', kind: 'hurt' });
  if (p.hp <= 0 && !duel.over) {
    if (hasRelic(duel.run, 'last-ferry-ticket') && !duel.run.ticketUsed) {
      duel.run.ticketUsed = true; p.hp = 1;
      duel.log.push('Last Ferry Ticket! You cling to the rail at 1 HP.');
    } else endDuel(duel, 'loss');
  }
  return left;
}

export function playCard(duel, handIndex) {
  if (duel.over) return { ok: false, why: 'duel over' };
  const uid = duel.hand[handIndex];
  if (!uid) return { ok: false, why: 'no card' };
  const card = cardByUid(uid);
  if (card.cost > duel.energy) return { ok: false, why: 'not enough energy' };
  duel.energy -= card.cost;
  duel.hand.splice(handIndex, 1);
  duel.discard.push(uid);
  duel.playedThisTurn++;
  const run = duel.run;
  let weight = card.weight;
  if (duel.playedThisTurn === 1 && hasRelic(run, 'feather-ledger')) weight = 0;
  duel.hold += weight;
  applyCard(duel, card);
  applySuit(duel, card);
  duel.log.push('Played ' + card.name + ' (' + card.suitName + ', weight ' + weight + ') — hold ' + duel.hold + '/' + duel.capacity + '.');
  resolveHold(duel);
  return { ok: true, card };
}

function applyCard(duel, card) {
  const run = duel.run, p = duel.player;
  switch (card.kind) {
    case 'strike': {
      let dmg = card.power + (card.suit === 'sun' ? 2 + (hasRelic(run, 'sun-lens') ? 4 : 0) : 0);
      damageEnemy(duel, dmg, card.kindId === 'harpoon');
      if (card.kindId === 'flare') drawCards(duel, 1);
      break;
    }
    case 'block': p.block += card.power; if (card.kindId === 'awning') duel.keepBlock = Math.max(duel.keepBlock || 0, Math.floor(card.power / 2)); break;
    case 'heal': p.hp = Math.min(p.maxHp, p.hp + card.power); break;
    case 'draw': drawCards(duel, card.power); if (card.kindId === 'ledger') run.gold += card.power; break;
    case 'energy': duel.energy += card.power; if (card.kindId === 'winch') drawCards(duel, 1); break;
    case 'ballast': damageEnemy(duel, Math.min(card.power, duel.hold * 2)); break;
    case 'spill': duel.spillBonus += card.power; break;
    case 'gust': duel.enemy.intent.amount = Math.max(0, duel.enemy.intent.amount - card.power);
      duel.enemy.intent.label = duel.enemy.intent.label.replace(/\d+/, duel.enemy.intent.amount); break;
    case 'brace': duel.capacity += card.power; break;
    case 'mend': { const h = Math.ceil(card.power / 2); p.hp = Math.min(p.maxHp, p.hp + h); p.block += h; break; }
  }
}
function applySuit(duel, card) {
  const run = duel.run, p = duel.player;
  if (card.suit === 'parcel') p.block += 3 + (hasRelic(run, 'parcel-seal') ? 5 : 0);
  if (card.suit === 'anchor') p.hp = Math.min(p.maxHp, p.hp + 2 + (hasRelic(run, 'anchor-charm') ? 4 : 0));
  if (card.suit === 'bell') duel.energyNext += 1;
  // sun damage is folded into strike; kite pays out on trim; feather is weight.
}

export function resolveHold(duel) {
  if (duel.over || duel.hold === 0) return null;
  const run = duel.run;
  if (duel.hold === duel.capacity) {
    duel.trimsThisDuel++; run.trims++;
    const dmg = TRIM_DAMAGE + (hasRelic(run, 'brass-scale') ? 6 : 0);
    duel.banner = 'PERFECT TRIM! +' + dmg + ' damage, +' + TRIM_BLOCK + ' block, draw 1';
    duel.bannerKind = 'trim'; duel.shake = 6;
    duel.hold = 0;
    duel.player.block += TRIM_BLOCK;
    drawCards(duel, 1);
    if (hasRelic(run, 'bell-rope')) duel.player.hp = Math.min(duel.player.maxHp, duel.player.hp + 6);
    if (hasRelic(run, 'trim-medal') && run.trims % 3 === 0) {
      run.maxHp += 1; duel.player.maxHp += 1;
      duel.player.hp = Math.min(duel.player.maxHp, duel.player.hp + 10);
    }
    damageEnemy(duel, dmg);
    duel.log.push('PERFECT TRIM at exactly ' + duel.capacity + '! The ferry departs in a shower of ribbons.');
    return 'trim';
  }
  if (duel.hold > duel.capacity) {
    const excess = duel.hold - duel.capacity;
    duel.overpacksThisDuel++; run.overpacks++;
    const dmg = excess * (OVERPACK_MULT + duel.spillBonus);
    let strain = excess * 2;
    if (hasRelic(run, 'spill-bucket')) strain = Math.ceil(strain / 2);
    duel.banner = 'OVERPACK! excess ' + excess + ' bursts for ' + dmg + ' damage, strain ' + strain;
    duel.bannerKind = 'overpack'; duel.shake = 10;
    duel.hold = 0; duel.spillBonus = 0;
    damageEnemy(duel, dmg);
    if (!duel.over) damagePlayer(duel, strain, true);
    duel.log.push('OVERPACK by ' + excess + ': cargo bursts for ' + dmg + ', you take ' + strain + ' strain.');
    return 'overpack';
  }
  return null;
}

export function endTurn(duel) {
  if (duel.over) return;
  const e = duel.enemy, p = duel.player, run = duel.run;
  duel.discard.push(...duel.hand); duel.hand = [];
  const it = e.intent;
  if (it.kind === 'attack') { damagePlayer(duel, it.amount); e.charge = 0; duel.log.push(e.name + ' attacks for ' + it.amount + '.'); }
  else if (it.kind === 'guard') { e.block += it.amount; duel.log.push(e.name + ' guards +' + it.amount + ' block.'); }
  else if (it.kind === 'charge') { e.charge += it.amount; duel.log.push(e.name + ' charges +' + it.amount + ' — next hit slams!'); }
  else if (it.kind === 'gust') {
    const w = Math.max(0, it.amount - (hasRelic(run, 'gust-vane') ? 1 : 0));
    duel.hold += w; duel.log.push('Gust shoves ' + w + ' weight into your hold (' + duel.hold + '/' + duel.capacity + ').');
    resolveHold(duel);
  }
  else if (it.kind === 'snatch') { duel.energyNext -= it.amount; duel.log.push(e.name + ' snatches ' + it.amount + ' energy.'); }
  else if (it.kind === 'trimbreak') { duel.capacity = Math.max(7, duel.capacity - it.amount); duel.log.push('Trimbreak! Capacity now ' + duel.capacity + '.'); resolveHold(duel); }
  if (duel.over) return;
  duel.turn++;
  p.block = Math.max(duel.keepBlock || 0, hasRelic(run, 'iron-awning') ? Math.min(4, p.block) : 0);
  duel.keepBlock = 0;
  duel.energy = 3 + (hasRelic(run, 'steam-heart') ? 1 : 0) + duel.energyNext;
  duel.energyNext = 0;
  duel.playedThisTurn = 0; duel.spillBonus = 0; duel.banner = '';
  drawCards(duel, 5 + (hasRelic(run, 'pocket-kite') ? 1 : 0));
  setIntent(duel);
}

function endDuel(duel, result) {
  duel.over = result;
  const run = duel.run;
  run.hp = Math.max(0, duel.player.hp);
  if (result === 'win') {
    run.wins++;
    let gold = duel.route.rewardGold;
    if (hasRelic(run, 'golden-stamp')) gold = Math.round(gold * 1.5);
    if (run.mode === 'blitz') gold *= 2;
    run.gold += gold; duel.goldWon = gold;
    const stars = duel.player.hp > duel.player.maxHp * 0.66 ? 3 : duel.player.hp > duel.player.maxHp * 0.33 ? 2 : 1;
    duel.stars = stars; run.stars += stars;
    run.score += 100 + gold + duel.trimsThisDuel * 50 + stars * 25;
    if (hasRelic(run, 'thermos')) run.hp = Math.min(run.maxHp, run.hp + 8);
    if (run.mode === 'zen') run.hp = run.maxHp;
    duel.log.push('Route cleared! +' + gold + ' gold, ' + stars + ' stars.');
  } else {
    run.losses++;
    duel.log.push('Your ferry drifts home empty. The route is lost.');
  }
}

export function rewardDraft(run, n = 3) {
  const rnd = rndOf(run);
  const pool = CARDS.filter((c) => c.grade <= (run.route > 12 ? 3 : 2));
  const picks = [];
  while (picks.length < n) {
    const c = pool[Math.floor(rnd() * pool.length)];
    if (!picks.includes(c.uid)) picks.push(c.uid);
  }
  return picks;
}
export function shopStock(run) {
  const rnd = rndOf(run);
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  return {
    cards: rewardDraft(run, 3).map((uid) => ({ uid, price: 30 + cardByUid(uid).grade * 20 })),
    relic: relicPool.length ? { ...relicPool[Math.floor(rnd() * relicPool.length)], price: 90 } : null,
    heal: { price: 35, amount: 25 }, remove: { price: 50 },
  };
}
export function buyCard(run, uid, price) {
  if (run.gold < price) return false;
  run.gold -= price; run.deck.push(uid); return true;
}
export function buyRelic(run, id, price) {
  if (run.gold < price || run.relics.includes(id)) return false;
  run.gold -= price; run.relics.push(id); return true;
}
export function removeCard(run, uid, price) {
  const i = run.deck.indexOf(uid);
  if (i < 0 || run.gold < price || run.deck.length <= 5) return false;
  run.gold -= price; run.deck.splice(i, 1); return true;
}
export function healAtShop(run, price, amount) {
  if (run.gold < price) return false;
  run.gold -= price; run.hp = Math.min(run.maxHp, run.hp + amount); return true;
}
export function advanceRoute(run) {
  run.route++;
  const limit = run.mode === 'daily' ? 8 : run.mode === 'draft' ? 1 : 24;
  if (run.route >= limit && run.mode !== 'endless') return 'run-complete';
  return 'next';
}
