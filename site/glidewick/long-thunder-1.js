// Thunderworks, the second halves of The Loading Yard and Cannon Row, with the machines they need. x, y and the words are those of courses.js.
(function (root) {
const { Long, Drift } = root, { THINGS, addFlow, clamp, flowLevel, fling, launch, perfect, surf, DT } = root.Core, { dock, ease, sink } = Drift, TAU = Math.PI * 2;
const GO = { belt: 6, look: 'belt' }, BACK = { belt: -7, look: 'belt' };

// ---- belts that turn round. A post beside the road shows which way the belt will run once you have passed it, and a handle over the road turns a red belt green if you leap for it.
// Which way a belt runs depends on where the runner is and what has been pulled, never on a clock, so practice always pays.
const turner = first => ({ look: 'turner', act: 'turner', first });
const own = (C, p) => p.posts || (p.posts = C.items.filter(o => (o.t === 'turnpost' || o.t === 'tug') && belt(C, o) === p).sort((a, b) => a.x - b.x));
const belt = (C, o) => C.pieces.filter(p => p.look === 'turner' && p.x1 > o.x).sort((a, b) => a.x0 - b.x0)[0];
function way(S, C, p, x) { let w = p.first; for (const o of own(C, p)) if (o.t === 'tug' ? S.got[o.id] : x >= o.x) w = o.way; return w; }
THINGS.turner = {
  // The same push and drag as any other belt of the yard.
  ground(S, C, p, down, dt) {
    const want = S.G.base + flowLevel(S.flow) * 1.05, s = S.s, was = s < want - 1e-6 ? s - 7 * dt : s > want + 1e-6 ? s + 1.7 * dt : s;
    S.s = was + clamp(want + (way(S, C, p, S.x) > 0 ? 6 : -7) - was, -7 * dt, 7 * dt);
  }
};
// ['turnpost', d, 1 green after it or -1 red after it]
THINGS.turnpost = { make: (it, x, top) => ({ y: top, way: it[2], wide: 8 }), touch(S, C, o, i, dx) { if (dx > 0) { S.got[i] = 1; S.ev.push(['turned', i]); } } };
// ['tug', d, height]: a handle on a chain.
THINGS.tug = { make: it => ({ way: 1, wide: 8 }), touch(S, C, o, i, dx, dy) { if (S.ride || Math.hypot(dx, dy) > 2.1) return; S.got[i] = 1; addFlow(S, 1); S.ev.push(['tugged', i]); },
  cue(S, C, hold, slip) { if (S.mode !== 'run' || S.carry || S.ride) return null; const o = C.items.find(q => q.t === 'tug' && !S.got[q.id] && q.x > S.x - 1 && q.x - S.x < 4.4 + slip * 9); if (!o) return null; return S.on >= 0 ? !hold : S.vy < 0 ? true : null; } };
// Only to look at: the steam whistle, the arc lamps and the engine.
THINGS.hooter = { make: (it, x, top) => ({ y: top, wide: 12 }), touch(S, C, o, i, dx) { if (dx > 0) { S.got[i] = 1; S.ev.push(['hooter', i]); } } };
THINGS.arclamp = { make: (it, x, top) => ({ y: top, wide: 8 }) };
THINGS.allaboard = { make: (it, x, top) => ({ y: top }), touch(S, C, o, i, dx) { if (dx > 0) { S.got[i] = 1; S.ev.push(['hooter', i]); } } };

// ---- the goods train. The wagons stand still under your feet; once you are aboard it is the yard that slides away.
const wagon = (kind, o) => Object.assign({ look: 'wagon', kind }, o);

const DUSK = { name: 'works-yard', sky: ['#0b1440', '#2c3f8c', '#d86a78', '#ffc98a'], sun: [.3, .56, 62, '#ffe3b0'], far: ['#5a5fa8', '#3a4288', '#232a60'], mist: '#ffb890', grass: '#4f74dc', lip: '#ffe2a0', soil: '#2c2a66', deep: '#171640', leaf: ['#ffb52e', '#ff7a5a', '#3f7fb8'], bloom: '#ffe08a', style: 'works', stars: 1, late: ['#070d30', '#2a2f78', '#b8506a'], flash: '#fff0c0' };
// The pieces of the train know one another, and each belt knows its posts.
function couple(C) { for (const p of C.pieces) if (p.look === 'turner') own(C, p); const W = C.pieces.filter(p => p.look === 'wagon').sort((a, b) => a.x0 - b.x0), T = { x0: W[0].x0, from: W[0].x0 + 10, t0: 0 }; W.forEach((p, i) => { p.train = T; p.next0 = W[i + 1] ? W[i + 1].x0 : p.x1 + 90; }); W[W.length - 1].engine = 1; }
Long.add('belt', { cut: 592, look: DUSK, after: couple, names: 'Clocking On|Thorn Crates|Hoop Bay|Ring Bay|Bay Five|The Sorting Hoop|Night Shift|The Whistle|Turning Posts|Pull the Handle|Post and Thorn|The Turning Steps|Lamplight Rest|The Long Sorter|The Goods Train|All Aboard', road(w, at) { w
  .gap(0, 0, [], BACK).g(9, 0, 0).gap(0, 0).g(14, 6, .4, [['row', 5, 6]]).g(14, 2, 0, [['hooter', 6, 0]]).say('The whistle. The belts turn round', -12); at('gate', -8); w
  // One belt that turns against you, then one that turns for you.
  .g(14, 1, 0, [['beacon', 3], ['row', 5, 4]]).say('Pass a post and the belt turns', 0).g(12, 0, 0, [['turnpost', 5, -1], ['line', 10.6, 9]]).gap(0, 0, [], turner(1)).g(11, 0, 0).gap(0, 0).g(16, 3, .2, [['arclamp', 8], ['row', 7, 5]])
  .g(12, 1, 0, [['turnpost', 7, 1]]).gap(0, 0, [], turner(-1)).g(24, 0, 0, [['row', 2, 4], ['bramble', 13, 1.6, 1.3, 1], ['line', 9, .14, 14], ['line', 22.4, .9, 15]]).gap(18, 1, [['light', 9, 6.4]]).g(14, 4, .2, [['beacon', 9]])
  .g(12, 1, 0, [['line', 10.4, .14]]).gap(6.5, 0, [], turner(1)).g(24, 0, 0, [['row', 2, 5], ['turnpost', 13, -1], ['line', 12, 9, 14]]).gap(0, 0).g(22, 1, 0, [['bramble', 10, 1.6, 1.3, 1], ['line', 6.8, .14], ['line', 20.2, .14]]).gap(7, 0)
  // Handles.
  .g(28, 3, 0, [['beacon', 6], ['bell', 14, 3.4], ['tug', 24, 4.6], ['line', 20.4, .3]]).say('Leap for the handle', -20).gap(0, 0, [], turner(-1)).g(16, 0, 0, [['row', 5, 5], ['line', 14.4, .5, 14]]).gap(9.5, -1, [['light', 6, 6.6]]).g(37, 5, 0, [['bramble', 18, 1.6, 1.3, 1], ['line', 14.8, .14], ['arclamp', 26], ['tug', 32, 4.6], ['line', 28.4, .3]])
  .gap(6, 0, [], turner(-1)).g(27, 0, 0, [['row', 8, 6], ['line', 25.4, .5, 14]]).gap(9.5, 1, [['hoop', 5, 4.4]]).g(18, 5, .3, [['beacon', 8], ['row', 10, 5]])
  // Posts among thorns and hooks.
  .g(12, 1, 0, [['turnpost', 8, 1]]).gap(0, 0, [], turner(-1)).g(46, 3, 0, [['bramble', 14, 1.6, 1.3, 1], ['line', 10, .14, 14], ['turnpost', 25, -1], ['line', 24, .5, 14], ['bramble', 38, 1.2, 1.3, 2], ['line', 34.9, .14]]).gap(0, 0).g(24, 1, 0, [['row', 5, 5], ['line', 22.4, .5]]).gap(9, 0, [['light', 5, 4.4]]).g(18, 5, .2, [['beacon', 9], ['row', 11, 4]])
  // Steps: every one a belt.
  .g(12, 0, 0, [['turnpost', 7, 1], ['line', 10.4, .14]]).shot(-2, 84, { zoom: 6, up: 2 }).gap(7, -1, [], turner(-1)).g(15, 0, 0, [['line', 13.4, .3, 14]]).gap(10, -1.5, [], turner(1)).g(17, 0, 0, [['turnpost', 7, -1], ['line', 6, 9, 14]]).gap(8, -1, [], turner(-1)).g(24, 0, 0, [['turnpost', 5, 1], ['line', 22.4, .5, 14]]).gap(9.5, 1, [['light', 5, 5]]).g(18, 6, .4, [['beacon', 9]]).g(24, 9, .2, [['row', 2, 6], ['moth', 16, 1, .4], ['line', 12.4, .4], ['arclamp', 6], ['light', 22, 5]])
  // The long sorter: one belt, three turns.
  .g(14, 1, 0, [['beacon', 4], ['turnpost', 11, 1]]).say('The long sorter. Watch the posts', -12).shot(0, 92, { zoom: 6, up: 2 }).gap(0, 0, [], turner(-1))
  .g(87, 7, 0, [['bramble', 14, 1.6, 1.3, 1], ['line', 10, .14, 14], ['turnpost', 25, -1], ['line', 24, .5, 14], ['bell', 37, 3.4], ['turnpost', 43, 1], ['bramble', 54, 1.6, 1.3, 1], ['line', 50, .14, 14], ['bell', 65, 3.4], ['bramble', 76, 1.6, 1.3, 2], ['line', 72, .14, 14]]).gap(17, 1, [['hoop', 9, 5.6]]).g(16, 4, .2, [['beacon', 8], ['row', 10, 3]])
  // The goods train.
  .g(22, 12, .55, [['row', 1, 5], ['arclamp', 5], ['bramble', 11, 1.6, 1.3, 1], ['line', 7.8, .14]]).say('The goods train is leaving', -14).g(10, 1, -.55, [['free', 8, 9, 16]]).shot(-8, 60, { zoom: 10, up: 3 }).gap(33, 9, [['hoop', 13, 9.6], ['light', 24, 9]], wagon('flat', dock(-26))).g(28, 0, 0, [['allaboard', 10, 0], ['beacon', 6], ['bramble', 17], ['line', 13.8, .14], ['line', 26.2, .14]]);
  for (const [gap, len, kind, list] of [[6.5, 22, 'tank', [['bell', 12, 3.4], ['line', 20.2, .3]]], [7, 22, 'crate', [['light', 12.5, 4.2], ['bramble', 12.5], ['line', 9.3, .14], ['line', 20.4, .5]]], [9.5, 25, 'flat', [['bramble', 16, 1.6, 1.3, 1], ['line', 12.8, .14], ['line', 23.2, .14]]]]) w.gap(gap, 0, [], wagon(kind)).g(len, 0, 0, list);
  w.gap(6.5, 0, [], wagon('van')).g(46, 0, 0, [['row', 5, 6]]); } });

// ---- cannons under balloons. They sink and drift while you sit in them, and the arrow keeps pointing at the same place. As on the ground, a shot fired while the arrow is lit always lands, and nobody waits for ever.
const PULL = 26, SPOT = 1.2, tracing = S => S.hx < -1e8;
const gun = (o, k) => { const u = ease(k / 2.6); return [o.x + o.sail * u, o.y + o.sag * u]; };
const lob = (x, y, tx, ty, T) => { const vx = (tx - x) / T, vy = (ty - y - SPOT) / T - .5 * PULL * T; return { x, y, tx, ty, T, vx, vy, aim: Math.atan2(vy, vx), v: Math.hypot(vx, vy) }; };
const enter = (S, t, i, a) => { S.got[i] = 1; S.ride = null; S.on = S.rope = -1; S.swing = null; S.coy = S.buf = S.dash = 0; S.inv = Math.max(S.inv, .2); S.carry = { t, i, k: 0, a, x: S.x, y: S.y, hide: true, wait: true }; S.ev.push(['load', i]); };
// The mouth breathes in, exactly as wide as the mouth of a cannon on the ground.
const swallow = (S, dx, dy) => { const d = Math.hypot(dx, dy); if (d > 2.5) { if (S.on < 0 && !S.ride && dx < 3 && (d < 6.2 || (dy < 0 && dy > -15 && Math.abs(dx) < 4.6))) { S.vx += clamp(-dx * 7 - S.vx, -95 * DT, 60 * DT); S.vy += clamp(-dy * 7 - S.vy, -90 * DT, 110 * DT); S.launched = true; S.jumped = false; } return false; } return !(S.on >= 0 && dx < -.4); };
const shoot = (S, id, q, late) => { S.x = q.x; S.y = q.y + SPOT; S.vx = q.vx; S.vy = q.vy; fling(S, q.tx, q.ty, q.vx, q.vy + PULL * q.T, q.T); if (!late) addFlow(S, 2); S.ev.push(['boom', id, !late]); };
function aimed(o, C, k) { if (o.tx == null) { if (o.to === 'next') { const n = C.items.filter(q => (q.t === 'skygun' || q.t === 'trigun') && q.x > o.x + 1).sort((a, b) => a.x - b.x)[0]; o.tx = n.x; o.ty = n.y + SPOT; } else if (o.to === 'bank') { const p = C.pieces.find(q => q.main && q.x0 > o.x); o.tx = p.x0 + 4; o.ty = surf(p, o.tx, o.tx) - .7; } else { o.tx = o.x + o.to[0]; o.ty = o.y + SPOT + o.to[1]; } } const [x, y] = gun(o, k); return lob(x, y, o.tx, o.ty, o.T); }
const swing = (o, k, q) => q.aim + o.amp * Math.cos(Math.max(0, k - .1) / o.per * TAU);
THINGS.skygun = { pad: true,
  // ['skygun', d, height, 'next' gun, 'bank' or [dx, dy], { T: seconds, win: size of the lit part, per: seconds a sweep, sag: how far it sinks, sail: how far it drifts on }]
  make(it) { const o = it[4] || {}; return { to: it[3], T: o.T || 1.2, win: o.win || .36, amp: o.amp || .8, per: o.per || BAR, sag: o.sag == null ? 3 : o.sag, sail: o.sail || 0, wide: 40, near: 8 }; },
  touch(S, C, o, i, dx, dy) { if (!S.carry && swallow(S, dx, dy)) enter(S, 'skygun', i, aimed(o, C, 0).aim + o.amp); },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, e = Math.min(1, c.k / .1); c.k += dt; const q = aimed(o, C, c.k); S.x = c.x + (q.x - c.x) * e; S.y = c.y + (q.y + SPOT - c.y) * e; S.vx = 9; S.vy = 0; S.inv = Math.max(S.inv, .1); c.a = swing(o, c.k, q); c.lit = Math.abs(c.a - q.aim) < o.win;
    if (tracing(S) || c.k > 3.2) return shoot(S, c.i, q, true); if (!press || c.k <= .1) return;
    if (c.lit) { const off = Math.abs(c.a - q.aim); shoot(S, o.id, q); if (off < .1) perfect(S, 'shot'); } else { S.x = q.x; S.y = q.y + SPOT; launch(S, Math.max(7, Math.cos(c.a) * q.v), Math.sin(c.a) * q.v); S.ev.push(['fizz', o.id]); }
  },
  hint(S, C, hold, slip) { const o = C.items[S.carry.i], k = S.carry.k + slip * .9, q = aimed(o, C, k); return hold ? false : S.carry.k > .2 && Math.abs(swing(o, k, q) - q.aim) < .12; }
};
// The last barrel of all. Its arrow swings over three landings, and a tap at any moment goes to the one it points at. Wait, and it takes the easy one.
// ['trigun', d, height, [[x, y, seconds], ... from the flattest shot to the steepest], half the width of the middle one]
THINGS.trigun = { pad: true,
  make: it => ({ list: it[3], win: it[4] || .13, per: BAR * 1.25, wide: 120, near: 8 }),
  touch(S, C, o, i, dx, dy) { if (!S.carry && swallow(S, dx, dy)) enter(S, 'trigun', i, three(o)[0].aim); },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, e = Math.min(1, c.k / .1), Q = three(o); c.k += dt; S.x = c.x + (o.x - c.x) * e; S.y = c.y + (o.y + SPOT - c.y) * e; S.vx = 9; S.vy = 0; S.inv = Math.max(S.inv, .1); c.a = wave(o, c.k); c.n = pick(o, c.a);
    const late = c.k > 4.2; if (tracing(S) || late || press && c.k > .1) { const n = tracing(S) ? 1 : late ? 0 : c.n; o.took = n; shoot(S, c.i, Q[n], late); if (n === 1 && !late && !tracing(S)) perfect(S, 'shot'); S.ev.push(['chose', o.id, n]); }
  },
  hint(S, C, hold, slip) { const o = C.items[S.carry.i], Q = three(o); return hold ? false : S.carry.k > .2 && Math.abs(wave(o, S.carry.k + slip * .9) - Q[1].aim) < .06; }
};
const three = o => o.shots || (o.shots = o.list.map(([dx, dy, T]) => lob(o.x, o.y, o.x + dx, o.y + SPOT + dy, T)));
const wave = (o, k) => { const Q = three(o), a = Q[0].aim + .1, b = Q[2].aim - .1; return (a + b) / 2 + (a - b) / 2 * Math.cos(Math.max(0, k - .1) / o.per * TAU); };
const pick = (o, a) => { const m = three(o)[1].aim; return a > m + o.win ? 0 : a < m - o.win ? 2 : 1; };
// Four beats of the road's own tune: every arrow swings in time.
const BAR = 60 / 116 * 4;
const raft = o => Object.assign({ look: 'raft' }, o), swift = { belt: 9, haste: 5, look: 'swift' };

