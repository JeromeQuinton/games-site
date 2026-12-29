// Postcards: a still picture of the best moment of a ride, painted by the game's own drawing code and framed for sending home.
// During a ride this only notes when the thumb changed. The rules have no clock and no chance in them, so afterwards the same ride
// can be run again in a few milliseconds, the good moments picked out, and one of them drawn large. Nothing here touches a result.
// A card that is kept (album.js) holds only where everything was at its moment, so it can be painted again on any later day, even if the road has changed since.
(function (root) {
const A = root.Art, F = root.Feel, K = root.Core, { DT, clamp, mainY } = K, { CREAM, INK, LIGHT, disc, poly, halo, leaf, mix } = A, TAU = Math.PI * 2, $ = id => document.getElementById(id);
const WX = root.Weather, TR = root.Trails, BIG = "'Bowlby One', Impact, sans-serif", SMALL = 'Figtree, system-ui, sans-serif';

// ---- while riding: a handful of numbers
let C = null, first = null, turns = [], log = [], n = 0, thumbWas = false, gearWas = null, endAt = null;
function start(S, course) { const rushed = !!due; settle(); left = rushed ? news : null; news = null; if (told || !had || !ran || ran.mode !== 'done') had = AL() ? new Set(AL().got(AL().x.save()).concat(root.Special ? root.Special.got(AL().x.save()) : []).map(p => p.id)) : null; told = false; ran = S; C = course; turns = [{ n: -1, C }]; first = K.copy(S); log = []; n = 0; thumbWas = !!S.down; gearWas = S.G; found = null; }
function thumb(S, down) { if (down !== thumbWas || S.down !== thumbWas || S.G !== gearWas) { log.push([n, down, S.down, S.G]); thumbWas = down; gearWas = S.G; } n++; }

// The first ride can change to another road under way: see turn in quick.js.
function turn(S, course) { C = course; turns.push({ n, C, hx: S.hx }); }
const roadAt = k => turns.filter(q => q.n < k).pop().C;

// ---- afterwards: the same ride again, step by step
function again(upto, see) {
  C = turns[0].C; const S = K.copy(first); let i = 0, down = !!first.down; S.ev = [];
  for (let k = 0; k < upto; k++) { while (i < log.length && log[i][0] === k) { const q = log[i++]; down = q[1]; S.down = q[2]; S.G = q[3]; } for (const q of turns) if (q.n === k) { const got = new Uint8Array(q.C.items.length); got.set(S.got.subarray(0, got.length)); S.got = got; S.hx = q.hx; C = q.C; } K.step(S, C, down); if (see) see(S, down, k + 1); S.ev.length = 0; if (S.mode === 'done') break; }
  return S;
}
const RARE = { rope: 'm-rope', swing: 'm-swing', cannon: 'm-cannon', lode: 'm-lode', rod: 'm-rod', swarm: 'm-swarm', hush: 'm-hush', thief: 'm-thief' }, BEAST = { whale: 'm-moss', skin: 'm-isin', pipe: 'm-thrum', antler: 'm-hollow' };
const GIANT = { whale: 'Mossback swam by', skin: 'The skin Isinglass shed', pipe: 'Old Thrum’s spare arm', antler: 'Hollow’s old antler' };
// text, score, and how many steps in. A bolt is over in a blink.
const HELD = { lode: ['Upside down on a magnet', 9, 26], rod: ['Riding the lightning', 14, 4], swarm: ['Carried by fireflies', 11, 26] };
// How much there is to see from one place, and where to stand for it. The top quarter lies under the name and the stamps, so nothing there counts.
const SEEN = { cannon: 1.4, moth: 1.2, post: 1.1, rod: 1.1, flower: 1, chime: .9, swarm: .9, ring: .8, hoop: .8, card: .8, bell: .6, light: .6, beacon: .5, burr: .5, bramble: .3 };
let sights = null, ofC = null;
function look() {
  if (ofC === C) return sights; ofC = C; sights = C.items.filter(o => SEEN[o.t]).map(o => ({ x: o.x, y: o.y - (o.t === 'beacon' ? 1.5 : 0), w: SEEN[o.t], t: o.t, r: .8 }));
  // The faces: Mossback's, Hollow's, and the great whale of the magnet hall.
  if (C.ray) sights.push({ x: C.ray.x1 + 2.5, y: K.surf(C.ray, C.ray.x1 - 1, C.ray.x1 - 18) + 4.5, w: 5, t: 'face', r: 4 }); const g = C.pieces.find(p => p.stag); if (g) sights.push({ x: g.x1 + 5.5, y: K.surf(g, g.x1 - 1, g.x1 - 20) + 1, w: 5, t: 'face', r: 4.6 });
  for (const o of C.items) if (o.t === 'lode' && o.hull === 3) sights.push({ x: o.x + o.w + 4.5, y: o.cy + o.k * o.w - 8.5, w: 4, t: 'face', r: 2.4 }); return sights;
}
// m: only the kind of moment is needed. Gives the height of the view, how far across and how far down the courier stands, and how good it is.
// quick: a rough answer from a few places, used while looking through a whole ride.
function stand(S, m, quick) {
  const x = S.x, y = S.y, h = Math.max(0, mainY(C, x) - y), air = S.on < 0, giant = !C.daily && root.Giants && Giants.find(C), wide = Math.min(24, m.wide || 0) || (giant && Math.abs(x - giant[1]) < 26 ? 20 : 0);
  const v0 = wide || clamp(12.4 + Math.max(0, h - 4) * .75, 12.4, 19), a0 = m.k === 'hush' ? .52 : .47, f0 = wide ? .62 : S.rope >= 0 || S.swing ? .7 : air ? clamp(.72 - Math.max(0, h - 4) * .012, .62, .72) : .74, near = look().filter(o => Math.abs(o.x - x) < 40), hush = C.hush && !S.gentle && S.x > C.hush.from - 4 ? S.x - S.hx : 99, by = C.pieces.filter(p => p.x1 > x - 30 && p.x0 < x + 40); let best = null; if (near.some(o => o.t === 'face' && o.x > x - 6 && o.x < x + 32)) quick = 0;
  const tops = new Map(), top = X => { let t = tops.get(X); if (!t) tops.set(X, t = by.filter(p => X >= p.x0 && X <= p.x1).map(p => K.surf(p, X, x))); return t; };
  for (const v of m.k.startsWith('big') && !m.face ? [v0] : quick ? [v0, v0 * 1.32] : [v0, v0 * 1.16, v0 * 1.32, v0 * 1.5]) for (const at of quick ? [a0] : [a0, .28, .34, .4, .54]) for (const foot of quick ? [f0, .5, .8] : [f0, .5, .58, .66, .74, .8, .86]) {
    if (v > 25 || foot - 3.4 / v < .27) continue; const W = v * IW / IH, x0 = x - W * at, y0 = y - v * foot, n = {}; let q = 0;
    for (const o of near) { const u = (o.x - x0) / W, d = (o.y - y0) / v, r = o.r / v; if (o.t === 'face' && u > 0 && u < 1 && d > -r && d < .27 + r) q -= 3; if (u < r / 2.2 + .01 || u > .99 - r / 2.2 || d < .27 + r || d > .99 - r) continue; if (o.t !== 'face' && Math.abs(o.x - x) < 1.7 && Math.abs(o.y - y + 1.3) < 2.4) { q -= 1; continue; } n[o.t] = (n[o.t] || 0) + 1; q += n[o.t] < 3 ? o.w / n[o.t] : 0; }
    let land = 0; for (let i = 0; i < 8; i++) { const X = Math.round(x0 + W * (i + .5) / 8); for (const Y of top(X)) if ((Y - y0) / v < .93 && (Y - y0) / v > .27) { land++; break; } } q += Math.min(4, land) * .3; if (hush * 1 < W * at - 2) q += 1;
    q -= Math.abs(at - a0) * 3 + Math.abs(foot - f0) * 3 + (v / v0 - 1) * 5; if (!best || q > best.q + .15) best = { v, at, foot, q };
  }
  return best || { v: v0, at: a0, foot: f0, q: 0 };
}
let found = null, every = [], due = 0, had = null, news = null, left = null, told = true, ran = null; const AL = () => root.Album && root.Album.x ? root.Album : null;
// Every good moment of the ride, scored, then the best two that are well apart, and the arrival.
function moments() {
  if (found) return found; if (C.slip && root.SlipCard && info) { every = []; return found = [root.SlipCard.card(info.r)]; } { const q = AL() && root.Special && info && root.Special.card(info.r, AL().x.save()); if (q) { every = []; return found = [q]; } } const all = [], add = (k, at, x, score, text, more) => { const was = all.find(q => q.k === k); if (was && was.score >= score) return; if (was) all.splice(all.indexOf(was), 1); all.push(Object.assign({ k, n: at, x, score, text }, more)); };
  const big = []; if (!C.daily) { const q = root.Giants && Giants.find(C); if (q) big.push([q[1] - 9, 16.5, GIANT[q[0]], q[0] === 'whale' ? 20.5 : 20, BEAST[q[0]]]); }
  if (C.ray) big.push([C.ray.x0 + (C.ray.x1 - C.ray.x0) - 13, 17, 'Along Mossback’s back', 19.5, 'm-moss']); const snake = C.pieces.filter(p => p.serpent || p.look === 'serpent').pop(); if (snake) big.push([(snake.x0 + snake.x1) / 2, 16, 'Running on Isinglass', 18.5, 'm-isin']); const stag = C.pieces.find(p => p.stag); if (stag) big.push([stag.x0 + 60, 17, 'The day Hollow stood up', 31, 'm-hollow']);
  for (const q of big) q.span = /^m-/.test(q[4] || '') && q[3] !== 20 && q[3] !== 20.5 ? 7 : 0;
  if (C.whales) { const q = C.whales.filter(p => p.whale === 2).pop(); if (q) big.push([q.x1 - 22, 18, 'Across the great whale', 22]); }
  let ups = []; const plus = v => clamp(v, 0, 4.5) * .8, best2 = top => ups.filter(u => u.h > top.h * .72).sort((a, b) => b.v - a.v)[0]; let top = null, wingAt = null, swing = 0, holds = '', shot = 0, close = 99; const M = root.Moves; if (M) M.start();
  const S = again(n, (S, down, k) => {
    const ok = S.mode === 'run', h = mainY(C, S.x) - S.y, free = S.on < 0 && !S.ride && !S.carry && !S.swing && S.rope < 0;
    if (ok && free && S.x < C.end - 6) { const wing = down && S.vy > .3; if (!top || h > top.h + (top.wing && !wing ? 1.5 : wing && !top.wing ? -1.5 : 0)) top = { h, n: k, x: S.x, wing }; if (wing) { if (!wingAt) wingAt = [k, S.x, null]; if (k % 8 === 0) { const v = stand(S, { k: 'glide' }, 1).q; if (k - wingAt[0] > 12 && (!wingAt[2] || v > wingAt[2].v)) wingAt[2] = { v, n: k, x: S.x }; } } else wingAt = null; if (k % 8 === 0 && h > 3) { const v = stand(S, { k: 'leap' }, 1).q; ups.push({ v, n: k, x: S.x, h }); } } else if (ok && wingAt && k - wingAt[0] > 50) { const w = wingAt[2] || { n: (k + wingAt[0]) >> 1, x: (S.x + wingAt[1]) / 2, v: 0 }; add('glide', w.n, w.x, 4 + Math.min(7, (k - wingAt[0]) / 40) + plus(w.v), 'One long glide'); wingAt = null; } else wingAt = null;
    if (M) for (const id of M.watch(S, C)) { const at = free || !top ? { n: k, x: S.x, h: Math.max(0, h) } : top, b = best2(at), v = b ? b.v : 0; if (at.x < C.end - 6) add('move', b ? b.n : at.n, b ? b.x : at.x, 7 + M.find(id).pay * .6 + Math.min(4, at.h * .3) + plus(v), M.find(id).name); }
    if (S.on >= 0 && top) { if (top.h > 3.4) { const b = best2(top) || top; add('leap', b.n, b.x, 2 + Math.min(9, top.h * .6) + plus(b.v || 0), 'The highest leap'); } top = null; ups = []; }
    if (ok && S.swing && Math.sin(S.swing.a) > .45 && S.vx > 0) add('swing', k, S.x, 17, 'Swinging from a star'); if (ok && S.rope >= 0) { const p = C.items[S.rope]; if (S.x > (p.x0 + p.x1) / 2 - .2 && S.x < (p.x0 + p.x1) / 2 + .2) add('rope', k, S.x, 12 + (p.x1 - p.x0) * .06, 'Down the lantern line'); }
    if (ok && S.carry && HELD[S.carry.t] && !S.carry.hide) { const q = HELD[S.carry.t]; swing = S.carry.t === holds ? swing + 1 : 1; holds = S.carry.t; if (swing === q[2]) add(holds, k, S.x, q[1], q[0]); } else { swing = 0; holds = ''; }
    if (ok && C.hush && !S.gentle && S.x > C.hush.from + 12 && S.x < C.hush.to - 4 && !S.inv && S.x - S.hx < close) { close = S.x - S.hx; if (close < 6.4) add('hush', k, S.x, 13 - Math.max(0, close - 2) * .8, 'One step ahead of the Hush'); }
    for (const q of big) if (!q.done && ok && S.x >= q[0] - q.span) { if (q.span && k % 8 === 0 && S.x < q[0] + q.span) { const v = stand(S, { k: 'big', wide: q[3], face: 1 }).q; if (!q.pick || v > q.pick.v) q.pick = { v, n: k, x: S.x }; } if (S.x < q[0] + q.span) continue; q.done = 1; const b = q.pick || { n: k, x: S.x }; add('big' + q[0], b.n, b.x, q[1], q[2], { wide: Math.min(24, q[3]), rare: q[4], face: q.span ? 1 : 0 }); }
    if (ok && shot && k === shot) { shot = 0; if (S.ride) add('cannon', k, S.x, 12, 'Out of a cannon'); }
    for (const e of S.ev) if (e[0] === 'boom') shot = k + 14; else if (e[0] === 'card') add('card', k - 5, S.x, 8, 'A letter, found'); else if (e[0] === 'thiefcaught') add('thief', k - 12, S.x - 2, 14.5, 'The thief, nearly caught'); else if (e[0] === 'level' && e[1] === 3) add('fire', k + 20, S.x, 6, 'Flying along');
  });
  if (M) M.start(); all.sort((a, b) => b.score - a.score); all.forEach(q => { q.rare = q.rare || RARE[q.k]; }); every = all.slice(); const best = []; for (const q of all) if (best.length < 2 && best.every(o => Math.abs(o.x - q.x) > 24)) best.push(q);
  if (!best.length) { const half = again(n, (s, d, k) => { if (!best.length && s.mode === 'run' && s.on >= 0 && s.x > C.end * .55) best.push({ k: 'run', n: k, x: s.x, score: 1, text: 'On the road' }); }); void half; }
  const l = S.lights; best.push({ k: 'home', n, x: C.end, score: 0, text: l > 1 ? `Home with ${['', '', 'two', 'three', 'four', 'five', 'six'][l] || l} lights` : l ? 'Home with one light' : 'Home, safe and sound' }); endAt = { x: S.x, t: S.t, lights: l, done: S.mode === 'done' }; return found = best;
}

// ---- the picture itself
// The weather of the ride, if it had any. A card of another hour wears the same weather, and then the ride's own is put back.
const song = () => C.theme >= 200 && C.theme < 1000, plain = dark => Object.assign({}, C, { theme: C.theme % 100 + (dark ? 100 : 0) });
function scene(g, W, H, m, dark) {
  if (m.pose) return recall(g, W, H, m, dark); C = roadAt(m.n);
  if (!WX || !WX.on || song()) return still(g, W, H, m, song() ? C.theme : C.theme % 100 + (dark ? 100 : 0)); const [sky, hour] = WX.now;
  try { return still(g, W, H, m, WX.begin(plain(dark), `${sky} ${hour}`, { calm: false }).theme, sky); } finally { WX.begin(plain(night()), `${sky} ${hour}`, info.save); }
}
// A kept card, painted from what was written down. The sky it had is put on for the painting, and then taken off again.
function recall(g, W, H, m, dark) {
  const q = m.pose, own = () => song() ? C.theme : C.theme % 100 + (dark ? 100 : 0); if (!WX || song()) return still(g, W, H, m, own());
  const sky = WX.SKIES[q.sky] || 'clear', hour = WX.HOURS[q.hour] || 'own'; if (sky !== 'clear' || hour !== 'own') return still(g, W, H, m, WX.begin(plain(dark), `${sky} ${hour}`, { calm: false }).theme, sky); if (WX.on) WX.begin(plain(dark), 'clear own', null); return still(g, W, H, m, own());
}
// Where everything was at one moment, as plain numbers. Letters of the album are made from them.
function snap(m) {
  const album = root.Album; if (!album || !m) return ''; const past = []; let tilt = 0; const S = again(m.n, S => { past.unshift([S.x, S.y]); if (past.length > 91) past.pop(); const p = C.pieces[S.on], want = S.on < 0 ? clamp(S.vy * .022, -.3, .4) : p ? Math.atan(K.slope(p, S.x)) * .75 : 0; tilt += (want - tilt) * DT * 14; });
  C = roadAt(m.n); const at = album.road(C), home = m.k === 'home', c = S.carry, r = info.r, s = info.worn, air = info.air, T = root.Trails; if (at < 0) return ''; const gap = C.hush && !S.gentle && S.x > C.hush.from - 4 ? S.x - S.hx : 0;
  const f = (S.on >= 0 ? 1 : 0) | (S.down ? 2 : 0) | (gap > 0 && gap < 40 ? 4 : 0) | (S.ride ? 8 : 0) | (S.dash > 0 ? 16 : 0) | (S.rope >= 0 ? 32 : 0) | (S.swing ? 64 : 0) | (c && HELD[c.t] ? 128 : 0) | (S.thief ? 256 : 0) | (S.pow ? 512 : 0) | (home || song() ? 0 : 1024), view = f & 1024 ? stand(S, m) : null, num = v => Number.isFinite(v) ? v : 0;
  return album.pack({ road: at, k: m.k.startsWith('big') ? 'big' : m.k, text: m.text, day: Math.floor(Date.now() / 864e5), time: r.time, lights: r.lights, cap: info.cap, clean: r.clean, won: r.won, scarf: s.scarf, trail: Math.max(0, T.TRAILS.findIndex(q => q.id === s.trail)), pod: Math.max(0, T.LAMPS.findIndex(q => q.id === s.pod)), sky: air ? Math.max(0, WX.SKIES.indexOf(air[0])) : 0, hour: air ? Math.max(0, WX.HOURS.indexOf(air[1])) : 0, wide: m.wide || 0, t: S.t, x: S.x, h: mainY(C, S.x) - S.y, vx: S.vx, vy: S.vy, tilt, flow: Math.min(40, S.flow), f, held: S.lights, gap, a: S.swing ? S.swing.a : 0, ran: S.thief ? S.x - C.items[S.thief - 1].x : 0, far: S.thief ? S.gap : 0, view, pow: S.pow || 0, powT: S.powT || 0, ck: c ? num(c.k) : 0, cT: c ? num(c.T) : 0, cx: c && Number.isFinite(c.x) ? c.x - S.x : 0, cy: c && Number.isFinite(c.y) ? c.y - S.y : 0, song: C.id === 'whale', notes: r.notes, beats: r.beats, back: album.BACK.map(k => { const p = past[Math.min(k, past.length - 1)] || [S.x, S.y]; return [clamp(p[0] - S.x, -60, 60), clamp(p[1] - S.y, -60, 60)]; }) });
}
// And back again. If the road has changed since, the courier keeps their height above it, and holds the nearest thing of the same sort.
function posed(m, keep) {
  const q = m.pose, S = K.start(C, 'scarf'), f = q.f, KEEP = { light: 1, mote: 1, card: 1, wick: 1, hoop: 1 }, near = (t, x) => { let k = -1, d = 26; C.items.forEach((o, i) => { if (o.t !== t) return; const e = o.w && o.x + o.w > x && o.x <= x ? 0 : Math.abs(o.x - x); if (e < d) { d = e; k = i; } }); return k; };
  S.x = clamp(q.x, C.x0 + 1, C.end); S.y = mainY(C, S.x) - q.h; Object.assign(S, { vx: q.vx, vy: q.vy, flow: q.flow, t: q.t, lights: q.held, hx: f & 4 ? S.x - q.gap : S.x - 99, dash: f & 16 ? .1 : 0, ride: f & 8 ? {} : null, gentle: false, on: -1 });
  if (f & 1) { let d = 3; C.pieces.forEach((p, i) => { if (S.x < p.x0 || S.x > p.x1) return; const y = K.surf(p, S.x, S.x), e = Math.abs(y - S.y); if (e < d) { d = e; S.on = i; } }); if (S.on >= 0) S.y = K.surf(C.pieces[S.on], S.x, S.x); }
  if (f & 32) S.rope = C.items.findIndex(o => o.t === 'rope' && S.x >= o.x0 && S.x <= o.x1); if (f & 64) { const i = near('post', S.x); if (i >= 0) S.swing = { i, a: q.a }; } if (f & 128) { const t = q.k, i = near(t, S.x); if (i >= 0) { S.carry = { t, i, k: q.ck, T: q.cT, x: S.x + q.cx, y: S.y + q.cy, flip: t === 'lode' }; S.got[i] = 1; } }
  if (f & 512) { S.pow = q.pow; S.powT = q.powT; }
  if (f & 256) { const i = near('thief', S.x - q.ran); if (i >= 0) { S.thief = i + 1; S.gap = q.far; S.tflow = S.flow; S.tsweet = 0; S.got[i] = 1; } }
  C.items.forEach((o, i) => { if ((KEEP[o.t] || o.t === 'post' || o.t === 'ring') && (o.x || o.x0) < S.x - .5) S.got[i] = 1; }); const P = [[0, 0, 0]].concat(root.Album.BACK.map((k, i) => [k, ...q.back[i] || [0, 0]]));
  for (let k = 89; k >= 0; k--) { const i = Math.max(1, P.findIndex(p => p[0] >= k)), a = P[i - 1], b = P[i], u = (k - a[0]) / (b[0] - a[0]); keep(S.x + a[1] + (b[1] - a[1]) * u, S.y + a[2] + (b[2] - a[2]) * u); } return S;
}
function still(g, W, H, m, theme, sky) {
  const C2 = Object.assign(Object.create(null), C, { theme }), home = m.k === 'home', lite = F.lite, marks = C.items.map(o => [o.hit, o.shot, o.from]), woke = C.pieces.map(p => p.woke), own = A.REG[theme % 100 / 6 | 0], no = () => { };
  C.items.forEach(o => { delete o.hit; delete o.shot; }); C.pieces.forEach(p => { delete p.woke; }); F.lite = false; F.start(C2, !!C.secret);
  try {
    let hist = [], trail = [], tilt = 0, time = 0, down = false, flow = 0; const keep = (x, y, still) => { hist.unshift([x, y - 1]); if (hist.length > 90) hist.pop(); const nx = x - .15, ny = y - 1.72; if (!trail.length) for (let i = 0; i < 11; i++) trail.push([nx - i * .3, ny]); trail[0] = [nx, ny]; for (let i = 1; i < 11; i++) { const p = trail[i], a = trail[i - 1]; p[0] -= DT * (still ? 9 : 7); p[1] += Math.sin(time * 11 - i * .8) * DT * 5 + DT * (still ? -.6 : 1.2); const dx = p[0] - a[0], dy = p[1] - a[1], d = Math.hypot(dx, dy) || 1; p[0] = a[0] + dx / d * .32; p[1] = a[1] + dy / d * .32; } };
    const dry = sky && sky !== 'mist' && document.createElement('canvas').getContext('2d'), far = { x: 0, y: 0, v: 24 }, damp = (S, x, y, s) => { far.x = x - W / s * .47; far.y = y; WX.far(dry, W, H, far, s, time, S); WX.body(dry, S, x, y, trail, time, cols); }; if (dry) dry.canvas.width = dry.canvas.height = 1; // the last second and a half of rain, snow and footprints, off to one side
    const old = m.pose; if (old) { time = old.t; down = !!(old.f & 2); tilt = old.tilt; C.items.forEach(o => { if (o.t === 'beacon' && o.x < old.x) o.hit = time - 9; }); }
    const S = old ? posed(m, keep) : again(m.n, (S, d, k) => {
      time = k * DT; down = d; for (const e of S.ev) { const o = typeof e[1] === 'number' ? C.items[e[1]] : null; if (o && (e[0] === 'bounce' || e[0] === 'beacon')) o.hit = time; if (own && own.on) own.on(e, S, C, { puff: no, note: no, say: no, shake: no, buzz: no, time }); if (k > m.n - 200 && (e[0] === 'clean' || e[0] === 'land')) F.land(S, 9, time); }
      if (k > m.n - 260) F.pass(S, DT, time); if (k > m.n - 100 && S.mode !== 'back') { keep(S.x, S.y); const p = C.pieces[S.on], want = S.on < 0 ? clamp(S.vy * .022, -.3, .4) : p ? Math.atan(K.slope(p, S.x)) * .75 : 0; tilt += (want - tilt) * DT * 14; if (dry && k > m.n - 90) damp(S, S.x, S.y, H / 13); }
    });
    let x = S.x, y = S.y; const floor = C.pieces.filter(p => p.main).pop();
    if (home) { for (let i = 0; i < 70; i++) { time += DT; S.x = x = Math.min(C.end + 1.1, x + DT * 9); y = A.yAt(floor, x) - Math.sin(clamp((i - 40) / 30, 0, 1) * 1.7) * 1.5; keep(x, y, i > 40); } S.y = y; tilt = -.06; }
    // Where to stand. Close enough to see a face, far enough back to see what made it worth a picture.
    const h = Math.max(0, mainY(C, x) - y), air = S.on < 0 && !home, giant = !C.daily && Giants.find(C), wide = m.wide || (giant && Math.abs(x - giant[1]) < 26 ? 20 : 0), view = home || song() ? null : m.pose ? m.pose.view : stand(S, m), vh = home ? 14.5 : view ? view.v : wide || clamp(12.4 + Math.max(0, h - 4) * .75, 12.4, 19), s = H / vh, at = home ? .3 : view ? view.at : m.k === 'hush' ? .52 : .47, foot = home ? .8 : view ? view.foot : wide ? .62 : S.rope >= 0 || S.swing ? .7 : air ? clamp(.72 - Math.max(0, h - 4) * .012, .62, .72) : .74;
    const cx = x - W / s * at, cy = y - vh * foot, x0 = cx - 3, x1 = cx + W / s + 3, top = cy, bottom = cy + vh + 2, prog = clamp(cx / C.end, 0, 1), t = A.th(theme);
    for (const u of [2, 0]) A.backdrop(g, theme, W, H, cx, prog, time - u, Math.pow(17 / vh, .3), Math.min(h, 9), () => F.curtains(g, W, H, time, cols, home ? .8 : 0));
    if (sky) WX.far(g, W, H, { x: cx, y: cy + vh * .56, v: W / s }, s, time, S);
    if (home) { const k = H / 390; F.arrive(.02, Math.max(2, S.lights), cols, false); g.save(); g.scale(k, k); F.fireworks(g, W / k, H / k * .92, .62, time, false); g.restore(); }
    g.save(); g.scale(s, s); g.translate(-cx, -cy); if (!home) F.behind(g, S, x, y, cols); if (!C.daily) Giants.pass(g, S, C, t, time, false);
    const scene = root.Arrivals && Arrivals.has(C); A.finish(g, C2, time, home ? S.lights : 0, scene); A.ground(g, C2, S, x0, x1, time); if (sky) { WX.road(g, S, x0, x1, time); g.globalAlpha = 1; } F.crowd(g, x0, x1, time); F.road(g, S, time, cols); F.life(g, S, x0, x1, time, 0, cols); A.items(g, C2, S, x0, x1, time, true); g.globalAlpha = 1; if (scene) Arrivals.draw(g, C, time, x1, { t: home ? 3 : -1, hit: 1.4, home: Array.from({ length: home ? S.lights : 0 }, (_, i) => ({ home: i, in: true })), jobs: root.game ? root.game.save.jobs : {}, calm: false }); if (root.Rush && !home) { Rush.draw(g, S, C, x0, x1, time, q => mainY(C, q)); Rush.aura(g, S, x, y, time); g.globalAlpha = 1; }
    courier(g, S, { x, y, time, down, tilt, hist, trail, home, air }); if (sky) { WX.body(g, S, x, y, trail, time, cols); g.globalAlpha = 1; }
    if (C.hush && !S.gentle && S.x > C.hush.from - 4 && !home) A.hush(g, S.hx, top - 2, bottom + 2, time);
    if (!C.daily) Giants.pass(g, S, C, t, time, true); g.restore(); if (sky) { g.save(); WX.front(g, W, H, time); g.restore(); }
    return S;
  } finally { F.lite = lite; C.items.forEach((o, i) => ['hit', 'shot', 'from'].forEach((k, j) => { if (marks[i][j] === undefined) delete o[k]; else o[k] = marks[i][j]; })); C.pieces.forEach((p, i) => { if (woke[i] === undefined) delete p.woke; else p.woke = woke[i]; }); g.globalAlpha = 1; }
}
// The lantern the courier wears, wherever a carried light is drawn.
const lamp = (g, x, y, time, part = 0) => TR ? TR.lamp(g, info.save.pod, x, y, .46, time, part) : A.pod(g, x, y, .46, time);
function courier(g, S, o) {
  const { x, y, time, hist, trail, home } = o, carry = S.carry, flip = carry && carry.flip, hung = S.rope >= 0, glide = o.air && o.down && S.vy > 0 && !S.ride && !hung && !S.swing && !carry || hung; let tilt = o.tilt;
  const worn = info.save.trail, own = TR && worn && worn !== 'plain', lights = part => { if (!home) for (let i = Math.min(S.lights, 6) - 1; i >= 0; i--) { const q = hist[Math.min(hist.length - 1, 9 + i * 4)] || [x, y - 1]; lamp(g, q[0] - .9 - i * .2, q[1] + Math.sin(time * 4 + i) * .22 - .3, time, part); } };
  if (own) { lights(1); TR.draw(g, worn, { hist, lv: Math.max(2, K.flowLevel(S.flow)), time, cols, x, y, lite: false, calm: false }); g.globalAlpha = 1; lights(2); } else lights(0);
  if (carry && carry.hide) return; const lv = home || own ? 0 : K.flowLevel(S.flow); g.lineCap = 'round'; for (let i = 1; lv && i < Math.min(hist.length, 14 + lv * 10); i++) { g.globalAlpha = (1 - i / (14 + lv * 10)) * .22 * lv; g.strokeStyle = cols[i % 2 ? 0 : 1]; g.lineWidth = .9 * (1 - i / 50); g.beginPath(); g.moveTo(...hist[i - 1]); g.lineTo(...hist[i]); g.stroke(); } g.globalAlpha = 1;
  if (hung || S.swing) { const p = hung ? null : C.items[S.swing.i], hx = p ? p.x : x - .2, hy = p ? p.y : K.surf(C.items[S.rope], x - .2); for (const [w, c] of [[.42, CREAM], [.24, cols[0]]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 1.6); g.lineTo(hx, hy); g.stroke(); } if (hung) { halo(g, hx, hy, 1.6, LIGHT, .9); disc(g, hx, hy, .28, CREAM); } }
  halo(g, x - .4, y - 1.6, 3.4, CREAM, .28); if (!glide || hung) A.ribbon(g, trail, cols); if (flip) tilt = 0; if (S.ride) tilt = .3; if (S.swing) tilt = S.swing.a - 1.57; if (S.dash > 0) tilt = .5;
  g.save(); if (flip) { g.translate(0, 2 * (y - 1.25)); g.scale(1, -1); } A.courier(g, { x, y, phase: .55, air: (o.air || home) && !flip, vy: home ? -4 : S.vy, glide: glide && !hung, tilt, squash: 0, time, cols }); g.restore();
}

// Dropping in on the village, with the last few lights still in tow.
function visitor(g) { const s = 41, path = i => [4.9 - i * .62, 10.3 - i * .28 + Math.sin(i * .5) * .3]; g.save(); g.scale(s, s); for (let i = 3; i > 0; i--) { const q = path(i * 1.75 + 1.2); lamp(g, q[0], q[1] - 1.1, i); } halo(g, 4.6, 8.6, 3.6, CREAM, .3); A.courier(g, { x: 4.9, y: 10.3, air: true, glide: true, vy: 2, tilt: .1, squash: 0, time: 3.1, cols }); g.restore(); }

// ---- the card around it
const text = (g, s, x, y, font, fill, o = {}) => { g.font = font; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; if (o.line) { g.lineJoin = 'round'; g.lineWidth = o.line; g.strokeStyle = o.ink || INK; if (o.drop) g.strokeText(s, x, y + o.drop); g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const fit = (g, s, size, w, face, weight = 400) => { g.font = `${weight} ${size}px ${face}`; const q = g.measureText(s).width; return q > w ? Math.floor(size * w / q) : size; };
function stamp(g, x, y, w, h, tilt, col, word, big, art) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(tilt); const a = -w / 2, b = -h / 2, r = 4.2, edge = () => { g.beginPath(); const run = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / (r * 2.9)), ux = (x1 - x0) / L, uy = (y1 - y0) / L, st = L / n, th = Math.atan2(uy, ux); g.lineTo(x0, y0); for (let i = 0; i < n; i++) { const c = (i + .5) * st; g.lineTo(x0 + ux * (c - r), y0 + uy * (c - r)); g.arc(x0 + ux * c, y0 + uy * c, r, th + Math.PI, th, true); } }; run(a, b, -a, b); run(-a, b, -a, -b); run(-a, -b, a, -b); run(a, -b, a, b); g.closePath(); };
  g.save(); g.translate(3, 6); edge(); g.fillStyle = '#1c183655'; g.fill(); g.restore(); edge(); g.fillStyle = '#fffaf0'; g.fill(); g.beginPath(); g.rect(a + 10, b + 10, w - 20, h - 20); g.fillStyle = col; g.fill(); g.save(); g.clip(); halo(g, 0, b + h * .4, w * .62, '#ffffff', .38); g.save(); g.translate(0, b + h * .4); art(g); g.restore(); g.restore();
  if (big) text(g, big, 0, -b - 36, `400 ${fit(g, big, 25, w - 26, BIG)}px ${BIG}`, CREAM, { align: 'center', line: 6 }); text(g, word, 0, -b - 17, `800 ${fit(g, word, 14.5, w - 26, SMALL, 800)}px ${SMALL}`, CREAM, { align: 'center' }); g.restore();
}
const star = (g, r, c, k = .46) => poly(g, Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), c);
const ICON = {
  light: g => { g.scale(27, 27); A.pod(g, 0, .12, .82, .4); },
  bright: g => { g.scale(20, 20); for (const [x, y, r] of [[-1.05, .5, .6], [1.05, .5, .6], [0, -.2, .82]]) A.pod(g, x, y, r, .4); },
  express: g => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf(g, s * 12, 4 - i * 6, 34 - i * 5, 6, (s > 0 ? -.35 : Math.PI + .35) - s * i * .26, CREAM); disc(g, 0, 0, 20, INK); disc(g, 0, 0, 16, CREAM); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -10); g.moveTo(0, 0); g.lineTo(7, 4); g.stroke(); },
  clean: g => { star(g, 31, INK, .56); star(g, 24, '#fff6de', .54); star(g, 12, '#5ff0d8', .54); },
  moon: g => { g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, 24, .6, TAU - .9); g.arc(11, -3, 19, TAU - 1.2, .95, true); g.fill(); g.save(); g.translate(16, -9); star(g, 7, LIGHT); g.restore(); },
  vesper: g => { star(g, 30, INK, .5); star(g, 23, LIGHT, .48); },
  tune: g => { g.fillStyle = CREAM; g.strokeStyle = CREAM; g.lineWidth = 5; g.beginPath(); g.moveTo(-9, 12); g.lineTo(-9, -20); g.lineTo(17, -25); g.lineTo(17, 7); g.stroke(); poly(g, [[-11, -20], [19, -26], [19, -17], [-11, -11]], CREAM); disc(g, -15, 13, 8, CREAM); disc(g, 11, 8, 8, CREAM); },
  beat: g => { for (const r of [26, 17]) { g.strokeStyle = CREAM; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } disc(g, 0, 0, 8, LIGHT); }
};
function postmark(g, x, y, r, col, place, when) {
  g.save(); g.translate(x, y); g.rotate(-.16); g.globalAlpha = .82; g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; g.lineWidth = 3; for (const q of [r, r * .64]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const ring = (s, mid, dir) => { g.font = `800 ${r * .22}px ${SMALL}`; const w = [...s].map(c => g.measureText(c).width + r * .045), L = w.reduce((a, b) => a + b, 0), R = r * .82; let a = mid - dir * L / R / 2; [...s].forEach((c, i) => { a += dir * w[i] / R / 2; g.save(); g.rotate(a); g.translate(0, dir > 0 ? -R : R); g.fillText(c, 0, 0); g.restore(); a += dir * w[i] / R / 2; }); }; ring('GLIDEWICK POST', 0, 1); ring(place.toUpperCase(), 0, -1);
  g.font = `800 ${r * .27}px ${SMALL}`; g.fillText(when[0], 0, -r * .16); g.fillText(when[1], 0, r * .19); g.lineWidth = 3; for (let i = 0; i < 4; i++) { const Y = (i - 1.5) * r * .3; g.beginPath(); for (let k = 0; k <= 40; k++) g.lineTo(r * 1.12 + k * r * .036, Y + Math.sin(k * .62) * r * .06); g.stroke(); } g.restore();
}
const PW = 1600, PH = 900, B = 36, IW = PW - B * 2, IH = 690;
let info = null, cols = ['#ff5a4f', '#ffb52e'];
const course = () => C.name, night = () => C.theme >= 100 && C.theme < 200 || C.theme >= 11000, region = () => root.Courses.regions[info.zone];
function lightsHome() { const R = region(), best = info.save.best; return root.Courses.list.slice(R.from, R.from + R.n).reduce((a, c) => a + (best[c.id] && best[c.id].lights || 0), 0); }
// style: day, night or village.
function paint(cv, m, style) {
  cv.width = PW; cv.height = PH; const g = cv.getContext('2d'), dark = style === 'night', town = style === 'village', paper = dark ? '#17143a' : '#fff6de', ink = dark ? '#fff6de' : INK, r = info.r, R = region(), n = town ? lightsHome() : 0;
  g.fillStyle = paper; g.fillRect(0, 0, PW, PH); if (!town && root.AlbumArt) root.AlbumArt.frame(g, info.save.frame, PW, PH, B, IH, dark);
  if (town) { g.save(); for (let i = -2; i < 48; i++) { g.fillStyle = i % 2 ? '#ff5a4f' : '#2b3a8c'; const x = i * 58; for (const [y, h] of [[0, 18], [PH - 18, 18]]) poly(g, [[x, y + h], [x + 30, y + h], [x + 44, y], [x + 14, y]]); if (i * 58 < PH) for (const X of [0, PW - 18]) poly(g, [[X, x + 14], [X, x + 44], [X + 18, x + 30], [X + 18, x]]); } g.restore(); }
  g.save(); g.beginPath(); g.roundRect(B, B, IW, IH, 14); g.clip(); g.translate(B, B);
  if (town) { A.REG[info.zone].village(g, IW, IH, IH * 1.1, 8.6, n, 0); visitor(g); } else if (m.art) m.art(g, IW, IH); else scene(g, IW, IH, m, dark);
  { const q = g.createLinearGradient(0, 0, 0, IH * .42); q.addColorStop(0, '#0b0a1c70'); q.addColorStop(1, '#0b0a1c00'); g.fillStyle = q; g.fillRect(0, 0, IW, IH * .42); } g.restore();
  if (dark) { g.strokeStyle = LIGHT; g.lineWidth = 3; g.beginPath(); g.roundRect(B - 9, B - 9, IW + 18, IH + 18, 20); g.stroke(); } else { g.strokeStyle = '#1c183622'; g.lineWidth = 2; g.beginPath(); g.roundRect(B, B, IW, IH, 14); g.stroke(); }
  // stamps, from the right-hand corner
  const S = [], add = (icon, col, word, big) => S.push([icon, col, word, big]); if (town) add('light', '#e2553f', 'LIGHTS HOME', `${n}/36`); else { if (r.lights && !r.sym) add('light', '#e2553f', r.lights === 1 ? 'LIGHT HOME' : 'LIGHTS HOME', `${r.lights}/${info.cap}`);
    if (r.sym) { if (r.notes >= .9) add('tune', '#6a4bd0', 'THE TUNE', Math.floor(r.notes * 100 + 1e-6) + '%'); if (r.beats >= 24) add('beat', '#1f8a80', 'ON THE BEAT', r.beats + ''); } else if (r.song) { if (r.now[0]) add('tune', '#6a4bd0', 'THE TUNE', Math.floor(r.notes * 100) + '%'); if (r.now[1]) add('beat', '#1f8a80', 'ON THE BEAT', r.beats + ''); } else { if (r.lights >= 5) add('bright', '#c9671d', 'BRIGHT CARGO'); if (r.time <= C.swift && !C.night && !m.art) add('express', '#2b6fd0', 'EXPRESS'); } if (r.clean) add('clean', '#1f8a80', 'CLEAN RUN'); if (C.night && r.lights >= 3) add('moon', '#3a3690', 'MOON MARK'); if (r.won && !m.art) add('vesper', '#7a2fb0', 'BEAT VESPER'); }
  const sw = 112, sh = 136; S.forEach((q, i) => stamp(g, PW - B - 22 - sw - i * (sw + 9), B + 22 + (i % 2) * 7, sw, sh, [.035, -.045, .03, -.03, .04][i % 5], q[1], q[2], q[3], ICON[q[0]]));
  // the name, in the open sky
  const room = PW - B * 2 - 80 - S.length * (sw + 9), name = town ? R.village : m.name || course(), size = fit(g, name, 104, room, BIG); text(g, 'Greetings from', B + 34, B + 62, `800 35px ${SMALL}`, CREAM, { line: 9 }); text(g, name, B + 30, B + 76 + size * .84, `400 ${size}px ${BIG}`, dark ? '#dfe9ff' : LIGHT, { line: 16, drop: 7 });
  // the line underneath
  const y0 = B + IH, d = info.day === undefined ? new Date() : info.day ? new Date(info.day * 864e5) : null, MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], line = town ? (n >= 36 ? 'Every light is home' : n ? `${n} ${n === 1 ? 'light is' : 'lights are'} home` : 'Waiting for its first light') : m.text, facts = town ? [R.name, 'as it stands today'] : m.facts || [C.played ? 'A ride with the sky whales' : R.name, r.time.toFixed(1) + ' seconds', ...(C.night ? ['night run'] : C.daily ? ['daily course'] : C.secret ? ['secret road'] : [])];
  text(g, line, B + 8, y0 + 70, `400 ${fit(g, line, 46, 760, BIG)}px ${BIG}`, ink); text(g, facts.join('  ·  '), B + 9, y0 + 112, `700 27px ${SMALL}`, dark ? '#c3c8f0' : '#4b4674');
  postmark(g, 985, y0 + 70, 60, dark ? '#c3c8f0' : '#2b3a8c', m.art ? 'By air' : R.village, d ? [`${d.getDate()} ${MON[d.getMonth()]}`, d.getFullYear() + ''] : ['AIR', 'MAIL']);
  g.font = `400 52px ${BIG}`; g.save(); g.translate(PW - B - 46 - g.measureText('Glidewick').width, y0 + 66); g.scale(34, 34); A.pod(g, 0, 0, .86, .4, .15); g.restore(); text(g, 'Glidewick', PW - B - 8, y0 + 84, `400 52px ${BIG}`, dark ? LIGHT : '#e2453a', { align: 'right' }); text(g, 'Lights carried, roads unlikely', PW - B - 9, y0 + 116, `700 19px ${SMALL}`, dark ? '#c3c8f0' : '#4b4674', { align: 'right' });
  g.setTransform(1, 0, 0, 1, 0, 0); return cv;
}
// Hand back the large sheets that a picture this size leaves behind.
function tidy() { const c = C || root.Courses.list[0]; try { A.sky(c.theme, 2, 2); F.start(c, !!c.secret); F.dome(2, 2, 0); } catch (e) { } }

