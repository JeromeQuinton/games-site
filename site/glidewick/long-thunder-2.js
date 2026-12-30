// Thunderworks, two second halves: the inside of the clock, and the hall turned over. x, y and the words are those of courses.js.
(function (root) {
const { Long, Drift, Core } = root, { THINGS, clamp, launch, addFlow, perfect, surf, DT } = Core, { ease } = Drift, SWIFT = { belt: 9, haste: 5, look: 'swift' };
const tracing = S => S.hx < -1e8;

// ---- plates, as on the first stairs: [gap, rise, length, colour, items]. Orange is 1 and comes first after ordinary ground.
const ink = k => ({ ink: k, frail: 1e9, look: 'plate' });
function plates(w, list) { const n = list.reduce((a, p) => a + p[0] + p[2], 0); list.forEach((p, j) => w.gap(p[0], p[1], j ? [] : [['relay', 0, n]], ink(p[3])).g(p[2], 0, 0, [['line', p[2] - 1.6, p[5] || .14]].concat(p[4] || []))); return w; }

// ---- the pendulum: it waits on the left until you land on it. Tap on the far side and it throws you on to whatever comes next. Too early does nothing, a little early is only an ordinary jump, and if you miss the moment it swings back and round again.
const LIT = .5, TIP = .97;
// Where the pan is, k seconds after it was let go: [x, y, how far across from -1 to 1, angle].
const swing = (o, k) => { const a = -o.A * Math.cos(Math.PI * k / o.T), r = Math.sin(a) / Math.sin(o.A); return [o.x + o.w / 2 * (1 + r), o.y + o.L * (Math.cos(a) - Math.cos(o.A)), r, a]; };
THINGS.pan = {
  pad: true,
  // ['pan', d, height, how far it carries you, { L: length of the rod, T: seconds to cross }]
  make(it) { const o = it[4] || {}, w = it[3] || 24, L = o.L || 21; return { w, L, A: Math.asin(w / 2 / L), T: o.T || 1.9, half: 4.3, wide: 60, near: 9 }; },
  touch(S, C, o, i, dx) {
    if (S.carry || S.ride || S.on >= 0 || S.vy < 0 || Math.abs(S.x - o.x) > o.half + .4 || S.y < o.y || S.y - S.vy * DT > o.y + .5) return;
    S.got[i] = 1; S.carry = { t: 'pan', i, k: 0, dx: S.x - o.x, wait: true }; S.swing = null; S.rope = -1; S.coy = S.buf = S.dash = 0; S.jumped = S.launched = false; S.flip = 1; S.last = 0; S.feet = 0; addFlow(S, 1); S.ev.push(['load', i]);
  },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, x = S.x, y = S.y; c.k += dt; const [px, py, r] = swing(o, c.k); S.x = px + c.dx * Math.max(0, 1 - c.k / .5); S.y = py; S.vx = (S.x - x) / dt; S.vy = (S.y - y) / dt; S.buf = 0; c.lit = r > LIT; o.k = c.k; o.at = S.t;
    if (press && r > 0 && !c.lit) { launch(S, clamp(S.vx, 6.5, 13), -11); S.ev.push(['off']); }
    else if (press && c.lit || c.k > o.T * 3 || tracing(S) && c.k > o.T * .93) { launch(S, 10, -13); S.vx = Core.throwTo(S, o, 13); addFlow(S, 1); S.ev.push(['launch']); if (press && r > TIP) perfect(S, 'shot'); }
  },
  hint(S, C, hold, slip) { return !hold && swing(C.items[S.carry.i], S.carry.k + slip * .9)[2] > .9; }
};

// ---- the minute hand: pinned at its near end, it falls as you run out along it.
const HAND = 62, TURN = .4, hand = len => ({ look: 'minute', lift: () => 0, bend(x, px) { return TURN * ease((px - this.x0 - 6) / (len - 8)) * (x - this.x0); } });
// A leap from the end of the hand, dy lower on the far side. Heights are above the real tip, not above where the hand was drawn before it fell; for a draft the last number is how far below the tip it starts.
const tip = (len, dx, dy, list) => { const fell = TURN * len, line = d => (dy + fell) * d / dx - fell; return [dx, dy + fell, list.map(([t, d, ...q]) => t === 'draft' ? [t, d, q[0], q[1], q[2] - line(d)] : [t, d, q[0] + line(d), ...q.slice(1)])]; };

// The Clock Stairs: the clock strikes and you are inside it. Everything runs in quick pairs, to the beat of the pendulum.
Long.add('plate', { cut: 698, names: 'First Step|Thorn Steps|The Landing|Bell Steps|Ring Steps|Cannon Step|Last Switch|The Slow Hand|The Quick Hand|The Clock Strikes|Two by Two|The Pendulum|Quick and Sharp|Under the Weight|Tick and Tock|The Fast Stairs|Halfway Up|The Last Bell|The Minute Hand',
  look: { name: 'golden clock', sky: ['#4a1a5e', '#c0476a', '#ff9d3f', '#ffe9a0'], sun: [.5, .34, 96, '#fff3c0'], far: ['#e08a4a', '#a64a58', '#5e2452'], mist: '#ffd48a', grass: '#ffb52e', lip: '#fff2b8', soil: '#7a2f3a', deep: '#3a1430', leaf: ['#ffcf4a', '#e8603a', '#1f8a86'], bloom: '#5ff0d8', style: 'works', late: ['#2e1050', '#a8386a', '#ff8a3a'], flash: '#fff0c0' },
  after(C) { for (const o of C.items) { if (o.t === 'pan') o.T = Math.round(o.T / C.beat) * C.beat; const p = C.pieces.find(p => p.look === 'minute' && o.x > p.x0 && o.x < p.x1); if (p) o.on = p; } },
  road(w, at) { at('gate', 10); w
  .g(13, 2, 0, [['dial', 10], ['row', 3, 5]]).say('The clock strikes. In we go', -12).g(15, 6.5, .5, [['row', 1, 7]]).g(10, 1, -.5, [['free', 8, 1.2, 15]]).gap(18, 2, [['light', 9, 6.6], ['gear', 9, -16, 11]]).g(22, 3, 0, [['beacon', 6], ['row', 10, 4], ['line', 20.6, .14]]).say('Quicker now, two by two', -9);
  plates(w, [[5.5, -1.4, 8, 1], [5.5, -1.4, 8, 0, [['light', 4, 3.6]]], [5.5, -1.4, 8, 1], [5, -1.4, 12, 0]]).gap(6, 0).g(36, 2, 0, [['beacon', 7], ['bramble', 16], ['line', 12.8, .14], ['bramble', 28, 1.2, 1.3, 2], ['line', 24.8, .14]])
  .g(12, 1, 0, [['line', 10.5, .14]]).say('Ride it over. Tap on the far side', -10).shot(0, 48, { zoom: 9, up: 5 }).gap(38, 1, [['pan', 7, 0, 24], ['light', 34, 5.2]]).g(28, 2, 0, [['beacon', 8], ['bramble', 17], ['line', 13.8, .14], ['line', 26.6, .14]]);
  plates(w, [[5.5, -1.4, 8, 1], [5, -1.4, 12, 0]]).gap(6, 0).g(62, 1, 0, [['bramble', 13, 1.6, 1.3, 1], ['line', 9.8, .14], ['bramble', 26, 1.2, 1.3, 2], ['line', 22.8, .14], ['bramble', 38.5, 1.6, 1.3, 1], ['line', 35.3, .14], ['bramble', 51, 1.2, 1.3, 2], ['line', 47.8, .14]])
  .g(20, 8, .45, [['row', 1, 5], ['bell', 13, 3.4]]).g(70, 3, 0, [['beacon', 5], ['bramble', 15, 1.2, 1.3, 1], ['line', 11.8, .14], ['bell', 28, 3.4], ['gear', 30, -16, 12], ['bramble', 40, 1.6, 1.3, 2], ['line', 36.8, .14], ['light', 40, 4.4], ['bramble', 53, 1.2, 1.3, 1], ['line', 49.8, .14], ['beacon', 60], ['line', 68.4, .14]]).say('Two pendulums. Tick, then tock', -10)
  .shot(0, 84, { zoom: 11, up: 5 }).gap(68, -4, [['pan', 7, 0, 22], ['pan', 38, 1.6, 22, { T: 1.6 }], ['light', 33.5, 4.8]], ink(1)).g(12, 0, 0, [['line', 10.4, .14]]); 
  w.gap(5.5, -1, [['relay', -13, 40]], ink(0)).g(9, 0, 0, [['line', 7.4, .14]]).gap(6, 0).g(28, 3, 0, [['beacon', 6], ['bramble', 16], ['line', 12.8, .14], ['light', 16, 4.4], ['line', 26.6, .14]]).say('The fast stairs. Pair by pair', -10);
  const up = []; for (let j = 0; j < 6; j++) up.push([j % 2 ? 4.8 : 5.5, -1.9, j % 2 ? 12.5 : 8, (j + 1) % 2, j === 1 ? [['beacon', 3], ['light', 7, 3.6]] : j === 5 ? [['bell', 7, 3.4]] : []]);
  w.shot(0, 100, { zoom: 9, up: 4 }); plates(w, up).gap(6, 0).g(60, 2, 0, [['beacon', 5], ['bramble', 15, 1.6, 1.3, 1], ['line', 11.8, .14], ['bramble', 27, 1.2, 1.3, 2], ['line', 23.8, .14], ['bramble', 39, 1.6, 1.3, 1], ['line', 35.8, .14], ['bramble', 51.5, 1.6, 1.3, 1], ['line', 48.3, .14]])
  .g(18, 1, 0, [['beacon', 6], ['line', 16.4, .14]]).say('It is falling. Run to the very tip!', -8)
  .shot(-4, 86, { zoom: 11, up: -4 }).gap(7, -1, [], hand(HAND)).g(HAND, 0, 0, [['row', 7, 3], ['bramble', 18, 1.4], ['row', 24, 2], ['bramble', 33, 1.4], ['row', 39, 2], ['bramble', 48, 1.4], ['light', 48, 4.4]]).g(12, -3.4, -TURN - .5, [['free', 10, 9, 15]])
  .shot(-6, 80, { zoom: 12, up: 2 }).gap(...tip(HAND + 12, 62, 9, [['hoop', 14, .6], ['light', 22, -2.2], ['draft', 28, 9, 34, 20], ['hoop', 42, 4.6], ['light', 51, 1.2]])).g(22, 6, .1, [['row', 6, 7]]).g(46, 0, 0); } });
THINGS.dial = { make: () => ({ wide: 20 }) };
THINGS.gear = { make: it => ({ r: it[3] || 9, wide: 30 }) };

// ---- the hall turned over. Its ceiling is in pieces and pulls so hard that up is down: any leap from the floor takes you there, a tap hops, a longer press hops further, and it always takes you back. The hop is the ordinary jump, turned over (see THINGS.under in drift.js).
// Where the old floor is close enough, a long hop lands you on it, right way up. Past the last piece the pull lets go and you drop.
const { HEAD, ceil } = Drift, PULL = 75;
THINGS.hall = {
  // ['hall', d, height above, pieces: [gap before, length, drop, things, drift, step]]
  make(it, X, top) { const o = THINGS.under.make(it, X, top); return Object.assign(o, { near: o.w + 24, wide: 44, end: X + o.w }); },
  touch(S, C, o, i) {
    const c = S.carry; if (c) {
      if (c.t !== 'under' || c.i !== i) return;
      if (S.x > o.end) { const v = c.on < 0 ? clamp(S.vy, -3, 9) : 1; launch(S, clamp(S.s, 9.6, 13), v); S.jumped = false; S.ev.push(['turnback', i]); return; }
      if (c.on >= 0 || S.vy <= 0) return;
      for (const n of Core.near(C, S.x).pieces) { const p = C.pieces[n]; if (!p.main || S.x < p.x0 || S.x > p.x1) continue; const y = surf(p, S.x, S.x); if (S.y < y || S.y - S.vy * DT > y + .4) continue; S.carry = null; S.on = n; S.y = y; S.s = clamp(S.vx, S.G.min, S.G.max); S.vy = S.coy = S.buf = 0; S.jumped = S.launched = false; addFlow(S, 1); S.ev.push(['drop', i]); return; }
      return;
    }
    if (S.on >= 0 || S.ride || S.vy >= 0) return; const n = o.segs.findIndex(p => S.x >= p.x0 && S.x <= p.x1); if (n < 0) return; const y = ceil(o.segs[n], S.x, S.x) + HEAD; if (S.y < y - 1.4) return;
    S.launched = true; S.jumped = false; S.vy = Math.max(-17, S.vy - PULL * DT); if (S.y + S.vy * DT > y + .05) return;
    S.on = S.rope = -1; S.swing = null; S.dash = S.coy = S.buf = 0; S.launched = false; S.s = clamp(S.vx, S.G.min, S.G.max); S.vy = 0; S.y = y; S.acted = 1; S.carry = { t: 'under', i, flip: true, on: n, air: 0, coy: 0, buf: 0, jumped: false, plan: 0, toss: 0 };
    addFlow(S, 1); S.ev.push(['turn', i]);
  }
};
// The great magnet: once you are in the air in front of it, it draws you up through the roof and throws you out at the top.
const RISE = 2;
THINGS.maw = {
  // ['maw', d, height of the way out, { vx, vy }]
  make(it, x, top) { const o = it[3] || {}; return { y: top, up: it[2], vx: o.vx || 13, vy: o.vy || 15, near: 16, wide: 40 }; },
  touch(S, C, o, i, dx) { if (S.on >= 0 || S.ride || dx < -11 || dx > 9 || S.carry && S.carry.t !== 'under') return; S.got[i] = 1; S.on = S.rope = -1; S.swing = null; S.dash = S.coy = S.buf = 0; S.carry = { t: 'maw', i, k: 0, x: S.x, y: S.y, vx: S.vx, vy: S.vy, wait: true }; addFlow(S, 2); S.ev.push(['load', i]); },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, x = S.x, y = S.y; c.k += dt; const u = Math.min(1, c.k / RISE), e = ease(u * 1.6), f = (1 - u) ** 2; S.buf = 0; S.x = c.x + (o.x - c.x) * e + c.vx * c.k * f * .5; S.y = c.y + (o.y - o.up - c.y) * u * u * (2.2 - 1.2 * u) + c.vy * c.k * f * .5; S.vx = (S.x - x) / dt; S.vy = (S.y - y) / dt; S.inv = Math.max(S.inv, .15);
    if (u >= 1) { launch(S, o.vx, -o.vy); S.ev.push(['launch']); }
  },
  hint: () => false
};
// The things on the pieces of a hall, as Drift.finish does for an underside.
function furnish(C) {
  const add = o => { o.id = C.items.length; C.items.push(o); };
  for (const o of C.items.filter(o => o.t === 'hall')) for (const p of o.segs) for (const [t, d, a, b] of p.list) {
    const x = p.x0 + d, y = ceil(p, x, x), on = p.lift ? { bend: (x, px) => p.lift(px) } : undefined;
    if (t === 'spur') add({ t, x, y, w: a || 1.6, h: b || 1.3, seg: p, on });
    else if (t === 'row') for (let i = 0; i < a; i++) { const q = x + i * 1.7; add({ t: 'mote', x: q, y: ceil(p, q, q) + (b || 1.5), on }); }
    else if (t === 'leap') { const S = Core.start(C, 'scarf'); S.G.base = 9.6; S.lights = 0; S.on = -1; S.x = x; S.y = y + HEAD; S.s = S.vx = 10.8; S.carry = { t: 'under', i: o.id, flip: true, on: o.segs.indexOf(p), air: 0, coy: 0, buf: 0, jumped: false }; let far = 0; for (let i = 0; i < 200; i++) { const l = S.x; THINGS.under.carry(S, C, o, i * DT < a, i === 0, DT); if (!S.carry || S.mode !== 'run') break; far += S.x - l; if (far > 1.7) { far = 0; add({ t: 'mote', x: S.x, y: S.y - 1.7 }); } if (i > 6 && S.carry.on >= 0) break; } }
    else add({ t, x, y: y + (a || 1.7), r: b || 1, up: 0, on });
  }
}
// Heights over a gap measured from the ground before it, not from the slanting line across it. A draft's last number is where it starts.
const over = (dx, dy, list) => [dx, dy, list.map(([t, d, a, ...q]) => t === 'draft' ? [t, d, a, q[0], -q[1] - dy * d / dx] : [t, d, a + dy * d / dx, ...q])];
const hop = (len, hold = .14) => ['leap', len - 1.4, hold], GO = { belt: 9, haste: 5, look: 'belt' };

