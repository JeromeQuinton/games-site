// Weight: boulders that gather speed, stones that crack before they break, slams that land hard, and mates who brace. Drawing only: nothing here touches the rules.
// All of its dust and rubble is painted behind the climbers and keeps clear of the red marks. In a crowd (see clear.js) there is less of it.
(function (root) {
const C = root.Carved, A = root.Art, { W, H } = root.Scene, TAU = Math.PI * 2, INK = C.INK, Z = 1.32;   // Z: how large the game draws a stone
let puffs = [], chips = [], shards = [], rings = [], thumps = [], spots = [], calm = false, now = 0, heat = 0, bank = .17, tone = '#cdbf9f';
const MOST = { puffs: 40, chips: 44, shards: 36 }, CROWDED = { puffs: 16, chips: 16, shards: 18 }, busy = () => root.Clear && root.Clear.on, room = (list, k) => list.length < (busy() ? CROWDED : MOST)[k], some = n => Math.ceil(n * (calm ? .34 : busy() ? .5 : 1));
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- pictures, painted once ----------
let shelf = new Map(); if (root.document) document.addEventListener('repaint', () => { shelf = new Map(); });
// "k" is how many dots to a unit. The box is [left, top, width, height] around 0,0.
function pic(key, [l, t, w, h], k, paint) { let p = shelf.get(key); if (!p) { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'); q.scale(k, k); q.translate(-l, -t); paint(q); p = { c, l, t, w, h }; shelf.set(key, p); } return p; }
const lay = (x, p, X = 0, Y = 0, z = 1) => x.drawImage(p.c, X + p.l * z, Y + p.t * z, p.w * z, p.h * z);
// A curl of dust in the carved style: a dark rim, a body, and light from the top left.
const PUFF = [[[-7, 2, 6], [0, -3, 8], [8, 1, 6.5], [1, 4, 7]], [[-8, 0, 7], [1, 2, 7], [7, -3, 6], [-1, -5, 5.5]], [[-5, -3, 7], [5, -2, 7.5], [-9, 4, 4.5], [9, 4, 5], [0, 4, 6]]];
const puff = n => pic('puff' + n + tone, [-19, -16, 38, 32], 2, q => { const all = (c, d, a, b) => { q.fillStyle = c; for (const [x, y, r] of PUFF[n]) { q.beginPath(); q.arc(x + a, y + b, Math.max(.5, r + d), 0, TAU); q.fill(); } }; all(INK + '90', 1.7, 0, 0); all(C.mix(tone, '#4a3a44', .3), 0, 0, 0); all(tone, -1.1, -.7, -.9); all(C.mix(tone, '#ffffff', .5), -3.4, -1.7, -2); });
const chip = n => pic('chip' + n, [-8, -8, 16, 16], 3, q => C.on(q, 40 + n, () => C.solid(C.lump(0, 0, 5.4, 4.6 + n % 2, 5 + n % 2, .22, n), ['#b9b4a4', '#a08c70', '#d9cbab'][n], 'stone', { cracks: 0, ink: 2 })));
// The streak behind a boulder.
const streak = () => pic('streak', [-10, -100, 20, 100], 1, q => { const G = q.createLinearGradient(0, 0, 0, -100); G.addColorStop(0, '#ffe9b0aa'); G.addColorStop(1, '#ffe9b000'); q.fillStyle = G; q.beginPath(); q.moveTo(-10, 0); q.lineTo(0, -100); q.lineTo(10, 0); q.fill(); });

// ---------- a stone's strength ----------
// 0: whole. 1: a first crack. 2: cracks from side to side and a corner gone. 3: split through, corners gone. "Going" is the last of it, when it rocks.
const AT = [.9, .62, .34], GOING = .17, stageOf = s => { const f = s.hp / s.max; return f >= AT[0] ? 0 : f >= AT[1] ? 1 : f >= AT[2] ? 2 : 3; };
const BOX = [-25, -37, 50, 41];   // a stone, before it is drawn at size Z
const LINES = [
  [[[9, -31], [6.5, -26], [11.5, -21.5], [8.5, -16.5], [13, -11.5]]],
  [[[13, -11.5], [9.5, -6], [12, 0]], [[-19, -9.5], [-14, -13], [-11, -8.5], [-6.5, -4.5], [-8, 0]], [[11.5, -21.5], [16, -19.5], [19, -22]]],
  [[[-14, -13], [-15.5, -18.5], [-10.5, -23], [-12.5, -30]], [[-6.5, -4.5], [0, -2.5], [5, -4.5], [9.5, -6]], [[-10.5, -23], [-4, -21.5], [2, -24.5], [6.5, -26]], [[13, -11.5], [19, -9]]]];
const BITES = [[], [], [[[23, -36], [13, -36], [15, -29.5], [18.5, -28], [19.5, -22.5], [24, -21]]], [[[-24, 4], [-24, -8], [-18, -7], [-15.5, -3], [-11, -1.8], [-10, 4]], [[-15, -37], [-13.5, -30], [-10, -28], [-8, -31], [-6, -37]]]];
const FRAME = [[-32, -50], [-12, -46], [-6, -54], [4, -46], [32, -50], [29, -30], [35, -23], [29, -15], [32, 3], [10, 0], [3, 6], [-8, 0], [-32, 3], [-29, -18], [-35, -26], [-29, -33]];
const trail = (q, p) => { q.beginPath(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); };
function worn(q, look, stage) {
  A.statue(q, { x: 0, y: 0, look, shape: 'step' }, 'me'); q.lineCap = q.lineJoin = 'round'; q.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < stage; i++) for (const p of LINES[i]) { const w = (i === 0 ? 1 : .8) * (1.5 + stage * .45); q.save(); q.translate(1.1, 1); q.strokeStyle = '#fff6e0f0'; q.lineWidth = w + .7; trail(q, p); q.stroke(); q.restore(); q.strokeStyle = '#120c14'; q.lineWidth = w; trail(q, p); q.stroke(); }
  for (let i = 0; i <= stage; i++) for (const p of BITES[i]) { q.globalCompositeOperation = 'destination-out'; trail(q, p); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = '#d9cdb4'; q.lineWidth = 5; trail(q, p); q.stroke(); q.strokeStyle = INK; q.lineWidth = 2.6; trail(q, p); q.stroke(); }
}
const wornPic = (look, stage) => pic(`worn${look}-${stage}-${A.STONES.me.a}@${C.res}`, BOX, C.res, q => worn(q, look, stage));
// The pieces it breaks into, cut from the picture of the stone itself.
const CUT = [[[-25, -37], [-3, -37], [-6, -22], [-12, -15], [-25, -17]], [[10, -17], [25, -22], [25, 4], [9, 4], [13, -7]], [[-6, -22], [10, -17], [13, -7], [9, 4], [-5, 4], [-1, -10]], [[-3, -37], [25, -37], [25, -22], [10, -17], [-6, -22]], [[-25, -17], [-12, -15], [-6, -22], [-1, -10], [-5, 4], [-25, 4]]];
const MID = CUT.map(p => { const x = p.map(o => clamp(o[0], -18, 18)), y = p.map(o => clamp(o[1], -30, 0)); return [x.reduce((a, b) => a + b) / x.length, y.reduce((a, b) => a + b) / y.length]; });
const piece = (look, i) => { const [a, b] = MID[i], xs = CUT[i].map(p => p[0]), ys = CUT[i].map(p => p[1]), l = Math.min(...xs) - 2, t = Math.min(...ys) - 2; return pic(`bit${look}-${i}-${A.STONES.me.a}@${C.res}`, [l - a, t - b, Math.max(...xs) - l + 2, Math.max(...ys) - t + 2], C.res, q => { q.translate(-a, -b); q.save(); trail(q, CUT[i]); q.closePath(); q.clip(); lay(q, wornPic(look, 1)); q.restore(); q.globalCompositeOperation = 'source-atop'; q.lineJoin = 'round'; q.strokeStyle = '#d9cdb4'; q.lineWidth = 2.6; q.stroke(); q.strokeStyle = INK; q.lineWidth = 1.6; q.stroke(); }); };

// ---------- dust and rubble ----------
const dust = (X, Y, vx, vy, r, T = .5, wait = 0) => { if (room(puffs, 'puffs')) puffs.push({ X, Y, vx, vy, r, T, t: -wait, n: Math.random() * 3 | 0 }); };
const rubble = (X, Y, n, v, up, r = 1) => { for (let i = 0; i < n && room(chips, 'chips'); i++) chips.push({ X, Y, vx: rnd(-v, v), vy: -up * rnd(.4, 1), a: rnd(0, 6), w: rnd(-14, 14), r: r * rnd(.6, 1.1), n: i % 3, t: 0 }); };
// Dust rolling out both ways along a ledge.
const roll = (X, Y, n, v, r) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) dust(X + s * (8 + i * 9), Y - rnd(2, 6), s * v * (1 - i / n * .6) * rnd(.8, 1.1), -rnd(4, 26), r * rnd(.75, 1.1), rnd(.4, .62), i * .025); };

const say = (name, a) => { if (root.Sound) root.Sound.play(name, a); }; let rocked = -1;
const stones = new WeakMap(), rocks = new WeakMap(), folk = new WeakMap(), mates = new WeakMap(), aims = new Map(), REST = { turn: 0, w: 1, h: 1, up: 0, shut: false };
root.Weight = {
  set calm(v) { calm = v; }, get heat() { return heat; }, get count() { return { puffs: puffs.length, chips: chips.length, shards: shards.length, rings: rings.length }; }, stageOf, AT, GOING, MOST, CROWDED, REST,
  clear() { puffs = []; chips = []; shards = []; rings = []; thumps = []; spots = []; aims.clear(); heat = 0; bank = .17; },
  // Paints the damaged stones and their pieces for one mate, so none has to be painted in the middle of a fight.
  warm(x, look) { C.scale(x); for (const s of [1, 2, 3]) wornPic(look, s); CUT.forEach((_, i) => piece(look, i)); },
  // The dust, grit and streak every tower shares, in this tower's colour.
  prime(ledge) { tone = C.mix(ledge, '#fff0d4', .62); for (const n of [0, 1, 2]) { puff(n); chip(n); } streak(); },
  step(dt) {
    heat = Math.max(0, heat - dt * 1.1); bank = Math.min(.17, bank + dt * .12); for (const l of [puffs, chips, shards, rings, thumps]) for (const o of l) o.t += dt;
    for (const o of puffs) if (o.t > 0) { o.X += o.vx * dt; o.Y += o.vy * dt; const k = Math.max(0, 1 - dt * 4.5); o.vx *= k; o.vy *= k; } for (const o of chips) { o.X += o.vx * dt; o.Y += o.vy * dt; o.vy += 1150 * dt; o.a += o.w * dt; }
    for (const o of shards) if (o.t > 0) { const y = o.Y; o.X += o.vx * dt; o.Y += o.vy * dt; o.vy += 1300 * dt; o.a += o.w * dt; if (o.X < 14 || o.X > 386) { o.X = clamp(o.X, 14, 386); o.vx *= -.6; }
      if (o.vy > 0 && o.hops < 2) for (const f of o.floors) if (y <= f - 7 && o.Y > f - 7) { o.Y = f - 7; o.vy *= -.3; o.vx = o.vx * .7 + rnd(-50, 50); o.w = -o.w * .7 + rnd(-3, 3); o.hops++; say('chunk', o.hops); dust(o.X, f - 3, rnd(-30, 30), -12, .5, .38); if (o.hops === 1) rubble(o.X, f - 6, 1, 70, 120, .7); break; } }
    puffs = puffs.filter(o => o.t < o.T); chips = chips.filter(o => o.t < 1.1 && o.Y < 14); shards = shards.filter(o => { if (o.Y < 16 && o.t < 2.6) return true; if (o.Y >= 16) say('chunk', 3), dust(o.X, 8, rnd(-40, 40), -14, .6, .4); return false; }); rings = rings.filter(o => o.t < o.T); thumps = thumps.filter(o => o.t < .5);
  },
  // Called once a picture. "marks" are spots that must stay clear: the red marks and who is coming. Works out who is about to be hit.
  look(g, R, t, ledge, marks) {
    const dt = clamp((t - now) / 1000, 0, .1); now = t; tone = C.mix(ledge, '#fff0d4', .62); spots = marks; aims.clear(); if (g.over) return; const brace = (q, n, k, hard) => { if (!q || !q.mate) return; const o = aims.get(q); if (!o || o.n < n) aims.set(q, { n: Math.min(1, n), side: Math.sign(q.c - k.x), hard }); };
    for (const k of g.critters) { if (k.fall || k.rush) continue; if (k.biting) { if (k.at && !k.at.stone) brace(k.at, .7, k, false); continue; }
      if (k.boss && k.aim != null && k.gaze < .85 && k.type !== 'W') for (const { q, safe } of R.marked(g, k)) if (!safe) brace(q, 1.5 * (1 - k.gaze / .85), k, true);
      if (k.type === 'm' || k.to !== null || k.slip > 0 || k.held > 0 || k.push) continue; const r = Math.floor(k.y + .2) + 1, gap = r - .2 - k.y, c = Math.round(k.x); if (gap < .6 && Math.abs(k.x - c) < .3) { const q = R.cell(g, c, r); if (q && q.mate && !q.stone) brace(q, 1.5 * (1 - gap / .6), k, false); } }
    for (const row of g.cells) for (const q of row) if (q && q.mate) { const n = aims.get(q), o = mates.get(q.mate); if (!n && !o) continue; const m = o || { b: 0, side: 0, hard: false }; if (!o) mates.set(q.mate, m); m.b += ((n ? n.n : 0) - m.b) * Math.min(1, dt * (n ? 14 : 9)); if (n) { m.side = n.side; m.hard = n.hard; } else if (m.b < .01) mates.delete(q.mate); }
  },
  // How a mate stands: crouched and wide just before it is hit, then rocking. It lets go of the crouch while it attacks, so its own pose always shows.
  pose(q, X, Y) {
    const m = q.mate, o = mates.get(m), hurt = m.hurt < .55, going = q.stone && q.stone.hp / q.stone.max < GOING; if (!o && !hurt && !going && !thumps.length) return REST;
    const free = m.act < .4 ? clamp((m.act - .15) / .25) : 1, b = o ? o.b * free : 0, u = hurt && !calm ? Math.sin(m.hurt * 25) * Math.exp(-m.hurt * 6.5) * (.35 + .65 * free) : 0; let up = 0; if (!calm) for (const p of thumps) { const d = Math.hypot(X - p.X, Y - p.Y), v = (p.t - d / 900) / .24; if (d > 20 && d < p.r && v > 0 && v < 1) up = Math.max(up, Math.sin(v * Math.PI) * p.k * (1 - d / p.r * .6)); }
    return { turn: u * .2 + (o ? o.side * (o.hard ? .1 : .03) * b : 0) + (going ? this.sway(q.stone) * .8 : 0) + (calm || !o ? 0 : Math.sin(now / 21) * .022 * b * (o.hard ? 1 : .4)), w: 1 + b * .16 + Math.abs(u) * .1, h: 1 - b * (o && o.hard ? .24 : .2) - Math.abs(u) * .1, up, shut: b > (o && o.hard ? .5 : .8) || hurt && m.hurt < .2 && free > .5 };
  },
  // ---------- stones ----------
  sway(s) { if (calm || s.hp / s.max >= GOING) return 0; const beat = now % 1100 / 1000; return Math.sin(s.hurt * 30) * Math.exp(-s.hurt * 3.4) * .1 + (beat < .4 ? Math.sin(beat * 47) * .035 * (1 - beat / .4) : 0); },
  // Draws a stone at 0,0 as worn as it is. "s" is the stone from the rules.
  stone(x, s, X, Y) { root.Poise.stone(x, s, X, Y, now, calm, () => this.worn(x, s, X, Y)); },
  worn(x, s, X, Y) { const n = stageOf(s), was = stones.get(s); if (was !== n) { stones.set(s, n); if (was !== undefined && n > was) { say('crack', n); rubble(X + (n === 2 ? 20 : -16), Y - 34, some(2 + n), 90, 120, .8 + n * .1); dust(X + (n === 2 ? 22 : -18), Y - 30, 0, -10, .6, .45); } } if (s.hp / s.max < GOING && s.hurt < 4) { const turn = Math.floor(now / 1100); if (turn !== rocked) { rocked = turn; say('grind'); } } if (!n) return A.statue(x, { x: 0, y: 0, look: s.look, shape: 'step' }, 'me'); C.scale(x); const p = wornPic(s.look, n); root.Crowd.put(x, p.c, p.l, p.t, p.w, p.h, 1.32); },
  // In words, for the panel of a stone that has been tapped.
  words(s) { const n = stageOf(s); return n ? `${['', 'Cracked', 'Badly cracked', 'Nearly broken'][n]}: ${Math.max(1, Math.round(s.hp / s.max * 100))}% of its strength left.` : ''; },
  // The last warning: a jagged frame and split corners round a stone that is about to go. Drawn over everything, because critters and banners crowd round it.
  last(x, X, Y) {
    const on = calm || now % 320 < 200, j = calm ? 0 : Math.sin(now / 24) * 1.6; x.save(); x.translate(X + j, Y); x.lineJoin = 'round'; for (const [c, w] of [[INK, 9], [on ? '#ffffff' : '#ff9a2e', 4.5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); FRAME.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.stroke(); } x.restore();
  },
  bite(s, X, Y) { if (s && stageOf(s) > 1) rubble(X + rnd(-22, 22), Y - rnd(4, 30), 1, 60, 80, .7); },
  // The stone comes apart. "floors" are the ledges below it, which the pieces knock on their way down.
  smash(x, look, X, Y, floors) { C.scale(x); const n = calm ? 3 : busy() ? 4 : 5; for (let i = 0; i < n && room(shards, 'shards'); i++) { const [a, b] = MID[i]; shards.push({ p: piece(look, i), X: X + a * Z, Y: Y + b * Z, vx: a * rnd(3.5, 6.5) + rnd(-16, 16), vy: -rnd(90, 190) + b * 3, a: 0, w: (a < 0 ? -1 : 1) * rnd(1.5, 6), t: -.02 * i, hops: 0, floors }); } roll(X, Y, some(4), 110, .95); for (let i = 0; i < some(3); i++) dust(X + rnd(-20, 20), Y - rnd(12, 34), rnd(-26, 26), -rnd(10, 40), rnd(.8, 1.15), rnd(.45, .7)); rubble(X, Y - 20, some(7), 170, 240); },
  // ---------- slams ----------
  // How long the fight may stand still. Repeated slams share one small allowance, so a run of them never drags.
  hold(want) { if (calm) return 0; const n = Math.min(want, bank); bank -= n; return n < .012 ? 0 : n; },
  // X and Y are the middle of the stone and "foot" the ledge under it. "far" says how strong this blow is: a slam is 1, and stones that answer grow with each step.
  slam(g, X, Y, foot, reach, far = 1, answer = false) {
    const lead = heat < 1.6; if (!answer) heat = Math.min(4, heat + 1); else heat = Math.min(4, heat + .3); if (!answer) { if (rings.length > 2) rings.shift(); rings.push({ X, Y, r: reach, k: 1 + Math.min(3, heat - 1) * .22, t: 0, T: .46 }); }
    const n = some(answer ? Math.min(4, 1 + far / 2) : lead ? 6 : 4); roll(X, foot, n, answer ? 130 + far * 14 : 250, answer ? .7 + far * .06 : 1.15); rubble(X, foot - 8, some(answer ? 3 : lead ? 9 : 5), 210, 300, answer ? .8 : 1.15); if (thumps.length > 5) thumps.shift(); thumps.push({ X, Y, t: 0, r: answer ? 110 : 190, k: answer ? 4 : 9 });
    // Grit shaken off the ledges close by.
    if (!answer && !calm) for (const row of g.cells) for (const q of row) if (q) { const a = 20 + q.c * W + W / 2, b = -(q.r * H + 10), d = Math.hypot(a - X, b - foot); if (d > 20 && d < reach * 1.1) for (const s of [-1, 1]) if (lead || s > 0) dust(a + s * 27, b + 6, s * 8, 46, .42, .5, d / 700); }
    for (const k of g.critters) if (!k.fall && !k.rush && !k.gone) { const a = 20 + k.x * W + W / 2, d = Math.hypot(a - X, -k.y * H - Y); if (d < reach) this.press(k, k.boss ? .3 : answer ? .7 : 1, d / 1500); }
  },
  press(k, n, wait = 0) { if (!calm) { const o = folk.get(k) || {}; o.at = now + wait * 1000; o.n = n; folk.set(k, o); } },
  // Squashes and stretches a critter: flat as it is struck, long as it flies, flat again when it bounces. Call it where the critter is, before it is turned.
  flex(x, k) {
    if (calm) return; const o = folk.get(k); if (!k.fall) { if (!o) return; const u = (now - o.at) / 1000; if (u < 0) return; if (u > .34) { folk.delete(k); return; } const s = Math.cos(u * 21) * Math.exp(-u * 8) * o.n; x.translate(0, 15 * s * .3); x.scale(1 + s * .3, 1 - s * .3); return; }
    const f = k.fall, big = k.boss ? .4 : 1, p = o || {}; if (!o) folk.set(k, p); if (p.v !== undefined && f.v > p.v + 2) p.hop = now; p.v = f.v; const born = (now - (k.flung ?? now)) / 1000, hop = (now - (p.hop ?? -1e4)) / 1000, flat = Math.max(born < .1 ? 1 - born / .1 : 0, hop < .1 ? .8 * (1 - hop / .1) : 0) * big; if (flat > 0) { x.scale(1 + flat * .42, 1 - flat * .36); return; }
    const vx = f.dx * W, vy = -f.v * H, s = Math.min(.34, Math.hypot(vx, vy) / 2600) * big, a = Math.atan2(vy, vx); x.rotate(a); x.scale(1 + s, 1 - s * .62); x.rotate(-a);
  },
  // ---------- boulders ----------
  // Draws one falling or rolling rock and notices what it runs into. Returns how hard it has just landed, or 0.
  rock(x, b, g, X, Y) {
    const heavy = b.big > 0, z = heavy ? 11 + b.big * 3 : 8, v = b.roll ? 4.6 : b.v; let o = rocks.get(b); if (!o) rocks.set(b, o = { met: {}, X, Y, a: rnd(0, 6), hit: -1e4, born: now, dust: now, down: false }); if (o.down) return 0;
    for (const id in b.met) if (!o.met[id]) { o.met[id] = 1; o.hit = now; const k = g.critters.find(k => k.id === +id); rubble(X, Y + z * .6, some(heavy ? 2 + b.big : 2), heavy ? 130 : 70, heavy ? 190 : 110, heavy ? .75 + b.big * .08 : .5); if (heavy) dust(X, Y + z * .7, rnd(-30, 30), -20, .5 + b.big * .09, .36); if (k && !k.fall) this.press(k, k.boss ? .22 : heavy ? .8 : .4); }
    const dx = X - o.X, dy = Y - o.Y; o.X = X; o.Y = Y; o.a += b.roll ? dx / z : dy / z * (heavy ? .34 : .62) * (b.x > 2 ? 1 : -1);   // it rolls without slipping, and tumbles faster as it falls faster. Small ones spin more freely
    if (!b.roll && b.y > -3 && Y + z > 11) { o.down = true; roll(X, 10, some(heavy ? 1 + Math.min(3, b.big) : 1), heavy ? 70 + b.big * 26 : 40, heavy ? .6 + b.big * .12 : .4); rubble(X, 2, some(heavy ? 3 + b.big : 2), heavy ? 150 : 70, heavy ? 230 : 120, heavy ? .8 + b.big * .08 : .5); return heavy ? b.big : 0; }
    if (b.roll && heavy && !calm && now - o.dust > 90) { o.dust = now; dust(X - b.roll * z, Y + z * .8, -b.roll * 20, -12, .4 + b.big * .07, .34); }
    if (!calm && !b.roll) { const L = Math.min(heavy ? 120 : 70, v * 9); x.drawImage(streak().c, X - z, Y - L, z * 2, L); }
    const u = (now - o.hit) / 1000, q = calm ? 0 : u < .16 ? Math.cos(u * 20) * (1 - u / .16) * (heavy ? .3 : .16) : 0, s = calm || b.roll ? 0 : Math.min(heavy ? .17 : .1, v * .012), grow = calm ? 1 : clamp(.7 + (now - o.born) / 300, .7, 1);
    x.save(); x.translate(X, Y + (b.roll && !calm ? -Math.abs(Math.sin(X / (heavy ? 17 : 11))) * (heavy ? 1.2 : 4) : 0)); x.scale(grow * (1 + q - s * .7), grow * (1 - q + s)); x.rotate(o.a); root.Props.rock(x, z, b.big | 0); x.restore(); return 0;
  },
  // ---------- drawing, behind the climbers ----------
  get busy() { return puffs.length + chips.length + shards.length + rings.length > 0; },
  under(x) {
    if (!this.busy) return; const near = (X, Y) => spots.some(s => Math.abs(s[0] - X) < 26 && Math.abs(s[1] - Y) < 26); x.lineCap = 'butt';
    // The ring is broken slabs of light, as wide as the slam really reaches.
    for (const o of rings) { const u = o.t / o.T, e = 1 - (1 - u) ** 3, r = 22 + (o.r - 22) * e, w = (15 * (1 - u) + 2) * o.k; x.globalAlpha = Math.min(1, (1 - u) * 2) * (calm ? .5 : 1); x.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2 + (i % 3) * .06, b = a + .5; x.moveTo(o.X + Math.cos(a) * r, o.Y + Math.sin(a) * r * H / W); x.ellipse(o.X, o.Y, r, r * H / W, 0, a, b); } x.strokeStyle = INK; x.lineWidth = w + 5; x.stroke(); x.strokeStyle = u < .25 ? '#fff6d8' : '#ffb03b'; x.lineWidth = w; x.stroke(); }
    for (const o of puffs) { if (o.t < 0 || near(o.X, o.Y)) continue; const u = o.t / o.T; x.globalAlpha = Math.min(1, (1 - u) * 1.7) * (calm ? .6 : .92); lay(x, puff(o.n), o.X, o.Y, o.r * (.45 + .75 * (1 - (1 - u) ** 2))); } x.globalAlpha = 1;
    for (const o of shards) { if (near(o.X, o.Y)) continue; x.save(); x.translate(o.X, o.Y); x.rotate(o.a); lay(x, o.p, 0, 0, Z); x.restore(); }
    for (const o of chips) { if (near(o.X, o.Y)) continue; x.save(); x.globalAlpha = Math.min(1, (1.1 - o.t) * 5); x.translate(o.X, o.Y); x.rotate(o.a); lay(x, chip(o.n), 0, 0, o.r); x.restore(); } x.globalAlpha = 1;
  }
};
})(globalThis);
