// Falling ledges: some neighbouring ledges hang together on ropes. Swipe across a rope and the whole shelf drops, stone and all, on everyone climbing below it. Its mates hang on to the rope ends until it has been winched back.
// The rules come first and need no page. A battle has shelves if its plan lists them: [first column, last column, ledge, the wave its ropes go on]. Until that wave a shelf is bolted to the wall like any other ledge.
// While a shelf is away its ledges are simply not on the wall (null in g.cells), so nothing else in the rules has to know about it. Loads before core.js; Shelves.dress() runs after props.js.
(function (root) {
const W = 72, H = 84;
// "power" is the hit, which grows with the critters' own strength to the "keep", and by "stone" for each level of stone on the shelf. "knock" is how long whoever holds on slides, and "bump" the share of a power's usual knock that a boss takes. A boss is also hurt "boss" times as much, so saving a shelf for it is worth while.
// "away" is the seconds until a shelf is back, less "each" for everyone it hit, but never under "least": a good drop costs little and a wasted one a lot. That is worked out when it lands, and it is "rise" seconds of it that the winch turns for. "tilt" is the moment between the first rope and the second. "crowd" is how many below make its ropes glow.
const N = { power: 45, keep: .6, stone: .25, knock: 1.6, bump: .8, boss: 4, away: 24, each: 2, least: 6, rise: 2.4, tilt: .16, crowd: 5, fall: 24 };
const NAMES = [[12, 'Avalanche!'], [8, 'Flattened!'], [5, 'Timber!']];
const make = list => list.map(([a, b, r, from], id) => ({ id, a, b, r, from: from || 0, on: !from, t: -1, back: N.away, cuts: 0, load: [], held: [], drop: null }));
const cols = s => Array.from({ length: s.b - s.a + 1 }, (_, i) => s.a + i);
const cellsOf = (g, s) => cols(s).map(c => g.cells[s.r][c]).filter(Boolean);
const ready = (g, s) => !!s && s.on && s.t < 0 && !g.over && !g.hold && !g.treasure && !g.finale;
const inWay = (s, k) => !k.fall && k.x > s.a - .55 && k.x < s.b + .55 && k.y < s.r + .75 && k.y > -.45;
// Who a shelf would hit if it were cut now.
const caught = (g, s) => g.critters.filter(k => inWay(s, k));
const weight = (g, s) => (s.t < 0 ? cellsOf(g, s).map(q => q.stone) : s.load).reduce((n, o) => n + (o ? o.level : 0), 0);
const force = n => N.power * (1 + N.stone * n);
const champ = g => (g.shelves || []).some(s => s.held.some(o => o.mate.champ));   // a champion hanging from a rope is still the champion
function cut(g, id, own) {
  const s = (g.shelves || [])[id]; if (!ready(g, s)) return false;
  const chain = { n: 0 }, n = weight(g, s), list = cellsOf(g, s); s.load = list.filter(q => q.stone).map(q => ({ c: q.c, look: q.stone.look, level: q.stone.level })); s.held = list.filter(q => q.mate).map(q => ({ c: q.c, mate: q.mate }));
  // Nobody can go on biting, or staring at, something that has gone. A boss that loses its mark starts its warning again.
  for (const k of g.critters) { if (list.includes(k.at)) { k.at = null; k.biting = false; } if (list.includes(k.touched)) k.touched = null; if (list.includes(k.also)) k.also = null; if (list.includes(k.aim)) { k.aim = k.also = null; k.gaze = Math.max(k.gaze, own.tell(k)); } }
  for (const c of cols(s)) g.cells[s.r][c] = null;
  s.t = 0; s.back = N.away; s.cuts++; s.drop = { y: s.r, v: 1, d: force(n), n: 0, met: {}, chain }; g.tally.cuts = (g.tally.cuts || 0) + 1; own.say(g, 'cut', { id, a: s.a, b: s.b, r: s.r, stone: n, held: s.held.length, key: chain }); return true;
}
function step(g, own, DT) {
  for (const s of g.shelves) {
    if (!s.on) { if (g.wave >= s.from) { s.on = true; own.say(g, 'roped', { id: s.id, a: s.a, b: s.b, r: s.r }); } continue; }
    if (s.t < 0) continue; const was = s.t; s.t += DT; const o = s.drop;
    if (o && s.t >= N.tilt) {
      const top = o.y + (o.y === s.r ? .75 : .15); o.v += N.fall * DT; o.y -= o.v * DT; g.pouring = true;
      for (const k of g.critters.slice()) {
        if (o.met[k.id] || k.fall || k.x < s.a - .55 || k.x > s.b + .55 || k.y > top || k.y < o.y - .2) continue; o.met[k.id] = 1; o.n++; const had = g.critters.length;
        own.hurt(g, k, k.rush ? 99 : o.d * (k.boss ? N.boss : 1) * own.toughness(g) ** N.keep, true, o.chain); own.say(g, 'crushed', { x: k.x, y: k.y, n: o.n, key: o.chain, type: k.type });
        if (k.fall) { k.fall.v = -4; k.fall.dx = (g.rand() - .5) * 2.4; } else if (k.boss) own.reel(g, k, N.bump); else { k.slip = Math.max(k.slip, N.knock); k.to = null; k.slow = Math.max(k.slow, 1.4); }
        for (const n of g.critters.slice(had)) o.met[n.id] = 1;   // the small ones out of a giant are let past
      }
      for (const w of g.webs) if (!o.met['w' + w.id] && w.c >= s.a && w.c <= s.b && w.r < s.r && o.y < w.r) { o.met['w' + w.id] = 1; own.tear(g, w, 9); }
      g.pouring = false;
      if (o.y < -.55) { s.drop = null; s.load = []; s.back = Math.max(N.least, N.away - N.each * o.n); g.tally.crush = Math.max(g.tally.crush || 0, o.n); g.tally.crushed = (g.tally.crushed || 0) + o.n; own.say(g, 'landed', { id: s.id, a: s.a, b: s.b, n: o.n, name: (NAMES.find(([m]) => o.n >= m) || [0, ''])[1] }); }
    }
    if (was < s.back - N.rise && s.t >= s.back - N.rise) own.say(g, 'winch', { id: s.id, a: s.a, b: s.b, r: s.r });
    if (s.t >= s.back) { for (const c of cols(s)) g.cells[s.r][c] = { c, r: s.r, mate: null, stone: null }; for (const { c, mate } of s.held) g.cells[s.r][c].mate = mate; s.t = -1; s.held = []; own.say(g, 'hung', { id: s.id, a: s.a, b: s.b, r: s.r }); }
  }
}
// A run put away with a shelf down comes back the same: its ledges are taken off the fresh wall before the saved one is compared with it.
const sound = (g, l) => Array.isArray(l) && l.length === g.shelves.length && l.every((s, i) => s && Number.isFinite(s.t) && Number.isFinite(s.back) && s.a === g.shelves[i].a && s.b === g.shelves[i].b && s.r === g.shelves[i].r && Array.isArray(s.held) && Array.isArray(s.load) && s.held.every(o => o && o.mate && o.c >= s.a && o.c <= s.b));
function match(g, l) { if (!g.shelves) return !l; if (!sound(g, l)) return false; for (const s of l) if (s.t >= 0) for (const c of cols(s)) g.cells[s.r][c] = null; return true; }
// The wall behind the shelves is painted without those ledges. "hung" is the list the tower being painted has.
let hung = null; const wall = rows => hung ? rows.map((row, r) => [...row].map((ch, c) => hung.some(([a, b, q]) => q === r && c >= a && c <= b) ? '.' : ch).join('')) : rows;

// ---------- on the page ----------
const LONG = 74, left = s => 20 + s.a * W + 5, right = s => 20 + (s.b + 1) * W - 5, foot = r => r * H + 10;   // the ropes' length, and where the two of them hang
// Which rope a finger's step from (X, Y) to (Z, T) crosses, in the wall's units with Y going up. "grab" is how near a tap has to be to a rope's knot.
const GRAB = 21, KNOT = 50, crosses = (s, X, Y, Z, T) => [left(s), right(s)].some(q => { if ((X - q) * (Z - q) > 0 || X === Z) return false; const y = Y + (T - Y) * (q - X) / (Z - X), f = foot(s.r); return y > f + 6 && y < f + LONG + 8; });
const knot = (g, X, Y) => (g.shelves || []).find(s => ready(g, s) && [left(s), right(s)].some(q => Math.hypot(X - q, Y - foot(s.r) - KNOT) < GRAB));
const near = (g, X, Y) => (g.shelves || []).find(s => ready(g, s) && Y > foot(s.r) - 12 && Y < foot(s.r) + LONG + 16 && [left(s), right(s)].some(q => Math.abs(X - q) < 40));
root.Shelves = { N, NAMES, make, cols, cellsOf, ready, caught, weight, force, champ, cut, step, match, wall, set hung(v) { hung = v || null; }, get hung() { return hung; }, crosses, knot, near, left, right, foot, LONG, KNOT,
  dress() {
    const C = root.Carved, { solid, slab, egg, moss, part } = C, TAU = Math.PI * 2, INK = '#241a1c', clamp = v => Math.max(0, Math.min(1, v));
    const PLANK = {}, plank = n => PLANK[n] ||= part('shelf-' + n, [0, -6, n * W, 34], () => { const w = n * W; solid(slab(2, 0, w - 4, 15, 4), '#b07a45', 'clay', { ink: 3 }); for (let i = 1; i < n * 2; i++) { C.rune('#6b4222', 1, [[i * W / 2 - 14, 5], [i * W / 2 + 12, 5]], [[i * W / 2 - 6, 10], [i * W / 2 + 16, 10]]); } for (const X of [5, w - 5, ...(n > 2 ? [W, W * 2] : [W])]) solid(slab(X - 5, -2, 10, 19, 2), '#6d7590', 'metal', { ink: 2 }); for (const X of [5, w - 5]) solid(egg(X, 1, 5, 5), '#ffd98a', 'metal', { ink: 2 }); for (let i = 0; i < n; i++) moss(i * W + 24 + i % 2 * 20, 1.5, 24, 6); });
    const PEG = part('shelf-peg', [-13, -10, 26, 22], () => { solid(slab(-11, -8, 22, 9, 3), '#7d6a58', 'stone', { ink: 2.4 }); solid(egg(0, 4, 6, 6), '#c9862f', 'metal', { ink: 2.4 }); solid(egg(0, 4, 2, 2), '#4a3020', 'metal', { ink: 1 }); });
    const KNOB = part('shelf-knot', [-10, -9, 20, 18], () => { solid(egg(0, 0, 8.5, 7), '#e9bd70', 'clay', { ink: 2.6 }); C.rune('#8a5a2a', 1.4, [[-5, -2], [0, 1], [5, -2]], [[-5, 3], [0, 5], [5, 3]]); });
    const cord = (x, X, Y, Z, T, glow) => { x.lineCap = 'round'; for (const [c, w] of [[INK, 8], [glow ? '#ffe27a' : '#d9ab63', 4.6]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(Z, T); x.stroke(); } x.strokeStyle = '#8a5a2a'; x.lineWidth = 1.5; x.setLineDash([3, 5]); x.beginPath(); x.moveTo(X, Y); x.lineTo(Z, T); x.stroke(); x.setLineDash([]); };
    const put = (x, p, X, Y, a = 0) => { if (!a) return C.set(x, p, X, Y); x.save(); x.translate(X, Y); x.rotate(a); C.set(x, p); x.restore(); };
    this.warm = (x, g) => { for (const s of g.shelves || []) { C.scale(x); C.set(x, plank(s.b - s.a + 1), 0, 0); C.set(x, PEG, 0, 0); C.set(x, KNOB, 0, 0); } };
    // Behind everybody: shelves in their place, or on their way back, and the mates holding on.
    // "o" is what this needs from game.js: now, calm, mate(kind of cell, X, Y, size) to draw one, "eye" the shelf a finger is about to cut and "teach" whether to show how.
    this.under = (x, g, o) => {
      C.scale(x); for (const s of g.shelves) {
        const n = s.b - s.a + 1, X = 20 + s.a * W, Y = -foot(s.r), top = Y - LONG, L = left(s), R = right(s);
        if (s.t < 0) {
          const since = o.now - (o.hung[s.id] ?? -1e9), jolt = since < 500 && !o.calm ? Math.sin(o.now / 30) * 4 * (1 - since / 500) : 0; x.fillStyle = '#05081440'; x.fillRect(X + 8, Y + 14, n * W - 12, 9);
          if (s.on) { const many = !o.calm && ready(g, s) && caught(g, s).filter(k => !k.rush).length >= N.crowd, lit = o.eye === s.id || many; for (const q of [L, R]) { if (lit && root.Fx) root.Fx.light(x, q, Y - KNOT, 34 + Math.sin(o.now / 130) * (o.calm ? 0 : 6), '#ffd23f', .75); C.scale(x); cord(x, q, top + 6, q, Y + 2 + jolt, lit); put(x, PEG, q, top); put(x, KNOB, q, Y - KNOT); } }
          put(x, plank(n), X, Y + jolt); continue;
        }
        const back = clamp((s.t - (s.back - N.rise)) / N.rise);
        if (s.drop && s.t < N.tilt) { const u = s.t / N.tilt; cord(x, R, top + 6, R - 3, Y + 2); put(x, plank(n), X + n * W * .02 * u, Y + 6 * u, -.12 * u); }
        for (const q of [L, R]) { const sway = o.calm ? 0 : Math.sin(o.now / 260 + q) * 5 * (1 - back), end = back ? top + 6 + (LONG + 8 * H) * 0 + 24 : top + 24; if (!(s.drop && s.t < N.tilt && q === R)) cord(x, q, top + 6, q + sway, back ? -foot(s.r) * back + 20 * (1 - back) : end); put(x, PEG, q, top); }
        if (back) { const click = o.calm ? back : (Math.floor(back * 12) + Math.min(1, back * 12 % 1 * 2.2)) / 12; x.globalAlpha = .55 + .45 * back; put(x, plank(n), X, Y * click + 20 * (1 - click)); x.globalAlpha = 1; }
        for (const { c, mate } of s.held) { const M = 20 + c * W + W / 2, a = o.calm ? 0 : Math.sin(o.now / 230 + c * 1.7) * .13; x.save(); x.translate(M, top + 4); x.rotate(a); cord(x, 0, 0, 0, 18); put(x, PEG, 0, -2); o.mate({ c, r: s.r, mate, stone: null }, 0, LONG - 2, .92); x.restore(); C.scale(x); }
      }
    };
    // In front of the climbers: who a cut would hit, and the shelf coming down.
    this.over = (x, g, o) => {
      for (const s of g.shelves) {
        const n = s.b - s.a + 1, X = 20 + s.a * W, Y = -foot(s.r);
        if (o.eye === s.id && ready(g, s)) {
          const list = caught(g, s); x.save(); const G = x.createLinearGradient(0, Y, 0, 10); G.addColorStop(0, '#ffb03b70'); G.addColorStop(1, '#ffb03b20'); x.fillStyle = G; x.fillRect(X + 3, Y + 16, n * W - 6, -Y - 6); x.lineCap = 'butt'; for (const [c, w] of [[INK, 7], ['#fff3c4', 3.5]]) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash([13, 9]); x.lineDashOffset = o.calm ? 0 : -o.now / 16; x.beginPath(); for (const q of [X + 4, X + n * W - 4]) { x.moveTo(q, Y + 18); x.lineTo(q, 8); } x.stroke(); } x.setLineDash([]);
          for (const k of list) { const r = k.boss || k.giant ? 14 : 9; for (const [c, q] of [[INK, r], ['#fff', r - 3], ['#ff5a3a', r - 6]]) { x.fillStyle = c; x.beginPath(); x.arc(20 + k.x * W + W / 2, -k.y * H, q, 0, TAU); x.fill(); } }
          x.font = '800 30px Grandstander,"Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 7; const w = `${list.length}`; x.strokeText(w, X + n * W / 2, Y + 44); x.fillStyle = list.length >= N.crowd ? '#ffd23f' : '#fff'; x.fillText(w, X + n * W / 2, Y + 44); x.restore();
        }
        if (o.teach === s.id) { const u = o.calm ? .5 : o.now / 1100 % 1, q = left(s) < 60 ? right(s) : left(s), Z = q - 46 + 92 * u, T = Y - KNOT; x.save(); x.lineCap = 'round'; for (const [c, w] of [[INK, 13], ['#fff3c4', 7]]) { x.globalAlpha = o.calm ? 1 : Math.min(1, (1 - u) * 4); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(q - 46, T + 8); x.lineTo(Z, T - 6 * u); x.moveTo(Z - 12, T - 13 - 4 * u); x.lineTo(Z + 2, T - 6 * u); x.lineTo(Z - 10, T + 11 - 6 * u); x.stroke(); } x.restore(); }
        const d = s.drop; if (d && s.t >= N.tilt) {
          const b = -d.y * H - 10, a = o.calm ? 0 : Math.sin(d.y * 2.3) * .05; C.scale(x); if (!o.calm) for (let i = 1; i < 4; i++) { x.globalAlpha = .26 - i * .07; x.fillStyle = '#ffe9b8'; x.fillRect(X + 8 + i * 4, b - d.v * i * 3.4, n * W - 16 - i * 8, d.v * 3.2); } x.globalAlpha = 1;
          x.save(); x.translate(X + n * W / 2, b); x.rotate(a); for (const l of s.load) { x.save(); x.translate((l.c - s.a + .5 - n / 2) * W, 0); x.scale(1.32, 1.32); root.Art.statue(x, { x: 0, y: 0, look: l.look, shape: 'step' }, 'me'); x.restore(); } C.scale(x); C.set(x, plank(n), -n * W / 2, 0); for (const q of [5, n * W - 5]) cord(x, q - n * W / 2, 2, q - n * W / 2 + 5, -22 - d.v * 1.5); x.restore();
        }
      }
    };
  } };
if (typeof module !== 'undefined') module.exports = root.Shelves;
})(globalThis);
