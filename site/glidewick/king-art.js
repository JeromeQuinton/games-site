// How the Hollow King looks and sounds. Shapes only, and no rules: nothing here changes S or C. Load after glass-art.js and king.js.
// He stands behind the road (drawn just after the ground), his attacks and their warnings on it (drawn with the other shadows).
(function (root) {
if (!root.document || !root.Art || !root.Arms || !root.Arms.King) return; const Art = root.Art, A = root.Arms, K = A.King, { disc, poly, halo, CREAM, INK, LIGHT } = Art, { ground, clamp, val, FOE, LOOK } = A, TAU = Math.PI * 2;
const DARK = '#1b1234', VOID = '#0c071c', RIM = '#7d5cff', GOLD = '#ffcf5a', DIM = '#a99bd6', PINK = '#ff8ccc';
const calm = () => !!(root.Feel && root.Feel.calm), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const AHEAD = 17.5, LAND = { fist: -K.K.down, face: -K.K.down, crown: -K.K.down, shard: -8.5 }, FALLS = { fist: 1, face: 1, crown: 1, shard: 1 };
// What is remembered between frames. A new ride, or time running backwards, starts it afresh.
let M = {}, T = null; const fresh = (S, C) => { if (M.S !== S || M.C !== C || S.t < M.t - .01) M = { S, C, t: 0, was: {}, hit: -9, lost: -9, said: -1, rose: 0, k: 0 }; M.t = S.t; return M; };
const play = n => { if (root.Sound && root.Sound.arms) root.Sound.arms(n); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const line = (g, w, c, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
const star = (g, r, n, c, turn = 0, dip = .55) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * TAU / (n * 2) + turn, q = i % 2 ? r * dip : r; p.push([Math.cos(a) * q, Math.sin(a) * q]); } poly(g, p, c); };
// The bold outline of things on the road: cream, then dark, then a violet rim.
const inked = (g, path, fill = DARK, w = .44, rim = RIM) => { g.lineJoin = 'round'; path(); g.strokeStyle = CREAM; g.lineWidth = w; g.stroke(); g.fillStyle = fill; g.fill(); g.strokeStyle = rim; g.lineWidth = .16; g.stroke(); };
// The way in. It swells as the thing lands, and is widest open when it can be struck. Rays, so the shape says it too.
function core(g, x, y, r, time, open) { const q = r * (.45 + .55 * open), turn = calm() ? 0 : time * .5; halo(g, x, y, q * 4.4, GOLD, .55 + .45 * open); g.save(); g.translate(x, y); star(g, q * 1.5, 8, '#ff9a3c', turn, .62); star(g, q * 1.12, 8, '#ffd84f', turn, .7); disc(g, 0, 0, q * .56, '#fffbe6'); g.restore(); }

// ---- the crown: six lamps on crooked posts. Those from stages already won burn again and stand up straight.
const POST = [[-2.4, .95, -.34], [-1.45, 1.4, -.2], [-.5, 1.75, -.1], [.5, 1.75, .16], [1.45, 1.4, .26], [2.4, .95, .4]], TURN = [[0, 5], [1, 4], [2, 3]];
const order = [0, 1, 2, 2, 1, 0];
function crown(g, S, time, bold, jewel) {
  const now = n => K.won(S, n) ? ease((S.t - val(S, 'wont' + n, 0) - .35) / .8) : 0, out = bold ? CREAM : DIM, w = bold ? .5 : .24; g.lineCap = g.lineJoin = 'round';
  const band = () => { g.beginPath(); g.moveTo(-2.55, .1); g.lineTo(-2.5, -.95); g.lineTo(-1.62, -.38); g.lineTo(-.95, -1.25); g.lineTo(0, -.45); g.lineTo(.95, -1.25); g.lineTo(1.62, -.38); g.lineTo(2.5, -.95); g.lineTo(2.55, .1); g.quadraticCurveTo(0, .72, -2.55, .1); g.closePath(); };
  POST.forEach(([x, h, lean], i) => { const on = now(order[i]), a = lean * (1 - on); g.save(); g.translate(x, -.2); g.rotate(a); if (on) halo(g, 0, -h - .1, 1.9 * on, LIGHT, .95);
    for (const [q, c] of [[.3 + w * .6, out], [.24, on ? '#ffcf5a' : '#4a3a86']]) line(g, q, c, () => { g.moveTo(0, 0); g.lineTo(0, -h + .4); });
    // A lantern: whole and lit, or cracked and dark.
    g.translate(0, -h); const lamp = () => { g.beginPath(); g.moveTo(-.4, .42); g.lineTo(-.5, -.22); g.lineTo(0, -.72); g.lineTo(.5, -.22); g.lineTo(.4, .42); g.closePath(); }; lamp(); g.strokeStyle = on > .5 ? CREAM : out; g.lineWidth = w; g.stroke(); g.fillStyle = on > .5 ? '#ffb13c' : '#2a1f52'; g.fill();
    if (on > .02) oval(g, 0, -.02, .3 * on, .36 * on, '#fffbe6'); else line(g, .1, DIM, () => { g.moveTo(-.1, -.5); g.lineTo(.12, -.12); g.lineTo(-.12, .05); g.lineTo(.08, .36); }); g.restore(); });
  band(); g.strokeStyle = out; g.lineWidth = w; g.stroke(); g.fillStyle = bold ? '#5a45a8' : '#3b2c72'; g.fill(); g.strokeStyle = bold ? '#bfaeff' : RIM; g.lineWidth = .14; g.stroke();
  if (!jewel) for (const x of [-1.6, 0, 1.6]) disc(g, x, .02, .2, x ? DIM : PINK);
}

// It changes only when a lamp is lit, so the rest of the time it is one of six small pictures, made once as the game loads.
const PX = 36, kept = [false, true].map(bold => [0, 1, 2].map(lit => { const c = Art.canvas(9.2 * PX, 5.6 * PX), q = c.getContext('2d'), foes = {}; for (let n = 0; n < lit; n++) { foes['won' + n] = 1; foes['wont' + n] = 0; } q.scale(PX, PX); q.translate(4.6, 4.4); crown(q, { t: 99, foes }, 0, bold, bold); return c; }));
function crownPic(g, S, time, bold) {
  let lit = 0; for (let n = 0; n < 3; n++) if (K.won(S, n)) { if (S.t - val(S, 'wont' + n, 0) < 1.2) return crown(g, S, time, bold, bold); lit++; }
  g.drawImage(kept[bold ? 1 : 0][Math.min(lit, 2)], -4.6, -4.4, 9.2, 5.6);
}

// ---- his face, in four tempers. 0 scornful, 1 furious, 2 afraid, 3 worn out; hurt shuts his eyes whatever the temper.
function face(g, m, time, hurt, look = -.3) {
  const gap = .82; g.lineCap = g.lineJoin = 'round';
  if (hurt) { for (const s of [-1, 1]) line(g, .3, CREAM, () => { g.moveTo(s * 1.35, -.65); g.lineTo(s * .5, -.2); g.lineTo(s * 1.35, .2); }); oval(g, 0, 1.05, .5, .38, CREAM); oval(g, 0, 1.1, .3, .2, VOID); return; }
  if (m === 0) { for (const s of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.moveTo(s * gap - .68, -.3); g.lineTo(s * gap + .68, -.3); g.arc(s * gap, -.3, .68, 0, Math.PI); g.fill(); disc(g, s * gap + look, .02, .26, VOID); line(g, .24, DIM, () => { g.moveTo(s * gap - .8, -.42 + s * .06); g.lineTo(s * gap + .8, -.42 - s * .06); }); } line(g, .24, CREAM, () => { g.moveTo(-.75, 1.02); g.quadraticCurveTo(.15, 1.2, .8, .72); }); }
  else if (m === 1) { for (const s of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.moveTo(s * .22, .12); g.lineTo(s * 1.75, -.95); g.quadraticCurveTo(s * 1.75, .5, s * .9, .5); g.quadraticCurveTo(s * .4, .5, s * .22, .12); g.fill(); disc(g, s * .95 + look * .6, .02, .24, '#e8304a'); disc(g, s * .95 + look * .6, .02, .11, VOID); } }
  else if (m === 2) { const q = calm() ? 0 : Math.sin(time * 9) * .05; for (const s of [-1, 1]) { oval(g, s * gap, -.18 + q * s, .7, .82, CREAM); disc(g, s * gap + look * .5, -.05 + q * s, .2, VOID); line(g, .2, CREAM, () => { g.moveTo(s * 1.5, -1.05); g.quadraticCurveTo(s * .9, -1.45, s * .45, -1.5); }); } line(g, .22, CREAM, () => { g.moveTo(-.6, 1.15); g.quadraticCurveTo(-.3, .85, 0, 1.12); g.quadraticCurveTo(.3, 1.38, .6, 1.08); }); }
  else { for (const s of [-1, 1]) line(g, .24, CREAM, () => { g.arc(s * gap, -.25, .55, .35, Math.PI - .35); }); line(g, .2, CREAM, () => { g.moveTo(-.45, 1.05); g.quadraticCurveTo(0, .8, .45, 1.05); }); }
}
const teeth = (g, w, h, open) => { g.beginPath(); g.moveTo(-w, 0); for (let i = 1; i <= 6; i++) g.lineTo(-w + i * w / 3, i % 2 ? h * .5 : 0); for (let i = 5; i >= 0; i--) g.lineTo(-w + i * w / 3, (i % 2 ? h * .3 : h) * (.6 + .4 * open) + .2); g.closePath(); };

// ---- the King, standing at 0, 0 on the road, about 11 units tall. q says how he is.
const TONE = [['#2b1d58', '#1b1234', RIM], ['#3a1550', '#1d0f33', '#d25cff'], ['#2a2a66', '#1c1840', '#8fb4ff']];
// One arm: a long sleeve, thin at the wrist. to: where the hand is. With no hand the attack itself is the hand.
function arm(g, x, y, to, bend, hand, tone) {
  const [X, Y] = to, mx = (x + X) / 2 + bend[0], my = (y + Y) / 2 + bend[1], a = Math.atan2(Y - my, X - mx), nx = -Math.sin(a), ny = Math.cos(a), b = Math.atan2(my - y, mx - x), ux = -Math.sin(b), uy = Math.cos(b);
  g.beginPath(); g.moveTo(x + ux * 1.05, y + uy * 1.05); g.quadraticCurveTo(mx + ux * .75, my + uy * .75, X + nx * .5, Y + ny * .5); g.lineTo(X - nx * .5, Y - ny * .5); g.quadraticCurveTo(mx - ux * .75, my - uy * .75, x - ux * 1.05, y - uy * 1.05); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = DIM; g.lineWidth = .24; g.stroke(); g.fillStyle = tone[1]; g.fill();
  if (!hand) return; g.save(); g.translate(X, Y); g.rotate(a); g.lineCap = 'round'; for (const [w, c] of [[.62, DIM], [.38, tone[1]]]) for (let i = -1.5; i <= 1.5; i++) line(g, w, c, () => { g.moveTo(.2, i * .3); g.quadraticCurveTo(1, i * .52, 1.5, i * .42 + .25); }); disc(g, .1, 0, .66, tone[1]); g.restore();
}
function king(g, S, time, q) {
  const m = q.m, tone = TONE[m], k = calm() ? .35 : 1, w = [1, .97, .82][m], sway = Math.sin(time * 1.3) * .16 * k; g.save(); g.lineJoin = 'round'; if (q.lean) g.rotate(q.lean);
  arm(g, 3.6 * w, -5.4, q.right || [6.3 * w + sway, -2.2 - q.lift * 2], [1.2, -.6], !q.right, tone);
  // The robe: hollow, floating just clear of the road on ragged points. It frays as he loses.
  const n = 7, L = -5.7 * w, W = 11.7 * w; g.beginPath(); g.moveTo(L, -.9); g.bezierCurveTo(-5 * w, -3, -4.9 * w, -5.2, -3.6 * w, -6.2); g.quadraticCurveTo(-2.6, -6.9, -1.6, -6.9); g.lineTo(1.7, -6.9); g.quadraticCurveTo(2.9, -6.9, 3.9 * w, -6.1); g.bezierCurveTo(5.1 * w, -5, 5.2 * w, -3, 6 * w, -.9);
  for (let i = 0; i < n; i++) { const x = L + W - (i + .5) * W / n, u = Math.sin(time * 2.4 * k + i * 1.9); g.quadraticCurveTo(x + .5, -.7, x + u * .22, -.15 + (i % 2) * -.3 * m); g.quadraticCurveTo(x - .3, -1 - m * .55, L + W - (i + 1) * W / n, -1.25 - m * (i % 2 ? .9 : .3)); } g.closePath(); g.strokeStyle = DIM; g.lineWidth = .3; g.stroke(); const f = g.createLinearGradient(0, -7, 0, 0); f.addColorStop(0, tone[0]); f.addColorStop(1, tone[1]); g.fillStyle = f; g.fill(); g.strokeStyle = tone[2]; g.lineWidth = .13; g.stroke();
  // Folds, and the tears that open with every stage he loses.
  for (const x of [-2.9, -1, 1.2, 3.2]) line(g, .16, '#4a3a86', () => { g.moveTo(x * w * .8, -5.2); g.quadraticCurveTo(x * w, -3, x * w * 1.35, -1.5); });
  const tear = (x, y, a, b, r) => { g.save(); g.translate(x * w, y); g.rotate(r); poly(g, [[0, -b], [a, -b * .2], [a * .4, b * .1], [a * .7, b], [-a * .5, b * .3], [-a, -b * .1]], '#ffdf8a'); g.restore(); }; g.save(); g.globalAlpha *= .8; if (m > 0) { tear(3.1, -3.5, .3, .9, .3); tear(-3.5, -2.6, .22, .7, -.3); } if (m > 1) { tear(2.1, -1.9, .24, .7, -.5); tear(-2.6, -4.7, .26, .75, .4); } g.restore();
  // By the last stage the robe has worn so thin that somebody small shows through it.
  if (m > 1) { halo(g, 0, -3.3, 2.9, GOLD, .55); oval(g, 0, -3.3, 1.25, 1.4, '#43307c'); oval(g, 0, -3.05, .86, .9, VOID); for (const s of [-1, 1]) { oval(g, s * .34 - .06, -3.2, .2, .27, CREAM); disc(g, s * .34 - .12, -3.16, .1, VOID); } }
  // The hood, thrown back when he is hit. Empty, when his face is out over the road.
  g.save(); g.translate(-.5 + q.back * 1.3 + q.nod * -.3, -7.5 + q.nod * .7 - q.back * .1); g.rotate(q.back * .3 - q.nod * .14 + sway * .12); g.beginPath(); g.moveTo(-2.25, 1.7); g.bezierCurveTo(-3.1, -.2, -2.3, -2.5, -.1, -2.55); g.bezierCurveTo(2.2, -2.6, 3.1, -.9, 2.8, .4); g.quadraticCurveTo(2.7, 1.7, 3.3, 2.5); g.quadraticCurveTo(.6, 2.9, -2.25, 1.7); g.closePath(); g.strokeStyle = DIM; g.lineWidth = .3; g.stroke(); g.fillStyle = tone[0]; g.fill(); g.strokeStyle = tone[2]; g.lineWidth = .13; g.stroke(); oval(g, -.35, .05, 2.05, 1.95, VOID);
  if (q.face > 0) { g.save(); g.translate(-.5, -.1); g.globalAlpha *= q.face; face(g, q.mood, time, q.hurt); if (q.mood === 1 && !q.hurt) { g.translate(0, .82); teeth(g, 1.15, .62, .4); g.fillStyle = CREAM; g.fill(); } g.restore(); } else line(g, .14, '#4a3a86', () => { g.arc(-.35, .1, 1.2, .5, 2.4); });
  if (q.crown > 0) { g.save(); g.translate(.05, -1.75); g.rotate([0, -.03, .16][m] + q.back * .2); g.scale(q.crown, q.crown); crownPic(g, S, time, false); g.restore(); } g.restore();
  arm(g, -3.5 * w, -5.4, q.left || [-6 * w - sway, -2 - q.lift * 2.4], q.left ? [-.5, -1] : [-1.3, -.2], !q.left || q.free, tone); g.restore();
}
// Who was in there all along.
function small(g, S, x, y, time, u) {
  const k = calm() ? .5 : 1, run = x * 1.5, hop = Math.abs(Math.sin(run)) * .55 * k; g.save(); g.translate(x, y); oval(g, 0, .05, .9 - hop * .4, .16, '#1c183655'); g.translate(0, -hop); g.scale(u, u); halo(g, 0, -1.1, 3, LIGHT, .8); g.lineCap = 'round'; for (const s of [-1, 1]) line(g, .3, DARK, () => { g.moveTo(s * .35, -.5); g.lineTo(s * .35 + Math.sin(run * 2 + s * 1.57) * .3, -.02 + hop * .5); });
  inked(g, () => { g.beginPath(); g.moveTo(-.95, -.95); g.bezierCurveTo(-1, -2.4, 1, -2.4, .95, -.95); g.quadraticCurveTo(.95, -.25, .1, -.25); g.quadraticCurveTo(-.95, -.25, -.95, -.95); g.closePath(); }, DARK, .36);
  // It looks where it is going, and now and then back at you.
  const look = (ease((Math.sin(time * .9) + .3) * 2) * 2 - 1) * .2; for (const s of [-1, 1]) { oval(g, look + s * .37, -1.25, .26, .33, CREAM); disc(g, look * 1.5 + s * .37, -1.2, .14, DARK); oval(g, look + s * .66, -.85, .16, .1, PINK); } line(g, .12, CREAM, () => g.arc(look, -.95, .22, .3, Math.PI - .3));
  g.translate(0, -2.05); poly(g, [[-.62, .1], [-.7, -.65], [-.3, -.25], [0, -.85], [.3, -.25], [.7, -.65], [.62, .1]], INK); poly(g, [[-.48, 0], [-.54, -.42], [-.27, -.12], [0, -.6], [.27, -.12], [.54, -.42], [.48, 0]], LIGHT); g.restore();
}

// ---- where he is and what he is doing, from the rules alone
const first = (S, C, kinds, a, b) => { let hit = null; for (const i of C.foes) { const o = C.items[i]; if (!kinds[o.k] || S.got[i]) continue; const u = S.x - o.x; if (u < a || u > b) continue; const p = K.at(S, C, o); if (p && (!hit || u > hit.u)) hit = { o, i, p, u }; } return hit; };
function behind(g, S, C, x0, x1, time) {
  const q = C.king.stages, at = S.mode === 'back' ? x0 + 3 + (x1 - x0 - 6) * .35 : S.x, from = q[0].lamp - 30; if (at < from) return; fresh(S, C); const won = [0, 1, 2].map(n => K.won(S, n)), m = won[0] ? won[1] ? 2 : 1 : 0, since = n => S.t - val(S, 'wont' + n, S.t);
  if (won[2]) return farewell(g, S, C, at, since(2), time);
  const up = ease((at - from) / 20), n = K.stage(S, C), fight = n >= 0 && !won[n], last = m - 1, reel = last >= 0 ? since(last) : 9, rest = last >= 0 && !fight ? ease(reel / .8) * ease((q[m].x0 + 2 - at) / 10) : 0, kick = reel < 2.4 ? ease(reel / .3) * (1 - ease((reel - .9) / 1.5)) : 0, since1 = time - M.hit, back = Math.max(kick, since1 >= 0 && since1 < .55 ? Math.sin(Math.min(1, since1 / .55) * Math.PI) * .8 : 0), k = calm() ? .4 : 1;
  const x = Math.min(x1 - 3 - 5.6 * (M.k || 1), at + AHEAD + (C.w === 4 ? 1 : 0) + Math.sin(at * .045) * .7 * k + kick * 6 * (calm() ? .6 : 1) + rest * 1.5 + back * .8 + (1 - up) * 3), y = ground(C, x), t = g.getTransform(), dpr = g.canvas.height / (g.canvas.clientHeight || root.innerHeight || g.canvas.height), hud = (46 * dpr - t.f - t.b * x) / (t.d || 1), want = clamp((ground(C, at) - hud) / 12.9, .72, 1.12); M.k = M.k ? M.k + (want - M.k) * .08 : want; const z = M.k * [1, .98, .92][m], bob = Math.sin(time * 1.1) * .2 * k;
  const local = p => [(p.x - x) / z, (p.y - y - bob) / z]; let left = null, right = null, out = 0, off = 0, free = 0;
  if (fight && S.mode === 'run') {
    const f = first(S, C, { fist: 1 }, -19.5, -6.5); if (f) { const e = ease((f.u + 19.5) / 3.2) * (1 - ease((f.u + 8.6) / 2.1)), l = local({ x: f.p.x + .4, y: f.p.y - 1.4 }); left = [mix(-6, l[0], e), mix(-2, l[1], e)]; free = e < .75; }
    const s = first(S, C, { low: 1, high: 1 }, -27, -3); if (s) { const e = ease((s.u + 27) / 6) * (1 - ease((s.u + 8) / 5)), l = local({ x: s.p.x + 3.4, y: s.p.y - (s.o.k === 'low' ? .5 : 1.6) }); right = [mix(6, l[0], e), mix(-2.2, l[1], e)]; }
    const v = first(S, C, { face: 1 }, -15, -1); if (v) { out = 1; const near = 1 - ease((v.u + 8.5) / 3); M.head = [x - 1 * z, y - 7.6 * z]; const d = setOff(v.p, M.head, -15, -10.8); if (near > 0) neck(g, x - 1 * z, y - 7.1 * z, v.p.x + d[0] + .6, v.p.y + d[1] - .3, near); }
    const c = first(S, C, { crown: 1 }, -16.5, -2); if (c) off = 1;
    if (q[n].palm != null) { const p = K.at(S, C, C.items[q[n].palm]); if (p) left = local({ x: p.x + .9, y: p.y + 1.1 }); }
  }
  g.save(); halo(g, x, y - 6.2 * z, 10.5 * z, m === 2 ? '#5d7dff' : m ? '#a13cff' : '#5b3cff', .55 * up); g.translate(x, y + bob); /* he stands up out of his own shadow */ g.scale(z * (.8 + .2 * up), z * (.03 + .97 * up));
  king(g, S, time, { m, mood: rest > .5 || S.mode === 'back' && m === 2 ? 3 : m, hurt: back > .25, back, nod: rest * (1 - kick) + (m === 1 && fight ? .25 : 0), lift: Math.max(kick, m === 2 && fight ? .55 + .1 * Math.sin(time * 5 * k) : 0), lean: back * .1 - (m === 1 && fight ? .05 : 0), left, right, free, face: 1 - out, crown: 1 - off }); g.restore(); M.top = [x, y - 12.55 * z + bob, z]; M.head = [x - 1 * z, y - 7.6 * z + bob]; M.crown = [x - .45 * z, y - 9.6 * z + bob, z];
}
// His neck, drawn out long behind the face that leans in.
// Until they can touch anyone, the face and the crown set out from where he wears them.
const setOff = (p, spot, a, b) => { if (!spot || p.u == null) return [0, 0]; const e = 1 - ease((p.u - a) / (b - a)); return [(spot[0] - p.x) * e, (spot[1] - p.y) * e]; };
function neck(g, x, y, X, Y, a) { if (Math.hypot(X - x, Y - y) < 1.5) return; g.save(); g.globalAlpha = a * .9; const mx = (x + X) / 2 + 1, my = Math.min(y, Y) - .2; g.beginPath(); g.moveTo(x, y - 1.3); g.quadraticCurveTo(mx, my - .7, X, Y - .9); g.lineTo(X, Y + .9); g.quadraticCurveTo(mx, my + 1.4, x, y + 1.5); g.closePath(); g.strokeStyle = DIM; g.lineWidth = .24; g.stroke(); g.fillStyle = DARK; g.fill(); g.restore(); }
// Beaten: the robe comes apart into light, the six lamps go up into the sky, and somebody small trots off ahead.
function farewell(g, S, C, at, u, time) {
  const k = calm() ? .5 : 1, e = ease(u / 1.1), x = at + AHEAD + 1.5, y = ground(C, x), z = (M.k || 1) * .92, end = C.end + 9;
  if (u < .75) { g.save(); g.globalAlpha = 1 - ease((u - .3) / .42); g.translate(x, y); g.scale(z * (1 + e * .12), z * (1 + e * .12)); king(g, S, time, { m: 2, mood: 2, hurt: true, back: .8, nod: 0, lift: 1.1, lean: .08, left: null, right: null, face: 1, crown: 0 }); g.restore(); }
  if (u < 3.4) { const f = 1 - ease((u - .5) / 1.6), r = (4 + e * 15) * (.6 + .4 * k); g.save(); g.globalAlpha = f; halo(g, x, y - 5.5, r, LIGHT, 1); halo(g, x, y - 5.5, r * .55, '#fff3c0', 1); g.save(); g.translate(x, y - 5.5); const ray = g.createRadialGradient(0, 0, 1, 0, 0, r * .9); ray.addColorStop(0, '#fff3c0dd'); ray.addColorStop(1, '#ffcf5a00'); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * TAU / 9 + .3 + u * .12 * k); poly(g, [[.5, -.1], [r * .9, -.9], [r * .9, .9], [.5, .1]], ray); g.restore(); } g.restore();
    for (let i = 0; i < 14; i++) { const a = i * 2.4, d = (2 + i % 5) * (.6 + e * 1.4); g.save(); g.translate(x + Math.cos(a) * d, y - 5 + Math.sin(a) * d * .8 - u * (1.4 + i % 3)); g.rotate(a + u * 2 * k); poly(g, [[-.45, -.2], [.3, -.5], [.5, .25], [-.2, .45]], i % 3 ? '#43307c' : GOLD); g.restore(); } g.restore();
    for (let i = 0; i < 6; i++) { const w = ease(u / .7), a = 1 - ease((u - 1.8) / 1.5), lx = x + (POST[i][0] * (1 + u * .8)), ly = y - 9.6 * z - POST[i][1] * z - u * (1.6 + (i % 3) * .7); g.save(); g.globalAlpha = a * w; halo(g, lx, ly, 2.4, LIGHT, 1); g.translate(lx, ly); poly(g, [[-.4, .42], [-.5, -.22], [0, -.72], [.5, -.22], [.4, .42]], '#ffb13c'); oval(g, 0, 0, .28, .36, '#fffbe6'); g.restore(); } }
  if (u > .7) { const e = ease((u - .7) / 1), run = ease((u - 1) / 2.6), sx = Math.min(mix(x, at + 9 + Math.sin(at * .11) * 1.2 * k, run), end); small(g, S, sx, ground(C, sx) - (1 - e) * 2.4, time, .4 + .85 * e); }
}

