// Art.actor: anyone who moves in real time. Heroes are drawn live with their gear; foes come from kept pictures so a crowd stays cheap.
(function (root) {
'use strict';
const { TAU, INK, ell, mix, clamp, wave, bump, halo, canvas, draw, disc, oval } = root.ArtKit, { WHO, SWING, RARE, norm, rigNow, hero } = root.ArtGear, { CAST } = root.ArtCast;
const SAME = { owl: 'owlet', ferryman: 'ferrywoman' }, BIG = { stag: 1.3, starter: 1.35, bell: 1.35, engine: 1.4, root: 1.45 }, LOOP = TAU / 2.4, STEP = TAU / 12;
const OLD = { run: 'walk', windup: 'ready', swing1: 'attack', swing2: 'attack', swing3: 'attack', cast: 'cast', shoot: 'attack', dodge: 'walk', hurt: 'hit', stun: 'hit', fall: 'down', cheer: 'cheer', idle: 'idle', drum: 'idle', guard: 'brace', shiver: 'idle', hug: 'cheer', sit: 'idle', fly: 'down' };
const COUNT = { idle: 6, run: 8, windup: 5, swing1: 9, swing2: 9, swing3: 9, cast: 7, shoot: 7, dodge: 8, hurt: 4, stun: 6, fall: 7, cheer: 8, drum: 8, guard: 1, shiver: 6, hug: 7, sit: 4, fly: 13 }, LOOPS = { idle: LOOP, run: STEP, stun: TAU / 2.5, cheer: TAU / 7, drum: TAU / 12, shiver: TAU / 48 };
for (const id of ['stag', 'starter', 'bell', 'engine', 'root']) BIG[id + '-calm'] = BIG[id];
const kept = new Map(); let px = 0; const LIMIT = 26e6;
// How finely to paint a kept picture. In the wood it goes by the foe's own size, not by how far the camera leans in or how it is squashed this instant, or every blow would paint the whole crowd again.
const grain = (now, z) => { const A = root.Art, own = z * (A.grain || 0), q = now * (A.still || 1); return own && Math.abs(q / own - 1) < .4 ? own : q; };
// One kept picture. BOX is width, height, and where the feet are, in figure units.
const BOX = { pedlar: [300, 230, 150, 192], peddler: [300, 230, 150, 192], stag: [460, 420, 200, 350], bell: [340, 340, 170, 285], engine: [360, 340, 170, 285], root: [380, 360, 190, 300], starter: [320, 280, 160, 225] }, MID = [204, 186, 90, 152], LYING = [280, 230, 190, 180], boxOf = (type, act) => BOX[type] || (act === 'fall' ? LYING : MID);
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
// A kept picture is cut close round the figure: first a thumbnail, a fifth of the size, is looked over for where the figure ends. Less to keep and less to lay down.
const edges = new Map(); let tiny; const TINY = 5; function trim(B, put) {
  const w = Math.ceil(B[0] / TINY), h = Math.ceil(B[1] / TINY); if (!tiny) { tiny = canvas(100, 100); tiny = tiny.getContext('2d', { willReadFrequently: true }); } if (!tiny || !tiny.getImageData) return [B[2], B[3], B[0], B[1]];
  tiny.clearRect(0, 0, 100, 100); draw(tiny, k => { k.light = function (x, y, z) { if (this.pass) disc(this.g, x, y, z, '#ffffff'); }; }); let x0 = w, x1 = -1, y0 = h, y1 = -1; try { put(tiny, 1 / TINY, B[2], B[3], null, true); } finally { draw(tiny, k => { delete k.light; }); }
  const a = tiny.getImageData(0, 0, w, h).data; if (!a) return [B[2], B[3], B[0], B[1]]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return [B[2], B[3], B[0], B[1]];
  x0 = Math.max(0, x0 * TINY - 13); y0 = Math.max(0, y0 * TINY - 13); x1 = Math.min(B[0], x1 * TINY + TINY + 13); y1 = Math.min(B[1], y1 * TINY + TINY + 13); return [B[2] - x0, B[3] - y0, x1 - x0, y1 - y0];
}
const keyOf = (type, act, f, back, d, white, carry, named) => type + act + f + (back ? 'b' : '') + (white ? 'w' : '') + (carry ? 'c' : '') + (named >= 0 ? 'n' + named + '/' : '') + d;
// Painting a pose for the first time is slow, and a big blow can want thirty at once. After the first few of a frame, a foe holds the pose it was in until the next frame. A warning is never late.
const held = new Map(); function soon(type, act, f, back, d, white, carry, named) {
  const who = keyOf(type, '', '', back, d, white, carry, named), was = held.get(who), A = root.Art; sized.set(type, d); if (A.spent > 8 && act !== 'windup' && !kept.has(keyOf(type, act, f, back, d, white, carry, named))) { if (white) return null; if (was && kept.has(was)) return kept.get(was); }
  const from = performance.now(), n = kept.size, c = picture(type, act, f, back, d, white, carry, named); if (act !== 'windup' && !white) held.set(who, keyOf(type, act, f, back, d, white, carry, named)); if (kept.size !== n) A.spent = (A.spent || 0) + performance.now() - from; return c;
}
const lists = [[], [], [], [], []], RANK = { windup: 0, run: 1, swing1: 2, stun: 3 }, asked = new Set(), sized = new Map();
function foresee(type, d, carry, nm) {
  const who = keyOf(type, '', '', false, d, false, carry, nm); if (asked.has(who)) return; asked.add(who); const add = (a, n = count(type, a)) => { for (let f = 0; f < n; f++) lists[RANK[a]].push([type, a, f, false, d, false, carry, nm]); }; add('windup'); add('run'); add('swing1'); add('stun');
  if (LEAVE[type]) { const seen = new Set(); for (let q = 0; q < SHOW; q += .1) { D.x = D.y = D.r = D.b = 0; D.w = D.h = 1; D.look = D.as = D.kind = ''; D.hold = D.prop = null; LEAVE[type](q, 1); for (const n of [D.kind, D.hold && D.hold[0], D.prop && D.prop[0]]) if (n) seen.add(n); } for (const n of seen) lists[4].push([n, 'idle', 0, false, d, false, D.kind === n && carry, -1]); }
}
function early() { if (root.Art.spent || root.Art.lite > 1 || px > LIMIT * .7) return; const from = performance.now(); for (const l of lists) while (l.length) { const q = l.shift(); if (kept.has(keyOf(...q))) continue; picture(...q); if (performance.now() - from > 5) return; } }
function picture(type, act, f, back, d, white, carry = false, named = -1) {
  const key = keyOf(type, act, f, back, d, white, carry, named); let c = kept.get(key); if (c) { return c; }
  const n = count(type, act), loop = LOOPS[act], p = loop ? 0 : n > 1 ? f / (n - 1) : 0, t = loop ? f / n * loop : .9, r = rigNow(act === 'drum' ? 'idle' : act, p, t), fig = CAST[type]; r.cast = r.cast || 0; r.blink = act === 'idle' && f === 4 && type.length % 2 === 0; if (act === 'idle') r.blink = false; const ready = act === 'windup', turn = ready && WIND[type] ? WIND[type](r, 1 - (1 - p) ** 3) : null, now = ready && f === n - 1 && !white;
  const B = named >= 0 ? roomOf(type, act) : boxOf(type, act), args = { t: act === 'run' ? f / n * TAU / 9 * 2 : t, pose: OLD[act], p, type, act, carry }, eyes = [];
  const put = (g, size, x, y, note, once) => { g.save(); g.scale(size, size); g.translate(x, y); if (turn) { g.translate(turn[3], turn[4]); g.rotate(turn[0]); g.scale(turn[1], turn[2]); } draw(g, k => { k.back = back; k.eyes = note; if (named >= 0) root.ArtWild.dress(k, named, type, fig, { ...r }, args); else fig(k, { ...r }, args); k.back = false; k.eyes = null; }, white ? '#fff8e8' : null, 9, once); g.restore(); };
  const spot = type + act + f + (back ? 'b' : '') + (carry ? 'c' : '') + named, [bx, by, bw, bh] = edges.get(spot) || edges.set(spot, trim(B, put)).get(spot); c = canvas(bw * d, bh * d); c.at = [-bx, -by, c.width / d, c.height / d]; put(c.getContext('2d'), d, bx, by, white ? null : eyes); if (now) strike(c, BIG[type]); if (!white && !(root.Art.lite > 1)) rim(c, d, now);
  c.eyes = eyes.length > 1 && eyes.length < 3 ? eyes.map(e => [e[0] / d - bx, e[1] / d - by, e[2] / d, e[3] / d, e[4], e[5], e[6]]) : null; px += c.width * c.height; kept.set(key, c); if (px > LIMIT) for (const [q, v] of kept) { if (q === key) break; kept.delete(q); asked.clear(); px -= v.width * v.height; if (px < LIMIT * .75) break; } return c;
}
// ---- what a hero was doing a moment ago. Poses slide into each other instead of jumping, and cloth, tail and ears lag behind and swing past. Looks only.
const was = new Map(), GLIDE = ['arm', 'wep', 'lean', 'x', 'sq', 'la', 'll', 'rl', 'head', 'hy', 'ox', 'oy', 'or'], LOOSE = { tail: [15, 11, 1.1], cape: [12, 9, 1.35], ear: [24, 17, .7] }, FREE = { dodge: 1, fall: 1 };
const wound = (id, p, t) => { const s = was.get(id); return p > .06 ? p : s && s.act === 'windup' && t >= s.t && t - s.t < .12 ? clamp((t - s.since) / .5) : p; };
function moving(id, act, p, t, face, r) {
  let s = was.get(id); const dt = s ? t - s.t : -1; for (const n of GLIDE) if (r[n] === undefined) r[n] = n === 'ox' ? (r.swing || 0) * -5 : 0;
  if (!s || dt < 0 || dt > .12) { was.set(id, { t, act, p, since: t, face, rolled: act === 'dodge' ? t : -9, from: null, now: { ...r }, v: { tail: 0, cape: 0, ear: 0 }, at: { tail: r.tail, cape: r.cape, ear: r.ear } }); r.tailTip = r.capeTip = 0; return r; }
  if (act !== s.act || p < s.p - .3 && (act.startsWith('swing') || act === 'shoot')) { s.from = FREE[act] || FREE[s.act] ? null : s.now; s.act = act; s.since = t; if (s.from) { s.gap = {}; for (const n of GLIDE) s.gap[n] = s.from[n] - r[n]; } }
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
STATUS.rime = (g, t, H) => { g.lineJoin = 'round'; const d = new Path2D(`M-44 6L-40 ${-H * .2}L-26 ${-H * .33}L-12 ${-H * .22}L4 ${-H * .36}L20 ${-H * .22}L34 ${-H * .3}L46 6Z`); g.fillStyle = 'rgba(150,225,255,.6)'; g.fill(d); g.strokeStyle = '#e9fdff'; g.lineWidth = 5; g.stroke(d); }; STATUS.burn = STATUS.fire; STATUS.freeze = STATUS.frozen = STATUS.ice; STATUS.shock = STATUS.spark; STATUS.sleep = (g, t, H) => { g.font = '700 30px Fraunces, serif'; g.textAlign = 'center'; for (let i = 0; i < 2; i++) { const u = (t * .5 + i * .5) % 1; g.globalAlpha = bump(u); g.lineWidth = 7; g.strokeStyle = INK; g.strokeText('z', 24 + u * 16, -H - u * 30); g.fillStyle = '#d9c8ff'; g.fillText('z', 24 + u * 16, -H - u * 30); } };
const TALL = { mite: 74, beetle: 72, finch: 60, spore: 78, eel: 90, stag: 150, starter: 100, clinker: 66 };
for (const id of ['stag', 'starter', 'bell', 'engine', 'root']) { BOX[id + '-calm'] = BOX[id]; if (TALL[id]) TALL[id + '-calm'] = TALL[id]; }
const FINE = { straw: { hurt: 10 } }; FINE['straw-swinger'] = { hurt: 10, windup: 8, swing1: 12 }; FINE['straw-thrower'] = { hurt: 10, windup: 8, shoot: 10 }; const count = (type, act) => FINE[type] && FINE[type][act] || COUNT[act];
for (const id of ['straw', 'straw-swinger', 'straw-thrower']) TALL[id] = 104;
for (const id of ['magpie', 'looking-glass', 'jumper', 'filer', 'straw', 'straw-swinger', 'straw-thrower']) BOX[id] = [300, 235, 175, 168];
// ---- what a foe feels. A kept picture is leaned, squashed, bent and given another look as it is drawn, so none of this needs a picture of its own.
// o.foe is the foe itself and o.all everybody in the fight: both are only read, never changed. Without them a foe is drawn as it always was.
const felt = new Map(), D = {}, set = s => new Set(s.split(' ')), SOFT = set('mite spore eel blank geyser starter jumper spitter bun-baker snail'), STIFF = set('porter looking-glass clinker stoker knight bell engine chandelier drummer'), LIGHT = set('finch wasp moth magpie twins');
const HEAVY = set('porter clinker stoker knight mole crust filer beetle stag engine root'), GLIDES = set('finch wasp moth chandelier snail eel jumper blank'), BLOW = set('swipe charge leap slam sweep burrow'), OWNEND = set('spore clinker stoker geyser blank knight');
const BROWS = set('drummer wasp spore stoker clinker'); // these are drawn with cross brows of their own, so worry shows in the body and the sweat alone
const LITTER = { clerk: ['paper', '#fff8e6'], filer: ['paper', '#fff8e6'], blank: ['paper', '#e6dcff'], mite: ['puff', '#fffaf0'], crust: ['puff', '#ffd08a'], 'bun-baker': ['puff', '#ffd08a'], husk: ['leaf', '#a9e06a'], prefect: ['leaf', '#a9e06a'], finch: ['leaf', '#8a80ac'], magpie: ['leaf', '#7fe8d8'], porter: ['puff', '#bcd0d8'], spitter: ['leaf', '#a9e06a'] };
const within = (t, every, long) => { const q = (t % every) / long; return q < 1 ? q : -1; }, hop = q => q < 0 ? 0 : bump(q), dying = (q, k, w) => Math.exp(-q * k) * Math.cos(q * w);
// How each one passes the time while it waits for its turn. Never a raised arm, a swelling or a step forward: those mean a blow.
const FIDGET = {
  husk(t) { const q = within(t, 2.3, .5); D.b += wave(t * 1.9) * 5; if (q >= 0) D.r += wave(q * 38) * .07 * (1 - q); }, // rattles its thorns
  prefect(t) { const q = within(t, 1.1, .3); D.b -= 4; D.h -= .07 * hop(q); D.r -= .05 * hop(within(t, 3.3, .9)); }, // taps a foot
  mite(t) { const q = within(t, 2.6, .8); if (q < 0) { D.r += wave(t * 5) * .05; return; } if (q < .55) { D.b -= 9 * q; D.h += .12 * q; } else { const u = (q - .55) / .45; D.h -= .16 * dying(u, 4, 9); D.w += .12 * dying(u, 4, 9); if (q < .7) D.look = 'shut'; } }, // a sneeze
  beetle(t) { D.r += wave(t * 2.6) * .07; }, // heel and toe
  finch(t) { D.y -= hop(within(t, .8, .4)) * 9; D.r += wave(t * 3.9) * .06; },
  clerk(t) { const q = within(t, 2.4, .9); D.r += q < 0 ? 0 : .1 * hop(q); D.b += wave(t * 1.6) * 3; if (q >= 0 && q < .8) D.look = 'shut'; }, // nods over his list
  filer(t) { D.b += wave(t * 1.5) * 6; D.h -= .05 * hop(within(t, 1.7, .4)); },
  porter(t) { const q = within(t, 3.4, 1.3); D.r += wave(t * 1.2) * .035; D.h -= .09 * hop(q); D.w += .04 * hop(q); }, // a sigh in stone
  spore(t) { D.b += wave(t * 3.2) * 7; }, spitter(t) { const q = within(t, 1.9, .3); D.y -= 8 * hop(q); D.h += .08 * hop(q); }, // hiccups
  clinker(t) { const q = within(t, 1.8, .45); if (q >= 0) D.r += wave(q * 44) * .06; }, stoker(t) { const q = within(t, 2.2, .8); D.r += .07 * hop(q); },
  eel(t) { D.b += wave(t * 2.8) * 11; }, jumper(t) { D.b += wave(t * 2.1) * 9; const q = within(t, 3, .5); D.h -= .1 * hop(q); }, // a small bow
  knight(t) { const u = (t % 3.2) / 3.2; if (u < .8) { D.b += 9 * u; D.h -= .07 * u; if (u > .5) D.look = 'shut'; } else D.h += .06 * bump((u - .8) / .2); }, // nods off, wakes
  crust(t) { D.r += wave(t * 2.2) * .06; D.b -= 3; }, drummer(t) { D.r += wave(t * 4.4) * .07; }, 
  magpie(t) { const q = Math.floor(t / .7) * 7 % 5; D.r += [-.1, .08, 0, .12, -.04][q]; D.y -= 5 * hop(within(t, .7, .16)); }, // quick bird looks
  mole(t) { const q = within(t, 1.5, .5); D.h -= .1 * hop(q); D.r += wave(t * 1.7) * .05; }, // sniffs about
  'looking-glass'(t) { const q = within(t, 3.6, 1); if (q >= 0) D.w *= Math.max(.3, Math.abs(Math.cos(q * Math.PI))); else D.r += wave(t * 1.6) * .03; }, // turns on its stand
  twins(t) { const q = within(t, .62, .4); D.y -= 9 * hop(q); D.h -= q < 0 ? .06 : 0; }, // skips the rope
  snail(t) { const q = wave(t * 1.3); D.w += .07 * q; D.h -= .06 * q; }, wasp(t) { D.x += wave(t * 2.2) * 8; D.y += wave(t * 4.4) * 6; }, moth(t) { D.x += wave(t * 1.9) * 9; D.y += wave(t * 3.8) * 7; },
  chandelier(t) { const a = wave(t * 2.1) * .16; D.r += a; D.x -= Math.sin(a) * 112; }, geyser(t) { const q = within(t, 1.6, .5); if (q >= 0) D.h += wave(q * 25) * .05; }, blank(t) { D.b += wave(t * 1.4) * 9; D.y -= 3 + wave(t * 2) * 3; }, 'bun-baker'(t) { D.r += wave(t * 2.3) * .06; }
};
// The five met most often have ways of their own: a walk, a moment to themselves while nothing is happening, and a start when they notice somebody.
// Everything here only leans, lifts and squashes the kept picture, so it needs no new ones. Wind-ups never come this way.
// own: 0 to 1, different for each one. It sets its pace, when its moments come and how quickly it is startled, so a crowd is never in step.
const ownOf = f => (f.wob || 0) * .3183 % 1, swell = (u, a, b, c, d) => clamp((u - a) / (b - a)) * (1 - clamp((u - c) / (d - c))); // rises from a to b, sinks from c to d
const WALK = { // s: how far through its steps, a whole number of PI to a step
  husk(s, c) { const z = Math.abs(wave(s)), odd = wave(s / 2) > 0 ? 1 : .35; D.b += 9 + 7 * wave(s - .7) * c; D.r += .05 + .075 * wave(s) * c; D.y -= 11 * z * odd * c; D.h -= .1 * (1 - z) ** 2 * c; D.x += 4 * wave(s * 2) * c; }, // a lope: one long stride, one short
  mite(s, c) { const u = (s / Math.PI % 3 + 3) % 3, big = u > 2, z = bump(u % 1); D.y -= (big ? 24 : 7) * z * c; D.h += ((big ? .13 : .04) * z - .13 * (1 - z) ** 3) * c; D.w += (.12 * (1 - z) ** 3 - (big ? .07 : 0) * z) * c; D.r += (big ? .16 * (.5 - u % 1) * -1 : .05 * wave(s * 2)) * c; }, // patter, patter, hop
  eel(s, c) { const q = wave(s / 2); D.b += 15 * q * c; D.w += .1 * wave(s / 2 + 1.2) * c; D.h -= .07 * wave(s / 2 + 1.2) * c; D.x += 7 * wave(s / 2 + 1.2) * c; D.r += .05 * wave(s / 2 - .8) * c; }, // gathers itself, and pours forward
  spitter(s, c) { const q = wave(s), z = Math.abs(q); D.r += .15 * q * c; D.x += 5 * q * c; D.y -= 6 * z * c; D.h -= .06 * (1 - z) ** 2 * c; D.b -= 6 * wave(s - 1.1) * c; }, // rocks from foot to foot, and the worm sways after
  beetle(s, c) { const q = wave(s / 2), z = Math.abs(Math.cos(s / 2)); D.r += (.03 + .085 * q) * c; D.x += 3 * q * c; D.y -= 9 * (1 - z) * c; D.h -= .11 * z ** 4 * c; D.w += .07 * z ** 4 * c; D.b += 6 * wave(s / 2 - 1) * c; }, // a stout march, tipping its hat to each side
  porter(s, c) { const q = Math.max(-1, Math.min(1, wave(s / 2) * 1.8)), z = Math.abs(Math.cos(s / 2)); D.r += .1 * q * c; D.x -= 5 * q * c; D.y -= 7 * (1 - z ** 2) * c; if (c === 1) D.w *= 1 - .1 * Math.abs(q); if (z > .9) D.h -= .06 * (z - .9) / .1 * c; }, // walked from corner to corner, like a wardrobe
  spore(s, c) { const u = (s / TAU % 1 + 1) % 1, z = u < .35 ? Math.sin(u / .35 * Math.PI / 2) : Math.cos((u - .35) / .65 * Math.PI / 2); D.y -= 17 * z * c; D.h += (.06 * z - .1 * (1 - z) ** 4) * c; D.r += .09 * wave(u * TAU) * c; D.b += 8 * wave(u * TAU - .8) * c; } // up on a breath, and drifts down
};
const OWN = { // its moment, u from 0 to 1: never a raised arm, a swelling or a step forward
  husk: [1.3, (u, c) => { const z = swell(u, 0, .15, .85, 1); D.r -= .13 * z * c; D.b += 6 * z * c; if (u > .15 && u < .8) { D.x += wave(u * 95) * 2.6 * c; D.r += wave(u * 95) * .025 * c; } if (z > .5) D.look = 'glad'; }], // a good scratch
  mite: [2.2, (u, c) => { if (u < .72) { const z = clamp(u / .6); D.r += .2 * z * z * c; D.h -= .06 * z * c; if (u > .15) D.look = 'shut'; } else { const q = u - .72; D.r += .2 * dying(q, 14, 40) * c; D.y -= 13 * hop(q / .1 < 1 ? q / .1 : -1) * c; D.look = 'wide'; } }], // nods off, wakes with a jump
  eel: [2.4, (u, c) => { const a = swell(u, 0, .12, .4, .52), b = swell(u, .5, .62, .88, 1); D.b += (b - a) * 17 * c; D.lx = b - a; D.ly = -.25; D.look = u > .04 && u < .96 ? 'at' : ''; }], // looks one way, then the other
  spitter: [1.7, (u, c) => { const z = u < .3 ? (u / .3) ** 2 : dying((u - .3) / .7, 3.2, 15); D.r -= .3 * z * c; D.b += 10 * z * c; if (u > .1 && u < .75) D.look = 'wide'; }], // nearly goes over
  beetle: [2, (u, c) => { const z = swell(u, 0, .18, .8, .95); D.r -= .14 * z * c; D.x += 3 * z * c; D.lx = .3; D.ly = -1; if (u > .12 && u < .86) D.look = 'at'; if (u > .86) D.r += .05 * wave((u - .86) * 90) * c; }], // leans back to see if it's going to rain
  porter: [2.6, (u, c) => { if (u < .62) { const z = (u / .62) ** 2; D.r += .19 * z * c; if (u > .12) D.look = 'shut'; } else { const q = (u - .62) / .38; D.r += .19 * dying(q, 6, 17) * c; D.y -= 6 * Math.abs(dying(q, 7, 17)) * c; if (q < .7) D.look = 'wide'; } }], // dozes till it tips, and catches itself
  spore: [1.5, (u, c) => { const a = u * u * (3 - 2 * u) * TAU * 2, m = Math.cos(a); if (c === 1) D.w *= Math.abs(m) < .3 ? m < 0 ? -.3 : .3 : m; D.y -= 7 * bump(u) * c; }] // twice round on its toes
};
const START = { // noticing somebody, q in seconds
  husk(q, c) { const z = clamp(q / .07) * Math.exp(-Math.max(0, q - .3) * 9); D.b -= 20 * z * c; D.h += .1 * z * c; D.x -= 5 * z * c; if (q < .42) D.x += wave(q * 88) * 3.4 * z * c; }, // every thorn on end
  mite(q, c) { const a = clamp(q / .34), b = clamp((q - .36) / .2), m = Math.cos(a * TAU); D.y -= (44 * bump(a) + 13 * bump(b)) * c; if (c === 1 && a < 1) D.w *= Math.abs(m) < .35 ? m < 0 ? -.35 : .35 : m; if (a === 1) D.h -= .16 * dying(q - .34, 9, 24) * c; }, // straight up, once round, and down
  eel(q, c) { const z = clamp(q / .1) * Math.exp(-Math.max(0, q - .24) * 8); D.h += .3 * z * c; D.w -= .17 * z * c; D.b -= 17 * z * c; if (q > .34) D.b += 13 * dying(q - .34, 6, 20) * c; }, // bolt upright
  spitter(q, c) { const z = q < .16 ? bump(q / .32) : dying(q - .16, 5.5, 17); D.r -= .46 * z * c; D.b -= 9 * z * c; D.y -= 9 * bump(clamp(q / .16)) * c; }, // rocks right back on its heels
  beetle(q, c) { const a = clamp(q / .22), z = q < .22 ? a : Math.exp(-Math.max(0, q - .36) * 9); D.x -= 15 * z * c; D.y -= 17 * bump(a) * c; D.r -= .16 * z * c; if (q > .22) { D.h -= .15 * dying(q - .22, 9, 25) * c; D.r += .06 * wave(q * 60) * Math.exp(-(q - .22) * 8) * c; } }, // a hop backwards, and its shell rattles
  porter(q, c) { const a = clamp(q / .24); D.y -= 15 * bump(a) * c; if (q > .24) { const z = Math.exp(-(q - .24) * 8) * c; D.h -= .1 * dying(q - .24, 9, 26) * c; D.x += wave(q * 80) * 4.5 * z; D.r += wave(q * 34) * .06 * z; } }, // jumps like a cupboard, and lands like one
  spore(q, c) { const z = swell(q, 0, .08, .34, .44); D.h -= .24 * z * c; D.w += .1 * z * c; D.y -= 19 * bump(clamp((q - .42) / .2)) * c; D.look = q < .36 ? 'shut' : 'wide'; } // ducks, then has to look
};
// The five guardians doze till somebody comes, and each gets up in its own way. It is all over in 1.3 seconds: the first blow never comes sooner than 1.4, and a blow being wound up cuts it short.
// z: how much of the doze is left, 1 to 0. q: seconds since it woke. sink: how much of it is under the ground.
const slide = (q, a, b) => { const u = clamp((q - a) / (b - a)); return u * u * (3 - 2 * u); }, DOZE = {
  stag(z) { D.b += 20 * z; D.h -= .1 * z; D.r += .05 * z; }, starter(z) { D.h -= .36 * z; D.w += .17 * z; }, bell(z) { D.r += .06 * z; D.h -= .03 * z; }, engine(z) { D.h -= .13 * z; D.w += .04 * z; D.r += .035 * z; }, root(z) { D.sink = .4 * z; }
}, RISE = {
  stag(q, c) { DOZE.stag(1 - slide(q, .05, .4)); const z = swell(q, .3, .6, .72, .84); D.r -= .15 * z * c; D.y -= 5 * z * c; D.b -= 12 * z * c; if (q > .84) { const e = Math.exp(-(q - .84) * 8) * c; D.h -= .07 * dying(q - .84, 8, 24) * c; D.x += wave(q * 60) * 2.4 * e; D.b += 21 * swell(q, .88, 1.02, 1.12, 1.3) * c; } }, // head up, rears, stamps, and lowers his head at you
  starter(q, c) { const u = slide(q, .1, .5); DOZE.starter(1 - u); if (q > .5) { const e = Math.exp(-(q - .5) * 4.2) * c, v = wave((q - .5) * 19); D.w += .1 * v * e; D.h -= .09 * v * e; D.b += 9 * wave((q - .5) * 13) * e; } else D.b += 7 * wave(q * 24) * u * c; }, // gathers itself up out of a puddle, and wobbles
  bell(q, c) { DOZE.bell(1 - slide(q, 0, .15)); const e = Math.exp(-Math.max(0, q - .5) * 3.4) * c, v = wave(q * 15); D.r += .085 * v * e; D.y -= 9 * Math.abs(v) * e; }, // rocks from leg to leg, ringing itself awake
  engine(q, c) { DOZE.engine(1 - slide(q, .55, .85)); for (const at of [.08, .3, .55]) if (q > at) { const u = q - at, e = Math.exp(-u * 9) * (.6 + at) * c; D.r -= .12 * Math.sin(u * 26) * e; D.y -= 22 * Math.abs(Math.sin(u * 20)) * e; } if (q > .6) D.x += wave(q * 70) * 2.6 * (1 - slide(q, .8, 1.25)) * c; }, // coughs twice, and catches
  root(q, c) { D.sink = .4 * (1 - slide(q, .08, .8)); const e = 1 - slide(q, .7, 1.2); D.x += wave(q * 46) * 3 * e * c; D.r += .035 * wave(q * 13) * e * c; if (q > .8) D.h += .05 * dying(q - .8, 7, 18) * c; } // up out of the ground
};
// Beaten, which only means it stops. For a moment it is still its old self, dazed; then the flowers come. u: seconds since. TURN is when it changes.
const TURN = .95, EASE = {
  stag(u, c) { if (u < TURN) { const z = slide(u, 0, .5); D.b += 24 * z; D.h -= .13 * z; D.r += .045 * wave(u * 15) * (1 - z) * c; } else { const z = 1 - slide(u, TURN, 2); D.b += 24 * z; D.h -= .13 * z; } }, // bows its head, and lifts it lighter
  starter(u, c) { const S = TURN - .24; if (u < S) { const z = slide(u, .1, .55); D.h -= .3 * z; D.w += .16 * z; } else if (u < TURN + .14) { const v = (u - S) / .38; D.y -= 38 * bump(v) * c; D.h += .1 * bump(v); D.h -= .3 * (1 - slide(u, S, S + .1)); D.w += .16 * (1 - slide(u, S, S + .1)); } else { const v = dying(u - TURN - .14, 4.6, 17) * c; D.h -= .16 * v; D.w += .1 * v; } }, // sags, hops, and lands in its bowl
  bell(u, c) { const e = Math.exp(-u * 1.3) * c; D.r += .2 * Math.sin(u * 9) * e; D.y -= 6 * Math.abs(Math.sin(u * 9)) * e; }, // the last swing, slower and slower
  engine(u, c) { const z = u < TURN ? slide(u, .1, .55) : 1 - slide(u, 1.3, 2.3) * .7; D.h -= .13 * z; D.w += .045 * z; if (u < 1) D.x += wave(u * 58) * 3.4 * (1 - u) * c; }, // shudders to a stop and lets out its steam
  root(u, c) { if (u < TURN) { const z = slide(u, 0, .5); D.h -= .17 * z; D.w += .09 * z; D.b += 12 * wave(u * 11) * (1 - z) * c; } else { const z = 1 - slide(u, TURN, TURN + .7); D.h += -.17 * z + .05 * bump(clamp((u - TURN) / 1.3)); D.w += .09 * z; } } // droops, then unclenches
};
// What goes with it: dust, a ring of sound, steam, earth, petals. Pale and above the ground, near its body, so it is never taken for a mark.
const PETAL = ['#ffb0d0', '#ffffff', '#ffd1e4', '#ffe9a8'];
function petals(g, tall, u, n, wide, up, al) { for (let i = 0; i < n; i++) { const a = i * 2.4, k = .8 + (i * 7 % 5) * .1, x = Math.cos(a) * wide * k * (.72 + .5 * u) + wave(u * 5 + i) * 6, y = -tall * (.55 + .56 * k * Math.sin(a)) - up * u + 46 * u * u * k; g.globalAlpha = al; g.save(); g.translate(x, y); g.rotate(a + u * 4); g.beginPath(); g.ellipse(0, 0, 7.5, 4.6, 0, 0, TAU); g.fillStyle = PETAL[i & 3]; g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.fill(); g.restore(); } }
const puffs = (g, u, list, col) => { for (const [x, y, dx, dy, s] of list) { g.globalAlpha = (1 - u) * .85 * g.base; disc(g, x + dx * u, y + dy * u, s * (.5 + .8 * u) + 2, 'rgba(15,40,44,.4)'); disc(g, x + dx * u, y + dy * u, s * (.5 + .8 * u), col); } }, rings = (g, u, y, al) => { g.lineCap = 'round'; for (const s of [-1, 1]) for (const i of [0, 1]) { const R = 46 + 34 * u + i * 13; g.globalAlpha = (1 - u) * al * g.base; g.beginPath(); g.arc(0, y, R, s < 0 ? Math.PI - .5 : -.5, s < 0 ? Math.PI + .5 : .5); g.lineWidth = 8 - 3 * i; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4 - i; g.strokeStyle = '#fff0b8'; g.stroke(); } };
const AROUND = {
  stag(g, q, on) { if (on) { const z = swell(q, .2, .6, 1, 1.3); if (z > 0) halo(g, 66, -168, 62, '#ffd27a', .6 * z * g.base, true); const u = (q - .84) / .42; if (u > 0 && u < 1) puffs(g, u, [[30, -4, 26, -12, 11], [52, -3, 34, -7, 9], [8, -3, -24, -10, 9]], '#e9e0c4'); } },
  starter(g, q, on) { const u = on ? (q - .42) / .4 : (q - TURN - .14) / .4; if (u > 0 && u < 1) puffs(g, u, [[-46, -6, -24, -16, 9], [46, -6, 24, -16, 9], [0, -78, 5, -24, on ? 7 : 0]], '#fff8e8'); },
  bell(g, q, on) { if (on) for (const at of [.1, .5]) { const u = (q - at) / .55; if (u > 0 && u < 1) rings(g, u, -56, .9); } else { const u = (q - 1.3) / 1.1; if (u > 0 && u < 1) rings(g, u, -56, .85); } },
  engine(g, q, on) { if (on) for (const at of [.08, .3, .55]) { const u = (q - at) / .5; if (u > 0 && u < 1) puffs(g, u, [[30, -126, -8, -44, 15 + at * 10], [38, -122, 18, -34, 11]], at < .5 ? '#6d6470' : '#efe6dc'); } else { const u = (q - .75) / 1.1; if (u > 0 && u < 1) puffs(g, u, [[-50, -14, -44, -10, 11], [50, -14, 44, -10, 11], [-44, -26, -34, -24, 8], [44, -26, 34, -24, 8]], '#fffaf0'); } },
  root(g, q, on) { if (!on || q > 1.3) return; const z = swell(q, -.12, 0, .9, 1.25), u = clamp((q - .1) / .75); g.globalAlpha = z * g.base; for (const [x, w] of [[-68, 22], [68, 22], [-34, 26], [32, 28], [0, 32]]) { oval(g, x, 2, w + 3, 11, INK); oval(g, x, 1, w, 8.5, '#6b4a3a'); } if (u < 1) for (let i = 0; i < 6; i++) { const s = i & 1 ? 1 : -1, x = s * (20 + i * 7 + 26 * u), y = -bump(u) * (26 + i * 6); disc(g, x, y, 6.4, INK); disc(g, x, y, 4.2, '#8a614a'); } }
};
function around(g, type, M, tall) { // drawn over the figure, upright and unbent
  g.save(); g.base = g.globalAlpha; const [what, q, gone] = M.show; if (what === 'rise') AROUND[type](g, q, true); else { const c = type.replace('-calm', ''); AROUND[c](g, q, false); const u = (q - TURN + .06) / 1.5; if (u > 0 && u < 1) petals(g, tall, u, 11, c === 'stag' ? 118 : 94, 34, clamp(u * 12) * clamp((1 - u) * 3)); if (gone < 1) petals(g, tall, 1 - gone, 8, 60, 70, bump(1 - gone)); } g.restore();
}
const PARTS = ['x', 'y', 'r', 'b', 'h', 'w'], keep = {}, note = () => { for (const q of PARTS) keep[q] = D[q]; }, part = z => { for (const q of PARTS) D[q] = keep[q] + (D[q] - keep[q]) * z; }; // how much of what was done since the note to let through
// A guardian often wakes before it can be seen. Its arrival waits until it is on the screen, then goes by quicker. MET: when each was last seen awake.
// POSE: how it last stood, so that settling starts from there.
const MET = new WeakMap, POSE = new WeakMap; let onScreen = true;
function acting(type, act, t, face, back, o, tall) {
  const f = o.foe, left = f.hp / f.max, calm = o.calm ? .35 : 1, big = !!f.guardian, k = big ? .4 : f.elite ? .75 : 1; let s = felt.get(f.id);
  D.x = D.y = D.r = D.b = D.lx = D.ly = 0; D.w = D.h = 1; D.look = D.as = ''; D.bits = -1; D.sweat = false; const own = WALK[type] ? ownOf(f) : 0; D.show = D.hold = D.prop = null; D.kind = ''; D.sink = 0; D.pace = WALK[type] ? .88 + .26 * own : 1;
  if (!s || s.type !== type || t < s.t || t - s.t > .6) { if (felt.size > 160) for (const [q, v] of felt) if (Math.abs(v.t - t) > 20) felt.delete(q); felt.set(f.id, s = { type, t, act: '', since: t, face, turned: -9, hit: -9, way: -1, hard: 1, flash: f.flash, awake: f.awake, woke: -9, phase: f.phase, rose: -9, winced: -9, blow: false, got: false, over: -9 }); }
  // What has just happened to it.
  if (f.awake && !s.awake) s.woke = t; s.awake = f.awake; if (f.phase > s.phase) s.rose = t; s.phase = f.phase; if (act !== s.act) { if (s.act === 'swing1') s.over = t; s.act = act; s.since = t; if (act === 'swing1') { s.blow = !!(f.plan && BLOW.has(f.plan.a.do)); s.got = false; } if (act === 'windup') s.over = -9; }
  if (big && RISE[type]) { if (!f.awake) { MET.delete(f); s.slept = onScreen; } else { const m = MET.get(f); if (m !== undefined && t - m < 4 && t >= m) MET.set(f, t); else if (onScreen) { MET.set(f, t); s.pace = s.slept || t - s.woke < .25 ? 1 : 1.6; s.woke = t; } if (act !== 'idle' && act !== 'run' && act !== 'stun') s.woke = -9; } }
  if (f.flash > s.flash + .2 && t - s.hit > .16) { s.hit = t; s.hard = f.jolt > .4 ? 1 : .55; s.way = Math.abs(f.kx) > .6 ? Math.sign(f.kx) * face : f.jolt > .4 ? Math.sign(Math.cos(f.joltD)) * face || -1 : -1; } s.flash = f.flash;
  if (s.blow && !s.got && (act === 'swing1' || t - s.over < .1) && o.all) for (const u of o.all) if (u.side === 'hero' && u.flash > .25 && Math.abs(u.x - f.x) + Math.abs(u.y - f.y) < (big ? 6 : 3)) { s.got = true; break; }
  if (face !== s.face) { if (t - s.turned > .3) s.turned = t; s.face = face; } s.t = t; const q = t - s.hit, free = act === 'idle' || act === 'run' || act === 'drum';
  if (EASE[type.slice(0, -5)] && type.endsWith('-calm')) { const u = f.gone > 0 && f.gone <= 9 ? 9 - f.gone : t - s.since, c = type.slice(0, -5), was = POSE.get(f); EASE[c](u, calm); if (was && u < .16) { const z = 1 - slide(u, 0, .16); D.y += was.y * z; D.r += was.r * z; D.b += was.b * z; D.h += (was.h - 1) * z; D.w += (Math.abs(was.w) - 1) * z; D.sink = was.sink * z; } if (c !== 'starter') { const z = bump(clamp((u - TURN + .09) / .18)) * calm; D.h -= .08 * z; D.w += .06 * z; } if (u < TURN) { D.kind = c; D.look = u < .2 ? 'wide' : u < .82 ? 'odd' : 'shut'; } if (u > 2) D.h += .02 * wave((u - 2) * 1.9) * calm; if (f.gone < 1) D.y -= 16 * (1 - f.gone) * calm; if ((u < 2.4 || f.gone < 1) && !(root.Art.lite > 1)) D.show = ['ease', u, f.gone]; return D; }
  if (type.endsWith('-calm')) { const u = t - s.since; D.h += u < 1.3 ? .07 * wave(u / 1.3 * TAU) * calm : 0; return D; } // over at last: one long breath
  if (act === 'fall') { ending(type, t - s.since, calm, o.foe); return D; }
  // A knock, in the manner of its body. While it winds up only a short shiver gets through, so the warning stays plain.
  if (q < .42) { const c = s.hard * calm * k * (free || act === 'stun' ? 1 : .22), w = s.way;
    if (SOFT.has(type)) { const z = dying(q, 8, 25) * c; D.w += .32 * z; D.h -= .3 * z; if (free) D.b += w * 9 * z; }
    else if (STIFF.has(type)) { const z = dying(q, 8, 30) * c; D.h -= .07 * z; if (free) { D.r += w * .19 * z; D.x += w * 5 * z; } }
    else if (LIGHT.has(type)) { const z = dying(q, 7, 14) * c; D.h -= .1 * z; if (free) { D.r += w * .34 * z; D.y -= 15 * c * hop(q / .32); } }
    else { const z = dying(q, 8, 19) * c; D.h -= .15 * z; D.w += .1 * z; if (free) D.b += w * 21 * z; }
    if (free) { if (q < .27 && (!big || t - s.winced < .27 || t - s.winced > 1.4)) { if (t - s.winced > .27) s.winced = t - q; D.look = 'ouch'; } if (LITTER[type] && s.hard === 1) D.bits = q / .42; } }
  if (big && act === 'stun' && RISE[type] && (t - s.woke) * (s.pace || 1) < 1.3) { const up = (t - s.woke) * (s.pace || 1); RISE[type](up, calm); if (!(root.Art.lite > 1)) D.show = ['rise', up]; return D; }
  if (!free) { if (act === 'stun' && !big) D.b += wave(t * 4.2) * 7 * calm; return D; }
  const u = (t - s.turned) / .15; if (u < 1) { const m = -Math.cos(u * Math.PI); D.w *= Math.abs(m) < .4 ? m < 0 ? -.4 : .4 : m; D.h += .07 * bump(u) * calm; } else if (u < 3) D.b -= 9 * dying(t - s.turned - .15, 9, 16) * calm * k;
  const asleep = f.st && f.st.sleep > 0, up = (t - s.woke) * (s.pace || 1), rose = t - s.rose, over = t - s.over, hurt = left < .34 && !asleep; let still = act === 'idle';
  if (big) { const w = left < .34 ? 3.6 : left < .67 ? 2.6 : 1.9, z = wave(t * w); D.h += .03 * z * calm; D.w -= .014 * z * calm; if (rose < 1.1) { still = false; if (rose < .2) { D.h -= .16 * bump(rose / .2) * calm; } else { const z = bump((rose - .2) / .9); D.h += .13 * z * calm; D.w -= .05 * z; D.x += o.calm ? 0 : wave(t * 55) * 2.6 * z; } D.look = 'wide'; } }
  const slow = own * .2; if (START[type] && up < .72 + slow) { still = false; if (up >= slow) { if (D.look !== 'ouch') D.look = 'wide'; START[type](up - slow, calm); } }
  else if (big && RISE[type] && !f.awake) { still = false; DOZE[type](1); D.h += .022 * wave(t * 1.5) * calm; D.look = 'shut'; if (type === 'root') D.show = ['rise', .12]; }
  else if (big && RISE[type] && up < 1.3) { RISE[type](up, calm); if (D.look !== 'ouch') D.look = up < .08 ? 'shut' : up < (type === 'stag' ? .35 : .75) ? 'wide' : ''; if (!(root.Art.lite > 1)) D.show = ['rise', up]; return D; }
  else if (up < .62) { still = false; if (D.look !== 'ouch') D.look = 'wide'; if (up < .1) D.h -= 1.8 * up * calm; else if (up < .4) { const z = bump((up - .1) / .3); D.y -= (big ? 5 : 21) * z * calm; D.h += .15 * z * calm; D.w -= .08 * z * calm; } else { const z = dying(up - .4, 10, 22) * calm; D.h -= .16 * z; D.w += .12 * z; } }
  else if (s.blow && s.got && over < .8 || s.blow && !s.got && over > .09 && over < .75) { still = false; if (s.got) { D.y -= Math.abs(wave(over * 13)) * 10 * calm * k; D.r += wave(over * 13) * .08 * calm * k; if (!D.look) D.look = 'glad'; } else { const z = Math.exp(-(over - .09) * 3.4) * calm * k; D.b += wave((over - .09) * 17) * 19 * z; D.r += wave((over - .09) * 17) * .11 * z; if (!D.look) D.look = 'odd'; } }
  if (act === 'run') { const s = (t + (o.seed || 0) * .37) * 12, z = 1 - Math.abs(wave(s + .5)), w = HEAVY.has(type) ? 1.4 : LIGHT.has(type) ? .6 : 1; if (WALK[type]) { if (up >= .72 + slow) { note(); WALK[type](t * D.pace * 12, calm * k); const me = felt.get(f.id), l = me.last || (me.last = {}); part(clamp((t - me.since) / .12)); for (const q of PARTS) l[q] = D[q] - keep[q]; l.t = t; } if (hurt) D.r += .13 * Math.max(0, wave(t * D.pace * 12)) * calm; } else if (GLIDES.has(type)) D.b += wave(t * 6) * 6 * calm; else { D.h -= .1 * w * z * z * calm; D.w += .07 * w * z * z * calm; D.r += .055 * w * wave(s) * calm; if (hurt) D.r += .13 * Math.max(0, wave(s)) * calm; } }
  else if (WALK[type] && act === 'idle' && up >= .72 + slow) { // it comes to rest, then fidgets, and has a moment every so often
    if (s.last && t - s.last.t < .14) { const z = 1 - (t - s.last.t) / .14; for (const q of PARTS) D[q] += s.last[q] * z; }
    if (still && !asleep && !hurt) { const [long, moment] = OWN[type], u = (t + own * 40) * D.pace % (4.6 + 3.4 * own) / long, on = u < 1 && t - s.since > .4, look = D.look; if (f.awake) { note(); FIDGET[type](t * D.pace + own * 9); part((o.calm ? .5 : 1) * clamp((t - s.since) / .2) * (on ? 1 - swell(u, 0, .1, .9, 1) : 1)); if (on) D.look = ''; } if (on) moment(u, calm); if (look) D.look = look; } }
  else if (still && !asleep && !hurt && f.awake && FIDGET[type]) { const y = D.y, look = D.look; FIDGET[type](t); D.y = y + (D.y - y) * calm; if (o.calm) { D.r *= .5; D.b *= .5; } if (look) D.look = look; }
  if (hurt) { D.h -= .05 - .028 * wave(t * 8.5) * calm; D.b += 5; if (!D.look) { D.look = BROWS.has(type) ? 'tired' : 'sad'; D.sweat = !o.calm; } }
  if (asleep) { D.look = 'shut'; D.h += .04 * wave(t * 1.7); } else if (!D.look && (t * .31) % 1 < .04) D.look = 'shut'; // everybody blinks
  if (big && !D.look && o.all) { let m = 1e9; for (const h of o.all) if (h.side === 'hero' && !h.down) { const x = h.x - f.x, y = h.y - f.y + 1, l = x * x + y * y; if (l < m) { m = l; const v = Math.sqrt(l) || 1; D.lx = x / v * face; D.ly = y / v; } } if (m < 1e9) D.look = 'at'; }
  return D;
}
// ---- going home. Nobody is harmed in this wood: a beaten foe tires, sulks, bows or runs home, in GOING seconds, or BRISK when a crowd leaves together. q runs from 0 to SHOW and is written as if it were seconds; c is 1, or less for people who ask for less movement.
// Away from whoever beat it is always minus x, since a foe faces them. Nothing goes further than a square from where it stood.
const GOING = .72, BRISK = .5, stay = u => u && u.brisk ? BRISK : GOING, SHOW = .85, FADE = .15, on = (q, a, b) => slide(q, a, b), roll = (a, m) => { D.r += a; D.x -= Math.sin(a) * m; D.y -= m - Math.cos(a) * m; }, about = q => { D.w = q < .14 ? 1 - 2 * on(q, 0, .14) : -1; if (Math.abs(D.w) < .15) D.w = -.15; }, hopping = (q, a, n, h, c) => { if (q > a) D.y -= h * Math.abs(wave((q - a) / (SHOW - a) * Math.PI * n)) * c; }, become = name => { D.kind = name; };
const LEAVE = {
  mite(q, c) { if (q < .16) { D.h -= .45 * on(q, 0, .16); D.w += .15 * on(q, 0, .16); D.look = 'shut'; return; } become('mite-ball'); const u = on(q, .16, SHOW); D.x -= 78 * u; hopping(q, .16, 3, 15 * (1 - u * .6), c); roll(-7.6 * u, 27); }, // curls up and rolls off
  husk(q, c) { about(q); D.as = 'run'; D.look = 'sad'; D.h -= .1; D.b -= 12; const u = Math.max(0, q - .16) / .23; D.x -= 20 * (Math.floor(u) + on(u % 1, .1, .6)); D.h -= .12 * bump(clamp(u % 1 * 2)) * c; D.r += .05 * wave(u * Math.PI) * c; }, // stamps off in a sulk
  prefect(q, c) { D.r += .62 * swell(q, .04, .14, .3, .4) * (.5 + .5 * c); D.look = q < .4 ? 'shut' : ''; if (q > .4) { D.w = -1; D.as = 'run'; const u = (q - .4) * 9; D.x -= 62 * on(q, .4, SHOW); D.r = .09 * (Math.floor(u) % 2 ? 1 : -1) * c; } }, // a stiff bow, then marches off
  crust(q, c) { D.b += 34 * swell(q, .05, .2, .4, .55); D.h -= .1 * swell(q, .05, .2, .4, .55); D.look = 'shut'; D.hold = ['hanky', 40, -58 - 10 * on(q, 0, .15), wave(q * 21) * .55 * c, .9]; D.x -= 46 * on(q, .4, SHOW); }, // waves a hanky and backs away, bowing
  clerk(q, c) { about(q); D.as = 'run'; D.look = 'wide'; D.hold = ['papers', 26, -30, wave(q * 30) * .12 * c, 1]; D.x -= 84 * on(q, .12, SHOW); D.r -= .1; hopping(q, .1, 6, 7, c); }, // hurries off before anybody asks for a form
  filer(q, c) { D.look = q < .3 ? 'sad' : 'shut'; D.sink = .96 * on(q, .14, .6); D.r += wave(q * 24) * .05 * c * (q < .6); D.prop = ['drawer', 0, 2 - 9 * bump(clamp((q - .6) / .14)) * c, 0, 1 - .9 * (1 - on(q, 0, .12))]; }, // files itself away
  mole(q, c) { D.look = 'shut'; D.sink = 1.05 * on(q, .16, .56); D.x += wave(q * 40) * 3 * c * (q < .56); D.y -= 13 * bump(clamp(q / .16)) * c; const u = q - .56, z = .3 + .7 * on(q, .1, .4); D.prop = ['mound', 0, 2, 0, z + (u > 0 ? .14 * dying(u, 9, 26) * c : 0)]; }, // digs itself out of it
  beetle(q, c) { const u = on(q, .1, SHOW); D.y -= 82 * u; D.x -= 26 * u; D.r += wave(q * 8) * .2 * c * u; D.look = 'glad'; D.h += .1 * bump(clamp(q / .18)) * c; }, // the umbrella catches the wind
  finch(q, c) { about(q); D.as = 'run'; D.look = 'sad'; const u = on(q, .06, SHOW); D.y -= 66 * u + wave(q * 22) * 6 * c; D.x -= 62 * u; D.r -= .25 * u; D.w *= 1 - .3 * u; D.h *= 1 - .3 * u; }, // flaps home, bucket and all
  magpie(q, c) { const z = swell(q, 0, .12, .28, .38); D.r += .5 * z; D.look = q < .38 ? 'shut' : 'glad'; if (q > .38) { D.w = -1; D.as = 'run'; const u = on(q, .38, SHOW); D.y -= 72 * u; D.x -= 58 * u; D.r = -.35 * u; D.hold = ['button', 48, -64, wave(q * 12) * .3 * c, .9]; } }, // a deep bow, and it still has a button
  twins(q, c) { const u = on(q, 0, .4); D.w = q < .4 ? Math.cos(u * 15.7) || .1 : -1; if (Math.abs(D.w) < .2) D.w = .2; D.look = 'daze'; D.hold = ['tape', 0, 0, 0, .35 + .65 * u]; if (q > .4) { D.x -= 66 * on(q, .4, SHOW); hopping(q, .4, 3, 16, c); } }, // tied up in its own tape, and hops
  wasp(q, c) { D.look = 'sad'; const u = on(q, .08, SHOW), a = u * TAU * c; D.w = q < .08 ? 1 : -1; D.x -= 60 * u + wave(a) * 16; D.y -= 26 * u + (1 - Math.cos(a)) * 17; D.r -= wave(a) * .4; D.hold = ['flag', 38, -46, -.2 + wave(q * 25) * .22 * c, .8]; }, // one loop under a white flag
  moth(q, c) { const u = on(q, 0, SHOW); D.y -= 80 * u; D.x += wave(u * 9) * 22 * c; D.w = (.55 + .45 * Math.abs(wave(q * 24))) * (1 - .55 * u); D.h = 1 - .55 * u; D.look = 'shut'; }, // up towards the nearest light
  eel(q, c) { if (q < .14) { D.w = 1 - .8 * on(q, 0, .14); D.look = 'wide'; return; } become('eel-bow'); const u = q - .14; D.w = 1 + .22 * dying(u, 7, 24) * c; D.h = 1 - .22 * dying(u, 7, 24) * c; if (q > .36) { D.x -= 58 * on(q, .36, SHOW); hopping(q, .36, 2, 20, c); D.r += wave((q - .36) * 13) * .16 * c; } }, // ties itself in a bow
  jumper(q, c) { const z = swell(q, 0, .1, .24, .34); D.b += 30 * z; D.look = q < .34 ? 'shut' : 'sad'; if (q > .3) { const u = (q - .3) / .18; D.x -= 25 * (Math.floor(u) + on(u % 1, 0, .6)); D.y -= 11 * bump(clamp(u % 1 / .6)) * c; } }, // sorry, and back to the end of the queue
  spitter(q, c) { D.look = 'sad'; D.h -= .18 * on(q, 0, .12); D.w += .1 * on(q, 0, .12); D.hold = ['flag', -4, -78 * on(q, .05, .2), wave(q * 21) * .3 * c, .95]; if (q > .32) { D.x -= 56 * on(q, .32, SHOW); hopping(q, .32, 3, 13, c); } }, // the worm puts up a white flag
  snail(q, c) { if (q < .13) { D.w = 1 - .35 * on(q, 0, .13); D.h -= .1 * on(q, 0, .13); return; } become('shell'); const u = q - .13; D.r += .3 * dying(u, 3.4, 22) * c; D.h += .16 * dying(u, 10, 28) * c; D.x -= 34 * on(q, .42, SHOW); }, // shut. Come back tomorrow
  drummer(q, c) { const n = Math.min(5, Math.floor(q / .1)), z = dying(q % .1, 34, 90) * c * (n < 5); D.look = q < .5 ? 'odd' : 'shut'; D.r += .055 * n + .05 * z; D.h -= .035 * n; D.prop = ['key', -40, -30 + 4 * n, n * .8 + .3 * z, .9]; if (q > .56) D.hold = ['snore', 26, -88 - 26 * (q - .56), 0, on(q, .56, .66)]; }, // its spring runs down
  'looking-glass'(q, c) { D.look = q < .3 ? 'sad' : 'shut'; D.w = 1 - .12 * bump(clamp(q / .2)); const u = on(q, .1, .36); D.hold = ['sheet', 0, -70 * (1 - u), 0, .5 + .5 * u]; if (q > .36) D.h -= .06 * dying(q - .36, 9, 26) * c; D.x -= 30 * on(q, .5, SHOW); D.r += wave(q * 20) * .05 * c * (q > .5); }, // a dust sheet over itself
  porter(q, c) { about(q); D.as = 'run'; D.look = 'sad'; D.hold = ['case', 40, -4, wave(q * 13) * .1 * c, 1]; const u = Math.max(0, q - .16) / .23; D.x -= 19 * (Math.floor(u) + on(u % 1, .15, .7)); D.h -= .07 * bump(clamp(u % 1 * 2)) * c; D.r -= .07; }, // picks up its luggage and goes
  chandelier(q, c) { D.look = q < .25 ? 'wide' : 'shut'; const u = on(q, .3, SHOW); D.y -= 78 * u - 7 * bump(clamp((q - .16) / .16)) * c; D.r += wave(q * 10) * .12 * c * (1 - u * .6); D.hold = ['chain', -2, -96, 0, on(q, .04, .2)]; }, // hoisted back up to its ceiling
  clinker(q, c) { D.look = q < .2 ? 'sad' : 'shut'; D.h -= .2 * on(q, 0, .3) - .05 * wave(q * 12) * c; D.w += .1 * on(q, 0, .3); D.hold = ['steam', 0, -62 - 30 * q, 0, .5 + .6 * on(q, 0, .5)]; D.x -= 22 * on(q, .45, SHOW); D.r += wave(q * 14) * .06 * c * (q > .45); }, // cools down
  stoker(q, c) { about(q); D.as = 'run'; D.look = 'shut'; D.hold = ['lunch', 36, -10, wave(q * 15) * .4 * c, .95]; D.x -= 74 * on(q, .14, SHOW); hopping(q, .14, 4, 9, c); }, // end of the shift
  straw(q, c) { D.look = q < .3 ? 'daze' : 'shut'; D.r += .5 * dying(q, 5, 17) * c; if (q > .3) { D.x -= 60 * on(q, .3, SHOW); hopping(q, .3, 3, 17, c); D.r += .1 * wave((q - .3) * 17) * c; } }, // twangs on its pole, then hops off on it
  'straw-swinger'(q, c) { const u = on(q, 0, .42); D.w = q < .42 ? Math.cos(u * 12.57) : -1; if (Math.abs(D.w) < .2) D.w = .2; D.look = 'daze'; if (q > .42) { D.x -= 50 * on(q, .42, SHOW); D.r += .2 * wave((q - .42) * 15) * c; } }, // spun round by its own glove, and wanders off
  'straw-thrower'(q, c) { const z = swell(q, 0, .12, .26, .36); D.h -= .16 * z; D.r += .26 * z; D.look = 'shut'; if (q > .34) { D.w = -1; D.as = 'run'; D.x -= 64 * on(q, .34, SHOW); hopping(q, .34, 4, 8, c); } }, // a curtsey, and home with the shopping
  knight(q, c) { const z = swell(q, .04, .2, .5, .64); D.h -= .2 * z; D.r += .3 * z; D.look = 'shut'; D.x -= 40 * on(q, .55, SHOW); hopping(q, .55, 2, 7, c); } // down on one knee
};
const STAYS = set('spore blank geyser'); // these had a good end of their own already
// What they carry or turn into, each one small kept picture. Not listed with the figures, since nobody ever meets a loose hanky.
const PROPS = {
  'mite-ball'(k) { k.f(ell(0, -28, 28), ['#ffc35c', '#b3611f', -56, 0]); k.f('M-27 -24C-18 -12 16 -10 27 -23C25 -8 14 0 0 0C-14 0 -25 -8 -27 -24Z', ['#ffffff', '#d9cbb8', -24, 0], 2.4); k.l('M-14 -47L-8 -37M1 -51L3 -40M15 -46L15 -36', '#ffe9b8', 3.4); k.l('M-14 -26Q-9 -21 -4 -26M8 -26Q13 -21 18 -26', INK, 3); },
  'eel-bow'(k) { for (const s of [-1, 1]) { k.l(`M0 -26C${s * 14} -12 ${s * 16} -8 ${s * 24} -4`, ['#3fb8c8', '#1f4f86', -30, 0], 15, 1); k.f(`M0 -30C${s * 12} -60 ${s * 50} -66 ${s * 50} -36C${s * 50} -12 ${s * 14} -14 0 -30Z`, ['#5fd8d8', '#1f4f86', -62, -14]); k.d(`M${s * 12} -32C${s * 20} -46 ${s * 38} -50 ${s * 39} -36C${s * 38} -25 ${s * 20} -26 ${s * 12} -32Z`, '#16385f'); k.l(`M${s * 14} -44Q${s * 26} -56 ${s * 38} -53`, '#a8f4e8', 3); } k.f(ell(0, -33, 17, 15), ['#5fd8d8', '#235a94', -48, -18]); k.f('M-8 -46C-12 -58 -3 -62 1 -58C6 -64 14 -58 10 -46Z', ['#ff9ab0', '#b0386a', -62, -46], 2); k.l('M-10 -35Q-6 -31 -2 -35M4 -35Q8 -31 12 -35', INK, 3); k.l('M-3 -26Q1 -23 5 -26', INK, 2.4); },
  shell(k) { k.f('M-36 -28C-40 -60 -16 -78 8 -74C34 -70 42 -44 30 -18C22 0 -28 0 -36 -28Z', ['#ffb0dc', '#7a3fa8', -78, -2]); for (const [c, w] of [['#ffe6f4', 6], ['#8a3f9a', 2]]) k.l('M28 -22C14 -2 -24 -8 -24 -34C-24 -58 6 -66 16 -46C24 -30 0 -18 -6 -32C-8 -40 0 -44 4 -39', c, w); k.d(ell(-14, -62, 8, 4), '#ffffff', .8); k.l('M34 -48L22 -34M34 -48L46 -34', INK, 2.4); k.f('M14 -36H54V-15H14Z', ['#fff6dc', '#e8cf98', -36, -15], 2.4); k.l('M23 -27Q27 -23 31 -27M38 -27Q42 -23 46 -27', INK, 2.6); },
  hanky(k) { k.l('M0 0V-14', '#fff8e8', 5, 1); k.f('M-3 -12C-20 -16 -24 -34 -16 -44C-8 -38 -2 -46 6 -46C14 -46 16 -36 24 -34C22 -20 12 -14 3 -12Z', ['#ffffff', '#cfe0ee', -46, -12], 2.2); k.l('M-11 -36C-6 -28 -4 -22 0 -16M8 -38C6 -30 4 -24 1 -17', '#a9c2d6', 2); },
  flag(k) { k.l('M0 4V-44', '#b9793f', 4.5, 1); k.f('M1 -45C12 -52 22 -38 36 -46V-20C22 -12 12 -26 1 -19Z', ['#ffffff', '#cfe0ee', -48, -16], 2.4); },
  papers(k) { for (const [x, y, a] of [[-3, -5, -.2], [3, -2, .16], [0, 0, 0]]) k.at(x, y, a, 1, () => { k.f('M-15 -21H15V17H-15Z', '#fff8e6', 2); k.l('M-9 -12H9M-9 -4H9M-9 4H3', '#c9b48a', 2.4); }); },
  drawer(k) { k.f('M-46 -30H46V2H-46Z', ['#a9bdb4', '#53706c', -30, 2]); k.f('M-39 -24H39V-4H-39Z', ['#c6d6cc', '#7d968e', -24, -4], 2); k.f('M-14 -21H14V-12H-14Z', '#fff8e6', 1.8); k.l('M-8 -8H8', '#e9b84a', 5, 1); },
  mound(k) { k.f('M-50 2C-44 -16 -30 -18 -24 -14C-18 -30 6 -32 12 -20C24 -28 34 -14 36 -10C46 -10 50 -2 52 2Z', ['#a8744a', '#54342c', -30, 2]); for (const [x, y, z] of [[-26, -5, 4], [2, -14, 5], [26, -5, 4], [-8, -3, 3]]) k.d(ell(x, y, z, z * .7), '#d09a62'); },
  button(k) { k.f(ell(0, 0, 13), ['#ffd86a', '#d98a24', -13, 13], 2.4); for (const [x, y] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) k.d(ell(x, y, 2.2), '#6a3a1c'); },
  tape(k) { for (const [y, a] of [[-60, .16], [-44, -.12], [-28, .1], [-13, -.08]]) k.at(0, y, a, 1, () => k.f('M-25 -5Q0 3 25 -5V4Q0 12 -25 4Z', ['#ff6a6a', '#b0283c', -5, 9], 2)); k.f('M20 -48C34 -58 40 -46 24 -43C40 -38 34 -28 20 -40Z', '#ff6a6a', 2); },
  key(k) { k.l('M0 0H18', '#d99a34', 6, 1); for (const s of [-1, 1]) { k.f(ell(-8, s * 10, 10), ['#ffd86a', '#c98524', -20, 20], 2.4); k.d(ell(-8, s * 10, 4), '#5f3a1c'); } },
  snore(k) { for (const [x, y, z] of [[0, 0, 1], [18, -20, 1.35]]) k.at(x, y, 0, z, () => { k.l('M-6 -6H6L-6 6H6', '#d9c8ff', 3.6, 1); }); },
  sheet(k) { k.f('M-38 4C-46 -40 -36 -92 0 -98C36 -92 46 -40 38 4C28 -6 22 -6 14 4C6 -6 -4 -6 -12 4C-20 -6 -28 -6 -38 4Z', ['#ffffff', '#b9cbe0', -98, 4]); k.l('M-22 -66C-26 -40 -26 -20 -26 -8M2 -82C-2 -50 0 -24 0 -8M24 -62C28 -40 26 -20 26 -8', '#9fb4cc', 2.6); },
  case(k) { k.l('M-9 -28C-9 -38 9 -38 9 -28', '#6a4424', 4.5, 1); k.f('M-24 -28H24V4H-24Z', ['#c98a52', '#7a4a2c', -28, 4]); k.l('M-14 -27V3M14 -27V3', '#5a3420', 4); k.d(ell(1, -14, 6), '#e2606a'); },
  chain(k) { for (let i = 0; i < 4; i++) k.l(i % 2 ? `M0 ${-i * 13 - 2}V${-i * 13 - 12}` : ell(0, -i * 13 - 6, 4.5, 7.5), '#ffd86a', 4, 1); },
  steam(k) { for (const [x, y, z] of [[-14, 0, 12], [6, -12, 15], [20, 4, 9]]) k.f(ell(x, y, z), ['#ffffff', '#ccd8de', y - z, y + z], 2); },
  lunch(k) { k.l('M-10 -14C-10 -26 10 -26 10 -14', '#8a94a8', 4, 1); k.f('M-20 -14C-20 -20 20 -20 20 -14V8H-20Z', ['#7fc0e0', '#2f6a96', -18, 8]); k.l('M-20 -6H20', '#24506f', 2.6); k.d('M-4 -9H4V-2H-4Z', '#ffd86a'); }
};
for (const id in PROPS) { Object.defineProperty(CAST, id, { value: PROPS[id] }); FINE[id] = { idle: 1 }; }
// The end of a foe with no exit of its own. Nobody comes to harm: a bun goes flat, a doorway falls over like a door, a bird is blown away like a leaf.
function ending(type, q, calm, foe) {
  if (LEAVE[type]) { D.as = 'idle'; D.h -= .13 * bump(clamp(q / .12)) * calm; LEAVE[type](Math.min(q / stay(foe) * SHOW, SHOW), calm); return; }
  if (OWNEND.has(type)) { D.h += .12 * dying(q, 7, 24) * calm; return; } if (LITTER[type]) D.bits = q / .55;
  if (type === 'looking-glass') { D.as = 'idle'; D.w = Math.cos(q * 21 * calm); if (Math.abs(D.w) < .12) D.w = .12; D.y -= 14 * bump(q / .3); D.look = 'shut'; return; }
  if (SOFT.has(type)) { const u = clamp(q / .13); D.as = 'idle'; D.h = 1 - .56 * u + .16 * dying(Math.max(0, q - .13), 6, 26) * (u === 1) * calm; D.w = 1 + .36 * u - .1 * dying(Math.max(0, q - .13), 6, 26) * (u === 1) * calm; D.look = 'shut'; return; }
  if (LIGHT.has(type)) { D.as = 'idle'; D.y = -26 * bump(q / .55 * .8) * calm; D.r = -q * 13 * calm; D.x = -26 * q; const z = 1 - .5 * clamp(q / .55); D.w = D.h = z; const a = D.r, m = 42 * z; D.x -= Math.sin(a) * m; D.y -= m - Math.cos(a) * m; D.look = 'daze'; return; } // it turns about its middle
  if (STIFF.has(type)) { D.as = 'idle'; const u = clamp(q / .3) ** 2.4; D.r = -1.5 * u + (q > .3 ? .2 * bump((q - .3) / .16) * calm : 0); D.x = -24 * u; D.look = q < .3 ? 'wide' : 'shut'; return; } // over it goes, all in one piece
  if (q > .24) D.y -= 11 * hop((q - .24) / .2) * calm; D.h += .16 * dying(q, 8, 22) * calm;
}
// Lays a kept picture down, bent like a reed when M.b says so (the tip moves that far).
function laid(g, c, d, M, tall, thin) {
  const [left, top, w, h] = c.at, b = M ? M.b : 0, W = c.width;
  if (Math.abs(b) < BENT) { if (Math.abs(b) > .5) g.transform(1, 0, -b / tall, 1, 0, 0); g.drawImage(c, left, top, w, h); if (Math.abs(b) > .5) g.transform(1, 0, b / tall, 1, 0, 0); return; }
  let y0 = top + h; for (let i = 0; i < 3; i++) { const y1 = i === 2 ? top : -tall * [.3, .68][i]; if (y1 >= y0 || y1 < top) continue; const a = i ? bentAt(b, y0, tall) : 0, s = (bentAt(b, y1, tall) - a) / (y1 - y0), low = y0 + (i && !thin ? .6 : 0); g.save(); g.transform(1, 0, s, 1, a - s * y0, 0); g.drawImage(c, 0, (y1 - top) * d, W, (low - y1) * d, left, y1, w, low - y1); g.restore(); y0 = y1; }
}
const BENT = 9.5, bentAt = (b, y, tall) => { const u = Math.max(0, -y / tall); return Math.abs(b) < BENT ? b * u : b * u * (u < 1 ? u : 2 - 1 / u); }; // a small bend is one plain lean, which costs nothing
// Another look for a pair of eyes: wide, ouch, glad, odd, sad, shut, daze, or at somebody.
function looks(g, eyes, M, t, tall) {
  const L = M.look; g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 2; i++) { const [x, y, rx, ry, col, rot, skin] = eyes[i], s = i ? -1 : 1, q = rx * .72, ink = skin ? INK : col; g.save(); g.translate(x + bentAt(M.b, y, tall), y); if (rot) g.rotate(rot);
    const line = w => { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); };
    if (L === 'wide' || L === 'odd' && i) { const z = L === 'odd' ? 1.25 : 1.5; g.fillStyle = '#fffbe8'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, rx * z, ry * z, 0, 0, TAU); g.fill(); g.stroke(); disc(g, L === 'odd' ? wave(t * 9) * rx * .5 : 1, 0, rx * .5, INK); }
    else if (L === 'sad') { const Y = -ry * 1.35; for (const [c, w] of [[INK, 8], ['#fff3d7', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-rx * 1.1 * s, Y + 3.5); g.lineTo(rx * .9 * s, Y - 4.5); g.stroke(); } }
    else if (L !== 'tired') { oval(g, 0, 0, rx + .6, ry + .6, skin || '#0a0d14'); if (L === 'at') { if (skin) { oval(g, M.lx * 3, M.ly * 2.4, rx, ry, INK); disc(g, M.lx * 5 + 1, M.ly * 4 - 3, rx * .36, '#ffffff'); } else { const X = M.lx * rx * .5, Y = M.ly * ry * .42; oval(g, X, Y, rx * .46, ry * .46, col); disc(g, X + rx * .1, Y - .5, rx * .18, '#fff6d8'); } }
      else { g.beginPath(); if (L === 'ouch') { g.moveTo(-q * s, -q); g.lineTo(q * s, 0); g.lineTo(-q * s, q); line(3.8); } else if (L === 'glad') { g.moveTo(-q, q * .5); g.quadraticCurveTo(0, -q * 1.7, q, q * .5); line(4); } else if (L === 'daze') { g.moveTo(-q, -q); g.lineTo(q, q); g.moveTo(q, -q); g.lineTo(-q, q); line(3.6); } else { g.moveTo(-q, 0); g.quadraticCurveTo(0, q, q, 0); line(3.4); } } }
    g.restore(); }
  if (M.sweat) { const q = (t * .8) % 1; if (q < .6) { const x = Math.min(eyes[0][0], eyes[1][0]) - 17 - q * 10, y = eyes[0][1] - 20 + q * q * 46; oval(g, x, y, 5.6, 7.4, INK); oval(g, x, y, 3.4, 5.2, '#9fe8ff'); } }
}
// What flies off when it is knocked: leaves, flour, forms in triplicate.
function litter(g, L, q, tall) { if (!L || q >= 1) return; const [kind, col] = L; for (let i = 0; i < 3; i++) { const x = (i - 1.2) * 30 * (.4 + q) - 8, y = -tall * .8 - 62 * q * (1.2 - q) * (1 + i * .25) + 26 * q * q; g.save(); g.translate(x, y); g.rotate(i * 2 + q * 7 * (i % 2 ? 1 : -1)); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3; g.globalAlpha *= Math.min(1, (1 - q) * 3); g.beginPath(); if (kind === 'paper') g.rect(-7, -9, 14, 18); else if (kind === 'leaf') g.ellipse(0, 0, 10, 4.5, 0, 0, TAU); else g.arc(0, 0, 6.5 - i, 0, TAU); g.stroke(); g.fill(); g.restore(); } }
const asleep = [];
function extra(g, [name, x, y, r, s], d) { if (s < .05 || root.Art.spent > 8 && !kept.has(keyOf(name, 'idle', 0, false, d, false, false, -1))) return; const c = soon(name, 'idle', 0, false, d, false, false, -1), [left, top, w, h] = c.at; g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(c, left, top, w, h); g.restore(); }
function actor(g, type, x, y, size, o = {}) {
  type = SAME[type] || type; const H = WHO[type], F = CAST[type]; if (!H && !F) return false; const t = o.t || 0, act = o.drumming && (o.act === 'idle' || o.act === 'run' || !o.act) && type === 'drummer' ? 'drum' : COUNT[o.act] ? o.act : 'idle', live = root.ArtFoes ? root.ArtFoes.LIVE : null, under = type === 'mole' ? clamp(+o.under || 0) : 0, carry = !!o.carrying, p = clamp(o.p === undefined ? 0 : o.p), face = o.face === -1 ? -1 : 1, a = o.alpha === undefined ? 1 : o.alpha, z = size / 100 * (BIG[type] || 1); if (a <= 0) return;
  const tall = TALL[type] || 96, gear = o.gear ? { ...o.gear, head: o.gear.head || o.gear.hat, body: o.gear.body || o.gear.coat } : o.gear; g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha *= a;
  const air = act === 'dodge' ? bump(p) : 0, away = act === 'fall' && LEAVE[type] && o.foe && o.foe.side === 'foe' && o.foe.id; if (!away) oval(g, H && was.has(type) ? face * was.get(type).now.x * .8 : 0, 1, (type === 'stag' || type === 'starter' ? 56 : tall < 50 ? 15 : 33) * (1 - air * .25), tall < 50 ? 5 : 10, 'rgba(6,16,24,.42)');
  if (o.elite) { const c = typeof o.elite === 'string' && o.elite[0] === '#' ? o.elite : '#ffb347'; halo(g, 0, -tall * .45, tall * 1.05, c, .5 + wave(t * 4) * .1, true); g.strokeStyle = c; g.lineWidth = 4; g.setLineDash([16, 9]); g.lineDashOffset = -t * 30; g.beginPath(); g.ellipse(0, 1, 48, 17, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  if (gear && gear.charm && gear.charm.tint && !gear.glow) gear.glow = gear.charm; const glowc = gear && gear.glow && (typeof gear.glow === 'string' ? gear.glow[0] === '#' ? gear.glow : '#ffd35a' : gear.glow.tint || RARE[norm(gear.glow).rarity]); if (glowc) { halo(g, 0, -40, 78, glowc, .42 + wave(t * 3) * .08, true); if (!root.Art.lite) for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; g.globalAlpha = a * bump(u); disc(g, wave(i * 9 + t) * 30, -10 - u * 80, 3, glowc); } g.globalAlpha = a; }
  if (under > 0) { if (under < 1) { g.beginPath(); g.rect(-160, -240, 320, 246); g.save(); g.clip(); g.translate(0, under * 92); } } if (under >= 1) { } else if (H) {
    const r = root.ArtGear.feel(moving(type, act, p, t, face, rigNow(act, act === 'windup' ? wound(type, p, t) : p, t + (type.length * 1.3), { mood: o.mood || (o.hurt ? 'worried' : 'calm'), who: type, weapon: gear && gear.weapon, n: o.mind ? o.mind.n : o.n })), type, act, p, t, { mind: o.mind, calm: o.calm, face }), W = gear && norm(gear.weapon), tint = W && W.tint || (W ? RARE[W.rarity] : type === 'kit' ? '#ffc05a' : type === 'purl' ? '#d08aff' : '#bff4ff');
    g.save(); g.scale(face, 1); if (act === 'dodge') { g.globalAlpha = a * .5 * bump(p); for (let i = 0; i < 3; i++) { g.fillStyle = '#eafcff'; g.beginPath(); g.roundRect(-100 - i * 14, -22 - i * 22, 60, 6, 3); g.fill(); } g.globalAlpha = a; }
    if (o.back && r.trail) trail(g, r, tint); draw(g, k => hero(k, r, type, { t, gear, back: o.back }), null, 9); if (!o.back && r.trail) trail(g, r, tint); if (o.full && live && root.ArtFoes.FULL[type] && act !== 'fall' && act !== 'dodge') { g.save(); root.ArtFoes.FULL[type](g, t, r); g.restore(); } if (o.flash > 0) { g.globalAlpha = a * clamp(o.flash) * .4; draw(g, k => hero(k, r, type, { t, gear, back: o.back }), '#fff8e8', 9); } g.restore();
  } else {
    if (RISE[type]) { const at = g.getTransform().e / g.canvas.width; onScreen = at > .03 && at < .97; }
    const M = o.foe && o.foe.side === 'foe' && o.foe.id ? acting(type, act, t, face, !!o.back, o, tall) : null; if (M && RISE[type] && o.foe.guardian) POSE.set(o.foe, { y: M.y, r: M.r, b: M.b, h: M.h, w: M.w, sink: M.sink }); const show = M && M.as || act;
    const n = count(type, show), loop = LOOPS[show], f = loop ? Math.floor(((t * (M && (act === 'idle' || act === 'run') ? M.pace : 1) + (o.seed || 0) * .37) / loop % 1 + 1) % 1 * n) : Math.min(n - 1, Math.round(p * (n - 1))), m = g.getTransform(), d = Math.min(3, Math.max(.4, Math.ceil(grain(Math.hypot(m.a, m.b), z) * 5 - .001) / 5)), back = !!o.back; g.save(); g.scale(face, 1);
    if (act === 'windup') { halo(g, 6, -tall * .55, tall * .8, '#ff4a3a', .75 * p); } if (away && M && !(M.sink > .5)) oval(g, M.x, 1, (tall < 50 ? 15 : 33) * clamp(1 + M.y / 160, .5, 1), tall < 50 ? 5 : 10, 'rgba(6,16,24,.42)');
    const nm = root.ArtWild ? root.ArtWild.kind(o.named) : -1, own = M && M.kind || type, gone = M && act === 'fall' && LEAVE[type], pic = soon(own, show, f, back, d, false, carry, PROPS[own] ? -1 : nm); if (M && M.show) g.save(); if (M && M.sink > 0) { g.beginPath(); g.rect(-200, -300, 400, 303); g.clip(); g.translate(0, M.sink * tall); } if (M) { g.translate(M.x, M.y); if (M.r) g.rotate(M.r); g.scale(M.w, M.h); }
    if (M && !o.foe.awake && !o.foe.guardian && !o.foe.dead) asleep.push([type, d, carry, nm]); laid(g, pic, d, M, tall); if (gone && M.hold && root.Art.lite !== 2) extra(g, M.hold, d); if (o.flash > 0 && !gone) { g.globalAlpha = a * clamp(o.flash) * .7; const lit = soon(type, show, f, back, d, true, carry, nm); if (lit) laid(g, lit, d, M, tall, true); g.globalAlpha = a; } if (M && M.look && pic.eyes) looks(g, pic.eyes, M, t, tall); if (M && M.bits >= 0 && !(root.Art.lite > 1)) litter(g, LITTER[type], M.bits, tall); if (M && M.show) { g.restore(); around(g, type, M, tall); } g.restore(); if (gone && M.prop) { g.save(); g.scale(face, 1); extra(g, M.prop, d); g.restore(); }
  }
  if (under > 0 && under < 1) g.restore(); g.globalAlpha = a; if (live) { if (under) live.mole(g, t, under); if (act === 'drum') live.drummer(g, t); if (type === 'snail' && o.domed) live.snail(g, t, (o.domed === true ? 2.3 : o.domed) * 52 / z); } for (const s of o.status || []) if (STATUS[s]) { g.save(); STATUS[s](g, t, tall); g.restore(); } g.restore();
}
Object.assign(root.Art = root.Art || {}, { actor }); root.ArtMove = { picture, STATUS, kept, TALL, BOX, BIG, COUNT, OLD, FINE, roomOf, OWN, RISE, EASE, LEAVE, STAYS, GOING, BRISK, FADE, stay, early: () => { for (const a of asleep) foresee(...a); asleep.length = 0; early(); }, rest: () => { asleep.length = 0; }, sized };
})(typeof window === 'undefined' ? globalThis : window);
