// Rush runs: rockets to dodge, a thief to chase, power-ups to grab. Rules first, then the pictures.
// All of it lives on the rush version of a course (quick.js), so an ordinary course never changes. No clock and no randomness: the same presses always give the same ride.
(function (root) {
const { THINGS, DT, addFlow, hurt, clamp } = root.Core;
const POWER = [null,
  { id: 'bubble', name: 'Bubble', say: 'The next knock costs you nothing', secs: 20, col: '#7fe9ff', give: {} },
  { id: 'comet', name: 'Comet', say: 'Smash through anything', secs: 4.5, col: '#ff8a3c', give: G => ({ base: G.base + 3.4, min: G.base, max: 18, thorn: false }) },
  { id: 'lode', name: 'Lodestar', say: 'Lights and sparks come to you', secs: 9, col: '#ffe14a', give: G => ({ pull: (G.pull || 0) + 5 }) },
  { id: 'wings', name: 'Wings', say: 'Tap again in the air', secs: 10, col: '#b8a1ff', give: { hop: true, dash: false } }];
// Rockets come in as you run, so where they meet you never changes. from: which side. SPEED: how fast it closes, against your own pace.
const SPEED = { low: 1.5, high: 1.5, back: .75 }, THIEF = { gap: 17, len: 135, near: 5, v: 11.2 }, FAIR = 1.3;
THINGS.rocket = {
  touch(S, C, o, i, dx) {
    if (S.ride) { if (dx > 1) S.got[i] = 1; return; } const feet = o.y0 - S.y, low = o.way !== 'high', reach = .62;
    if (Math.abs(dx) < reach && (low ? feet < 1.15 : feet > .55 && feet < 5.2)) { S.got[i] = 1; S.ev.push(['rockethit', i]); if (S.G.thorn && low) { addFlow(S, 1); return; } hurt(S, 'rocket'); }
    else if (dx > reach) { S.got[i] = 1; S.ev.push(['passed', i]); if (low ? feet < 3.1 : feet > -.5 && feet < 5.4) addFlow(S, 1, 'skim'); }
  }
};
THINGS.power = { touch(S, C, o, i, dx, dy) { if (Math.abs(dx) < 1.7 && Math.abs(dy) < 2.3) { S.got[i] = 1; grant(S, o.k); S.ev.push(['power', i]); } } };
THINGS.thief = { touch(S, C, o, i, dx) { if (dx > 0) { S.got[i] = 1; S.thief = i + 1; S.gap = THIEF.gap; S.tflow = S.flow; S.tsweet = S.sweet; S.ev.push(['thief', i]); } } };
function drop(S) { if (S.pow) { S.G = S.G0; S.G0 = null; S.pow = 0; S.powT = 0; } }
function grant(S, k) { drop(S); S.G0 = S.G; const q = POWER[k]; S.G = Object.assign({}, S.G, typeof q.give === 'function' ? q.give(S.G) : q.give); S.pow = k; S.powT = q.secs; if (k === 4) S.hop = S.on < 0 || S.hop; }
// Before a knock counts. True: it cost nothing.
function spared(S, what) {
  if (S.pow === 2) { S.inv = Math.max(S.inv, .12); addFlow(S, 1); S.ev.push(['smashed', what]); return true; }
  if (S.pow === 1) { drop(S); S.inv = 1.3; S.ev.push(['popped', what]); return true; } return false;
}
// Once a step on a rush run.
function tick(S, C) {
  if (S.mode !== 'run') { if (S.mode === 'back') { drop(S); if (S.thief) { S.thief = 0; S.ev.push(['thiefaway']); } S.warned = 0; S.clear = 0; } return; }
  // Setting off from a lamp, after a fall or in practice: a rocket too close to be warned of in good time is passed over. 2 means it was never fired.
  if (!S.clear) { S.clear = 1; if (C.rockets) for (const i of C.rockets) { const o = C.items[i]; if (!S.got[i] && o.x > S.x && o.x - S.x < FAIR * S.G.base) S.got[i] = 2; } }
  if (S.pow) { const was = S.powT, k = S.pow; S.powT -= DT; if (was > 1.5 && S.powT <= 1.5) S.ev.push(['powerout', k]); if (S.powT <= 0) { drop(S); S.ev.push(['powerend', k]); }
    // Someone whose own gear already jumps twice gets a third from the wings.
    if (S.pow === 4 && S.G0.hop) { if (S.on >= 0) S.flap = 0; else if (!S.hop && !S.flap) { S.flap = 1; S.hop = true; } } }
  if (C.rockets) for (const i of C.rockets) { const o = C.items[i]; if (!S.got[i] && o.x > (S.warned || 0) && o.x > S.x && o.x - S.x < 1.35 * Math.max(9, S.vx)) { S.warned = o.x; S.ev.push(['warn', i]); } }
  if (S.thief) {
    const o = C.items[S.thief - 1], was = S.gap; S.gap += ((o.v || THIEF.v) + (C.rush || 0) * .6 - S.vx) * DT - Math.max(0, S.flow - S.tflow) * .3 - (S.sweet - S.tsweet) * .9; S.tflow = S.flow; S.tsweet = S.sweet; S.gap = Math.min(S.gap, 26);
    if (was > THIEF.near && S.gap <= THIEF.near) S.ev.push(['thiefnear']);
    if (S.gap < 1.3) { S.thief = 0; S.nabbed = (S.nabbed || 0) + 1; const full = S.lights >= S.G.cap; if (!full) S.lights++; S.motes += 25; addFlow(S, 2); S.ev.push(['thiefcaught', null, full]); } else if (S.x > o.x + (o.len || THIEF.len)) { S.thief = 0; S.ev.push(['thiefaway']); }
  }
}
// Where a rocket is now: [x, y, which way it points].
const place = (o, x) => o.way === 'back' ? [o.x + (x - o.x) * (1 + SPEED.back), o.y, 1] : [o.x + (o.x - x) * SPEED[o.way], o.y, -1];
// Letters used in ADD in quick.js: r rocket at your feet, u rocket over your head (stay down), e rocket from behind, 1 to 4 power-ups, t the thief.
const CODE = { r: (x, y) => ({ t: 'rocket', way: 'low', x, y: y - .95, y0: y }), u: (x, y) => ({ t: 'rocket', way: 'high', x, y: y - 3.7, y0: y }), e: (x, y) => ({ t: 'rocket', way: 'back', x, y: y - .95, y0: y }), t: (x, y) => ({ t: 'thief', x, y }) };
for (const k of [1, 2, 3, 4]) CODE[k] = (x, y) => ({ t: 'power', k, x, y: y - 2.2 });
function ready(C) { C.rockets = C.items.map((o, i) => o.t === 'rocket' ? i : -1).filter(i => i >= 0).sort((a, b) => C.items[a].x - C.items[b].x); C.tick = tick; return C; }
root.Core.spared = spared; root.Rush = { POWER, THIEF, FAIR, CODE, grant, drop, tick, ready, place };
if (!root.document) return;

// ---- pictures
const INK = '#1e1937', CREAM = '#fff6e0', TAU = Math.PI * 2;
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const calm = () => !!(root.Feel && root.Feel.calm); // Calm mode: signs hold still instead of blinking, and sparks stream slowly
// A firework rocket: striped stick, hot nose, a tail of sparks.
function missile(g, x, y, dir, time, own) {
  g.save(); g.translate(x, y + Math.sin(time * 17 + x) * .06); g.scale(dir, 1); g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const u = (i / 9 + time * (calm() ? .5 : 2.6)) % 1, q = -1.5 - u * 5.2; g.globalAlpha = (1 - u) * .85; disc(g, q, Math.sin(i * 2.1 + time * 9) * .28 * (1 + u * 2), .5 * (1 - u) + .08, i % 3 ? '#ffb13c' : '#fff3b0'); } g.globalAlpha = 1;
  const glow = g.createRadialGradient(-1.2, 0, 0, -1.2, 0, 2.6); glow.addColorStop(0, '#ffcf5acc'); glow.addColorStop(1, '#ffcf5a00'); g.fillStyle = glow; g.fillRect(-4, -2.6, 5.4, 5.2);
  g.lineJoin = 'round'; g.lineWidth = .5; g.strokeStyle = CREAM; const body = () => { g.beginPath(); g.moveTo(-1.35, -.5); g.lineTo(.75, -.5); g.quadraticCurveTo(1.7, -.35, 1.95, 0); g.quadraticCurveTo(1.7, .35, .75, .5); g.lineTo(-1.35, .5); g.closePath(); }; body(); g.stroke();
  poly(g, [[-1.3, -.4], [-2.15, -1.05], [-1.9, 0], [-2.15, 1.05], [-1.3, .4]], INK); body(); g.fillStyle = '#e8304a'; g.fill(); g.save(); body(); g.clip(); g.fillStyle = CREAM; for (const q of [-1, -.1]) poly(g, [[q, -.6], [q + .38, -.6], [q + .1, .6], [q - .28, .6]], CREAM); g.fillStyle = INK; g.fillRect(.8, -.6, 1.4, 1.2); g.restore(); disc(g, 1.25, -.08, .16, '#ffd84f'); g.restore();
}
// The thief: a magpie on the wing with a sack of lights.
function magpie(g, x, y, time, look) {
  const u = time * (look ? 1.9 : 1.15) % 1, go = look ? 1 : clamp(Math.min(u, .6 - u) * 9, 0, 1), still = calm() ? .35 : 1, f = Math.sin(time * (calm() ? 7 : look ? 27 : 19)) * go - .22 * (1 - go), dip = Math.sin(u * TAU); g.save(); g.translate(x, y + (look ? Math.sin(time * 31 * still) * .12 * still : dip * .55 * still)); g.rotate(look ? -.2 + Math.sin(time * 23 * still) * .07 * still : -Math.cos(u * TAU) * .2 * still); g.lineJoin = 'round';
  const glow = g.createRadialGradient(-.4, 2.3, .2, -.4, 2.3, 3.4); glow.addColorStop(0, '#ffd84faa'); glow.addColorStop(1, '#ffd84f00'); g.fillStyle = glow; g.fillRect(-4, -1.2, 7.2, 7);
  const wing = () => { g.beginPath(); g.moveTo(.6, -.5); g.quadraticCurveTo(-.4, -1.6 - f * 1.9, -2.5, -1 - f * 2.7); g.quadraticCurveTo(-1.6, -.1 - f * .7, -.9, .2); g.closePath(); }, body = () => { g.beginPath(); g.moveTo(-3.7, -.5); g.lineTo(-1.2, -.45); g.quadraticCurveTo(.3, -1.15, 1.35, -.95); g.quadraticCurveTo(2.2, -.85, 2.2, -.35); g.lineTo(3.2, -.1); g.lineTo(2.1, .15); g.quadraticCurveTo(1.2, 1.05, -.2, .8); g.lineTo(-3.5, .15); g.closePath(); };
  g.strokeStyle = CREAM; g.lineWidth = .5; body(); g.stroke(); wing(); g.stroke(); body(); g.fillStyle = INK; g.fill(); g.save(); body(); g.clip(); disc(g, .5, .75, .95, CREAM); g.fillStyle = '#ffb13c'; g.fillRect(2.05, -.6, 1.4, 1); g.restore(); wing(); g.fillStyle = '#2f4fb8'; g.fill(); g.strokeStyle = CREAM; g.lineWidth = .18; g.beginPath(); g.moveTo(-1.9, -.9 - f * 2.2); g.lineTo(-.6, -.3 - f * .3); g.stroke();
  g.fillStyle = '#e8304a'; g.fillRect(.95, -.85, .95, .34); disc(g, 1.5, -.42, look ? .27 : .2, CREAM); disc(g, 1.5 - (look ? .14 : -.05), -.42, look ? .09 : .1, INK);
  g.save(); g.translate(-.3, 1); g.rotate(-.2 + f * .1 + (look ? Math.sin(time * 12) * .3 : dip * .22)); g.strokeStyle = CREAM; g.lineWidth = .4; const sack = () => { g.beginPath(); g.moveTo(-.35, 0); g.quadraticCurveTo(-1.6, 1.1, -1.05, 2.1); g.quadraticCurveTo(0, 2.8, 1.05, 2.1); g.quadraticCurveTo(1.6, 1.1, .35, 0); g.closePath(); }; sack(); g.stroke(); g.fillStyle = '#7a3f8f'; g.fill(); for (const [a, b, r] of [[-.45, 1.45, .4], [.4, 1.25, .36], [0, 1.95, .34]]) disc(g, a, b, r, '#ffd84f'); g.restore(); g.restore();
}
// White shapes with a dark edge, so they show on pale colours.
const mark = (g, p) => { g.strokeStyle = INK; g.lineWidth = .24; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.stroke(); g.fillStyle = '#fff'; g.fill(); };
const ICON = [null,
  (g, t) => { g.strokeStyle = '#fff'; g.lineWidth = .16; g.beginPath(); g.arc(0, 0, .62, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, .4, 3.4, 4.5); g.stroke(); },
  g => { mark(g, [[-.75, .5], [-.1, -.25], [-.3, -.4], [.75, -.55], [.5, .45], [.32, .25], [-.45, .75]]); },
  g => { const p = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - TAU / 4, r = i % 2 ? .28 : .8; p.push([Math.cos(a) * r, Math.sin(a) * r]); } mark(g, p); },
  g => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); mark(g, [[.08, .35], [.2, -.4], [.85, -.6], [.72, -.15], [.6, .1], [.42, .3]]); g.restore(); } }];