// ---- the attacks. g is already at p; r is how big the rules say it is.
// The sleeve of smoke a thing trails, pointing away along a.
const trail = (g, a, w, len, time, seed = 0) => { const k = calm() ? .4 : 1; g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -w); for (let i = 0; i < 3; i++) { const y = -w + i * w, wob = Math.sin(time * 6 * k + i * 2 + seed) * .2; g.quadraticCurveTo(len * .5, y * .9 + wob, len * (i === 1 ? 1 : .72), y * .55 + w * .1 + wob); g.lineTo(len * .42, y * .7 + w * .42); } g.lineTo(0, w); g.closePath(); g.restore(); };
const armed = C => C && C.w !== 4, openAt = p => p.u == null ? 1 : ease((p.u + K.K.drop - 1) / 4);
LOOK.fist = (g, r, time, o, S, tell, p) => {
  const born = p.u == null ? 1 : ease((p.u + 24) / 6), down = p.u > LAND.fist; if (born <= 0) return; g.scale(born * r / 1.6, born * r / 1.6); if (!down) { inked(g, () => trail(g, -Math.PI / 2 + .12, 1, 4.2, time, o.x), DARK, .36); }
  else { const s = ease((p.u - LAND.fist) / 1.2); inked(g, () => trail(g, -Math.PI / 2 + .3, 1, mix(4.2, 2.6, s), time, o.x), DARK, .36); }
  // A great clenched fist, knuckles down.
  inked(g, () => { g.beginPath(); g.moveTo(-1.5, -1.25); g.quadraticCurveTo(-1.95, -.2, -1.8, .75); g.quadraticCurveTo(-1.75, 1.6, -1.1, 1.5); g.quadraticCurveTo(-.85, 1.75, -.35, 1.5); g.quadraticCurveTo(.05, 1.75, .45, 1.5); g.quadraticCurveTo(.9, 1.7, 1.2, 1.42); g.quadraticCurveTo(1.85, 1.3, 1.8, .5); g.quadraticCurveTo(1.85, -.5, 1.4, -1.25); g.quadraticCurveTo(0, -1.65, -1.5, -1.25); g.closePath(); }, DARK, .5); g.lineCap = 'round';
  for (const x of [-.95, -.08, .8]) line(g, .17, '#8f7be0', () => { g.moveTo(x, 1.4); g.lineTo(x + .03, .72); }); line(g, .62, '#5a45a8', () => { g.moveTo(-1.45, .15); g.quadraticCurveTo(-.7, .62, .15, .42); }); line(g, .17, '#cfc3ff', () => { g.moveTo(-1.5, -.02); g.quadraticCurveTo(-.7, .4, .1, .22); });
  if (armed(M.C)) core(g, .1, -.55, .72, time, openAt(p)); else line(g, .16, '#8f7be0', () => { g.moveTo(-1, -.9); g.quadraticCurveTo(0, -1.15, 1, -.9); });
};
LOOK.face = (g, r, time, o, S, tell, p) => {
  if (p.u < -15) return; const open = openAt(p), d = setOff(p, M.head, -15, -10.8), z = r / 1.7; g.translate(d[0], d[1]); g.scale(z, z); g.rotate(-.06);
  inked(g, () => trail(g, -.25, 1.35, 4.4, time, o.x), DARK, .36);
  inked(g, () => { g.beginPath(); g.moveTo(-.3, -2.05); g.bezierCurveTo(1.4, -2.2, 2.2, -.9, 2, .4); g.bezierCurveTo(1.9, 1.5, 1, 2.1, -.2, 2.05); g.bezierCurveTo(-1.5, 2, -2.2, 1, -2.1, -.1); g.bezierCurveTo(-2.1, -1.2, -1.4, -2, -.3, -2.05); g.closePath(); }, VOID, .5, '#d25cff');
  g.save(); g.translate(-.25, -.55); g.scale(.92, .92); face(g, 1, time, false); g.restore();
  // The way in is his open mouth.
  g.save(); g.translate(-.2, .35); teeth(g, 1.35, 1.35, open); g.fillStyle = '#6b1030'; g.fill(); g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = .2; g.stroke(); g.restore(); if (armed(M.C)) core(g, -.2, 1, .6, time, open);
};
LOOK.crown = (g, r, time, o, S, tell, p) => {
  if (p.u < -16.5) return; const d = setOff(p, M.crown, -16.5, -12), fall = p.u == null ? 1 : clamp((p.u + K.K.drop) / (K.K.drop - K.K.down), 0, 1); const z = mix(M.crown ? M.crown[2] : 1, .94, fall) * r / 1.6; g.translate(d[0], d[1]); g.scale(z, z); g.rotate(calm() ? .1 * (1 - fall) : Math.sin(fall * Math.PI) * -.5 + (fall < 1 ? 0 : .08)); g.translate(0, .95); crownPic(g, S, time, true); g.translate(0, -.35); if (armed(M.C)) core(g, 0, 0, .86, time, openAt(p));
};
// A thorn of dark glass. It hangs, falls point first, and stands in the road. No glow: nothing here to hit.
LOOK.shard = (g, r, time, o, S, tell, p) => {
  const born = p.u == null ? 1 : ease((p.u + 25) / 9), down = p.u > LAND.shard; if (born <= 0) return; const z = born * r / .9; g.scale(z, z); if (!down && p.u > -13) for (const x of [-.5, 0, .5]) line(g, .14, '#cfe0ffaa', () => { g.moveTo(x, -2.9); g.lineTo(x, -4.4 - Math.abs(x) * -1.4); }); g.rotate(((o.x * 7 % 5) - 2) * .035); g.lineJoin = 'round';
  const body = () => { g.beginPath(); g.moveTo(0, 1.25); g.lineTo(-.92, -.55); g.lineTo(-.6, -2.15); g.lineTo(-.1, -1.55); g.lineTo(.3, -2.75); g.lineTo(.92, -.7); g.closePath(); }; body(); g.strokeStyle = CREAM; g.lineWidth = .4; g.stroke(); g.fillStyle = '#231a52'; g.fill(); poly(g, [[0, 1.05], [-.8, -.5], [-.52, -1.85], [-.12, -.6]], '#4f6fd0'); poly(g, [[.12, .7], [.02, -.7], [.3, -2.3], [.42, -.8]], '#c4d8ff');
  if (down) for (const [x, a, b] of [[-1.05, -.35, 1], [1.05, .4, .8]]) { g.save(); g.translate(x, .75); g.rotate(a); poly(g, [[-.34, .1], [0, -b - .2], [.34, .1]], CREAM); poly(g, [[-.17, .06], [0, -b + .18], [.17, .06]], '#4f6fd0'); g.restore(); }
};
// Low: a flat hand sliding along the road, claws first. Jump it.
LOOK.low = (g, r, time, o, S, tell, p) => {
  const k = calm() ? .3 : 1; g.scale(r, r); g.translate(0, .12); inked(g, () => { g.beginPath(); g.moveTo(.4, -.75); const w = Math.sin(time * 7 * k) * .1; g.bezierCurveTo(2.5, -1 + w, 4, -.55, 7.4, -.5 + w); g.quadraticCurveTo(5.4, -.1, 6.4, .42); g.quadraticCurveTo(3.6, .3, .4, .72); g.closePath(); }, DARK, .36);
  inked(g, () => { g.beginPath(); g.moveTo(1, -.85); g.quadraticCurveTo(-.2, -1.35, -.9, -.72); g.quadraticCurveTo(-1.75, -.75, -2.25, .05); g.quadraticCurveTo(-1.6, -.18, -1.2, .02); g.quadraticCurveTo(-1.95, .1, -2.3, .72); g.quadraticCurveTo(-1.4, .4, -.8, .5); g.quadraticCurveTo(-1.2, .55, -1.35, .8); g.lineTo(.9, .8); g.closePath(); }, '#8a2768', .5, '#ff8ccc'); g.lineCap = 'round'; line(g, .16, '#ff8ccc', () => { g.moveTo(-.75, -.4); g.quadraticCurveTo(.1, -.8, .8, -.45); }); line(g, .14, '#ffc4e2', () => { g.moveTo(1.6, -.35); g.quadraticCurveTo(3.4, -.35, 5, -.2); }); if (!calm()) for (let i = 0; i < 4; i++) { const v = (time * 2.2 + i * .25) % 1; disc(g, -.4 + v * 5, .75 - v * .7 * (i % 2 + .4), .24 * (1 - v), '#e8d14a'); }
};
// High: an arm reaching over from above, wrist up, long claws hanging. Stay down.
LOOK.high = (g, r, time, o, S, tell, p) => {
  const k = calm() ? .3 : 1; g.scale(r / 1.3, r / 1.3); const w = Math.sin(time * 5 * k) * .12; inked(g, () => { g.beginPath(); g.moveTo(-.7, -1.05); g.bezierCurveTo(.6, -2.6, 3.5, -3.4, 7.6, -4.6 + w); g.quadraticCurveTo(6.2, -3.5, 7, -2.7); g.bezierCurveTo(4, -2.2, 2.2, -1.2, 1.1, .2); g.closePath(); }, DARK, .36);
  inked(g, () => { g.beginPath(); g.moveTo(1.35, -.6); g.quadraticCurveTo(.3, -1.75, -1.1, -1.15); g.quadraticCurveTo(-1.95, -.6, -1.75, 1.35 + w); g.quadraticCurveTo(-1.35, .3, -.95, .15); g.quadraticCurveTo(-1, 1, -.65, 1.8 - w); g.quadraticCurveTo(-.35, .6, -.05, .3); g.quadraticCurveTo(.05, 1.1, .5, 1.75 + w); g.quadraticCurveTo(.5, .6, .75, .25); g.quadraticCurveTo(1, .7, 1.45, 1); g.quadraticCurveTo(1.5, 0, 1.35, -.6); g.closePath(); }, '#34489c', .5, '#a9c4ff'); g.lineCap = 'round'; line(g, .16, '#a9c4ff', () => { g.moveTo(-1.05, -.6); g.quadraticCurveTo(-.2, -1.15, .75, -.6); });
};
// His open hand, for the Moonglass: it keeps three balls of dark in the air, and winds back before it throws.
LOOK.palm = (g, r, time, o, S, t0, p) => {
  const tell = o.tell || 0, k = calm() ? .5 : 1; g.scale(r / 1.6, r / 1.6); for (let i = tell > 0 ? 1 : 0; i < 3; i++) { const a = time * 2.4 * k + i * TAU / 3; g.save(); g.translate(-.1 + Math.cos(a) * 1.5, -3 + Math.sin(a) * 1); star(g, .7, 7, PINK, a * 2, .69); disc(g, 0, 0, .4, DARK); g.restore(); }
  g.rotate(tell * .5); g.lineCap = g.lineJoin = 'round'; const tips = [[-2.1, -.55], [-1.25, -1.75], [0, -2.15], [1.25, -1.7]]; for (const [w, c] of [[1.02, CREAM], [.62, DARK]]) { for (const [x, y] of tips) line(g, w, c, () => { g.moveTo(x * .3, .3); g.quadraticCurveTo(x * .75, y * .3 + .1, x, y); }); line(g, w, c, () => { g.moveTo(.6, .7); g.quadraticCurveTo(1.7, .5, 2.05, -.35); }); }
  inked(g, () => { g.beginPath(); g.ellipse(.05, .65, 1.35, 1.05, 0, 0, TAU); }, DARK, .42); oval(g, 0, .5, .8, .5, '#43307c'); for (const [w, c] of [[1.02, CREAM], [.62, DARK]]) { if (w > 1) continue; for (const [x, y] of tips) line(g, w, c, () => { g.moveTo(x * .3, .3); g.lineTo(x * .5, y * .3 + .1); }); }
  if (tell > 0) { g.translate(-.6, -1.6 - tell * .9); halo(g, 0, 0, 1.4 + tell, '#ff5db1', .9); star(g, .4 + tell * .6, 7, PINK, -time * 8 * k, .69); disc(g, 0, 0, .24 + tell * .36, DARK); }
};

