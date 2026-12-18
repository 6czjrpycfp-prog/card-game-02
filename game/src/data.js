// KITEFERRY content tables: every number in the title is built here.
// 16 card kinds x 3 grades = 48 designs; each design flies in 6 suits,
// so the pool is 48 x 6 = 288 distinct cards. 6 guilds x 6 ranks = 36
// couriers, 24 routes, 18 relics, 6 modes, 10 headwind levels.

export const SUITS = [
  { id: 'sun',    name: 'Sun',    glyph: 'SUN', color: '#f59e0b', dark: '#92400e', bonus: '+2 damage' },
  { id: 'kite',   name: 'Kite',   glyph: 'KITE', color: '#e11d63', dark: '#831843', bonus: 'draw 1 on trim' },
  { id: 'bell',   name: 'Bell',   glyph: 'BELL', color: '#7c3aed', dark: '#4c1d95', bonus: '+1 energy next turn' },
  { id: 'parcel', name: 'Parcel', glyph: 'BOX', color: '#0e7490', dark: '#164e63', bonus: '+3 block' },
  { id: 'feather',name: 'Feather',glyph: 'FEATHER', color: '#059669', dark: '#064e3b', bonus: 'weight -1 (min 0)' },
  { id: 'anchor', name: 'Anchor', glyph: 'ANCHOR', color: '#2563eb', dark: '#1e3a8a', bonus: 'heal 2' },
];

// kind: strike | block | heal | draw | energy | ballast | spill | gust | brace | mend
// ballast scales with weight already in the hold; spill scales with the
// overpack excess; gust weakens the enemy intent; brace grows capacity.
export const KINDS = [
  { id: 'ram',     name: 'Sky Ram',      kind: 'strike', verb: 'Deal',        unit: 'damage' },
  { id: 'sail',    name: 'Sailcloth',    kind: 'block',  verb: 'Gain',        unit: 'block' },
  { id: 'soup',    name: 'Thermos Soup', kind: 'heal',   verb: 'Heal',        unit: 'HP' },
  { id: 'map',     name: 'Tailwind Map', kind: 'draw',   verb: 'Draw',        unit: 'cards' },
  { id: 'kettle',  name: 'Steam Kettle', kind: 'energy', verb: 'Gain',        unit: 'energy' },
  { id: 'ballast', name: 'Ballast Song', kind: 'ballast',verb: 'Deal 2 per hold weight, up to', unit: '' },
  { id: 'spill',   name: 'Spillway',     kind: 'spill',  verb: 'Overpack deals +', unit: 'per excess' },
  { id: 'gust',    name: 'Cross Gust',   kind: 'gust',   verb: 'Enemy intent -', unit: '' },
  { id: 'brace',   name: 'Hold Brace',   kind: 'brace',  verb: 'Capacity +',  unit: 'this duel' },
  { id: 'mend',    name: 'Patch Kit',    kind: 'mend',   verb: 'Heal and block', unit: '' },
  { id: 'harpoon', name: 'Parcel Harpoon',kind: 'strike',verb: 'Deal',        unit: 'damage, pierces block' },
  { id: 'awning',  name: 'Striped Awning',kind: 'block', verb: 'Gain',        unit: 'block, keep half' },
  { id: 'flare',   name: 'Signal Flare', kind: 'strike', verb: 'Deal',        unit: 'damage, draw 1' },
  { id: 'ledger',  name: 'Cargo Ledger', kind: 'draw',   verb: 'Draw',        unit: 'cards, +1 gold each' },
  { id: 'winch',   name: 'Winch Crew',   kind: 'energy', verb: 'Gain',        unit: 'energy, draw 1' },
  { id: 'anvil',   name: 'Festival Anvil',kind: 'strike',verb: 'Deal',        unit: 'damage, heavy!' },
];