// Lodestone Hall: the hall turns over. Most of it is run on the ceiling, and the old floor is the short way with the risk in it.
Long.add('lode', { cut: 823, names: 'First Pull|Stud Wall|Double Pull|Loose Thorn|Bell and Pull|The Iron Garden|Stud Bend|Cannon Hall|Three Pulls|Off the Whale|The Hall Turns|Up Is Down|The Old Floor|The Way Down|Loose Iron|The Wide Gaps|Up and Over|Over Once More|The Low Hall|The Last Slope|The Great Magnet',
  look: { name: 'turned hall', sky: ['#0a3a6a', '#1f86a8', '#8fe0c8', '#fff3c4'], sun: [.68, .3, 70, '#fffbe0'], far: ['#6ab8c0', '#3a7fa0', '#1f4f7c'], mist: '#dffbe8', grass: '#ff7a4a', lip: '#ffe0b0', soil: '#3a2a6e', deep: '#1c1446', leaf: ['#ffb03a', '#ff5f7a', '#2a9ab0'], bloom: '#7df9ff', style: 'works', late: ['#0a2a5a', '#3a7ab0', '#ffd0a0'], flash: '#e8fff6' },
  after(C) { furnish(C); },
  road(w, at) { w
  .g(14, 6, .5, [['row', 1, 5], ['bell', 11, 3.4]]).g(9, 1, -.5, [['free', 7, 1.2, 15]]).gap(18, 2, [['light', 9, 6.6]]).g(15, 3, 0, [['beacon', 7], ['row', 9, 3]]); at('gate', 24); w
  // The first hall: one long run, then hops.
  .g(14, 0, 0, [['hall', 8, 8.4, [[0, 34, 0, [['row', 12, 8], hop(34)]], [6, 24, 0, [['spur', 13], ['leap', 9.8, .14], ['light', 20], hop(24)]], [6.5, 26, 0, [['spur', 13], ['leap', 9.8, .14], hop(26)]], [6.5, 14, 0, [['row', 4, 4]]]]], ['line', 11, .14]]).say('Jump. The hall is turning over', -12)
  .shot(-14, 144, { zoom: 5, up: 6 }).gap(34, 0).say('Up is down now. Tap to hop', -3).g(14, 0, 0, [['beacon', 6]]).gap(36, 0).g(26, 3, 0, [['light', 19, 1.4]])
  // Down for a breath, then the old floor.
  .g(24, 5, .3, [['beacon', 6], ['bell', 17, 3.4], ['row', 18, 3]]).g(12, 1, 0, [['hall', 6, 8.4, [[0, 28, 0, [['row', 10, 4], hop(28)]], [6, 58, 0, [['spur', 19], ['leap', 15.8, .14], ['spur', 42], ['leap', 38.8, .14], hop(58)]], [6.5, 22, 0, [['light', 7], hop(22)]], [7, 20, 0, [['row', 5, 5]]]]], ['line', 9, .14]])
  .shot(-12, 186, { zoom: 5, up: 6 }).gap(32, -2.9, [], GO).say('Hold a hop to reach the old floor', -6).g(44, 0, 0, [['row', 6, 9], ['light', 26, 1.4], ['bramble', 35]]).gap(18, 2.9).g(14, 0, 0, [['beacon', 6]]).gap(20, 0).g(24, 3, 0, [['row', 14, 4]])
  .g(20, 9, .5, [['row', 1, 4], ['bell', 12, 3.4], ['row', 14, 3]]).g(10, 1, -.5, [['free', 8, 9, 15]]).gap(20, 2, [['light', 10, 6.4]]).g(13, 2, 0, [['beacon', 7]])
  // Loose iron, and gaps that need a held hop.
  .g(14, 0, 0, [['hall', 8, 8.4, [[0, 24, 0, [hop(24)]], [7, 16, 0, [hop(16)], Drift.rise(-9)], [7, 16, 0, [['light', 8], hop(16, 9)], Drift.rise(9)], [10, 24, 0, [['spur', 16], ['leap', 12.8, .14], hop(24, 9)]], [11, 30, 0, [['spur', 14], ['leap', 10.8, .14], ['row', 18, 5]]]]], ['line', 11, .14]]).say('Loose iron. Watch it settle', -10)
  .shot(-14, 190, { zoom: 5, up: 6 }).gap(70, 0).g(14, 0, 0, [['beacon', 6]]).gap(39, 0).g(26, 3, 0, [['row', 14, 5]])
  .g(20, 4, .2, [['beacon', 6], ['light', 10, 1.4], ['bramble', 15], ['line', 11.8, .14]]).g(12, 0, 0, [['bramble', 9, 1.2, 1.3, 2], ['line', 5.8, .14]])
  // Up and over: from the floor to the roof and back, three times running.
  .shot(0, 116, { zoom: 5, up: 5 }).g(22, 0, 0, [['hall', 14, 8.4, [[0, 26, 0, [['spur', 20], ['leap', 16.8, .14]]]]], ['line', 18, .14]]).say('Up, down and up again', -8).gap(16, 0).g(22, 0, 0, [['beacon', 9], ['hall', 14, 8.4, [[0, 26, 0, [['spur', 20], ['leap', 16.8, .14]]]]], ['line', 18, .14]]).gap(16, 0).g(22, 0, 0, [['hall', 14, 8.4, [[0, 16, 0, [hop(16)]], [5, 10, 0, [['row', 3, 3]]]]], ['line', 18, .14]]).gap(16, 0).g(16, 2, 0, [['beacon', 11]]).g(12, 1, 0, [['hall', 6, 8.4, [[0, 16, 0, [hop(16)]], [5, 10, 0, [hop(10)]], [5.5, 11.5, 0, [hop(11.5)]], [5.5, 30.5, 0, [['spur', 21], ['leap', 17.8, .14], hop(30.5)]], [6, 21.5, 0, [hop(21.5)]], [7, 19, 0, [['spur', 9], ['leap', 5.8, .14], hop(19)]], [6, 14, 0, [['row', 4, 4]]]]], ['line', 9, .14]]).shot(-12, 170, { zoom: 5, up: 6 })
  .gap(30, -2.9, [], GO).g(26, 0, 0, [['row', 4, 8], ['light', 13, 1.4]]).gap(9, 0, [], GO).g(26, 0, 0, [['row', 5, 5], ['bramble', 18]]).gap(37, 2.9).g(24, 3, 0, [['beacon', 14]])
  .g(20, 9, .5, [['row', 1, 4], ['bell', 12, 3.4], ['row', 14, 3]]).g(49, 1, 0, [['bramble', 9], ['line', 5.8, .14], ['beacon', 17], ['bramble', 23], ['line', 19.8, .14], ['bramble', 36, 1.2, 1.3, 2], ['line', 32.8, .14], ['line', 47, .5]]).say('The great magnet is opening', -14)
  .shot(-24, 40, { zoom: 11, up: 13 }).shot(16, 72, { zoom: 11, up: 0 }).gap(...over(84, -17, [['maw', 14, 48], ['hoop', 30, 51], ['light', 41, 45.6], ['hoop', 54, 40.6], ['draft', 60, 9, 25, 9], ['light', 73, 33.4]])).g(24, 6, .1, [['row', 8, 7]]).g(46, 0, 0); } });

