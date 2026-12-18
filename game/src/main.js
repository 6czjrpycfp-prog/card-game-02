// KITEFERRY main: input, screens, WebAudio synth, persistence, blitz timer.

import { newRun, startDuel, playCard, endTurn, rewardDraft, shopStock,
  buyCard, buyRelic, removeCard, healAtShop, advanceRoute } from './engine.js';
import { draw, hits, W, H } from './render.js';
import { shotState } from './shots.js';
import { cardByUid } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const store = {
  get(k, d) { try { const v = localStorage.getItem('kiteferry-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kiteferry-' + k, JSON.stringify(v)); } catch { /* offline/private */ } },
};

let st;
if (params.get('shot')) {
  st = shotState(params.get('shot'));
} else {
  const run = newRun('campaign', Date.now() % 100000, 0);
  st = { screen: 'title', run, duel: startDuel(run, 0), selected: -1,
    muted: store.get('muted', false), paused: false, best: store.get('best', 0), t: 0, message: '' };
}

let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.08) {
  if (st.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* no audio */ }
}
const sfx = {
  card: () => { beep(660, 0.08, 'triangle'); beep(880, 0.1, 'triangle'); },
  trim: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.1), i * 70)),
  overpack: () => { beep(140, 0.3, 'sawtooth', 0.12); beep(90, 0.35, 'square', 0.08); },
  hurt: () => beep(220, 0.15, 'square', 0.07),
  win: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle', 0.1), i * 110)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.25, 'sine', 0.09), i * 140)),
  coin: () => beep(1320, 0.09, 'square', 0.05),
};