// ---- warnings
// On the road, where a thing will land. A round target: strike it. A row of thorns: leave it be.
function target(g, x, y, u, hit) {
  g.save(); g.translate(x, y); const z = .35 + .65 * u; oval(g, 0, .42, 2.1 * z, .5 * z, '#1c1836aa'); g.translate(0, 2.35); g.scale(z, z);
  if (hit) { disc(g, 0, 0, 1.28, INK); disc(g, 0, 0, 1.1, GOLD); disc(g, 0, 0, .78, INK); disc(g, 0, 0, .44, '#fff3c0'); }
  else { const p = [[-1.75, .75], [-1.3, -.75], [-.72, .1], [0, -1.45], [.72, .1], [1.3, -.75], [1.75, .75]]; g.lineJoin = 'round'; poly(g, p, '#231a52'); g.strokeStyle = CREAM; g.lineWidth = .26; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.stroke(); poly(g, [[-.3, .4], [0, -.75], [.3, .4]], '#c4d8ff'); }
  g.restore();
}
// At the edge of the picture, at the height it will come. Low: an arrow lying on a line. High: an arrow with claws under it.
function sign(g, x, y, high, u) {
  g.save(); g.translate(x + (1 - u) * 3.5, y); g.scale(1.12, 1.12); g.globalAlpha = Math.min(1, u * 1.6); g.lineJoin = g.lineCap = 'round'; const go = () => { g.beginPath(); if (high) { g.moveTo(-2, -.55); g.lineTo(-.75, -1.5); g.lineTo(-.75, -1); g.lineTo(1.6, -1); g.lineTo(1.6, -.1); g.lineTo(1.35, 1.15); g.lineTo(.85, -.05); g.lineTo(.4, 1.35); g.lineTo(-.05, -.05); g.lineTo(-.5, 1.15); g.lineTo(-.75, .4); g.closePath(); } else { g.moveTo(-2.3, 0); g.lineTo(-.95, -1); g.lineTo(-.95, -.42); g.lineTo(1.7, -.42); g.lineTo(1.7, .42); g.lineTo(-.95, .42); g.lineTo(-.95, 1); g.closePath(); } };
  go(); g.strokeStyle = INK; g.lineWidth = .8; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = .4; g.stroke(); g.fillStyle = high ? '#8fb4ff' : '#ff5d9e'; g.fill(); if (!high) for (const [w, c] of [[.7, INK], [.34, CREAM]]) line(g, w, c, () => { g.moveTo(-2.2, 1.5); g.lineTo(1.8, 1.5); }); g.restore();
}
function warn(g, S, C, x0, x1, time) {
  const n = K.stage(S, C); if (S.mode !== 'run') return; const edge = x1 - 3 - 3.2, foe = C.w === 4;
  for (const i of C.foes) { const o = C.items[i]; if (o.st == null || o.st !== n || S.got[i] || K.won(S, o.st)) continue; const u = S.x - o.x;
    if (FALLS[o.k]) { const to = LAND[o.k]; if (u < -26 || u > to + 1.6) continue; g.save(); g.globalAlpha = 1 - ease((u - to) / 1.6); target(g, o.x, ground(C, o.x), clamp((u + 26) / (to + 26), 0, 1), K.OPEN[o.k] && !foe); g.restore(); }
    else if (o.k === 'low' || o.k === 'high') { if (u < -40) continue; const hx = o.x - u * .35, v = Math.min(ease((u + 39) / 4), ease((hx - edge - 1) / 3)); if (v > 0) sign(g, edge, ground(C, edge) - (o.k === 'low' ? 1.75 : 5), o.k === 'high', v); } }
}
// Things that happen at a place rather than in the rules: a landing, a sweep setting off, the face coming out. Once each.
const CUE = { fist: [LAND.fist, 'kingthud', .24], crown: [LAND.crown, 'kingthud', .2], shard: [LAND.shard, 'kingshard', .07], face: [-14.6, 'kinglean', 0], low: [-17, 'kingsweep', 0], high: [-17, 'kingsweep', 0] };
function cues(S, C) {
  for (const i of C.foes) { const o = C.items[i], q = CUE[o.k]; if (!q) continue; const u = S.x - o.x, was = M.was[i]; M.was[i] = u; if (was == null || was >= q[0] || u < q[0] || u - was > 3 || S.got[i] || S.mode !== 'run' || K.won(S, o.st)) continue; play(q[1]); if (!T) continue; const y = ground(C, o.x);
    if (o.k === 'shard') T.puff(o.x, y, 6, '#c4d8ff', 5, 3, .2); else if (q[2]) { T.puff(o.x, y, 14, '#fffbb0', 7, 3, .3); T.ring(o.x, y - .4, 4, '#cfc3ff'); T.buzz(10); } if (q[2]) T.shake(q[2]); }
}
const LINE = [
  ['', 'Fists! Jump, and shoot the glow', 'Fists! Fly over, and burn the glow', 'Fists! Jump, and slam on the glow', 'Tap to send back what he throws'],
  ['', 'He leans in! Shoot his face', 'He leans in! Burn his face', 'He leans in! Slam on his face', 'Arms! Jump the low, run under the high'],
  ['', 'His crown falls! Shoot it. Dodge the thorns', 'His crown falls! Burn it. Dodge the thorns', 'His crown falls! Slam it. Dodge the thorns', 'Dodge the thorns. Send the dark back']];