if (!root.Art) return;
// ---- how it looks. Shapes only.
const A = root.Art, { disc, poly, mix, halo, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, BRASS = '#ffb52e', COPPER = '#d8622a', GREEN = '#35f09a', ORANGE = '#ff8a1f';
const calm = () => !!(root.game && root.game.save && root.game.save.calm);
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const ringed = (g, x, y, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
function cog(g, x, y, r, n, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); for (let q = 0; q < n; q++) { const b = q / n * TAU, s = TAU / n; for (const [u, k] of [[0, .86], [.16, 1], [.44, 1], [.6, .86]]) { const X = Math.cos(b + s * u) * r * k, Y = Math.sin(b + s * u) * r * k; q || u ? g.lineTo(X, Y) : g.moveTo(X, Y); } } g.closePath(); g.arc(0, 0, r * .62, 0, TAU, true); g.fill(); for (let q = 0; q < 3; q++) { g.rotate(TAU / 6); g.fillRect(-r * .66, -r * .07, r * 1.32, r * .14); } disc(g, 0, 0, r * .2, col); g.restore(); }
const tap = (g, x, y) => { box(g, x - 2.1, y - 1.25, 4.2, 1.8, .7, INK); g.fillStyle = GREEN; g.font = '800 1.4px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TAP', x, y + .15); };

