// KITEFERRY renderer: bright noon sky, coral/teal/cream, big readable
// cards. Draws title, duel table, shop/draft and result screens and
// registers click regions for main.js. Limited canvas API on purpose.

import { SUITS, MODES, ROUTES, RELICS, cardByUid } from './data.js';

export const W = 1280, H = 720;
export let hits = [];
const INK = '#17324a', CREAM = '#fff7e6', CORAL = '#ff5a5f', TEAL = '#0e7490', GOLD = '#ffb703';

function rr(c, x, y, w, h, r, fill, stroke, lw = 2) {
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  c.lineTo(x + w, y + h - r); c.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  c.lineTo(x + r, y + h); c.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function txt(c, s, x, y, size = 16, color = INK, align = 'left', bold = true) {
  c.fillStyle = color; c.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
  c.textAlign = align; c.fillText(String(s), x, y);
}
function wrap(c, s, x, y, maxW, size, color, lh = size + 3, align = 'left') {
  const words = String(s).split(' '); let line = '', yy = y;
  c.font = size + 'px sans-serif';
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { txt(c, line, x, yy, size, color, align, false); yy += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) txt(c, line, x, yy, size, color, align, false);
  return yy;
}
function circle(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
function poly(c, pts, fill, stroke) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
function line(c, x1, y1, x2, y2, color, lw = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = lw; c.stroke();
}
function button(c, x, y, w, h, label, action, fill = CORAL, color = '#ffffff', size = 17) {
  rr(c, x, y, w, h, 12, fill, INK, 2);
  txt(c, label, x + w / 2, y + h / 2 + size / 3, size, color, 'center');
  hits.push({ x, y, w, h, action });
}
function bar(c, x, y, w, h, frac, fill, label) {
  rr(c, x, y, w, h, h / 2, '#ffffff', INK, 2);
  if (frac > 0) rr(c, x + 2, y + 2, Math.max(8, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2, fill, null);
  if (label) txt(c, label, x + w / 2, y + h / 2 + 5, 14, INK, 'center');
}

export function drawSky(c, t = 0) {
  const bands = ['#7dd3fc', '#a5e3ff', '#d9f4ff', '#fff3d6'];
  bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 180, W, 182); });
  circle(c, 1140, 92, 46, '#ffd166', '#f59e0b');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 1140 + Math.cos(a) * 56, 92 + Math.sin(a) * 56, 1140 + Math.cos(a) * 72, 92 + Math.sin(a) * 72, '#f59e0b', 5);
  }
  for (let i = 0; i < 9; i++) {
    const x = ((i * 173 + t * (4 + i)) % 1400) - 60, y = 60 + (i * 67) % 300;
    c.globalAlpha = 0.85;
    circle(c, x, y, 26, '#ffffff'); circle(c, x + 30, y + 4, 20, '#ffffff'); circle(c, x - 30, y + 6, 18, '#ffffff');
    c.globalAlpha = 1;
  }
  // cloud sea
  for (let i = 0; i < 16; i++) circle(c, i * 88 + 20, 712, 52, '#ffffff');
  for (let i = 0; i < 16; i++) circle(c, i * 88 + 62, 730, 58, '#e0f2fe');
}