const CLOUDS = { name: 'works-clock', sky: ['#1a4fc4', '#5aa6f4', '#ffc9dc', '#fff3dc'], sun: [.68, .3, 70, '#fffbe6'], far: ['#e6dcfa', '#b9b4ee', '#8d90dc'], mist: '#fff4f6', grass: '#ffffff', lip: '#ffc2d8', soil: '#9fa8f0', deep: '#6a6fce', leaf: ['#ff8a4a', '#ff5d8f', '#4a7fd8'], bloom: '#ffb52e', style: 'works', late: ['#3a3ab0', '#b07ad8', '#ffd0a0'], flash: '#ffffff' };
Long.add('boom', { cut: 640, look: CLOUDS, names: 'First Shot|Two Cannons|Moth Battery|The Triple|Ring Rest|Single Barrel|Last on the Ground|Now the Big One|Up in the Clouds|Rafts and Ropes|The Cloud Walk|Two Balloons|Thorn Terrace|Spring and Shot|The Cloud Battery|Quick Barrels|The Long Deck|Three Rings', road(w, at) { w
  .gap(20, 2, [['light', 11, 6.6]]).g(26, 5, 0, [['beacon', 8], ['line', 24.4, .14]]).say('Now the big one. Straight up', -9).shot(0, 74, { zoom: 14, up: 5 }); at('gate', 24);
  w.gap(58, -46, [['cannon', 6, -.4, 'bank', { T: 2.5, win: .5, per: 2.2, big: 1 }], ['hoop', 24, 26], ['hoop', 38, 43]])
  .g(32, 4, 0, [['beacon', 12], ['bramble', 21, 1.6, 1.3, 1], ['line', 17.8, .14], ['line', 30.4, .14]]).say('Up here it all hangs from balloons', -22).say('It sinks while you wait', -4).gap(42, -4, [['skygun', 6, -.4, 'bank', { T: 1.4, win: .45, sag: 4, sail: 2 }], ['light', 24, 6.6]]).g(44, 5, 0, [['beacon', 7], ['bramble', 19, 1.6, 1.3, 1], ['line', 15.8, .14], ['bell', 32, 3.4], ['line', 42.4, .14]])
  // Rafts.
  .gap(7, 0, [], raft(sink(2))).g(13, 0, 0, [['line', 11.4, .14]]).gap(7, -1, [], raft(sink(2))).g(24, 0, 0, [['bramble', 13], ['line', 9.8, .14], ['line', 22.4, .5]]).gap(9.5, 0, [['light', 5, 4.6]]).g(50, 5, 0, [['beacon', 6], ['bramble', 18, 1.6, 1.3, 1], ['line', 14.8, .14], ['bell', 31, 3.4], ['row', 33, 3], ['line', 48.4, .14]]).gap(6.5, 0, [], raft(sink(2))).g(12, 0, 0, [['line', 10.4, .14]])
  .gap(36, -4, [['skygun', 6, -.4, 'bank', { T: 1.2, win: .3, sag: 3 }], ['light', 20, 6]], raft(sink(1.6))).g(38, 0, 0, [['beacon', 8], ['bramble', 21, 4], ['line', 17, .3], ['line', 36.4, .14]]).gap(36, -4, [['skygun', 6, -.4, 'bank', { T: 1.2, win: .3, sag: 3, sail: 2 }]]).g(26, 5, 0, [['beacon', 9], ['bramble', 21, 1.2, 1.3, 2], ['line', 17.8, .14]])
  // The terrace: no guns, only thorns.
  .g(46, 2, 0, [['bell', 12, 3.4], ['bramble', 22, 1.6, 1.3, 2], ['line', 18.8, .14], ['bramble', 34, 4], ['line', 30, .3], ['line', 44.4, .14]]).gap(7, 0, [], raft(sink(2))).g(28, 0, 0, [['bramble', 17, 1.6, 1.3, 2], ['line', 13.8, .14], ['line', 26.4, .5]]).gap(9, -1, [], raft(sink(2))).g(13, 0, 0, [['line', 11.4, .5]]).gap(9, 0).g(22, 3, 0, [['beacon', 6], ['bramble', 17, 1.6, 1.3, 1], ['line', 13.8, .14]])
  // Gun, spring, gun.
  .g(28, 1, 0, [['moth', 16, 1, .4], ['line', 12.4, .4], ['line', 26.4, .14]]).shot(0, 72, { zoom: 6, up: 2 }).gap(68, -8, [['skygun', 6, -.4, [22, -6.6], { T: 1.1, win: .28, sag: 3 }], ['flower', 28, 17, 1.6], ['skygun', 42, 3, 'bank', { T: 1.2, win: .28, per: BAR * .75, sag: 4 }], ['light', 54, 9]]).g(20, 4, 0, [['beacon', 9]])
  .g(56, 2, 0, [['bramble', 8, 1.6, 1.3, 1], ['line', 4.8, .14], ['bell', 20, 3.4], ['bramble', 31, 1.6, 1.3, 2], ['line', 27.8, .14], ['bramble', 43, 1.6], ['line', 39.8, .14], ['line', 54.4, .14]]).gap(7, 0, [], raft(sink(2.4))).g(25, 0, 0, [['bramble', 14, 1.6, 1.3, 1], ['line', 10.8, .14], ['line', 23.4, .5]]).gap(9, 0, [], raft(sink(1.3))).g(11, 0, 0, [['light', 5, 3.4], ['line', 9.4, .14]]).gap(6.5, 0, [], raft(sink(1.3))).g(11, 0, 0, [['line', 9.4, .14]]).gap(7, 1).g(24, 4, 0, [['beacon', 6], ['bramble', 17, 1.2, 1.3, 2], ['line', 13.8, .14]])
  // Two in a row, quick ones.
  .g(12, 0, 0, [['line', 10.4, .14]]).say('Two balloons, quicker', -8).shot(0, 72, { zoom: 7, up: 3 }).gap(70, -8, [['skygun', 6, -.4, 'next', { T: 1, win: .27, sag: 3 }], ['skygun', 30, 4, 'bank', { T: 1.6, win: .27, per: BAR * .75, sag: 4, sail: 3 }], ['light', 18, 6]]).g(66, 6, 0, [['beacon', 10], ['bramble', 21, 1.6, 1.3, 1], ['line', 17.8, .14], ['bell', 33, 3.4], ['bramble', 45, 1.6, 1.3, 2], ['line', 41.8, .14], ['bramble', 54.5, 1.6, 1.3], ['line', 51.3, .14], ['line', 64.4, .14]]).gap(7, 0, [], raft(sink(2.4))).g(24, 0, 0, [['bramble', 14, 1.6, 1.3, 1], ['line', 10.8, .14], ['line', 22.4, .14]]).gap(6.5, 0, [], raft(sink(1.3))).g(11, 0, 0, [['line', 9.4, .14]]).gap(7, 1).g(18, 5, .2, [['beacon', 10], ['light', 15, 1.4]])
  // The last barrel.
  .g(14, 0, 0, [['line', 12.4, .14]]).say('One barrel, three rings. You pick', -12).shot(0, 100, { zoom: 15, up: 9 })
  .ledge(28, -16, 26, 3, [['row', 3, 11], ['light', 14, 1.4]], raft()).ledge(66, -26, 38, 14, [['row', 2, 19], ['light', 10, 3.2], ['light', 22, 3.2]], Object.assign({ end: .5 }, swift))
  .gap(66, 8, [['trigun', 6, -.4, [[64, 5.2, 1.8], [64, -28.8, 2.4], [25, -18.8, 2.1]], .13], ['hoop', 24, 30], ['hoop', 38, 40], ['hoop', 52, 42]]).g(20, 4, .1, [['row', 5, 6]]).g(46, 0, 0); } });

