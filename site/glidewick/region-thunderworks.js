// Thunderworks, the third region: belts, steam cannons, plates that swap when you jump, magnet ceilings, lightning rods and Old Thrum.
(function (root) {
const { THINGS, addFlow, fling, launch, hurt, clamp, flowLevel, near, surf, DT } = Core;
// Courses are traced once by a pretend courier to lay the motes. For that ride everything fires by itself.
const tracing = S => S.hx < -1e8;

// ---- steam cannons: drop in, wait for the arrow, tap. The shot always lands if the arrow is lit.
const G = 26, SPOT = 1.2;
THINGS.cannon = {
  pad: true,
  // ['cannon', d, height, 'next' cannon, 'bank' or [dx, dy], { T: seconds, win: size of the lit part, per: seconds a sweep, auto }]
  make(it) { const o = it[4] || {}; return { to: it[3], T: o.T || 0, win: o.win || .34, amp: o.amp || .8, per: o.per || 1.8, auto: !!o.auto, big: !!o.big, wide: 90, near: 8 }; },
  touch(S, C, o, i, dx, dy) {
    if (S.carry) return; const d = Math.hypot(dx, dy);
    // The mouth breathes in, so a long glide over the top is still swallowed.
    if (d > 2.5) { if (S.on < 0 && !S.ride && dx < 3 && (d < 6.2 || (dy < 0 && dy > -15 && Math.abs(dx) < 4.6))) { S.vx += clamp(-dx * 7 - S.vx, -95 * DT, 60 * DT); S.vy += clamp(-dy * 7 - S.vy, -90 * DT, 110 * DT); S.launched = true; S.jumped = false; } return; }
    if (S.on >= 0 && dx < -.4) return; prep(o, C); S.got[i] = 1; S.ride = null; S.on = S.rope = -1; S.swing = null; S.coy = S.buf = 0; S.dash = 0; S.inv = Math.max(S.inv, .2); S.carry = { t: 'cannon', i, k: 0, a: o.aim + o.amp, x: S.x, y: S.y, hide: true, wait: true }; S.ev.push(['load', i]); },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, e = Math.min(1, c.k / .1); c.k += dt; S.x = c.x + (o.x - c.x) * e; S.y = c.y + (o.y + SPOT - c.y) * e; S.vx = 9; S.vy = 0; S.inv = Math.max(S.inv, .1);
    c.a = o.auto ? o.aim : o.aim + o.amp * Math.cos(Math.max(0, c.k - .1) / o.per * Math.PI * 2); c.lit = Math.abs(c.a - o.aim) < o.win;
    if (tracing(S) || (o.auto && c.k > .3)) return fire(S, o, idOf(S), true); if (press && c.k > .1) return fire(S, o, idOf(S), c.lit, c.a); if (c.k > 3.2) return fire(S, o, idOf(S), true, null, true);
  },
  hint(S, C, hold, slip) { const o = C.items[S.carry.i], a = o.aim + o.amp * Math.cos((S.carry.k - .1 + slip * .9) / o.per * Math.PI * 2); return hold ? false : S.carry.k > .2 && Math.abs(a - o.aim) < .12; }
};
function prep(o, C) {
  if (o.v) return o; let tx, ty; if (o.to === 'next') { const n = C.items.filter(q => q.t === 'cannon' && q.x > o.x + 1).sort((a, b) => a.x - b.x)[0]; tx = n.x; ty = n.y + SPOT; } else if (o.to === 'bank') { const p = C.pieces.find(q => q.main && q.x0 > o.x); tx = p.x0 + 4; ty = surf(p, tx, tx) - .7; } else { tx = o.x + o.to[0]; ty = o.y + SPOT + o.to[1]; }
  const dx = tx - o.x, dy = ty - o.y - SPOT; if (!o.T) o.T = clamp(Math.hypot(dx, dy) / 21, .8, 1.7); o.tx = tx; o.ty = ty; o.vx = dx / o.T; o.vy = dy / o.T - .5 * G * o.T; o.aim = Math.atan2(o.vy, o.vx); o.v = Math.hypot(o.vx, o.vy); return o;
}
const idOf = S => S.carry.i;
function fire(S, o, id, good, a, late) {
  S.x = o.x; S.y = o.y + SPOT;
  if (good) { S.vx = o.vx; S.vy = o.vy; fling(S, o.tx, o.ty, o.vx, o.vy + G * o.T, o.T); if (!late) addFlow(S, 2); S.ev.push(['boom', id, !late]); if (!late && !o.auto && a != null && Math.abs(a - o.aim) < .1) Core.perfect(S, 'shot'); }
  else { launch(S, Math.max(7, Math.cos(a) * o.v), Math.sin(a) * o.v); S.ev.push(['fizz', id]); }
}

// ---- plates: you can never land on the colour you just left. From the ground, orange comes first.
// An extra leap or a dash in the air makes every plate solid, or the Skipping stone and Comet pin would carry you past the right one.
// A press just before touch-down jumps in the very step that lands, so the feet are never seen on the plate. It is a jump like any other and swaps them too.
const stood = (S, C) => near(C, S.x).pieces.some(i => { const p = C.pieces[i]; if (S.x < p.x0 || S.x > p.x1 || Math.abs(surf(p, S.x, S.x) - S.y) > .02) return false; S.last = p.ink || 0; return true; });
THINGS.relay = {
  make(it, x) { return { w: it[2], near: it[2] + 20, wide: 40 }; },
  touch(S, C, o) {
    if (!o.list) { o.list = []; C.pieces.forEach((p, n) => { if (p.ink != null && p.x0 > o.x - 1 && p.x0 < o.x + o.w) o.list.push(n); }); }
    const p = S.on >= 0 ? C.pieces[S.on] : null;
    if (S.ride) S.flip = 2; else if (p) { if (p.ink == null) S.flip = 0; S.last = p.ink == null ? 0 : p.ink; S.feet = 1; } else if (S.jumped && S.airT === 0 && (S.feet || S.swap !== S.t && !tracing(S) && stood(S, C))) { S.flip = 1 - S.last; S.feet = 0; S.swap = S.t; S.ev.push(['swap', S.flip]); } else if ((S.G.hop || S.G.dash) && !S.hop) S.flip = 2; else if (S.coy <= 0) S.feet = 0;
    for (const n of o.list) S.broke[n] = S.flip === 2 || C.pieces[n].ink === (S.flip || 0) || n === S.on ? S.t : -1e10;
  }
};

// ---- magnet ceilings: any leap is pulled up. Run along underneath, tap to drop.
const ceil = (o, x) => o.cy + o.k * (x - o.x), HEAD = 2.5;
THINGS.lode = {
  // ['lode', d, height of the ceiling, length, { k: slope, kick: speed upwards at the end }]
  make(it, x, top) { const o = it[4] || {}, h = it[2]; return { y: top + 4 + Math.max(0, (o.k || 0) * it[3]), h: h + 7 + Math.abs((o.k || 0) * it[3]), w: it[3], cy: top - h, k: o.k || 0, kick: o.kick == null ? 0 : o.kick, hull: o.hull || 0, wide: 40 }; },
  force(S, C, o, down, dt) {
    const y = ceil(o, S.x) + HEAD; if (S.vy >= 0 || S.ride || S.y < y - 1.4) return; S.launched = true; S.jumped = false; S.vy = Math.max(-17, S.vy - 75 * dt);
    if (S.y + S.vy * dt <= y + .05) { S.carry = { t: 'lode', i: o.id, flip: true }; S.s = clamp(S.vx, S.G.min, S.G.max); S.vy = 0; S.y = y; if (!S.got[o.id]) { S.got[o.id] = 1; addFlow(S, 1); } S.ev.push(['stick', o.id]); }
  },
  carry(S, C, o, down, press, dt) {
    const want = S.G.base + flowLevel(S.flow) * 1.05 + .8; S.s += clamp(want - S.s, -1.7 * dt, 7 * dt); S.x += S.s * dt; S.y = ceil(o, S.x) + HEAD; S.vx = S.s; S.vy = o.k * S.s;
    if (press) { S.buf = 0; launch(S, S.s, 8); S.buf = 0; S.ev.push(['drop', o.id]); } else if (S.x > o.x + o.w) { launch(S, Math.max(S.s, 10), o.kick ? -o.kick : 1); S.ev.push([o.kick ? 'launch' : 'off']); }
  },
  hint(S, C, hold, slip) { const st = C.items.find(b => b.t === 'stud' && !S.got[b.id] && b.x > S.x && b.x - S.x < 4.6 + slip * 10 && Math.abs(b.y - S.y) < 4); return !hold && !!st; }
};
THINGS.stud = { make: () => ({}), touch(S, C, o, n, dx) { if (!S.ride && Math.abs(dx) < 1.05 && Math.abs(S.y - 1.25 - o.y) < 1.75) { S.got[n] = 1; if (S.G.thorn) { addFlow(S, 1); S.ev.push(['thorn', n]); return; } if (S.carry && !(S.pow === 2 || S.pow === 1 && !(S.inv > 0))) /* a Rush power that takes the knock keeps you on */ launch(S, S.s, 6); hurt(S, 'stud'); } } };

// ---- lightning rods: in the air, tap to become the bolt.
const REACH = 11;
THINGS.rod = {
  make: it => ({ heart: !!(it[3] || {}).heart, up: (it[3] || {}).up || 10, vx: (it[3] || {}).vx || 12, near: REACH + 2, wide: 14 }),
  touch(S, C, o, n, dx, dy) {
    if (S.on >= 0 || S.ride || S.carry || S.swing || S.rope >= 0) return; const d = Math.hypot(dx, dy); if (dx > -.6 || d > REACH) return; S.aimed = n; S.aimT = S.t; S.hop = false;
    if ((S.buf === S.G.buffer && S.airT > .06) || (tracing(S) && d < 8.5 && S.vy > -6)) { S.got[n] = 1; S.buf = 0; S.dash = 0; S.carry = { t: 'rod', i: n, x: S.x, y: S.y, k: 0, T: Math.max(.07, d / 62) }; S.ev.push(['bolt', n]); }
  },
  carry(S, C, o, down, press, dt) { const c = S.carry; c.k += dt; const u = Math.min(1, c.k / c.T); S.x = c.x + (o.x - c.x) * u; S.y = c.y + (o.y + .8 - c.y) * u; S.inv = Math.max(S.inv, .15); if (u >= 1) { addFlow(S, 1); launch(S, o.vx, -o.up); S.ev.push(['strike', c.i]); } },
  hint: () => false,
  cue(S, C, hold, slip) { if (S.on >= 0 || S.aimT !== S.t) return null; if (hold) return false; const o = C.items[S.aimed]; return S.airT > .1 + Math.abs(slip) * 2 && S.vy > -5 - slip * 20 && o.x > S.x ? true : null; }
};
THINGS.body = { make: () => ({ wide: 90 }) };
// Marks a stretch that must stay clear of the extra thorns, such as a hand that is still rising.
THINGS.calm = { make: () => ({}) };

// ---- courses
const RUSH = { belt: 9, haste: 5, look: 'swift' }, GO = { belt: 6, look: 'belt' }, BACK = { belt: -7, look: 'belt' }, BEAM = { look: 'girder' }, ink = k => ({ ink: k, frail: 1e9, look: 'plate' });
// A run of plates: [gap, rise, length, colour, items]. Each one is a step in the rhythm.
function plates(w, list) { const n = list.reduce((a, p) => a + p[0] + p[2], 0); list.forEach((p, j) => w.gap(p[0], p[1], j ? [] : [['relay', 0, n]], ink(p[3])).g(p[2], 0, 0, p[4])); return w; }
function after(C) {
  for (const p of C.pieces) {
    // Hands rise out of the cloud as you come near; arms lift you while you run along them.
    if (p.hand) p.lift = px => { const u = clamp((px - p.x0 + 26) / 24, 0, 1); return (1 - u * u * (3 - 2 * u)) * p.hand; };
    if (p.arm) { const a = p.x0 + 4, b = p.x1 - 4; p.bend = (x, px) => { const u = clamp((px - a) / (b - a), 0, 1), v = clamp((px - p.x0 + 30) / 28, 0, 1); return -p.arm * u * u * (3 - 2 * u) + (1 - v * v * (3 - 2 * v)) * 26; }; C.items.forEach(o => { if (o.x > p.x0 && o.x < p.x1 && o.t !== 'relay') { o.on = p; o.y += p.bend(o.x, o.x); } }); }
  }
}
root.Courses.add({ name: 'Thunderworks', village: 'Cinderwick', after,
 secret: [{ id: 'spring', name: 'The Mainspring', line: 'Inside the clock, wound far too tight.', theme: 5, swift: 59, rush: 1.2, hush: { from: 30, to: 750, v: 12.5 }, spice: { gap: 16, room: 8, mix: ['wide', 'duck', 2, 1], wide: 6 }, card: 'I wound him once, and I was so afraid of breaking him that I never did it again. You were not afraid. Thank you. Ottoline.' }, w => { w
  .g(10, 1).g(24, 8, .3, [['row', 4, 9]]).g(16, 1, 0, [['line', 14.4, .14]]);
  plates(w, [[6, 0, 14, 1, [['line', 12.4, .14]]], [6, 0, 10, 0, [['line', 7.4, .14]]], [6, -1, 9, 1, [['line', 7.4, .14]]], [6, 0, 14, 0, [['bell', 8, 3.4], ['line', 12.4, .14]]]]).gap(7, 1).g(20, 4, .2, [['beacon', 7], ['row', 12, 3]])
  .g(10, 0, 0, [['line', 8.4, .14]]).shot(0, 66, { zoom: 7, up: 3 }).gap(66, -8, [['cannon', 6, -.4, 'next', { T: 1, win: .34, per: 1.4 }], ['cannon', 28, 3.2, 'bank', { T: 1.3, win: .34, per: 1.3 }], ['light', 17, 9.5]]).g(24, 2, 0, [['row', 10, 6], ['calm', 14, 0]])
  .g(66, 1, 0, [['lode', 3, 8.4, 58], ['line', 5, .14], ['bramble', 13, 1.6, 1.3, 1], ['stud', 20, 7.4], ['bramble', 26.5, 4, 1.3], ['stud', 34, 7.4], ['bramble', 41, 3, 1.3], ['stud', 48, 7.4], ['light', 48, 1.4], ['bramble', 55, 1.6, 1.3, 1]]).g(20, 5, .2, [['beacon', 9]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(64, -16, [['rod', 11, 5], ['rod', 24, 9.5], ['rod', 37, 14.5], ['rod', 50, 19, { up: 8 }], ['burr', 31, 6.6, 1.2], ['burr', 44, 11.6, 1.2], ['light', 30, 14]]).g(26, 2, 0, [['card', 19, 4.2], ['calm', 15, 0]])
  .gap(0, 0, [], GO).g(52, 4, .1, [['bramble', 19, 1.2, 1.3, 2], ['bell', 27, 3.4], ['bramble', 38, 5, 1.3], ['line', 50.4, .9, 16]]).gap(23, 2).g(22, 5, .2, [['beacon', 8]])
  .g(12, 0, 0, [['line', 9.4, .14]]).gap(50, -5, [['lode', -5, 8.4, 28, { kick: 9 }], ['rod', 37, 9.5, { up: 6 }]]).g(20, 2, 0, [['calm', 12, 0], ['light', 12, 1.4]]).g(8, 0, 0, [['line', 6.4, .14]]);
  plates(w, [[6, -1.4, 10, 1, [['line', 8.4, .14]]], [6, -1.4, 10, 0, [['line', 8.4, .14]]], [6, -1.4, 10, 1, [['line', 8.4, .14]]], [6, -1.4, 10, 0, [['line', 8.4, .14]]]]).gap(6, 0).g(18, 1, 0, [['beacon', 5]])
  .g(26, 15, .65, [['row', 2, 11]]).g(10, 1, -.6, [['free', 8, 9, 16]]).shot(-4, 42, { zoom: 9, up: 3 }).gap(34, 12, [['hoop', 14, 10.5]]).g(20, 5, .1, [['light', 9, 1.4]]).g(46, 0, 0); }],
courses: [
[{ id: 'belt', name: 'The Loading Yard', line: 'The belts still run. Some of them run backwards.', theme: 0, dark: 0.25, swift: 55, rush: .6, spice: { gap: 22, room: 9, mix: [1, 2, 'wide'], wide: 4.5 }, card: 'Dear Cinderwick. The belts were built to carry cargo. They always liked couriers better. Ottoline, clockmaker.' }, w => { w
  .g(10, 1).g(18, 8, .3, [['row', 4, 8]]).g(12, 1, 0).say('Green belts throw you forward', -9).gap(0, 0, [], GO).g(26, 0, 0, [['row', 3, 10], ['line', 24, .9, 15]])
  .gap(19, 1, [['light', 9, 6]]).g(20, 5, .2, [['beacon', 8], ['row', 10, 6]])
  .g(14, 1, 0, [['bramble', 8], ['line', 4.8, .14]]).g(10, 0, 0, [['line', 8.6, .9]]).say('Red belts drag you back. Leap them', -9).gap(0, 0, [], BACK).g(10, 0, 0).gap(0, 0).g(16, 2, 0, [['row', 7, 4]])
  .g(10, 0, 0, [['line', 8.6, 9]]).gap(6, .5, [], BACK).g(9, 0, 0).gap(0, 0).g(18, 5, .3, [['beacon', 6], ['row', 8, 5]])
  .g(12, 1, 0).gap(0, 0, [], GO).g(16, 0, 0, [['line', 14.4, .14, 15]]).gap(9, -1.5, [], GO).g(15, 0, 0, [['light', 7, 3.6], ['line', 13.4, .14, 15]]).gap(9, -1.5, [], GO).g(15, 0, 0, [['line', 13.4, .9, 15]]).gap(19, 3, [['hoop', 9, 6.4]]).g(20, 5, .2, [['beacon', 9], ['row', 11, 5]])
  .g(14, 1, 0, [['bell', 9, 3.4]]).g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'fast']]).ledge(9, -7.4, 40, 0, [['row', 3, 19], ['card', 37, 5]], RUSH).g(14, 0, 0, [['line', 12.6, .14]]).gap(6, 0, [], BACK).g(12, 0, 0, [['bramble', 10.5, 1.4, 1.2]]).gap(0, 0).g(16, 3, 0, [['light', 9, 1.4]])
  .g(16, 6, .4, [['beacon', 3], ['row', 5, 6]]).g(10, 1, -.5, [['free', 8, 1.2, 15]]).gap(17, 1, [['light', 9, 6.6]]).g(16, 3, 0, [['beacon', 7]])
  .g(8, 0, 0).say('Hold on tight', -6).shot(4, 46, { zoom: 5, roll: .03 }).gap(0, 0, [], GO).g(54, 14, .3, [['row', 3, 12], ['bramble', 30, 1.4, 1.2, 1], ['line', 25.6, .14, 15], ['row', 36, 8]]).g(12, 1, -.6, [['free', 10, 9, 16]])
  .gap(29, 6, [['hoop', 13, 9.5], ['light', 24, 7.5]]).g(20, 5, .2, [['beacon', 9]]).g(14, 1, 0, [['line', 12.6, .9]]).gap(0, 0, [], BACK).g(9, 0, 0).gap(5, 0, [], BACK).g(8, 0, 0, [['row', 1, 3, 4.4]]).gap(0, 0).g(16, 3, .2, [['row', 7, 5]])
  .g(20, 10, .55, [['beacon', 3], ['row', 4, 9]]).g(10, 1, -.55, [['free', 8, 9, 16]]).shot(-6, 44, { zoom: 8, up: 3 }).gap(27, 8, [['hoop', 12, 8.8]]).g(18, 4, 0, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'boom', name: 'Cannon Row', line: 'Drop in the barrel. Wait for the light. Tap.', theme: 1, dark: 0.9, swift: 48, rush: .7, spice: { gap: 20, room: 8.5, mix: [2, 'duck', 1, 'wide'], wide: 5 }, card: 'We used the cannons for the post, before the Hush. Nobody ever complained that a letter came too fast. Ottoline.' }, w => { w
  .g(10, 1).g(20, 8, .3, [['row', 4, 9], ['light', 18, 7.6]]).g(12, 1, 0, [['line', 10.4, .14]]).say('Tap when the arrow lights up', -10)
  .gap(44, -4, [['cannon', 6, -.4, 'bank', { T: 1.5, win: .5 }], ['light', 26, 7.4]]).g(22, 5, .2, [['beacon', 8], ['row', 10, 7]])
  .g(16, 2, 0, [['bramble', 9, 1.6, 1.3, 1], ['line', 5.8, .14]]).g(12, 0, 0, [['line', 10.4, .14]])
  .gap(62, -8, [['cannon', 6, -.4, 'next', { T: 1.05, win: .42 }], ['cannon', 30, 2.8, 'bank', { T: 1.25, win: .42 }], ['light', 18, 4.8]]).g(20, 6, .3, [['beacon', 6], ['row', 8, 7]])
  .g(18, 2, 0, [['moth', 11, 1, .5], ['line', 7.4, .4]]).g(16, 5, .3).g(14, 1, 0, [['cannon', 10, 1.2, [34, -10], { T: 1.4, win: .4 }]])
  .ledge(4, -10, 22, 3, [], BEAM).ledge(26, -8, 20, 2, [['light', 6, 1.4], ['light', 14, 5.4], ['card', 19, 5]], BEAM).gap(7, 1).g(40, 4, 0, [['bell', 12, 3.4], ['bramble', 24, 1.2, 1.3, 2], ['line', 20.8, .14], ['row', 31, 4]])
  .g(16, 5, .3, [['beacon', 3], ['row', 5, 6]]).g(12, 1, 0, [['line', 10.4, .14]]).say('Three shots', -8)
  .shot(0, 88, { zoom: 5, up: 2 }).gap(86, -10, [['cannon', 6, -.4, 'next', { T: 1, win: .36, per: 1.6 }], ['cannon', 28, 3.2, 'next', { T: 1.05, win: .36, per: 1.5 }], ['cannon', 50, -4, 'bank', { T: 1.5, win: .36, per: 1.4 }], ['light', 39, 10]]).g(20, 6, .3, [['beacon', 6]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 1], 'fast']]).ledge(9, -7.4, 40, 2, [['row', 3, 19]], RUSH).g(12, 0, 0, [['light', 7, 5.4]]).gap(0, 0, [], GO).g(16, 0, 0, [['calm', 6, 0], ['line', 14.4, .9, 15]]).gap(18, 1).g(18, 4, .2, [['beacon', 7], ['calm', 14, 0]])
  .g(20, 10, .55, [['row', 1, 10]]).g(10, 1, -.55, [['free', 8, 2, 16]]).gap(46, 0, [['light', 11, 7.5], ['cannon', 17, -2.5, 'bank', { T: 1.2, win: .4 }]]).g(20, 5, .2, [['beacon', 7]])
  .g(12, 1, 0, [['line', 10.4, .14]]).say('Now the big one', -9)
  .shot(62, 92, { zoom: 15, up: 6 }).gap(150, -20, [['cannon', 6, -.4, 'next', { T: .95, auto: 1 }], ['cannon', 26, 4, 'next', { T: .95, auto: 1 }], ['cannon', 46, 9.3, 'next', { T: .95, auto: 1 }], ['cannon', 66, 14.7, 'bank', { T: 2.4, win: .5, per: 2.2, big: 1 }], ['hoop', 86, 24.4], ['hoop', 106, 26.6], ['hoop', 126, 21], ['light', 96, 26.8]]).g(24, 8, .3, [['beacon', 9], ['row', 11, 6]])
  .g(18, 4, 0, [['light', 9, 5.4]]).g(46, 0, 0); }],

[{ id: 'plate', name: 'The Clock Stairs', line: 'Every jump swaps the plates. Keep the beat.', theme: 2, dark: -0.35, swift: 64, rush: .4, spice: { gap: 22, room: 9, mix: [1, 'duck', 2], wide: 5 }, card: 'Orange on the tick, blue on the tock. I built it so the children could cross to school in time. Ottoline.' }, w => { w
  .g(10, 1).g(18, 7, .3, [['row', 4, 8]]).g(12, 1, 0, [['line', 10.6, .14]]).say('Every jump swaps the plates', -10);
  plates(w, [[6, 0, 11, 1, [['line', 9.4, .14]]], [6, 0, 11, 0, [['line', 9.4, .14]]], [6, 0, 10, 1, [['line', 8.4, .14]]]]).gap(6, 1).g(20, 5, .2, [['beacon', 7], ['row', 9, 6]])
  .g(16, 1, 0, [['bramble', 9, 1.2, 1.3, 2], ['line', 5.8, .14]]).g(10, 0, 0, [['line', 8.6, .14]]);
  plates(w, [[6, -1.6, 10, 1, [['line', 8.4, .14]]], [5.5, -1.6, 10, 0, [['line', 8.4, .14], ['light', 4, 3.6]]], [5.5, -1.6, 10, 1, [['line', 8.4, .14]]], [5.5, -1.6, 10, 0, [['line', 8.4, .5]]]]).gap(9, 1).g(20, 6, .3, [['beacon', 6], ['row', 8, 7], ['calm', 15, 0]])
  .g(18, 8, .5, [['row', 1, 9], ['calm', 7, 0]]).g(10, 1, -.5, [['free', 8, 1.4, 15]]).gap(18, 2, [['light', 9, 6.8]]).g(18, 4, 0, [['beacon', 8]])
  .g(10, 0, 0, [['line', 8.6, .14]]).say('Under the weights, then jump', -7);
  plates(w, [[6, 0, 16, 1, [['bell', 8, 3.4], ['line', 14.4, .14]]], [6, 0, 16, 0, [['bell', 8, 3.4], ['light', 11, 1.4], ['line', 14.4, .14]]], [6, 0, 9, 1, [['line', 7, .8]]]]).gap(13, 2).g(18, 5, .3, [['beacon', 5], ['row', 7, 6]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 12, 1], 'wild']]).ledge(9, -7.4, 26, 3, [['row', 3, 3], ['light', 8, 3.3], ['bramble', 14], ['light', 14, 4.3], ['light', 20, 1.4], ['card', 24, 5]], BEAM).g(18, 1, 0, [['moth', 11, 1, .4], ['line', 7.4, .4]]).gap(0, 0, [], BACK).g(8, 0, 0).gap(0, 0).g(14, 2, 0, [['beacon', 6]])
  .g(12, 0, 0, [['line', 10.4, .14]]).gap(34, -4, [['flower', 6, 16, -1], ['cannon', 18, 3, 'bank', { T: .9, win: .42 }]]).g(20, 6, .3, [['beacon', 6], ['row', 8, 6]])
  .g(12, 1, 0, [['line', 10.6, .14]]).say('Up the clock. Tick, tock', -10);
  const up = []; for (let j = 0; j < 9; j++) up.push([5, -1.9, j % 4 === 3 ? 14 : 9.5, (j + 1) % 2, [['line', j % 4 === 3 ? 12.4 : 7.9, .14]].concat(j % 4 === 3 ? [['beacon', 2]] : []).concat(j === 5 ? [['light', 3.4, 3.8]] : [])]);
  w.shot(0, 135, { zoom: 9, up: 4 }); plates(w, up).gap(6, 0).g(16, 1, 0, [['beacon', 5], ['light', 10, 1.4]])
  .g(28, 17, .7, [['row', 1, 13]]).g(10, 1.2, -.6, [['free', 8, 9, 16]]).gap(34, 14, [['hoop', 14, 11.5]]).g(20, 5, .1, [['light', 10, 1.4]]).g(46, 0, 0); }],