export function drawSuitIcon(c, suit, x, y, s, color) {
  c.save(); c.translate(x, y);
  if (suit === 'sun') { circle(c, 0, 0, s * 0.45, color); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8, color, 3); } }
  else if (suit === 'kite') { poly(c, [[0, -s * 0.8], [s * 0.55, 0], [0, s * 0.8], [-s * 0.55, 0]], color, INK); line(c, 0, s * 0.8, s * 0.3, s * 1.25, INK, 2); }
  else if (suit === 'bell') { poly(c, [[-s * 0.55, s * 0.5], [-s * 0.35, -s * 0.5], [s * 0.35, -s * 0.5], [s * 0.55, s * 0.5]], color, INK); circle(c, 0, s * 0.72, s * 0.2, color, INK); }
  else if (suit === 'parcel') { rr(c, -s * 0.6, -s * 0.5, s * 1.2, s, 3, color, INK); line(c, 0, -s * 0.5, 0, s * 0.5, '#ffffff', 3); line(c, -s * 0.6, 0, s * 0.6, 0, '#ffffff', 3); }
  else if (suit === 'feather') { poly(c, [[0, -s * 0.85], [s * 0.5, -s * 0.1], [s * 0.15, s * 0.7], [-s * 0.35, s * 0.25], [-s * 0.3, -s * 0.4]], color, INK); line(c, 0, -s * 0.8, -s * 0.1, s * 0.9, INK, 2); }
  else { circle(c, 0, -s * 0.55, s * 0.28, null, color); line(c, 0, -s * 0.27, 0, s * 0.65, color, 4); line(c, -s * 0.55, 0, s * 0.55, 0, color, 4); line(c, -s * 0.6, s * 0.3, -s * 0.25, s * 0.7, color, 4); line(c, s * 0.6, s * 0.3, s * 0.25, s * 0.7, color, 4); }
  c.restore();
}

export function drawFerry(c, x, y, s, hull, kiteColor, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  // kite sail
  poly(c, [[0, -150], [78, -62], [0, 6], [-78, -62]], kiteColor, INK);
  poly(c, [[0, -150], [78, -62], [0, -62]], '#ffffff', INK);
  line(c, 0, -150, 0, 6, INK, 2); line(c, -78, -62, 78, -62, INK, 2);
  line(c, -40, 0, -34, 52, INK, 3); line(c, 40, 0, 34, 52, INK, 3); line(c, 0, 6, 0, 52, INK, 3);
  // hull
  poly(c, [[-86, 52], [86, 52], [58, 96], [-58, 96]], hull, INK);
  rr(c, -86, 40, 172, 18, 8, '#8b5e34', INK);
  // parcels
  rr(c, -52, 8, 40, 34, 4, '#f4a261', INK); rr(c, -8, 2, 44, 40, 4, '#2a9d8f', INK); rr(c, 38, 12, 34, 30, 4, '#e9c46a', INK);
  line(c, -32, 8, -32, 42, '#ffffff', 3); line(c, 14, 2, 14, 42, '#ffffff', 3);
  // captain
  circle(c, 62, 18, 15, '#ffd6a5', INK);
  poly(c, [[44, 8], [80, 8], [62, -12]], CORAL, INK);
  circle(c, 57, 17, 2.4, INK); circle(c, 68, 17, 2.4, INK);
  c.restore();
}

export function drawCard(c, uid, x, y, w, h, opts = {}) {
  const card = typeof uid === 'string' ? cardByUid(uid) : uid;
  if (opts.back) {
    rr(c, x, y, w, h, 12, TEAL, INK, 3);
    rr(c, x + 8, y + 8, w - 16, h - 16, 9, '#155e75', '#ffffff', 2);
    drawSuitIcon(c, 'kite', x + w / 2, y + h / 2 - 8, w * 0.3, GOLD);
    return;
  }
  const lift = opts.selected ? -18 : 0;
  y += lift;
  rr(c, x + 4, y + 6, w, h, 14, 'rgba(23,50,74,0.25)', null);
  rr(c, x, y, w, h, 14, opts.affordable === false ? '#e5e7eb' : CREAM, opts.selected ? GOLD : INK, opts.selected ? 5 : 3);
  rr(c, x, y, w, h * 0.24, 14, card.color, null);
  c.fillStyle = card.color; c.fillRect(x, y + h * 0.16, w, h * 0.08);
  // cost orb + weight crate
  circle(c, x + 22, y + 22, 17, '#2563eb', '#ffffff');
  txt(c, card.cost, x + 22, y + 29, 20, '#ffffff', 'center');
  rr(c, x + w - 46, y + 6, 40, 32, 8, '#8b5e34', '#ffffff', 2);
  txt(c, card.weight + 'kg', x + w - 26, y + 28, 15, '#ffffff', 'center');
  wrap(c, card.name, x + w / 2, y + h * 0.24 + 20, w - 16, Math.max(13, w * 0.105), INK, 17, 'center');
  drawSuitIcon(c, card.suit, x + w / 2, y + h * 0.5, w * 0.17, card.color);
  txt(c, card.suitName.toUpperCase() + '  ·  ' + card.power, x + w / 2, y + h * 0.68, 14, card.dark, 'center');
  wrap(c, card.text, x + w / 2, y + h * 0.68 + 20, w - 18, 12.5, '#334155', 15, 'center');
  if (opts.key) { circle(c, x + w - 16, y + h - 16, 12, INK); txt(c, opts.key, x + w - 16, y + h - 11, 13, '#ffffff', 'center'); }
  if (opts.action) hits.push({ x, y, w, h, action: opts.action });
}