// ---- sounds and pictures. Shapes only.
if (!root.Art) return;
const A = root.Art, { disc, poly, mix, halo, yAt, CREAM, INK, LIGHT } = A, GREEN = '#35f09a', RED = '#ff3b57', BRASS = '#ffb52e', IRON = '#27304f', STEEL = '#8fa3c8', calm = () => !!(root.Feel && root.Feel.calm);
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
if (root.Sound && root.Sound.FX && root.Sound.kit) { const FX = root.Sound.FX, { tone, hiss, ping, hit, cn, grid } = root.Sound.kit, out = () => root.Sound.kit.out();
  // Two pipes of a steam whistle, sliding up into the note.
  FX.hooter = t => { const o = out(); hiss(o, t, .9, .09, 2600, 'bandpass', 3400); [[622, .09], [784, .07], [932, .04]].forEach(([f, v]) => { tone(o, 'triangle', f * .9, t, .16, v, f); tone(o, 'triangle', f, t + .14, .8, v, f * .97); }); };
  FX.turned = t => { const o = out(); hit('anvil', t, .13, .9, o); tone(o, 'triangle', 340, t, .13, .16, 200); tone(o, 'triangle', 250, t + .09, .14, .15, 380); };
  FX.tugged = t => { const o = out(); hit('anvil', t, .2, 1.1, o); tone(o, 'triangle', 300, t, .2, .18, 620); ping(cn(2, t), t + .05, .24, .13); ping(cn(4, t), grid(t, 2), .3, .11); }; }
{ const R = A.REG[2], was = R.on; R.on = (e, S, C, fx) => { const k = e[0]; if (k !== 'turned' && k !== 'tugged' && k !== 'hooter') return was(e, S, C, fx); const o = C.items[e[1]]; o.hit = fx.time;
  if (k === 'turned') { fx.puff(o.x, o.y - 6.6, 7, o.way > 0 ? GREEN : RED, 4, 1); fx.buzz(8); } else if (k === 'tugged') { fx.puff(o.x, o.y, 16, GREEN, 6, 1); fx.note('Turned!', GREEN); fx.buzz(16); } else if (o.t === 'hooter') { fx.puff(o.x + 1, o.y - 9, 26, '#ffffff', 6, 5, .6); fx.buzz(30); } }; }

