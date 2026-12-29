// Movement of their own. Sorrel slides on the shield, Kit swings along branches, Moss bounces on lilies.
// Walk up to a post with that hero in the party and everybody goes across. Only for short cuts and hidden places: no goal, lamp or quest is ever behind one.
// Loads after every area. It opens hidden ground in solid wood and adds one small chest there; no square that could be walked on changes, so saved keys stay as they are.
(function (root) {
'use strict';
const C = root.Content, { hypot, sin, cos, atan2, min, max, abs, round, ceil, floor, PI } = Math;
const HOW = { sorrel: 'slide', kit: 'swing', moss: 'bounce' }, ROOM = 2.15, REACH = 1.2, GAP = .17, WOOD = 'T#x';

// [who, from, to, what is said the first time]. Squares of the map as it is played, on its side. With words it is a hidden place, and `to` is its middle. Without, a short cut that works from both ends.
const SITES = {
  'seed-path': [['moss', [51, 27], [56, 27], 'Nobody’s been here since the lilies were small.', 'happy']],
  'flour-road': [['kit', [59, 25], [62, 29], 'Bread up a tree. That’s just good planning.', 'happy']],
  millrace: [['moss', [55, 36], [55, 31], 'The mill can’t hear itself think. I can, here.', 'calm']],
  nettlecombe: [['sorrel', [46, 26], [50, 29], 'That was a tactical slide. Write that down.', 'proud']],
  'ferry-queue': [['kit', [48, 27], [51, 31], 'We haven’t pushed in. We’ve swung in.', 'happy'], ['moss', [33, 7], [37, 9]]],
  'eel-locks': [['moss', [22, 15], [19, 11], 'This pond isn’t in the lock keeper’s book. Good.', 'happy']],
  'bell-barge': [['sorrel', [9, 25], [7, 31], 'Quieter here. My ears are still ringing.', 'calm'], ['moss', [54, 36], [56, 33]]],
  'long-picnic': [['sorrel', [32, 23], [32, 28], 'Somebody came down here with a sandwich.', 'surprised']],
  'ash-nursery': [['kit', [63, 33], [68, 32], 'One good branch left. I found it.', 'proud'], ['sorrel', [49, 7], [49, 15]]],
  'glass-kiln': [['sorrel', [50, 25], [54, 28], 'Ash is very quick. I’d like that known.', 'surprised']],
  'glass-moor': [['moss', [16, 25], [20, 22], 'A soft place. The moor’s kept it to itself.', 'happy'], ['kit', [49, 36], [54, 34]]],
  'root-archive': [['kit', [51, 17], [55, 21], 'Filed under K. For Kit. Obviously.', 'proud']],
  'high-street': [['moss', [45, 17], [47, 12], 'Every street has a pond it doesn’t mention.', 'calm'], ['kit', [29, 40], [35, 39]]],
  'hundred-year-table': [['sorrel', [52, 6], [54, 12], 'There’s room for a chair here. I’ll remember.', 'calm'], ['kit', [56, 35], [50, 37]]],
  'night-auction': [['kit', [44, 16], [49, 13], 'Not for sale. Nobody looked up.', 'happy'], ['sorrel', [31, 16], [36, 11]]],
  hartsease: [['moss', [31, 15], [31, 10], 'The ice goes round the lilies. Very polite of it.', 'happy'], ['sorrel', [54, 8], [54, 16]]]
};
const LETTERS = { sorrel: 'ⓢ', kit: 'ⓚ', moss: 'ⓜ' };

const put = (A, x, y, c) => { A.map[y] = A.map[y].slice(0, x) + c + A.map[y].slice(x + 1); };
const segment = (x, y, a, b) => { const X = b.x - a.x, Y = b.y - a.y, k = max(0, min(1, ((x - a.x) * X + (y - a.y) * Y) / (X * X + Y * Y))); return hypot(x - a.x - X * k, y - a.y - Y * k); };
const spots = {};
function dig(id, list) {
  const A = C.areas[id]; if (!A) return; spots[id] = [];
  for (const [who, [ax, ay], [bx, by], text, mood] of list) {
    const from = { x: ax + .5, y: ay + .5 }, to = { x: bx + .5, y: by + .5 }, d = hypot(to.x - from.x, to.y - from.y), ux = (to.x - from.x) / d, uy = (to.y - from.y) / d, at = (x, y) => (A.map[y] || '')[x] || 'T';
    // each end stands right at the edge, where pushing on gets you nowhere
    const shut = (x, y) => [[.36, 0], [-.36, 0], [0, .36], [0, -.36]].some(([i, j]) => 'W#Txbcgr'.includes((A.marks[at(floor(x + i), floor(y + j))] || {}).on || at(floor(x + i), floor(y + j)))), edge = (p, s) => { while (!shut(p.x + ux * s * .1, p.y + uy * s * .1)) { p.x += ux * s * .1; p.y += uy * s * .1; } };
    let chest = null; edge(from, 1); if (!text) edge(to, -1);
    if (text) { const cut = []; for (let y = floor(to.y - 4); y <= to.y + 4; y++) for (let x = floor(to.x - 4); x <= to.x + 4; x++) { const q = hypot(x + .5 - to.x, y + .5 - to.y); if (q > ROOM + 1) continue; if (!WOOD.includes(at(x, y)) || x < 1 || y < 1 || y > A.map.length - 2 || x > A.map[0].length - 2) { C.problems.push(id + ': no room for a hidden place at ' + bx + ',' + by); return; } if (q <= ROOM) cut.push([x, y]); }
      for (const [x, y] of cut) put(A, x, y, '.');
      chest = LETTERS[who]; put(A, round(to.x + ux * 1.2 - .5), round(to.y + uy * 1.2 - .5), chest); A.marks[chest] = { chest: 'small' }; }
    const land = text ? { x: to.x - ux * 1.35, y: to.y - uy * 1.35 } : to, strip = [];
    for (let y = 1; y < A.map.length - 1; y++) for (let x = 1; x < A.map[0].length - 1; x++) if (WOOD.includes(at(x, y)) && segment(x + .5, y + .5, from, land) < 1.15) strip.push([x, y]);
    spots[id].push({ who, how: HOW[who], hidden: !!text, say: text && [[who, text, mood]], chest, ends: [from, land], strip, middle: to });
  }
}
for (const id in SITES) dig(id, SITES[id]);

// ---- the rules. world.js calls begin when an area starts, before and after on every step. ----
function begin(W) { const l = spots[W.id]; if (!l || W.area !== C.areas[W.id]) return; W.leaps = l.map(s => ({ ...s, ready: [true, true], still: 0, told: false })); }
const inside = (W, s, u) => s.hidden && hypot(u.x - s.middle.x, u.y - s.middle.y) < ROOM + .9;
const calm = (W, K) => !W.fight && !W.duel && W.heat < .12 && !W.foes.some(f => f.awake && !f.dead && K.dist(f, K.lead(W)) < 9);
const able = (W, who) => W.units.find(u => u.side === 'hero' && u.id === who && !u.down);
function before(W, K, I, dt) {
  if (W.leap) return {}; if (!W.leaps || W.over) return I; const L = K.lead(W); if (L.down || L.dash > 0) return I;
  const px = W.leapAt ? (L.x - W.leapAt[0]) / dt : 0, py = W.leapAt ? (L.y - W.leapAt[1]) / dt : 0; W.leapAt = [L.x, L.y]; const mx = I.mx || 0, my = I.my || 0, m = hypot(mx, my);
  for (const s of W.leaps) for (const n of [0, 1]) {
    const a = s.ends[n], b = s.ends[1 - n], d = hypot(L.x - a.x, L.y - a.y); if (d > 1.6) { s.ready[n] = true; if (s.on === n) { s.on = -1; s.still = 0; } continue; } if (d > REACH) { if (s.on === n) { s.on = -1; s.still = s.held = 0; } if (!s.ready[n]) s.far = max(s.far || 0, d); continue; }
    if (s.on !== n) { s.on = n; s.still = s.held = 0; } if (!s.ready[n]) { s.far = max(s.far || 0, d); if (s.far > .9 && d < .45) { s.ready[n] = true; s.still = 0; } } s.still += dt; const away = atan2(b.y - a.y, b.x - a.x), towards = m > .3 && cos(atan2(my, mx) - away) > .35; s.held = towards && px * cos(away) + py * sin(away) < 1.4 ? s.held + dt : 0; // pushing at the edge and getting nowhere, which walking past never does
    // where you have just landed: a firm push goes straight back, and so does coming back to the post after a few steps. Only standing still there does nothing
    const home = s.hidden && n === 1, quiet = calm(W, K); if (!home && (!able(W, s.who) || !quiet)) continue; // the way back out always works, whoever is standing
    if (!quiet) { if (I.press || L.cool > 0 || L.charge > 0 || L.brace > 0) s.held = 0; if (s.held < 1) continue; } // with foes about, only a long push without a blow in it: nobody is carried off in the middle of a fight, and nobody is shut in by a foe who can't reach them
    else if (s.ready[n] ? s.held < .14 && !(m < .1 && s.still > .5) : s.held < .3) continue;
    go(W, K, s, n); return {};
  }
  return I;
}
function go(W, K, s, n) {
  const a = s.ends[n], b = s.ends[1 - n], L = K.lead(W), len = hypot(b.x - a.x, b.y - a.y), hops = s.how === 'slide' ? 1 : max(2, round(len / (s.how === 'swing' ? 2.6 : 1.7))), T = s.how === 'slide' ? .3 + len * .085 : hops * (s.how === 'swing' ? .42 : .34);
  const l = K.standing(W).sort((p, q) => (q.id === s.who) - (p.id === s.who) || (q === L) - (p === L)), dir = atan2(b.y - a.y, b.x - a.x);
  const riders = l.map((u, i) => { const far = hypot(u.x - a.x, u.y - a.y) > 2.2, side = i ? (i % 2 ? .5 : -.5) * (i > 2 ? 2 : 1) : 0; let to = { x: b.x - sin(dir) * side, y: b.y + cos(dir) * side }; if (K.solid(W, to.x, to.y)) to = { x: b.x, y: b.y }; if (u === L) to = { x: b.x, y: b.y };
    u.fly = true; u.charge = 0; u.press = null; u.vx = u.vy = u.kx = u.ky = 0; u.dir = dir; return { u, from: far ? { x: a.x, y: a.y } : { x: u.x, y: u.y }, to, hop: 0, done: false, t: -i * GAP }; });
  W.leap = { s, n, how: s.how, riders, T, hops, dir, a, b }; s.ready[1 - n] = false; s.on = -1; s.far = s.still = s.held = 0; K.say(W, 'leapgo', { how: s.how, who: s.who, x: a.x, y: a.y });
}
function after(W, K, dt) {
  const J = W.leap; if (!J) return; let left = 0;
  for (const r of J.riders) {
    const u = r.u; if (r.done) { u.x = r.to.x; u.y = r.to.y; continue; } left++; r.t += dt; const k = max(0, min(1, r.t / J.T)), e = J.how === 'slide' ? k * k * (3 - 2 * k) : k, h = k * J.hops, i = min(J.hops - 1, floor(h)), f = h - i;
    u.x = r.from.x + (r.to.x - r.from.x) * e; u.y = r.from.y + (r.to.y - r.from.y) * e; u.dir = J.dir; if (abs(cos(J.dir)) > .2) u.face = cos(J.dir) > 0 ? 1 : -1; u.back = sin(J.dir) < -.55; u.safe = max(u.safe, .4); u.st.held = 0;
    u.z = k <= 0 ? 0 : J.how === 'slide' ? .16 * sin(k * PI) : J.how === 'bounce' ? 1.15 * sin(f * PI) + .1 : .35 + .5 * abs(cos(f * PI)) * (k < .5 ? min(1, k * 8) : min(1, (1 - k) * 8));
    if (k > 0) { u.act = J.how === 'slide' ? 'sit' : J.how === 'swing' ? 'cheer' : 'dodge'; u.actD = J.how === 'bounce' ? J.T / J.hops : .3; u.actT = J.how === 'slide' ? .3 : J.how === 'bounce' ? f * u.actD : r.t % .3; } else { u.act = 'idle'; u.actT = 0; }
    if (i > r.hop) { r.hop = i; K.say(W, 'leaphop', { how: J.how, u, x: u.x, y: u.y, n: i }); }
    if (k >= 1) { r.done = true; u.z = 0; u.x = r.to.x; u.y = r.to.y; u.act = 'idle'; u.actT = u.actD = 0; K.say(W, 'leapland', { how: J.how, u, x: u.x, y: u.y, lead: u.id === W.lead }); }
  }
  if (left) return; for (const r of J.riders) { r.u.fly = false; r.u.z = 0; } W.leap = null; const s = J.s;
  if (s.hidden && !J.n && !s.told) { s.told = true; const c = W.things.find(t => t.c === s.chest); if (c && !c.open) K.say(W, 'say', { lines: s.say }); }
}
// For play.js: the way out of a hidden place, so the arrow has somewhere to point; the post you are standing near; and the map to draw, with water under the lilies.
const out = W => { const L = W.leaps && !W.leap && W.units.find(u => u.id === W.lead), s = L && W.leaps.find(s => inside(W, s, L)); return s ? s.ends[1] : null; };
const near = (W, r = 2.4) => { const L = W.leaps && !W.leap && W.units.find(u => u.id === W.lead); if (L) for (const s of W.leaps) if (hypot(L.x - s.ends[0].x, L.y - s.ends[0].y) < r || !s.hidden && hypot(L.x - s.ends[1].x, L.y - s.ends[1].y) < r) return { who: s.who, how: s.how, here: !!able(W, s.who) }; return null; };
const looks = W => { const m = W.map.map(r => r.slice()); for (const s of W.leaps || []) for (const [x, y] of s.strip) if (WOOD.includes(m[y][x])) m[y][x] = s.how === 'bounce' ? 'W' : 'x'; return m.map(r => r.join('')); };
root.Leaps = { SITES, HOW, spots, begin, before, after, out, near, looks, able };
})(typeof window === 'undefined' ? globalThis : window);
