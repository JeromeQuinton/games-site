// How the weapons and the shadows look. Shapes only. Off-screen things are never drawn.
(function (root) {
if (!root.document || !root.Art) return; const A = root.Art, R = root.Arms, { disc, poly, halo, CREAM, INK, LIGHT } = A, { KIND, FOE, at, balls, ground, clamp } = R, TAU = Math.PI * 2;
const calm = () => !!(root.Feel && root.Feel.calm), DARK = '#1b1234', RIM = '#7d5cff', GLOW = '#ffcf5a';
A.DRAW.arm = A.DRAW.foe = () => { };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
// The light a shadow has swallowed, seen through it.
const ember = (g, x, y, r, time) => { const q = r * (1 + Math.sin(time * 6 + x) * .08), h = g.createRadialGradient(x, y, 0, x, y, q * 2.2); h.addColorStop(0, '#ffcf5aee'); h.addColorStop(.45, '#ff9a3c88'); h.addColorStop(1, '#ff9a3c00'); g.fillStyle = h; g.fillRect(x - q * 2.2, y - q * 2.2, q * 4.4, q * 4.4); disc(g, x, y, q * .5, '#fff3c0'); };
const eyes = (g, x, y, gap, r, look = -.3, cross = 0) => { for (const s of [-1, 1]) { oval(g, x + s * gap, y, r * .82, r, CREAM); disc(g, x + s * gap + look * r, y + r * .1, r * .45, DARK); if (cross) { g.strokeStyle = DARK; g.lineWidth = r * .5; g.beginPath(); g.moveTo(x + s * gap * 2, y - r * 1.5); g.lineTo(x + s * gap * .3, y - r * .6); g.stroke(); } } };
// A body of dark with a ragged, streaming edge. pts: how many wisps.
function smoke(g, r, time, pts, tail, seed) {
  const k = calm() ? .5 : 1; g.beginPath(); for (let i = 0; i <= pts * 2; i++) { const a = i / (pts * 2) * TAU, out = i % 2 ? 1 : 1.2 + .14 * Math.sin(time * 7 * k + i * 2.3 + seed), back = Math.max(0, Math.cos(a)) * tail * (i % 2 ? .25 : 1 + .2 * Math.sin(time * 9 * k + i + seed)), x = Math.cos(a) * r * out + back, y = Math.sin(a) * r * out; i ? g.quadraticCurveTo(Math.cos(a - .5 * TAU / (pts * 2)) * r * 1.02 + back * .5, Math.sin(a - .5 * TAU / (pts * 2)) * r * 1.02, x, y) : g.moveTo(x, y); } g.closePath();
}
const inked = g => { g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = .42; g.stroke(); g.fillStyle = DARK; g.fill(); g.strokeStyle = RIM; g.lineWidth = .16; g.stroke(); };
const LOOK = {
  snuff(g, r, time, o) { smoke(g, r * .86, time, 7, 1.5, o.x); inked(g); ember(g, .12, .35, .55, time + o.x); eyes(g, -.28, -.25, .34, .3, -.35, 1); },
  shell(g, r, time, o) {
    g.save(); g.translate(0, .85); for (const s of [-.7, 0, .7]) { const q = Math.sin(time * 12 + s * 5) * .16; g.strokeStyle = DARK; g.lineWidth = .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s, -.5); g.lineTo(s + q, 0); g.stroke(); }
    const dome = () => { g.beginPath(); g.moveTo(-1.35, -.35); g.quadraticCurveTo(-1.3, -1.75, 0, -1.85); g.quadraticCurveTo(1.35, -1.75, 1.4, -.35); g.closePath(); };
    for (let i = 0; i < 5; i++) { const a = -Math.PI * (.12 + i * .19), c = Math.cos(a), s = Math.sin(a); poly(g, [[c * 1.2 - s * .28, -.5 + s * 1.2 + c * .28], [c * 2.05, -.5 + s * 1.95], [c * 1.2 + s * .28, -.5 + s * 1.2 - c * .28]], CREAM); }
    dome(); g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = .4; g.stroke(); g.fillStyle = '#4a3a86'; g.fill(); g.save(); dome(); g.clip(); g.strokeStyle = '#8f7be0'; g.lineWidth = .2; for (const q of [-.75, 0, .75]) { g.beginPath(); g.moveTo(q, -2); g.lineTo(q * 1.5, 0); g.stroke(); } oval(g, -.45, -1.45, .45, .16, '#cfc3ff', -.4); g.restore(); ember(g, .15, -.42, .4, time + o.x); oval(g, -1.35, -.55, .62, .52, DARK); eyes(g, -1.5, -.62, .2, .2, -.3, 1); g.restore();
  },
  caster(g, r, time, o, S, tell) {
    const sway = Math.sin(time * 2.2) * .12; g.save(); g.rotate(sway * .5); const robe = () => { g.beginPath(); g.moveTo(-.1, -2.2); g.quadraticCurveTo(-1.55, -1.7, -1.35, -.1); g.lineTo(-1.6, 1.5); for (let i = 0; i < 5; i++) { const x = -1.6 + (i + .5) * .68; g.quadraticCurveTo(x - .1, 2.3 + Math.sin(time * 6 + i * 1.8) * .3, x + .34, 1.45); } g.quadraticCurveTo(1.6, -.4, 1.25, -1.2); g.quadraticCurveTo(1, -2.6, 1.9, -3); g.quadraticCurveTo(.7, -2.9, -.1, -2.2); g.closePath(); };
    robe(); inked(g); oval(g, -.42, -.98, .78, .72, '#0d0820'); eyes(g, -.55, -1.05, .3, .27, -.35, 1); ember(g, .1, .5, .8, time); g.restore();
    const p = tell, hx = -1.75, hy = .1 - p * .8; g.strokeStyle = DARK; g.lineWidth = .4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.9, .1); g.lineTo(hx, hy); g.stroke(); if (p > 0) { halo(g, hx - .3, hy - .3, 1.4 + p, '#ff5db1', .9); disc(g, hx - .3, hy - .3, .25 + p * .5, '#ff8ccc'); disc(g, hx - .3, hy - .3, .1 + p * .25, DARK); }
  },
  eater(g, r, time, o, S, tell, q) {
    const bite = q.n === 1 ? .5 + .5 * Math.sin(time * 15) : tell * .8 + .12 + .08 * Math.sin(time * 3); g.save(); if ((q.m == null ? q.n : q.m) === 1) g.rotate(-.12); smoke(g, r * .98, time, 11, 3.4, 2); g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = .6; g.stroke(); g.fillStyle = DARK; g.fill(); g.strokeStyle = RIM; g.lineWidth = .24; g.stroke();
    for (const s of [0, 1]) { g.fillStyle = s ? '#5a45a8' : DARK; g.strokeStyle = CREAM; g.lineWidth = .3; g.beginPath(); g.moveTo(-.9 + s * 1.6, -2.1); g.quadraticCurveTo(-1.5 + s * 2.2, -3.6, -.5 + s * 2.5, -4.2); g.quadraticCurveTo(-.5 + s * 1.9, -3, .1 + s * 1.5, -2.2); g.closePath(); g.stroke(); g.fill(); }
    // The lights it swallowed, still burning. Each one you free leaves a gap.
    for (let i = 0; i < 3; i++) { const x = .25 + i * .95, y = .75 - Math.abs(i - 1) * -.25; if (i < 3 - (S.eaten || 0)) { ember(g, x, y, .78, time + i); g.strokeStyle = CREAM; g.lineWidth = .12; g.beginPath(); g.arc(x, y, .5, 0, TAU); g.stroke(); } else { g.strokeStyle = '#5a45a8'; g.lineWidth = .1; g.beginPath(); g.arc(x, y, .42, 0, TAU); g.stroke(); } }
    // The mouth faces you.
    g.save(); g.translate(-1.5, .35); g.beginPath(); g.moveTo(1.1, -.2); g.lineTo(-1.35, -.5 - bite * 1.1); g.quadraticCurveTo(-1.7, .3, -1.25, .75 + bite * .9); g.closePath(); g.fillStyle = '#e8304a'; g.fill(); g.strokeStyle = CREAM; g.lineWidth = .16; g.stroke(); for (let i = 0; i < 4; i++) { const u = i / 4, x = -1.2 + u * 1.9; poly(g, [[x - .2, -.45 - bite * 1.05 * (1 - u)], [x + .26, -.42 - bite * .95 * (1 - u)], [x, .12 - bite * .6 * (1 - u)]], CREAM); poly(g, [[x - .16, .7 + bite * .8 * (1 - u) - u * .75], [x + .24, .6 + bite * .7 * (1 - u) - u * .75], [x + .02, .2 + bite * .35 * (1 - u) - u * .4]], CREAM); } g.restore();
    eyes(g, -1.05, -1.15, .6, .52, -.35, 1); g.restore();
  } };