const GRADES = [
  { tag: '',        cost: 1, power: 6,  weight: 2 },
  { tag: ' II',     cost: 2, power: 11, weight: 3 },
  { tag: ' III',    cost: 3, power: 18, weight: 5 },
];
// Per-kind tuning so costs/weights/power read differently on the card face.
const TUNE = {
  ram: [0, 0, 0], sail: [0, 1, -1], soup: [-2, 0, -1], map: [-4, -1, -1],
  kettle: [-5, -1, 0], ballast: [-2, 0, 1], spill: [-3, 0, 1], gust: [-2, -1, 0],
  brace: [-5, 0, 1], mend: [-1, 0, 0], harpoon: [-1, 1, 0], awning: [1, 0, 1],
  flare: [-2, 0, 0], ledger: [-4, -1, 0], winch: [-5, 0, 1], anvil: [4, 1, 2],
};

export const DESIGNS = [];
for (const k of KINDS) {
  GRADES.forEach((g, gi) => {
    const t = TUNE[k.id];
    DESIGNS.push({
      id: k.id + (gi + 1), kindId: k.id, kind: k.kind,
      name: k.name + g.tag, verb: k.verb, unit: k.unit,
      cost: Math.max(0, g.cost + (gi === 0 && (k.id === 'map' || k.id === 'kettle') ? -1 : 0)),
      power: Math.max(1, g.power + t[0] + gi * (k.kind === 'draw' || k.kind === 'energy' ? -4 : 0)),
      weight: Math.max(0, Math.min(7, g.weight + t[2])),
      grade: gi + 1,
    });
  });
}
for (const d of DESIGNS) {
  if (d.kind === 'draw') d.power = Math.min(4, 1 + d.grade);
  if (d.kind === 'energy') d.power = Math.min(3, d.grade);
  if (d.kind === 'brace') d.power = d.grade;
  if (d.kind === 'gust') d.power = 2 + d.grade * 2;
  if (d.kind === 'spill') d.power = 2 + d.grade * 2;
  if (d.kind === 'ballast') d.power = 6 + d.grade * 6;
}

export const CARDS = [];
for (const d of DESIGNS) for (const s of SUITS) {
  CARDS.push({
    ...d, suit: s.id, suitName: s.name, color: s.color, dark: s.dark,
    uid: d.id + '-' + s.id,
    weight: s.id === 'feather' ? Math.max(0, d.weight - 1) : d.weight,
    text: cardText(d, s),
  });
}
export function cardText(d, s) {
  let main;
  if (d.kind === 'ballast') main = 'Deal 2 per hold weight (max ' + d.power + ')';
  else if (d.kind === 'spill') main = 'This turn overpack +' + d.power + ' per excess';
  else if (d.kind === 'gust') main = 'Enemy intent -' + d.power;
  else if (d.kind === 'brace') main = 'Hold capacity +' + d.power + ' this duel';
  else if (d.kind === 'mend') main = 'Heal ' + Math.ceil(d.power / 2) + ', gain ' + Math.ceil(d.power / 2) + ' block';
  else main = d.verb + ' ' + d.power + ' ' + d.unit;
  return main + '. ' + s.name + ': ' + s.bonus + '.';
}
export const cardByUid = (uid) => CARDS.find((c) => c.uid === uid);

export const GUILDS = [
  { id: 'gull',   name: 'Gull Post',    color: '#0284c7', style: 'gusts shove your hold' },
  { id: 'brass',  name: 'Brass Union',  color: '#b45309', style: 'heavy attacks, thick guard' },
  { id: 'velvet', name: 'Velvet Route', color: '#be185d', style: 'snatches your energy' },
  { id: 'tide',   name: 'Tide Runners', color: '#0f766e', style: 'breaks your trim capacity' },
  { id: 'ember',  name: 'Ember Freight',color: '#dc2626', style: 'charges then slams' },
  { id: 'north',  name: 'North Ledger', color: '#4338ca', style: 'all tricks, boss crews' },
];
const RANK_NAMES = ['Runner', 'Mate', 'Pilot', 'Captain', 'Commodore', 'Sky Marshal'];
const FIRST = ['Pip', 'Mara', 'Tobin', 'Suki', 'Orlo', 'Veda', 'Cas', 'Nia', 'Rook', 'Ila', 'Bram', 'Zoe',
  'Fen', 'Ada', 'Kip', 'Rhea', 'Sol', 'Mina', 'Dax', 'Uma', 'Leo', 'Tess', 'Ivo', 'Gia',
  'Hal', 'Noa', 'Ren', 'Liv', 'Ash', 'Cleo', 'Ezra', 'Moss', 'Iris', 'Juno', 'Koda', 'Wren'];