function hud(c, st) {
  const run = st.run;
  rr(c, 14, 10, 1252, 52, 14, 'rgba(23,50,74,0.92)', null);
  txt(c, 'KITEFERRY', 30, 44, 24, GOLD);
  txt(c, '288 cards · 36 couriers · 24 routes · 18 relics · 6 modes', 196, 43, 15, '#ffffff');
  txt(c, 'Route ' + Math.min(24, run.route + 1) + '/24', 700, 43, 17, '#ffffff');
  txt(c, 'Gold ' + run.gold, 820, 43, 17, GOLD);
  txt(c, 'Stars ' + run.stars, 920, 43, 17, '#fde68a');
  txt(c, 'Score ' + run.score, 1010, 43, 17, '#ffffff');
  button(c, 1120, 18, 62, 36, st.muted ? 'SOUND' : 'MUTE', 'mute', TEAL, '#ffffff', 13);
  button(c, 1190, 18, 62, 36, 'MENU', 'menu', TEAL, '#ffffff', 13);
}

export function drawTitle(c, st) {
  hits = [];
  drawSky(c, st.t);
  drawFerry(c, 150, 300, 0.72, CORAL, '#e11d63');
  drawFerry(c, 1135, 300, 0.72, TEAL, GOLD, -1);
  txt(c, 'KITEFERRY', 640, 128, 84, INK, 'center');
  txt(c, 'OVERPACK the hold to exactly 10 for PERFECT TRIM', 640, 168, 27, '#be123c', 'center');
  txt(c, '288 cards · 36 couriers · 24 routes · 18 relics · 6 modes · 10 headwinds', 640, 200, 19, INK, 'center');
  // trim diagram
  rr(c, 300, 222, 680, 86, 16, 'rgba(255,255,255,0.92)', INK, 2);
  txt(c, 'HOLD  7 + 3 = 10  PERFECT TRIM  +12 dmg +8 block draw 1', 640, 252, 16, TEAL, 'center');
  txt(c, 'HOLD  9 + 4 = 13  OVERPACK  excess 3 bursts for 12, strain 6', 640, 280, 16, '#be123c', 'center');
  txt(c, 'Sequence card weights. Watch the intent. Mind the gusts.', 640, 300, 14, '#475569', 'center');
  MODES.forEach((m, i) => {
    const x = 90 + (i % 3) * 380, y = 348 + Math.floor(i / 3) * 104;
    rr(c, x, y, 340, 88, 16, i === 0 ? CORAL : 'rgba(255,255,255,0.94)', INK, 3);
    txt(c, m.name, x + 170, y + 36, 24, i === 0 ? '#ffffff' : INK, 'center');
    txt(c, m.text, x + 170, y + 64, 15, i === 0 ? '#ffe4e6' : '#475569', 'center');
    hits.push({ x, y, w: 340, h: 88, action: 'mode:' + m.id });
  });
  // route map strip
  txt(c, 'THE 24-ROUTE SKY LANE', 640, 584, 16, INK, 'center');
  ROUTES.forEach((r, i) => {
    const x = 92 + i * 47, y = 622 + Math.sin(i * 0.9) * 16;
    if (i) line(c, x - 47, 622 + Math.sin((i - 1) * 0.9) * 16, x, y, '#ffffff', 4);
    circle(c, x, y, r.boss ? 15 : 11, r.boss ? CORAL : r.shop ? GOLD : TEAL, INK);
    txt(c, r.boss ? 'B' : r.shop ? '$' : i + 1, x, y + 5, 12, '#ffffff', 'center');
  });
  txt(c, 'Click a mode · keys 1-5 play cards · E end turn · P pause · M mute · best score ' + (st.best || 0), 640, 692, 15, INK, 'center');
}

