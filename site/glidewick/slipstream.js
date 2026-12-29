// The slipstream ride: catch the wind behind a huge bird, let go as her wings come down, then get away as the sky falls to pieces.
// Rules first, then the pictures. Like every road here: no clock and no randomness, so the same presses always give the same ride.
(function (root) {
const { THINGS, DT, clamp, surf, addFlow, launch, perfect } = root.Core, ease = u => (u = clamp(u, 0, 1), u * u * (3 - 2 * u)), TAU = Math.PI * 2;
// Riding the wind. Hold to rise and let go to sink; the nearer the middle, the harder she pulls you along.
const R = { hold: -10.5, drop: 10.5, turn: 62, edge: 1.7, fill: .34, leak: .55, slow: 14, fast: 21, sling: 17.5, sweet: .12, good: .32, early: .7 };
// How each launch throws you: along, up.
const THROW = { perfect: [22.5, -33], good: [19, -19], soft: [17, -14] };

// ---- the wake: a long stretch of moving air. path(x) is its middle, half(x) how far it reaches above and below that.
THINGS.wake = {
  make: (it, x, top) => { const q = it[3], y0 = top + (q.dy || 0), end = x + q.w, rel = end - (q.tail || 0), env = v => ease((v - x - 10) / 30) * ease((rel - 52 - v) / 26);
    const path = v => { const u = v - x; return y0 + (q.rise || 0) * ease(u / (q.w - 20)) + env(v) * q.waves.reduce((a, [h, len, at]) => a + h * Math.sin((u / len + (at || 0)) * TAU), 0); };
    return { y: y0 + 46, h: 110, w: q.w, end, rel, path, half: v => q.half * (.75 + .25 * env(v)), gather: q.home ? 1e9 : rel - R.sling * 2.3, home: q.home, size: q.size, n: q.n }; },
  force(S, C, o, down, dt) {
    if (S.carry || S.x < o.x + 1 || S.x > o.rel - 30 || S.rode === o.id) return; const y = o.path(S.x) + 1;
    if (o.home) { if (S.y < y - 3) { S.plunge = Math.min((S.plunge || 0) + 26 * dt, 17); S.y += S.plunge * dt; return; } S.plunge = 0; } else if (S.y < y - o.half(S.x) * 1.3 && S.vy < 0) return;
    S.carry = { t: 'wake', i: o.id, wait: 1, pull: o.home ? .6 : 0, step: 0, y0: S.y - y, held: 0, armed: 0 }; S.vx = Math.max(S.vx, 13); S.rope = -1; S.swing = null; S.dash = 0; S.jumped = false; S.ev.push([o.home ? 'caught' : 'wakein', o.id]);
  },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, y = o.path(S.x) + 1, h = o.half(S.x), d = (S.y - y) / h, ad = Math.abs(d), into = S.x > o.gather;
    // Up and down. Outside the wind it nudges you back, so nobody is ever lost in it.
    if (into || o.home) { const k = into ? 9 : 5, own = into ? 0 : (down ? -4 : 4); S.vy += ((y - S.y) * k + own - S.vy) * Math.min(1, dt * 9); }
    else { const want = (down ? R.hold : R.drop) + (ad > 1 ? -Math.sign(d) * Math.min(15, (ad - 1) * 22) : 0); S.vy += clamp(want - S.vy, -R.turn * dt, R.turn * dt); }
    S.y += S.vy * dt; S.y = clamp(S.y, y - h * R.edge, y + h * R.edge);
    if (!into) c.pull = clamp(c.pull + (ad < 1 ? (1 - ad * ad * .8) * R.fill : -R.leak) * dt * (o.home ? 2 : 1), 0, 1);
    const out = ad > 1.08; if (ad > 1.4 && !c.out && S.x > o.x + 24) { c.out = 1; if (!into && !o.home) S.ev.push(['wakeout']); } if (ad < .95) c.out = 0;
    for (const at of [.34, .67, .98]) if (c.pull >= at && c.step < at) { c.step = at; addFlow(S, 2); S.ev.push(['feather', at > .9 ? 3 : at > .5 ? 2 : 1]); }
    const v = into ? R.sling : R.slow + (R.fast - R.slow) * c.pull * (out ? .7 : 1); S.vx += clamp(v - S.vx, -16 * dt, 13 * dt); S.x += S.vx * dt; S.s = S.vx; S.airT = 0; S.inv = Math.max(S.inv, into ? .1 : 0);
    if (into && !c.told) { c.told = 1; S.ev.push(['gather', (o.rel - S.x) / R.sling]); }
    if (o.home) { if (S.x > o.rel) { S.rode = o.id; launch(S, 14, -9); S.ev.push(['setdown']); } return; }
    if (!into) return; const T = (o.rel - S.x) / R.sling; if (down && T < 2) c.armed = 1;
    let how = ''; if (c.armed && !down) { if (Math.abs(T) <= R.sweet) how = 'perfect'; else if (Math.abs(T) <= R.good) how = 'good'; else if (T > 0 && T < R.early) how = 'soft'; else if (T > 0) c.armed = 0; } if (!how && T < -R.good) how = 'soft'; if (!how) return;
    const q = THROW[how]; S.rode = o.id; S.slung = (S.slung || 0) * 4 + ({ soft: 1, good: 2, perfect: 3 })[how]; S.late = T; launch(S, q[0], q[1]); addFlow(S, how === 'perfect' ? 6 : how === 'good' ? 2 : 0); S.ev.push([how === 'soft' ? 'slingsoft' : 'sling', how, T]); if (how === 'perfect') S.sweet++;
  },
  hint: (S, C) => { const o = C.items[S.carry.i]; return S.x > o.gather ? S.x < o.rel : S.y > o.path(S.x + 1.6) + 1; }
};

// ---- the road
// The one switch for the bridges that come and go. Off, an ordinary gap or firm ground of the same length takes the place of each, so times stay comparable.
const BRIDGES = true, span = (w, at, len, firm) => BRIDGES ? root.Blink.span(w, len, at) : firm ? w.g(len, 0) : w.gap(len, 0);
const w1 = { w: 176, tail: 32, dy: -5, rise: -3, half: 4.6, size: .42, n: 1, waves: [[4.4, 74, 0]] };
const w2 = { w: 306, tail: 26, dy: -4, rise: -34, half: 4.9, size: 1, n: 2, waves: [[6.8, 84, .5], [2.8, 43, .1]] };
const w3 = { w: 164, tail: 20, dy: 25, rise: -56, half: 6, size: 1, n: 3, home: 1, waves: [[2.6, 70, 0]] };
const SIX = [[8, 3], [4, 8], [7, 3], [3, 8], [6, 3], [2, 20]];
function write(w) {
  // Dusk, and the birds are leaving.
  w.shot(0, 60, { zoom: 5, up: 1 }).g(10, 1).g(22, 6, .3, [['row', 4, 8]]).g(12, 1, 0, [['line', 10, .5], ['beacon', 1]]).gap(9.5, 0).g(22, 4, 0, [['light', 8, 1.4], ['bramble', 15, 1.5], ['line', 11.8, .15]]).g(11, 0, 0, [['line', 9.4, .7]]);
  w.shot(-26, 200, { zoom: 13, up: 2 }).gap(148, 8, [['wake', 4, 0, w1], ['light', 74, 9.6]], { tag: 'y' });
  w.g(34, 4, 0, [['beacon', 14], ['row', 20, 6]]).g(10, 1, 0, [['line', 8.3, .4]]).gap(8, 0).g(22, 2, 0, [['bramble', 10, 1.5], ['line', 6.8, .15], ['light', 16, 1.4]]).g(36, 0, 0, [['row', 6, 8], ['beacon', 23]]);
  // One bridge that comes and goes, with room to watch it first.
  w.shot(-16, 34, { zoom: 8, up: 0 }); span(w, 0, 8).g(36, 1, 0, [['row', 8, 6], ['line', 34.3, .7]]);
  // The mother.
  w.shot(-44, 334, { zoom: 19, up: 1 }).gap(298, -22, [['wake', 4, 0, w2]], { tag: 'land' });
  // Where the launch puts you: high for a perfect one, low for the rest.
  w.ledge(32, -20, 56, 5, [['row', 3, 26], ['light', 14, 1.4], ['light', 26, 1.4], ['light', 38, 1.4]], { look: 'swift', belt: 6 });
  w.shot(-18, 74, { zoom: 14, up: -1 }).g(58, 3, 0, [['beacon', 44], ['row', 30, 6]]);
  // Everything after this falls.
  w.g(26, 2, 0, [['row', 6, 6], ['line', 24, .4]]);
  w.gap(6, 0, [], { look: 'planks', tag: 'planks', belt: 1.5 }).g(15, .5, 0, [['line', 13.4, .22]]).gap(6.5, 0, [], { look: 'planks', belt: 1.5 }).g(14, 0, 0, [['light', 7, 3.2], ['line', 12.4, .22]]).gap(6.5, 0, [], { look: 'planks', belt: 1.5 }).g(12, -.5, 0, [['line', 10.4, .3]]);
  w.shot(-6, 76, { zoom: 9, up: 1 }).gap(7, 1, [], { lean: 'throw', belt: 2 }).g(38, 0, 0, [['beacon', 7], ['row', 12, 8]]);
  w.gap(17, 2, [['light', 9, 8.5]], { look: 'tower', belt: 2 }).g(33, 0, 0, [['row', 8, 6]]).gap(3, 0, [], { lean: 'stay', belt: 2 }).g(24, 2, 0, [['beacon', 7]]);
  // Six more, in pairs with only a stone between them. The two of a pair take turns, so one jump has to land on a bridge that is there.
  w.shot(-14, 118, { zoom: 12, up: 1 }); SIX.forEach(([at, deck], i) => span(w, at, 9, i % 2).g(deck, 0, 0, i === 5 ? [['line', 18.2, .5]] : i % 2 ? [['beacon', 3]] : []));
  w.shot(0, 74, { zoom: 8, up: 0 }).gap(9, 0, [], { lean: 'sink', belt: 2 }).g(40, 0, 0, [['row', 6, 5], ['bramble', 22, 1.7, 1.4, 1], ['line', 37.8, 9]]).gap(13, 4, [['light', 6.5, -6]], { lean: 'stay', belt: 2.5 });
  w.g(46, 2, 0, [['beacon', 8], ['bramble', 21, 1.7, 1.4, 1], ['light', 28, 1.4], ['bramble', 35, 1.7, 1.4, 1], ['line', 44, .3]]);
  for (let i = 0; i < 4; i++) w.gap(7, i % 2 ? -1 : 1, [], { frail: .8, lean: 'stay', belt: 2.5 }).g(10, 0, 0, [['line', 8.4, .28]]);
  w.shot(-4, 60, { zoom: 9, up: 1 }).gap(8, 1, [], { lean: 'seesaw', belt: 3 }).g(44, 0, 0, [['beacon', 6], ['row', 12, 9], ['gust', 41, 20, 16]]);
  w.shot(0, 192, { zoom: 19, up: -1 }).gap(166, -14, [['wake', 6, 0, w3]], { tag: 'home' }).g(16, 1, 0, [['row', 3, 5]]).g(64, 1, 0);
}
// How each falling island moves, from where you are on it (u: 0 at its near edge, 1 at the far one): [lean, sink]. Lean above 0 is downhill.
const LEAN = { stay: () => [0, 0], throw: u => [.3 * ease(u / .4) - .66 * ease((u - .42) / .5), 0], sink: u => [.04 * ease(u * 2), 7 * Math.max(0, u - .22) / .78], seesaw: u => [-.3 * ease(u / .3) + .62 * ease((u - .36) / .4) - .5 * ease((u - .8) / .2), 0] };
function shape(C) {
  C.slip = 1; const by = t => C.pieces.find(p => p.tag === t), wakes = C.items.filter(o => o.t === 'wake').sort((a, b) => a.x - b.x), [a, b, c] = wakes, land = by('land'), planks = by('planks'), home = by('home');
  C.wakes = wakes; C.pieces.forEach((p, i) => { p.i = i; });
  for (const p of C.pieces) if (p.lean) { const f = LEAN[p.lean], len = p.x1 - p.x0, mid = (p.x0 + p.x1) / 2; p.tip = px => { const [k, dy] = f(clamp((px - p.x0) / len, 0, 1)), past = Math.max(0, px - p.x1 - 3); return [k + past * .012, dy + past * past * .05, mid]; }; p.bend = (x, px) => { const q = p.tip(px); return q[1] + q[0] * (x - mid); }; }
  for (const o of C.items) { const p = C.pieces.find(p => p.tip && p.main && o.x > p.x0 && o.x < p.x1); if (p && o.t !== 'wake' && o.t !== 'draft') { o.y += p.bend(o.x, o.x); o.on = p; } }
  // Sparks down the middle of the wind, in runs, so the line to ride is always in sight.
  for (const o of wakes) for (let x = o.x + 12, n = 0; x < Math.min(o.rel, o.gather) - 4; x += 2.6, n++) if (n % 9 < 7) C.items.push({ t: 'mote', x, y: o.path(x) + .2 });
  // Broken pieces of sky, always out at the rim of the wind. The middle is safe.
  for (const [u, s] of [[.3, -1], [.43, 1], [.56, -1], [.68, 1]]) { const x = b.x + b.w * u; C.items.push({ t: 'burr', x, y: b.path(x) + s * b.half(x) * 1.3, r: 1.15, sky: 1 }); }
  for (const u of [.36, .62]) { const x = b.x + b.w * u; C.items.push({ t: 'light', x, y: b.path(x) - .5 }); }
  if (root.Art) for (const p of C.pieces) if (p.main && p.look !== 'planks' && p.look !== 'tower' && !p.blink && p.x0 > b.rel && p.x1 < c.x + 4) p.eat = (g, S) => root.Art.slipEat(p)(g, S);
  // Holes that open in the bridge ahead of you.
  C.holes = []; const ps = C.pieces.filter(p => p.look === 'planks'); for (let i = 0; i + 1 < ps.length; i++) C.holes.push([ps[i].x1, ps[i + 1].x0, ps[i].ys.at(-1)]);
  const tower = C.pieces.find(p => p.look === 'tower'), leans = C.pieces.filter(p => p.lean && p.lean !== 'stay'), last = leans.at(-1);
  C.at = { young: a.x, off1: a.rel, great: b.x, gather1: a.gather, gather2: b.gather, off2: b.rel, crack: b.rel + 30, fall: planks.x0 - 24, drop: last.x1, catch: c.x, home: c.rel };
  C.cues = [[C.at.great - 30, 'coming'], [C.at.crack, 'skycrack'], [planks.x0 + 3, 'bridgefall'], ...C.holes.map(h => [h[0] - 13, 'bridgefall']), ...leans.map(p => [p.x0 + 5, 'tilt']), [tower.x0 - 30, 'topple'], [tower.x0 - 9, 'thud'], ...C.items.filter(o => o.t === 'bramble' && o.k === 1).map(o => [o.x - 12, 'thud'])].sort((p, q) => p[0] - q[0]);
  // Where falling begins to count, with the wind and the moving islands allowed for.
  C.main = C.main.map((v, i) => { const q = i * 2, o = wakes.find(o => q > o.x - 2 && q < o.rel + 6 && !C.pieces.some(p => p.main && q >= p.x0 && q <= p.x1)); if (o) return o.path(q) + (o.home ? 13 : 8); const p = C.pieces.find(p => p.main && q >= p.x0 && q <= p.x1); return p && p.bend ? v + p.bend(q, q) : v; });
  for (let q = Math.ceil(C.at.drop / 2) * 2; q < c.x + 30; q += 2) C.main[q / 2] = c.path(Math.max(q, c.x)) + 13;
  C.tick = tick; root.Blink.on(C); if (BRIDGES) { C.at.blink = C.blinks[1].x0; C.cues.push([C.blinks[0].x0 - 28, 'blinks'], [C.at.blink - 24, 'blinks2']); C.cues.sort((p, q) => p[0] - q[0]); } C.draws = draws;
}
shape.notes = C => { C.motes = C.items.filter(o => o.t === 'mote').length; };
function tick(S, C) { const x = S.x, was = S.cue == null ? x : S.cue; if (x > was && x - was < 4) for (const [at, e] of C.cues) if (at > was && at <= x) S.ev.push([e, at]); S.cue = x; if (S.rode != null && S.mode === 'back') S.rode = null; }
// Which part of the ride this is, for the music: see slip-music.js. The second number is how far on, or how well.
function stage(S, C) { const q = C.at, x = S.x, c = S.carry; if (x < q.young + 2) return [0, x / q.young]; if (x < q.off1 && c) return x > q.gather1 ? [4, 0] : [1, c.pull]; if (x < q.off1) return [1, 0]; if (x < q.great + 3) return [2, clamp((x - q.off1) / (q.great - q.off1), 0, 1)]; if (x < q.off2 + 6 && c) return x > q.gather2 ? [4, 1] : [3, Math.max(c.pull * .7, (x - q.great) / (q.off2 - q.great))]; if (x < q.off2) return [3, 0]; if (x < q.fall && !(S.on >= 0)) return [5, clamp((x - q.off2) / 50, 0, 1)]; if (x < q.drop + 1) return [6, clamp((x - q.off2 - 40) / (q.drop - q.off2 - 40), 0, 1)]; if (x < q.home && !c) return [7, 0]; if (x < q.home + 8) return [8, clamp((x - q.catch) / (q.home - q.catch), 0, 1)]; return [9, 0]; }
let draws = null;
root.Courses.play({ id: 'slip', name: 'The Slipstream', line: '', theme: 211, song: 'slip', bpm: 132, swift: 94, rush: 1.2, card: '' }, write, shape);
root.Slip = { R, THROW, LEAN, stage };
if (!root.document) return;

// ---- pictures
const A = root.Art, { disc, halo, poly, leaf, mix, CREAM, INK, LIGHT } = A;
A.special[211] = { name: 'slip', sky: ['#1a1258', '#5a2a9c', '#d8508f', '#ffa07a'], sun: [.74, .42, 60, '#ffe3b0'], far: ['#a8508f', '#6a3390', '#3c2070'], mist: '#ff9fa8', grass: '#17b8a8', lip: '#b8fff0', soil: '#43257f', deep: '#231355', leaf: ['#ff6f7a', '#ffb84f', '#2391b8'], bloom: '#ffd23f', style: 'ruins', stars: 1 };
const DAWN = ['#fff7c8', '#ffd24f', '#ff8f4a'];
// Where she is. She sweeps in as you near the edge, holds just ahead while you ride, and leaves as you are thrown clear.
function bird(S, C) {
  const x = S.x; for (const o of C.wakes) { const from = o.home ? C.at.drop - 4 : o.x - (o.size < .7 ? 52 : 46); if (x < from || x > o.rel + (o.home ? 60 : 90)) continue;
    const c = S.carry && S.carry.i === o.id ? S.carry : null, pull = c ? c.pull : 0, tail = (o.size < .7 ? 8 : 9.5) - 2.6 * pull, into = clamp((o.x + 4 - x) / (o.x + 4 - from), 0, 1), past = Math.max(0, x - o.rel), e = into * into; let tx = x + tail, ty = o.path(Math.min(tx, o.rel + 30)), tilt = clamp((o.path(Math.min(tx + 9, o.rel + 30)) - o.path(Math.min(tx - 5, o.rel + 30))) / 14, -.5, .5) * .7;
    if (o.home) { const u = clamp((o.x + 26 - x) / (o.x + 26 - from), 0, 1); ty += u * u * 40; tx -= u * 26; tilt -= u * .35; } else if (o.size < .7) { tx -= e * 74; ty -= Math.sin(into * Math.PI) * 9 + e * 15; } else { tx += e * 10; ty += e * 46 + into * 3; tilt -= into * .5; }
    if (past) { const k = past / 60; tx += past * .55 + k * k * 30; ty -= k * k * 46 + past * (o.home ? .1 : .14); tilt -= Math.min(.4, k * .4); }
    return { o, x: tx, y: ty, tilt, pull: c ? Math.max(pull, x > o.gather ? 1 : 0) : past ? 1 - Math.min(1, past / 30) : 0, near: c ? 1 - Math.min(1, Math.abs(S.y - 1 - o.path(x)) / o.half(x)) : 0, on: !!c, T: x > o.gather && c ? (o.rel - x) / R.sling : null }; }
  return null;
}
// Her wings keep the beat of the music, and always come down as you should let go.
let flap = 0, lastT = 0; function wings(b, time) {
  const dt = clamp(time - lastT, 0, .05); lastT = time; const q = root.Sound && Sound.slipBeat && Sound.slipBeat(), per = b.o.size < .7 ? 2 : 4, len = b.o.size < .7 ? .95 : 1.45; let want = q ? (q.beat / per) % 1 : time / 1.8 % 1; if (b.T != null) want = ((.5 - b.T / len) % 1 + 1) % 1; let d = want - flap; d -= Math.round(d); flap = (flap + dt / 1.8 + (d - dt / 1.8) * Math.min(1, dt * 9) + 1) % 1; if (b.T != null && b.T < .4) flap = want; return flap;
}
const lite = () => !!(root.Feel && root.Feel.lite);
function behind(g, S, C, time) {
  if (!C.slip) return; for (const h of C.holes) hole(g, h, S.x, time); const b = bird(S, C); if (!b) { skein(g, S, C, time); crumbs(g, S, C, time); return; } crumbs(g, S, C, time); const o = b.o, f = wings(b, time);
  if (root.Halcyon) { if (S.x > o.x - 34 && S.x < o.rel + 1) { const pts = [], from = Math.max(o.x - 2, S.x - 15), to = b.x; for (let i = 0; i <= 16; i++) { const x = from + (to - from) * i / 16; pts.push([x, o.path(x) + (b.on || x < o.x + 30 ? 0 : 0), o.half(x) * (b.on ? 1 : .7)]); } if (to > from + 6) root.Halcyon.wake(g, pts, { time, pull: b.pull, near: b.near, lite: lite() }); }
    root.Halcyon.draw(g, b.x, b.y, { time, flap: f, tilt: b.tilt, size: o.size, pull: b.pull, front: false, lite: lite() }); }
}
function front(g, S, C, time) {
  if (!C.slip) return; const b = bird(S, C); if (b && root.Halcyon) root.Halcyon.draw(g, b.x, b.y, { time, flap, tilt: b.tilt, size: b.o.size, pull: b.pull, front: true, lite: lite() });
  // The ring closes on you. Let go as it touches.
  if (b && b.T != null && b.T > -R.good) { const T = b.T, y = S.y - 1.3, r = 1.9 + Math.max(0, T) * 4.6, hot = Math.abs(T) < R.sweet * 1.5; g.lineWidth = .3; g.strokeStyle = INK; g.globalAlpha = .55; g.beginPath(); g.arc(S.x, y, 2.05, 0, TAU); g.stroke(); g.globalAlpha = 1; g.strokeStyle = hot ? '#ffffff' : LIGHT; g.lineWidth = hot ? .75 : .42; g.beginPath(); g.arc(S.x, y, r, 0, TAU); g.stroke(); g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); g.arc(S.x, y, 1.9, 0, TAU); g.stroke();
    g.font = "400 1.9px 'Bowlby One', Impact, sans-serif"; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = .5; g.strokeStyle = INK; const word = T > .22 ? S.carry && S.down ? 'Keep holding' : 'Hold' : 'Let go!'; g.strokeText(word, S.x, y + 5.6); g.fillStyle = T > .22 ? CREAM : LIGHT; g.fillText(word, S.x, y + 5.6); }
  if (b && b.o.size === 1 && !b.o.home) for (const o of C.items) if (o.sky && !S.got[o.id] && o.x > S.x && o.x < S.x + 50) draws.burr(g, o, S, null, time);
  debris(g, S, C, time);
}
// Far-off birds on their way, over the first island.
function skein(g, S, C, time) { if (!root.Halcyon || !root.Halcyon.far || S.x > C.at.young) return; for (let i = 0; i < 7; i++) { const k = i - 3, x = 34 + S.x * .72 + time * 1.4 - Math.abs(k) * 4.2, y = surf(C.pieces[0], 1, 1) - 9 - k * 1.1 + Math.abs(k) * .4; root.Halcyon.far(g, x, y, 1.5 - Math.abs(k) * .12, time + i * .3, '#2a1660'); } }
// Planks: the bridge as it was, until you are nearly on it.
// From the moment the sky cracks, the ground breaks away a few steps behind you, and that is what you are running from.
const STEP = 2.3, BACK = 5.2, edge = px => Math.floor((px - BACK) / STEP) * STEP;
A.slipEat = p => (g, S) => { const e = edge(S.x); if (e <= p.x0) return; const y = A.yAt(p, clamp(e, p.x0, p.x1)); g.beginPath(); g.moveTo(e + .3, y - 40); g.lineTo(e + .3, y - .2); for (let i = 0; i < 8; i++) g.lineTo(e + (i % 2 ? 1.5 : -.2) + i * .5, y + .9 + i * 1.7); g.lineTo(e + 6, y + 60); g.lineTo(p.x1 + 40, y + 60); g.lineTo(p.x1 + 40, y - 40); g.closePath(); g.clip(); };
function crumbs(g, S, C, time) { const px = S.x, e = edge(px); if (px < C.at.crack || px > C.at.catch + 20) return; const t = A.th(C.theme), n = lite() ? 5 : 8; for (let i = 1; i <= n; i++) { const x0 = e - (i - 1) * STEP - STEP, x = x0 + STEP / 2, p = C.pieces.find(p => p.eat && x > p.x0 && x < p.x1 + .5); if (!p) continue; const d = px - BACK - x0 - STEP, y = A.yAt(p, clamp(x, p.x0, p.x1)) + (p.tip ? p.bend(x, px) : 0) + d * d * .085, k = Math.round(x0 / STEP), a = d * (k % 2 ? .05 : -.07), h = 3 + (k * 7 % 5) * .7; g.save(); g.translate(x, y); g.rotate(a); poly(g, [[-1.25, -.1], [1.25, -.1], [1, h * .6], [.1, h + .4], [-.9, h * .7]], INK); poly(g, [[-1.05, .1], [1.05, .1], [.8, h * .55], [.1, h], [-.75, h * .62]], t.soil); g.fillStyle = t.grass; g.fillRect(-1.15, -.1, 2.3, .62); g.fillStyle = t.lip; g.fillRect(-1.15, -.1, 2.3, .2); g.restore(); if (i < 3 && d < 5) { g.globalAlpha = .5 * (1 - d / 5); g.fillStyle = CREAM; g.beginPath(); g.arc(x + .5, y - .3, .5 + d * .35, 0, TAU); g.arc(x - .8, y + .4, .4 + d * .25, 0, TAU); g.fill(); g.globalAlpha = 1; } } }
function hole(g, h, px, time) { const [a, b, y] = h; for (let x = a + .5, i = 0; x < b; x += 1.3, i++) { const d = px - (a - 13) - i * .5, sh = d > -7 && d < 0 ? Math.sin(time * 70 + i) * .09 : 0; if (d > 22) continue; const f = Math.max(0, d); plank(g, x + sh, y + sh + f * f * .11, f * (i % 2 ? .16 : -.13)); } }
function plank(g, x, y, a) { g.save(); g.translate(x, y + .3); g.rotate(a); g.fillStyle = INK; g.fillRect(-.66, -.42, 1.32, .95); g.fillStyle = '#c8783c'; g.fillRect(-.52, -.3, 1.04, .62); g.fillStyle = '#ffc27a'; g.fillRect(-.52, -.3, 1.04, .2); g.restore(); }
A.PIECE.planks = { draw(g, p, t, time, S, vx0, vx1) { const px = S.x, posts = [p.x0 + .4, p.x1 - .4]; g.strokeStyle = '#e8b27a'; g.lineWidth = .16; for (let x = Math.max(p.x0, px - 1.5); x < p.x1 - .5; x += 4) { g.beginPath(); g.moveTo(x, A.yAt(p, x) - 2.3); g.quadraticCurveTo(x + 2, A.yAt(p, x) - 1.5, x + 4, A.yAt(p, Math.min(p.x1, x + 4)) - 2.3); g.stroke(); }
  for (let x = p.x0 + .6, i = 0; x < p.x1; x += 1.3, i++) { if (x < vx0 - 2 || x > vx1 + 2) continue; const d = Math.max(0, px - x - 2.2); if (d > 16) continue; plank(g, x, A.yAt(p, x) + d * d * .13, d * (i % 2 ? .15 : -.19)); }
  for (const x of posts) { const d = Math.max(0, px - x - 3); if (d > 16) continue; const y = A.yAt(p, x) + d * d * .13; g.strokeStyle = INK; g.lineWidth = .55; g.beginPath(); g.moveTo(x, y + .4); g.lineTo(x, y - 2.7); g.stroke(); disc(g, x, y - 2.8, .4, LIGHT); } } };