[{ id: 'lode', name: 'Lodestone Hall', line: 'Jump, and the ceiling catches you.', theme: 3, dark: -0.1, swift: 74, rush: .8, spice: { gap: 17, room: 8, mix: [2, 'wide', 'duck', 1], wide: 5.5 }, card: 'I dropped a spanner in 1912. It fell up. I moved my bed the same evening. Ottoline.' }, w => { w
  .g(10, 1).g(18, 7, .3, [['row', 4, 8]]).g(8, 1, 0).say('Jump. The ceiling will catch you', -5).g(34, 0, 0, [['lode', 4, 8.4, 30], ['line', 7, .14], ['bramble', 18, 1.6, 1.3, 1], ['bramble', 26, 1.6, 1.3, 1], ['light', 22, 6.8]]).g(18, 5, .2, [['beacon', 8], ['row', 10, 5]])
  .g(8, 1, 0).say('Tap to drop back down', -4).g(52, 0, 0, [['lode', 3, 8.4, 46], ['line', 5, .14], ['bramble', 15, 1.6, 1.3, 1], ['stud', 25, 8], ['light', 26, 1.4], ['bramble', 38, 1.6, 1.3, 1], ['light', 44, 6.8]]).g(18, 5, .2, [['beacon', 8], ['row', 10, 5]])
  .g(12, 0, 0, [['line', 9.4, .14]]).say('No floor. Stay up there', -8).gap(24, 0, [['lode', -5, 8.4, 22, { kick: 3 }]]).g(16, 1, 0, [['light', 6, 1.4], ['line', 13.4, .14]]).gap(30, 1, [['lode', -5, 8.4, 28, { kick: 6 }]]).g(24, 2, 0, [['beacon', 8], ['row', 10, 6], ['calm', 17, 0], ['calm', 24, 0]])
  .g(16, 6, .5, [['row', 0, 8]]).g(10, 1, -.5, [['free', 8, 1.4, 15]]).gap(17, 1, [['light', 9, 6.8]]).g(16, 3, 0, [['beacon', 7]])
  .g(12, 0, 0, [['line', 9.4, .14]]).gap(24, 0, [['lode', -5, 8.4, 22, { kick: 13 }]]).g(10, 0, 0).ledge(10, -3.8, 24, 2, [['row', 3, 5], ['light', 12, 1.4], ['card', 21, 5]], BEAM).g(26, 2, 0, [['bell', 8, 3.4], ['bramble', 17, 1.2, 1.3, 2], ['line', 13.8, .14]]).g(16, 5, .3, [['beacon', 4], ['row', 6, 6]])
  .g(10, 1, 0).g(98, 0, 0, [['lode', 3, 8.4, 92], ['line', 5, .14], ['bramble', 13, 1.6, 1.3, 1], ['stud', 21.5, 8], ['bramble', 27.5, 3, 1.3], ['stud', 36.5, 8], ['bramble', 42.5, 1.2, 1.3, 2], ['stud', 51.5, 8], ['light', 50, 1.4], ['bramble', 57.5, 3, 1.3], ['stud', 66.5, 8], ['bramble', 72.5, 1.6, 1.3, 1], ['stud', 81.5, 8], ['light', 58, 6.8]]).g(18, 5, .2, [['beacon', 9]])
  .g(12, 0, 0, [['line', 9.4, .14]]).gap(6, 0, [['lode', -5, 8.4, 40]], BACK).g(28, 0, 0, [['bramble', 6, 1.6, 1.3], ['stud', 10, 8], ['bramble', 17, 1.6, 1.3], ['line', 13.8, .14], ['stud', 27, 8]]).gap(6, 0).g(20, 1, 0, [['beacon', 8]]).g(12, 0, 0, [['line', 10.4, .14]]).gap(30, -4, [['cannon', 6, -.4, 'bank', { T: 1.1, win: .42 }]]).g(16, 4, 0, [['beacon', 8]])
  .g(12, 0, 0, [['line', 9.4, .14]]).say('The underside of the Iron Whale', -9)
  .shot(0, 112, { zoom: 11, up: 3 }).gap(112, -14, [['lode', -5, 8.4, 34, { k: -.1, kick: 9, hull: 1 }], ['lode', 33, 11.5, 34, { k: -.1, kick: 9, hull: 2 }], ['lode', 71, 14.6, 34, { k: -.12, kick: 12, hull: 3 }], ['light', 31, 6.8], ['light', 103, 9.6], ['hoop', 108, 14.6]]).g(24, 8, .3, [['beacon', 9], ['row', 11, 6]])
  .g(22, 11, .55, [['row', 1, 11]]).g(10, 1, -.55, [['free', 8, 9, 16]]).gap(28, 9, [['hoop', 12, 9]]).g(18, 4, 0, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'storm', name: 'Thunderhead', line: 'Tap, and you are the lightning.', theme: 4, dark: -0.25, swift: 77, rush: .9, spice: { gap: 16, room: 8, mix: ['wide', 1, 'duck', 2], wide: 6 }, card: 'Lightning is only a letter from the sky to the ground. Somebody has to carry it. Ottoline.' }, w => { w
  .g(10, 1).g(20, 8, .3, [['row', 4, 9]]).g(12, 1, 0, [['line', 10, .5]]).say('In the air, tap to strike the rod', -11)
  .gap(26, -4, [['rod', 11, 5]]).g(20, 5, .2, [['beacon', 7], ['row', 9, 6]])
  .g(16, 2, 0, [['bramble', 9, 1.6, 1.3, 1], ['line', 5.8, .14]]).g(12, 0, 0, [['line', 10, .5]]).say('One, two', -8)
  .gap(38, -8, [['rod', 11, 5], ['rod', 25, 7], ['light', 18, 7.8], ['burr', 18, 3.4, 1.2]]).g(24, 1, 0, [['beacon', 6], ['row', 8, 7], ['calm', 15, 0]])
  .g(18, 8, .5, [['row', 1, 9]]).g(10, 1, -.5, [['free', 8, 1, 15]]).gap(44, -5, [['rod', 14, 6.5, { up: 13 }], ['rod', 31, 9], ['burr', 24, 4, 1.3], ['light', 37, 9]]).g(24, 1, 0, [['beacon', 8], ['calm', 16, 0]]).g(46, 1, 0, [['lode', 2, 8.4, 42], ['line', 4, .14], ['bramble', 11, 1.6, 1.3, 1], ['stud', 21, 8], ['bramble', 28.5, 4, 1.3], ['stud', 38, 8]])
  .g(16, 1, 0, [['moth', 12, 1, .4], ['line', 8.4, .4]]).g(12, 0, 0, [['line', 10, .5]]).ledge(28, -12, 24, 2, [['row', 4, 5], ['light', 10, 1.4], ['light', 17, 1.4], ['card', 22, 5]], BEAM).gap(9, -2, [['rod', 10, 6.5, { up: 11 }], ['rod', 22, 12, { up: 9 }]]).g(42, 1, 0, [['bell', 12, 3.4], ['bramble', 26, 1.6, 1.3, 1], ['line', 22.8, .14]]).g(24, 1, 0, [['beacon', 4], ['row', 6, 6]]).g(14, -1, 0, [['row', 3, 5]])
  .g(12, 0, 0, [['line', 9.4, .14]]).gap(56, -9, [['lode', -5, 8.4, 28, { kick: 9 }], ['rod', 37, 8], ['light', 30, 5]]).g(20, 5, .2, [['beacon', 9], ['row', 11, 5], ['calm', 16, 0]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(50, 2, [['rod', 11, 5, { up: 8 }], ['flower', 25, 17, 0], ['rod', 37, 8], ['burr', 18, 10.5, 1.3]]).g(20, 5, .2, [['beacon', 9]])
  .g(10, 0, 0).gap(0, 0, [], GO).g(48, 2, 0, [['bramble', 11, 1.2, 1.3, 2], ['bell', 20, 3.4], ['bramble', 31, 4.5, 1.3], ['line', 46.4, .9, 15]]).gap(20, 1, [['light', 10, 6.4]]).g(18, 3, 0, [['beacon', 8]]).g(10, 0, 0, [['line', 8.6, .14]]);
  plates(w, [[6, 0, 8, 1, [['line', 6.4, .14]]], [6, -1.4, 8, 0, [['line', 6.4, .14], ['light', 5, 3.6]]], [6, -1.4, 8, 1, [['line', 6.4, .5]]]]); w.gap(20, 0, [['rod', 10, 5, { up: 4 }]]).g(36, 1, 0, [['beacon', 8], ['calm', 18, 0], ['bramble', 28, 1.6, 1.3, 1], ['line', 24.8, .14]])
  .g(12, 0, 0, [['line', 10, .5]]).say('Up through the storm. Do not stop', -10)
  .shot(0, 150, { zoom: 11, up: 5 }).gap(150, -44, [['rod', 11, 3.5, { up: 12 }], ['rod', 24, 10], ['rod', 37, 15.5], ['rod', 50, 21], ['rod', 63, 27], ['rod', 76, 33], ['rod', 89, 38, { up: 13 }], ['light', 43, 17], ['light', 70, 28.6], ['burr', 31, 6.6, 1.2], ['burr', 57, 17.4, 1.2], ['burr', 83, 29.6, 1.2], ['rod', 102, 42, { up: 17, vx: 15 }], ['hoop', 118, 40.4]]).g(26, 9, .3, [['beacon', 12], ['row', 14, 5]])
  .g(22, 11, .55, [['row', 1, 11]]).g(10, 1, -.55, [['free', 8, 9, 16]]).gap(28, 9, [['hoop', 12, 9]]).g(18, 4, 0, [['light', 9, 1.4]]).g(46, 0, 0); }],

[{ id: 'thrum', name: 'Old Thrum', line: 'The Hush stopped his heart. Go and start it.', theme: 5, dark: -0.05, swift: 69, rush: 1, spice: { gap: 16, room: 8, mix: [2, 'wide', 'duck', 1], wide: 6 }, hush: { from: 24, to: 790, v: 10.8 }, card: 'He was never a monster. He was the clock, and the forge, and the weather. He was only waiting for somebody to knock. Ottoline.' }, w => { w
  .g(10, 1).g(22, 10, .5, [['row', 4, 9]]).say('The Hush is behind you. Run!', -14).g(9, 1, -.45, [['free', 7, .8, 15]]).gap(16, 2, [['light', 8, 6.4]]).g(18, 5, 0, [['beacon', 8]])
  .g(10, 0, 0).gap(0, 0, [], GO).g(20, 0, 0, [['row', 2, 5], ['bramble', 11, 1.4, 1.2, 1], ['line', 18.4, .9, 15]]).gap(19, 1).g(16, 3, 0, [['beacon', 8]])
  .g(10, 0, 0, [['line', 8.6, .14]]);
  plates(w, [[6, 0, 9, 1, [['line', 7.4, .14]]], [6, -1.2, 9, 0, [['line', 7.4, .14], ['light', 4, 3.6]]], [6, -1.2, 9, 1, [['line', 7.4, .14]]], [6, 0, 9, 0, [['line', 7.4, .14]]]]).gap(6, 1).g(18, 4, .2, [['beacon', 6], ['row', 8, 5]])
  .g(12, 0, 0, [['line', 10.4, .14]]).gap(56, -6, [['cannon', 6, -.4, 'next', { T: 1, win: .42, per: 1.5 }], ['cannon', 28, 2.4, 'bank', { T: 1.15, win: .42, per: 1.5 }], ['light', 39, 5.8]]).g(18, 4, 0, [['beacon', 8]]).say('Something is moving', -4)
  // His hand comes up out of the cloud and lifts you.
  .shot(-4, 72, { zoom: 9, up: -2 }).gap(8, 1, [], { hand: 30, look: 'hand' }).g(30, 0, 0, [['row', 6, 6], ['light', 20, 1.4], ['calm', 14, 0]]).g(4, -1, -.5, [['gust', 2, 21, 14]]).gap(26, -4, [['hoop', 12, 9]], { hand: 34, look: 'hand' }).g(30, 0, 0, [['beacon', 6], ['row', 9, 6], ['line', 28, .5], ['calm', 18, 0]])
  .gap(9, 1).g(34, 0, 0, [['lode', 2, 8.4, 30], ['line', 5, .14], ['bramble', 17, 1.6, 1.3, 1], ['stud', 25, 8]]).g(18, 4, .2, [['beacon', 8], ['row', 10, 5]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [24, -6, 13, 1], 'wild']]).ledge(10, -7.2, 26, 3, [['light', 7, 3.6], ['bramble', 13.5], ['light', 13.5, 4.3], ['light', 19, 1.4], ['card', 22, 5], ['row', 3, 3]], BEAM).g(40, 3, 0, [['moth', 11, 1, 0], ['line', 7.4, .4], ['bell', 30, 3.4]]).g(16, 5, .3, [['beacon', 4], ['row', 6, 6]]).say('Up his arm!', 0)
  .g(10, 1, 0, [['line', 8.4, .14]]).gap(6, 0, [], { arm: 26, look: 'arm' }).g(66, 0, 0, [['beacon', 5], ['row', 12, 7], ['bell', 31, 3.5], ['calm', 18, 0], ['calm', 46, 0], ['light', 38, 1.4], ['row', 44, 6], ['line', 64.4, .5]])
  .gap(10, -26).g(12, 0, 0, [['beacon', 4], ['line', 10.4, .14]]);
  plates(w, [[6, 0, 10, 1, [['line', 8.4, .14]]], [6, -1.2, 14, 0, [['bell', 8, 3.4], ['line', 12.4, .14]]], [6, 0, 10, 1, [['line', 8.4, .14]]]]).gap(6, 0).g(14, 0, 0, [['line', 12, .5]]).say('Start his heart', -10)
  .shot(0, 96, { zoom: 11, up: 4 }).gap(92, -20, [['body', 50, 18], ['rod', 11, 3.5, { up: 12 }], ['rod', 24, 9], ['rod', 37, 13.5], ['rod', 50, 18, { heart: 1, up: 12 }], ['rod', 63, 21, { up: 11 }], ['light', 43, 15.8], ['light', 70, 24]], { hand: 30, look: 'hand' }).g(28, 0, 0, [['beacon', 7], ['row', 10, 5], ['calm', 16, 0]]).say('He is awake', -20).g(5, -1.5, -.6, [['gust', 2.6, 24, 16]])
  .shot(-4, 78, { zoom: 13, up: 4, roll: .04 }).gap(70, 10, [['hoop', 14, 15], ['hoop', 28, 14.4], ['hoop', 42, 12], ['light', 46, 7.6]]).g(26, 8, .2, [['row', 12, 7]]).g(48, 1, 0); }]
] });