// The great wheels turn as you run, so they stand still when you do.
A.DRAW.gear = (g, o, S, t) => { g.globalAlpha = .5; cog(g, o.x, o.y, o.r, 16, S.x * .012, mix(t.far[1], t.sky[2], .25)); g.globalAlpha = 1; };
// The face of the clock, with a doorway where the six should be.
A.DRAW.dial = (g, o, S, t, time, got, C) => {
  const y = o.y - 15, R = 18, p = o.under || (o.under = C.pieces.find(p => p.main && o.x > p.x0 && o.x < p.x1)); g.save(); g.beginPath(); g.moveTo(o.x - 30, y - 30); for (let x = o.x - 30; x <= o.x + 30; x += 2) g.lineTo(x, A.yAt(p, x)); g.lineTo(o.x + 30, y - 30); g.clip(); g.globalAlpha = .9; disc(g, o.x, y, R + 1.6, t.deep); disc(g, o.x, y, R, BRASS); disc(g, o.x, y, R - 1.4, '#fff1c4'); g.globalAlpha = 1; ringed(g, o.x, y, R - 5, .25, COPPER);
  for (let n = 0; n < 12; n++) { if (n === 3) continue; const a = n / 12 * TAU, c = Math.cos(a), s = Math.sin(a), k = n % 3 ? .55 : 1; line(g, [[o.x + c * (R - 4.4), y + s * (R - 4.4)], [o.x + c * (R - 2.2), y + s * (R - 2.2)]], t.deep, k); }
  g.lineCap = 'round'; line(g, [[o.x, y], [o.x, y - 12]], t.deep, .9); line(g, [[o.x, y], [o.x, y + 5]], t.deep, 1.4); disc(g, o.x, y, 1.5, COPPER);
  g.fillStyle = t.deep; g.beginPath(); g.moveTo(o.x - 5.6, o.y + 3); g.lineTo(o.x - 5.6, o.y - 4); g.arc(o.x, o.y - 4, 5.6, Math.PI, 0); g.lineTo(o.x + 5.6, o.y + 3); g.fill(); g.fillStyle = '#ff9d3f'; g.beginPath(); g.moveTo(o.x - 4.6, o.y + 3); g.lineTo(o.x - 4.6, o.y - 4); g.arc(o.x, o.y - 4, 4.6, Math.PI, 0); g.lineTo(o.x + 4.6, o.y + 3); g.fill(); halo(g, o.x, o.y - 4, 5, LIGHT, .8); g.restore(); };

