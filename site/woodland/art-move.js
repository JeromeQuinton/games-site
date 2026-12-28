// Art.actor: anyone who moves in real time. Heroes are drawn live with their gear; foes come from kept pictures so a crowd stays cheap.
(function (root) {
'use strict';
const { TAU, INK, ell, mix, clamp, wave, bump, halo, canvas, draw, disc, oval } = root.ArtKit, { WHO, SWING, RARE, norm, rigNow, hero } = root.ArtGear, { CAST } = root.ArtCast;
const SAME = { owl: 'owlet', ferryman: 'ferrywoman' }, BIG = { stag: 1.3, starter: 1.35, bell: 1.35, engine: 1.4, root: 1.45 }, LOOP = TAU / 2.4, STEP = TAU / 12;
const OLD = { run: 'walk', windup: 'ready', swing1: 'attack', swing2: 'attack', swing3: 'attack', cast: 'cast', shoot: 'attack', dodge: 'walk', hurt: 'hit', stun: 'hit', fall: 'down', cheer: 'cheer', idle: 'idle', drum: 'idle', guard: 'brace', shiver: 'idle', hug: 'cheer', sit: 'idle', fly: 'down' };
const COUNT = { idle: 6, run: 8, windup: 5, swing1: 9, swing2: 9, swing3: 9, cast: 7, shoot: 7, dodge: 8, hurt: 4, stun: 6, fall: 7, cheer: 8, drum: 8, guard: 1, shiver: 6, hug: 7, sit: 4, fly: 13 }, LOOPS = { idle: LOOP, run: STEP, stun: TAU / 2.5, cheer: TAU / 7, drum: TAU / 12, shiver: TAU / 48 };
for (const id of ['stag', 'starter', 'bell', 'engine', 'root']) BIG[id + '-calm'] = BIG[id];
const kept = new Map(); let px = 0; const LIMIT = 26e6;
// One kept picture. BOX is width, height, and where the feet are, in figure units.
const BOX = { pedlar: [300, 230, 150, 192], peddler: [300, 230, 150, 192], stag: [460, 420, 200, 350], bell: [340, 340, 170, 285], engine: [360, 340, 170, 285], root: [380, 360, 190, 300], starter: [320, 280, 160, 225] }, MID = [204, 186, 90, 152], LYING = [250, 170, 172, 130], boxOf = (type, act) => BOX[type] || (act === 'fall' ? LYING : MID);
// A named foe wears something, so its picture has more room round it: left, above, right, below.
const wide = new Map(), MORE = [42, 78, 64, 14], FELL = [92, 104, 56, 40]; function roomOf(type, act) { const key = type + (act === 'fall' ? '/' : ''); let b = wide.get(key); if (!b) { const [w, h, x, y] = boxOf(type, act), q = act === 'fall' ? FELL : MORE; wide.set(key, b = [w + q[0] + q[2], h + q[1] + q[3], x + q[0], y + q[1]]); } return b; }
// A thin pale edge outside the ink, so a dark foe stands clear of dark ground on a small screen. Made once, with the picture.
const pad = canvas(1, 1), RIM = '#f3ead0', ROUND = [[1, 0], [-.5, .87], [-.5, -.87]];
function copy(c, tint) {
  const w = c.width, h = c.height, a = pad.getContext('2d'); if (pad.width < w || pad.height < h) { pad.width = Math.max(w, pad.width); pad.height = Math.max(h, pad.height); }
  a.save(); a.beginPath(); a.rect(0, 0, w, h); a.clip(); a.clearRect(0, 0, w, h); a.drawImage(c, 0, 0); if (tint) { a.globalCompositeOperation = 'source-in'; a.fillStyle = tint; a.fillRect(0, 0, w, h); } a.restore();
}
function rim(c, d, hot) {
  copy(c, hot ? '#fffdf2' : RIM); const w = c.width, h = c.height, g = c.getContext('2d'), z = Math.max(1, (hot ? 5 : 3.4) * d); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = hot ? 1 : .55; for (const [x, y] of ROUND) g.drawImage(pad, 0, 0, w, h, Math.round(x * z), Math.round(y * z), w, h); g.restore();
}
// How each foe winds up, told by its outline alone. u goes 0 to 1 and holds. Each sets its limbs in r and may turn, stretch or shift the whole figure about its feet: [turn, wide, tall, x, y].
const WIND = {
  husk(r, u) { r.la = 1.35 * u; r.ra = -1.6 * u; r.x = -8 * u; r.lean = -.14 * u; r.sq = 1 + .12 * u; }, // both claws up
  prefect(r, u) { r.la = -.3 * u; r.ra = -2.3 * u; r.lean = -.2 * u; r.sq = 1 + .06 * u; }, // one ruler up
  mite(r, u) { r.sq = 1; r.lean = .1 * u; r.la = r.ra = 0; return [0, 1 + .2 * u, 1 - .36 * u, -2 * u, 0]; }, // flat as a bun
  beetle(r, u) { r.ra = 3.5 * u; r.lean = .1 * u; r.x = -24 * u; r.sq = 1 - .1 * u; }, // the umbrella comes down level, like a lance
  magpie(r, u) { r.tail = 1.5 * u; r.la = 2.7 * u; r.lean = .3 * u; r.x = -14 * u; r.sq = 1 - .1 * u; r.head = -.15 * u; }, // tail and wing up, beak aimed
  wasp(r, u) { r.lean = -.95 * u; r.y = -24 * u; r.x = -14 * u; }, // up, with the sting tucked under
  jumper(r, u) { r.sq = 1 - .1 * u; r.lean = -.68 * u; r.head = .72 * u; r.x = 14 * u; r.y = -15 * u; }, // bent back like a bow
  eel(r, u) { r.sq = 1; r.lean = 0; r.x = -4 * u; r.head = -.25 * u; return [0, 1 + .22 * u, 1 - .4 * u, 0, 0]; }, // coiled down
  mole(r, u) { r.la = 1.4 * u; r.ra = -1.45 * u; r.lean = -.06 * u; r.x = -4 * u; r.sq = 1 + .12 * u; }, // paws up, ready to dive
  'looking-glass'(r, u) { r.sq = 1 + .05 * u; r.lean = -.4 * u; r.x = 6 * u; r.la = -.8 * u; r.ra = 1.5 * u; }, // tips right back
  twins(r, u) { r.ra = -1.9 * u; r.la = -1.2 * u; r.lean = -.36 * u; r.sq = 1 - .08 * u; }, // reel over the shoulder
  snail(r, u) { r.lean = 0; r.sq = 1; r.x = 0; r.head = .3 * u; }, // the shell goes up: see CAST.snail
  drummer(r, u) { r.x = 0; r.lean = -.1 * u; r.sq = 1 - .05 * u; }, // both sticks up: see CAST.drummer
  porter(r, u) { r.la = 3 * u; r.ra = -2.5 * u; r.lean = -.1 * u; r.x = -4 * u; r.sq = 1 + .1 * u; }, // both slabs overhead
  finch(r, u) { r.lean = -.32 * u; r.y = -16 * u; r.sq = 1 + .06 * u; r.tail = -.5 * u; }, // up on both wings, bucket back
  clerk(r, u) { r.ra = -2 * u; r.la = -.5 * u; r.lean = -.2 * u; r.sq = 1 + .04 * u; }, // the stamp goes up
  filer(r, u) { r.ra = -2.75 * u; r.la = -.4 * u; r.lean = -.22 * u; r.sq = 1; },
  chandelier(r, u) { r.lean = -.62 * u; r.x = -16 * u; r.y = -12 * u; }, // swings back as if somebody let go of it
  clinker(r, u) { r.sq = 1 - .2 * u; r.lean = -.12 * u; return [0, 1 + .1 * u, 1, 0, 0]; },
  spitter(r, u) { return [-.12 * u, 1 + .06 * u, 1, 2 * u, 0]; }, // cheeks full
  crust(r, u) { r.lean = -.3 * u; r.sq = 1 - .1 * u; },
  knight(r, u) { r.arm = -.35 - 2 * u; r.wep = .42 - .2 * u; r.lean = -.36 * u; r.x = 4 * u; r.sq = 1 + .06 * u; r.la = -1 * u; r.rl = -.5 * u; }, // sword straight up
  'bun-baker'(r, u) { r.sq = 1; return [-.36 * u, 1, 1 + .1 * u, 8 * u, 2 * u]; },
  starter(r, u) { r.la = 3.4 * u; r.ra = -2.9 * u; r.lean = -.06 * u; r.x = 0; r.sq = 1; return [0, 1 - .12 * u, 1 + .3 * u, 0, 0]; }, // rises, as dough does
  stag(r, u) { r.head = .8 * u; r.lean = .22 * u; r.x = -22 * u; r.y = 0; }, // antlers down, one hoof up
  engine(r, u) { r.lean = 0; return [-.32 * u, 1, 1 + .05 * u, -6 * u, -10 * u]; }, // rears off its front wheels
  root(r, u) { return [0, 1 + .05 * u, 1 - .1 * u, 0, 0]; }
};
// The last picture of a wind-up is struck bright, for the last eighth of it: now. The biggest are struck less, so nothing large glares.
function strike(c, big) {
  const w = c.width, h = c.height, g = c.getContext('2d'); copy(c); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color-dodge'; g.fillStyle = big ? '#524b42' : '#7a7064'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(pad, 0, 0, w, h, 0, 0, w, h); g.restore();
}
function picture(type, act, f, back, d, white, carry = false, named = -1) {
  const key = type + act + f + (back ? 'b' : '') + (white ? 'w' : '') + (carry ? 'c' : '') + (named >= 0 ? 'n' + named + '/' : '') + d; let c = kept.get(key); if (c) { return c; }
  const n = count(type, act), loop = LOOPS[act], p = loop ? 0 : n > 1 ? f / (n - 1) : 0, t = loop ? f / n * loop : .9, r = rigNow(act === 'drum' ? 'idle' : act, p, t), fig = CAST[type]; r.cast = r.cast || 0; r.blink = act === 'idle' && f === 4 && type.length % 2 === 0; if (act === 'idle') r.blink = false; const ready = act === 'windup', turn = ready && WIND[type] ? WIND[type](r, 1 - (1 - p) ** 3) : null, now = ready && f === n - 1 && !white;
  const B = named >= 0 ? roomOf(type, act) : boxOf(type, act); c = canvas(B[0] * d, B[1] * d); const g = c.getContext('2d'); g.scale(d, d); g.translate(B[2], B[3]); if (turn) { g.translate(turn[3], turn[4]); g.rotate(turn[0]); g.scale(turn[1], turn[2]); } const args = { t: act === 'run' ? f / n * TAU / 9 * 2 : t, pose: OLD[act], p, type, act, carry };
  draw(g, k => { k.back = back; if (named >= 0) root.ArtWild.dress(k, named, type, fig, r, args); else fig(k, { ...r }, args); k.back = false; }, white ? '#fff8e8' : null, 9); if (now) strike(c, BIG[type]); if (!white && !(root.Art.lite > 1)) rim(c, d, now);
  px += c.width * c.height; kept.set(key, c); if (px > LIMIT) for (const [q, v] of kept) { if (q === key) break; kept.delete(q); px -= v.width * v.height; if (px < LIMIT * .75) break; } return c;
}
// ---- what a hero was doing a moment ago. Poses slide into each other instead of jumping, and cloth, tail and ears lag behind and swing past. Looks only.
const was = new Map(), GLIDE = ['arm', 'wep', 'lean', 'x', 'sq', 'la', 'll', 'rl', 'head', 'hy', 'ox', 'oy', 'or'], LOOSE = { tail: [15, 11, 1.1], cape: [12, 9, 1.35], ear: [24, 17, .7] }, FREE = { dodge: 1, fall: 1 };
const wound = (id, p, t) => { const s = was.get(id); return p > .06 ? p : s && s.act === 'windup' && t >= s.t && t - s.t < .12 ? clamp((t - s.since) / .5) : p; };
function moving(id, act, p, t, face, r) {
  let s = was.get(id); const dt = s ? t - s.t : -1; for (const n of GLIDE) if (r[n] === undefined) r[n] = n === 'ox' ? (r.swing || 0) * -5 : 0;
  if (!s || dt < 0 || dt > .12) { was.set(id, { t, act, p, since: t, face, rolled: act === 'dodge' ? t : -9, from: null, now: { ...r }, v: { tail: 0, cape: 0, ear: 0 }, at: { tail: r.tail, cape: r.cape, ear: r.ear } }); r.tailTip = r.capeTip = 0; return r; }
  if (act !== s.act || p < s.p - .3 && act.startsWith('swing')) { s.from = FREE[act] || FREE[s.act] ? null : s.now; s.act = act; s.since = t; if (s.from) { s.gap = {}; for (const n of GLIDE) s.gap[n] = s.from[n] - r[n]; } }
  if (act === 'dodge') s.rolled = t; s.p = p; const age = t - s.since;
  if (s.from && age < .075) { const u = (1 - age / .075) ** 2; for (const n of GLIDE) r[n] += s.gap[n] * u; }
  const after = t - s.rolled; if (after > 0 && after < .3 && (act === 'idle' || act === 'run' || act === 'guard')) { const u = 1 - after / .3, q = u * u, on = act === 'run' ? .5 : 1; r.sq -= (.2 * q - .07 * bump(clamp(after / .3 * 1.5 - .4))) * on; r.x += 9 * q * on; r.lean -= .2 * q * on; r.head += .13 * q; if (act !== 'run') { r.ll += .55 * q; r.rl -= .55 * q; } r.la += .7 * q; }
  if (face !== s.face) { s.face = face; s.v.tail -= 7; s.v.cape -= 5; }
  if (dt > 0) for (let left = dt; left > 0; left -= .02) { const h = Math.min(.02, left); for (const n in LOOSE) { const [w, c] = LOOSE[n]; s.v[n] += ((r[n] - s.at[n]) * w * w - s.v[n] * c) * h; s.at[n] += s.v[n] * h; } }
  s.now = { ...r }; s.t = t; for (const n in LOOSE) r[n] = clamp(s.at[n], -LOOSE[n][2], LOOSE[n][2]); r.tailTip = clamp(s.v.tail * -.075, -.65, .65); r.capeTip = clamp(s.v.cape * -.07, -.6, .6); return r;
}
// A hero's own sweep: a thin quick cut, a rising ribbon, then a broad one that ends in dust. All stop at the reach they always had.
const LINE = { swing1: [94, 30, 1, .62], swing2: [94, 40, 1, .7], swing3: [112, 48, 1.05, .95] };
function sweep(g, r, tint) {
  const [act, hit, a, from, to] = r.trail, [R, w, tall, long] = LINE[act], end = from + (to - from) * hit, start = from + (to - from) * clamp(hit - long * a), n = 12; g.save(); g.translate(12, -36 + r.y * .75); g.scale(1, .86 * tall); g.globalAlpha *= Math.min(1, a * 1.3);
  const band = (q, w, c, al) => { g.globalAlpha *= al; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const an = start + (end - start) * i / n - Math.PI / 2; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } for (let i = n; i >= 0; i--) { const u = i / n, an = start + (end - start) * u - Math.PI / 2, z = q - w * a * Math.sin(Math.min(1, u * 1.12) * Math.PI * .62); g.lineTo(Math.cos(an) * z, Math.sin(an) * z); } g.fill(); g.globalAlpha /= al; };
  band(R + 4, w + 8, INK, .28); band(R, w, tint, .8); band(R - 3, w * .5, '#ffffff', .95); g.restore();
  if (r.slam > .02) { const u = 1 - r.slam; g.save(); g.globalAlpha *= Math.min(1, r.slam * 1.6); for (const [x, y, s] of [[58, -3, 10], [82, 1, 8], [36, 2, 7], [100, -5, 5]]) { const px = x + (x - 62) * u * .7, py = y - u * 13; disc(g, px, py, s * (.7 + u * .6) + 2, 'rgba(15,40,44,.45)'); disc(g, px, py, s * (.7 + u * .6), '#f3ead0'); } g.restore(); }
}
// The sweep a weapon leaves behind it, brightest at the blade.
function trail(g, r, tint) {
  const [act, hit, a, from, to, hero] = r.trail; if (a <= 0 || hit <= 0) return; if (hero) return sweep(g, r, tint); const end = from + (to - from) * hit, start = from + (to - from) * clamp(hit * 1.0 - .82 + (1 - a) * -.1 + (hit < .8 ? 0 : 0)), dir = to > from ? 1 : -1, R = act === 'swing3' ? 112 : 94; g.save(); g.translate(12, -36); g.scale(1, .86); g.globalAlpha *= a;
  const band = (q, w, c, al) => { g.globalAlpha = al * a; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, an = start + (end - start) * u - Math.PI / 2; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } for (let i = 14; i >= 0; i--) { const u = i / 14, an = start + (end - start) * u - Math.PI / 2, z = q - w * Math.pow(u, .8); g.lineTo(Math.cos(an) * z, Math.sin(an) * z); } g.fill(); };
  band(R + 4, 52, INK, .28); band(R, 46, tint, .8); band(R - 3, 24, '#ffffff', .95); g.restore();
}
const bolt = (g, x, y, s, q) => { g.beginPath(); g.moveTo(x, y); for (let i = 1; i < 5; i++) g.lineTo(x + wave(q * 7 + i * 4.1) * s * .3, y + i * s / 4); g.stroke(); };
const STATUS = {
  wet(g, t, H) { for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i * .27) % 1; g.globalAlpha *= 1; g.fillStyle = INK; g.beginPath(); g.ellipse(-24 + i * 16, -H * .8 + u * H * .75, 5, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#7fe0ff'; g.beginPath(); g.ellipse(-24 + i * 16, -H * .8 + u * H * .75, 3, 5, 0, 0, TAU); g.fill(); } },
  ice(g, t, H) { g.lineJoin = 'round'; const d = new Path2D(`M-40 4L-46 ${-H * .5}L-26 ${-H * .98}L2 ${-H * 1.12}L30 ${-H * .94}L46 ${-H * .45}L40 4Z`); g.fillStyle = 'rgba(150,225,255,.5)'; g.fill(d); g.strokeStyle = '#e9fdff'; g.lineWidth = 5; g.stroke(d); g.lineWidth = 3; g.beginPath(); g.moveTo(-28, -H * .3); g.lineTo(-20, -H * .8); g.moveTo(14, -H * .92); g.lineTo(26, -H * .6); g.stroke(); },
  fire(g, t, H) { halo(g, 0, -H * .4, 70, '#ff8a2a', .6, true); for (const [x, y, s] of [[-24, 0, 34], [22, 2, 36], [0, 4, 44], [-12, -H * .55, 26], [16, -H * .5, 24]]) root.ArtBoard.flame(g, x, y, s, t + x); },
  spark(g, t, H) { halo(g, 0, -H * .5, 62, '#ffe45a', .5, true); for (const [c, w] of [[INK, 8], ['#ffe45a', 4.5], ['#ffffff', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; const q = Math.floor(t * 14); bolt(g, -26, -H * .9, H * .7, q); bolt(g, 22, -H * .8, H * .65, q + 3); } },
  stun(g, t, H) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; g.save(); g.translate(Math.cos(a) * 32, -H - 10 + Math.sin(a) * 9); g.fillStyle = INK; root.ArtBoard.star(g, 0, 0, 14, INK); root.ArtBoard.star(g, 0, 0, 10, '#ffe27a'); g.restore(); } },
  held(g, t) { for (const [c, w] of [[INK, 12], ['#4fae4a', 7], ['#b9f07a', 2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 40, 6); g.quadraticCurveTo(s * 44, -30 + wave(t * 4) * 3, s * 8, -26); g.moveTo(s * 20, 8); g.quadraticCurveTo(s * 34, -14, -s * 12, -8); } g.stroke(); } }
};
STATUS.burn = STATUS.fire; STATUS.freeze = STATUS.frozen = STATUS.ice; STATUS.shock = STATUS.spark; STATUS.sleep = (g, t, H) => { g.font = '700 30px Fraunces, serif'; g.textAlign = 'center'; for (let i = 0; i < 2; i++) { const u = (t * .5 + i * .5) % 1; g.globalAlpha = bump(u); g.lineWidth = 7; g.strokeStyle = INK; g.strokeText('z', 24 + u * 16, -H - u * 30); g.fillStyle = '#d9c8ff'; g.fillText('z', 24 + u * 16, -H - u * 30); } };
const TALL = { mite: 74, beetle: 72, finch: 60, spore: 78, eel: 90, stag: 150, starter: 100, clinker: 66 };
for (const id of ['stag', 'starter', 'bell', 'engine', 'root']) { BOX[id + '-calm'] = BOX[id]; if (TALL[id]) TALL[id + '-calm'] = TALL[id]; }
const FINE = { straw: { hurt: 10 } }; FINE['straw-swinger'] = { hurt: 10, windup: 8, swing1: 12 }; FINE['straw-thrower'] = { hurt: 10, windup: 8, shoot: 10 }; const count = (type, act) => FINE[type] && FINE[type][act] || COUNT[act];
for (const id of ['straw', 'straw-swinger', 'straw-thrower']) TALL[id] = 104;
for (const id of ['magpie', 'looking-glass', 'jumper', 'filer', 'straw', 'straw-swinger', 'straw-thrower']) BOX[id] = [300, 235, 175, 168];
function actor(g, type, x, y, size, o = {}) {
  type = SAME[type] || type; const H = WHO[type], F = CAST[type]; if (!H && !F) return false; const t = o.t || 0, act = o.drumming && (o.act === 'idle' || o.act === 'run' || !o.act) && type === 'drummer' ? 'drum' : COUNT[o.act] ? o.act : 'idle', live = root.ArtFoes ? root.ArtFoes.LIVE : null, under = type === 'mole' ? clamp(+o.under || 0) : 0, carry = !!o.carrying, p = clamp(o.p === undefined ? 0 : o.p), face = o.face === -1 ? -1 : 1, a = o.alpha === undefined ? 1 : o.alpha, z = size / 100 * (BIG[type] || 1); if (a <= 0) return;
  const tall = TALL[type] || 96, gear = o.gear ? { ...o.gear, head: o.gear.head || o.gear.hat, body: o.gear.body || o.gear.coat } : o.gear; g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha *= a;
  const air = act === 'dodge' ? bump(p) : 0; oval(g, H && was.has(type) ? face * was.get(type).now.x * .8 : 0, 1, (type === 'stag' || type === 'starter' ? 56 : tall < 50 ? 15 : 33) * (1 - air * .25), tall < 50 ? 5 : 10, 'rgba(6,16,24,.42)');
  if (o.elite) { const c = typeof o.elite === 'string' && o.elite[0] === '#' ? o.elite : '#ffb347'; halo(g, 0, -tall * .45, tall * 1.05, c, .5 + wave(t * 4) * .1, true); g.strokeStyle = c; g.lineWidth = 4; g.setLineDash([16, 9]); g.lineDashOffset = -t * 30; g.beginPath(); g.ellipse(0, 1, 48, 17, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  if (gear && gear.charm && gear.charm.tint && !gear.glow) gear.glow = gear.charm; const glowc = gear && gear.glow && (typeof gear.glow === 'string' ? gear.glow[0] === '#' ? gear.glow : '#ffd35a' : gear.glow.tint || RARE[norm(gear.glow).rarity]); if (glowc) { halo(g, 0, -40, 78, glowc, .42 + wave(t * 3) * .08, true); if (!root.Art.lite) for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; g.globalAlpha = a * bump(u); disc(g, wave(i * 9 + t) * 30, -10 - u * 80, 3, glowc); } g.globalAlpha = a; }
  if (under > 0) { if (under < 1) { g.beginPath(); g.rect(-160, -240, 320, 246); g.save(); g.clip(); g.translate(0, under * 92); } } if (under >= 1) { } else if (H) {
    const r = moving(type, act, p, t, face, rigNow(act, act === 'windup' ? wound(type, p, t) : p, t + (type.length * 1.3), { mood: o.mood || (o.hurt ? 'worried' : 'calm'), who: type })), W = gear && norm(gear.weapon), tint = W && W.tint || (W ? RARE[W.rarity] : type === 'kit' ? '#ffc05a' : type === 'purl' ? '#d08aff' : '#bff4ff');
    g.save(); g.scale(face, 1); if (act === 'dodge') { g.globalAlpha = a * .5 * bump(p); for (let i = 0; i < 3; i++) { g.fillStyle = '#eafcff'; g.beginPath(); g.roundRect(-100 - i * 14, -22 - i * 22, 60, 6, 3); g.fill(); } g.globalAlpha = a; }
    if (o.back && r.trail) trail(g, r, tint); draw(g, k => hero(k, r, type, { t, gear, back: o.back }), null, 9); if (!o.back && r.trail) trail(g, r, tint); if (o.full && live && root.ArtFoes.FULL[type] && act !== 'fall' && act !== 'dodge') { g.save(); root.ArtFoes.FULL[type](g, t, r); g.restore(); } if (o.flash > 0) { g.globalAlpha = a * clamp(o.flash) * .4; draw(g, k => hero(k, r, type, { t, gear, back: o.back }), '#fff8e8', 9); } g.restore();
  } else {
    const n = count(type, act), loop = LOOPS[act], f = loop ? Math.floor(((t + (o.seed || 0) * .37) / loop % 1 + 1) % 1 * n) : Math.min(n - 1, Math.round(p * (n - 1))), m = g.getTransform(), d = Math.min(3, Math.max(.4, Math.ceil(Math.hypot(m.a, m.b) * 5) / 5)), back = !!o.back; g.save(); g.scale(face, 1);
    if (act === 'windup') { halo(g, 6, -tall * .55, tall * .8, '#ff4a3a', .75 * p); }
    const nm = root.ArtWild ? root.ArtWild.kind(o.named) : -1, B = nm >= 0 ? roomOf(type, act) : boxOf(type, act); g.drawImage(picture(type, act, f, back, d, false, carry, nm), -B[2], -B[3], B[0], B[1]); if (o.flash > 0) { g.globalAlpha = a * clamp(o.flash) * .7; g.drawImage(picture(type, act, f, back, d, true, carry, nm), -B[2], -B[3], B[0], B[1]); } g.restore();
  }
  if (under > 0 && under < 1) g.restore(); g.globalAlpha = a; if (live) { if (under) live.mole(g, t, under); if (act === 'drum') live.drummer(g, t); if (type === 'snail' && o.domed) live.snail(g, t, (o.domed === true ? 2.3 : o.domed) * 52 / z); } for (const s of o.status || []) if (STATUS[s]) { g.save(); STATUS[s](g, t, tall); g.restore(); } g.restore();
}
Object.assign(root.Art = root.Art || {}, { actor }); root.ArtMove = { picture, STATUS, kept, TALL, BOX, BIG, COUNT, OLD, FINE, roomOf };
})(typeof window === 'undefined' ? globalThis : window);