if (!root.document) return;
// ---- art
const { disc, poly, mix, halo, leaf, house, folk, CREAM, INK, LIGHT, yAt } = Art, TAU = Math.PI * 2;
const BRASS = '#ffb52e', COPPER = '#d8622a', IRON = '#27304f', STEEL = '#8fa3c8', LIVE = '#7df9ff', ORANGE = '#ff8a1f', BLUE = '#2f6bff', GREEN = '#35f09a', RED = '#ff3b57', SKIN = '#1d6f78', SKIN2 = '#2fa39a', EMBER = '#ffd23f';
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function cog(g, x, y, r, n, a, col, hole) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); for (let q = 0; q < n; q++) { const b = q / n * TAU, s = TAU / n; for (const [u, k] of [[0, .82], [.16, 1], [.44, 1], [.6, .82]]) { const X = Math.cos(b + s * u) * r * k, Y = Math.sin(b + s * u) * r * k; q || u ? g.lineTo(X, Y) : g.moveTo(X, Y); } } g.closePath(); g.fill(); if (hole) { disc(g, 0, 0, r * .56, hole); g.fillStyle = col; for (let q = 0; q < 3; q++) { g.rotate(TAU / 6); g.fillRect(-r * .6, -r * .1, r * 1.2, r * .2); } disc(g, 0, 0, r * .2, col); } g.restore(); }
// A jagged bolt that keeps its shape for a few frames.
function zap(g, x0, y0, x1, y1, time, col, w, amp = 1) { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.6)), k = Math.floor(time * (root.Feel && root.Feel.calm ? 5 : 24)), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, pts = []; for (let q = 0; q <= n; q++) { const u = q / n, j = (((Math.sin(k * 12.9 + q * 78.2) * 43758.5) % 1) - .0) * amp * Math.sin(u * Math.PI); pts.push([x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j]); } g.lineCap = g.lineJoin = 'round'; line(g, pts, col, w * 2.4); line(g, pts, '#ffffff', w); }
const mood = t => (t.name || '').split('-')[1];