// ---- cards that were kept. Each one brings its own road, colours and weather, and the ride's are put back when it is done.
function cardOf(p) {
  const album = root.Album, X = album.x, s = X.save(), N = root.Courses, T = root.Trails, look = p.kind === 'night' ? 'night' : p.kind === 'village' ? 'village' : 'day', out = (C, zone, r, m, q = {}) => ({ place: p, look, C, m, cols: (X.scarves[q.scarf] || X.scarves[0]).slice(1, 3), info: { r, zone, cap: q.cap || 6, day: q.day || 0, save: { best: s.best, frame: s.frame, calm: s.calm, trail: (T.TRAILS[q.trail] || T.TRAILS[0]).id, pod: (T.LAMPS[q.pod] || T.LAMPS[0]).id } } });
  const none = { lights: 0, time: 0, now: [] }; if (look === 'village') return out(N.list[N.regions[p.r].from], p.r, none, { k: 'home' }); if (p.kind === 'special') { const k = root.Special.kept(p, s), c = out(N.list[0], 0, k.r, k.m, { day: k.day }); c.cols = k.cols; return c; } if (p.art) return out(N.list[0], 0, none, { k: 'art', art: p.art, name: p.name, text: p.line || p.name, facts: p.facts || ['A card from a story'] });
  let q = album.read(s.album[p.id]); if (!q) { const i = N.list.findIndex(c => c.id === p.id.replace(/-night$/, '')), b = s.best[p.id] || {}, l = Math.min(6, b.lights || 0); q = { road: p.id === 'whale' ? 210 : p.kind === 'secret' ? 200 + p.r : Math.max(0, i) * 2 + (look === 'night' ? 1 : 0), k: 'home', text: l > 1 ? `Home with ${['', '', 'two', 'three', 'four', 'five', 'six'][l]} lights` : l ? 'Home with one light' : 'Home, safe and sound', day: 0, time: b.time || 0, lights: l, held: l, cap: 6, clean: !!b.clean, scarf: s.scarf, trail: 0, pod: 0, sky: 0, hour: 0, t: 40, x: 1e9, h: 0, vx: 9, vy: 0, tilt: 0, flow: 0, f: 1, back: [], song: p.id === 'whale', notes: b.notes || 0, beats: b.beats || 0 }; }
  const C = album.course(q.road), at = q.road >= 300 ? q.road - 300 : q.road >> 1, zone = q.road >= 200 && q.road < 300 ? q.road === 210 ? 0 : q.road - 200 : N.regions.findIndex(R => at >= R.from && at < R.from + R.n), c = out(C, zone, { lights: q.lights, time: q.time, clean: q.clean, won: q.won, song: q.song, notes: q.notes, beats: q.beats, now: q.song ? [q.notes >= .9, q.beats >= X.pass] : [] }, { k: q.k, text: q.text, wide: q.wide, n: 0, x: q.x, pose: q }, q); if (C.night || C.theme >= 100 && C.theme < 200) c.look = 'night'; return c;
}
function as(c, f) {
  const was = [C, info, cols, WX && WX.on ? WX.now.join(' ') : '']; if (c.C.pieces.some(p => !p.spots)) A.build(c.C); C = c.C; info = c.info; cols = c.cols;
  try { return f(); } finally { [C, info, cols] = was; if (C && WX && (was[3] || WX.on)) WX.begin(plain(night()), was[3] || 'clear own', info && info.save); }
}
// The picture alone, small, for a page of the album.
function small(cv, p) {
  const c = cardOf(p), g = cv.getContext('2d'), W = cv.width, H = cv.height; as(c, () => { g.save(); if (c.look === 'village') { g.scale(W / IW, W / IW); A.REG[info.zone].village(g, IW, H * IW / W, IH * 1.1, 8.6, lightsHome(), 0); } else if (c.m.art) c.m.art(g, W, H); else scene(g, W, H, c.m, c.look === 'night'); g.restore(); });
}

