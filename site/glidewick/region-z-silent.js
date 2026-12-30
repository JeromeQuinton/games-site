// Silent Reach, the fourth region: sleeping stones that wake for your lights, chimes that wake the road ahead, firefly rides, and Hollow the lantern stag.
(function (root) {
const { THINGS, addFlow, launch, clamp, surf } = Core;
// Courses are traced once by a pretend courier to lay the motes. For that ride everything is awake.
const tracing = S => S.hx < -1e8, NAP = -1e10, WAVE = 38;

// ---- sleeping stones. need: how many lights wake it. rung: it belongs to the last chime before it.
// They are never the only way on: a stone that needs lights always has an ordinary road below it.
function beds(C) {
  if (C.beds) return C.beds; const bells = C.items.filter(o => o.t === 'chime');
  return C.beds = C.pieces.map((p, n) => ({ p, n, bell: p.rung ? bells.filter(o => o.x <= p.x0 + .1).pop() : null })).filter(q => q.p.need || q.p.rung).map((q, i, all) => { const b = all[i - 1]; q.p.lead = !!q.p.need && !(b && b.p.need === q.p.need && q.p.x0 - b.p.x1 < 14); return q; });
}
THINGS.dream = {
  make: () => ({ near: 3000 }),
  touch(S, C) {
    const all = tracing(S) || S.ride;
    for (const q of beds(C)) {
      const { p, n, bell } = q; if (p.x0 > S.x + 70 || p.x1 < S.x - 30) continue;
      const was = S.broke[n] > 0; let up = all || n === S.on || (p.need ? S.lights >= p.need : false);
      if (!up && bell) { if (!bell.high && !S.got[bell.id] && S.x > bell.x) { S.got[bell.id] = 1; S.rung = bell.id; S.rangT = S.t; S.ev.push(['chime', bell.id]); } up = S.got[bell.id] && (S.rung !== bell.id || (S.t - S.rangT) * WAVE > p.x0 - bell.x); }
      S.broke[n] = up ? S.t : NAP; if (up && !was && !all) S.ev.push(['rouse', null, n]);
    }
  }
};
// ['chime', d, height, high]: ordinary ones ring as you pass. High ones hang over the road and must be touched; they wake a better road.
THINGS.chime = { make: it => ({ high: !!it[3], near: 6 }), touch(S, C, o, i, dx, dy) { if (o.high ? Math.hypot(dx, dy) < 2.3 + (S.G.pull || 0) * .5 : dx > 0) { S.got[i] = 1; S.rung = i; S.rangT = S.t; addFlow(S, 1); S.ev.push(['chime', i]); } } };

// ---- firefly rides: they carry you along at one speed. Hold to rise, let go to sink. Nothing to miss, only things to steer round.
const trail = (o, x) => { const u = clamp((x - o.x) / o.len, 0, 1); return o.y + 1 - o.up * u + o.amp * Math.sin(u * o.n * Math.PI * 2); };
THINGS.swarm = {
  pad: true,
  // ['swarm', d, height, { len, up: climb over the ride, amp: height of the waves, n: how many waves }]
  make(it) { const o = it[3] || {}; return { len: o.len || 50, up: o.up || 0, amp: o.amp == null ? 3 : o.amp, n: o.n || 2, near: 8, wide: 40, w: 0 }; },
  touch(S, C, o, i, dx, dy) {
    if (S.carry || S.ride) return; const d = Math.hypot(dx, dy);
    if (d > 2.6) { if (S.on < 0 && dx < 3 && d < 7.5) { S.vx += clamp(-dx * 7 - S.vx, -80 * Core.DT, 60 * Core.DT); S.vy += clamp(-dy * 7 - S.vy, -100 * Core.DT, 100 * Core.DT); S.launched = true; S.jumped = false; } return; }
    if (S.on >= 0 && dx < -.4) return; S.got[i] = 1; S.on = S.rope = -1; S.swing = null; S.coy = S.buf = 0; S.dash = 0; addFlow(S, 2); S.carry = { t: 'swarm', i, vy: clamp(S.vy, -6, 6) }; S.ev.push(['swarm', i]);
  },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, mid = trail(o, S.x); c.vy = clamp(c.vy + (down ? -52 : 44) * dt, -13, 12); const off = S.y - mid; if (Math.abs(off) > 5.5) c.vy = clamp(c.vy - (off - 5.5 * Math.sign(off)) * 60 * dt, -13, 13);
    S.vx += clamp(14 - S.vx, -30 * dt, 30 * dt); S.vy = c.vy; S.x += S.vx * dt; S.y += c.vy * dt; S.s = S.vx; if (tracing(S)) { S.y += (trail(o, S.x) - S.y) * .3; c.vy = 0; }
    if (S.x > o.x + o.len) { launch(S, 14, -7); S.ev.push(['unswarm', S.carry ? S.carry.i : o.id]); }
  },
  hint: (S, C, hold, slip) => { const o = C.items[S.carry.i]; return S.y + S.carry.vy * (.13 + slip) > trail(o, S.x + 1.6); }
};

// ---- courses
const DREAM = ['dream', 0, 0], SWIFT = { belt: 9, haste: 5, look: 'swift' };
// A high road of sleeping stones over whatever is written next. Each stone: [gap, rise, length, items].
function stones(w, need, dx, dy, list) { let x = dx, y = dy; for (const [gap, up, len, items] of list) { x += gap; y -= up; w.ledge(x, y, len, 0, items, { need, look: 'stone', frail: 1e9, ink: 1 }); x += len; } return w; }
// A road over nothing that a chime wakes. Each stone: [gap, rise, length, items].
function span(w, list, look = 'stone') { for (const [gap, up, len, items] of list) w.gap(gap, -up, [], { rung: 1, look, frail: 1e9, ink: 1 }).g(len, 0, 0, items); return w; }
// A firefly ride over a gap of dx by dy. burrs and lights are the crests and troughs that get one: a burr on the inside of the bend, a light on the outside.
function ride(w, dx, dy, d, h, o, burrs = [], lights = [], more = []) {
  const y0 = dy * d / dx - h, spot = k => { const u = (k + .5) / (2 * o.n), side = k % 2 ? -1 : 1; return [d + o.len * u, y0 - o.up * u + o.amp * side, side]; }, put = (t, k, off, extra) => { const [x, y, side] = spot(k); return [t, x, dy * x / dx - y - off * side, ...extra]; };
  return w.gap(dx, dy, [['swarm', d, h, o], ...burrs.map(k => put('burr', k, -4.7, [1.3])), ...lights.map(k => put('light', k, 1.2, [])), ...more]);
}
const hop = len => ['line', len - 1.6, .14], far = len => ['line', len - 1.8, .6];
function after(C) {
  const d = C.items.find(o => o.t === 'dream'); if (d) d.x1 = C.last; // always in the picture
  // Hollow gets up while you run along his back, and everything on him rises too.
  const p = C.pieces.find(q => q.stag); if (!p) return; { let was = p; for (const q of C.pieces) if (q.look === 'antler') { q.from = was; was = q; } } const R = p.stag, a = p.x0 + 12, b = p.x0 + 62;
  p.bend = (x, px) => { const u = clamp((px - a) / (b - a), 0, 1); return -R * u * u * (3 - 2 * u); };
  C.items.forEach(o => { if (o.x > p.x0 && o.x < p.x1 && o.t !== 'dream') { o.on = p; o.y += p.bend(o.x, o.x); } });
  const n = C.pieces.find(q => q.main && q.x0 > p.x1 - .1); for (let i = 0; i < C.main.length; i++) { const x = C.x0 + i * 2; if (x > p.x1 && x < n.x0) C.main[i] = n.ys[0]; }
}
root.Courses.add({ name: 'Silent Reach', village: 'Candlemere', after,
 secret: [{ id: 'under', name: 'The Unlit Stair', line: 'No lamps. No voices. Only what you carry.', theme: 4, swift: 66, rush: 1.1, hush: { from: 30, to: 640, v: 11.6 }, spice: { gap: 26, room: 9.5, mix: ['wide', 2, 'duck', 1], wide: 5 }, card: 'I put out every lamp in the Reach so that it would stop looking for us. I am sorry. You can light them again now. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(24, 9, .3, [['row', 4, 9]]).g(14, 1, 0, [['chime', 6, 0], far(14)]);
  span(w, [[7, .6, 13, [hop(13)]], [6, 1.6, 8, [hop(8)]], [6, 1.6, 8, [hop(8)]], [6, -1, 8, [['light', 4, 3.6], hop(8)]], [6, 1.6, 9, [far(9)]]]).gap(11, 2).g(20, 4, .2, [['beacon', 7]])
  .g(12, 0, 0, [far(12)]).shot(0, 86, { zoom: 7, up: 2 }); ride(w, 84, -8, 8, 3, { len: 62, up: 8, amp: 4.4, n: 2.5 }, [0, 1, 2, 3, 4], [2]).g(24, 3, 0, [['calm', 14, 0]]).g(20, 6, .3, [['beacon', 5]])
  .g(12, 0, 0, [['chime', 4, 0], hop(12)]); span(w, [[6, 1.8, 8, [hop(8)]], [6, 1.8, 8, [hop(8)]], [6, 1.8, 8, [hop(8)]], [6, 1.8, 14, [['bell', 7, 3.4], hop(14)]], [6, 0, 8, [far(8)]]]).gap(12, 1).g(20, 4, .2, [['light', 8, 1.4], ['calm', 9, 0], ['calm', 15, 0]])
  .g(14, 0, 0, [far(14)]).gap(38, -3, [['flower', 6, 16, -1], ['moth', 16, 3.4, .3], ['flower', 27, 17, 0], ['light', 21, 8]]).g(22, 5, .2, [['beacon', 7]])
  .g(24, 12, .6, [['row', 1, 10]]).g(10, 1.2, -.6, [['free', 8, [.5, .3, 9], 16]]).shot(0, 60, { zoom: 9, up: 3 }); ride(w, 74, 4, 16, 5, { len: 46, up: -4, amp: 5, n: 1.5 }, [0, 1, 2], [], [['card', 38, 6]]).g(24, 3, 0, [['calm', 14, 0]]).g(16, 3, .2, [['beacon', 4]])
  .g(12, 0, 0, [['chime', 4, 0], hop(12)]); for (let i = 0; i < 7; i++) span(w, [[6, i % 2 ? 2.2 : -.8, i === 3 ? 13 : 8, [hop(i === 3 ? 13 : 8)].concat(i === 3 ? [['light', 5, 3.6]] : [])]]);
  w.gap(7, 1).g(22, 8, .5, [['row', 1, 8]]).g(10, 1.2, -.6, [['free', 7, 9, 16]]).gap(34, 12, [['hoop', 14, 11]]).g(24, 5, .1, [['light', 10, 1.4]]).g(46, 0, 0); }],
courses: [
[{ id: 'shore', name: 'The Quiet Shore', line: 'The stones are asleep. Your lights wake them.', theme: 0, dark: .9, swift: 47, rush: .6, spice: { gap: 22, room: 9, mix: [0, 2, 'wide'], wide: 4.5 }, card: 'To whoever is making that noise. Please do not stop. It is the first thing we have heard in nine years. Perrin, lamplighter.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(18, 7, .3, [['row', 4, 8]]).g(12, 1, 0).say('Sleeping stones wake for your lights', -10);
  stones(w, 2, 5, -2.8, [[0, 0, 10, [['row', 2, 4]]], [5, 2, 9, [['row', 1, 4]]], [5, 2, 16, [['light', 5, 1.4], ['row', 7, 5]]]]).g(12, 0, 0, [hop(5)]).g(42, 1, 0, [['bramble', 17, 1.6], ['bramble', 31, 1.6, 1.3, 2]]).g(18, 5, .2, [['beacon', 8], ['row', 10, 5]])
  .g(14, 1, 0, [['line', 12.2, .5]]).gap(11, 1).g(20, 2, 0, [['light', 14, 1.4], ['calm', 9, 0], ['calm', 17, 0]]).g(16, 6, .4, [['row', 2, 7]]).g(10, 1, -.5, [['free', 8, 1.4, 15]]).gap(17, 1, [['light', 9, 6.8]]).g(18, 4, 0, [['beacon', 7]])
  .g(10, 0, 0).say('The number is how many lights it needs. This road needs four', -8);
  stones(w, 4, 4, -2.8, [[0, 0, 9, [['row', 2, 3]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2, 24, [['row', 2, 12], ['light', 9, 3.4], ['card', 22, 5]]]]).g(10, 0, 0, [hop(4)]).g(30, 0, 0, [['moth', 16, 1, .4], ['line', 12.2, .4]]).g(26, 2, 0, [['bramble', 10, 4.5], ['light', 20, 1.4]]).g(18, 5, .3, [['beacon', 7], ['row', 9, 6]])
  .g(12, 0, 0, [far(12)]).gap(30, -2, [['flower', 6, 16, -1], ['flower', 17, 16, 1], ['light', 12, 7.4]]).g(20, 5, .2, [['beacon', 7], ['row', 9, 6]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'fast']]).ledge(9, -7.4, 38, 2, [['row', 3, 18]], SWIFT).g(30, 1, 0, [['bramble', 20, 1.6, 1.3, 1], ['light', 25, 1.4]]).gap(7, 1).g(20, 5, .2, [['beacon', 8]])
  .g(10, 0, 0); stones(w, 3, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 20, [['row', 1, 10], ['light', 17, 1.4]]]]).g(54, 1, 0, [hop(4), ['bramble', 27, 1.6], ['bell', 36, 3.4], ['bramble', 47, 1.6, 1.3, 2]])
  .g(24, 12, .55, [['beacon', 3], ['row', 4, 10]]).g(10, 1, -.55, [['free', 8, 9, 16]]).shot(-6, 44, { zoom: 8, up: 3 }).gap(28, 8, [['hoop', 12, 9]]).g(20, 5, .2, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'chime', name: 'Chime Bridge', line: 'Ring the chime. The road wakes up in front of you.', theme: 1, dark: .65, swift: 60, rush: .7, spice: { gap: 20, room: 8.5, mix: [2, 'duck', 1, 'wide'], wide: 5 }, card: 'The bridge used to sing when children crossed it. I have hung the chimes back up. I could not make myself ring one. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(18, 7, .3, [['row', 4, 8]]).g(16, 1, 0, [['chime', 5, 0], hop(16)]).say('Chimes wake the road ahead', -13);
  span(w, [[6, .8, 11, [hop(11)]], [6, .8, 11, [hop(11)]], [6, -.6, 11, [hop(11)]]]).gap(6, 1).g(20, 5, .2, [['beacon', 7], ['row', 9, 6]])
  .g(16, 1, 0, [['bramble', 9, 1.6, 1.3, 2], ['line', 5.8, .14]]).g(14, 0, 0, [['chime', 5, 0], far(14)]);
  span(w, [[10, 0, 10, [hop(10)]], [6, 1.8, 9, [['light', 4, 3.6], hop(9)]], [6, 1.8, 9, [hop(9)]], [6, 1.8, 10, [far(10)]]]).gap(14, 3, [['light', 7, 6]]).g(20, 5, .3, [['beacon', 7], ['row', 9, 5], ['calm', 15, 0], ['calm', 24, 0]])
  .g(18, 8, .5, [['row', 1, 9], ['calm', 10, 0], ['calm', 17, 0]]).g(10, 1, -.5, [['free', 8, 1.4, 15]]).gap(16, 2, [['light', 8, 6.8]]).g(18, 3, 0, [['beacon', 8]])
  .say('That one hangs high. Jump for it', -4).g(26, 0, 0, [['chime', 12, 5, 1], ['line', 8, .4]]).ledge(-8, -3.2, 9, 0, [['row', 1, 4]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).ledge(6, -5.6, 9, 0, [['row', 1, 4]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).ledge(20, -8, 24, 2, [['row', 1, 6], ['light', 12, 1.4], ['light', 17, 1.4], ['card', 21, 5]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).g(46, 2, 0, [['bramble', 9, 1.6], ['bramble', 24, 4.5], ['bell', 35, 3.4]])
  .g(16, 4, .2, [['beacon', 5]]).g(14, 0, 0, [['chime', 4, 0], hop(14)]);
  span(w, [[6, 1.6, 15, [['bell', 8, 3.4], hop(15)]], [6, 1.6, 9, [hop(9)]], [6, -1, 15, [['bramble', 8, 1.4], hop(15)]], [6, 1.6, 10, [far(10)]]]).gap(12, 1).g(20, 5, .3, [['beacon', 6], ['row', 8, 6]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'wild']]).ledge(9, -7.4, 30, 2, [['light', 6, 3.2], ['bramble', 13, 1.6], ['light', 13, 4.3], ['light', 21, 1.4], ['row', 23, 4]]).g(26, 1, 0, [['moth', 14, 1, .4], ['line', 10.2, .4]]).g(16, 3, 0, [['beacon', 6]])
  .g(12, 0, 0, [['chime', 3, 0], hop(12)]).shot(0, 100, { zoom: 6, up: 3 }); for (let i = 0; i < 6; i++) span(w, [[6, i % 3 === 2 ? -1.4 : 2, i === 3 ? 13 : 9, [hop(i === 3 ? 13 : 9)].concat(i === 3 ? [['light', 5, 3.6], ['beacon', 2]] : [])]]);
  w.gap(7, 1).g(24, 12, .55, [['row', 1, 11]]).g(10, 1, -.55, [['free', 8, 9, 16]]).gap(30, 9, [['hoop', 13, 9.6]]).g(20, 5, .2, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'drift', name: 'Firefly Drift', line: 'Let them carry you. Hold to rise, let go to sink.', theme: 2, dark: 1.1, swift: 56, rush: .8, spice: { gap: 14, room: 8, mix: [1, 'wide', 2, 'duck'], wide: 5 }, card: 'They only gather round people who are not afraid. They have been round my window every night this week. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(20, 8, .3, [['row', 4, 9]]).g(12, 1, 0, [far(12)]).say('Hold to rise, let go to sink', -8);
  ride(w, 70, -2, 8, 3, { len: 48, up: 3, amp: 2.6, n: 2 }, [], [2]).g(26, 2, 0, [['calm', 14, 0]]).g(18, 5, .2, [['beacon', 7], ['row', 9, 5]])
  .g(16, 1, 0, [['bramble', 9, 1.6, 1.3, 1], ['line', 5.8, .14]]).g(12, 0, 0, [far(12), ['calm', 5, 0]]);
  ride(w, 86, -6, 8, 3, { len: 64, up: 6, amp: 4, n: 2.5 }, [1, 2, 3, 4], [3]).g(26, 2, 0, [['calm', 14, 0]]).g(20, 6, .3, [['beacon', 6], ['row', 8, 6]])
  .g(12, 0, 0, [['chime', 3, 0], hop(12)]); span(w, [[6, 1.8, 9, [hop(9)]], [6, 1.8, 9, [['light', 4, 3.6], hop(9)]], [6, 1.8, 10, [far(10)]]]).gap(12, 2).g(18, 3, 0, [['beacon', 7]])
  .g(10, 0, 0); stones(w, 3, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 20, [['light', 6, 1.4], ['row', 8, 4], ['card', 18, 5]]]]).g(50, 1, 0, [hop(4), ['bramble', 23, 5], ['moth', 38, 1, .4], ['line', 34, .4]])
  .g(18, 8, .5, [['beacon', 3], ['row', 4, 7]]).g(10, 1, -.5, [['free', 8, [.5, .3, 9], 16]]).shot(4, 84, { zoom: 8, up: 2 });
  ride(w, 94, 6, 15, 5, { len: 64, up: -4, amp: 5, n: 2 }, [0, 1, 2, 3], [0, 1, 2]).g(26, 2, 0, [['calm', 14, 0]]).g(20, 5, .2, [['beacon', 6]])
  .g(24, 12, .55, [['row', 1, 10]]).g(10, 1, -.55, [['free', 8, 9, 16]]).gap(30, 9, [['hoop', 13, 9.6]]).g(20, 5, .2, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'pale', name: 'The Pale Orchard', line: 'Pick well, and the whole orchard lights up.', theme: 3, dark: .95, swift: 55, rush: .8, spice: { gap: 18, room: 8, mix: ['wide', 2, 'duck', 'moth'], wide: 5 }, card: 'We planted one tree for every voice we lost. Tonight three of them are humming. I counted twice. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(18, 7, .3, [['row', 4, 8]]).g(8, 0, 0);
  stones(w, 3, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 22, [['row', 1, 5], ['light', 12, 1.4], ['row', 14, 4]]]]).g(52, 1, 0, [hop(4), ['bell', 14, 3.4], ['bramble', 26, 1.6, 1.3, 2], ['bramble', 40, 5]]).g(18, 5, .2, [['beacon', 7], ['row', 9, 5]])
  .g(12, 0, 0, [far(12)]).gap(38, -4, [['moth', 6, 1, .5], ['flower', 15, 16.6, -1], ['moth', 26, 4.4, .4], ['light', 20, 7.4]]).g(20, 5, .3, [['beacon', 7], ['row', 9, 5]])
  .g(24, 0, 0, [['chime', 11, 5, 1], ['line', 7, .4]]).ledge(-7, -3.2, 9, 0, [['row', 1, 4]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).ledge(7, -5.8, 9, 0, [['row', 1, 4]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).ledge(21, -8.2, 22, 2, [['light', 6, 1.4], ['row', 8, 4], ['light', 16, 1.4]], { rung: 1, look: 'stone', frail: 1e9, ink: 1 }).g(46, 2, 0, [['moth', 14, 1, .4], ['line', 10.2, .4], ['bramble', 32, 1.6, 1.3, 1]])
  .g(18, 8, .5, [['beacon', 3], ['row', 4, 7]]).g(10, 1, -.5, [['free', 8, 1.6, 15]]).gap(16, 1, [['light', 8, 6.8]]).g(18, 3, 0, [['beacon', 9]])
  .g(12, 0, 0, [far(12)]); ride(w, 76, -6, 8, 3, { len: 54, up: 6, amp: 3.8, n: 2 }, [1, 2, 3], [2]).g(26, 2, 0, [['calm', 14, 0]]).g(18, 5, .3, [['beacon', 6], ['row', 8, 5]])
  .say('Five lights wakes the crown of the orchard', -14).g(10, 0, 0); stones(w, 5, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.4, 8, [['row', 1, 3]]], [5, 2.4, 8, [['row', 1, 3]]], [5, 2.4, 30, [['row', 1, 15], ['light', 9, 3.6], ['card', 27, 5]]]]).g(76, 1, 0, [hop(4), ['bramble', 26, 1.6, 1.3, 2], ['bell', 35, 3.4], ['bramble', 47, 5], ['light', 55, 1.4], ['bramble', 66, 1.6]]).g(18, 5, .2, [['beacon', 6], ['row', 8, 5]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'fast']]).ledge(9, -7.4, 40, 2, [['row', 3, 19]], SWIFT).g(32, 1, 0, [['bramble', 20, 1.6, 1.3, 1], ['light', 26, 1.4]]).gap(7, 1).g(18, 4, .2, [['beacon', 7]])
  .g(24, 13, .6, [['row', 1, 10]]).g(10, 1, -.6, [['free', 8, 9, 16]]).shot(-6, 46, { zoom: 8, up: 3 }).gap(32, 11, [['hoop', 13, 10.6]]).g(20, 5, .2, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'deep', name: 'The Deep Quiet', line: 'This is where the Hush sleeps. Do not let it catch you.', theme: 4, dark: .4, swift: 56, rush: .8, hush: { from: 26, to: 640, v: 11.45 }, spice: { gap: 19, room: 8.5, mix: ['duck', 2, 'wide', 1], wide: 5 }, card: 'It is not chasing you. It has never heard anyone laugh before, and it wants to know where the sound goes. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(24, 11, .5, [['row', 5, 8]]).say('Something heard you. Run!', -14).g(10, 1, -.45, [['free', 8, .8, 15]]).gap(16, 2, [['light', 8, 6.4]]).g(18, 4, 0, [['beacon', 8]])
  .g(12, 0, 0, [['chime', 3, 0], hop(12)]); span(w, [[6, 1, 9, [hop(9)]], [6, 1, 9, [hop(9)]], [6, 1, 9, [['light', 4, 3.6], hop(9)]], [6, 1, 10, [far(10)]]]).gap(11, 2).g(20, 5, .3, [['beacon', 6], ['row', 8, 6], ['calm', 16, 0], ['calm', 24, 0]])
  .g(12, 0, 0, [far(12)]); ride(w, 74, -4, 8, 3, { len: 52, up: 5, amp: 4, n: 2 }, [1, 2, 3], [2]).g(26, 2, 0, [['calm', 14, 0]]).g(18, 5, .2, [['beacon', 6], ['row', 8, 5]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'fast']]).ledge(9, -7.4, 38, 2, [['row', 3, 17]], SWIFT).g(26, 1, 0, [['light', 7, 1.4], ['calm', 9, 0], ['calm', 15, 0]]).gap(6, 1).g(18, 3, 0, [['beacon', 7]])
  .g(10, 0, 0); stones(w, 3, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 22, [['row', 1, 6], ['light', 13, 1.4], ['card', 20, 5]]]]).g(54, 1, 0, [hop(4), ['bramble', 27, 1.6, 1.3, 2], ['bell', 36, 3.4], ['bramble', 47, 1.6]])
  .g(16, 7, .5, [['beacon', 3], ['row', 4, 6]]).g(10, 1, -.5, [['free', 8, 1.6, 15]]).gap(16, 1, [['light', 8, 6.8]]).g(18, 2, 0, [['beacon', 9]])
  .g(12, 0, 0, [['chime', 2, 0], hop(12)]).shot(0, 110, { zoom: 6, up: 3 }); for (let i = 0; i < 7; i++) span(w, [[6, [1.8, 1.8, -1.2, 1.8, 1.8, -1.2, 1.8][i], i === 3 ? 14 : 8.5, [hop(i === 3 ? 14 : 8.5)].concat(i === 3 ? [['beacon', 2], ['light', 6, 3.6]] : [])]]);
  w.gap(7, 1).g(24, 13, .6, [['row', 1, 11]]).g(10, 1.2, -.6, [['gust', 8, 19, 15], ['free', 7, 9, 16]]).shot(-4, 52, { zoom: 9, up: 3 }).gap(38, 12, [['hoop', 16, 14], ['light', 28, 9]]).g(24, 5, .1).g(48, 1, 0); }],