function speak(S, C, time) {
  if (!T || S.mode !== 'run') return; const q = C.king.stages; if (!M.rose && S.x > q[0].lamp - 24) { M.rose = 1; if (S.x < q[0].lamp - 4) T.say('He wears every lamp he ever put out', 2.8); }
  const n = K.stage(S, C); if (n < 0) { M.said = -1; return; } if (n === M.said || K.won(S, n) || S.x < q[n].x0 + 3 || time - M.lost < 3.4) return; M.said = n; T.say(LINE[n][C.w], 3.4);
}

const back = Art.ground; Art.ground = function (g, C, S, x0, x1, time, only) { back.apply(this, arguments); if (C && C.king && C.king.stages && S && S.got && only == null) behind(g, S, C, x0, x1, time); };
const draw = A.draw; A.draw = (g, S, C, x0, x1, time) => {
  if (!C.king) return draw(g, S, C, x0, x1, time); fresh(S, C); const palms = []; for (const i of C.foes) { const o = C.items[i]; if (o.k !== 'palm') continue; o.tell = 0; if (!K.at(S, C, o)) continue; const bs = A.Glass.balls(S, C, o, i); for (const b of bs) if (!b.live) o.tell = Math.max(o.tell, 1 - (b.d - b.from) / 6); palms.push(bs); }
  cues(S, C); speak(S, C, time); warn(g, S, C, x0, x1, time); draw(g, S, C, x0, x1, time); for (const bs of palms) for (const b of bs) if (b.live) A.ball(g, b.x, b.y, time);
  const n = K.stage(S, C); if (n >= 0 && !K.won(S, n) && M.top) { const need = C.king.stages[n].need; A.King.marks(g, M.top[0], M.top[1], need - K.struck(S, C, n), need); }
};
// For pictures elsewhere: the King standing at 0, 0, about 11 units tall, with lit of his six lamps lit in pairs, and the small one he was.
K.figure = (g, lit = 0, more) => { const foes = {}; for (let n = 0; n < lit; n++) { foes['won' + n] = 1; foes['wont' + n] = 0; } g.save(); king(g, { t: 99, foes }, 1.3, Object.assign({ m: 0, mood: 0, hurt: false, back: 0, nod: 0, lift: .5, lean: 0, left: null, right: null, free: 0, face: 1, crown: 1 }, more)); g.restore(); };
K.little = (g, time = .4) => small(g, null, 0, 0, time, 1);
K.marks = (g, x, y, left, all) => { g.save(); g.translate(x, y); g.scale(1.35, 1.35); A.marks(g, 0, 0, left, all); g.restore(); };