// One arrow of a belt, or of the board on a post. d: 1 forwards, -1 back, and between the two while it swings over.
const chev = (g, x, y, s, d, col, w) => { g.lineCap = g.lineJoin = 'round'; line(g, [[x - .5 * s * d, y - .62 * s], [x + .42 * s * d, y], [x - .5 * s * d, y + .62 * s]], col, w); };
const swung = (S, C, p) => { let w = p.first, d = w; for (const o of p.posts || []) { const u = o.t === 'tug' ? S.got[o.id] ? clamp((A.now - (o.hit || 0)) * 4, 0, 1) : 0 : ease((S.x - o.x) / 1.4); if (u > 0) { d = d + (o.way - d) * u; w = o.way; } } return [w, d]; };
A.PIECE.turner = { build(p) { p.top = new Path2D(); p.ys.forEach((y, n) => n ? p.top.lineTo(p.x0 + n * .5, y) : p.top.moveTo(p.x0, y)); }, draw(g, p, t, time, S, x0, x1) {
  A.now = time; const [w, d] = swung(S, null, p), go = d > 0, col = go ? GREEN : RED, a = Math.max(p.x0, x0), b = Math.min(p.x1, x1); g.lineCap = 'butt';
  for (let x = p.x0 + 3; x < p.x1 - 1; x += 9) { if (x < x0 - 4 || x > x1 + 4) continue; const y = yAt(p, x); line(g, [[x, y + 1], [x - 1.6, y + 9]], t.deep, .7); line(g, [[x, y + 1], [x + 1.6, y + 9]], t.deep, .7); line(g, [[x - 1, y + 5], [x + 1, y + 5]], t.deep, .5); }
  // Thicker than an ordinary belt, with a tray under it, so you can see that it is one of those that turn.
  g.save(); g.translate(0, 1.15); g.lineCap = g.lineJoin = 'round'; for (const [c, q] of [[INK, 2.7], [BRASS, 2.2], [IRON, 1.7]]) { g.strokeStyle = c; g.lineWidth = q; g.stroke(p.top); } g.restore();
  const run = calm() ? time * .4 : time, P = 3, sp = ((run * (go ? 14 : -7)) % P + P) % P; for (let x = p.x0 + Math.floor((a - p.x0) / P) * P + sp; x < b; x += P) { if (x < p.x0 + .8 || x > p.x1 - .8) continue; const y = yAt(p, x); g.save(); g.translate(x, y + 1.15); g.rotate(Math.atan(root.Core.slope(p, x))); chev(g, 0, 0, .95, Math.abs(d) < .12 ? .12 : d, col, .46); g.restore(); }
  g.save(); g.translate(0, .12); g.lineCap = 'round'; g.strokeStyle = CREAM; g.lineWidth = .44; g.stroke(p.top); g.strokeStyle = col; g.lineWidth = .28; g.stroke(p.top); g.restore();
  for (const x of [p.x0 + .7, p.x1 - .7]) { const y = yAt(p, x) + 1.15; disc(g, x, y, 1.5, INK); disc(g, x, y, 1.25, BRASS); g.save(); g.translate(x, y); g.rotate(run * (go ? 7 : -4)); for (let k = 0; k < 3; k++) { g.rotate(TAU / 3); g.fillStyle = IRON; g.fillRect(.25, -.16, .85, .32); } g.restore(); disc(g, x, y, .3, INK); } } };