function orb(g, k, x, y, r, time) {
  const q = POWER[k]; g.save(); g.translate(x, y); g.scale(r, r); const glow = g.createRadialGradient(0, 0, .5, 0, 0, 2.3); glow.addColorStop(0, q.col + 'cc'); glow.addColorStop(1, q.col + '00'); g.fillStyle = glow; g.fillRect(-2.3, -2.3, 4.6, 4.6);
  g.save(); g.rotate(time * 1.4); const p = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, w = i % 2 ? 1.12 : 1.42; p.push([Math.cos(a) * w, Math.sin(a) * w]); } poly(g, p, CREAM); g.restore(); disc(g, 0, 0, 1.1, INK); disc(g, 0, 0, .95, q.col); g.globalAlpha = .35; disc(g, -.25, -.35, .45, '#fff'); g.globalAlpha = 1; g.lineJoin = g.lineCap = 'round'; ICON[k](g, time); g.restore();
}
// Behind the courier: orbs, rockets, thief. x0 and x1 are the edges of the picture.
function draw(g, S, C, x0, x1, time, groundAt, top = -1e9) {
  if (!C.tick) return;
  C.items.forEach((o, i) => { if (S.got[i]) return; if (o.t === 'power' && o.x > x0 - 3 && o.x < x1 + 3) orb(g, o.k, o.x, o.y + Math.sin(time * 3 + o.x) * .25, 1.05, time); });
  for (const i of C.rockets) { const o = C.items[i], d = o.x - S.x; if (d < -14 || d > 30) continue; if (S.got[i] === 2 || S.got[i] && o.boom) continue; const [x, y, dir] = place(o, S.x); if (x < x0 - 8 || x > x1 + 8) continue; const at = o.way === 'back' && d > 0 ? groundAt(x) - .95 : y; missile(g, x, at + (y - at) * clamp(1 - d / 10, 0, 1), dir, time); }
  if (S.thief && S.mode === 'run') {
    // It swoops in over the courier's head, and never flies out of the picture while it can still be caught.
    const o = C.items[S.thief - 1], ran = S.x - o.x, u = clamp(ran / 10, 0, 1), e = u * (2 - u), at = Math.min(S.x + 3 + S.gap * .72, x1 - 7), x = S.x - 9 + (at - S.x + 9) * e, y0 = S.y - 7.5, y = y0 + (groundAt(Math.min(at, C.end)) - 5.2 + Math.sin(time * 4) * .5 - y0) * e;
    magpie(g, x, y, time, S.gap < THIEF.near); if (u === 1) beads(g, x - .2, Math.max(y - 2.9, top + (x1 - x0) * .09), S.gap, 1 - ran / (o.len || THIEF.len), time); seen = { S, dx: x - S.x, y, n: S.nabbed || 0, at: 0 };
  } else if (seen && seen.S === S && seen.n === (S.nabbed || 0) && S.mode !== 'done') { seen.at = seen.at || time; const u = (time - seen.at) / 1.1; if (u < 1) magpie(g, S.x + seen.dx + u * u * 18, seen.y - u * 9, time, false); else seen = null; } else seen = null;
}
// How close the thief is: five beads that light up as you gain on it, over a line that runs out. Red and blinking: almost gone.
let seen = null; function beads(g, x, y, gap, left, time) {
  const near = clamp(1 - (gap - 1.3) / (THIEF.gap - 1.3), 0, 1) * 5, late = left < .3 && (calm() || Math.sin(time * 18) > 0); g.save(); g.translate(x, y); g.fillStyle = late ? '#e8304a' : INK; g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); g.roundRect(-2.7, -.62, 5.4, 1.42, .6); g.fill(); g.stroke();
  for (let i = 0; i < 5; i++) { const k = clamp(near - i, 0, 1); disc(g, -1.9 + i * .95, -.08, .34, '#ffffff33'); if (k > .05) disc(g, -1.9 + i * .95, -.08, .16 + .22 * k, '#ffd84f'); } g.fillStyle = '#ffffff33'; g.fillRect(-2.2, .42, 4.4, .16); g.fillStyle = CREAM; g.fillRect(-2.2, .42, 4.4 * clamp(left, 0, 1), .16); g.restore();
}
// Over everything on the road: warnings at the edge of the picture. A rocket is announced where it will come from.
function warn(g, S, C, x0, x1, time, taught, top = -1e9) {
  if (!C.tick || S.mode !== 'run') return;
  for (const i of C.rockets) { const o = C.items[i], d = o.x - S.x; if (S.got[i] || d < 0 || d > 1.35 * Math.max(9, S.vx)) continue; const [x, y] = place(o, S.x), left = o.way === 'back'; if (left ? x > x0 + 1.5 : x < x1 - 1.5) continue; const ex = left ? x0 + 2 : x1 - 2.2, still = calm(), on = still || Math.sin(time * 22) > -.2, big = still ? 1.15 + .4 * clamp(1 - d / (1.35 * Math.max(9, S.vx)), 0, 1) : 1.15; g.save(); g.translate(ex, Math.min(y, S.y + 3)); g.scale(left ? -big : big, big); poly(g, [[-1.5, 0], [-.3, -1.15], [1.3, -1.15], [1.3, 1.15], [-.3, 1.15]], CREAM); poly(g, [[-1.15, 0], [-.2, -.9], [1.05, -.9], [1.05, .9], [-.2, .9]], on ? '#e8304a' : INK); const up = o.way === 'high' ? -1 : 1; poly(g, [[.35, -.68 * up], [.95, .02 * up], [.53, .02 * up], [.53, .62 * up], [.17, .62 * up], [.17, .02 * up], [-.25, .02 * up]], CREAM); g.restore(); }
  // In words over the courier's head, until each kind has been dodged twice.
  const o = C.items[C.rockets.find(i => !S.got[i] && C.items[i].x > S.x)]; if (!taught || !o || (taught['rk' + o.way] || 0) > 1) return; const d = (o.x - S.x) / Math.max(9, S.vx), high = o.way === 'high', now = high || d < .48; if (d > 1.35 || !high && (d < .1 || S.on < 0) || o.y0 - S.y > (high ? 5.4 : 3)) return; // nothing to say to someone already well clear of it
  const text = high ? 'Stay down' : now ? 'Jump!' : o.way === 'back' ? 'Rocket behind you' : 'Rocket ahead'; g.save(); g.translate(S.x, Math.max(S.y - 5.2, top + (x1 - x0) * .105)); g.font = `800 ${now ? 1.35 : 1.23}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width / 2 + .65; g.fillStyle = now ? '#ffd84f' : INK; g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); g.roundRect(-w, -.95, w * 2, 1.9, .7); g.fill(); g.stroke(); g.fillStyle = now ? INK : CREAM; g.fillText(text, 0, .06); g.restore();
}
// On the courier: what the power looks like while it lasts.
function aura(g, S, x, y, time) {
  if (!S.pow || S.mode === 'done') return; const k = S.pow, q = POWER[k], still = calm(), ending = S.powT < 1.5 && (still || Math.sin(time * 26) > 0); if (ending && !still) return; g.save(); g.translate(x, y - 1.35);
  // The ring round the courier runs down like a clock.
  g.lineCap = 'round'; for (const [w, c] of ending ? [[.8, INK], [.5, CREAM]] : [[.42, INK], [.24, q.col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 2.65, -TAU / 4, -TAU / 4 + TAU * clamp(S.powT / q.secs, .01, 1)); g.stroke(); } g.lineCap = 'butt';
  if (k === 1) { g.globalAlpha = .28; disc(g, 0, 0, 2.25, q.col); g.globalAlpha = .95; g.strokeStyle = '#eafcff'; g.lineWidth = .16; g.beginPath(); g.arc(0, 0, 2.25 + Math.sin(time * 5) * .07, 0, TAU); g.stroke(); g.lineWidth = .26; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 1.75, 3.5, 4.4); g.stroke(); }
  else if (k === 2) { for (let i = 0; i < 12; i++) { const u = (i / 12 + time * (still ? .4 : 2.2)) % 1; g.globalAlpha = (1 - u) * .7; disc(g, -.6 - u * 6, Math.sin(i * 1.9 + time * 6) * (.5 + u), 1.25 * (1 - u) + .15, i % 3 === 0 ? '#fff3b0' : i % 3 === 1 ? '#ffb13c' : '#ff5b3a'); } g.globalAlpha = .4; disc(g, .2, 0, 2, '#ffcf5a'); }
  else if (k === 3) { g.strokeStyle = q.col; g.lineWidth = .15; for (let i = 0; i < 3; i++) { const u = 1 - (i / 3 + time * .9) % 1; g.globalAlpha = (1 - u) * .8; g.beginPath(); g.arc(0, 0, 1.4 + u * 4, 0, TAU); g.stroke(); } }
  else { const f = Math.sin(time * 9) * .25; for (const s of [0, 1]) { g.save(); g.translate(-.2 - s * .3, -.3); g.rotate(.25 - f - s * .35); g.scale(1.35, 1.35); g.lineJoin = 'round'; const p = [[0, 0], [-1.2, -1.5], [-3, -2.1], [-2.6, -1.2], [-2.2, -.5], [-1.4, .15]]; g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.strokeStyle = INK; g.lineWidth = .3; g.stroke(); poly(g, p, s ? q.col : CREAM); g.restore(); } } g.restore();
}
Object.assign(root.Rush, { draw, warn, aura, orb, missile, magpie });
})(globalThis);