// ---- after a ride: the best moment goes in the album. It waits until the results are up, so nothing stutters.
function settle() {
  if (!due) return; clearTimeout(due); due = 0; if (!AL() || !info || !info.save || !had) return; let list = [], rare = {}; try { list = moments(); for (const m of every) if (m.rare && (!rare[m.rare] || rare[m.rare].score < m.score)) rare[m.rare] = m; } catch (e) { }
  try { const s = AL().x.save(), own = root.Special && root.Special.of(info.r); if (own) root.Special.keep(info.r, s, had); news = AL().take({ C, had, best: list[0], rare: Object.entries(rare), snap, own: !!own }); news.rare = rare; if (own) news.extra = root.Special.after(s); if (left) { news.prizes = left.prizes.concat(news.prizes); news.was = news.was && left.was; if (left.extra && left.extra.prizes.length) { news.extra = news.extra || { news: [], prizes: [], n: left.extra.n, total: left.extra.total }; news.extra.prizes = left.extra.prizes.concat(news.extra.prizes); } left = null; } } catch (e) { news = null; } label(); tuck(); dispatchEvent(new Event('tucked'));
}
function label() {
  const b = $('pcbtn'), q = b && b.querySelector('span'); if (!q || !news) return; const N = news, X = N.extra || { news: [], prizes: [] }, k = N.news.length + X.news.length, p = !N.seen && (N.prizes[N.prizes.length - 1] || X.prizes[X.prizes.length - 1]); b.classList.toggle('first', !N.was); b.classList.toggle('new', !!(k || p || !N.was));
  const say = !N.was ? had.size && !held ? ['Your postcards are kept now', `${N.n} in your album already${N.prizes.length ? `, and ${N.prizes.length} ${N.prizes.length > 1 ? 'prizes' : 'prize'} won` : ''}`] : [N.n > 1 ? 'Your first postcards' : 'Your first postcard', 'A picture of your ride. Each new road gives you one. Collect them to win prizes.'] : p ? [`You won: ${p.name}`, `${k > 1 ? `${k} new postcards` : 'A new postcard'}. See your prizes`] : k ? N.news.length ? [k > 1 ? `${k} new postcards` : 'New postcard', `${N.n} in your album`] : [k > 1 ? `${k} special postcards` : 'A special postcard', `${X.n} of ${X.total} on their own page`] : ['Postcard'];
  q.innerHTML = `<b>${say[0]}</b>${say[1] ? `<small>${say[1]}</small>` : ''}`; b.setAttribute('aria-label', say.join('. '));
}