A.DRAW.pan = (g, o, S, t, time, got, C) => {
  const c = S.carry && S.carry.t === 'pan' && S.carry.i === o.id ? S.carry : null, k = !got ? 0 : c ? c.k : (o.k || 0) + (S.t - (o.at || S.t)), [x, y, r, a] = swing(o, k), px = o.x + o.w / 2, py = o.y - o.L * Math.cos(o.A), lit = c && c.lit; g.lineCap = 'round';
  // The beam it hangs from, and the way it will take you. The last part, where a tap throws you on, is a broad band with an arrow at its end.
  line(g, [[px, py], [px, py - 40]], t.deep, 1.1); cog(g, px, py, 3.4, 10, -a, COPPER);
  if (!got || c) { const at = u => { const q = -o.A + 2 * o.A * u; return [px + Math.sin(q) * o.L, py + Math.cos(q) * o.L + .5]; }, arc = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => at(u0 + (u1 - u0) * i / n)), edge = (Math.asin(LIT * Math.sin(o.A)) / o.A + 1) / 2;
    g.globalAlpha = .75; for (let u = .05; u < edge - .03; u += .055) { const q = at(u); disc(g, q[0], q[1], .3, CREAM); } g.globalAlpha = c && !lit ? .6 : .95; line(g, arc(edge, 1, 8), INK, 2.1); line(g, arc(edge, 1, 8), lit ? GREEN : LIGHT, 1.3); const e = at(1.02); poly(g, [[e[0] - .6, e[1] + .8], [e[0] + 2.9, e[1] - 3], [e[0] - 1.6, e[1] - 2.4]], INK); poly(g, [[e[0] - .5, e[1] - .1], [e[0] + 2.2, e[1] - 2.5], [e[0] - 1, e[1] - 2]], lit ? GREEN : LIGHT); g.globalAlpha = 1; }
  line(g, [[px, py], [x, y - .2]], INK, .9); line(g, [[px, py], [x, y - .2]], BRASS, .5); disc(g, px, py, .9, CREAM);
  g.save(); g.translate(x, y); g.rotate(-a * .5); disc(g, 0, 2.9, 2.9, INK); disc(g, 0, 2.9, 2.5, BRASS); disc(g, 0, 2.9, 1.7, COPPER); disc(g, -.7, 2.2, .5, CREAM); box(g, -o.half - .25, -.2, o.half * 2 + .5, 1.6, .6, INK); box(g, -o.half, .02, o.half * 2, 1.15, .45, lit ? GREEN : ORANGE); box(g, -o.half, .02, o.half * 2, .4, .2, CREAM); g.restore();
  if (lit) tap(g, x, y - 5);
};