// A bell tower on the far bank comes down across the gap, and is your road.
A.PIECE.tower = { draw(g, p, t, time, S) { const px = S.x, u = clamp((px - p.x0 + 32) / 23, 0, 1), d = px - (p.x0 - 9), rock = d > 0 && d < 12 ? Math.sin(d * 2.4) * .02 * (1 - d / 12) : 0, past = Math.max(0, px - p.x1 - 2), a = Math.PI / 2 * (1 - u * u) + rock, L = p.x1 - p.x0 + 1.2, y = p.ys[0]; g.save(); g.translate(p.x1 + 1, y + past * past * .06); g.rotate(a - past * .02);
  // Lying down: its left wall is the road, its top points at you.
  const D = 6.4; g.fillStyle = INK; g.fillRect(-L - .3, -.1, L + 2.3, D + .6); g.fillStyle = '#6a3f9c'; g.fillRect(-L, .15, L + 2, D); g.fillStyle = '#8a58bd'; g.fillRect(-L, .15, L + 2, 1.5); g.fillStyle = t.lip; g.fillRect(-L, -.08, L + 2, .34);
  g.fillStyle = '#4c2a7c'; for (let i = 0; i < 7; i++) g.fillRect(-L + 3 + i * 4.4, 2.2 + (i % 2) * 1.7, 2.6, .7); for (let i = 0; i < 4; i++) { const x = -L + 6 + i * 7; g.fillStyle = INK; g.beginPath(); g.arc(x, 4, 1.05, Math.PI / 2, Math.PI * 1.5); g.lineTo(x + 1.5, 2.95); g.lineTo(x + 1.5, 5.05); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.arc(x, 4, .78, Math.PI / 2, Math.PI * 1.5); g.lineTo(x + 1.25, 3.22); g.lineTo(x + 1.25, 4.78); g.fill(); }
  poly(g, [[-L + .2, .8], [-L - 2.9, D / 2 + .6], [-L + .2, D + .6]], INK); poly(g, [[-L, 1.3], [-L - 2.2, D / 2 + .6], [-L, D]], '#ff6f7a'); poly(g, [[-L, 1.3], [-L - 2.2, D / 2 + .6], [-L, D * .5]], '#ff9f8a'); disc(g, -L - 2.7, D / 2 + .6, .42, LIGHT); g.restore();
  if (d > 0 && d < 16) for (let i = 0; i < 12; i++) { const k = d / 16, X = p.x0 + (i * 7.3 % 1 + i) * 2.6; g.globalAlpha = (1 - k) * .5; disc(g, X + (i % 2 ? 1 : -1) * k * 3, y + .4 - k * (1.5 + i % 3), .8 + k * 1.6, CREAM); } g.globalAlpha = 1; } };