// Only the card that goes in by itself, with the results in view, is heard. One hurried in by the next ride is not.
const hear = k => { if (root.Sound) root.Sound.play(k); }, went = () => { settle(); if (!news || document.hidden) return; const X = news.extra || { news: [], prizes: [] }; if (news.news.length + X.news.length) hear('cardin'); if (news.prizes.length + X.prizes.length) hear('prize'); };

// ---- the screen
const CSS = `#pcbtn{position:fixed;left:calc(10px + var(--sl));top:calc(10px + var(--st));min-height:48px;padding:7px 14px 7px 9px;display:flex;align-items:center;gap:10px;background:#fff6de;box-shadow:0 4px 0 #1c183699;transform:rotate(-2deg);font-size:15px;text-align:left;max-width:300px}#pcbtn i{flex:none}#pcbtn b,#pcbtn small{display:block}#pcbtn small{text-wrap:balance;font-size:13px;font-weight:600;line-height:1.2;margin-top:1px}#pcbtn.new{background:#ffd84f}#pcbtn i{width:44px;height:30px;border-radius:3px;border:3px solid #fff;outline:1px solid #1c183633;background:radial-gradient(circle at 74% 30%,#fff1c4 0 4px,transparent 5px),linear-gradient(#3a92f2,#ffb7a0 62%,#23a07c 63%);position:relative}#pcbtn i::after{content:"";position:absolute;right:-7px;top:-8px;width:10px;height:12px;background:#ff5a4f;border:2px solid #fff}#card:has(>#pcbtn.tuck){position:relative}#card>#pcbtn.tuck{position:absolute;left:auto;right:calc(12px + var(--sr));top:8px;width:58px;min-width:0;padding:0;justify-content:center;gap:0}#pcbtn.tuck span{display:none}#pcbtn.tuck.new::before{content:"New";position:absolute;left:-10px;bottom:-5px;z-index:1;background:#ff5a4f;color:#fff;font-size:12px;line-height:1;padding:3px 5px;border-radius:6px}#card:has(>#pcbtn.tuck)>h2,#card:has(>#pcbtn.tuck)>h2+p{padding-right:64px}#card:has(>#pcbtn.tuck)>.won{flex-wrap:wrap;row-gap:3px}
#pcard{position:absolute;inset:0;z-index:4;background:#1c1836;color:#fff6de;display:grid;grid-template-columns:minmax(0,1fr) clamp(204px,29cqw,320px);gap:14px;align-items:center;padding:calc(8px + var(--st)) calc(12px + var(--sr)) calc(8px + var(--sb)) calc(12px + var(--sl))}
#pcard .pic{position:relative;justify-self:center;width:min(100%,calc((100cqh - 16px - var(--st) - var(--sb)) * 16 / 9));aspect-ratio:16/9;border-radius:6px;background:#2a2550;display:grid;place-items:center}#pcard .pic>*{grid-area:1/1}#pcard img,#pcard .pic canvas{width:100%;height:100%;display:block;border-radius:6px;box-shadow:0 6px 24px #0008;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;touch-action:auto;pointer-events:auto}#pcard .pic p{margin:0;font-size:17px;z-index:1;background:#1c1836d9;padding:8px 16px;border-radius:12px}
#pcard .side{display:flex;flex-direction:column;gap:clamp(5px,2cqh,14px)}#pcard .flip{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;text-align:center;gap:4px;font-size:15px;line-height:1.15}#pcard .flip small{display:block;font-size:13px;font-weight:500;opacity:.8}#pcard .flip button{padding:0;min-height:44px;font-size:24px;background:#ffffff1f;color:#fff6de}#pcard .flip button:disabled{opacity:.35}
#pcard .looks{display:flex;gap:6px}#pcard .looks button{flex:1;min-height:44px;padding:4px 2px;font-size:14.5px;background:#ffffff1f;color:#fff6de}#pcard .looks button[aria-pressed=true]{background:#fff6de;color:#1c1836}#pcard .send{display:flex;align-items:center;justify-content:center;text-decoration:none;min-height:50px;width:100%;border-radius:14px;font-size:22px}#pcard .send[aria-disabled=true]{opacity:.5}#pcard .hold{margin:0;text-wrap:balance;font-size:14px;line-height:1.25;font-weight:700;text-align:center;border-radius:10px;padding:3px 6px}#pcard .hold.look{background:#ffd84f;color:#1c1836}#pcard .two{display:flex;gap:6px}#pcard .two>*{flex:1 1 0;min-width:0}#pcard .keep{min-height:46px;padding:4px 6px;font-size:14.5px;background:#ffffff1f;color:#fff6de}#pcard .keep:disabled{opacity:1;background:none;box-shadow:inset 0 0 0 2px #ffffff40}#pcard .pcbook{min-height:44px;background:#fff6de;color:#1c1836}#pcard .shut{min-height:44px;background:#ffffff1f;color:#fff6de}@container stage (max-height:350px){#pcard .send{min-height:46px;font-size:20px}#pcard .side{gap:4px}#pcard .hold{line-height:1.15;padding:2px 6px}}`;
const HOLD = 'Press and hold the picture to save it';
let ui = null;
function offer(o) {
  if (!C || !n || !$('card')) return; info = Object.assign({ air: WX && WX.on ? WX.now.slice() : null, worn: { scarf: o.save.scarf, trail: o.save.trail, pod: o.save.pod } }, o); cols = o.cols; if (!$('pcstyle')) { const s = document.createElement('style'); s.id = 'pcstyle'; s.textContent = CSS; document.head.append(s); }
  const b = document.createElement('button'); b.id = 'pcbtn'; b.innerHTML = '<i></i><span><b>Postcard</b></span>'; b.setAttribute('aria-label', 'Postcard'); b.onclick = () => { if (root.Sound) { Sound.wake(); Sound.play('tap'); } settle(); const more = news && !news.prizes.length && news.extra && news.extra.prizes.length; if (news && news.was && (news.prizes.length || more) && !news.seen) { news.seen = true; label(); AL().open(() => b.focus({ preventScroll: true }), true, more ? 5 : undefined); } else open(); }; $('card').prepend(b); tuck(); if (AL()) { due = setTimeout(went, 450); told = true; }
}
// Kept, but not mentioned: the very first card has enough on it. A prize is always told.
let held = false;
function later() { settle(); const b = $('pcbtn'); if (!b || !news || news.was || news.prizes.length) return; b.remove(); held = true; AL().x.save().taught.pc = 0; AL().x.store(); }
// On the smallest screens the news can fill the whole left side. Then the button is a small picture in the corner of the results.
function tuck() {
  const b = $('pcbtn'), p = $('pride'); if (!b) return; b.classList.remove('tuck'); const side = $('card').offsetLeft; b.style.maxWidth = side > 140 ? Math.min(310, side - 22) + 'px' : ''; if (p && !p.hidden && [...p.children].some(q => q.offsetHeight && p.offsetTop + q.offsetTop - (q.offsetParent === p ? 0 : p.offsetTop) < b.offsetTop + b.offsetHeight + 4)) b.classList.add('tuck');
}
addEventListener('resize', () => setTimeout(tuck, 60)); addEventListener('pagehide', () => settle()); document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
function open() {
  if (ui) return; settle(); let list; try { list = moments().slice(); if (news) for (const id of news.news) { const m = news.rare[id]; if (m && !list.includes(m)) list.unshift(m); } } catch (e) { list = [{ k: 'home', n, x: C.end, text: 'Home, safe and sound' }]; }
  view(list.map(m => ({ m })), 0, night() ? 'night' : 'day', () => { const b = $('pcbtn'); if (b) b.focus({ preventScroll: true }); });
}
// Look through cards that were kept. places: from Album.got.
function kept(places, i, back) { if (!ui) view(places.map(cardOf), i, '', back); }
function view(list, i, look, back) {
  if (!$('pcstyle')) { const s = document.createElement('style'); s.id = 'pcstyle'; s.textContent = CSS; document.head.append(s); }
  const mine = !!look, looks = !mine ? [] : song() ? [['day', 'Dusk'], ['village', 'Village']] : [['day', 'Day'], ['night', 'Night'], ['village', 'Village']], el = document.createElement('section'); el.id = 'pcard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Postcard');
  el.innerHTML = `<div class="pic"><p>Painting your postcard…</p></div><div class="side"><div class="flip"><button data-d="-1" aria-label="${mine ? 'Moment before' : 'Card before'}">‹</button><span role="status"></span><button data-d="1" aria-label="${mine ? 'Next moment' : 'Next card'}">›</button></div>${mine ? `<div class="looks">${looks.map(q => `<button data-look="${q[0]}">${q[1]}</button>`).join('')}</div>` : ''}<div class="two"><a class="go send" role="button" tabindex="0" aria-disabled="true">Save</a><button class="keep" hidden></button></div><p class="hold" role="status">${HOLD}</p><div class="two">${mine && AL() ? '<button class="pcbook">Album</button>' : ''}<button class="shut">Back</button></div></div>`;
  ui = { el, list, i, look, back, mine, turn: 0, blob: null, file: null, url: '', noShare: false }; $('stage').append(el); const q = s => el.querySelector(s), u = ui;
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const was = u.i; u.i = clamp(u.i + +b.dataset.d, 0, list.length - 1); if (u.i !== was) hear('page'); show(); }); el.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { u.look = b.dataset.look; show(); }); q('.shut').onclick = close; q('.send').onclick = send; q('.send').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter' && !q('.send').href) { e.preventDefault(); q('.send').click(); } };
  q('.keep').onclick = () => { const m = u.list[u.i].m, s = AL().x.save(); if (!m.card) return; s.album[AL().placeOf(C)] = m.card; AL().x.store(); keeper(u); hear('cardin'); tell(`This is your album picture for ${course()} now`, true); }; if (q('.pcbook')) q('.pcbook').onclick = () => { hear('page'); close(); AL().open(() => { const b = $('pcbtn'); if (b) b.focus({ preventScroll: true }); }); };
  // The game turns off the long press everywhere else. On the picture it is how you keep it.
  el.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.stopPropagation(); }); addEventListener('keydown', esc); q('.shut').focus({ preventScroll: true }); show();
}
// The album keeps one picture for each road. This is where another moment, or a later ride, can take its place.
function keeper(u) {
  const b = u.el.querySelector('.keep'), m = u.list[u.i].m, s = AL() && AL().x.save(), id = s && u.mine && !m.art ? AL().placeOf(C) : ''; b.hidden = !(u.mine && id && s.best[id] && u.look === (night() ? 'night' : 'day')); if (b.hidden) return; if (m.card === undefined) try { m.card = snap(m); } catch (e) { m.card = ''; }
  const inside = !!m.card && Object.values(s.album).includes(m.card); if (!m.card) b.hidden = true; b.disabled = inside; b.textContent = inside ? '✓ In album' : 'Put in album';
}
const HELLO = 'It is kept in your album. Collect more to win prizes.';
const esc = e => { if (e.key === 'Escape') close(); };
const tell = (s, loud) => { const p = ui && ui.el.querySelector('.hold'); if (p) { p.textContent = s; p.classList.toggle('look', !!loud); } };
const drop = u => { if (u.url) URL.revokeObjectURL(u.url); u.url = ''; u.blob = u.file = null; const i = u.el.querySelector('img'); if (i) { i.onerror = i.onload = null; i.removeAttribute('src'); i.remove(); } const c = u.el.querySelector('.pic canvas'); if (c) { c.width = c.height = 1; c.remove(); } };
function close() { const u = ui; if (!u) return; ui = null; removeEventListener('keydown', esc); drop(u); u.el.remove(); tidy(); if (u.back) u.back(); }
const fonts = () => { const f = document.fonts; if (!f || !f.load) return Promise.resolve(); return Promise.race([Promise.all(["400 40px 'Bowlby One'", '700 20px Figtree', '800 20px Figtree'].map(q => f.load(q).catch(() => { }))), new Promise(r => setTimeout(r, 2500))]); };
const canShare = u => { try { return !u.noShare && !!u.file && !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [u.file] }); } catch (e) { return false; } };
function button(u) { const a = u.el.querySelector('.send'), sh = canShare(u); a.textContent = sh ? 'Share' : 'Save'; a.setAttribute('aria-disabled', !u.blob && !u.data); if (!sh && u.url) { a.href = u.url; a.download = u.name; a.target = '_blank'; a.rel = 'noopener'; } else for (const k of ['href', 'download', 'target']) a.removeAttribute(k); }
async function show() {
  const u = ui, turn = ++u.turn, c = u.list[u.i], m = c.m, look = u.look || c.look, inside = f => u.mine ? f() : as(c, f), q = s => u.el.querySelector(s), town = look === 'village', live = () => ui === u && u.turn === turn; drop(u); u.data = ''; button(u); keeper(u); tell(HOLD); if (u.mine && news && !news.was) { news.was = u.hello = true; label(); tell(HELLO, true); setTimeout(() => { if (ui === u && u.el.querySelector('.hold').textContent === HELLO) tell(HOLD); }, 6000); } else if (u.hello && turn === 1) tell(HELLO, true); let p = q('.pic p'); if (!p) { p = document.createElement('p'); q('.pic').append(p); } p.textContent = 'Painting your postcard…';
  const place = inside(() => town ? region().village : m.name || C.name); q('.flip span').innerHTML = !u.mine ? `${c.place.kind === 'rare' ? c.place.name : place}<small>${c.look === 'night' ? 'by night, ' : ''}${u.i + 1} of ${u.list.length}</small>` : town ? `${place}<small>as it is now</small>` : `${m.text}<small>${u.i + 1} of ${u.list.length}</small>`; const [a, b] = u.el.querySelectorAll('[data-d]'); const still = u.mine && town; a.disabled = still || !u.i; b.disabled = still || u.i === u.list.length - 1; u.el.querySelectorAll('[data-look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === u.look));
  await fonts(); await new Promise(r => setTimeout(r, 40)); if (!live()) return; const cv = document.createElement('canvas');
  try { inside(() => paint(cv, m, look)); } catch (e) { cv.width = cv.height = 1; u.error = e; p.textContent = 'This one would not come out. Try another view.'; tell('The other views may still work'); return; }
  u.place = place; u.name = 'glidewick-' + place.toLowerCase().replace(/[^a-z]+/g, '-') + '.jpg'; const asCanvas = () => { if (!live()) return; const i = q('img'); if (i) i.remove(); p.remove(); q('.pic').append(cv); tell('Take a screenshot to keep this one', true); };
  try { u.data = cv.toDataURL('image/jpeg', .93); } catch (e) { u.data = ''; }
  const blob = await new Promise(r => { try { cv.toBlob(r, 'image/jpeg', .93); } catch (e) { r(null); } }); if (!live()) { cv.width = cv.height = 1; return; }
  u.blob = blob; if (blob) { u.url = URL.createObjectURL(blob); try { u.file = new File([blob], u.name, { type: 'image/jpeg' }); } catch (e) { } } button(u); if (u.data.length < 100 && !u.url) return asCanvas();
  // A data address is tried first, because phones can save one from anywhere. A page that refuses it gets the other kind.
  const img = new Image(), tries = [u.data.length > 99 && u.data, u.url].filter(Boolean); img.alt = `Postcard from ${place}. ${town ? '' : m.text}`; img.draggable = true; img.onload = () => { if (!live()) return; p.remove(); cv.width = cv.height = 1; }; img.onerror = () => { tries.shift(); if (tries.length) img.src = tries[0]; else asCanvas(); }; q('.pic').append(img); img.src = tries[0];
}
function send(e) {
  const u = ui; if (!u) return; if (!u.blob) { e.preventDefault(); return tell(u.data ? HOLD : 'Nearly ready…', true); }
  if (!canShare(u)) return void tell(`Look in your downloads. Not there? ${HOLD}`, true); // the link itself does the saving
  e.preventDefault(); tell('Opening your phone’s sharing…'); const no = err => { if (ui !== u) return; if (err && err.name === 'AbortError') return tell(`Not sent. ${HOLD}`); u.noShare = true; button(u); tell(`Sharing is not allowed here. ${HOLD}`, true); };
  try { const w = navigator.share({ files: [u.file], title: 'Glidewick', text: `Greetings from ${u.place}` }); if (w && w.then) w.then(() => { if (ui === u) tell('On its way'); }, no); else no(); } catch (err) { no(err); }
}
root.Postcard = { get every() { moments(); return every; }, kept, small, settle, snap, get news() { return news; }, again, start, turn, thumb, offer, later, open, close, moments, paint, get end() { return endAt; }, get ui() { return ui; }, get notes() { return log.length; } };
})(window);