// The post: its board shows the way the belt will run once you are past. Then the board tips and dims.
A.DRAW.turnpost = (g, o, S, t, time, got) => { const past = S.x >= o.x, u = past ? ease((S.x - o.x) / 2) : 0, col = o.way > 0 ? GREEN : RED, y = o.y - 7.4; g.save(); g.translate(o.x, 0); g.lineCap = 'round'; line(g, [[0, o.y + .4], [0, y]], INK, .62); line(g, [[0, o.y + .4], [0, y]], STEEL, .34); box(g, -.7, o.y - .3, 1.4, .7, .2, INK);
  g.translate(0, y - .5); g.rotate(u * .5); if (!past) halo(g, 0, 0, 3.6, col, .6); g.globalAlpha = 1 - u * .45; box(g, -2.05, -1.35, 4.1, 2.7, .7, CREAM); box(g, -1.8, -1.1, 3.6, 2.2, .5, INK); for (const x of [-.75, .75]) chev(g, x, 0, 1.05, o.way, col, .5); g.restore(); };
// The handle: a brass stirrup on a chain, with arrows under it that point up.
A.DRAW.tug = (g, o, S, t, time, got) => { const k = got ? Math.max(0, 1 - (time - (o.hit || 0)) * 2.5) : 0, sw = Math.sin(time * 1.5 + o.x) * .05, dy = got ? .9 + k * .8 : 0; g.save(); g.translate(o.x, o.y - 30); g.rotate(sw * .3); g.translate(0, 30 + dy); g.lineCap = g.lineJoin = 'round'; line(g, [[0, -32], [0, -1.6]], INK, .4); g.setLineDash([.5, .55]); line(g, [[0, -32], [0, -1.6]], STEEL, .26); g.setLineDash([]);
  box(g, -1.9, -4.6, 3.8, 2.2, .5, CREAM); box(g, -1.68, -4.38, 3.36, 1.76, .4, INK); for (const x of [-.7, .7]) chev(g, x, -3.5, .85, got ? 1 : -1, got ? GREEN : RED, .42); if (!got) halo(g, 0, 0, 3.4, LIGHT, .7);
  const ring = [[0, -1.7], [-1.35, .9], [1.35, .9], [0, -1.7]]; line(g, ring, INK, .9); line(g, ring, got ? STEEL : BRASS, .56); line(g, [[-1.5, .9], [1.5, .9]], INK, 1); line(g, [[-1.5, .9], [1.5, .9]], got ? STEEL : CREAM, .62); g.restore();
  if (!got && S.x < o.x) for (const q of [2.1, 2.9]) line(g, [[o.x - .55, o.y + q + .45], [o.x, o.y + q], [o.x + .55, o.y + q + .45]], CREAM, .22); };