export function drawFight(c, st) {
  hits = [];
  const d = st.duel, run = st.run, e = d.enemy, p = d.player;
  drawSky(c, st.t);
  if (d.shake > 0) { c.save(); c.translate(Math.sin(st.t * 40) * d.shake, Math.cos(st.t * 34) * d.shake * 0.5); }
  hud(c, st);
  // opponent hand (backs) top-left
  txt(c, e.name.split(' ')[0].toUpperCase() + '\u2019S HAND', 118, 92, 14, INK, 'center');
  for (let i = 0; i < 5; i++) drawCard(c, null, 28 + i * 44, 100, 62, 88, { back: true });
  txt(c, 'draw ' + d.drawPile.length + ' · discard ' + d.discard.length, 118, 208, 14, INK, 'center');
  // enemy ferry + panel
  drawFerry(c, 640, 188, 0.78, e.color, e.color, -1);
  rr(c, 806, 84, 448, 148, 16, 'rgba(255,255,255,0.94)', INK, 3);
  txt(c, e.name, 826, 116, 25, INK);
  txt(c, e.guild + ' · ' + e.style, 826, 140, 14, '#475569');
  bar(c, 826, 150, 300, 24, e.hp / e.maxHp, CORAL, 'HP ' + Math.max(0, e.hp) + ' / ' + e.maxHp);
  txt(c, 'BLOCK ' + e.block, 1146, 168, 16, TEAL);
  rr(c, 826, 184, 408, 36, 10, e.intent.kind === 'attack' ? '#be123c' : '#7c3aed', INK, 2);
  txt(c, 'INTENT: ' + e.intent.label, 1030, 208, 19, '#ffffff', 'center');
  // player panel
  rr(c, 24, 286, 300, 164, 16, 'rgba(255,255,255,0.94)', INK, 3);
  txt(c, 'YOU — SKY COURIER', 42, 316, 19, INK);
  bar(c, 42, 326, 264, 24, p.hp / p.maxHp, '#059669', 'HP ' + Math.max(0, p.hp) + ' / ' + p.maxHp);
  txt(c, 'BLOCK ' + p.block, 42, 378, 17, TEAL);
  txt(c, 'ENERGY', 140, 378, 15, INK);
  for (let i = 0; i < Math.max(3, d.energy); i++) circle(c, 216 + i * 26, 371, 11, i < d.energy ? '#2563eb' : '#cbd5e1', INK);
  txt(c, 'Turn ' + d.turn + ' · ' + d.route.name, 42, 408, 15, '#475569');
  wrap(c, 'Relics: ' + (run.relics.length ? run.relics.map((id) => RELICS.find((r) => r.id === id).name).join(', ') : 'none yet'), 42, 424, 268, 12.5, '#7c3aed', 15);
  // hold gauge center
  rr(c, 352, 344, 576, 104, 16, 'rgba(255,247,230,0.96)', INK, 3);
  txt(c, 'FERRY HOLD  ' + d.hold + ' / ' + d.capacity + ' kg', 640, 374, 23, INK, 'center');
  for (let i = 0; i < d.capacity; i++) {
    const x = 640 - d.capacity * 21 + i * 42;
    rr(c, x, 386, 36, 30, 7, i < d.hold ? '#f4a261' : '#ffffff', INK, 2);
    if (i < d.hold) txt(c, 'kg', x + 18, 407, 12, '#7c2d12', 'center');
  }
  const need = d.capacity - d.hold;
  txt(c, need > 0 ? need + ' kg to PERFECT TRIM (+12 dmg, +8 block, draw 1)'
    : 'PERFECT TRIM!', 640, 436, 14.5, need > 0 ? TEAL : '#be123c', 'center');
  txt(c, 'Trims ' + d.trimsThisDuel + ' · Overpacks ' + d.overpacksThisDuel + ' · spill bonus +' + d.spillBonus, 640, 332, 15, INK, 'center');
  // banner
  if (d.banner) {
    rr(c, 290, 264, 700, 42, 14, d.bannerKind === 'trim' ? '#059669' : '#be123c', '#ffffff', 3);
    txt(c, d.banner, 640, 292, 21, '#ffffff', 'center');
  }
  // log right
  rr(c, 956, 248, 300, 202, 14, 'rgba(23,50,74,0.88)', null);
  txt(c, 'FLIGHT LOG', 974, 274, 15, GOLD);
  { let ly = 298; for (const s of d.log.slice(-5)) { ly = wrap(c, s, 974, ly, 268, 12.5, '#ffffff', 15) + 19; if (ly > 428) break; } }
  // hand
  const n = d.hand.length, cw = 168, chh = 228, gap = Math.min(176, 1080 / Math.max(1, n));
  const x0 = 640 - (gap * (n - 1) + cw) / 2;
  d.hand.forEach((uid, i) => {
    const card = cardByUid(uid);
    drawCard(c, uid, x0 + i * gap, 470, cw, chh, {
      selected: st.selected === i, affordable: card.cost <= d.energy,
      key: i + 1, action: 'card:' + i,
    });
  });
  button(c, 1096, 470, 160, 64, 'END TURN (E)', 'endturn', CORAL, '#ffffff', 18);
  button(c, 1096, 548, 160, 48, 'PAUSE (P)', 'pause', TEAL, '#ffffff', 15);
  if (st.message) { rr(c, 390, 452, 500, 34, 10, INK, GOLD, 2); txt(c, st.message, 640, 475, 16, '#ffffff', 'center'); }
  if (d.shake > 0) c.restore();
  if (st.paused) overlay(c, 'PAUSED', 'P or click Resume · M mute · Menu quits to title', [['RESUME', 'pause'], ['TITLE', 'menu']]);
}