// Falling stone: a lump of somebody's wall, red hot where it broke.
const stone = (g, r, k) => { const pts = [[-1.1, .1], [-.95, -.8], [-.2, -1.25], [.7, -1.05], [1.15, -.3], [1, .35], [.1, .5], [-.7, .45]]; poly(g, pts.map(p => [p[0] * r * 1.22, p[1] * r * 1.22]), CREAM); poly(g, pts.map(p => [p[0] * r, p[1] * r]), '#e8304a'); poly(g, pts.map(p => [p[0] * r * .72 + .08, p[1] * r * .72 + .05]), '#8f1238'); g.strokeStyle = '#ffb13c'; g.lineWidth = .14 * r; g.beginPath(); g.moveTo(-.7 * r, -.4 * r); g.lineTo(-.1 * r, -.2 * r); g.lineTo(.1 * r, -.75 * r); g.moveTo(-.1 * r, -.2 * r); g.lineTo(.6 * r, .1 * r); g.stroke(); };
draws = { wake() {}, bramble(g, o, S, t, time, got) { g.save(); g.translate(o.x, o.y - (o.k ? .55 : .5)); if (o.k === 1) stone(g, 1.05); else stone(g, .92); g.restore(); }, burr(g, o, S, t, time, got) { g.save(); g.translate(o.x, o.y + Math.sin(time * 2 + o.x) * .2); halo(g, 0, 0, 3, '#ff4060', .5); g.rotate(time * 1.4 + o.x); g.translate(0, .35); stone(g, 1.25); g.restore(); } };
C0(); function C0() { const c = root.Courses.PLAYED.slip; if (Array.isArray(c)) { const f = c[2], g2 = C => { f(C); C.draws = draws; }; g2.notes = f.notes; c[2] = g2; } }
// Pieces of islands going down all round, near and far, worked out from the time so nothing is kept.
const how = (S, C) => C.slip ? clamp((S.x - C.at.crack) / (C.at.drop - C.at.crack), 0, 1) : 0, still = (S, C) => S.x > C.at.home - 60 ? clamp((C.at.home - S.x) / 60, 0, 1) : 1;
function debris(g, S, C, time) { const k = S.x > C.at.crack ? (.35 + how(S, C) * .65) * still(S, C) : 0; if (k <= 0) return; const n = Math.round((lite() ? 7 : 16) * k), t = A.th(C.theme); for (let i = 0; i < n; i++) { const u = (time * (.28 + i % 5 * .06) + i * .381) % 1, X = S.x - 18 + (i * 17.3 + Math.floor(time * (.28 + i % 5 * .06) + i * .381) * 7.7) % 78, y = S.y - 24 + u * 52, r = .35 + (i * 7 % 5) * .17; if (Math.hypot(X - S.x, y - S.y) < 4.5) continue; g.save(); g.translate(X, y); g.rotate(time * (1 + i % 3) + i); g.globalAlpha = .9; poly(g, [[-r, -r * .5], [r * .3, -r], [r, r * .2], [-r * .1, r]], i % 3 ? t.soil : t.grass); poly(g, [[-r, -r * .5], [r * .3, -r], [0, 0]], i % 3 ? t.far[0] : t.lip); g.restore(); } g.globalAlpha = 1; }
// ---- the sky itself: painted glass that cracks from where you were thrown, and falls out a pane at a time. There is morning behind it.
const PANES = (() => { const r = A.rnd(77), out = [], nx = 8, ny = 4, pt = (i, j) => { const q = A.rnd(i * 91 + j * 37 + 11); q(); return [(i + (i > 0 && i < nx ? (q() - .5) * .75 : 0)) / nx, (j + (j > 0 && j < ny ? (q() - .5) * .75 : 0)) / ny * .92]; }; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); for (const p of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { const x = (p[0][0] + p[1][0] + p[2][0]) / 3, y = (p[0][1] + p[1][1] + p[2][1]) / 3; out.push({ p, x, y, crack: Math.hypot(x - .56, (y - .2) * .6) * .5, at: .1 + Math.hypot(x - .56, (y - .22) * .7) * .95 + r() * .34, s: r() < .5 ? -1 : 1 }); } } return out; })();
let shine = null, gone = 0;
function sky(g, W, H, time, S, C) {
  if (!C.slip || S.x < C.at.crack) { gone = 0; return; } const h = how(S, C), all = S.x > C.at.catch + 20 ? clamp((S.x - C.at.catch - 20) / 90, 0, 1) : 0, k = h * .92 + all * .9; if (!shine || shine.H !== H) { shine = g.createLinearGradient(0, 0, 0, H * .95); DAWN.forEach((c, i) => shine.addColorStop(i / 2, c)); shine.H = H; }
  const f = Math.min(1, (S.x - C.at.crack) / 26), beat = root.Sound && Sound.pulse ? Sound.pulse() : 0, X = p => p[0] * W, Y = p => p[1] * H; g.fillStyle = shine; g.beginPath(); for (const q of PANES) if (k > q.at) { g.moveTo(X(q.p[0]), Y(q.p[0])); g.lineTo(X(q.p[1]), Y(q.p[1])); g.lineTo(X(q.p[2]), Y(q.p[2])); g.closePath(); } g.fill();
  g.lineJoin = 'round'; g.beginPath(); for (const q of PANES) if (f > q.crack && k < q.at) { g.moveTo(X(q.p[0]), Y(q.p[0])); g.lineTo(X(q.p[1]), Y(q.p[1])); g.lineTo(X(q.p[2]), Y(q.p[2])); g.closePath(); } const fresh = clamp(1 - (S.x - C.at.crack - 26) / 40, 0, 1); g.globalAlpha = (.14 + fresh * .16) + beat * .16; g.strokeStyle = '#ffd24f'; g.lineWidth = 7 * W / 750; g.stroke(); g.globalAlpha = .42 + fresh * .5; g.strokeStyle = '#ffe9a8'; g.lineWidth = (1.3 + fresh * .7) * W / 750; g.stroke(); g.globalAlpha = 1;
  // The panes on their way down.
  for (const q of PANES) { const d = (k - q.at) * 14; if (d <= 0 || d > 1.6) continue; const cx = q.x * W, cy = q.y * H; g.save(); g.translate(cx + q.s * d * 16, cy + d * d * H * .55); g.rotate(q.s * d * .7); const z = 1 + d * .25; g.scale(z * Math.max(.25, Math.cos(d * 1.6)), z); g.fillStyle = q.y < .35 ? '#5a3bb0' : q.y < .6 ? '#a8479c' : '#ea6f8c'; g.beginPath(); for (const p of q.p) g.lineTo(X(p) - cx, Y(p) - cy); g.closePath(); g.fill(); g.strokeStyle = '#fff6de'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
}
// Once the last pane has gone, the whole ride is in morning light.
function light(g, W, H, S, C) { if (!C.slip) return; const u = clamp((S.x - C.at.catch - 40) / 90, 0, 1), snap = S.x > C.at.crack && S.x < C.at.crack + 9 ? 1 - (S.x - C.at.crack) / 9 : 0; if (u > 0) { g.globalAlpha = u * .2; g.fillStyle = '#ffd98a'; g.fillRect(0, 0, W, H); } if (snap > 0) { g.globalAlpha = snap * .55; g.fillStyle = '#fffbe0'; g.fillRect(0, 0, W, H); } g.globalAlpha = 1; }
// The camera stands back and puts you to the left, so all of her fits.
const lead = (S, C) => { if (!C.slip) return 0; const b = bird(S, C); if (!b) return 0; const o = b.o, u = ease((S.x - o.x + 40) / 36) * (1 - ease((S.x - o.rel) / 34)); return -.17 * u; };
// ---- what is said, felt and heard beyond the usual
const TEAL = '#5ff0d8', HOT = '#ff9d9d', GAIN = ['', 'Faster', 'Faster still', 'Full wind!'];
function on(e, S, C, q) {
  const [k, a, b] = e, t = q.time, bang = (v, ms) => { q.shake(v); q.buzz(ms); };
  switch (k) {
    case 'wakein': q.ring(S.x, S.y - 1, 6, TEAL, t, 1); q.puff(S.x, S.y - 1, 16, '#ffffff', 7, 1); q.punch(.9); q.buzz(18); if (a === C.wakes[0].id) q.say('Stay in the wind behind her', 2.6); else q.say('Now her mother. Hold on!', 2.6); break;
    case 'wakeout': q.note('Out of the wind', HOT); break;
    case 'feather': q.note(GAIN[a], a === 3 ? LIGHT : TEAL); q.ring(S.x, S.y - 1, 3 + a * 2, a === 3 ? LIGHT : TEAL, t, 1); q.punch(.3 * a); q.buzz(8 + a * 4); break;
    case 'gather': if (S.down && !q.save.taught.sling || C.items[S.carry.i].n === 2) q.say('Hold. Let go as the ring touches you', 2.2); q.punch(-.8); q.buzz(14); break;
    case 'sling': q.ring(S.x, S.y - 1, 9, '#ffffff', t, 1); q.ring(S.x, S.y - 1, 14, LIGHT, t, 1); q.puff(S.x, S.y - 1, 40, a === 'perfect' ? LIGHT : '#ffffff', 13, 2, .4); q.punch(2); bang(a === 'perfect' ? .35 : .2, a === 'perfect' ? [20, 30, 60] : 30); q.banner(a === 'perfect' ? 'Perfect launch!' : 'Launch!', a === 'perfect' ? '' : b > 0 ? 'A touch early' : 'A touch late'); break;
    case 'slingsoft': q.puff(S.x, S.y - 1, 14, '#ffffff', 6, 2); q.buzz(14); q.say(b > 0 ? 'Too soon. Let go as the ring touches you' : 'Too late. Let go as the ring touches you', 2.6); break;
    case 'coming': q.say('Something huge is coming', 2.6); q.shake(.25); q.buzz([30, 60, 30]); break;
    case 'skycrack': q.say('The sky is breaking. Run!', 3); bang(.7, [60, 40, 90]); break;
    case 'blinks': q.say('This bridge comes and goes. Jump if it is gone', 3, true); break;
    case 'blinks2': q.say('Six more. Watch the lamps', 2.4); break;
    case 'bridgefall': bang(.25, 20); break;
    case 'tilt': bang(.4, [25, 30, 25]); break;
    case 'topple': q.say('Land on the bell tower!', 2.4); bang(.3, 25); break;
    case 'thud': q.puff(a + 12, C.items.find(o => o.t === 'bramble' && Math.abs(o.x - a - 12) < 1) ? S.y : S.y, 14, '#ffb13c', 7, 3, .36); bang(.35, 30); break;
    case 'caught': q.banner('She came back!', ''); q.ring(S.x, S.y - 1, 12, LIGHT, t, 1); q.puff(S.x, S.y - 1, 50, '#ffffff', 12, 2, .42); bang(.3, [40, 40, 90]); break;
    case 'setdown': q.puff(S.x, S.y - 1, 16, LIGHT, 7, 2); break;
  }
}
// The two things to learn, each shown once with the ride held still: [what is remembered, what is said].
function teach(S, C, save, down) { const c = S.carry; if (!c || S.mode !== 'run') return null; const o = C.items[c.i]; if (!save.taught.wake && o.n === 1 && !down && S.y > o.path(S.x) + 2.2 && S.x > o.x + 6) return ['wake', 'Hold to rise. Let go to sink']; if (!save.taught.sling && o.n === 1 && S.x > o.gather + 3 && S.x < o.gather + 16 && !down) return ['sling', 'Hold until the ring closes, then let go']; return null; }
Object.assign(root.Slip, { on, teach, bird, behind, front, sky, light, lead, how, PANES });
})(globalThis);