const on = A.on; A.on = (e, S, C, t) => {
  T = t; if (!C.king) return on(e, S, C, t); fresh(S, C); const [k, i, p] = e, now = t.time();
  switch (k) {
    case 'shard': t.puff(p.x, p.y, 14, '#c4d8ff', 8, 2, .28); t.ring(p.x, p.y, 3.5, '#8fb4ff'); t.play('glance'); t.buzz(10); return;
    case 'armheld': t.play('lost'); t.puff(S.x, S.y - 1.4, 14, A.KIND[i].col, 7, 3, .3); t.shake(.2); t.note(`${A.KIND[i].name} holds on`, A.KIND[i].col); t.buzz(20); return;
    case 'kinghit': { M.hit = now; const o = C.items[i]; if (o.k === 'palm') A.jolt(i, now); else A.gone({ x: p.x, y: p.y, r: FOE[o.k].r, t: now }); t.puff(p.x, p.y, 26, LIGHT, 10, 2, .36); t.ring(p.x, p.y, 8, LIGHT); t.shake(.28); t.punch(.6); t.buzz(24); t.play('kinghit', p.n); if (p.n < p.need) t.note(`${p.need - p.n} more!`, LIGHT); return; }
    case 'kingstage': { M.hit = now; const [x, y] = M.top || [S.x + AHEAD, p.y - 6]; t.ring(x, y + 2, 13, LIGHT); t.ring(x, y + 2, 7, '#ffffff'); t.puff(x, y + 2, 44, LIGHT, 12, 2, .42); t.shake(.5); t.punch(1.1); t.buzz([30, 30, 60]); t.play('kingwon', p.st + 1); t.say(p.st ? 'Two thirds of his crown are lit again' : 'One third of his crown is lit again', 3.2); return; }
    case 'kingdown': { const [x, y] = M.top || [S.x + AHEAD, p.y - 6]; t.ring(x, y + 6, 20, LIGHT); t.ring(x, y + 6, 12, '#ffffff'); t.puff(x, y + 6, 70, LIGHT, 15, 3, .46); t.shake(.6); t.punch(1.5); t.buzz([40, 30, 40, 30, 90]); t.play('kingdown'); t.say('Somebody small was in there all along', 4.2); return; }
    case 'kinglost': M.lost = now; M.said = -1; t.play('kingback'); t.puff(S.x, S.y - 1.2, 14, '#cfc3ff', 5, 2, .3); t.buzz(20); t.say(p.kept > 0 ? 'Back at the lamp. His bruises stay' : p.why === 'out' ? 'Out of road. Back at the lamp' : 'Out of light. Back at the lamp', 3); return;
  }
  on(e, S, C, t);
};