[{ id: 'hollow', name: 'Hollow', line: 'He carried the light up here once. He is only sleeping.', theme: 5, dark: .1, swift: 63, rush: .8, spice: { gap: 17, room: 8.2, mix: [2, 'duck', 'wide', 1], wide: 5 }, card: 'He stood up. He stood up! You could hear it from every window in the Reach. We are all awake now. Come and see. Perrin.' }, w => { w
  .g(10, 1, 0, [DREAM]).g(20, 8, .3, [['row', 4, 9]]).g(12, 0, 0, [['chime', 3, 0], hop(12)]);
  span(w, [[6, 1.6, 9, [hop(9)]], [6, 1.6, 15, [['bell', 8, 3.4], hop(15)]], [6, 1.6, 10, [far(10)]]]).gap(12, 2, [['light', 6, 6]]).g(20, 5, .2, [['beacon', 7], ['row', 9, 6]])
  .g(10, 0, 0); stones(w, 3, 3, -2.8, [[0, 0, 9, [['row', 1, 4]]], [5, 2.2, 8, [['row', 1, 3]]], [5, 2.2, 20, [['row', 1, 5], ['light', 12, 1.4]]]]).g(48, 1, 0, [hop(4), ['bramble', 23, 1.6, 1.3, 1], ['bramble', 37, 5]])
  .g(18, 5, .2, [['beacon', 6]]).g(12, 0, 0, [far(12)]); ride(w, 80, 2, 8, 3, { len: 58, up: 0, amp: 4.6, n: 2 }, [0, 1, 2, 3], [1, 2]).g(26, 2, 0, [['calm', 14, 0]]).g(18, 4, 0, [['beacon', 8]])
  .g(10, 0, 0, [hop(10)]).say('Quietly now', -9)
  // Hollow: his back, his neck, then his antlers, which wake one tine at a time.
  .shot(2, 82, { zoom: 11, up: 3 }).shot(84, 96, { zoom: 13, up: 5 }).gap(6, 0, [], { stag: 24, look: 'stag', ink: 1 }).g(20, -1, 0, [['beacon', 3], ['row', 6, 6]]).g(44, 1, 0, [['row', 2, 6], ['light', 17, 1.4], ['bell', 27, 3.6], ['row', 32, 5]]).g(14, -4, -.3, [['chime', 5, 0], ['line', 12.4, .14]]);
  span(w, [[6, 25, 9, [hop(9)]], [6, 2.2, 8, [hop(8)]], [6, 2.2, 8, [['light', 4, 3.6], hop(8)]], [6, 2.2, 14, [['beacon', 2], hop(14)]], [6, 2.2, 8, [hop(8)]], [6, 2.2, 8, [['light', 4, 3.6], hop(8)]], [6, 2.2, 14, [['row', 1, 5], far(14)]]], 'antler')
  .shot(0, 96, { zoom: 14, up: 2 }); ride(w, 98, 22, 12, 2, { len: 64, up: -16, amp: 4, n: 1.5 }, [], [1], [['card', 33, 1], ['hoop', 86, 3]]).g(28, 4, 0, [['beacon', 13], ['calm', 14, 0]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'wild']]).ledge(9, -7.4, 30, 2, [['light', 6, 3.2], ['bramble', 13, 1.6], ['light', 13, 4.3], ['light', 21, 1.4]]).g(32, 1, 0, [['moth', 19, 1, .4], ['line', 15.2, .4]])
  .g(24, 13, .6, [['beacon', 3], ['row', 4, 9]]).g(10, 1, -.6, [['free', 8, 9, 16]]).gap(34, 13, [['hoop', 14, 11]]).g(20, 5, .2, [['light', 9, 1.4]]).g(46, 0, 0); }]
] });
root.Silent = { stones, span, ride, hop, far, SWIFT };
if (!root.document) return;
// ---- art: ink-dark ground with glowing edges, under skies full of colour
const { disc, poly, mix, halo, leaf, house, folk, CREAM, INK, LIGHT, yAt } = Art, TAU = Math.PI * 2, GLOW = '#fff3a8', FLY = '#e8ff7a';
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const curve = (g, a, b, c, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); };
const box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const dome = (g, x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w, y - h * 1.3, x + w, y - h * 1.3, x + w, y); g.quadraticCurveTo(x, y + h * .28, x - w, y); g.fill(); };
const mood = t => (t.name || '').split('-')[1];
const theme = (name, sky, sun, far, mist, grass, lip, soil, deep, leafs, bloom, more) => Object.assign({ name: 'silent-' + name, sky, sun, far, mist, grass, lip, soil, deep, leaf: leafs, bloom, style: 'silent' }, more);
const themes = [
  theme('shore', ['#10224f', '#2c5f8f', '#6fc3b4', '#ffe3b0'], [.68, .44, 60, '#fff1cf'], ['#5c9fb0', '#35708f', '#234a70'], '#c6ecdc', '#2fd6b0', '#d8ffe9', '#2c2f66', '#191a44', ['#5ff0d8', '#8f7bff', '#2a8f9c'], '#ffb3e6', { stars: 1 }),
  theme('chime', ['#1c1250', '#5a3aa6', '#d07bc8', '#ffd0b8'], [.3, .28, 46, '#fff6ff'], ['#a873cc', '#7450a8', '#48327e'], '#f6c6e2', '#8f7bff', '#f1e8ff', '#3a2468', '#201446', ['#ffd84f', '#c9a8ff', '#6a48c0'], '#7df9ff', { stars: 1 }),
  theme('drift', ['#06243a', '#0f6462', '#6cb86a', '#fff0a0'], [.62, .5, 78, '#fffbd0'], ['#4a9c7a', '#287264', '#164a50'], '#dcf2a8', '#b8e84a', '#fbffd0', '#1f3f58', '#102538', ['#e6ff7a', '#3fcf96', '#1f8078'], '#ffe14a'),
  theme('pale', ['#4560b0', '#93b4ea', '#ecd8f2', '#fff0e6'], [.7, .34, 70, '#ffffff'], ['#b8c4ee', '#8d9fdc', '#667cc2'], '#f8eefa', '#ffffff', '#c4ecff', '#5566b4', '#303c80', ['#ffffff', '#ffc4e0', '#8fa6ea'], '#ff6fae', { pale: 1 }),
  theme('deep', ['#05041c', '#1f1056', '#5a2090', '#e0448e'], [.5, .2, 34, '#ffd6f2'], ['#5a309a', '#381f74', '#221452'], '#a452b8', '#ff4f9a', '#ffd6ea', '#2a1458', '#140a34', ['#ff7fbf', '#7d5bff', '#43249a'], '#5df2ff', { stars: 1 }),
  theme('hollow', ['#0a1c4a', '#2f5cb4', '#ff9a7a', '#ffe9a8'], [.66, .5, 92, '#fff3c4'], ['#8a90cc', '#5463a8', '#303f80'], '#ffd8bc', '#ffc94a', '#fff6d0', '#2c3474', '#181c4a', ['#ffb52e', '#5ff0d8', '#3f5cc0'], '#ff6fae', { stars: 1 })
];
const plants = [
  // a tall glowing mushroom with a small one beside it
  (g, t) => { g.lineCap = 'round'; curve(g, [0, 0], [-.5, -4], [.3, -7.4], t.deep, .9); curve(g, [0, 0], [-.5, -4], [.3, -7.4], t.leaf[2], .5); halo(g, .3, -7.2, 4.4, t.leaf[0], .55); dome(g, .3, -7, 3.2, 2.3, t.deep); dome(g, .3, -7.15, 2.9, 2, t.leaf[1]); for (const [x, y, r] of [[-1.2, -7.9, .34], [.5, -8.4, .42], [1.7, -7.7, .28]]) disc(g, x, y, r, t.leaf[0]); curve(g, [1.5, 0], [2.1, -1.6], [2.2, -3.1], t.leaf[2], .4); dome(g, 2.2, -2.9, 1.35, 1, t.leaf[0]); },
  // a weeping tree hung with little lamps
  (g, t, r) => { g.lineCap = 'round'; curve(g, [0, 0], [-1, -5], [.6, -9], t.deep, .9); for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const x = .5 + s * (1.2 + n * 1.05), y = -9 + n * .7, e = y + 3.4 + r() * 2.2; g.strokeStyle = t.deep; g.lineWidth = .3; g.beginPath(); g.moveTo(.4, -8.6); g.bezierCurveTo(.5 + s, -10.4, x, -10.2 + n * .4, x, e); g.stroke(); for (let k = 0; k < 4; k++) leaf(g, x, y + 1 + k * .8, .8, .22, k % 2 ? .6 : 2.5, t.leaf[(n + k) % 3]); halo(g, x, e, 1.4, t.leaf[0], .9); disc(g, x, e, .3, CREAM); } },
  // curled fern
  (g, t) => { g.lineCap = 'round'; for (let n = 0; n < 4; n++) { const s = n - 1.5, h = 2 + (n % 2) * .9, x = s * .8, d = s < 0 ? -1 : 1; g.strokeStyle = t.leaf[n % 3]; g.lineWidth = .32; g.beginPath(); g.moveTo(s * .2, 0); g.quadraticCurveTo(s * .3, -h * .7, x, -h); g.stroke(); g.beginPath(); g.arc(x + d * .42, -h, .42, d < 0 ? 0 : Math.PI, (d < 0 ? 0 : Math.PI) + d * 4.6, d < 0); g.stroke(); } },
  // drooping bell flowers with a light inside
  (g, t, r) => { g.lineCap = 'round'; for (let n = 0; n < 3; n++) { const x = (n - 1) * 1.1, h = 1.8 + r() * 1.2; curve(g, [x * .5, 0], [x * .5, -h * 1.4], [x + .5, -h], t.leaf[2], .22); halo(g, x + .5, -h + .5, 1.3, t.bloom, .8); poly(g, [[x + .05, -h + .75], [x + .25, -h], [x + .75, -h], [x + .95, -h + .75]], t.bloom); disc(g, x + .5, -h + .75, .17, CREAM); } },
  // a stack of old candles
  (g, t) => { for (const [x, h, w] of [[-1.3, 2.4, .9], [.1, 4.2, 1.1], [1.4, 1.6, .8]]) { halo(g, x, -h - .7, 2.4, GLOW, .85); box(g, x - w / 2, -h, w, h + .1, .2, t.leaf[1]); box(g, x - w / 2, -h, w * .36, h + .1, .2, mix(t.leaf[1], '#ffffff', .4)); box(g, x - w / 2 - .12, -h - .1, w + .24, .4, .2, mix(t.leaf[1], '#ffffff', .55)); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(x, -h - 1.4); g.quadraticCurveTo(x + .42, -h - .5, x, -h - .15); g.quadraticCurveTo(x - .42, -h - .5, x, -h - 1.4); g.fill(); } }
];
function tower(g, t, x, h, s, col, lit, r) {
  const k = Math.floor(r() * 4); g.fillStyle = col;
  if (k === 0) { g.fillRect(x - 5 * s, -h * 1.3, 10 * s, h * 1.3); dome(g, x, -h * 1.25, 38 * s, 30 * s, col); g.globalAlpha = .7; dome(g, x - 6 * s, -h * 1.3 - 6 * s, 20 * s, 12 * s, lit); g.globalAlpha = 1; }
  else if (k === 1) { for (const [d, q] of [[-22, .7], [0, 1.25], [20, .9]]) { g.fillStyle = col; g.fillRect(x + d * s - 8 * s, -h * q, 16 * s, h * q); g.fillStyle = t.mist; g.beginPath(); g.ellipse(x + d * s, -h * q - 9 * s, 4 * s, 9 * s, 0, 0, TAU); g.fill(); } }
  else if (k === 2) { g.strokeStyle = col; g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x - 34 * s, 0); g.lineTo(x - 34 * s, -h * .7); g.arc(x, -h * .7, 34 * s, Math.PI, 0); g.lineTo(x + 34 * s, 0); g.stroke(); g.strokeStyle = lit; g.lineWidth = 1.6 * s; for (let n = -2; n <= 2; n++) { g.beginPath(); g.moveTo(x + n * 11 * s, -h * .7 - 26 * s); g.lineTo(x + n * 11 * s, -h * .7 + (4 - Math.abs(n) * 6) * s); g.stroke(); g.fillStyle = lit; g.fillRect(x + n * 11 * s - 2.4 * s, -h * .7 + (4 - Math.abs(n) * 6) * s, 4.8 * s, 15 * s); } }
  else { g.fillRect(x - 15 * s, -h, 30 * s, h); poly(g, [[x - 21 * s, -h], [x + 4 * s, -h - 44 * s], [x + 19 * s, -h]], col); g.fillStyle = lit; for (let n = 0; n < 6; n++) g.fillRect(x - 9 * s + n % 2 * 12 * s, -h + (12 + (n >> 1) * 17) * s, 5 * s, 9 * s); }
}
function sky(g, t, W, H, u) {
  const X = t.sun[0] * W, Y = t.sun[1] * H, m = mood(t); g.lineWidth = 1.4 * u; g.strokeStyle = CREAM; for (let n = 1; n < 5; n++) { g.globalAlpha = .2 - n * .035; g.beginPath(); g.arc(X, Y, (70 + n * 46) * u, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  if (m === 'chime' || m === 'pale') { g.strokeStyle = CREAM; g.lineWidth = 1 * u; for (let n = 0; n < 9; n++) { const x = W * (.05 + n * .117), l = H * (.08 + (n * 37 % 10) * .018); g.globalAlpha = .4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke(); g.fillStyle = CREAM; g.beginPath(); g.roundRect(x - 2 * u, l, 4 * u, 17 * u, 2 * u); g.fill(); } g.globalAlpha = 1; }
  // Hollow is in the stars before you ever meet him.
  if (m === 'hollow' || m === 'deep') { const P = [[0, 40], [22, 34], [44, 36], [58, 20], [66, 4], [74, 8], [64, -12], [54, -26], [60, -40], [70, -14], [82, -28], [78, -44], [44, 36], [46, 62], [44, 84], [2, 42], [6, 64], [2, 86]], E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 8], [4, 9], [9, 10], [10, 11], [2, 13], [13, 14], [0, 16], [16, 17]], q = u * 1.25, ox = W * .12, oy = H * .3; g.strokeStyle = CREAM; g.lineWidth = 1 * u; g.globalAlpha = .4; g.beginPath(); for (const [a, b] of E) { g.moveTo(ox + P[a][0] * q, oy + P[a][1] * q); g.lineTo(ox + P[b][0] * q, oy + P[b][1] * q); } g.stroke(); g.globalAlpha = 1; for (const [x, y] of P) { halo(g, ox + x * q, oy + y * q, 7 * u, CREAM, .8); disc(g, ox + x * q, oy + y * q, 1.5 * u, '#ffffff'); } }
}
function air(g, t, W, H, camx, time, u) {
  g.save(); const m = mood(t), n = m === 'drift' ? 26 : 15, col = m === 'pale' ? '#ff9ccb' : m === 'deep' ? '#ff9ad0' : FLY, L = [[], [], [], []];
  for (let q = 0; q < n; q++) { const x = ((q * 131 - camx * (4 + q % 3 * 4) + Math.sin(time * .7 + q * 2) * 26 * u) % (W + 40) + W + 40) % (W + 40) - 20, y = H * (.12 + (q * .173) % .72) + Math.cos(time * .9 + q) * 14 * u, a = .35 + .65 * Math.max(0, Math.sin(time * 1.7 + q * 2.3)); halo(g, x, y, (6 + q % 3 * 3) * u, col, a * .8); (L[Math.min(3, (a - .35) / .65 * 4 | 0)] || L[0]).push(x, y, (1 + q % 3 * .5) * u); } g.fillStyle = '#ffffff'; L.forEach((l, k) => { if (!l.length) return; g.globalAlpha = .35 + .65 * (k + .5) / 4; g.beginPath(); for (let i = 0; i < l.length; i += 3) { g.moveTo(l[i] + l[i + 2], l[i + 1]); g.arc(l[i], l[i + 1], l[i + 2], 0, TAU); } g.fill(); }); g.restore();
}