export const COURIERS = [];
GUILDS.forEach((g, gi) => {
  RANK_NAMES.forEach((rank, ri) => {
    const i = gi * 6 + ri;
    COURIERS.push({
      id: 'courier' + i, name: FIRST[i] + ' the ' + rank, guild: g.name,
      color: g.color, style: g.style, rank: ri + 1,
      hp: 34 + ri * 14 + gi * 6, attack: 5 + ri * 2 + Math.floor(gi / 2),
      boss: ri >= 4,
    });
  });
});

export const ROUTES = [];
const ROUTE_NAMES = ['Dawn Depot', 'Gull Steps', 'Paper Bridge', 'Bell Tower', 'Kite Market', 'Cloud Toll',
  'Parcel Falls', 'Sun Balcony', 'Ribbon Crossing', 'Thermos Yard', 'Anchor School', 'Velvet Dock',
  'Tide Ladders', 'Ember Chimneys', 'Ledger Vault', 'Feather Fields', 'Winch Canyon', 'Signal Ridge',
  'Anvil Fair', 'North Gate', 'Storm Postern', 'Marshal Roof', 'Sky Customs', 'The Last Ferry'];
for (let i = 0; i < 24; i++) {
  ROUTES.push({
    index: i, name: ROUTE_NAMES[i], act: Math.floor(i / 8) + 1,
    courier: Math.min(35, Math.floor(i * 1.45)),
    boss: i % 4 === 3, shop: i % 4 === 1, rest: i % 4 === 2,
    rewardGold: 18 + i * 3,
  });
}

export const RELICS = [
  ['brass-scale', 'Brass Scale', 'PERFECT TRIM deals +6 more'],
  ['spare-sail', 'Spare Sail', 'Start each duel with 10 block'],
  ['wide-hold', 'Wide Hold', 'Hold capacity +2'],
  ['pocket-kite', 'Pocket Kite', 'Draw 1 extra card each turn'],
  ['steam-heart', 'Steam Heart', '+1 energy every turn'],
  ['golden-stamp', 'Golden Stamp', '+50% gold from routes'],
  ['feather-ledger', 'Feather Ledger', 'First card each turn weighs 0'],
  ['bell-rope', 'Bell Rope', 'Trim also heals 6'],
  ['iron-awning', 'Iron Awning', 'Block no longer resets fully: keep 4'],
  ['spill-bucket', 'Spill Bucket', 'Overpack strain halved'],
  ['courier-badge', 'Courier Badge', 'Start each duel: enemy intent -4'],
  ['thermos', 'Everfull Thermos', 'Heal 8 after every route'],
  ['sun-lens', 'Sun Lens', 'Sun cards deal +4 more'],
  ['anchor-charm', 'Anchor Charm', 'Anchor cards heal +4 more'],
  ['parcel-seal', 'Parcel Seal', 'Parcel cards block +5 more'],
  ['gust-vane', 'Gust Vane', 'Enemy gusts add 1 less weight'],
  ['trim-medal', 'Trim Medal', 'Every 3rd trim: +1 max HP, heal 10'],
  ['last-ferry-ticket', 'Last Ferry Ticket', 'Survive a fatal hit once at 1 HP'],
].map(([id, name, text]) => ({ id, name, text }));

export const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', text: '24 routes, draft + shop, 3 acts' },
  { id: 'endless', name: 'ENDLESS FERRY', text: 'routes loop harder, score chase' },
  { id: 'daily', name: 'DAILY ROUTE', text: 'today\u2019s seeded 8-route run' },
  { id: 'draft', name: 'DRAFT DUEL', text: 'draft 10 cards, face a Marshal' },
  { id: 'blitz', name: 'BLITZ POST', text: '25s turns, double gold' },
  { id: 'zen', name: 'ZEN FERRY', text: 'heal fully, learn the trim' },
];

export const STARTER_DECK = [
  'ram1-sun', 'ram1-kite', 'ram2-parcel', 'sail1-parcel', 'sail1-feather',
  'map1-kite', 'kettle1-bell', 'ballast1-anchor', 'gust1-feather', 'mend1-anchor',
];

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(arr, rnd) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