const theme = (name, sky, sun, far, mist, grass, lip, soil, deep, leafs, bloom, more) => Object.assign({ name: 'works-' + name, sky, sun, far, mist, grass, lip, soil, deep, leaf: leafs, bloom, style: 'works' }, more);
const themes = [
  theme('yard', ['#0b4f63', '#1fa598', '#ffc15e', '#fff0bd'], [.7, .42, 70, '#fff6cf'], ['#58b8a4', '#2a8a86', '#17626d'], '#ffe2a0', '#f0672f', '#ffd98a', '#4a2646', '#2b1631', ['#ffb52e', '#ff7a3d', '#1f8a86'], '#35f0c8'),
  theme('row', ['#2b0f5c', '#8a2c96', '#ff6a5c', '#ffd07a'], [.3, .5, 80, '#ffe9a8'], ['#d2578a', '#93327f', '#5a1f6b'], '#ffab7a', '#ffc12e', '#fff4b0', '#572068', '#331244', ['#22c7c9', '#ff5d8f', '#6a3bd1'], '#5df2ff'),
  theme('clock', ['#176a72', '#4dbda6', '#c4efbd', '#fffde0'], [.62, .28, 84, '#ffffff'], ['#93d8b8', '#56ad9d', '#2f7f82'], '#f2ffd2', '#c92f52', '#ffa7b0', '#4a1c44', '#2c102b', ['#ffd23f', '#e84a6a', '#157a78'], '#ffd23f'),
  theme('lode', ['#0c0633', '#3d1088', '#c92a9d', '#ff97c4'], [.3, .22, 44, '#e9d5ff'], ['#8a3fc0', '#5a239c', '#321268'], '#ff8fd0', '#22d9cf', '#d6fff6', '#331a78', '#1a0d48', ['#ff4fa3', '#7d5bff', '#2ad1ff'], '#ffe14a', { stars: 1 }),
  theme('head', ['#040a2c', '#123086', '#2f86e0', '#c4f6ff'], [.7, .2, 36, '#ffffff'], ['#4a86d8', '#2756ac', '#15347c'], '#a9e4ff', '#dcff3a', '#ffffff', '#1c2f7c', '#0c1648', ['#dcff3a', '#2fd4ff', '#5a6bff'], '#ff5fd2', { stars: 1 }),
  theme('thrum', ['#031a22', '#0c5358', '#ff7d2c', '#ffe58a'], [.72, .56, 92, '#fff0b0'], ['#c8662f', '#1f6a68', '#0d4048'], '#ffb054', '#ff5a2a', '#ffe09a', '#174250', '#0a222c', ['#ffb52e', '#1fa99e', '#ff5a2a'], '#8ff5ff')
];
const plants = [
  // chimney with a cog crown
  (g, t) => { box(g, -.55, -6.2, 1.1, 6.3, .1, t.deep); box(g, -.55, -6.2, .36, 6.3, .1, t.soil); for (const y of [-1.6, -3.6]) box(g, -.8, y, 1.6, .34, .1, t.leaf[0]); cog(g, 0, -7.7, 2.5, 9, .2, t.leaf[0], t.deep); cog(g, 2.4, -5.8, 1.4, 7, 0, t.leaf[1], t.deep); disc(g, 0, -7.7, .42, CREAM); },
  // pylon with glass caps
  (g, t) => { g.lineCap = 'round'; line(g, [[-1.3, 0], [0, -8.4], [1.3, 0]], t.deep, .42); line(g, [[-1, -1.8], [.7, -3.8], [-.55, -5], [.4, -6.4]], t.deep, .24); for (const [y, w] of [[-5.2, 2.2], [-7.1, 1.6]]) { line(g, [[-w, y], [w, y]], t.leaf[2], .36); for (const x of [-w, w]) { box(g, x - .3, y - 1, .6, 1, .25, t.leaf[1]); disc(g, x, y - 1.1, .34, t.bloom); } } },
  // copper fern: springs uncoiling
  (g, t) => { g.lineCap = 'round'; for (let n = 0; n < 5; n++) { const s = n - 2, h = 2.2 + (n % 2) * .9, x = s * .75; g.strokeStyle = t.leaf[n % 3]; g.lineWidth = .34; g.beginPath(); g.moveTo(s * .18, 0); g.quadraticCurveTo(s * .3, -h * .7, x, -h); g.stroke(); g.lineWidth = .26; g.beginPath(); g.arc(x + (s < 0 ? -.35 : .35), -h, .38, s < 0 ? 0 : Math.PI, (s < 0 ? 0 : Math.PI) + 4.4, false); g.stroke(); } },
  // valve flowers
  (g, t, r) => { g.lineCap = 'round'; for (let n = 0; n < 3; n++) { const x = (n - 1) * .95, h = 1.5 + r() * 1.3; line(g, [[x * .6, 0], [x * .6, -h * .5], [x, -h * .5], [x, -h]], t.leaf[2], .22); cog(g, x, -h - .2, .62, 6, n, t.bloom, t.deep); disc(g, x, -h - .2, .2, CREAM); } },
  // lamp mast
  (g, t) => { g.lineCap = 'round'; line(g, [[0, 0], [0, -6]], t.deep, .36); g.strokeStyle = t.deep; g.lineWidth = .26; g.beginPath(); g.arc(-1.2, -6, 1.2, Math.PI, 0); g.arc(1.2, -6, 1.2, Math.PI, 0); g.stroke(); for (const x of [-2.4, 2.4]) { halo(g, x, -5.2, 2, t.bloom, .8); poly(g, [[x - .8, -5.4], [x + .8, -5.4], [x + .3, -6.2], [x - .3, -6.2]], t.leaf[1]); disc(g, x, -5.2, .48, CREAM); } box(g, -.7, -.7, 1.4, .7, .15, t.leaf[0]); }
];
function tower(g, t, x, h, s, col, lit, r) {
  const k = Math.floor(r() * 4); g.fillStyle = col;
  if (k === 0) { poly(g, [[x - 13 * s, 0], [x - 8 * s, -h * 1.5], [x + 8 * s, -h * 1.5], [x + 13 * s, 0]], col); g.fillRect(x - 10 * s, -h * 1.5 - 6 * s, 20 * s, 7 * s); g.fillStyle = lit; g.fillRect(x - 9 * s, -h * 1.1, 18 * s, 4 * s); g.globalAlpha = .5; for (let n = 0; n < 4; n++) disc(g, x + n * 13 * s, -h * 1.5 - (18 + n * 13) * s, (8 + n * 4) * s, lit); g.globalAlpha = 1; }
  else if (k === 1) { cog(g, x, -h * .8, 34 * s, 12, r(), col, t.mist); cog(g, x + 38 * s, -h * .45, 20 * s, 9, r(), lit, col); }
  else if (k === 2) { g.fillRect(x - 5 * s, -h * 1.6, 10 * s, h * 1.6); g.fillRect(x - 26 * s, -h * 1.6, 78 * s, 6 * s); poly(g, [[x, -h * 1.6 - 18 * s], [x + 50 * s, -h * 1.6], [x - 24 * s, -h * 1.6]], col); g.fillRect(x + 44 * s, -h * 1.6, 2 * s, 34 * s); g.fillRect(x + 36 * s, -h * 1.6 + 32 * s, 18 * s, 13 * s); }
  else { g.fillRect(x - 17 * s, -h, 34 * s, h); poly(g, [[x - 22 * s, -h], [x, -h - 36 * s], [x + 22 * s, -h]], col); disc(g, x, -h + 18 * s, 11 * s, t.mist); g.fillStyle = col; g.fillRect(x - 1.5 * s, -h + 9 * s, 3 * s, 10 * s); for (let n = 0; n < 3; n++) { g.fillStyle = t.mist; g.fillRect(x - 11 * s + n * 9 * s, -h * .45, 4 * s, 8 * s); } }
}
function sky(g, t, W, H, u) { u = Math.min(u, H / 560); /* on a wide screen the cogs would outgrow the sky, and only stray teeth would show */ const [sx, sy] = t.sun, X = sx * W, Y = sy * H; g.globalAlpha = .13; cog(g, X, Y, 210 * u, 18, .1, CREAM, null); g.globalAlpha = .1; cog(g, X - 230 * u, Y + 120 * u, 120 * u, 12, .3, CREAM, null); g.globalAlpha = 1;
  if (mood(t) === 'thrum') sleeper(g, t, W, H, u); }
