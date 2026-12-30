// The slow-motion replay of a run's best tumble. While a fight goes on, the last few seconds of it are kept as small copies of where everything was, thirty a second. When a tumble beats the run's best, its seconds are set aside as a clip.
// Playing a clip rebuilds the fight between those copies at any speed, and hands back the same events at the right moments, so game.js can draw it and make its noises again. Nothing here changes a run.
(function (root) {
const GAP = 2, KEEP = 4.5, MOST = 9, BEFORE = 1.15, AFTER = 1.25, LEAST = 4, CARD = 2.2, STEP = 1 / 60;
// What never moves in a fight, or is never drawn, is shared and not copied.
const SHARED = new Set(['up', 'ranks', 'gear', 'keep', 'team', 'queue', 'seen', 'tally', 'events', 'leaks', 'dares', 'bag', 'rand', 'offer', 'cells', 'critters', 'rocks', 'shots', 'treasure', 'lesson', 'luck', 'sky', 'lane']), OWN = new Set(['flung', 'px', 'py']);   // OWN: notes the drawing leaves on things, which each showing makes for itself
const EVENTS = new Set(['off', 'bump', 'split', 'slam', 'run', 'answer', 'smash', 'crash', 'kick', 'thrum', 'beam', 'pull', 'roll', 'flood', 'song', 'sing', 'rockfall', 'slide', 'steam', 'sideways', 'bounced', 'scald', 'fizz', 'wreck', 'gust', 'thaw', 'freeze', 'torn', 'caught', 'burn', 'patch', 'clay', 'sear', 'spring', 'snare', 'slip', 'thud', 'tick', 'bite', 'stone', 'rumble', 'ring', 'reel', 'prick', 'chime', 'showfall', 'land', 'mend', 'hop', 'sack', 'wake', 'sunny', 'hush', 'warm', 'carve',
  'cut', 'crushed', 'landed', 'roped', 'winch', 'hung', 'ladderset', 'ladderup', 'logset', 'rammed', 'thrown', 'timber', 'onedown', 'sweptout']);   // the second line is falling ledges and The Siege
let marks = new WeakMap(), next = 1, ring = [], heard = [], begun = new WeakMap(), due = null, clip = null, skip = 0, ghost = null, lost = null, shown = null;   // ghost: a climber that a finisher took off the wall, so that it still falls in the replay
const mark = o => { let n = marks.get(o); if (!n) marks.set(o, n = next++); return n; };
const flat = o => { const c = { ...o }; if (c.fall) c.fall = { ...c.fall }; return c; };
const deep = (o, n = 3) => !o || typeof o !== 'object' || !n ? o : Array.isArray(o) ? o.map(v => deep(v, n - 1)) : Object.getPrototypeOf(o) !== Object.prototype ? o : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v, n - 1)]));
const list = a => a.map(o => [mark(o), flat(o)]);
function copy(g) {
  const top = {}; for (const k in g) { const v = g[k]; if (!SHARED.has(k)) top[k] = v && typeof v === 'object' ? deep(v) : v; }
  const cells = []; for (const row of g.cells) for (const q of row) if (q) cells.push([{ ...q }, q.mate && mark(q.mate), q.mate && { ...q.mate }, q.stone && mark(q.stone), q.stone && { ...q.stone }]);
  return { t: g.time, top, k: list(g.critters), r: list(g.rocks), s: list(g.shots), cells };
}
const drop = (k, dt) => { k.fall.v -= 22 * dt; k.y += k.fall.v * dt; k.x += k.fall.dx * dt; };
const older = o => { const c = flat(o); for (const k of ['hit', 'hurt', 'act']) if (typeof c[k] === 'number') c[k] += GAP * STEP; return c; };
function clear() { ring = []; heard = []; due = clip = ghost = lost = shown = null; skip = 0; marks = new WeakMap(); begun = new WeakMap(); next = 1; }
// After every step of the rules.
function take(g) {
  if (g.lesson || g.treasure) return; if (g.finale) { const k = g.finale.k; if (g.finale !== shown) { shown = g.finale; if (ring.length && ring[ring.length - 1].t === g.time) ring.pop(); const c = copy(g); c.top.finale = null; ring.push(c); } if (k.gone && k !== lost) { lost = k; ghost = { ...k, gone: false, fall: { v: 5, dx: 0, ...k.fall } }; marks.set(ghost, mark(k)); } return; } if (ghost) { drop(ghost, STEP); ghost.hit = (ghost.hit || 0) + STEP; if (ghost.y < -4) ghost = null; } if (due && g.time >= due.until) finish(); if (++skip < GAP) return; skip = 0;
  if (ring.length && g.time < ring[ring.length - 1].t) { ring = []; heard = []; } const c = copy(g); if (ghost) c.k.push([mark(ghost), flat(ghost)]); if (ring.length && ring[ring.length - 1].t === g.time) ring.pop(); ring.push(c); const from = due ? Math.max(due.first - BEFORE - .1, g.time - MOST) : g.time - KEEP; while (ring[0].t < from) ring.shift(); while (heard.length && heard[0].t < from) heard.shift();
}
// After every event of the run. "about" says how the clip should be named and lit.
function hear(g, e, about) {
  if (g.lesson || g.treasure || !EVENTS.has(e.t)) return; heard.push({ t: g.time, e: e.k ? { ...e, k: { ...e.k } } : e }); if (e.t !== 'off' || e.rush) return;
  if (!begun.has(e.key)) begun.set(e.key, g.time); if (e.chain < LEAST || clip && e.chain <= clip.n || due && due.key !== e.key && e.chain <= due.n) return;
  due = { n: e.chain, key: e.key, first: begun.get(e.key), until: g.time + AFTER, g, ...about() };
}
function finish() { // the seconds round the best tumble become the clip
  if (!due) return; const { g, key, first, until, ...o } = due, from = first - BEFORE, states = ring.filter(s => s.t >= from), events = heard.filter(h => h.t >= from); due = null; if (states.length < 8) return;
  if (ghost && !states[states.length - 1].k.some(([n]) => n === mark(ghost))) states.push({ ...states[states.length - 1], t: states[states.length - 1].t + GAP * STEP, k: [...states[states.length - 1].k, [mark(ghost), flat(ghost)]] });
  for (let s = states[states.length - 1]; s.t < until && s.k.some(([, k]) => k.fall && k.y > -4); states.push(s)) s = { ...s, t: s.t + GAP * STEP, top: { ...s.top, time: s.t + GAP * STEP }, k: s.k.map(([n, k]) => { const c = older(k); if (c.fall) drop(c, GAP * STEP); return [n, c]; }), r: s.r.map(([n, b]) => { const c = flat(b); if (typeof c.v === 'number') { c.v += 22 * GAP * STEP; c.y -= c.v * GAP * STEP; } return [n, c]; }).filter(([, b]) => b.y > -6), cells: s.cells.map(([q, a, m, b, o]) => [q, a, m && older(m), b, o && older(o)]) };   // the run ended while they were still falling
  clip = { ...o, key, states, events, shared: Object.fromEntries([...SHARED].filter(k => k in g).map(k => [k, g[k]])), hits: events.filter(h => h.e.t === 'off' && h.e.key === key).map(h => h.t) };
}
// ---------- playing ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u);
// Things slide between two copies. A jump (a new column, a clock put back to nothing) is shown as a jump.
function blend(to, a, b, u) {
  for (const k in a) if (!OWN.has(k) && k !== 'fall') to[k] = a[k]; for (const k in to) if (!(k in a) && !OWN.has(k)) delete to[k]; if (a.fall) to.fall = a.fall; if (!b) return to;
  for (const k in a) { const v = a[k], w = b[k]; if (typeof v !== 'number' || typeof w !== 'number' || v === w) continue; const d = w - v; if (k === 'x' || k === 'y' ? Math.abs(d) < 1 : d > 0 && d < .06) to[k] = v + d * u; } return to;
}
const slide = (a, b, u) => { const o = blend({}, a, b, u); for (const k in a) if (b && a[k] && b[k] && Object.getPrototypeOf(a[k]) === Object.prototype) o[k] = blend({}, a[k], b[k], u); return o; };
function stage(c) { // the run as it was at any moment of the clip. The same things stay the same objects, because the drawing remembers how each was moving
  const G = { ...c.shared, events: [], rand: Math.random, over: null, cells: c.shared.cells.map(row => row.map(() => null)), critters: [], rocks: [], shots: [] }, live = new Map(), wall = new Map(), one = id => { let o = live.get(id); if (!o) live.set(id, o = {}); return o; }; let at = 0;
  const lay = (a, b, u) => { const then = new Map(b); return a.map(([id, o]) => blend(one(id), o, then.get(id), u)); };
  return { g: G, to(t) {
    while (at < c.states.length - 2 && c.states[at + 1].t <= t) at++; while (at && c.states[at].t > t) at--; const a = c.states[at], b = c.states[at + 1] || a, u = b === a ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1);
    Object.assign(G, a.top); G.time = a.t + (b.t - a.t) * u; G.over = null; G.hold = false; G.critters = lay(a.k, b.k, u); G.rocks = lay(a.r, b.r, u); G.shots = lay(a.s, b.s, u);
    for (const k in a.top) if (Array.isArray(a.top[k]) && Array.isArray(b.top[k])) G[k] = a.top[k].map(o => o && o.id !== undefined ? slide(o, b.top[k].find(w => w && w.id === o.id), u) : o);   // ladders, hanging shelves and the like
    const then = new Map(b.cells.map(n => [n[0].r * 99 + n[0].c, n])); for (const row of G.cells) row.fill(null);   // a ledge that has fallen isn't on the wall
    for (const [q, m, mate, s, stone] of a.cells) { const id = q.r * 99 + q.c, n = then.get(id); let Q = wall.get(id); if (!Q) wall.set(id, Q = {}); Object.assign(Q, q); G.cells[q.r][q.c] = Q; Q.mate = mate ? blend(one(m), mate, n && n[1] === m ? n[2] : null, u) : null; Q.stone = stone ? blend(one(s), stone, n && n[3] === s ? n[4] : null, u) : null; } return G;
  } };
}
// The director: an ordinary run-in, slow while they fall, then a last look. "step" takes real seconds and gives the events that have just come due.
function play(c, calm) {
  const S = stage(c), first = c.hits[0], last = c.hits[c.hits.length - 1], from = c.states[0].t, end = Math.min(c.states[c.states.length - 1].t, last + AFTER), slow = clamp((last - first + .4) / 5.5, .17, .36); let i = 0, due = 0, fresh = -9;
  const speed = t => t < first - .3 ? .8 : t < first ? .8 + (slow - .8) * ease((t - first + .3) / .3) : t < last + .3 ? slow : slow + (.75 - slow) * ease(clamp((t - last - .3) / .35, 0, 1));
  const o = { clip: c, g: S.g, t: from, at: 0, card: 0, rate: .8, n: 0, eye: { x: 200, y: -200, z: 0 }, done: false, first, last,
    get pop() { return o.at - fresh; },
    step(dt) {
      if (o.done) return []; o.at += dt; if (o.t < end) { o.rate = speed(o.t); o.t = Math.min(end, o.t + dt * o.rate); } else { o.card += dt; o.rate = .5; if (o.card >= CARD) o.done = true; } S.to(o.t);
      const out = []; while (i < c.events.length && c.events[i].t <= o.t) { const e = c.events[i++].e; out.push(e); if (e.t === 'off' && e.key === c.key) { due = e.chain; } } if (o.n < due && o.at - fresh > .13) { o.n++; fresh = o.at; } if (o.card) o.n = due; return out;   // a slam knocks them all off at once, so the count catches up one by one
    },
    // Leans in on whoever is falling, given how to turn columns and rows into the tower's own measure. It leans back out for the card.
    look(dt, px, py) {
      const fall = S.g.critters.filter(k => k.fall && k.fall.chain === c.key), near = o.t > first - .35 && !o.card && o.t < last + .45, E = o.eye, f = 1 - Math.exp(-dt * 3.2); if (fall.length) { const X = fall.reduce((a, k) => a + px(k.x), 0) / fall.length, Y = fall.reduce((a, k) => a + py(k.y), 0) / fall.length; E.tx = 200 + (X - 200) * .7; E.ty = Y; } else if (E.tx === undefined) { const h = c.events.find(h => h.e.t === 'off' && h.e.key === c.key); E.tx = 200 + (px(h.e.x) - 200) * .7; E.ty = py(h.e.y); E.x = E.tx; E.y = E.ty; }
      E.x += (E.tx - E.x) * f; E.y += (E.ty - E.y) * f; E.z += ((near && !calm ? .34 : 0) - E.z) * f; return E;
    } };
  S.to(from); return o;
}
// How long a showing lasts, in real seconds.
function length(c) { const p = play(c); let n = 0; while (!p.done && n < 3000) { p.step(1 / 30); n++; } return n / 30; }
root.Replay = { LEAST, clear, take, hear, finish, copy, stage, play, length, get clip() { return clip; }, get waiting() { return !!due; } };
if (typeof module !== 'undefined') module.exports = root.Replay;
})(typeof globalThis !== 'undefined' ? globalThis : this);