function overlay(c, title, sub, buttons) {
  c.globalAlpha = 0.72; c.fillStyle = INK; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  rr(c, 390, 220, 500, 280, 22, CREAM, INK, 3);
  txt(c, title, 640, 300, 46, INK, 'center');
  wrap(c, sub, 640, 340, 430, 16, '#475569', 20, 'center');
  buttons.forEach(([label, action], i) => button(c, 490, 386 + i * 56, 300, 46, label, action, i ? TEAL : CORAL));
}

export function drawShop(c, st) {
  hits = [];
  const run = st.run;
  drawSky(c, st.t); hud(c, st);
  txt(c, 'ROUTE CLEARED — DRAFT & SKY SHOP', 640, 112, 36, INK, 'center');
  txt(c, 'Pick 1 of 3 cards free, spend gold, then fly route ' + Math.min(24, run.route + 2) + ' of 24', 640, 142, 17, TEAL, 'center');
  st.draft.forEach((uid, i) => {
    drawCard(c, uid, 120 + i * 210, 166, 188, 256, { action: 'draft:' + i, selected: st.draftPicked === i });
    txt(c, st.draftPicked === i ? 'TAKEN' : 'FREE — click to take', 214 + i * 210, 448, 15, st.draftPicked === i ? '#059669' : INK, 'center');
  });
  // shop panel
  rr(c, 790, 166, 420, 300, 18, 'rgba(255,255,255,0.95)', INK, 3);
  txt(c, 'SKY SHOP — gold ' + run.gold, 1000, 200, 22, INK, 'center');
  const s = st.shop;
  if (s.relic) {
    txt(c, 'Relic: ' + s.relic.name, 820, 240, 18, '#7c3aed');
    wrap(c, s.relic.text, 820, 264, 250, 14, '#475569');
    button(c, 1080, 222, 104, 44, s.relic.price + ' gold', 'buyrelic', GOLD, INK, 15);
  }
  txt(c, 'Heal 25 HP', 820, 322, 18, '#059669');
  button(c, 1080, 296, 104, 44, s.heal.price + ' gold', 'buyheal', GOLD, INK, 15);
  txt(c, 'Remove a card (deck ' + run.deck.length + ')', 820, 378, 18, INK);
  button(c, 1080, 352, 104, 44, s.remove.price + ' gold', 'buyremove', GOLD, INK, 15);
  txt(c, 'Deck ' + run.deck.length + ' cards · HP ' + run.hp + '/' + run.maxHp + ' · relics ' + run.relics.length + '/18', 1000, 432, 15, TEAL, 'center');
  if (st.message) txt(c, st.message, 640, 486, 17, '#be123c', 'center');
  button(c, 470, 516, 340, 62, 'FLY NEXT ROUTE', 'nextroute', CORAL, '#ffffff', 22);
  ROUTES.forEach((r, i) => {
    const x = 92 + i * 47, y = 640 + Math.sin(i * 0.9) * 14;
    circle(c, x, y, r.boss ? 15 : 11, i < run.route ? '#059669' : i === run.route ? GOLD : '#ffffff', INK);
    txt(c, i < run.route ? '✓' : r.boss ? 'B' : i + 1, x, y + 5, 12, i === run.route ? INK : '#ffffff', 'center');
  });
}