// Old Thrum asleep on the horizon, before you ever reach him.
function sleeper(g, t, W, H, u) { const x = W * .3, y = H * .46, s = u * 1.25; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = mix(t.sky[1], t.deep, .45); g.beginPath(); g.moveTo(-240, 560); g.lineTo(-190, 260); g.quadraticCurveTo(-170, 60, -62, 34); g.quadraticCurveTo(-74, -50, -44, -78); g.quadraticCurveTo(0, -104, 44, -78); g.quadraticCurveTo(74, -50, 62, 34); g.quadraticCurveTo(170, 60, 190, 260); g.lineTo(240, 560); g.fill(); for (const k of [-34, -4, 24]) g.fillRect(k, -118 + Math.abs(k) * .4, 13, 40); g.strokeStyle = mix(t.sky[2], t.deep, .3); g.lineWidth = 5; g.lineCap = 'round'; for (const k of [-26, 26]) { g.beginPath(); g.arc(k, -26, 11, .25, Math.PI - .25); g.stroke(); } g.restore(); }
function air(g, t, W, H, camx, time, u) {
  const m = mood(t); g.save(); g.lineCap = 'round';
  if (m === 'head') { g.strokeStyle = '#d5f4ff'; g.lineWidth = 1.5 * u; g.globalAlpha = .4; g.beginPath(); for (let n = 0; n < 46; n++) { const q = (time * (1.1 + n % 4 * .16) + n * .377) % 1, x = ((n * 83 - camx * 9) % (W + 90) + W + 90) % (W + 90), y = q * (H + 60) - 30; g.moveTo(x, y); g.lineTo(x - 8 * u, y + 24 * u); } g.stroke(); g.globalAlpha = 1;
    // Far lightning swells and fades; it never strobes.
    const k = (time * .23) % 1; if (k < .16 && !(root.Feel && root.Feel.calm)) { const n = Math.floor(time * .23), x = W * (.15 + (n * .37) % .7), a = Math.sin(k / .16 * Math.PI); g.globalAlpha = a * .75; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4 * u; g.beginPath(); let X = x, Y = H * .08; g.moveTo(X, Y); for (let q = 0; q < 8; q++) { X += (((n * 7 + q * 13) % 9) - 4) * 7 * u; Y += H * .045; g.lineTo(X, Y); } g.stroke(); halo(g, x, H * .2, 170 * u, '#cdefff', .6); } }
  else { const n = m === 'thrum' || m === 'row' ? 26 : 12, col = m === 'clock' ? '#ffffff' : m === 'lode' ? '#8ff5ff' : m === 'yard' ? '#fff3c0' : '#ffd23f'; g.fillStyle = col; const L = [[], [], [], []]; for (let q = 0; q < n; q++) { const v = (time * (.07 + q % 5 * .02) + q * .619) % 1; L[Math.min(3, Math.sin(v * Math.PI) * 4 | 0)].push(((q * 127 - camx * (5 + q % 3 * 3) + Math.sin(time + q) * 16) % (W + 20) + W + 20) % (W + 20), H * (1 - v), (1.2 + q % 3) * u); } L.forEach((l, k) => { if (!l.length) return; g.globalAlpha = (k + .5) / 4 * .75; g.beginPath(); for (let i = 0; i < l.length; i += 3) { g.moveTo(l[i] + l[i + 2], l[i + 1]); g.arc(l[i], l[i + 1], l[i + 2], 0, TAU); } g.fill(); }); }
  g.restore();
}