// ---- the road itself
// Sockets in a stone, one for each light it wants. The ones you can fill are filled by your own lights as you come near; the rest stay hollow. The number says it again.
function sockets(g, p, y, S, on, time) {
  const n = p.need || 0; if (!n) return; const w = p.x1 - p.x0, gap = Math.min(1.75, (Math.min(w, 11) - 1) / n), x0 = p.x0 + Math.min(w, 11) / 2, far = p.x0 - S.x, was = g.globalAlpha, enough = on || S.lights >= n; g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + (i - (n - 1) / 2) * gap, come = clamp((34 - far - i * 2.6) / 7, 0, 1), k = i < S.lights || on ? come : 0; disc(g, x, y, .82, INK); disc(g, x, y, .62, '#3a3f7c'); g.strokeStyle = k ? LIGHT : '#c4c8ee'; g.lineWidth = .15; g.beginPath(); g.arc(x, y, .7, .2, Math.PI - .2); g.stroke();
    if (k > 0 && k < 1 && S.on !== -9) { const sx = S.x - 1.2, sy = S.y - 1.6, mx = (sx + x) / 2, my = Math.min(sy, y) - 5, a = 1 - k, X = a * a * sx + 2 * a * k * mx + k * k * x, Y = a * a * sy + 2 * a * k * my + k * k * y; g.globalAlpha = .5 * Math.sin(k * Math.PI); line(g, [[sx, sy], [mx, (my + Math.min(sy, y)) / 2], [X, Y]], LIGHT, .16); g.globalAlpha = 1; halo(g, X, Y, 2, LIGHT, 1); disc(g, X, Y, .42, '#ffffff'); g.globalAlpha = was; }
    if (k >= 1) { const u = 1 + .1 * Math.sin(time * 5 + i); halo(g, x, y, 1.9 * u, LIGHT, 1); disc(g, x, y, .5 * u, LIGHT); disc(g, x - .1, y - .12, .2, '#ffffff'); }
    else if (!enough && i >= S.lights) { g.globalAlpha = (.45 + .45 * Math.sin(time * 6)) * was; g.strokeStyle = '#ff9ccb'; g.lineWidth = .18; g.beginPath(); g.arc(x, y, 1.02, 0, TAU); g.stroke(); g.globalAlpha = was; }
  }
  if (p.lead && far > -3) { const x = p.x0 - .2, Y = y - 3.7; g.globalAlpha = clamp(was * 1.5, 0, 1); line(g, [[x, Y + 1], [x, y - 1]], INK, .45); disc(g, x, Y, 1.42, INK); disc(g, x, Y, 1.16, enough ? LIGHT : '#e9e6ff'); g.fillStyle = INK; g.font = "400 1.75px 'Bowlby One', Impact, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, Y + .08); g.textBaseline = 'alphabetic'; }
  g.restore();
}
function slabs(g, p, t, time, S, bone) {
  const y = p.ys[0], w = p.x1 - p.x0, k = p.woke == null ? 1 : clamp((time - p.woke) * (root.Feel && root.Feel.calm ? 9 : 4), 0, 1), pop = Math.sin(k * Math.PI) * .5; g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = .25 + k * .75;
  if (bone) { const f = p.from, head = f && f.stag, a = f ? f.x1 - (head ? 2 : 3.2) : p.x0 - 6, b = f ? (head ? surf(f, f.x1 - 2, S.x) - .3 : f.ys[0] + 1.9) : y + 5, lo = head ? y + 2.6 : Math.max(b, y) + 2.6; for (const [W, c] of [[2.1, INK], [1.5, '#e8cf98']]) { g.strokeStyle = c; g.lineWidth = W; g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(a + 2.5, lo, p.x0 - 1.5, lo, p.x0 + 2.2, y + 1.2); g.stroke(); } for (const [W, c] of [[1.7, INK], [1.1, '#f2dfb0']]) { curve(g, [p.x1 - 2.2, y + .8], [p.x1 + .6, y - .6], [p.x1 + .5, y - 4.4], c, W); curve(g, [p.x0 + w * .45, y + 1], [p.x0 + w * .5, y + 4], [p.x0 + w * .5 + 2.6, y + 5.4], c, W); } }
  else for (let n = 0; n < 3; n++) { const x = p.x0 + w * (n + .5) / 3; poly(g, [[x - w / 7, y + .9], [x + w / 7, y + .9], [x + Math.sin(n * 7) * .5, y + 3.4 + (n % 2) * 1.2]], t.deep); }
  halo(g, p.x0 + w / 2, y + .5, w * .62, bone ? GLOW : t.bloom, .35 + pop * .5); box(g, p.x0 - .25 - pop * .4, y - .1 - pop * .3, w + .5 + pop * .8, 2 + pop * .6, .9, INK); box(g, p.x0, y + .05, w, 1.65, .75, bone ? '#f2dfb0' : t.soil); box(g, p.x0, y + .05, w, .62, .3, bone ? '#ffffff' : t.bloom); line(g, [[p.x0 + .4, y + .06], [p.x1 - .4, y + .06]], CREAM, .24);
  if (!bone) for (let x = p.x0 + 1.3; x < p.x1 - 1; x += 2.3) line(g, [[x, y], [x + .2, y - .5 - Math.sin(time * 2 + x) * .12]], t.bloom, .2); g.globalAlpha = 1; sockets(g, p, y + 1.15, S, 1, time); g.restore();
}
const COAT = '#3f5cc0', COAT2 = '#6f9cf0', COAT3 = '#26357c';
const piece = {
  stone: { draw(g, p, t, time, S) { slabs(g, p, t, time, S); } },
  antler: { draw(g, p, t, time, S) { slabs(g, p, t, time, S, 1); } },
  // Hollow, the lantern stag. Asleep he is a hill; as you run he stands up under you.
  stag: { draw(g, p, t, time, S) {
    const Y = x => surf(p, clamp(x, p.x0, p.x1), S.x), a = p.x0, u = clamp((S.x - a - 12) / 50, 0, 1), b = a + 64, up = -p.bend(a, S.x), base = Y(a) + up, br = Math.sin(time * 1.1) * .3, pts = []; for (let x = a; x <= p.x1; x += 2) pts.push([x, Y(x)]); g.save(); g.lineCap = g.lineJoin = 'round';
    // legs unfold as he rises
    for (const [x, back, d] of [[a + 9, 1, 3], [b - 6, 1, -2], [a + 15, 0, 0], [b - 12, 0, 1]]) { const y = Y(x) + 12, k = y + 4 + up * .55, f = y + 6 + up * 1.25 + 26 * u, bend = (1 - u) * 9 + 2.4; for (const [w, c] of [[5.4, INK], [4.4, back ? COAT3 : COAT]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x - bend, k - 4, x + d - 1, k); g.lineTo(x + d + 1.5, f); g.stroke(); } halo(g, x + d, k, 4, GLOW, .5 * u); disc(g, x + d, k, .8, mix(COAT2, GLOW, u)); }
    // his head goes in first, so the neck covers the join
    g.save(); g.translate(p.x1 + 1, Y(p.x1) + 2.6); g.rotate((1 - u) * .35 + Math.sin(time * .9) * .02); for (const [w, c] of [[1.12, INK], [1, COAT]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-9 * w, 3); g.quadraticCurveTo(-2, -5 * w, 5 * w, -.6 * w); g.quadraticCurveTo(8.6 * w, 1.4 * w, 7.4 * w, 3.4 * w); g.quadraticCurveTo(3, 6 * w, -3 * w, 7.4 * w); g.lineTo(-9 * w, 8 * w); g.closePath(); g.fill(); } disc(g, 7, 2.1, .7, INK); leaf(g, -3, -1.6, 5, 1.5, -2.5, INK); leaf(g, -3, -1.6, 4.3, 1.1, -2.5, COAT2); curve(g, [5.4, 3.5], [6.4, 4], [7.1, 3.3], INK, .26); g.globalAlpha = .5; disc(g, 3.6, 2.7, .62, '#ff9ccb'); g.globalAlpha = 1;
    if (u > .45) { halo(g, 1.7, .2, 3.6, GLOW, u); disc(g, 1.7, .2, 1.05, INK); disc(g, 1.7, .2, .78, GLOW); disc(g, 2, .1, .36, INK); disc(g, 2.14, -.02, .12, CREAM); if ((time * .23) % 1 > .955) disc(g, 1.7, .2, .8, COAT2); } else { g.strokeStyle = INK; g.lineWidth = .34; g.beginPath(); g.arc(1.7, 0, .9, .2, Math.PI - .2); g.stroke(); } g.restore();
    const body = k => { g.beginPath(); g.moveTo(a - 1.5 - k, Y(a) + 2); pts.forEach(q => g.lineTo(q[0], q[1] - (k ? .1 : 0))); g.lineTo(p.x1 + 1 + k, Y(p.x1) + 3); g.bezierCurveTo(b + 10 + k, Y(b) + 12, b + 7 + k, Y(b) + 19 + k, b - 8, Y(b) + 17 + k + br); g.quadraticCurveTo((a + b) / 2, Y(b) + 12.5 + k + br, a + 14, Y(a) + 17 + k + br); g.bezierCurveTo(a - 2 - k, Y(a) + 17 + k, a - 6 - k, Y(a) + 7, a - 1.5 - k, Y(a) + 2); g.closePath(); };
    body(.55); g.fillStyle = INK; g.fill(); body(0); g.fillStyle = COAT; g.fill(); g.save(); g.clip(); g.fillStyle = COAT3; g.beginPath(); g.ellipse((a + b) / 2, Y(a + 30) + 20, 36, 8.5, 0, 0, TAU); g.fill(); g.globalAlpha = .5 + u * .5; for (let n = 0; n < 13; n++) { const x = a + 5 + n * 4.7, y = Y(x) + 4.4 + (n * 5 % 4) * 1.5; halo(g, x, y, 2.6, GLOW, .7 * u); disc(g, x, y, .5 + n % 3 * .24, mix(COAT2, GLOW, u)); } g.globalAlpha = 1; g.restore();
    // tail
    leaf(g, a - 1, Y(a) + 4, 6, 1.8, 2.4 + Math.sin(time * 2) * .12 * u, INK); leaf(g, a - 1, Y(a) + 4, 5.2, 1.3, 2.4 + Math.sin(time * 2) * .12 * u, CREAM);
    // moss along his back, so the road is easy to read
    g.save(); g.translate(0, .42); line(g, pts, t.leaf[1], 1.2); g.restore(); line(g, pts, CREAM, .28); for (let x = a + 1; x < p.x1; x += 1.6) line(g, [[x, Y(x) + .1], [x + .25, Y(x) - .5 - (x * 7 % 3) * .14]], t.lip, .16); g.restore(); } }
};