A.DRAW.hooter = (g, o, S, t, time, got) => { const y = o.y; g.save(); g.translate(o.x + 3, y); g.lineCap = 'round'; line(g, [[0, .4], [0, -7]], INK, 1.1); line(g, [[0, .4], [0, -7]], t.leaf[1], .7); box(g, -1.7, -10.4, 3.4, 3.6, 1, INK); box(g, -1.4, -10.1, 2.8, 3, .8, BRASS); box(g, -1.4, -9, 2.8, .5, 0, INK); box(g, -2.1, -11.2, 4.2, 1, .5, INK); box(g, -1.8, -11, 3.6, .6, .3, CREAM); line(g, [[0, -11.2], [0, -12.2]], INK, .5); disc(g, 0, -12.4, .55, BRASS);
  const u = got ? (time - (o.hit || 0)) / 2.6 : 2; if (u < 1) for (let k = 0; k < 7; k++) { const q = Math.min(1, u * 1.4 + k * .05), s = k % 2 ? 1 : -1; g.globalAlpha = (1 - u) * .8; disc(g, s * (1.8 + q * (2 + k)), -10.4 - q * (2 + k * .8), .6 + q * 1.8, '#ffffff'); } g.restore(); };
A.DRAW.arclamp = (g, o, S, t, time) => { g.save(); g.translate(o.x, o.y); g.lineCap = 'round'; line(g, [[0, .4], [0, -13]], INK, .7); line(g, [[0, .4], [0, -13]], mix(t.soil, STEEL, .5), .4); g.strokeStyle = INK; g.lineWidth = .5; g.beginPath(); g.arc(1.6, -13, 1.6, Math.PI, 0); g.stroke(); halo(g, 3.2, -11.6, 8, LIGHT, .75); g.globalAlpha = .1; poly(g, [[2.4, -11.6], [4, -11.6], [9, .3], [-2.6, .3]], LIGHT); g.globalAlpha = 1; poly(g, [[1.9, -11.8], [4.5, -11.8], [3.8, -13], [2.6, -13]], INK); disc(g, 3.2, -11.5, .8, CREAM); g.restore(); };
A.DRAW.allaboard = () => {};

