// Giant chases: near the end of one Rush run a region, something enormous comes down the road behind you. Rules first, then the pictures.
// Only Rush runs have them, so ordinary courses, recorded runs and ride codes never change. No clock and no randomness: the same presses always give the same ride.
(function (root) {
const { DT, hurt, addFlow, clamp } = root.Core;
// early: how far before the stretch it is first seen a long way off. It is heard 3 later. Set so both come about three seconds before the roar: a faster road needs more.
// from, to: the stretch. v: how fast the giant comes, before the course's own pace. far: the most it can fall behind. back: how far it drops after catching you.
const CHASES = {
  fall: { giant: 'mossback', region: 0, from: 326, to: 592, early: 41, v: 12.8, far: 19, back: 15, call: 'Mossback is awake! Outrun her!', won: 'You outran Mossback! +1 light and 40 sparks', hit: 'She caught you. Smooth landings outrun her', lost: 'Off she goes! No bumps next time wins a light' }
};
// A thrown thorn leaves the giant THROW + LAND units before you reach it, and is on the road for the last LAND of them.
// PACE, PULL, EASE: it hurries when it is far off and tires when it is close, so one good stretch never settles the chase and one slip never ends it.
const LAND = 15, THROW = 20, TOUCH = 1.2, NEAR = 6, SPARKS = 40, PACE = 9, PULL = .12, EASE = .04, STUMBLE = 4;
const on = S => S.big === 1, busy = S => S.big > 0 && S.big < 4, gap = S => S.x - S.gx, near = S => on(S) ? clamp(1 - (gap(S) - TOUCH) / 14, 0, 1) : 0;
function tick(S, C) {
  const Q = C.giant; if (Q.before) Q.before(S, C);
  if (S.mode === 'back') { S.flung = 0; if (on(S)) S.gx = S.bx - Q.back; return; } if (S.mode !== 'run') return;
  if (!S.big) { if (S.x < Q.from) return; S.big = 1; S.gx = S.x - Q.far; if (Q.sweet) { S.gsweet = S.sweet; S.trip = 0; } S.bumps = 0; S.close = 0; S.ev.push(['giant']); }
  // One thing behind you at a time: the Hush stands aside until the giant has gone, then carries on where the course has it.
  if (busy(S)) S.hx = S.x - 60;
  if (S.big > 1 && S.big < 4 && S.x > Q.to + 58) { S.ev.push(['giantgone', S.big === 2]); S.big += 2; }
  if (!on(S)) return;
  // sweet: on a course that sets it, every perfect moment makes the giant stumble and lose this much ground, spread over a moment so it never jumps.
  if (Q.sweet) { S.trip += (S.sweet - S.gsweet) * Q.sweet; S.gsweet = S.sweet; const d = Math.min(S.trip, STUMBLE * DT); S.trip -= d; S.gx -= d; }
  // wait: a giant that is still out of sight stands still until you are past here, so nothing unseen ever catches you.
  const was = gap(S); S.gx = Math.max(S.gx + (S.x < (Q.wait || 0) ? 0 : Q.v + (C.rush || 0) + (was - PACE) * (was > PACE ? PULL : EASE)) * DT, S.x - Q.far);
  if (gap(S) < TOUCH) {
    // Never in the air: a knock over a drop would cost two things at once.
    if (S.on >= 0 && S.inv <= 0) { const n = S.hits; hurt(S, 'giant'); if (S.hits > n) { S.bumps++; S.ev.push(['giantbump']); } S.gx = S.x - Q.back; } else S.gx = S.x - TOUCH;
  } else if (!S.close && gap(S) <= NEAR) { S.close = 1; S.ev.push(['giantnear']); } else if (gap(S) > NEAR + 3) S.close = 0; // said once each time it closes in, not on every step it hovers there
  for (const i of Q.thrown) { const o = C.items[i]; if (o.x > (S.flung || 0) && o.x - S.x < LAND + THROW && o.x > S.x) { S.flung = o.x; S.ev.push(['giantthrow', i]); } }
  if (S.x > Q.to) { S.big = S.bumps ? 3 : 2; S.gapEnd = gap(S); const full = S.lights >= S.G.cap; if (!S.bumps) { if (!full) S.lights++; S.motes += SPARKS; addFlow(S, 3); } S.ev.push([S.bumps ? 'giantaway' : 'giantpast', full]); }
}
// Takes a finished Rush run and adds its giant. Thorns already on that stretch stay where they are; they are only seen arriving.
function ready(C) {
  const q = CHASES[C.id]; if (!q) return C; const thrown = [];
  C.items = C.items.map((o, i) => { if (o.t !== 'bramble' || o.x < q.from + LAND + THROW || o.x > q.to) return o; thrown.push(i); return Object.assign({}, o, { thrown: true, k: 0 }); }); root.Courses.index(C);
  C.giant = Object.assign({}, q, { thrown, before: C.tick }); C.tick = tick; return C;
}
// Other regions add theirs from their own file: GiantChase.add('course id', { giant, region, from, to, v, far, back, sweet, call, won, lost }), and in the page GiantChase.look('giant', { draw, exit, y, far, win }).
const add = (id, q) => { CHASES[id] = q; }, look = (name, q) => { DRAW[name] = q.draw; if (q.exit) EXIT[name] = q.exit; if (q.y) NOSE[name] = q.y; if (q.far) FAR[name] = q.far; if (q.win) WIN[name] = q.win; }, DRAW = {}, EXIT = {}, FAR = {}, WIN = {}, NOSE = { mossback: 5.2 };
root.GiantChase = { CHASES, add, look, LAND, THROW, ready, tick, on, busy, near, gap };
if (!root.document) return;

// ---- pictures
const A = root.Art, { leaf, disc, halo, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
// A glow is round, so a big one is painted straight when the giant or the camera is tilted: it looks the same and costs a third less.
const shine = (g, x, y, r, col, a) => { const m = g.getTransform(), k = Math.hypot(m.a, m.b); g.setTransform(k, 0, 0, k, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f); halo(g, 0, 0, r, col, a); g.setTransform(m); };
// The edges of the screen in the units being drawn in: left, right, top, bottom. What lies wholly outside is not painted.
const sight = g => { const m = g.getTransform().invertSelf(), w = g.canvas.width, h = g.canvas.height, X = [0, m.a * w, m.c * h, m.a * w + m.c * h], Y = [0, m.b * w, m.d * h, m.b * w + m.d * h]; return [Math.min(...X) + m.e, Math.max(...X) + m.e, Math.min(...Y) + m.f, Math.max(...Y) + m.f]; };
// In the air: 0 as it leaves the giant, 1 as it lands.
const air = (S, o) => clamp((S.x - (o.x - LAND - THROW)) / THROW, 0, 1), hidden = (S, o) => !!o.thrown && !(S.big > 1) && air(S, o) < 1;
// lift(x) raises a giant over a gap that is crossed high up. A giant may also bring its own path(x) where the road is too far below you to be its ground.
const level = (C, x) => { if (C.giant.path) return C.giant.path(x); let y = 0; for (const d of [-15, -10, -5, 0, 5]) y += root.Core.mainY(C, Math.max(0, x + d)); return y / 5 - (C.giant.lift ? C.giant.lift(x) : 0); };
// How far the camera eases out, and how far to the right it puts you, so the giant fits behind.
const part = (S, C) => !C.giant || !S.big ? 0 : S.big === 1 ? ease(clamp((S.x - C.giant.from) / 14, 0, 1)) : 1 - ease(clamp((S.x - C.giant.to - 46) / 16, 0, 1));
// The Hush drops back as the giant comes and rolls in again after she has gone, instead of blinking out and in. Pictures only.
const aside = (S, C) => busy(S) && S.x > C.giant.from + 10, wall = (S, C) => !C.giant || !S.big ? S.hx : busy(S) ? S.x - 9 - (S.x - C.giant.from) * 2 : S.hx - 18 * (1 - ease(clamp((S.x - C.giant.to - 58) / 14, 0, 1)));
const view = (S, C) => 14 * part(S, C), lead = (S, C) => .1 * part(S, C);
// Where her nose is. After the last jump she dives, sweeps through under you and climbs away ahead.
function where(S, C) {
  const Q = C.giant; if (S.big === 1) { const come = ease(clamp((S.x - Q.from) / 16, 0, 1)); return [S.gx - (1 - come) * 16, level(C, S.gx) - NOSE[Q.giant], 0]; }
  const u = (S.x - Q.to) / 62; return u > 1 ? null : EXIT[Q.giant](u, Q.to - S.gapEnd, level(C, Q.to) - NOSE[Q.giant], S, C);
}
EXIT.mossback = (u, x0, y0, S, C) => { const Q = C.giant, x = mix(x0, Q.to + 122, u); return [x, y0 + Math.sin(clamp(u * 1.9, 0, 1) * Math.PI) * 17 - Math.max(0, u - .42) * 46, u < .5 ? .3 - u * .9 : -.32]; };
// ---- seen first a long way off, about three seconds before the roar, so you know who is coming. Drawn in hundredths of the screen's width, in the colours of the distance.
const haze = C => { const t = A.th(C.theme); return A.mix(t.far[2], t.far[1], .3); };
function herald(g, S, C, time) {
  const Q = C.giant, f = FAR[Q.giant], v = (S.x - Q.from + Q.early) / (Q.early + (Q.linger || 4)); if (!f || S.big > 1 || v <= 0 || v >= 1) return;
  const [L, R, T, B] = sight(g), k = (R - L) / 100; g.save(); g.translate(L, T); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g, v, time, haze(C), (B - T) / k, C); g.restore(); g.globalAlpha = 1;
}
// Mist thrown up where something far away leaves the cloud or goes back into it.
const mist = (g, x, y, u, col, r = 1) => { if (u <= 0 || u >= 1) return; g.globalAlpha = (1 - u) * .8; for (let i = 0; i < 7; i++) disc(g, x + (i - 3) * 2.1 * r * (.5 + u), y - Math.sin(u * 2.4) * (6 - Math.abs(i - 3) * 1.5) * r, (1.9 - Math.abs(i - 3) * .3) * r * (.6 + u * .6), col); g.globalAlpha = 1; };
// Mossback leaps clean out of the cloud, garden and all, and dives in again behind you.
FAR.mossback = (g, v, time, col, H, C) => {
  const fog = A.mix(A.th(C.theme).mist, CREAM, .35), u = clamp((v - .06) / .8, 0, 1), sea = H * .8, X = u => 84 - 66 * u, Y = u => sea + 7 - Math.sin(u * Math.PI) * H * .6, x = X(u), y = Y(u), a = Math.atan2(Y(u + .01) - Y(u - .01), X(u - .01) - X(u + .01)), f = Math.sin(v * 24);
  if (u > 0 && u < 1) { g.save(); g.beginPath(); g.rect(-20, -5, 140, sea + 5); g.clip(); g.translate(x, y); g.scale(-1, 1); g.rotate(a); g.fillStyle = col;
    g.beginPath(); g.moveTo(9, .6); g.bezierCurveTo(8, -3.4, 2, -4, -3, -3.4); g.bezierCurveTo(-8, -2.6, -11, -1, -19, -1.6 + f); g.bezierCurveTo(-12, 1, -8, 3.4, 0, 3.6); g.bezierCurveTo(5, 3.7, 8.6, 3, 9, .6); g.fill();
    g.beginPath(); g.moveTo(3, 1.5); g.quadraticCurveTo(-2, 5 + f * 2, -8, 8 + f * 3.4); g.quadraticCurveTo(-6, 3, -3, 1); g.fill(); g.beginPath(); g.moveTo(1, -2); g.quadraticCurveTo(-3, -6 - f * 1.5, -9, -7 - f * 2.6); g.quadraticCurveTo(-7, -4, -5, -2); g.fill();
    for (const [px, h, r] of [[2, 2, 1.1], [-.6, 3.2, 1.5], [-3.4, 2.4, 1.2], [-6, 2.9, 1.4]]) { g.fillRect(px - .22, -3 - h, .44, h + .6); disc(g, px, -3.2 - h, r); }
    disc(g, 5.6, -.7, .62, CREAM); g.strokeStyle = CREAM; g.globalAlpha = .55; g.lineWidth = .3; g.beginPath(); g.moveTo(8.4, -1); g.bezierCurveTo(7, -3.2, 2, -3.8, -3, -3.2); g.stroke(); g.globalAlpha = 1; g.restore(); }
  mist(g, X(.09), sea, (u - .02) / .4, fog); mist(g, X(.9), sea, (v - .72) / .28, fog, 1.15);
};
// Breath on the back of your neck: what each of them does when it has nearly got you starts from this, 0 until it is close and 1 when it could touch you.
const few = (a, b) => root.Feel && root.Feel.calm ? a >> 1 : root.Feel && root.Feel.lite ? a : b, reach = close => ease(clamp((close - .58) / .34, 0, 1));
const puff = (g, x, y, r, time, col = CREAM, far = 13) => { if (r <= 0) return; for (let i = 0; i < 6; i++) { const u = (i / 6 + time * 1.15) % 1; g.globalAlpha = r * .5 * Math.sin(u * Math.PI); disc(g, x + u * far, y + Math.sin(i * 2.4) * 1.6 * (.4 + u) - u * 1.4, .5 + u * 1.5, col); } g.globalAlpha = 1; };
// Got away without a bump: her whole garden goes up in flowers as she passes under you.
WIN.mossback = (g, S, C, u, x, y, time) => { const n = few(14, 34); for (let i = 0; i < n; i++) { const v = (u - .1 - (i * .618 % 1) * .34) / .34; if (v <= 0 || v >= 1) continue; const s = (i * .37 % 1) - .5, bx = x - 23 + s * 22 + s * v * 16, by = y - 8 - Math.sin(v * 2.2) * (12 + i % 5 * 2.2) + v * v * 9; g.globalAlpha = Math.min(1, (1 - v) * 2.5); for (let k = 0; k < 5; k++) leaf(g, bx, by, 1.25, .5, k * TAU / 5 + time * 2 + i, ['#ff6fa5', '#ff9d3c', '#ffd84f', '#ffffff'][i % 4]); disc(g, bx, by, .34, CREAM); } g.globalAlpha = 1; };
const BLUE = '#2f6f8f', DEEP = '#1f4d6b', PALE = '#bfe8e0', RIM = '#8fd3d8', GREEN = '#5aa84a';
Object.assign(DRAW, {
  // Mossback at a gallop: a sky-ray the size of a village, the garden on her back streaming in the wind. x, y is the end of her nose.
  mossback(g, x, y, tilt, time, front, close) {
    const f = Math.sin(time * 7.5), s = Math.sin(time * 3.7); g.save(); g.translate(x, y + s * .35); g.rotate(tilt + s * .015); const L = sight(g)[0]; g.lineJoin = g.lineCap = 'round';
    // One great wing: root on her side, tip far out, beating.
    const wing = (rx, ry, lift, c, rim, size) => { const tx = rx - 15 * size, ty = ry + lift; for (const [k, col] of [[.42, INK], [0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(rx + 5 * size + k, ry - k); g.bezierCurveTo(rx + 3 * size + k, ry + lift * .55 - k, tx + 6 * size, ty - 1.5 - k, tx - k, ty + k * Math.sign(lift)); g.bezierCurveTo(tx + 1.5 * size - k, ty - lift * .25, rx - 10 * size - k, ry + lift * .35 + k, rx - 9 * size - k, ry + k); g.closePath(); g.fill(); } g.strokeStyle = rim; g.lineWidth = .3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(rx + 2 - i * 2.6 * size, ry + lift * .12); g.quadraticCurveTo(rx - 1 - i * 3 * size, ry + lift * .5, tx + (4.5 - i * .9) * size, ty - lift * (.12 + i * .03)); g.stroke(); } };
    if (front) { wing(-14, 3.2, 8.5 + f * 7.5, '#3a84a5', RIM, 1); g.restore(); return; }
    wing(-15, -2.5, -10 - f * 7, DEEP, '#3a7891', 1.05);
    // Tail, whipping.
    const tail = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-37, .5); g.bezierCurveTo(-46, 1, -51, -4 + s * 4, -60, -1 - s * 5); g.stroke(); }; if (L < -34) { tail(3.4, INK); tail(2.6, BLUE); }
    // Body and head in one long line.
    const body = k => { g.beginPath(); g.moveTo(.4 + k, 1.6); g.bezierCurveTo(1 + k, -3.6 - k, -4.5, -7.2 - k, -11, -7.6 - k); g.bezierCurveTo(-24, -9 - k, -36, -5.4 - k, -41 - k, 0); g.bezierCurveTo(-34, 6.4 + k, -22, 8.6 + k, -12, 8 + k); g.bezierCurveTo(-4.5, 7.6 + k, .2 + k, 5.4 + k, .4 + k, 1.6); g.closePath(); };
    // The garden is behind the top of her back, so it seems to grow out of it.
    const sway = Math.sin(time * 9) * .5 - 1; for (const [px, h, c, k] of [[-12.5, 3, '#ff9d3c', 1], [-15.5, 6.4, '#6fc25a', 0], [-19, 4, '#ff6fa5', 1], [-22.5, 8, '#4fa94f', 0], [-26, 4.4, '#ffd84f', 1], [-29.5, 6, '#7fd06a', 0], [-33.5, 3.2, '#ff8ac0', 1]]) { if (px + 12 < L) continue; const by = -6.6 - Math.sin((px + 40) / 34 * Math.PI) * 1.7, tx = px + sway * h * .32, ty = by - h; g.strokeStyle = INK; g.lineWidth = k ? .5 : 1; g.beginPath(); g.moveTo(px, by + 1); g.quadraticCurveTo(px, by - h * .5, tx, ty); g.stroke(); if (k) { for (let i = 0; i < 6; i++) leaf(g, tx, ty, 1.7, .55, i * TAU / 6 + time * .8, c, '#ffffff66'); disc(g, tx, ty, .5, CREAM); } else { for (const [a, b, r] of [[-1.7, .5, 2.1], [1.5, .6, 1.9], [0, -.8, 2.4]]) disc(g, tx + a, ty + b, r + .32, INK); for (const [a, b, r] of [[-1.7, .5, 2.1], [1.5, .6, 1.9], [0, -.8, 2.4]]) disc(g, tx + a, ty + b, r, c); disc(g, tx + .5, ty - 1.4, .9, '#ffffff44'); } }
    g.fillStyle = INK; body(.45); g.fill(); g.fillStyle = BLUE; body(0); g.fill(); g.save(); body(0); g.clip();
    g.fillStyle = GREEN; g.beginPath(); g.ellipse(-24, -8.4, 17.5, 3.5, -.02, 0, TAU); g.fill(); g.fillStyle = '#7fd06a'; g.beginPath(); g.ellipse(-24, -9.1, 17, 3, -.02, 0, TAU); g.fill();
    g.fillStyle = PALE; g.beginPath(); g.ellipse(-14, 9.4, 24, 6.4, -.05, 0, TAU); g.fill(); g.strokeStyle = '#8cc6c6'; g.lineWidth = .3; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(-13 + i, 9.6, 21 - i * 2.7, 5.6 - i * .6, -.05, Math.PI * 1.03, Math.PI * 1.95); g.stroke(); }
    g.globalAlpha = .5; for (const [a, b, r] of [[-19, -1.6, 1.1], [-23, .6, .8], [-27, -2, 1.3], [-31, .2, .7], [-15.5, .4, .6]]) disc(g, a, b, r, '#4a93ad'); g.globalAlpha = 1; g.restore();
    // Mouth, wide open: she is out of breath, not cross.
    puff(g, .5, 2.6, reach(close), time); const m = 1.5 + close * 1 + reach(close) * Math.max(0, Math.sin(time * 7)) * .8 + Math.sin(time * 11) * .25; g.fillStyle = INK; g.beginPath(); g.moveTo(.3, 2.1); g.quadraticCurveTo(-3.6, 1.7, -6.6, 3); g.quadraticCurveTo(-4.6, 3.4 + m * 1.7, -.6, 3 + m); g.closePath(); g.fill(); g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(-2.8, 3.1 + m * .75, 1.9, .62, .1, 0, TAU); g.fill();
    // Eye as big as a door, looking at the road and then at you.
    const ex = -6.4, ey = -1.9, blink = Math.sin(time * 1.9) > .985 ? .12 : 1; g.save(); g.translate(ex, ey); g.scale(1, blink); disc(g, 0, 0, 2.35, INK); disc(g, 0, 0, 2.05, CREAM); disc(g, .72, .3, 1.08 - close * .3, INK); disc(g, 1.06, -.06, .34, '#ffffff'); g.restore(); g.strokeStyle = INK; g.lineWidth = .55; g.beginPath(); g.moveTo(ex - 2.3, ey - 2.4); g.quadraticCurveTo(ex + .2, ey - 3.9, ex + 2.3, ey - 3.2); g.stroke(); g.fillStyle = '#ff9db555'; g.beginPath(); g.ellipse(-8.6, 1.4, 1.4, .8, 0, 0, TAU); g.fill();
    g.restore();
  }
});
// The road coming apart around her: dust, leaves and splinters, worked out from the time so nothing has to be kept.
function wreck(g, C, x, y, time, close) {
  const t = A.th(C.theme), n = root.Feel && root.Feel.lite ? 9 : 20;
  for (let i = 0; i < n; i++) { const u = (i * .618 + time * (1 + i % 3 * .25)) % 1, a = -2.7 + (i * .37 % 1) * 2.2, d = 3 + u * (11 + i % 4 * 2), px = x - 2 + Math.cos(a) * d - u * 6, py = y + 6.5 + Math.sin(a) * d + u * u * 9; g.globalAlpha = (1 - u) * .95; if (i % 3 === 0) { g.globalAlpha *= .35; disc(g, px - 3, y + 7.5 - u * 4, 1.6 * (.5 + u), CREAM); } else leaf(g, px, py, 2.3, .62, time * 6 + i * 2, t.leaf[i % 3], '#ffffff55'); }
  g.globalAlpha = .16 + close * .4; g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = .26; for (let i = 0; i < 7; i++) { const u = (i * .31 + time * 2.4) % 1, py = y - 9 + i * 2.7; g.beginPath(); g.moveTo(x + 11 - u * 30, py); g.lineTo(x + 5 - u * 30, py); g.stroke(); } g.globalAlpha = 1;
}
function draw(g, S, C, time, front) {
  if (root.Feel && root.Feel.calm) time *= .45; // Calm mode: a lazy gallop, so limbs and splinters never flicker
  if (!C.giant) return; if (!front) herald(g, S, C, time); if (!S.big) return; const w = where(S, C); if (!w) return; const [x, y, tilt] = w, c = near(S);
  if (!front) { g.globalAlpha = 1; shine(g, x - 14, y, 27, '#8fd3d8', .3); } DRAW[C.giant.giant](g, x, y, tilt, time, front, c, C); if (!front && S.big % 2 === 0 && WIN[C.giant.giant]) WIN[C.giant.giant](g, S, C, (S.x - C.giant.to) / 62, x, y, time); if (front && S.big === 1) { wreck(g, C, x, y, time, c); flying(g, S, C, time); }
}
// Thorns in the air, and a ring on the road where each will come down. One that crosses you goes over your head, never through you.
function flying(g, S, C, time) {
  for (const i of C.giant.thrown) { const o = C.items[i], d = o.x - S.x; if (d > LAND + THROW || d < 0) continue; const u = air(S, o); if (u >= 1) continue;
    const x0 = S.gx - 9, y0 = level(C, S.gx) - 15, at = u => { const x = mix(x0, o.x, u), y = mix(y0, o.y - .7, u) - Math.sin(u * Math.PI) * 7, top = S.y - 6; return [x, y > top ? mix(y, top, ease(clamp(1 - (Math.abs(x - S.x) - 3) / 7, 0, 1))) : y]; }, [x, y] = at(u), w = o.w / 2 + .5, still = root.Feel && root.Feel.calm, on = still || Math.sin(time * 20) > -.3;
    g.strokeStyle = on ? '#e8304a' : CREAM; g.lineWidth = .32; g.globalAlpha = .5 + u * .5; g.beginPath(); g.ellipse(o.x, o.y - .1, w * (2.1 - u), .75 * (2 - u), 0, 0, TAU); if (still) { g.lineWidth = .7; g.strokeStyle = CREAM; g.stroke(); g.lineWidth = .4; g.strokeStyle = '#e8304a'; } g.stroke(); g.globalAlpha = 1;
    for (let k = 1; k < 5; k++) { const q = Math.max(0, u - k * .035); g.globalAlpha = .4 - k * .08; disc(g, ...at(q), 1.1 - k * .15, '#ff8fa6'); } g.globalAlpha = 1;
    g.save(); g.translate(x, y); g.rotate(time * 9); const r = .85 + w * .22; for (const [k, c] of [[1.75, CREAM], [1.45, '#e8304a']]) { g.fillStyle = c; g.beginPath(); for (let j = 0; j < 18; j++) { const a = j * TAU / 18, q = r * (j % 2 ? 1 : k); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); } disc(g, .1, .1, r * .62, '#8f1238'); g.restore(); }
}
Object.assign(root.GiantChase, { few, reach, puff, FAR, WIN, shine, sight, draw, view, aside, wall, lead, hidden, where, level, DRAW, EXIT });
})(globalThis);