function startMode(mode) {
  const seed = mode === 'daily'
    ? Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))
    : (Date.now() % 1000000) + 7;
  st.run = newRun(mode, seed, store.get('headwind', 0));
  if (mode === 'draft') {
    st.draft = rewardDraft(st.run, 3); st.draftPicked = -1;
    st.shop = shopStock(st.run); st.screen = 'shop';
    st.message = 'Draft duel: take cards, then fly to the Marshal.';
    return;
  }
  st.duel = startDuel(st.run, 0);
  st.screen = 'fight'; st.selected = -1; st.message = '';
  st.turnDeadline = Date.now() + 25000;
}
function afterDuel() {
  st.screen = 'result';
  if (st.duel.over === 'win') sfx.win(); else sfx.lose();
  if (st.run.score > st.best) { st.best = st.run.score; store.set('best', st.best); }
  store.set('lastRun', { mode: st.run.mode, route: st.run.route, score: st.run.score, wins: st.run.wins });
}
function act(action) {
  const [verb, arg] = action.split(':');
  if (verb === 'mute') { st.muted = !st.muted; store.set('muted', st.muted); return; }
  if (verb === 'menu') { st.screen = 'title'; st.paused = false; return; }
  if (verb === 'pause') { st.paused = !st.paused; return; }
  if (st.paused) return;
  if (verb === 'mode') { startMode(arg); sfx.card(); return; }
  if (verb === 'card') {
    const i = Number(arg);
    if (st.selected !== i) { st.selected = i; beep(520, 0.05, 'triangle', 0.04); return; }
    play(i); return;
  }
  if (verb === 'endturn') {
    const hpBefore = st.duel.player.hp;
    endTurn(st.duel); st.selected = -1; st.turnDeadline = Date.now() + 25000;
    if (st.duel.player.hp < hpBefore) sfx.hurt();
    if (st.duel.bannerKind === 'trim') sfx.trim();
    if (st.duel.bannerKind === 'overpack') sfx.overpack();
    if (st.duel.over) afterDuel();
    return;
  }
  if (verb === 'draft') {
    if (st.draftPicked >= 0) { st.message = 'Already drafted — fly the next route.'; return; }
    st.draftPicked = Number(arg);
    st.run.deck.push(st.draft[st.draftPicked]);
    st.message = 'Took ' + cardByUid(st.draft[st.draftPicked]).name + ' into your deck.';
    sfx.coin(); return;
  }
  if (verb === 'buyrelic' && st.shop.relic) {
    st.message = buyRelic(st.run, st.shop.relic.id, st.shop.relic.price)
      ? 'Relic aboard: ' + st.shop.relic.name : 'Not enough gold.';
    if (st.message.startsWith('Relic')) { sfx.coin(); st.shop.relic = null; }
    return;
  }
  if (verb === 'buyheal') {
    st.message = healAtShop(st.run, st.shop.heal.price, st.shop.heal.amount) ? 'Healed 25 HP.' : 'Not enough gold.';
    sfx.coin(); return;
  }
  if (verb === 'buyremove') {
    const weakest = st.run.deck.slice().sort((a, b) => cardByUid(a).power - cardByUid(b).power)[0];
    st.message = removeCard(st.run, weakest, st.shop.remove.price)
      ? 'Removed ' + cardByUid(weakest).name + ' from the deck.' : 'Cannot remove (gold or deck size).';
    return;
  }
  if (verb === 'toshop') {
    st.draft = rewardDraft(st.run, 3); st.draftPicked = -1;
    st.shop = shopStock(st.run); st.screen = 'shop'; st.message = '';
    return;
  }
  if (verb === 'nextroute') {
    if (st.run.mode === 'draft' && st.run.draftLeft > 0) {
      st.run.draftLeft--;
      if (st.run.draftLeft > 0) {
        st.draft = rewardDraft(st.run, 3); st.draftPicked = -1;
        st.message = 'Draft picks left: ' + st.run.draftLeft;
        return;
      }
      st.run.route = 23;
    } else if (advanceRoute(st.run) === 'run-complete') {
      st.message = 'Run complete! Score ' + st.run.score;
      st.screen = 'title'; return;
    }
    st.duel = startDuel(st.run, st.run.route);
    st.screen = 'fight'; st.selected = -1; st.message = '';
    st.turnDeadline = Date.now() + 25000;
    return;
  }
  if (verb === 'retry') {
    st.run.hp = Math.max(30, Math.floor(st.run.maxHp / 2));
    st.duel = startDuel(st.run, st.run.route);
    st.screen = 'fight'; st.selected = -1;
    return;
  }
}
function play(i) {
  const before = st.duel.bannerKind;
  const res = playCard(st.duel, i);
  if (!res.ok) { st.message = res.why === 'not enough energy' ? 'Not enough energy for that card.' : res.why; sfx.hurt(); return; }
  st.selected = -1; st.message = '';
  if (st.duel.bannerKind === 'trim' && before !== 'trim') sfx.trim();
  else if (st.duel.bannerKind === 'overpack') sfx.overpack();
  else sfx.card();
  if (st.duel.over) afterDuel();
}

canvas.addEventListener('click', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { act(h.action); return; }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') act('mute');
  else if (k === 'p' || k === 'escape') act(st.screen === 'fight' ? 'pause' : 'menu');
  else if (st.screen === 'fight' && !st.paused) {
    if (k >= '1' && k <= '9') { const i = Number(k) - 1; if (i < st.duel.hand.length) play(i); }
    else if (k === 'e' || k === 'enter' || k === ' ') { ev.preventDefault(); act('endturn'); }
    else if (k === 'arrowright') st.selected = Math.min(st.duel.hand.length - 1, st.selected + 1);
    else if (k === 'arrowleft') st.selected = Math.max(0, st.selected - 1);
  } else if (st.screen === 'title' && k >= '1' && k <= '6') {
    act('mode:' + ['campaign', 'endless', 'daily', 'draft', 'blitz', 'zen'][Number(k) - 1]);
  }
});

let last = performance.now();
function frame(now) {
  st.t += Math.min(0.05, (now - last) / 1000); last = now;
  if (st.duel && st.duel.shake > 0) st.duel.shake = Math.max(0, st.duel.shake - 0.4);
  if (st.screen === 'fight' && st.run.mode === 'blitz' && !st.paused && !params.get('shot')
      && st.turnDeadline && now > 0 && Date.now() > st.turnDeadline) {
    st.message = 'Blitz timer! Turn auto-ended.';
    act('endturn');
  }
  draw(ctx, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
