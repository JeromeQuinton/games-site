// Storm Mail: a road you have delivered, in a storm. Courier ranks and improved gear work here and nowhere else, so every other ride is exactly as it was.
// Rules, words and what is saved. game.js shows it. The same rules run under test/storm.test.js.
(function (root) {
// A gust blows out one light every so many seconds. rush and spice shape the road, as nights do. Each strength opens when the one before it is won.
// EASE is the one dial for how hard storms are: 1 is as tuned, 1.2 gives a fifth more time between gusts, .85 less. It changes nothing saved.
const EASE = 1;
const ROADS = { fork: [
  { name: 'Squall', every: 12.5, rush: .6, light: 1, hush: 0, spice: { gap: 22, room: 8.5, mix: ['duck', 2, 0, 1], wide: 4.5 } },
  { name: 'Gale', every: 9.8, rush: 1.2, light: 2, hush: 0, spice: { gap: 15, room: 7.4, mix: ['duck', 2, 'wide', 1], wide: 5.2 } },
  { name: 'Tempest', every: 7.4, rush: 1.7, light: 3, hush: .3, spice: { gap: 12, room: 6.6, mix: ['duck', 2, 'wide', 1, 'moth'], wide: 6 } }] };
for (const id in ROADS) for (const w of ROADS[id]) w.every *= EASE;
// need: badges. lights: carried at the start. cap: room for more than the gear holds. draft: falls the wind catches between lamps.
const RANKS = [
  { name: 'Errand runner', need: 0, get: 'Sets out with 3 lights', lights: 3, cap: 0, draft: 0 },
  { name: 'Lamplighter', need: 8, get: 'Sets out with 4 lights', lights: 4, cap: 0, draft: 0, coat: ['#1f6f78', '#2f9aa0'] },
  { name: 'Post rider', need: 20, get: 'The wind catches one fall between lamps', lights: 4, cap: 0, draft: 1, coat: ['#2e7d4f', '#4bab6c'] },
  { name: 'Storm runner', need: 35, get: 'Sets out with 5 lights, with room for one more', lights: 5, cap: 1, draft: 1, coat: ['#8a3a7a', '#b8559f'] }];
// Two steps for each piece. The second also needs WINS storms won wearing it.
// lull: how much longer between gusts.
// ROW: smooth landings, with no knock or fall between them, that light a light.
const WINS = 3, ROW = 3, UP = {
  scarf: [{ cost: 200, text: 'Sets out with a bubble that stops one knock', ward: 1 }, { cost: 300, text: 'A new bubble at every lamp post', ward: 1, lamp: 1 }],
  silk: [{ cost: 200, text: 'Gusts come less often, and wait while you glide', calm: 1, lull: 1.35 }, { cost: 300, text: 'A long glide counts as an extra smooth landing', calm: 1, lull: 1.35, glide: 1 }],
  boots: [{ cost: 200, text: 'Two smooth landings light one, not three', row: 2 }, { cost: 300, text: 'Every light you win that way brings a bubble', row: 2, land: 1 }] };
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), whole = v => typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0;
// Saved as one field: won (road: one bit a strength), wins (gear: storms won in it), up (gear: steps bought), rank (the last one shown).
const fresh = () => ({ storm: { won: {}, wins: {}, up: {}, rank: 0 } });
function mend(s) {
  // Names of roads and gear this version does not know are kept, for a later one.
  const q = obj(s.storm) ? s.storm : {}, keep = (o, top) => Object.fromEntries(Object.entries(obj(o) ? o : {}).map(([k, v]) => [k, Math.min(top, whole(v))]).filter(([k, v]) => v && /^[a-z][\w-]{0,24}$/.test(k)));
  s.storm = Object.assign({}, q, { won: keep(q.won, 7), wins: keep(q.wins, 1e6), up: keep(q.up, 2), rank: Math.min(RANKS.length - 1, whole(q.rank)) }); return s;
}
// Two phones' progress joined: the better half of each (friends.js calls this).
function join(a, b) { const q = mend({ storm: JSON.parse(JSON.stringify(obj(b.storm) ? b.storm : {})) }).storm; mend(a); for (const id in q.won) a.storm.won[id] = wonOn(a, id) | q.won[id]; for (const k of ['wins', 'up']) for (const id in q[k]) a.storm[k][id] = Math.max(a.storm[k][id] || 0, q[k][id]); a.storm.rank = Math.max(a.storm.rank, q.rank); return a; }
const has = id => !!ROADS[id], bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1), wonOn = (s, id) => s.storm.won[id] || 0, beaten = s => Object.values(s.storm.won).reduce((a, n) => a + bits(n), 0);
const open = (s, id, k) => has(id) && !!s.best[id] && (!k || !!(wonOn(s, id) >> k - 1 & 1));
// q: delivered, marks, moons, prizes. Repeats never add a badge.
const badges = (q, s) => q.delivered + q.marks + q.moons + q.prizes + beaten(s), rankOf = n => RANKS.reduce((a, r, i) => n >= r.need ? i : a, 0);
const step = (s, k) => s.storm.up[k] || 0, wins = (s, k) => s.storm.wins[k] || 0, next = (s, k) => (UP[k] || [])[step(s, k)] || null;
// Why the next step cannot be bought yet: '' when it can, null when there is none left.
function bar(s, k) { const n = next(s, k); return !n ? null : !s.own.includes(k) ? 'Buy it first' : step(s, k) && wins(s, k) < WINS ? `${WINS - wins(s, k)} more storm${WINS - wins(s, k) > 1 ? 's' : ''} won in it` : s.sparks < n.cost ? `${n.cost - s.sparks} more sparks` : ''; }
function buy(s, k) { if (bar(s, k) !== '') return false; s.sparks -= next(s, k).cost; s.storm.up[k] = step(s, k) + 1; return true; }
// ---- the ride. rank: 0 to 3, gear and how many steps it has.
function begin(S, road, k, rank, gear, steps) {
  const r = RANKS[rank], u = steps && UP[gear] ? UP[gear][steps - 1] : {}, w = ROADS[road][k]; S.G = Object.assign({}, S.G, { cap: S.G.cap + r.cap }); S.lights = Math.min(S.G.cap, r.lights); S.ward = u.ward || 0; S.draft = r.draft;
  return { k, rank, gear, u, r, every: w.every * (u.lull || 1), next: w.every * (u.lull || 1), row: 0, long: 0, told: 0, gusts: 0, slips: 0, relit: 0, over: '' };
}
// Call once a step after the rules, before the step's events are cleared. Returns what happened, for game.js to show. When q.over is set the storm has won.
function watch(q, S) {
  const out = []; if (q.over) return out; const lit = () => { if (S.lights < S.G.cap) { S.lights++; q.relit++; out.push(['relit']); } }, u = q.u;
  if (S.on < 0) q.long = Math.max(q.long, S.airT);
  for (const [k, a, b] of S.ev) {
    if (k === 'hit' || k === 'fall') { q.row = 0; q.slips++; if (!b) { q.over = k; return out; } }
    else if (k === 'beacon') { if (u.lamp) S.ward = Math.max(S.ward, 1); S.draft = Math.max(S.draft, q.r.draft); }
    else if (k === 'clean') { q.row += u.glide && q.long > 1.1 ? 2 : 1; if (q.row >= (u.row || ROW)) { q.row = 0; lit(); if (u.land) S.ward = Math.max(S.ward, 1); } }
  }
  if (S.on >= 0) q.long = 0;
  if (S.mode === 'run') { const left = q.next - S.t; if (left <= 1.4 && !q.told) { q.told = 1; out.push(['near']); } if (left <= 0 && !(u.calm && S.on < 0 && S.down && S.vy > 0)) { q.next = S.t + q.every; q.told = 0; q.at = S.t; q.gusts++; if (!S.lights) { q.over = 'gust'; return out; } S.lights--; out.push(['gust']); } }
  return out;
}
// A bubble takes the knock (core.js asks).
const bubble = S => { S.ward--; S.inv = 1; S.ev.push(['popped']); };
const WHY = { hit: 'A knock, with no light left', fall: 'A fall, with no light left', gust: 'A gust, with no light left' };
// After a win. Returns whether this strength had never been won here.
function win(s, road, k, gear) { const was = wonOn(s, road) >> k & 1; s.storm.won[road] = wonOn(s, road) | 1 << k; s.storm.wins[gear] = wins(s, gear) + 1; return !was; }
// The rank as it is worn: drawn over the courier in the courier's own small units. Looks only, on every ride.
const extra = r => g => {
  const L = '#ffd84f'; g.strokeStyle = L; g.lineWidth = .07; g.beginPath(); g.moveTo(-.5, -.47); g.lineTo(.35, -.56); g.stroke();
  for (let i = 0; i < r - 1; i++) { g.beginPath(); g.arc(-.66 + i * .13, -1.18, .05, 0, 7); g.fillStyle = L; g.fill(); }
}, look = r => r ? { coat: RANKS[r].coat, extra: extra(r) } : {};
root.Storm = { ROADS, RANKS, UP, WINS, ROW, WHY, PAY: 60, fresh, mend, join, has, bits, wonOn, beaten, open, badges, rankOf, step, wins, next, bar, buy, begin, watch, bubble, win, look };
})(typeof window === 'undefined' ? globalThis : window);