// How far the yard has slid away behind the train.
const slid = (S, C0, time) => { const d = Math.max(0, S.x - C0.from); let v = d * d / (d + 60) * 1.5; if (S.mode === 'done') { C0.t0 = C0.t0 || time; v += (time - C0.t0) * 15; } else C0.t0 = 0; return v; };
const RAIL = 6.2;
A.PIECE.wagon = { build() {}, draw(g, p, t, time, S, x0, x1) {
  const T = p.train, y = p.ys[0], v = slid(S, T, time), sl = p.slide ? p.slide(S.x) : 0, a = Math.max(p.x0 - (p.x0 === T.x0 ? 31 : 0), x0), b = Math.min(p.next0, x1), r = y + RAIL; g.lineCap = 'round'; g.lineJoin = 'round';
  // The viaduct, its piers and the lamps beside the line go by; the rails do not need to.
  if (b > a) { g.save(); g.translate(-sl, 0); const every = (P, f) => { for (let x = Math.ceil((a + v) / P) * P - v; x < b; x += P) f(x); };
    every(30, x => { line(g, [[x, r + 1], [x, r - 15]], INK, .5); line(g, [[x, r - 15], [x + 1.6, r - 15.4]], INK, .4); halo(g, x + 1.8, r - 14.8, 3.4, LIGHT, .7); disc(g, x + 1.8, r - 14.8, .5, CREAM); }); every(22, x => { box(g, x - 2.2, r + 1.6, 4.4, 26, .2, t.deep); box(g, x - 2.2, r + 1.6, 1.3, 26, .2, t.soil); });
    g.fillStyle = t.deep; g.fillRect(a, r + .3, b - a, 2.6); g.fillStyle = t.soil; g.fillRect(a, r + .3, b - a, 1.3); every(1.9, x => { g.fillStyle = mix(t.soil, STEEL, .35); g.fillRect(x, r + .1, .9, .5); }); g.fillStyle = CREAM; g.fillRect(a, r - .12, b - a, .3); g.restore(); }
  if (p.x1 + sl < x0 - 2 || p.x0 + sl > x1 + 2) return; const w = p.x1 - p.x0, X = p.x0, kind = p.kind;
  // Coupling, wheels, frame, then the load. You run along the very top of it.
  if (p.next0 < p.x1 + 20) { line(g, [[p.x1 - .5, y + 4.2], [p.next0 + .5, y + 4.2]], INK, .8); line(g, [[p.x1 - .5, y + 4.2], [p.next0 + .5, y + 4.2]], STEEL, .4); for (const q of [p.x1 + .5, p.next0 - .5]) box(g, q - .35, y + 3.3, .7, 1.7, .2, BRASS); }
  const hue = { flat: ['#d8622a', '#ff9a4f'], tank: ['#2f7fa8', '#6fd0e8'], crate: ['#8a5a34', '#e0a860'], van: ['#a83258', '#f0688a'] }[kind]; box(g, X - .25, y - .1, w + .5, 5, .5, INK); box(g, X, y + 3.6, w, .95, .2, IRON);
  if (kind === 'tank') { box(g, X + .2, y + .1, w - .4, 3.6, 1.7, hue[0]); box(g, X + .5, y + .1, w - 1, 1.2, .6, hue[1]); for (let x = X + 3; x < p.x1 - 2; x += 4.6) box(g, x, y + .1, .5, 3.6, .1, BRASS); }
  else if (kind === 'crate') { for (let x = X + .2; x < p.x1 - 1; x += 3.6) { const q = Math.min(3.4, p.x1 - .2 - x); box(g, x, y + .1, q, 3.5, .2, hue[0]); box(g, x, y + .1, q, .7, .2, hue[1]); if (q > 3) { line(g, [[x + .5, y + 1.2], [x + q - .5, y + 3.2]], hue[1], .3); line(g, [[x + q - .5, y + 1.2], [x + .5, y + 3.2]], hue[1], .3); } } }
  else if (kind === 'van') { box(g, X, y + .1, w, 3.7, .3, hue[0]); box(g, X, y + .1, w, .8, .3, hue[1]); for (let x = X + 2; x < p.x1 - 3; x += 4.4) { halo(g, x + 1.1, y + 2.3, 2, LIGHT, .5); box(g, x - .15, y + 1.35, 2.5, 1.9, .3, CREAM); box(g, x, y + 1.5, 2.2, 1.6, .2, LIGHT); } }
  else { box(g, X, y + .1, w, 1.5, .3, hue[0]); box(g, X, y + .1, w, .5, .2, hue[1]); for (let x = X + 1; x < p.x1 - 1; x += 2.6) box(g, x, y + 1.6, .5, 2.1, .1, hue[0]); }
  line(g, [[X + .1, y + .1], [p.x1 - .1, y + .1]], CREAM, .3); const turn = (v + sl) / 1.15; for (const q of w > 30 ? [2.2, 5.2, w / 2 - 1.5, w / 2 + 1.5, w - 5.2, w - 2.2] : [2.2, 5.2, w - 5.2, w - 2.2]) { const cx = X + q; disc(g, cx, y + RAIL - 1.25, 1.25, INK); disc(g, cx, y + RAIL - 1.25, .98, STEEL); g.save(); g.translate(cx, y + RAIL - 1.25); g.rotate(turn); g.fillStyle = INK; g.fillRect(-.9, -.12, 1.8, .24); g.fillRect(-.12, -.9, .24, 1.8); g.restore(); disc(g, cx, y + RAIL - 1.25, .3, BRASS); }
  if (p.engine) engine(g, p.x1 + 1.2, y, r, t, time, turn); } };
function engine(g, x, y, r, t, time, turn) { g.save(); g.translate(x, y); box(g, 0, -4.4, 5.4, 9, .5, INK); box(g, .3, -4.1, 4.8, 8.4, .4, '#c92f52'); box(g, -.5, -5, 6.4, 1, .4, INK); box(g, 1.2, -2.9, 2.6, 2.4, .3, LIGHT); box(g, 5, -1.6, 13, 6, 1.6, INK); box(g, 5.2, -1.3, 12.5, 5.4, 1.4, '#2f6b8f'); box(g, 5.2, -1.3, 12.5, 1.6, .8, '#5fa8c8'); for (const q of [8, 12, 16]) box(g, q, -1.3, .5, 5.4, .1, BRASS); poly(g, [[14, -1.4], [13.2, -5.6], [17, -5.6], [16.2, -1.4]], INK); box(g, 12.8, -6.2, 4.6, .9, .3, BRASS); disc(g, 10, -1.5, 1, BRASS); halo(g, 18.6, 1, 5, LIGHT, .9); disc(g, 18, 1, .9, CREAM); box(g, 0, 4, 19, .8, .2, IRON); poly(g, [[18, 4], [21, r - y], [17, r - y]], '#c92f52');
  for (const [q, R] of [[2.6, 1.5], [7, 1.7], [11, 1.7], [15, 1.7]]) { const cy = r - y - R; disc(g, q, cy, R, INK); disc(g, q, cy, R - .3, STEEL); g.save(); g.translate(q, cy); g.rotate(turn); g.fillStyle = INK; g.fillRect(-R + .3, -.13, R * 2 - .6, .26); g.fillRect(-.13, -R + .3, .26, R * 2 - .6); g.restore(); disc(g, q, cy, .4, BRASS); }
  const n = calm() ? 3 : 6; for (let k = 0; k < n; k++) { const u = (time * .45 + k / n) % 1; g.globalAlpha = (1 - u) * .6; disc(g, 15 - u * 13, -7 - u * 5, .9 + u * 2.2, '#ffffff'); } g.restore(); g.globalAlpha = 1; }

// ---- up in the clouds
const CORAL = '#ff5d6e', SEA = '#2f8fd8', dots = (g, q, col, r, step) => { g.fillStyle = col; g.beginPath(); for (let n = 1; n < step; n++) { const u = q.T * n / step, x = q.x + q.vx * u, y = q.y + .2 + SPOT + q.vy * u + .5 * PULL * u * u - 1; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); };
const envelope = (g, x, y, R, a, b) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, R + .3, Math.PI * .84, Math.PI * .16); g.lineTo(x + R * .34, y + R * 1.42); g.lineTo(x - R * .34, y + R * 1.42); g.closePath(); g.fill(); const skin = (w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * .3, y + R * 1.3); g.bezierCurveTo(x - w * 1.35, y + R * .3, x - w * 1.25, y - R, x, y - R); g.bezierCurveTo(x + w * 1.25, y - R, x + w * 1.35, y + R * .3, x + w * .3, y + R * 1.3); g.closePath(); g.fill(); }; skin(R * .98, a); skin(R * .62, b); skin(R * .24, a); g.globalAlpha *= .35; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - R * .45, y - R * .4, R * .16, R * .32, .5, 0, TAU); g.fill(); g.globalAlpha = 1; };
A.DRAW.skygun = (g, o, S, t, time, got, C) => {
  const c = S.carry && S.carry.t === 'skygun' && S.carry.i === o.id ? S.carry : null, up = o.shot && !c ? Math.max(0, 1 - (time - o.shot) * 1.2) : 0, q = aimed(o, C, c ? c.k : got ? 2.6 * up : 0), bob = c || calm() ? 0 : Math.sin(time * 1.1 + o.x) * .22, x = q.x, y = q.y + bob, lean2 = Math.sin(time * .8 + o.x) * .25;
  g.lineCap = 'round'; for (const d of [-1, 1]) line(g, [[x + d * 2.2, y + 1.2], [x + d * 1.4 + lean2, y - 8.6]], INK, .24); envelope(g, x + lean2, y - 13.6, 4.2, o.id % 2 ? CORAL : SEA, CREAM);
  const fake = { id: o.id, x, y, vx: q.vx, vy: q.vy, T: q.T, aim: q.aim, v: q.v, big: 0, shot: o.shot, under: null }; A.DRAW.cannon(g, fake, { carry: c ? { t: 'cannon', i: o.id, a: c.a, lit: c.lit } : null }, t, time, got, C); };