// ---- machines underfoot
const across = (p, x0, x1, every, f) => { for (let x = Math.ceil((Math.max(p.x0, x0) - p.x0) / every) * every + p.x0; x < Math.min(p.x1, x1); x += every) f(x, yAt(p, x)); };
const slab = p => { const a = new Path2D(); p.ys.forEach((y, n) => n ? a.lineTo(p.x0 + n * .5, y) : a.moveTo(p.x0, y)); return a; };
const piece = {
  belt: { build(p) { p.top = slab(p); }, draw(g, p, t, time, S, x0, x1) {
    const go = p.belt > 0, col = go ? GREEN : RED; g.lineCap = 'butt'; for (let x = p.x0 + 3; x < p.x1 - 1; x += 9) { const y = yAt(p, x); if (x < x0 - 4 || x > x1 + 4) continue; line(g, [[x, y + 1], [x - 1.6, y + 9]], t.deep, .7); line(g, [[x, y + 1], [x + 1.6, y + 9]], t.deep, .7); line(g, [[x - 1, y + 5], [x + 1, y + 5]], t.deep, .5); }
    g.save(); g.translate(0, .95); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.1; g.stroke(p.top); g.strokeStyle = IRON; g.lineWidth = 1.5; g.stroke(p.top); g.restore();
    if (root.Feel && root.Feel.calm) time *= .4; const sp = (time * (go ? 15 : -7)) % 2.6; across(p, x0 - 3, x1 + 3, 2.6, x => { const X = x + (go ? sp : sp + 2.6); if (X > p.x1 - .5) return; const y = yAt(p, X), k = Core.slope(p, X), d = go ? 1 : -1; g.save(); g.translate(X, y + .95); g.rotate(Math.atan(k)); g.lineCap = g.lineJoin = 'round'; line(g, [[-.38 * d, -.5], [.32 * d, 0], [-.38 * d, .5]], col, .42); g.restore(); });
    g.save(); g.translate(0, .1); g.lineCap = 'round'; g.strokeStyle = CREAM; g.lineWidth = .42; g.stroke(p.top); g.strokeStyle = col; g.lineWidth = .26; g.stroke(p.top); g.restore();
    for (const x of [p.x0 + .5, p.x1 - .5]) cog(g, x, yAt(p, x) + 1, 1.15, 8, time * (go ? 9 : -5), BRASS, IRON); } },
  girder: { build(p) { p.top = slab(p); }, draw(g, p, t, time, S, x0, x1) { g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(0, 1.7); g.strokeStyle = t.deep; g.lineWidth = .4; g.stroke(p.top); g.restore(); let last = null; across(p, x0 - 4, x1 + 4, 1.8, (x, y) => { if (last) line(g, [[last[0], last[1] + (last[2] ? .2 : 1.7)], [x, y + (last[2] ? 1.7 : .2)]], t.deep, .3); last = [x, y, last ? !last[2] : 1]; }); g.save(); g.translate(0, .32); g.strokeStyle = t.deep; g.lineWidth = .95; g.stroke(p.top); g.strokeStyle = t.leaf[1]; g.lineWidth = .55; g.stroke(p.top); g.restore(); g.strokeStyle = t.lip; g.lineWidth = .22; g.stroke(p.top); for (const x of [p.x0, p.x1]) { const y = yAt(p, x); line(g, [[x, y], [x + (x === p.x0 ? .6 : -.6), y - 40]], t.deep, .16); disc(g, x, y + .4, .5, BRASS); } } },
  plate: { draw() { } },
  // His open hand: palm up, thumb behind you, fingers ahead.
  hand: { build(p) { p.top = slab(p); }, draw(g, p, t, time, S) {
    const a = p.x0, b = p.x1, y = yAt(p, a + 6), e = yAt(p, b), m = (a + b) / 2; g.lineCap = g.lineJoin = 'round';
    for (const [w, c] of [[11, t.deep], [9.4, SKIN]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(m - 5, y + 7); g.quadraticCurveTo(m - 9, y + 26, m - 24, y + 62); g.stroke(); }
    for (const [w, c] of [[5.4, t.deep], [4.2, SKIN]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a + 9, y + 5.4); g.quadraticCurveTo(a - 1, y + 3, a - 1.5, y - 4.5); g.stroke(); } disc(g, a - 1.6, y - 5.2, 1.2, SKIN2);
    for (let n = 3; n >= 0; n--) { const Y = e + 2.4 + n * 1.7, X = b + 7 - n * 1.6, c = Math.sin(time * 1.3 + n) * .4; for (const [w, k] of [[4.2, t.deep], [3.2, n % 2 ? mix(SKIN, SKIN2, .3) : SKIN]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(b - 9, e + 4 + n * .8); g.quadraticCurveTo(b + 1, Y, X, Y + 1.2 + c); g.stroke(); } disc(g, X + .4, Y + 1.1 + c, 1, SKIN2); }
    g.save(); g.translate(0, 4.2); g.strokeStyle = t.deep; g.lineWidth = 9; g.stroke(p.top); g.strokeStyle = SKIN; g.lineWidth = 7.8; g.stroke(p.top); g.restore();
    g.save(); g.translate(0, .55); g.strokeStyle = SKIN2; g.lineWidth = 1.1; g.stroke(p.top); g.restore(); g.strokeStyle = '#9ff0dc'; g.lineWidth = .24; g.stroke(p.top);
    const beat = .5 + .5 * Math.sin(time * 3); g.globalAlpha = .55 + beat * .45; line(g, [[a + 6, y + 4], [m - 4, y + 5.4], [m + 5, y + 4], [b - 6, e + 5]], EMBER, .34); line(g, [[m - 4, y + 5.4], [m - 8, y + 16], [m - 14, y + 32]], EMBER, .34); g.globalAlpha = 1; for (let x = a + 4; x < b - 2; x += 5) disc(g, x, yAt(p, x) + 2.5, .34, BRASS); } },
  arm: { draw(g, p, t, time, S, x0, x1) {
    const Y = x => surf(p, x, S.x), pts = (o, e = 0) => { const q = []; for (let x = p.x0 - e; x <= p.x1 + e; x += 2) q.push([x, Y(clamp(x, p.x0, p.x1)) + o]); return q; }; g.lineCap = g.lineJoin = 'round';
    line(g, pts(6.6), t.deep, 13.6); line(g, pts(6.6), SKIN, 12.2); line(g, pts(9.8), mix(SKIN, t.deep, .4), 4.6); line(g, pts(.6), SKIN2, 1.2); line(g, pts(0), '#9ff0dc', .26);
    const b = .5 + .5 * Math.sin(time * 3); g.globalAlpha = .5 + b * .5; line(g, pts(5).map((q, n) => [q[0], q[1] + (n % 2 ? .8 : -.8)]), EMBER, .36); g.globalAlpha = 1;
    for (const u of [.12, .5, .88]) { const x = p.x0 + (p.x1 - p.x0) * u, y = Y(x); for (const [w, c] of [[3.4, t.deep], [2.6, BRASS]]) line(g, [[x, y + .3], [x - .6, y + 12.6]], c, w); for (const d of [2, 6, 10]) disc(g, x - .1 - d * .04, y + d, .4, COPPER); } } }
};

// ---- the moving parts
const at = (o, w, h, u) => [o.x + o.vx * u, o.y + 1.2 + o.vy * u + .5 * G * u * u - 1];
const puff = (g, x, y, s, col) => { g.fillStyle = col; g.beginPath(); for (const [X, Y, r] of [[-1.05, .12, .36], [-.45, -.02, .52], [.3, -.08, .58], [.95, .1, .38]]) { g.moveTo(x + (X + r) * s, y + Y * s); g.arc(x + X * s, y + Y * s, r * s, 0, TAU); } g.fill(); };
const draw = {
  cannon(g, o, S, t, time, got, C) {
    prep(o, C); const c = S.carry && S.carry.t === 'cannon' && S.carry.i === o.id ? S.carry : null, s = o.big ? 1.9 : 1.15, a = c ? c.a : o.aim, kick = o.shot ? Math.max(0, 1 - (time - o.shot) * 3.2) : 0, lit = c && (c.lit || o.auto);
    if (!got || c) { g.globalAlpha = c ? .95 : .28; for (let n = 1; n < 24; n++) { const q = at(o, 0, 0, o.T * n / 24); disc(g, q[0], q[1], c ? .2 : .14, lit ? GREEN : CREAM); } g.globalAlpha = 1; }
    g.save(); g.translate(o.x, o.y); g.lineCap = 'round';
    // On the ground the barrel sits in an iron cradle, drawn last; in the air each foot rides its own small cloud.
    const under = o.under === undefined ? o.under = C.pieces.find(q => q.main && o.x >= q.x0 && o.x <= q.x1 && yAt(q, o.x) - o.y < 4 * s && yAt(q, o.x) > o.y) || null : o.under, foot = under && [-1, 1].map(d => [d * 2.7 * s, yAt(under, o.x + d * 2.7 * s) - o.y]);
    if (!under) for (const d of [-1, 1]) { const x = d * 2.7 * s, y = 3.5 * s, b = Math.sin(time * 2 + d) * .06; line(g, [[d * 1.5 * s, 1.4 * s], [d * 2.4 * s, 3.4 * s]], t.deep, .5 * s); disc(g, x, y, .55 * s, BRASS); puff(g, x, y + .72 * s + b, s, mix(t.mist, t.far[1], .35)); puff(g, x, y + .58 * s + b, s, mix(t.mist, '#ffffff', .72)); }
    if (!got && !c) { g.strokeStyle = CREAM; g.lineWidth = .14; for (let n = 0; n < 3; n++) { const q = 1 - (time * .8 + n / 3) % 1; g.globalAlpha = (1 - q) * .7; g.beginPath(); g.arc(0, 0, (2.2 + q * 3.6), 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    if (foot) { g.beginPath(); g.moveTo(-60, foot[0][1]); g.lineTo(...foot[0]); g.lineTo(...foot[1]); g.lineTo(60, foot[1][1]); g.lineTo(60, -60); g.lineTo(-60, -60); g.clip(); }
    g.rotate(a); g.translate(-kick * 1.1, 0); g.scale(s, s); if (c) halo(g, 1, 0, 4.6, lit ? GREEN : LIGHT, .8);
    box(g, -1.9, -1.65, 4.9, 3.3, .8, CREAM); box(g, -1.7, -1.45, 4.5, 2.9, .7, o.big ? RED : COPPER); box(g, -1.7, -1.45, 4.5, 1, .5, o.big ? '#ff7a8c' : '#ff9a4f'); box(g, 2.2, -1.95, 1.1, 3.9, .4, CREAM); box(g, 2.35, -1.8, .8, 3.6, .3, BRASS); box(g, -.4, -1.6, .55, 3.2, .1, BRASS); disc(g, -1.2, 0, .5, c ? LIGHT : INK); disc(g, -1.2, 0, .24, c ? CREAM : BRASS);
    if (c) { g.lineJoin = 'round'; const j = lit ? 1.25 : 1; poly(g, [[4, -.5 * j], [6.2 * j, -.5 * j], [6.2 * j, -1.3 * j], [8.2 * j, 0], [6.2 * j, 1.3 * j], [6.2 * j, .5 * j], [4, .5 * j]], INK); poly(g, [[4.2, -.28 * j], [6.45 * j, -.28 * j], [6.45 * j, -.8 * j], [7.7 * j, 0], [6.45 * j, .8 * j], [6.45 * j, .28 * j], [4.2, .28 * j]], lit ? GREEN : CREAM); }
    g.restore(); if (foot) { g.save(); g.translate(o.x, o.y - .1); g.lineCap = 'round'; line(g, foot.map(q => [q[0] * .62, q[1] - .55 * s]), t.deep, .8 * s); line(g, foot, t.deep, .6 * s); for (const q of foot) disc(g, q[0], q[1] - .25 * s, .55 * s, BRASS); g.restore(); }
    if (lit && !o.auto) { box(g, o.x - 1.9, o.y - 5.8 * Math.sqrt(s), 3.8, 1.6, .6, INK); g.fillStyle = GREEN; g.font = '800 1.2px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TAP', o.x, o.y - 5.8 * Math.sqrt(s) + 1.22); }
  },
  relay(g, o, S, t, time, got, C) {
    if (!o.list) return; const k = S.swap ? Math.max(0, 1 - (S.t - S.swap) * 5) : 0; g.lineCap = 'round';
    for (const n of o.list) { const p = C.pieces[n], y = p.ys[0], w = p.x1 - p.x0, col = p.ink ? ORANGE : BLUE, on = S.broke[n] > 0 || (!S.broke[n] && p.ink === 0);
      if (!on) { g.globalAlpha = .75; g.setLineDash([.7, .7]); g.strokeStyle = CREAM; g.lineWidth = .42; g.beginPath(); g.roundRect(p.x0, y, w, 1.3, .5); g.stroke(); g.strokeStyle = col; g.lineWidth = .26; g.stroke(); g.setLineDash([]); g.globalAlpha = .16; box(g, p.x0, y, w, 1.3, .5, col); g.globalAlpha = 1; }
      else { const h = k * .35; box(g, p.x0 - .22 - h, y - .16 - h, w + .44 + h * 2, 1.95 + h * 2, .6, CREAM); box(g, p.x0, y, w, 1.55, .5, col); box(g, p.x0, y, w, .5, .25, mix(col, '#ffffff', .45)); for (let x = p.x0 + 1.2; x < p.x1 - .6; x += 1.9) p.ink ? disc(g, x, y + 1.02, .24, CREAM) : box(g, x - .24, y + .8, .48, .44, .05, CREAM); for (const x of [p.x0 + 1.2, p.x1 - 1.2]) { poly(g, [[x - .5, y + 1.8], [x + .5, y + 1.8], [x, y + 3 + Math.sin(time * 30 + x) * .4]], p.ink ? LIGHT : LIVE); } } }
  },
  lode(g, o, S, t, time, got, C) {
    const here = S.carry && S.carry.t === 'lode' && S.carry.i === o.id, a = o.x, b = o.x + o.w, ya = ceil(o, a), yb = ceil(o, b), r = Math.atan2(yb - ya, b - a), L = Math.hypot(b - a, yb - ya); if (o.hull) whale(g, o, t, time, ya, yb);
    g.save(); g.translate(a, ya); g.rotate(r); if (!o.hull) { box(g, -.3, -3.3, L + .6, 3.4, .5, CREAM); box(g, 0, -3.1, L, 3, .4, t.deep); box(g, 0, -3.1, L, .8, .3, t.soil); for (let x = 2; x < L - 1; x += 4) { box(g, x, -2.1, 1.7, 1.1, .2, x % 8 < 4 ? RED : '#5a6bff'); } for (const x of [2, L - 2]) line(g, [[x, -3], [x, -46]], t.deep, .3); }
    halo(g, L / 2, 0, 0, LIVE, 0); g.lineCap = 'round'; line(g, [[.3, .05], [L - .3, .05]], CREAM, .7); line(g, [[.3, .05], [L - .3, .05]], LIVE, .42);
    g.strokeStyle = LIVE; g.lineWidth = .2; const H = Math.min(6.4, o.h - 9); for (let x = 1.4; x < L; x += 2.3) { const q = (time * 1.5 + x * .37) % 1; g.globalAlpha = Math.sin(q * Math.PI) * (here ? .35 : .75); const y = H * (1 - q) + 1; g.beginPath(); g.moveTo(x - .45, y + .5); g.lineTo(x, y); g.lineTo(x + .45, y + .5); g.stroke(); } g.restore();
  },
  stud(g, o, S, t, time, got) { g.save(); g.translate(o.x, o.y - 1.15); g.globalAlpha = got ? .4 : 1; for (const d of [-.85, 0, .85]) { poly(g, [[d - .62, -.4], [d + .62, -.4], [d, 2.75 - Math.abs(d) * .7]], CREAM); poly(g, [[d - .4, -.4], [d + .4, -.4], [d, 2.2 - Math.abs(d) * .7]], RED); } box(g, -1.7, -.7, 3.4, .75, .2, '#8f1238'); g.restore(); },
  rod(g, o, S, t, time, got) {
    const hot = !got && S.on < 0 && S.aimed === o.id && S.t - S.aimT < .05, c = S.carry && S.carry.t === 'rod' && S.carry.i === o.id ? S.carry : null, h = o.hit ? Math.max(0, 1 - (time - o.hit) * 1.5) : 0, big = o.heart ? 1.5 : 1;
    g.save(); g.lineCap = 'round'; g.translate(o.x, o.y); if (!o.heart) { line(g, [[0, 0], [0, 7]], t.deep, .7); line(g, [[0, 0], [0, 7]], got ? BRASS : COPPER, .4); for (const y of [2, 3.1, 4.2]) { g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, y, 1.15, .36, 0, 0, TAU); g.fill(); g.fillStyle = got ? LIVE : t.leaf[1]; g.beginPath(); g.ellipse(0, y, .95, .24, 0, 0, TAU); g.fill(); } g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 7.6, 2.3, 1.15, 0, 0, TAU); g.fill(); g.fillStyle = t.leaf[2]; g.beginPath(); g.ellipse(0, 7.5, 2, .9, 0, 0, TAU); g.fill(); }
    halo(g, 0, 0, (got ? 2.6 : hot ? 6.5 : 4) + h * 7, got ? LIGHT : LIVE, .9); disc(g, 0, 0, 1.15 * big, CREAM); disc(g, 0, 0, .86 * big, got ? LIGHT : hot ? '#ffffff' : LIVE); if (!got) { g.strokeStyle = LIVE; g.lineWidth = .2; g.beginPath(); g.arc(0, 0, 1.9 + Math.sin(time * 6) * .25, 0, TAU); g.stroke(); } g.restore();
    if (hot) { g.setLineDash([.6, .6]); line(g, [[S.x, S.y - 1.2], [o.x, o.y]], '#ffffff', .24); g.setLineDash([]); box(g, o.x - 1.7, o.y - 4.3, 3.4, 1.5, .5, INK); g.fillStyle = LIVE; g.font = '800 1.23px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TAP', o.x, o.y - 3.15); }
    if (c) zap(g, c.x, c.y - 1, S.x, S.y - 1, time, LIVE, .5, 1.6); if (h > .35 && o.from) { g.globalAlpha = h; zap(g, o.from[0], o.from[1] - 1, o.x, o.y, time, LIVE, .34, 1.8); g.globalAlpha = 1; }
  },
  calm() {},
  body(g, o, S, t, time, got, C) { thrum(g, o.x, o.y, t, time, C.items.some(q => q.heart && S.got[q.id])); }
};
// The Iron Whale carries the last three ceilings on her belly.
function whale(g, o, t, time, ya, yb) {
  const a = o.x, b = o.x + o.w, m = (a + b) / 2, col = '#3b2a86', top = '#6a48d8'; g.save(); g.lineJoin = 'round';
  const shape = grow => { g.beginPath(); if (o.hull === 1) { g.moveTo(b + 5, yb + .2 + grow); g.lineTo(a - 1, ya + .2 + grow); g.quadraticCurveTo(a - 12, ya - 3, a - 20, ya - 11 + Math.sin(time * 1.2) * 1.5); g.quadraticCurveTo(a - 8, ya - 10 - grow, a + 6, ya - 11 - grow); g.quadraticCurveTo(m, ya - 19 - grow, b + 5, yb - 18 - grow); } else if (o.hull === 2) { g.moveTo(a - 5, ya + .2 + grow); g.lineTo(b + 5, yb + .2 + grow); g.lineTo(b + 5, yb - 18.4 - grow); g.quadraticCurveTo(m, ya - 21 - grow, a - 5, ya - 17.4 - grow); } else { g.moveTo(a - 5, ya + .2 + grow); g.lineTo(b, yb + .2 + grow); g.quadraticCurveTo(b + 13 + grow, yb - 1, b + 13 + grow, yb - 8); g.quadraticCurveTo(b + 8, yb - 17 - grow, m + 6, yb - 18 - grow); g.quadraticCurveTo(m, ya - 19 - grow, a - 5, ya - 17.4 - grow); } g.closePath(); };
  shape(.35); g.fillStyle = CREAM; g.fill(); shape(0); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.translate(0, -8); shape(0); g.fillStyle = top; g.fill(); g.translate(0, -6); shape(0); g.fillStyle = mix(top, '#ffffff', .25); g.fill(); g.restore();
  for (let x = a + 3; x < b - 2; x += 6.5) { const y = ceil(o, x) - 6.6; halo(g, x, y, 3, LIGHT, .8); disc(g, x, y, 1.25, BRASS); disc(g, x, y, .9, LIGHT); } g.strokeStyle = '#2a1c66'; g.lineWidth = .24; for (let x = a + 6; x < b; x += 13) { g.beginPath(); g.moveTo(x, ceil(o, x)); g.quadraticCurveTo(x + 2, ceil(o, x) - 9, x, ceil(o, x) - 17); g.stroke(); }
  if (o.hull === 1) { const f = Math.sin(time * 1.2) * .3; leaf(g, a - 18, ya - 11, 13, 3.6, Math.PI + .5 + f, CREAM); leaf(g, a - 18, ya - 11, 12, 3, Math.PI + .5 + f, top); leaf(g, a - 18, ya - 11, 12, 3, Math.PI - .5 + f, col); }
  if (o.hull === 2) { const f = Math.sin(time * 1.2) * .25; leaf(g, m, ya - 11, 20, 4.4, Math.PI - .45 + f, CREAM); leaf(g, m, ya - 11, 19, 3.8, Math.PI - .45 + f, mix(top, col, .4)); for (const d of [-8, 8]) { box(g, m + d - 1.2, ya - 25, 2.4, 7, .3, IRON); for (let n = 0; n < 4; n++) { const q = (time * .3 + n / 4) % 1; g.globalAlpha = (1 - q) * .6; disc(g, m + d - q * 9, ya - 26 - q * 8, 1 + q * 2.6, CREAM); } g.globalAlpha = 1; } }
  if (o.hull === 3) { const bl = Math.sin(time * .8) > .98 ? .12 : 1; g.save(); g.translate(b + 4, yb - 8.5); g.scale(1, bl); disc(g, 0, 0, 2.2, CREAM); disc(g, .5, 0, 1.4, INK); disc(g, .95, -.5, .45, CREAM); g.restore(); g.strokeStyle = '#2a1c66'; g.lineWidth = .4; g.lineCap = 'round'; g.beginPath(); g.moveTo(b + 11.5, yb - 4); g.quadraticCurveTo(b + 6, yb - 2, b, yb - 3.6); g.stroke(); }
  g.restore();
}
// Old Thrum: clock, forge and weather. (x, y) is his heart.
function thrum(g, x, y, t, time, awake) {
  const beat = awake ? Math.pow(Math.abs(Math.sin(time * 3.4)), 6) : .1 + .05 * Math.sin(time), br = Math.sin(time * .9) * .4; g.save(); g.translate(x, y + br); g.lineCap = g.lineJoin = 'round';
  const torso = k => { g.beginPath(); g.moveTo(-34 - k, 60); g.quadraticCurveTo(-46 - k, 6, -25, -14 - k); g.quadraticCurveTo(0, -21 - k, 25, -14 - k); g.quadraticCurveTo(46 + k, 6, 34 + k, 60); g.closePath(); }; torso(.7); g.fillStyle = t.deep; g.fill(); torso(0); g.fillStyle = SKIN; g.fill(); g.save(); g.clip(); g.fillStyle = mix(SKIN, t.deep, .3); g.beginPath(); g.ellipse(0, 36, 25, 34, 0, 0, TAU); g.fill(); g.restore();
  // head
  g.save(); g.translate(4, -31); g.rotate(awake ? .04 * Math.sin(time * 1.4) : .12); for (const q of [-9, 0, 9]) { box(g, q - 2.4, -21 + Math.abs(q) * .3, 4.8, 11, .7, t.deep); box(g, q - 1.9, -20.5 + Math.abs(q) * .3, 3.8, 10, .6, COPPER); if (awake) for (let n = 0; n < 3; n++) { const u = (time * .5 + n / 3 + q) % 1; g.globalAlpha = Math.abs(1 - u) * .8; disc(g, q - u * 4, -22 - Math.abs(u) * 11, 1.4 + Math.abs(u) * 2.6, n % 2 ? CREAM : '#ffd98a'); } g.globalAlpha = 1; }
  box(g, -16.6, -13.6, 33.2, 29.2, 10, t.deep); box(g, -16, -13, 32, 28, 9.6, SKIN); box(g, -16, -13, 32, 9, 7, SKIN2); for (const d of [-7, 7]) { if (awake) { halo(g, d, -.4, 9, EMBER, .9); disc(g, d, -.4, 3.9, INK); disc(g, d, -.4, 3.2, EMBER); disc(g, d - .8, .1, 1.5, INK); disc(g, d - 1.3, -.6, .55, CREAM); } else { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(d, -1.4, 3.1, .3, Math.PI - .3); g.stroke(); } }
  for (let n = -3; n <= 3; n++) box(g, n * 3 - 1.3, 7.4 + (awake ? -Math.cos(n * .5) * -1.2 : Math.cos(n * .5) * .6), 2.6, 4.6, .5, awake ? CREAM : mix(SKIN, CREAM, .35)); g.fillStyle = BRASS; for (const d of [-16.4, 16.4]) disc(g, d, 1, 2.6, BRASS); g.restore();
  // heart: a clock face over a furnace
  const R = 9.4 + beat * .8; halo(g, 0, 0, R * (awake ? 2.9 : 1.7), awake ? '#ff7a2a' : '#ff5a2a', awake ? .7 + beat * .3 : .4); cog(g, 0, 0, R + 1.8, 14, time * (awake ? .6 : 0), BRASS); disc(g, 0, 0, R - .6, t.deep); disc(g, 0, 0, R - 1.3, awake ? mix('#ff5a2a', '#ffd23f', beat) : '#4a2030'); for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; line(g, [[Math.cos(a) * (R - 3.2), Math.sin(a) * (R - 3.2)], [Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)]], CREAM, .5); }
  for (const [l, v] of [[4.2, .5], [6, 3]]) { const a = awake ? time * v - 1.6 : v; line(g, [[0, 0], [Math.cos(a) * l, Math.sin(a) * l]], CREAM, .7); } g.globalAlpha = awake ? .6 + beat * .4 : .25; for (const s of [-1, 1]) { line(g, [[s * 11, 2], [s * 18, 7], [s * 21, 18], [s * 27, 30]], EMBER, .6); line(g, [[s * 10, -5], [s * 17, -8], [s * 25, -4]], EMBER, .6); } g.globalAlpha = 1; g.restore();
}
const items = {
  bell(g, o, S, t, time) { const sw = Math.sin(time * 1.8 + o.x) * .04; g.save(); g.translate(o.x, o.y - 7.5); g.rotate(sw); line(g, [[0, -34], [0, 6]], t.deep, .3); g.translate(0, 7.5); poly(g, [[-1.75, 1.25], [-1.15, -2.3], [1.15, -2.3], [1.75, 1.25]], CREAM); poly(g, [[-1.45, 1], [-.98, -2.05], [.98, -2.05], [1.45, 1]], RED); poly(g, [[-1.45, 1], [-1.27, 0], [1.27, 0], [1.45, 1]], '#8f1238'); g.fillStyle = CREAM; g.textAlign = 'center'; g.font = '800 1.3px Figtree, system-ui, sans-serif'; g.fillText('!', 0, -.42); g.restore(); },
  burr(g, o, S, t, time, got) { g.save(); g.translate(o.x, o.y); g.globalAlpha = got ? .35 : 1; const r = o.r || 1; halo(g, 0, 0, r * 3.4, '#ff5fd2', .8); g.strokeStyle = CREAM; g.lineWidth = .3; g.lineJoin = 'round'; for (const k of [0, 1]) { g.beginPath(); for (let n = 0; n <= 14; n++) { const a = n / 14 * TAU + time * (k ? 2.4 : -1.8), q = r * (n % 2 ? 1.45 : .95 + k * .2); n ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.strokeStyle = k ? CREAM : '#ff5fd2'; g.stroke(); } disc(g, 0, 0, r * .82, CREAM); disc(g, 0, 0, r * .6, '#c41d8f'); g.restore(); },
  flower(g, o, S, t, time) { const sq = o.hit ? Math.max(0, 1 - (time - o.hit) * 3) : 0, h = 1.5 + sq * 1.1; g.save(); g.translate(o.x, o.y); g.lineCap = g.lineJoin = 'round'; if (o.chain) { line(g, [[0, 2], [0, 8]], t.deep, .6); g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 8.2, 2.4, 1.1, 0, 0, TAU); g.fill(); g.fillStyle = t.leaf[2]; g.beginPath(); g.ellipse(0, 8.1, 2.1, .85, 0, 0, TAU); g.fill(); } g.translate(0, 1.6); const z = []; for (let n = 0; n <= 6; n++) z.push([n % 2 ? 1.1 : -1.1, -h * n / 6]); line(g, z, INK, .62); line(g, z, STEEL, .38); box(g, -2.3, -h - .75, 4.6, 1, .5, CREAM); box(g, -2.1, -h - .6, 4.2, .72, .35, t.bloom); g.restore(); const k = (time * 1.4) % 1; g.globalAlpha = 1 - k; for (const d of [0, .7]) line(g, [[o.x - .55, o.y - 1.7 - k * 1.2 - d], [o.x, o.y - 2.2 - k * 1.2 - d], [o.x + .55, o.y - 1.7 - k * 1.2 - d]], CREAM, .18); g.globalAlpha = 1; }
};