// ---- sounds
const Q = root.Sound && root.Sound.armsKit; if (!Q) return; const { FX, LEVEL, chime, note, glide, rush } = Q; Object.assign(LEVEL, { kingthud: .34, kingshard: .26, kingsweep: .28, kinglean: .3, kinghit: .34, kingwon: .3, kingdown: .3, kingback: .28 });
FX.kingthud = t => { glide('sine', 130, 40, t, .42, .85, .002, .2); glide('triangle', 210, 70, t, .14, .3, .002, .1); rush(t, .26, .42, .002, [900, 180], .6); };
FX.kingshard = t => { [2900, 3720, 4650].forEach((f, i) => chime(f, t + i * .022, .16, .13 - i * .02)); glide('sine', 190, 80, t, .12, .4, .002, .08); rush(t, .08, .22, .001, [6200, 3400], 1.2); };
FX.kingsweep = t => { rush(t, 1.05, .42, .5, [260, 900, 320], .9); glide('sine', 92, 62, t, .9, .22, .35); };
FX.kinglean = t => { glide('sawtooth', 62, 98, t, .75, .3, .22, .5, 420); glide('sawtooth', 65.5, 103, t, .75, .22, .22, .5, 420); rush(t, .7, .18, .35, [300, 760], 1.2); };
FX.kinghit = (t, n) => { glide('sine', 170, 55, t, .3, .7, .002, .16); rush(t, .16, .4, .001, [2600, 600], .8); chime(note(2 + n, t), t + .02, .5, .3); chime(note(4 + n, t), t + .08, .5, .2); glide('sawtooth', 240, 120, t + .03, .32, .14, .02, .28, 800); };
FX.kingwon = (t, n) => { FX.thunder(t); for (let i = 0; i < 6; i++) chime(note(i + n, t), t + .12 + i * .075, .9, .24 - i * .015); glide('sawtooth', 220, 58, t, 1, .13, .03, .9, 800); rush(t + .1, .8, .14, .4, [700, 4200], .7); };
// The whole chord, low to high, held warm, then two small notes for the small one.
FX.kingdown = t => { FX.thunder(t); for (let i = 0; i < 4; i++) { const f = note(i, t) / 2; glide('triangle', f, f, t + .1, 2.6, .17, .35); glide('sine', f / 2, f / 2, t + .1, 2.6, .14, .3); } for (let i = 0; i < 10; i++) chime(note(i, t), t + .3 + i * .085, 1.2, .22 - i * .01); rush(t, 1.8, .16, .9, [400, 5200], .6); chime(note(7, t), t + 1.75, .3, .2); chime(note(9, t), t + 1.93, .5, .2); };
FX.kingback = t => { [4, 2, 0].forEach((c, i) => { const f = note(c, t) / 2; glide('sine', f, f, t + i * .13, .5, .32, .03); glide('triangle', f, f, t + i * .13, .35, .1, .03); }); rush(t, .7, .1, .3, [900, 300], .6); };
})(globalThis);