const slab = (Y, a, b, step, top, under) => { const q = []; for (let x = a; x <= b; x += step) q.push([x, Y(x) + top]); q.push([b, Y(b) + top]); for (let x = b; x >= a; x -= step) q.push([x, Y(x) + under(x)]); q.push([a, Y(a) + under(a)]); return q; };
A.PIECE.minute = { draw(g, p, t, time, S, x0, x1) {
  const px = S.mode === 'back' ? S.bx : S.x, Y = x => surf(p, x, px), y = Y(p.x0), cx = p.x0 + 4, cy = y + 6, L = p.x1 - p.x0, R = L + 8;
  // The dial behind it, so that you see how far it has fallen.
  g.globalAlpha = .55; ringed(g, cx, cy, R, 2.6, BRASS); g.globalAlpha = .8; for (let n = 0; n < 60; n++) { const a = n / 60 * TAU, c = Math.cos(a), s = Math.sin(a), X = cx + c * R; if (X < x0 - 6 || X > x1 + 6) continue; const big = n % 5 === 0; line(g, [[cx + c * (R - (big ? 2.6 : .7)), cy + s * (R - (big ? 2.6 : .7))], [cx + c * (R + .8), cy + s * (R + .8)]], big ? CREAM : t.deep, big ? 1.1 : .5); } g.globalAlpha = 1;
  g.lineJoin = 'round'; g.lineCap = 'round'; cog(g, cx, cy, 7, 14, -(Y(p.x1) - y) / L, COPPER);
  const wide = x => { const d = p.x1 - x; return d < 13 ? 1.2 + Math.sin(Math.min(1, d / 13) * Math.PI) * 4.4 : 2.3 + (d - 13) / L * 2.4; };
  poly(g, slab(Y, p.x0, p.x1, 2, -.1, x => wide(x) + .5), INK); poly(g, slab(Y, p.x0 + .3, p.x1 - .3, 2, 0, wide), t.soil); poly(g, slab(Y, p.x0 + .3, p.x1 - .3, 2, .2, () => 1.1), BRASS); line(g, slab(Y, p.x0, p.x1, 2, 0, () => 0).slice(0, L / 2 + 1 | 0), CREAM, .34);
  for (let x = p.x0 + 12; x < p.x1 - 16; x += 8) disc(g, x, Y(x) + 2.1, .4, LIGHT); disc(g, p.x1 - 7, Y(p.x1 - 7) + 2.8, 1.2, LIGHT); disc(g, cx, cy, 2.2, INK); disc(g, cx, cy, 1.6, BRASS);
} };