// ---- Cinderwick, the forge town
const steps = [[3, 'Furnace', 'It is burning again. Nobody needs a coat now.'], [7, 'Arc lamps', 'Every street is lit, even the ones that go in circles.'], [11, 'Clock tower', 'Ottoline has set the clock going.'], [16, 'Dumpling cart', 'Dumplings again, after eleven years.'], [21, 'Cable cars', 'One every six minutes, or so they say.'], [26, 'Lightning orchard', 'The lightning orchard is in flower.'], [31, 'Brass band', 'The brass band found its tubas.'], [36, 'Old Thrum', 'Old Thrum looks over the wall and waves.']];
function village(g, W, full, H, time, total, pop) {
  const has = n => total >= steps[n][0], u = total / 36, s = Math.min(W, H * 1.5) / 30, sk = g.createLinearGradient(0, 0, 0, H + 60); sk.addColorStop(0, mix('#2c3050', '#3a1470', u)); sk.addColorStop(.55, mix('#565878', '#ff6a5c', Math.min(1, u * 1.2))); sk.addColorStop(1, mix('#8a86a0', '#ffd98a', Math.min(1, u * 1.4))); g.fillStyle = sk; g.fillRect(0, 0, W, full);
  const c = a => mix('#55587a', a, Math.min(1, .3 + u * .8)); g.save(); g.translate(W / 2, H - s * 5.2); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
  g.globalAlpha = .14 + u * .12; cog(g, 7, -13, 8.4, 14, time * (has(2) ? .08 : 0), CREAM); g.globalAlpha = 1; for (let n = 0; n < 6; n++) { const x = ((n * 9.3 + time * (.15 + n * .04)) % 44) - 22; g.globalAlpha = .3; disc(g, x, -7 - n * 1.9 % 7, 1.4, CREAM); disc(g, x + 1.5, -6.6 - n * 1.9 % 7, 1.8, CREAM); g.globalAlpha = 1; }
  const Y = x => x < -5.4 ? -1.7 : x < 4.4 ? .2 : 1.5;
  if (root.Gifts) root.Gifts.paint(2, 'back', g, Y, time);
  if (has(7)) { g.save(); g.translate(-7.4, -5.2 + Math.sin(time * .7) * .25); g.scale(.21, .21); thrum(g, 0, 26, themes[5], time, true); g.restore(); g.save(); g.translate(-13.2, -3.4); g.rotate(Math.sin(time * 2.4) * .22); line(g, [[0, 4], [0, -2.6]], themes[5].deep, 2.1); line(g, [[0, 4], [0, -2.6]], SKIN, 1.7); for (let n = 0; n < 4; n++) line(g, [[(n - 1.5) * .5, -2.6], [(n - 1.5) * .8, -4.4]], SKIN, .6); g.restore(); }
  const ground = [[-14, -1.7], [-5.4, -1.7], [-5.4, .2], [4.4, .2], [4.4, 1.5], [14, 1.5]];
  g.fillStyle = c('#2b1631'); g.beginPath(); ground.forEach((q, n) => n ? g.lineTo(...q) : g.moveTo(...q)); for (const q of [[13, 4.4], [9.4, 5.6], [7.4, 9], [3.8, 8], [1.4, 13], [-1.8, 9.4], [-5, 10], [-7.6, 6], [-12, 4.4]]) g.lineTo(...q); g.fill();
  for (const [x0, x1] of [[-14, -5.4], [-5.4, 4.4], [4.4, 14]]) { const y = Y(x0 + .1); line(g, [[x0 + .4, y + .9], [x1 - .4, y + .9]], c('#4a2646'), 1.2); line(g, [[x0 + .2, y + .3], [x1 - .2, y + .3]], c('#f0672f'), .7); line(g, [[x0, y], [x1, y]], c('#ffd98a'), .24); for (let x = x0 + 1; x < x1; x += 1.7) disc(g, x, y + .95, .16, c('#ffb52e')); }
  cog(g, -2, 4.6, 2.2, 10, has(0) ? time * .7 : .3, c('#ffb52e'), c('#2b1631')); cog(g, 1.4, 6, 1.5, 8, has(0) ? -time * 1.03 : 0, c('#d8622a'), c('#2b1631'));
  // furnace
  { const x = -11, y = -1.7; box(g, x - 2, y - 4.2, 4, 4.3, .5, c('#4a2646')); box(g, x - 2.3, y - 4.6, 4.6, .8, .3, c('#d8622a')); box(g, x + .2, y - 8.4, 1.4, 4, .2, c('#4a2646')); box(g, x, y - 8.8, 1.8, .6, .2, c('#ffb52e')); g.fillStyle = INK; g.beginPath(); g.arc(x - .2, y - 1.2, 1.3, Math.PI, 0); g.fillRect(x - 1.5, y - 1.2, 2.6, 1.2); g.fill(); if (has(0)) { halo(g, x - .2, y - 1.1, 4.4, '#ff7a2a', .9); for (let n = 0; n < 5; n++) { const k = (time * 1.6 + n / 5) % 1; poly(g, [[x - 1.2 + n * .45, y - .1], [x - .5 + n * .45, y - .1], [x - .9 + n * .45, y - 1 - Math.sin(time * 9 + n * 2) * .4]], n % 2 ? LIGHT : '#ff7a2a'); g.globalAlpha = (1 - k) * .5; disc(g, x + .9 + k * 2.6, y - 9.2 - k * 3.6, .4 + k * .9, CREAM); g.globalAlpha = 1; } } }
  house(g, -7.4, -1.55, .72, has(1), c('#22c7c9'), c('#572068'), 1); house(g, -3.6, .35, .86, has(1), c('#ff9b6b'), c('#c92f52')); house(g, 12, 1.65, .74, has(1), c('#ffc12e'), c('#1f6a68'), 1);
  // clock tower
  { const x = .6, y = .3; box(g, x - 1.45, y - 8, 2.9, 8.1, .2, CREAM); box(g, x - 1.25, y - 7.9, 2.5, 7.9, .15, c('#c92f52')); poly(g, [[x - 2, y - 7.8], [x + 2, y - 7.8], [x, y - 11.2]], CREAM); poly(g, [[x - 1.65, y - 8], [x + 1.65, y - 8], [x, y - 10.7]], c('#176a72')); if (has(2)) halo(g, x, y - 6.1, 3, LIGHT, .8); disc(g, x, y - 6.1, 1.35, INK); disc(g, x, y - 6.1, 1.12, has(2) ? CREAM : '#8a86a0'); for (const [l, v] of [[.6, .2], [.9, 2.4]]) { const a = has(2) ? time * v - 1.57 : -2.2 + v; line(g, [[x, y - 6.1], [x + Math.cos(a) * l, y - 6.1 + Math.sin(a) * l]], INK, .17); } for (const q of [-3.6, -1.7]) box(g, x - .4, y + q, .8, 1.1, .3, has(1) ? LIGHT : '#33365a'); }
  if (has(1)) for (const x of [-13.3, -9.2, -5.9, -1.6, 3.8, 9.9, 13.5]) { const y = Y(x); line(g, [[x, y], [x, y - 2.2], [x + .5, y - 2.5]], INK, .13); halo(g, x + .5, y - 2.2, 1.8, LIVE, .8); disc(g, x + .5, y - 2.2, .25, CREAM); }
  if (root.Gifts) root.Gifts.paint(2, 'mid', g, Y, time);
  if (has(3)) { const x = 6.9, y = 1.6; box(g, x - 1.4, y - 1.7, 2.8, 1.4, .2, RED); cog(g, x - .8, y - .2, .5, 8, 0, BRASS, INK); cog(g, x + .8, y - .2, .5, 8, 0, BRASS, INK); for (let n = 0; n < 5; n++) { g.fillStyle = n % 2 ? CREAM : ORANGE; g.beginPath(); g.arc(x - 1.32 + n * .66, y - 2.6, .33, 0, Math.PI); g.fill(); g.fillRect(x - 1.65 + n * .66, y - 3.1, .66, .55); } for (let n = 0; n < 4; n++) { const k = (time * .4 + n / 4) % 1; g.globalAlpha = (1 - k) * .7; disc(g, x + Math.sin(k * 6 + n) * .4, y - 3.3 - k * 2.4, .2 + k * .4, CREAM); } g.globalAlpha = 1; for (const q of [-.7, 0, .7]) disc(g, x + q, y - 1.85, .3, CREAM); }
  if (has(4)) { g.strokeStyle = INK; g.lineWidth = .1; g.beginPath(); g.moveTo(-15, -11); g.quadraticCurveTo(0, -8, 15, -12); g.stroke(); for (let n = 0; n < 2; n++) { const k = ((time * .045 + n * .5) % 1), x = -15 + k * 30, y = -11 * (1 - k) ** 2 - 16 * k * (1 - k) - 12 * k * k; line(g, [[x, y], [x, y + .8]], INK, .12); box(g, x - 1.05, y + .75, 2.1, 1.5, .4, CREAM); box(g, x - .9, y + .9, 1.8, 1.2, .3, n ? '#22c7c9' : RED); for (const q of [-.4, .4]) box(g, x + q - .25, y + 1.05, .5, .5, .1, LIGHT); } }
  if (has(5)) for (const [n, x] of [[0, 5.2], [1, 8.7], [2, 10.4]]) { const y = Y(x); line(g, [[x, y], [x, y - 2.6]], COPPER, .24); line(g, [[x, y - 1.5], [x - .7, y - 2.4]], COPPER, .16); line(g, [[x, y - 1.9], [x + .7, y - 2.8]], COPPER, .16); for (const [a, b] of [[0, -2.9], [-.8, -2.6], [.8, -3]]) { halo(g, x + a, y + b, 1.1, LIVE, .9); cog(g, x + a, y + b, .46, 5, time + n, '#ff5fd2'); disc(g, x + a, y + b, .16, CREAM); } }
  const crowd = total === 0 ? 1 : Math.min(8, 2 + Math.floor(total / 5)); for (let n = 0; n < crowd; n++) { const x = [-2, 2.7, -8.8, 5.8, -12.9, 8.1, -5.9, 11][n]; g.save(); g.translate(x, Y(x) + .1); g.scale(.74, .74); folk(g, 0, 0, n + 1, time * (total ? .8 : .2), total > 0); g.restore(); }
  if (has(6)) for (let n = 0; n < 3; n++) { const x = -1 + n * 1.5 + 1.8, y = .3; g.save(); g.translate(x, y); g.scale(.74, .74); folk(g, 0, 0, n, time * 1.2, 0); const k = Math.abs(Math.sin(time * 5 + n)); g.fillStyle = BRASS; g.beginPath(); g.moveTo(.2, -.75); g.lineTo(1.3 + k * .2, -1.7 - k * .2); g.lineTo(1.7 + k * .2, -.9); g.fill(); g.restore(); const q = (time * .5 + n / 3) % 1; g.globalAlpha = 1 - q; disc(g, x + 1 + q * 1.4, y - 1.8 - q * 3, .2, INK); line(g, [[x + 1.18 + q * 1.4, y - 1.8 - q * 3], [x + 1.18 + q * 1.4, y - 2.6 - q * 3]], INK, .1); g.globalAlpha = 1; }
  if (root.Gifts) root.Gifts.paint(2, 'near', g, Y, time);
  if (pop > 0) { const k = 1 - pop; for (let n = 0; n < 26; n++) { const a = n / 26 * TAU, q = 3 + k * 13; g.globalAlpha = pop; disc(g, Math.cos(a) * q, -4 + Math.sin(a) * q * .8, .3, n % 2 ? LIGHT : LIVE); } g.globalAlpha = 1; } g.restore();
}