// Little marks over a shadow that takes more than one hit.
const marks = (g, x, y, n, all) => { for (let i = 0; i < all; i++) { const X = x + (i - (all - 1) / 2) * .72; g.save(); g.translate(X, y); g.rotate(Math.PI / 4); g.fillStyle = CREAM; g.fillRect(-.3, -.3, .6, .6); g.fillStyle = i < n ? '#e8304a' : DARK; g.fillRect(-.2, -.2, .4, .4); g.restore(); } };
function weapon(g, k, time, draw = 0) {
  if (KIND[k].paint) return KIND[k].paint(g, time);
  g.lineCap = g.lineJoin = 'round';
  if (k === 1) { const b = .18 + draw * .3; for (const [w, c] of [[.62, INK], [.36, '#bfe8ff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-.25 - b, -1.35); g.quadraticCurveTo(1.15, 0, -.25 - b, 1.35); g.stroke(); } g.strokeStyle = CREAM; g.lineWidth = .1; g.beginPath(); g.moveTo(-.25 - b, -1.35); g.lineTo(-.35 - draw * 1.1, 0); g.lineTo(-.25 - b, 1.35); g.stroke(); if (draw) arrow(g, 1.1 - draw * .9, 0, .8); }
  else if (k === 2) { g.strokeStyle = INK; g.lineWidth = .22; g.beginPath(); g.arc(0, -.75, .38, Math.PI, 0); g.stroke(); g.fillStyle = INK; g.beginPath(); g.roundRect(-.72, -.75, 1.44, 1.5, .3); g.fill(); g.fillStyle = '#ff8a3c'; g.beginPath(); g.roundRect(-.5, -.52, 1, 1.04, .2); g.fill(); const p = []; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + time * 2, r = i % 2 ? .22 : .52; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p, '#fff3b0'); }
  else { g.rotate(Math.sin(time * 7) * .16); const bell = () => { g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(.75, -.95, .75, 0); g.quadraticCurveTo(.8, .5, 1.1, .7); g.lineTo(-1.1, .7); g.quadraticCurveTo(-.8, .5, -.75, 0); g.quadraticCurveTo(-.75, -.95, 0, -1); g.closePath(); }; bell(); g.strokeStyle = INK; g.lineWidth = .34; g.stroke(); g.fillStyle = '#c88cff'; g.fill(); g.fillStyle = '#fff3b0'; g.fillRect(-.8, .12, 1.6, .2); disc(g, 0, .92, .24, INK); poly(g, [[.12, -.7], [-.34, -.1], [0, -.1], [-.14, .42], [.36, -.28], [.03, -.28]], '#ffe14a'); }
}
function arrow(g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const h = g.createLinearGradient(-5, 0, 1, 0); h.addColorStop(0, '#9fd8ff00'); h.addColorStop(1, '#dff4ffee'); g.fillStyle = h; g.beginPath(); g.moveTo(-5, 0); g.lineTo(.4, -.42); g.lineTo(.4, .42); g.closePath(); g.fill(); poly(g, [[-.3, -.75], [1.7, 0], [-.3, .75], [.25, 0]], INK); poly(g, [[-.02, -.48], [1.35, 0], [-.02, .48], [.42, 0]], '#ffffff'); g.restore(); }

let gone = [], had = null; // shadows bursting into light
function draw(g, S, C, x0, x1, time) {
  if (!C.arms) return; if (had !== S) { had = S; gone = []; }
  for (const o of C.items) if (o.t === 'arm' && o.x > x0 - 3 && o.x < x1 + 3 && !S.got[o.id]) { const q = KIND[o.k], y = o.y + Math.sin(time * 3 + o.x) * .28; halo(g, o.x, y, 4, q.col, .9); g.save(); g.translate(o.x, y); g.save(); g.rotate(time * .9); const p = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 1.65 : 2.1; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p, CREAM); g.restore(); disc(g, 0, 0, 1.62, INK); disc(g, 0, 0, 1.45, q.col); g.globalAlpha = .4; disc(g, -.4, -.5, .7, '#fff'); g.globalAlpha = 1; g.scale(.9, .9); weapon(g, o.k, time, 0); g.restore(); }
  for (const i of C.foes) {
    if (S.got[i] === 1) continue; const o = C.items[i], p = at(S, C, o, i); if (!p || p.x < x0 - 8 || p.x > x1 + 8) continue; const r = FOE[o.k].r; let tell = 0;
    if (o.k === 'caster' || o.k === 'eater') for (const b of balls(S, C, o, i)) { if (!b.live && !p.out) tell = Math.max(tell, 1 - (b.d - R.BALL.from) / (R.BALL.tell - R.BALL.from)); if (b.live && b.d > -1) ball(g, b.x, b.y, time); }
    // With its three lights gone there is not much of it left.
    const small = o.k === 'eater' && S.eaten === 3 ? 1 - .62 * clamp((time - (hits[i] || -9)) / .6, 0, 1) : 1;
    g.save(); g.translate(p.x, p.y); g.scale(small, small); if (S.got[i] === 3) g.globalAlpha = .45; else if (o.k !== 'shell') halo(g, 0, 0, r * 2.3, RIM, .55); const jolt = hits[i] && time - hits[i] < .16; if (jolt) { g.translate(Math.sin(time * 90) * .18, 0); g.scale(1.1, .92); } LOOK[o.k](g, r, time, o, S, tell, p); if (jolt) { g.globalAlpha = .5; disc(g, 0, 0, r * 1.05, '#fff'); } g.restore();
    if (p.out) continue; if (o.k === 'caster') marks(g, p.x, p.y - 3.7, R.val(S, 'h' + i, o.hp), o.hp); if (o.k === 'eater' && !R.beaten(S, i, p.n)) marks(g, p.x, p.y - 5, R.val(S, 'h' + i + p.n, R.tough(C, p.n)), R.tough(C, p.n));
  }
  for (const s of S.shots || []) if (s.t === 'arrow') { if (s.back) { g.save(); g.translate(s.x, s.y); g.scale(-1, 1); arrow(g, 0, 0, 1.15); g.strokeStyle = '#ffe14a'; g.lineWidth = .16; g.beginPath(); g.arc(0, 0, 1.5, 0, TAU); g.stroke(); g.restore(); } else arrow(g, s.x, s.y, 1.15); } else if (s.t === 'ember') { halo(g, s.x, s.y - .8, 2.6, '#ff8a3c', .9); g.save(); g.translate(s.x, s.y - .8); g.rotate(s.x * 1.2); const p = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 2 ? .62 : 1.05; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p, INK); g.scale(.78, .78); poly(g, p, '#ffb13c'); disc(g, 0, 0, .4, '#fff6c8'); g.restore(); } else { const u = (s.x - s.x0) / KIND[3].reach, h = 3.6 * (1 - u * .5); g.save(); g.translate(s.x, s.y); g.lineCap = 'round'; for (const [w, c] of [[1, INK], [.62, '#d9a6ff'], [.26, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * (1 - u * .5); g.beginPath(); g.moveTo(-2.4, .1); g.quadraticCurveTo(.6, -.2, .7, -h); g.moveTo(-3.6, .1); g.quadraticCurveTo(-1, -.1, -.9, -h * .62); g.stroke(); } g.restore(); }
  for (const q of gone) { const u = (time - q.t) / .7; if (u < 0 || u > 1) continue; g.save(); g.translate(q.x, q.y); g.globalAlpha = 1 - u; g.strokeStyle = GLOW; g.lineWidth = .5 * (1 - u); g.beginPath(); g.arc(0, 0, q.r * (.6 + u * 2.4), 0, TAU); g.stroke(); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + q.x, d = q.r * (.5 + u * 2.2); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d - u * 1.5); g.rotate(a + u * 5); poly(g, [[-.4, -.2], [.3, -.35], [.4, .25], [-.2, .35]], DARK); g.restore(); } A.pod(g, 0, -u * 4, .5 * q.r * (1 - u * .4), time); g.restore(); } gone = gone.filter(q => time - q.t < .7);
}
const hits = {};
function ball(g, x, y, time) { halo(g, x, y, 2.4, '#ff5db1', .85); g.save(); g.translate(x, y); g.rotate(-time * 9); const p = []; for (let i = 0; i < 14; i++) { const a = i * TAU / 14, r = i % 2 ? .72 : 1.05; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p, '#ff8ccc'); disc(g, 0, 0, .66, DARK); disc(g, -.18, -.18, .2, '#ff8ccc'); g.restore(); }
// What the weapon would do now. A line of dots at the height an arrow would fly, bright when it will meet something.
function aim(g, S, C, time) {
  const h = ground(C, S.x) - S.y + 1.3; let hit = null, far = 26; for (const i of C.foes) { if (S.got[i]) continue; const o = C.items[i], p = at(S, C, o, i); if (!p || p.out || p.x < S.x + 1.5 || p.x > S.x + far) continue; const y = ground(C, p.x) - h; if (Math.abs(p.y - y) < FOE[o.k].r + .4 && !FOE[o.k].hard) { hit = p; far = p.x - S.x; } }
  g.globalAlpha = hit ? .95 : .5; for (let d = 2.4; d < (hit ? far - 1 : 17); d += 1.5) { const x = S.x + d + (time * 6 % 1.5), y = ground(C, x) - h; disc(g, x, y, hit ? .24 : .16, INK); disc(g, x, y, hit ? .17 : .1, hit ? '#ffe14a' : '#ffffff'); } g.globalAlpha = 1;
  if (hit) { g.strokeStyle = '#ffe14a'; g.lineWidth = .24; g.save(); g.translate(hit.x, hit.y); g.rotate(time * 3); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 1.9, i * TAU / 4, i * TAU / 4 + .8); g.stroke(); } g.restore(); } return hit;
}
// On the courier, over everything on the road.
function held(g, S, C, x, y, time, taught, top) {
  if (!C.arms || S.mode !== 'run') return; const k = S.arm, still = calm(); let word = '';
  if (k) { const q = KIND[k], whole = R.full(S, k), u = clamp(S.amt / whole, 0, 1), low = S.amt < whole * .25; /* nearly spent: what is left turns white and thicker, and never flickers */
    if (k === 1 && S.down) { const hit = aim(g, S, C, time); if (hit && S.on < 0 && (taught.bow || 0) < 6) word = 'Let go!'; }
    // The first three hits: say when to jump, as a shadow the bow can hit comes into range.
    if (k === 1 && !S.down && S.on >= 0 && (taught.bow || 0) < 3 && C.foes.some(i => { if (S.got[i] || FOE[C.items[i].k].hard) return false; const p = at(S, C, C.items[i], i); return p && !p.out && p.x > S.x + 10 && p.x < S.x + 19; })) word = 'Jump!';
    if (k === 2 && S.fire) { const Y = ground(C, x - .6), L = Math.min(Y - y + 1, 15); for (const [w, c, a] of [[2.5, '#ff5b3a', .4], [1.6, '#ffb13c', .75], [.7, '#fff6c8', 1]]) { const f = g.createLinearGradient(0, y, 0, y + L); f.addColorStop(0, c); f.addColorStop(1, c + '44'); g.globalAlpha = a; g.fillStyle = f; g.beginPath(); g.moveTo(x - .3, y - .4); g.lineTo(x + w * .3 - .5, y + L); g.lineTo(x - w - .9, y + L); g.closePath(); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 11; i++) { const v = (time * (still ? 1.2 : 3) + i * .618) % 1, X = x - .4 - v * 1.1 + Math.sin(i * 7) * v * 1.1; disc(g, X, y + v * L, .32 * (1 - v * .5), i % 3 ? '#ffcf5a' : '#ffffff'); } halo(g, x - 1, y + L - .4, 3, '#ff8a3c', .95); }
    if (k === 2 && !S.fire && (taught.star || 0) < 2) word = 'Hold!'; if (k === 3 && S.on < 0 && !S.slam && S.airT > .14 && (taught.bell || 0) < 4 && C.foes.some(i => { if (S.got[i]) return false; const p = at(S, C, C.items[i], i); return p && !p.out && p.x > S.x - 1 && p.x < S.x + 9; })) word = 'Tap!';
    g.save(); g.translate(x + (k === 1 ? 1.15 : k === 2 ? -.1 : .1), y + (k === 1 ? -1.35 : k === 2 ? -.1 : S.slam ? .2 : -3.9)); if (k !== 1) g.scale(.72, .72); if (k !== 4) weapon(g, k, time, k === 1 && S.down ? 1 : 0); g.restore(); if (S.slam) { g.globalAlpha = .55; for (const d of [-.8, 0, .8]) poly(g, [[x + d - .16, y - 1], [x + d + .16, y - 1], [x + d, y - 8]], '#e9ccff'); g.globalAlpha = 1; }
    // What is left: one mark an arrow or a slam, or a band that runs down.
    g.save(); g.translate(x, y - 1.35); const n = whole; if (k === 2) { g.lineCap = 'round'; for (const [w, c] of [[.6, INK], [low ? .44 : .34, low ? '#ffffff' : q.col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 2.7, -TAU / 4 - TAU * u, -TAU / 4); g.stroke(); } } else for (let i = 0; i < n; i++) { const a = -TAU / 4 - (i + .5) * TAU * .62 / n, on = i < S.amt; disc(g, Math.cos(a) * 2.75, Math.sin(a) * 2.75, .3, INK); disc(g, Math.cos(a) * 2.75, Math.sin(a) * 2.75, on ? low ? .27 : .21 : .1, on ? low ? '#ffffff' : q.col : '#ffffff66'); } g.restore(); }
  if (!word) return; g.save(); g.translate(x, Math.max(y - 5.4, top + 4)); g.font = '800 1.35px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(word).width / 2 + .65; g.fillStyle = '#ffd84f'; g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); g.roundRect(-w, -.95, w * 2, 1.9, .7); g.fill(); g.stroke(); g.fillStyle = INK; g.fillText(word, 0, .06); g.restore();
}
// What happens in the game when something happens in the rules. t is a bundle of the game's own effects.
const CHEER = ['', '', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!'];
function on(e, S, C, t) {
  const [k, i, p] = e, o = typeof i === 'number' ? C.items[i] : null, now = t.time(), learn = id => { t.taught[id] = (t.taught[id] || 0) + 1; };
  switch (k) {
    case 'arm': { const q = KIND[o.k]; t.ring(o.x, o.y, 7, q.col); t.puff(o.x, o.y, 26, q.col, 9, 0, .4); t.punch(.7); t.buzz(20); t.play('take' + o.k); t.say(`${q.name}. ${q.say}`, t.taught[q.id] ? 2.6 : 5); break; }
    case 'shoot': t.play('shoot'); t.puff(S.x + 1.5, S.y - 1.3, 5, '#dff4ff', 4, 0, .2); t.buzz(8); break;
    case 'slam': t.play('drop'); break;
    case 'ember': t.play('burnt'); t.puff(S.x, S.y, 6, '#ffb13c', 4, 3, .24); break;
    case 'caught': t.play('take1'); t.ring(S.x, S.y - 1.3, 4, '#9fd8ff'); t.note('Caught!', '#9fd8ff'); t.buzz(12); break;
    case 'spring': t.puff(S.x, S.y, 10, '#d9a6ff', 6, 3, .26); break;
    case 'thunder': learn('bell'); t.play('thunder'); t.ring(S.x, S.y - .3, 9, '#d9a6ff'); t.ring(S.x, S.y - .3, 5, '#ffffff'); t.puff(S.x, S.y, 22, '#e9ccff', 9, 4, .36); t.shake(.34); t.punch(-.8); t.buzz(30); break;
    case 'freed': gone.push({ x: p.x, y: p.y, r: FOE[o.k].r, t: now }); t.puff(p.x, p.y, 18, LIGHT, 8, 1, .34); t.play('free', Math.min(p.run, 8)); t.buzz(14); if (p.how === 'arrow') learn('bow'); if (p.how === 'star') learn('star'); if (o.k === 'caster') { t.shake(.25); t.ring(p.x, p.y, 7, LIGHT); t.note('Set free!', LIGHT); } else if (p.run > 1) t.note(CHEER[p.run] || p.run + '!', p.run > 3 ? '#ffb13c' : LIGHT); break;
    case 'struck': hits[i] = now; if (o.k === 'eater' && p.m === 1) learn('star'); t.puff(p.x - 1, p.y, 10, '#c9b3ff', 7, 1, .3); t.play('struck'); t.shake(.12); t.buzz(10); break;
    case 'glance': hits[i] = now; t.puff(p.x - 1, p.y - .5, 7, CREAM, 6, 2, .2); t.play('glance'); t.note('Too hard!', '#cfc3ff'); break;
    case 'burnt': t.puff(o.x, o.y - .5, 9, '#ffb13c', 5, 3); t.play('burnt'); break;
    case 'ballpop': t.puff(p.x, p.y, 12, '#ff8ccc', 7, 1); t.play('burnt'); t.note('Popped!', '#ff8ccc'); break;
    case 'armlost': t.play('lost'); t.puff(S.x, S.y - 1.4, 22, KIND[i].col, 9, 3, .4); t.shake(.35); t.note(`${KIND[i].name} took the hit`, KIND[i].col); t.buzz(30); break;
    case 'armout': t.play('out'); t.note(`${KIND[i].name} spent`, KIND[i].col); break;
    case 'lamp': hits[i] = now; gone.push({ x: p.x, y: p.y, r: 2.6, t: now }); t.ring(p.x, p.y, 12, LIGHT); t.ring(p.x, p.y, 7, '#ffffff'); t.puff(p.x, p.y, 44, LIGHT, 13, 2, .44); t.shake(.55); t.punch(1.2); t.buzz([30, 30, 60]); t.play('lamp', p.n); t.say(p.n < 3 ? `${p.n === 1 ? 'One light' : 'Two lights'} back! ${p.n === 1 ? 'Two' : 'One'} to go` : 'All three lights are free!', 2.8); break;
    case 'eaterdone': t.puff(p.x, p.y, 60, '#ffffff', 16, 2, .4); break;
  }
}
Object.assign(R, { gone: q => gone.push(q), jolt: (i, t) => { hits[i] = t; }, ball, marks, draw, held, on, weapon, LOOK });
})(globalThis);