export function drawResult(c, st) {
  hits = [];
  const run = st.run, d = st.duel, win = d.over === 'win';
  drawSky(c, st.t); hud(c, st);
  drawFerry(c, 300, 360, 1.2, win ? CORAL : '#64748b', win ? GOLD : '#94a3b8');
  txt(c, win ? 'VICTORY!' : 'DEFEAT', 760, 150, 72, win ? '#059669' : '#be123c', 'center');
  txt(c, win ? d.route.name + ' cleared — ' + d.enemy.name + ' yields the sky lane'
    : d.enemy.name + ' keeps ' + d.route.name + '. Your ferry drifts home.', 760, 192, 19, INK, 'center');
  if (win) for (let i = 0; i < 3; i++) txt(c, i < d.stars ? '★' : '☆', 700 + i * 60, 252, 52, GOLD, 'center');
  rr(c, 520, 276, 480, 210, 18, 'rgba(255,255,255,0.95)', INK, 3);
  const rows = [
    ['Route', (d.routeIndex + 1) + ' / 24 · ' + d.route.name],
    ['Turns', d.turn], ['Perfect trims', d.trimsThisDuel], ['Overpacks', d.overpacksThisDuel],
    ['Gold', run.gold + (win ? ' (+' + d.goldWon + ')' : '')],
    ['HP', Math.max(0, run.hp) + ' / ' + run.maxHp], ['Score', run.score],
  ];
  rows.forEach(([k, v], i) => { txt(c, k, 552, 312 + i * 26, 16, '#475569'); txt(c, v, 968, 312 + i * 26, 16, INK, 'right'); });
  // season record: win and loss screens side by side in miniature
  rr(c, 60, 520, 300, 120, 14, '#ecfdf5', '#059669', 3);
  txt(c, 'WIN SCREEN', 210, 556, 20, '#059669', 'center');
  txt(c, 'Routes won: ' + run.wins + ' · stars ' + run.stars, 210, 588, 15, INK, 'center');
  rr(c, 920, 520, 300, 120, 14, '#fff1f2', '#be123c', 3);
  txt(c, 'LOSS SCREEN', 1070, 556, 20, '#be123c', 'center');
  txt(c, 'Routes lost: ' + run.losses + ' · retry keeps deck', 1070, 588, 15, INK, 'center');
  if (win) button(c, 400, 516, 240, 58, 'DRAFT & SHOP', 'toshop', CORAL, '#ffffff', 19);
  else button(c, 400, 516, 240, 58, 'RETRY ROUTE', 'retry', CORAL, '#ffffff', 19);
  button(c, 660, 516, 220, 58, 'TITLE', 'menu', TEAL, '#ffffff', 19);
}

export function draw(c, st) {
  if (st.screen === 'title') drawTitle(c, st);
  else if (st.screen === 'fight') drawFight(c, st);
  else if (st.screen === 'shop') drawShop(c, st);
  else drawResult(c, st);
}
