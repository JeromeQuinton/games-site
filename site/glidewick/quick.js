// Rush runs: the same roads for someone who finds the ordinary ones easy. The same ground, lights, flames and letters, with a faster pace, more to dodge in the empty stretches, a closer view and fewer words.
// It also watches the very first ride. A clean start brings the Hush back halfway, and one slip after that sends it away again. No rule of movement changes here.
(function (root) {
if (!root.Rush && typeof require === 'function') require('./rush.js'); if (!root.GiantChase && typeof require === 'function') { require('./giant-chase.js'); for (const f of ['isinglass', 'hand', 'hollow']) require(`./giant-${f}.js`); }
const { Core, Courses, Rush } = root, { surf } = Core;
// more: added pace. v: how fast this road's thief flies, set by test/tuning-rushlay.js. dark: ridden by night. free: no thorns, because something passes in front there. keep: left open for a giant's chase, so nothing new at all. push: how much faster the Hush is than someone running without any flow, on the first ride only.
const HOW = {
  light: { more: 1.7, v: 12.4, push: .3, go: 'Rush. Rockets ahead' },
  dew: { more: 1.6, v: 9.9, go: 'Rush. Something is after those lights' },
  fork: { more: 1.6, v: 11.3, free: [369, 411], go: 'Three gold rings ahead. Bring lights' },
  moth: { more: 1.4, v: 10, dark: true, go: 'After dark. Trust the lamps' },
  bough: { more: 1.2, v: 11.1, free: [471, 513], go: 'Hold in the wind to climb' },
  fall: { more: .9, v: 11.8, keep: [340, 592], go: 'The Hush is right behind you' },
  line: { more: .9, v: 12.39, go: 'Hold the lines. Let go late' }, wind: { more: .8, v: 10.5, free: [604, 652], go: 'Fast air ahead. Hold to ride it' }, glass: { more: .9, v: 11.4, free: [252, 300], go: 'The glass will not wait' },
  star: { more: .7, v: 11.2, go: 'Swing hard, let go high', learn: 'Hold to swing on a star post' }, serpent: { more: .7, v: 9.3, go: 'She is awake. Run along her back' }, tower: { more: 1.1, v: 10.9, keep: [284, 598], go: 'The Hush is close behind' },
  belt: { more: .9, v: 11.2, free: [440, 488], go: 'The yard is running fast tonight' }, boom: { more: .7, v: 15.1, free: [384, 432], go: 'Cannons and rockets. Pick your moment' }, plate: { more: .8, v: 13.1, go: 'The clock is running fast' },
  lode: { more: 1.2, v: 11.2, keep: [601, 856], go: 'Hold to stick. Let go to fly' }, storm: { more: .5, v: 11.44, go: 'Lightning first, rockets second' }, thrum: { more: .5, v: 10.9, go: 'Old Thrum is throwing things' },
  shore: { more: .9, v: 10.8, go: 'Not so quiet today' }, chime: { more: .8, v: 12.2, free: [682, 730], go: 'Keep the beat. Keep your head down' }, drift: { more: .7, v: 11.5, go: 'Follow the fireflies, quickly' },
  pale: { more: .7, v: 11.9, free: [610, 658], go: 'Rockets in the orchard' }, deep: { more: .6, v: 11.7, go: 'The Hush is right behind you' }, hollow: { more: 1, v: 11.5, keep: [528, 756], go: 'Hollow is watching. Run' }
};
const made = {}, has = i => !!(Courses.list[i] && HOW[Courses.list[i].id]);
// Where the added thorns stand, found and proved by test/tuning-rushlay.js, tuning-rushpowers.js, tuning-rushfair.js and tuning-rushthief.js. a: still, b and c: tumbling and falling, w: wide, d: a bell to stay under.
const ADD = {
  light: '136 r82.7 r129.1 a213 r256.7 2262 b297 t301 u390 3449 e472.4',
  dew: 'u36 344 t55 c61 w80 2270 r278.7 1349.6 a373 b423 u475.6',
  fork: 'r26 131 t58 u108 4176 2304 u456',
  moth: 'a26 e54.5 1119 u158.6 t202 r273.8 2303.4 4430 b464 w521',
  bough: 'r26 t34 179 3364 2406 r411 r556.2',
  fall: 'w29 r70.6 3153 r242.1 1312 u647',
  line: 'a26 184 r89.3 r183.1 t247 2306 3437 r549 w575',
  wind: 'c26 e94.3 3120 t130 r277.7 2318 e494.1 1520 u652.3',
  glass: 'r26 1163 t325 4341 r550.9 2612 w635 c688',
  star: 'w30 174 r165.7 t172 u253.4 2348 r353.2 c435 r548.7 4555.5 w582 c640',
  serpent: 'c26 t85 r89.8 1163 3326 r416.1 w437 2660 a682 e748',
  tower: 'w26 t82 3135 e210.8 1268 r609.5 2748 r753 a851',
  belt: 'w28 u53.5 1154 u212.3 r306 2353 w393 t481 r571.5 3577 c649 b712',
  boom: 'c26 t34 391 r99.1 e432.7 2485 w553 r630.6 1633.4 r817 b836',
  plate: 'u26 1116 r237.1 4399 t514 r518.1 2700 w727 c783',
  lode: 'a26 r84.3 t97 e157 3162 e261.4 2390 1548 b896',
  storm: 'c26 1101 w107 c189 a263 t385 3527 e612 2807 w813 r1018 b1072',
  thrum: 'w26 377 t94 1505 r542.5 2724 r929.8 u949',
  shore: 'a26 r105.1 1111 t262 2316 u370.2 b524 3541 r603.6',
  chime: '3134 2317 u395 t556 e574 1651 r773',
  drift: 'w26 t136 1141 4405 u465.4 r588.8 u608.2 2636 b654 a709',
  pale: 'a26 180 r98.7 u172.9 t193 b248 u402.3 2445 4545 w701',
  deep: 'a26 r175 1180 u274.4 3314 t403 w456 2639 r735',
  hollow: 'u137 t157 3177 e296.3 2303 1486 r803'
};
const THORN = { a: [1.6, 0], b: [1.6, 1], c: [1.2, 2], w: [5, 0] };
// Fewer on the very first ride, with room to breathe between them.
const FIRST = 'w253.5 a296.5 a384.5 b454.5';
// The day course with thorns added at the end of its list, so everything already on it keeps its number. from: nothing new before this point.
function dress(L, h, from, more) {
  const text = more ? FIRST : ADD[L.id], put = typeof text === 'string' ? text.split(' ').filter(Boolean).map(q => [q[0], +q.slice(1)]) : text || [], at = x => surf(L.pieces.find(p => p.main && x >= p.x0 && x <= p.x1), x, x);
  const add = put.filter(q => q[1] > from && q[1] < L.end - 12).map(([k, x], n) => Object.assign({ x, y: at(x) - (k === 'd' ? 3.4 : 0), id: L.items.length + n }, Rush.CODE[k] ? Object.assign(Rush.CODE[k](x, at(x)), k === 't' && h.v ? { v: h.v } : null) : k === 'd' ? { t: 'bell' } : { t: 'bramble', w: THORN[k][0], h: 1.3, k: THORN[k][1] })), hit = o => add.some(q => q.t !== 'thief' && q.t !== 'power' && Math.hypot(q.x - o.x, q.y - o.y) < 2);
  // The small lights over a new thorn move up, so they still show the way over it.
  const C = Object.assign({}, L, { items: L.items.map(o => o.t === 'mote' && hit(o) ? Object.assign({}, o, { y: o.y - 2.4 }) : o).concat(add), quick: true, show: null, says: [], rush: L.rush + h.more, theme: L.theme % 100 + (h.dark ? 100 : 0) }, more);
  if (L.hush) C.hush = Object.assign({}, L.hush, { v: L.hush.v + h.more * .4 }); if (more) C.hush = { from, to: L.end - 30, v: Core.P.base + C.rush + h.push }; Courses.index(C); return more ? C : root.GiantChase.ready(Rush.ready(C));
}
function road(i) { if (!has(i)) return null; const L = Courses.list[i]; return made[L.id] || (made[L.id] = dress(L, HOW[L.id], 0)); }

// ---- the first ride
let state = 0, base = 0, calm = null;
const reset = first => { state = first ? 1 : 0; calm = null; };
// Asked once a step on a first ride. Returns the road to carry on with and what to say, or null.
function turn(S, C, nice) {
  if (!state || S.mode !== 'run') return null; const slips = S.falls + S.hits;
  if (state === 1) {
    const lamp = C.items.filter(o => o.t === 'beacon').map(o => o.x).sort((a, b) => a - b)[1]; if (S.x < lamp + 2 || S.on < 0) return null; state = 0; if (slips || !nice) return null;
    calm = C; const Q = dress(C, HOW.light, S.x + 38, { first: true }), got = new Uint8Array(Q.items.length); got.set(S.got); S.got = got; Q.hush.from = S.x - 1; S.G = Object.assign({}, S.G, { base: S.G.base + HOW.light.more }); S.hx = S.x - 14; S.mixed = 1; base = slips; state = 2; return [Q, 'You are quick. The Hush has noticed'];
  }
  if (state === 2 && slips > base) { state = 0; S.got = S.got.slice(0, calm.items.length); S.G = Object.assign({}, S.G, { base: S.G.base - HOW.light.more }); S.hx = S.x - 14; return [calm, 'The Hush has lost you. Take your time']; }
  return null;
}
// After a delivery: 2, put the next Rush first; 1, offer it beside the ordinary road, however untidy the ride was; 0, say nothing.
function offer(next, C, r) { if (!has(next)) return 0; const n = r.falls + r.hits; return C.night ? 0 : C.quick && n <= 3 ? 2 : 1; }
// An ordinary record stays an ordinary record: a quick run can earn the Express mark, never a time that has to be beaten on the slower road.
const time = (S, C) => C.quick || S.mixed ? Math.max(S.t, C.swift) : S.t, key = id => id + '-quick';
function keep(save, C, S) { if (!C.quick || C.first) return false; const id = key(C.id), old = save.best[id], n = Object.assign({}, old); n.lights = Math.max(n.lights || 0, S.lights); n.clean = !!n.clean || !S.falls && !S.hits; if (!n.time || S.t < n.time) n.time = +S.t.toFixed(2); save.best[id] = n; return !old; }
// Praise for every small thing is for people still learning. Someone on a quick run hears only what tells them something.
const HUSHED = new Set(['Smooth', 'Lovely', 'Silk', 'Phew', 'Moth hop', 'Clean through', 'Flowing', 'Flying']), quiet = (C, text) => !!C.quick && HUSHED.has(text);
root.Quick = { HOW, ADD, build: i => dress(Courses.list[i], HOW[Courses.list[i].id], 0), has, road, reset, turn, offer, time, key, keep, quiet };
if (Courses) Courses.quick = road;
})(globalThis);