const RING = [['#4ab8ff', 1], ['#ffd23f', 3], ['#ff8fd0', 2]];
// Three hanging targets, told apart by their size, their colour and the marks on them: one, three or two.
function target(g, x, y, n, on, time) { const [col, k] = RING[n], R = n === 1 ? 2.5 : 2.1, sw = calm() ? 0 : Math.sin(time * 1.6 + n) * .04; g.save(); g.translate(x, y); g.rotate(sw); if (on) halo(g, 0, 0, R * 2.6, col, .9); disc(g, 0, 0, R + .35, INK); disc(g, 0, 0, R, CREAM); disc(g, 0, 0, R * .8, col); disc(g, 0, 0, R * .56, INK); for (let i = 0; i < k; i++) { const X = (i - (k - 1) / 2) * .82; if (n === 1) { g.save(); g.translate(X, 0); star(g, .5); g.restore(); } else disc(g, X, 0, .3, CREAM); } if (on) { g.strokeStyle = CREAM; g.lineWidth = .28; g.beginPath(); g.arc(0, 0, R + .9, 0, TAU); g.stroke(); } g.restore(); }
const star = (g, r) => { g.fillStyle = LIGHT; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); };
A.DRAW.trigun = (g, o, S, t, time, got, C) => {
  const Q = three(o), c = S.carry && S.carry.t === 'trigun' && S.carry.i === o.id ? S.carry : null, n = c ? pick(o, c.a) : got ? o.took : -1; g.lineCap = 'round';
  for (const d of [-1, 0, 1]) { line(g, [[o.x + d * 2.4, o.y + 1.4], [o.x + d * 5.2, o.y - 12 - (d ? 0 : 4)]], INK, .24); envelope(g, o.x + d * 5.4, o.y - 15.4 - (d ? 0 : 4.6), 3.6, [RING[0][0], RING[1][0], RING[2][0]][d + 1], CREAM); }
  Q.forEach((q, i) => { g.globalAlpha = i === n ? 1 : .4; dots(g, q, i === n ? RING[i][0] : CREAM, i === n ? .3 : .17, 26); g.globalAlpha = 1; const u = q.T - .32; target(g, q.x + q.vx * u, q.y + SPOT + q.vy * u + .5 * PULL * u * u - .9, i, i === n, time); });
  const q = Q[Math.max(0, n)], a = c ? c.a : got ? q.aim : Q[1].aim, fake = { id: o.id, x: o.x, y: o.y, vx: 0, vy: 0, T: .01, aim: a, v: 1, big: 1, shot: o.shot, under: null, auto: 1 }; A.DRAW.cannon(g, fake, { carry: c ? { t: 'cannon', i: o.id, a, lit: 1 } : null }, t, time, 1, C);
  if (c) { box(g, o.x - 2.1, o.y + 5.6, 4.2, 1.9, .6, INK); g.fillStyle = RING[n][0]; g.font = '800 1.4px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TAP', o.x, o.y + 7.05); } };
// A raft of planks on four ropes. It sinks a little under your feet.
A.PIECE.raft = { build() {}, draw(g, p, t, time, S, x0, x1) { const w = p.x1 - p.x0, Y = x => yAt(p, x), n = w > 20 ? 3 : 2; g.lineCap = 'round';
  for (let k = 0; k < n; k++) { const x = p.x0 + w * (n === 2 ? k * .8 + .1 : k * .45 + .05), y = Y(x), b = Math.sin(time * .9 + x) * .2; line(g, [[x, y + 1.2], [x + b, y + 4.4]], INK, .3); g.save(); g.translate(0, 0); disc(g, x + b, y + 5.4, 1.5, INK); disc(g, x + b, y + 5.4, 1.22, '#c98a4a'); line(g, [[x + b - 1, y + 5.1], [x + b + 1, y + 5.1]], '#8a5a34', .3); g.restore(); }
  for (const [x, d] of [[p.x0 + .6, -1], [p.x1 - .6, 1]]) { const y = Y(x), b = Math.sin(time * .7 + x) * .3; line(g, [[x, y + .3], [x + d * .8 + b, y - 9.4]], INK, .22); envelope(g, x + d * .8 + b, y - 13.4, 3.1, d < 0 ? CORAL : '#ffb52e', CREAM); }
  g.lineJoin = 'round'; for (let x = p.x0; x < p.x1 - .1; x += 1.5) { const q = Math.min(1.5, p.x1 - x), y = Y(x + q / 2); if (x < x0 - 2 || x > x1 + 2) continue; box(g, x - .08, y - .06, q + .16, 1.5, .2, INK); box(g, x + .06, y + .02, q - .12, 1.2, .16, '#d8914a'); g.fillStyle = '#ffdb9a'; g.fillRect(x + .06, y + .02, q - .12, .36); } } };
{ const R = A.REG[2], was = R.on; R.on = (e, S, C, fx) => { if (e[0] !== 'chose') return was(e, S, C, fx); const n = e[2]; fx.note(['The easy ring', 'Gold!', 'The high ring'][n], RING[n][0]); if (n === 1) fx.shake(.4); }; }
// The moment the scenery changes: one soft colour that fades away, never near white. In calm mode it starts as dark as the road you leave.
for (const [id, soft, still] of [['belt', '#8a6aa8', '#7c4a86'], ['boom', '#8fa2dc', '#a8629a']]) Object.defineProperty(root.Long.ROADS[id].look, 'flash', { get: () => calm() ? still : soft, enumerable: true, configurable: true });
})(typeof window === 'undefined' ? globalThis : window);