// ---- the hall. The roof it hangs from is always dark and always above; the side you can stand on is a bright line with its arrows showing the way on.
const LIVE = '#7df9ff', RED = '#ff4b5f', IRON = '#2b2358';
function roof(g, x0, x1, y0, y1, t, a, b) { x0 = Math.max(x0, a); x1 = Math.min(x1, b); if (x1 <= x0) return; g.fillStyle = t.deep; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = IRON; g.fillRect(x0, y1 - 1.5, x1 - x0, 1); for (let x = Math.ceil(x0 / 9) * 9; x < x1 - 3; x += 9) { box(g, x, y1 - 8, 3.6, 4.6, 1.6, IRON); halo(g, x + 1.8, y1 - 5.6, 2.6, LIGHT, .5); disc(g, x + 1.8, y1 - 5.6, .5, LIGHT); for (let y = y1 - 17; y > y0 + 3; y -= 9) box(g, x, y, 3.6, 4.6, 1.6, IRON); } }
const edges = g => { const T = g.getTransform(), k = Math.hypot(T.a, T.b), a = -T.e / k - 6; return [a, a + g.canvas.width / k + 12]; };
A.DRAW.hall = (g, o, S, t, time, got, C) => {
  const [a, b] = edges(g), top = o.y - 44, up = Drift.isUnder(S) && S.carry.i === o.id; g.lineCap = g.lineJoin = 'round';
  // Where the old floor is near enough to land on, small arrows point down to it.
  if (!o.low) { o.low = []; for (const p of C.pieces) if (p.main && p.x1 > o.x && p.x0 < o.end) { const q = o.segs.find(q => p.x0 + 5 > q.x0 && p.x0 + 5 < q.x1); if (q && p.ys[0] - q.ys[0] < 6.4) o.low.push([p.x0 + 5, q.ys[0], p.ys[0]]); } }
  // Nothing tall grows where you hang.
  for (const p of C.pieces) if (p.spots && !p.spots.cut && p.x1 > o.x && p.x0 < o.end) { p.spots = p.spots.filter(q => ![0, 1, 4].includes(q.k) || q.x < o.x - 3 || q.x > o.end + 3); p.spots.cut = 1; }
  for (const p of o.segs) {
    if (p.x1 < a - 4 || p.x0 > b + 4) continue; const y = p.ys[0] + (p.lift ? p.lift(S.x) : 0), w = p.x1 - p.x0; for (const x of w > 18 ? [p.x0 + 3, p.x1 - 3] : [(p.x0 + p.x1) / 2]) { line(g, [[x, top - 1], [x, y - 3]], INK, 1.1); line(g, [[x, top - 1], [x, y - 3]], COPPER, .6); }
    box(g, p.x0 - .35, y - 3.55, w + .7, 3.7, .8, CREAM); box(g, p.x0, y - 3.2, w, 3.2, .6, IRON); box(g, p.x0, y - 3.2, 2.2, 3.2, .6, RED); box(g, p.x1 - 2.2, y - 3.2, 2.2, 3.2, .6, RED);
    for (let x = Math.max(p.x0 + 4, p.x0 + 4 + Math.ceil((a - p.x0 - 4) / 3.4) * 3.4); x < Math.min(p.x1 - 3.4, b); x += 3.4) line(g, [[x - .45, y - 2.3], [x + .45, y - 1.6], [x - .45, y - .9]], LIVE, .36);
    line(g, [[p.x0 + .2, y], [p.x1 - .2, y]], CREAM, .8); line(g, [[p.x0 + .2, y], [p.x1 - .2, y]], LIVE, .44);
    // From the floor: rising arrows say that a leap will take you up.
    if (!up && S.x < p.x1) { g.globalAlpha = Math.min(1, Math.max(0, 1 - (p.x0 - S.x) / 26)) * .8; if (g.globalAlpha > .02) for (let x = p.x0 + 1.6; x < Math.min(p.x1, p.x0 + 26); x += 3) { const q = (time * (calm() ? .5 : 1.1) + x * .37) % 1, Y = y + 1 + 5 * (1 - q); if (x > a && x < b) line(g, [[x - .5, Y + .5], [x, Y], [x + .5, Y + .5]], LIVE, .24); } g.globalAlpha = 1; }
  }
  for (const [x, y0, y1] of o.low) if (up && x > a && x < b) for (let n = 0; n < 3; n++) { const Y = y0 + 1.6 + n * 1.15; g.globalAlpha = .9 - n * .15; line(g, [[x - .7, Y - .5], [x, Y + .15], [x + .7, Y - .5]], INK, .8); line(g, [[x - .7, Y - .5], [x, Y + .15], [x + .7, Y - .5]], GREEN, .42); } g.globalAlpha = 1;
};
// The great magnet: two arms that stand apart as you come, and the way out between them.
A.DRAW.maw = (g, o, S, t, time, got) => {
  const [a, b] = edges(g), W = 8, bottom = o.y - 10.5, out = o.y - o.up + 3, open = ease((S.x - o.x + 62) / 40), arm = 2.6 + open * (W - 1.6);
  roof(g, o.x - 37, o.x - W, out, bottom, t, a, b); roof(g, o.x + W, o.x + W + 12, out, bottom, t, a, b); box(g, o.x - 37, out - .8, 37 - W, 1.6, .5, CREAM); box(g, o.x + W, out - .8, 12, 1.6, .5, CREAM);
  g.globalAlpha = .28 + open * .3; g.fillStyle = t.sky[3]; g.fillRect(o.x - W * open, out, W * 2 * open, bottom - out); g.globalAlpha = .16 + open * .2; poly(g, [[o.x - W * open, bottom], [o.x + W * open, bottom], [o.x + 16 * open, o.y + 26], [o.x - 16 * open, o.y + 26]], CREAM); g.globalAlpha = 1;
  g.lineCap = g.lineJoin = 'round'; for (let n = 0; n < 7; n++) { const q = (time * (calm() ? .12 : .3) + n / 7) % 1, y = o.y - 2 + (out - o.y + 2) * q; g.globalAlpha = Math.sin(q * Math.PI) * open; line(g, [[o.x - 1.6, y + 1.3], [o.x, y], [o.x + 1.6, y + 1.3]], INK, 1.1); line(g, [[o.x - 1.6, y + 1.3], [o.x, y], [o.x + 1.6, y + 1.3]], LIVE, .6); } g.globalAlpha = 1;
  for (const d of [-1, 1]) { const x = o.x + d * arm; for (const [w, c] of [[5, INK], [4.1, RED]]) line(g, [[x + d * 9, bottom - 5], [x + d * 3, bottom - 5], [x + d * .8, bottom - 2.6], [x + d * .8, bottom + 2]], c, w); line(g, [[x + d * .8, bottom + 1.2], [x + d * .8, bottom + 3.4]], INK, 5); line(g, [[x + d * .8, bottom + 1.4], [x + d * .8, bottom + 3.2]], CREAM, 4.1); }
};

})(typeof window === 'undefined' ? globalThis : window);