Art.region({ themes, steps, village, plants, tower, sky, air, draw, items, piece,
  // Staged views come from w.shot. This only adds room around a barrel or under a ceiling elsewhere.
  view(S, C) { const c = S.carry; if (!c || c.t === 'rod' || C.shots.some(q => S.x > q.x && S.x < q.x + q.w)) return 0; return c.t === 'cannon' ? 5 : 2.5; },
  on(e, S, C, fx) { const o = C.items[e[1]]; switch (e[0]) {
    case 'load': fx.puff(o.x, o.y, 8, CREAM, 3, 1); fx.buzz(10); break;
    case 'boom': o.shot = fx.time; fx.puff(o.x + 2, o.y - 2, 26, '#ffffff', 9, 3, .6); fx.puff(o.x + 2, o.y - 2, 14, ORANGE, 11, 2); fx.shake(o.big ? .6 : .3); fx.buzz(30); if (e[2] && !o.auto) fx.note(o.big ? 'BOOM!' : 'Bullseye', LIGHT); break;
    case 'fizz': o.shot = fx.time; fx.puff(o.x, o.y, 10, '#9a90b8', 4, 2, .5); fx.note('Too soon! Glide!', '#ff9d9d'); fx.buzz(12); break;
    case 'swap': fx.buzz(6); break;
    case 'stick': fx.puff(S.x, S.y - 2.4, 14, LIVE, 5, -2); fx.buzz(12); break;
    case 'drop': fx.puff(S.x, S.y - 2.4, 8, LIVE, 4, -1); break;
    case 'bolt': o.from = [S.x, S.y]; break;
    case 'strike': o.hit = fx.time; fx.puff(o.x, o.y, 20, LIVE, 9, 1); fx.puff(o.x, o.y, 8, '#ffffff', 6, 1); fx.shake(o.heart ? .7 : .14); fx.buzz(o.heart ? 60 : 16); if (o.heart) fx.note('Thrum!', LIGHT); break; } },
  teach: [{ t: 'rod', reach: 8, text: 'Tap to strike the rod' }]
});
})(globalThis);