// ---- the dark: it closes in as you lose lights and opens as you gain them. Everything that matters is drawn on top of it.
let veil = null, seen = 3; const dark = () => { if (veil) return veil; veil = Art.canvas(256, 256); const g = veil.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#0a063000'); q.addColorStop(.13, '#0a063000'); q.addColorStop(.34, '#0a0630c8'); q.addColorStop(1, '#0a0630e0'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); return veil; };
const draw = {
  dream(g, o, S, t, time, got, C) {
    seen += (Math.min(S.lights, 6) - seen) * .06; const R = 52 + seen * 13, a = (t.night ? .3 : .46) * clamp((5 - seen) / 1.6, 0, 1); g.save(); if (a > .02 && !t.pale && !t.storm && !(root.Feel && root.Feel.lite)) { g.globalAlpha = a; g.drawImage(dark(), S.x + 3 - R, S.y - 2 - R, R * 2, R * 2); } g.globalAlpha = 1; g.lineCap = 'round';
    for (const { p, n, bell } of beds(C)) { if (S.broke[n] > 0 || p.x1 < S.x - 20 || p.x0 > S.x + 60) continue; const y = p.ys[0], w = p.x1 - p.x0, near = clamp(1 - (p.x0 - S.x - 10) / 44, 0, 1), breath = .5 + .5 * Math.sin(time * 1.6 + n); g.globalAlpha = (bell ? .3 : .5) * near + .12 * breath; g.fillStyle = t.soil; g.beginPath(); g.roundRect(p.x0, y, w, 1.7, .75); g.fill(); g.globalAlpha = (bell ? .4 : .75) * near; g.setLineDash([.7, .8]); g.strokeStyle = CREAM; g.lineWidth = .16; g.stroke(); g.setLineDash([]); g.globalAlpha = near; sockets(g, p, y + .95, S, 0, time); }
    // the ring of sound running ahead
    const c = S.rung != null && C.items[S.rung], q = c ? (S.t - S.rangT) * WAVE : 99; if (c && q < 90 && S.got[S.rung]) for (const k of [0, 3, 7]) if (q > k) { g.globalAlpha = (1 - q / 90) * (.8 - k * .08); g.strokeStyle = k ? t.bloom : CREAM; g.lineWidth = .5 - k * .04; g.beginPath(); g.arc(c.x, c.y, q - k, -1.1, 1.1); g.stroke(); }
    g.restore();
  },
  chime(g, o, S, t, time, got) {
    const y = o.high ? o.y : o.y - 7.4, k = o.hit ? Math.max(0, 1 - (time - o.hit) * .7) : 0, sw = Math.sin(time * (k ? 11 : 1.7)) * (.05 + k * .3); g.save(); g.lineCap = 'round'; line(g, [[o.x, y - 3], [o.x, y - 40]], CREAM, .12);
    if (!got) { const r = (time * .8) % 1; g.globalAlpha = (1 - r) * .8; g.strokeStyle = o.high ? LIGHT : t.bloom; g.lineWidth = .2; g.beginPath(); g.arc(o.x, y, 1.6 + r * 2.4, 0, TAU); g.stroke(); g.globalAlpha = 1; } halo(g, o.x, y, 3.4 + k * 5, got ? LIGHT : t.bloom, .75); g.translate(o.x, y - 2.8);
    box(g, -2.3, -.5, 4.6, .9, .4, INK); box(g, -2.1, -.35, 4.2, .6, .3, o.high ? LIGHT : t.leaf[0]); for (let n = -2; n <= 2; n++) { g.save(); g.translate(n * .86, .3); g.rotate(sw * (1 + Math.abs(n) * .2) + (k ? Math.sin(time * 13 + n) * .1 * k : 0)); const l = 3.9 - Math.abs(n) * .6; line(g, [[0, 0], [0, .7]], CREAM, .1); box(g, -.36, .6, .72, l, .34, INK); box(g, -.25, .7, .5, l - .2, .25, got ? LIGHT : CREAM); g.restore(); } g.restore();
  },
  swarm(g, o, S, t, time, got) {
    if (root.Feel && root.Feel.calm) time *= .4;
    const here = S.carry && S.carry.t === 'swarm' && S.carry.i === o.id; if (got && !here) return; const x = here ? S.x : o.x, y = here ? S.y - 1.3 : o.y; g.save(); halo(g, x, y, here ? 6 : 5.4, FLY, .6); g.lineCap = 'round';
    if (here) for (const s of [-1, 1]) { const f = Math.sin(time * 20) * .35 + (S.down ? -.5 : .15); g.globalAlpha = .55; leaf(g, x - .3, y - .2, 5.4, 1.5, s > 0 ? Math.PI + .5 + f : Math.PI + .1 + f * .6, FLY); g.globalAlpha = 1; }
    for (let n = 0; n < 16; n++) { const a = time * (2.2 + n % 4 * .5) + n * 2.4, r = here ? 1.7 + n % 3 * .8 : 1 + n % 4 * .75, X = x + Math.cos(a) * r * 1.25 - (here ? n % 5 * .8 : 0), Yy = y + Math.sin(a * 1.3) * r; halo(g, X, Yy, 1, FLY, .9); disc(g, X, Yy, .2, '#ffffff'); }
    if (!here) { g.setLineDash([.8, .7]); g.lineDashOffset = -time * 3; g.beginPath(); g.arc(o.x, o.y, 3.4, 0, TAU); g.strokeStyle = t.deep; g.lineWidth = .42; g.stroke(); g.strokeStyle = FLY; g.lineWidth = .2; g.stroke(); g.setLineDash([]); } g.restore();
  },
  calm() {}
};
const items = {
  // thorny scraps of the Hush, with sleepy eyes
  burr(g, o, S, t, time, got) { const r = o.r || 1; g.save(); g.translate(o.x, o.y + Math.sin(time * 1.4 + o.x) * .12); g.globalAlpha = got ? .35 : 1; halo(g, 0, 0, r * 3.2, '#ff4f8a', .7); g.save(); g.rotate(time * .5); for (const [k, c] of [[1.5, CREAM], [1.22, '#e8304a']]) { g.fillStyle = c; g.beginPath(); for (let n = 0; n < 18; n++) { const a = n / 18 * TAU, q = r * (n % 2 ? k * 1.12 : k * .72); n ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); } g.restore(); disc(g, 0, 0, r * .72, '#5a1238'); for (const d of [-.3, .3]) { disc(g, d * r, -.06, r * .17, CREAM); disc(g, d * r + .04, -.02, r * .08, INK); } g.restore(); },
  // puffcaps: a springy mushroom instead of a bellbloom
  flower(g, o, S, t, time) { const q = o.hit ? Math.max(0, 1 - (time - o.hit) * 3) : 0; g.save(); g.translate(o.x, o.y); g.lineCap = 'round'; if (o.chain) { curve(g, [0, 0], [.6, 5], [-.4, 11], INK, 1.5); curve(g, [0, 0], [.6, 5], [-.4, 11], t.leaf[2], 1); } halo(g, 0, 0, 4.4 + q * 3, t.bloom, .6); g.scale(1 + q * .3, 1 - q * .45); dome(g, 0, .7, 2.6, 1.9, CREAM); dome(g, 0, .55, 2.35, 1.65, t.bloom); for (const [x, y, r] of [[-1.1, -.1, .27], [0, -.6, .34], [1.15, 0, .24]]) disc(g, x, y, r, CREAM); g.restore(); const k = (time * 1.4) % 1; g.globalAlpha = 1 - k; for (const d of [0, .7]) line(g, [[o.x - .55, o.y - 1.9 - k * 1.2 - d], [o.x, o.y - 2.4 - k * 1.2 - d], [o.x + .55, o.y - 1.9 - k * 1.2 - d]], CREAM, .18); g.globalAlpha = 1; }
};

// ---- Candlemere, the town on the still lake
const steps = [[3, 'First candle', 'Perrin lit the first candle in nine years.'], [7, 'Lamp boats', 'The lamp boats are out on the lake.'], [11, 'Chime house', 'It rings the hours, and a few extra.'], [16, 'Soup kitchen', 'Everyone is talking over the soup.'], [21, 'Pale orchard', 'The pale orchard is humming.'], [26, 'Firefly school', 'The fireflies are taking pupils.'], [31, 'Choir', 'The choir remembered all the words.'], [36, 'Hollow', 'Hollow came down to drink.']];
function village(g, W, full, H, time, total, pop) {
  const has = n => total >= steps[n][0], u = total / 36, s = Math.min(W, H * 1.5) / 30, k0 = g.createLinearGradient(0, 0, 0, H + 60); k0.addColorStop(0, mix('#1a1c3c', '#1c1250', u)); k0.addColorStop(.5, mix('#34385e', '#7a48b8', Math.min(1, u * 1.2))); k0.addColorStop(1, mix('#565c86', '#ffb8a0', Math.min(1, u * 1.4))); g.fillStyle = k0; g.fillRect(0, 0, W, full);
  const c = a => mix('#3c4068', a, Math.min(1, .34 + u * .8)); g.save(); g.translate(W / 2, H - s * 5.2); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
  for (let n = 0; n < 34; n++) { g.globalAlpha = .3 + .6 * Math.abs(Math.sin(time * .7 + n * 1.7)); disc(g, (n * 7.7 % 34) - 17, -17 + (n * 3.3 % 11), .06 + n % 3 * .03, CREAM); } g.globalAlpha = 1; halo(g, 8.5, -12.4, 6 + u * 3, CREAM, .55); disc(g, 8.5, -12.4, 1.8, mix('#a8adcc', '#fff6e6', u));
  poly(g, [[-20, 2], [-14, -5], [-9, -1.6], [-3, -6.4], [3, -1.4], [9, -4.6], [20, 1.4], [20, 3], [-20, 3]], c('#5a3aa6')); 
  const Y = () => .2;
  // Hollow stands behind the town and lowers his head to the water
  if (has(7)) { g.save(); g.translate(-7.6, -2.6); g.scale(.3, .3); const nod = Math.sin(time * .5) * 1.2; for (const [x, d] of [[-9, COAT3], [7, COAT3], [-6, COAT], [10, COAT]]) { line(g, [[x, 0], [x, 17]], INK, 3); line(g, [[x, 0], [x, 17]], d, 2.2); } g.fillStyle = INK; g.beginPath(); g.ellipse(1, -2, 14.4, 7.4, 0, 0, TAU); g.fill(); line(g, [[11, -5], [19, -15 + nod]], INK, 7.4); g.fillStyle = COAT; g.beginPath(); g.ellipse(1, -2, 13.6, 6.6, 0, 0, TAU); g.fill(); line(g, [[11, -5], [19, -15 + nod]], COAT, 6.2); for (let n = 0; n < 7; n++) { halo(g, -8 + n * 3, -4 + n % 2 * 2.6, 1.8, GLOW, .8); disc(g, -8 + n * 3, -4 + n % 2 * 2.6, .5, GLOW); } g.translate(20, -16 + nod); for (const q of [-1, 1]) for (const [w, d] of [[1.5, INK], [.9, '#f2dfb0']]) { curve(g, [0, -2], [q * 3 - 1, -8], [q * 6 - 1, -13], d, w); curve(g, [q * 2 - 1, -7], [q * 6 - 1, -8], [q * 8 - 1, -10], d, w * .8); curve(g, [q * 1.2 - .6, -5], [q, -9], [q * 2 - 1, -13], d, w * .8); } g.fillStyle = INK; g.beginPath(); g.ellipse(2, 0, 5.6, 3.2, .3, 0, TAU); g.fill(); g.fillStyle = COAT; g.beginPath(); g.ellipse(2, 0, 5, 2.7, .3, 0, TAU); g.fill(); halo(g, 1.6, -.5, 2.4, GLOW, .9); disc(g, 1.6, -.5, .6, GLOW); disc(g, 6.2, 1.5, .5, INK); g.restore(); }
  if (root.Gifts) root.Gifts.paint(3, 'back', g, Y, time);
  // water and its reflections
  const lake = g.createLinearGradient(0, 1.4, 0, 15); lake.addColorStop(0, mix('#4a5078', '#a87ad8', u)); lake.addColorStop(1, mix('#20243f', '#241a5c', u)); g.fillStyle = lake; g.fillRect(-24, 1.4, 48, 20); g.strokeStyle = CREAM; g.lineWidth = .08; for (let n = 0; n < 16; n++) { const x = (n * 6.1 % 34) - 17 + Math.sin(time * .6 + n) * .6, y = 2.2 + n * .42; g.globalAlpha = .16 + .2 * Math.abs(Math.sin(time + n)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.2 + n % 3, y); g.stroke(); } g.globalAlpha = 1;
  const glow = (x, y, r = 2.2) => { halo(g, x, y, r, LIGHT, .9); g.globalAlpha = .4; for (let n = 0; n < 4; n++) { const w = .5 - n * .08 + Math.sin(time * 3 + n + x) * .12; g.fillStyle = LIGHT; g.fillRect(x - w, 2 + n * .55, w * 2, .16); } g.globalAlpha = 1; };
  // the boardwalk on stilts
  for (let x = -13.4; x < 14; x += 2.7) { line(g, [[x, .8], [x, 3.4]], INK, .34); } box(g, -14.4, .1, 28.8, .95, .3, INK); box(g, -14.2, .22, 28.4, .5, .2, c('#8a5ad0')); line(g, [[-14.2, .2], [14.2, .2]], c('#efe6ff'), .18);
  house(g, -11.4, .2, .86, has(0), c('#7ed0c0'), c('#5a3aa6'), 1); house(g, -7.2, .2, 1, has(0), c('#ffb3e6'), c('#2c5f8f')); house(g, 6.6, .2, .82, has(1), c('#ffd98a'), c('#a8407a'), 1); house(g, 12, .2, .92, has(3), c('#9fb6ea'), c('#5a3aa6')); if (has(0)) { glow(-10.7, -.9, 1.6); glow(-6.5, -1, 1.6); }
  { const x = -3.9, y = .2; box(g, x - .6, y - 1.9, 1.2, 2, .2, CREAM); box(g, x - .46, y - 1.8, .92, 1.9, .15, c('#ffd6ea')); if (has(0)) { const f = Math.sin(time * 9) * .08; glow(x, y - 2.5, 3.2); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(x + f, y - 3.3); g.quadraticCurveTo(x + .5, y - 2.3, x, y - 1.9); g.quadraticCurveTo(x - .5, y - 2.3, x + f, y - 3.3); g.fill(); } }
  // chime house
  { const x = 1.4, y = .2; line(g, [[x - 1.7, y], [x - 1.2, y - 6.6]], INK, .5); line(g, [[x + 1.7, y], [x + 1.2, y - 6.6]], INK, .5); line(g, [[x - 1.7, y], [x - 1.2, y - 6.6]], c('#c9a8ff'), .26); line(g, [[x + 1.7, y], [x + 1.2, y - 6.6]], c('#c9a8ff'), .26); poly(g, [[x - 2.3, y - 6.4], [x + 2.3, y - 6.4], [x, y - 9]], INK); poly(g, [[x - 1.9, y - 6.6], [x + 1.9, y - 6.6], [x, y - 8.6]], c('#ff6fae')); if (has(2)) glow(x, y - 4.6, 3); for (let n = -2; n <= 2; n++) { g.save(); g.translate(x + n * .5, y - 6.3); g.rotate(has(2) ? Math.sin(time * 2.4 + n * .6) * .16 : 0); box(g, -.16, .3, .32, 2.8 - Math.abs(n) * .4, .15, has(2) ? LIGHT : '#8a8fb8'); g.restore(); } }
  for (let n = 0; n < 3; n++) { if (n === 1 && root.Gifts) root.Gifts.paint(3, 'water', g, Y, time); if (!has(1)) continue; const x = ((n * 11 + time * .35) % 36) - 18, y = 4.2 + n * 1.3; g.save(); g.translate(x, y + Math.sin(time + n) * .1); halo(g, 0, -1.4, 2.6, LIGHT, .9); g.fillStyle = INK; g.beginPath(); g.moveTo(-1.6, -.3); g.quadraticCurveTo(0, 1.4, 1.6, -.3); g.fill(); line(g, [[0, -.2], [0, -1.8]], INK, .14); box(g, -.42, -2, .84, 1, .25, LIGHT); g.restore(); }
  if (has(3)) { const x = 9.2, y = .2; g.fillStyle = INK; g.beginPath(); g.ellipse(x, y - .8, 1.15, .9, 0, 0, TAU); g.fill(); g.fillStyle = '#ff9a5a'; g.beginPath(); g.ellipse(x, y - 1.25, .95, .3, 0, 0, TAU); g.fill(); for (let n = 0; n < 4; n++) { const k = (time * .4 + n / 4) % 1; g.globalAlpha = (1 - k) * .6; disc(g, x + Math.sin(k * 6 + n) * .4, y - 1.6 - k * 2.6, .2 + k * .45, CREAM); } g.globalAlpha = 1; }
  if (has(4)) for (const [x, q] of [[-13.6, 1], [4.3, .8], [14, .9]]) { g.save(); g.translate(x, .2); g.scale(q, q); curve(g, [0, 0], [-.4, -1.6], [.1, -3], INK, .3); for (const [a, b, r] of [[-.8, -3.2, .8], [.8, -3.4, .85], [0, -4.1, .95]]) { disc(g, a, b, r + .12, INK); disc(g, a, b, r, '#fff0fa'); } for (let n = 0; n < 4; n++) { halo(g, -.9 + n * .6, -3.1 - n % 2 * .8, .7, '#ff6fae', .9); disc(g, -.9 + n * .6, -3.1 - n % 2 * .8, .15, '#ff6fae'); } g.restore(); }
  if (has(5)) for (let n = 0; n < 18; n++) { const a = time * .8 + n * .35, x = Math.sin(a) * 7.5 + 2, y = -8.4 + Math.sin(a * 2) * 2; halo(g, x, y, .75, FLY, .9); disc(g, x, y, .11, '#ffffff'); }
  if (root.Gifts) root.Gifts.paint(3, 'mid', g, Y, time);
  const crowd = total === 0 ? 1 : Math.min(8, 2 + Math.floor(total / 5)); for (let n = 0; n < crowd; n++) { const x = [-3, -8.8, 4, 8, -13, 10.6, -5.2, 2.9][n]; g.save(); g.translate(x, .3); g.scale(.74, .74); folk(g, 0, 0, n + 2, time * (total ? .8 : .2), total > 0); g.restore(); }
  if (has(6)) for (let n = 0; n < 3; n++) { const q = (time * .5 + n / 3) % 1; g.globalAlpha = 1 - q; const x = -1.2 + n * 1.1 + q; disc(g, x, -2 - q * 3, .2, CREAM); line(g, [[x + .18, -2 - q * 3], [x + .18, -2.9 - q * 3]], CREAM, .1); g.globalAlpha = 1; g.save(); g.translate(-1.6 + n * 1.05, .3); g.scale(.7, .7); folk(g, 0, 0, n, time, 0); disc(g, .05, -.55, .14 + .06 * Math.sin(time * 6 + n), INK); g.restore(); }
  if (pop > 0) { const k = 1 - pop; for (let n = 0; n < 26; n++) { const a = n / 26 * TAU, q = 3 + k * 13; g.globalAlpha = pop; disc(g, Math.cos(a) * q, -4 + Math.sin(a) * q * .8, .3, n % 2 ? LIGHT : FLY); } g.globalAlpha = 1; } g.restore();
}

Art.region({ themes, steps, village, plants, tower, sky, air, draw, items, piece,
  view(S, C) { return S.carry && S.carry.t === 'swarm' && !C.shots.some(q => S.x > q.x && S.x < q.x + q.w) ? 4 : 0; },
  on(e, S, C, fx) { const o = C.items[e[1]]; switch (e[0]) {
    case 'chime': o.hit = fx.time; fx.puff(o.x, o.high ? o.y : o.y - 7, 14, CREAM, 6, 0, .28); fx.buzz(10); if (o.high) fx.note('Wake up!', LIGHT); break;
    case 'rouse': { const p = C.pieces[e[2]]; p.woke = fx.time; if (p.x0 < S.x + 26) fx.puff((p.x0 + p.x1) / 2, p.ys[0], 8, GLOW, 5, 1, .24); break; }
    case 'swarm': fx.puff(S.x, S.y - 1, 22, FLY, 7, 0, .26); fx.buzz(14); break;
    case 'unswarm': fx.puff(S.x, S.y - 1, 26, FLY, 9, 1, .26); break; } },
  teach: [{ t: 'swarm', reach: 4.2, text: 'Hold to rise, let go to sink' }]
});
})(globalThis);
