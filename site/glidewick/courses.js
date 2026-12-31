// The Sunleaf and Glasswind courses, and the night version of each. A course is written left to right: ground, gaps, ledges, then what sits on them. y grows downwards.
(function (root) {
const { STEP, start, step, surf, DT, slope, THINGS, flight } = root.Core;
const SWIFT = { belt: 9, haste: 5, look: 'swift' };
function Course(meta, write) {
  const pieces = [], items = [], says = [], shots = [], later = [], decor = []; let x = 0, y = 0, k = 0, cur = null;
  const hermite = (len, dy, k0, k1) => { const n = Math.round(len / STEP), a = []; for (let i = 0; i <= n; i++) { const u = i / n, u2 = u * u, u3 = u2 * u; a.push((u3 - 2 * u2 + u) * len * k0 + (-2 * u3 + 3 * u2) * dy + (u3 - u2) * len * k1); } return a; };
  const open = o => { cur = Object.assign({ x0: x, ys: [y], main: true, look: meta.look }, o); pieces.push(cur); };
  const place = (list, ox, base) => { for (const it of list || []) later.push({ it, ox, base }); };
  const w = {
    // Ground: length, drop, slope at its end, items.
    g(len, dy, end = 0, list) { if (!cur) open(); const a = hermite(len, dy, k, end), ox = x, p = cur; for (let i = 1; i < a.length; i++) p.ys.push(y + a[i]); place(list, ox, p); x += (a.length - 1) * STEP; y += dy; k = end; return w; },
    gap(dx, dy, list, o) { cur.x1 = x; const ox = x, oy = y; cur = null; place(list, ox, d => oy + dy * d / dx); x += dx; y += dy; k = 0; open(o); return w; },
    // Upper or lower path that rejoins later: offset from here, then its own ground.
    ledge(dx, dy, len, drop, list, o) { const a = hermite(len, drop, 0, o && o.end || 0), p = Object.assign({ x0: x + dx, ys: a.map(v => y + dy + v), main: false, look: 'bough' }, o); p.x1 = p.x0 + (a.length - 1) * STEP; pieces.push(p); place(list, p.x0, p); return w; },
    // A line to hang from: where it starts from here, length, drop, slope at each end.
    rope(dx, dy, len, drop, k0 = .4, k1 = -.4, list) { const o = { t: 'rope', x: x + dx, x0: x + dx, ys: hermite(len, drop, k0, k1).map(v => y + dy + v) }; o.x1 = o.x0 + (o.ys.length - 1) * STEP; o.id = items.length; items.push(o); place(list, o.x0, o); return w; },
    // A camera move from here: { zoom: extra width, up: shift the view up, roll: tilt in radians, ahead: look further ahead }.
    shot(d, len, o) { shots.push(Object.assign({ x: x + d, w: len }, o)); return w; },
    say(text, d = 0) { says.push({ x: x + d, text }); return w; }, here: () => ({ x, y })
  };
  write(w); { const g = pieces.filter(p => p.main), a = g[g.length - 2], b = g[g.length - 1]; if (a && b.x0 - a.x1 > 20) shots.push({ x: a.x1 - 5, w: b.x0 - a.x1 + 6, zoom: 8, up: 1 }); } cur.x1 = x; for (const p of pieces) if (p.ys.length < 3) throw Error(meta.id + ': a piece with no length at ' + p.x0);
  const C = Object.assign({ pieces, items, says, shots, decor, x0: 0, end: x - 26, last: x }, meta);
  const drop = [];
  for (const { it, ox, base } of later) {
    const [t, d, a, b, c] = it, X = ox + d, top = typeof base === 'function' ? base(d) : surf(base, X, base.lift ? X : 0), add = o => { o.id = items.length; items.push(o); };
    if (t === 'row') for (let i = 0; i < a; i++) { const xx = X + i * 1.7; drop.push([xx, (typeof base === 'function' ? base(d + i * 1.7) : surf(base, xx, xx)) - (b || 1)]); }
    else if (t === 'line' || t === 'free') drop.push([t, X, a, b, base]);
    else if (t === 'ring') { add({ t, x: X, y: top - a, tx: X + b[0], ty: top - a + b[1], ex: b[2] || 11, ey: b[3] || 0, road: c }); }
    else if (t === 'draft') add({ t, x: X, y: top + (c || 6), w: a, h: b });
    else if (t === 'moth') add({ t, x: X, y: top - a, a: b == null ? 1 : b, p: c || 0 });
    else if (t === 'bramble') add({ t, x: X, y: top, w: a || 1.6, h: b || 1.3, k: c || 0 });
    else if (t === 'burr') add({ t, x: X, y: top - a, r: b || 1, up: c || 0 });
    else if (t === 'post') add({ t, x: X, y: top - a });
    else if (t === 'wind') add({ t, x: X, y: top + (it[5] || 5), w: a, h: b, d: c });
    else if (t === 'flower') add({ t, x: X, y: top - (b || 0), v: a || 16.5 });
    else if (t === 'gust') add({ t, x: X, y: top, v: a || 16, s: b || 14 });
    else if (t === 'beacon') add({ t, x: X, y: top });
    else if (THINGS[t]) add(Object.assign({ t, x: X, y: top - (a || 0) }, THINGS[t].make && THINGS[t].make(it, X, top)));
    else add({ t, x: X, y: top - (a || 1) });
  }
  if (C.spice) season(C);
  C.beat = 60 / (BPM[C.song] || 120) / (C.night ? 1.05 : 1);
  C.main = []; for (let q = 0; q <= x + 60; q += 2) { let v = null, last = null, next = null; for (const p of pieces) if (p.main) { if (q >= p.x0 && q <= p.x1) v = surf(p, q, q); else if (p.x1 < q) last = p; else if (!next) next = p; } if (v == null) { const a = last ? last.ys[last.ys.length - 1] : 0, b = next ? next.ys[0] : a; v = Math.max(a, b); } C.main.push(v); }
  index(C); inTime(C); signs(C); lowRoads(C);
  // Motes trace the line a good jump takes, found by running the real rules.
  const found = [];
  for (const m of drop) {
    if (m[0] !== 'line' && m[0] !== 'free') { found.push(m); continue; }
    const [kind, X, hold, v, base] = m, S = start(C, 'scarf'); S.on = pieces.indexOf(base); if (S.on < 0) throw Error(meta.id + ': a line must start on ground at ' + X); S.x = X - .3; S.y = surf(base, S.x, S.x); S.s = v || 10.8; S.vx = S.s; S.lights = 0; S.G.base = 9.6; S.mode = 'run'; S.hx = -1e9;
    let air = 0, travelled = 0, lx = S.x; const h = Array.isArray(hold) ? hold : [hold];
    for (let i = 0; i < 480; i++) {
      const flying = S.on < 0; if (flying) air += DT; let down = false, T = kind === 'line' ? air + (flying || i ? 0 : 0) : air, sum = 0; for (let j = 0; j < h.length; j++) { sum += h[j]; if (T < sum) { down = j % 2 === 0; break; } }
      if (kind === 'free' && !flying) down = false; if (kind === 'line' && i === 0) down = true;
      step(S, C, down); if (S.mode !== 'run') break; travelled += S.x - lx; lx = S.x;
      if (S.on < 0 && travelled > 1.7) { travelled = 0; found.push([S.x, S.y - .8]); }
      if (air > .1 && S.on >= 0) break;
    }
  }
  for (const o of items.slice()) if (o.t === 'ring') { const T = clampT(o), n = Math.round(Math.hypot(o.tx - o.x, o.ty - o.y) / 1.9); for (let i = 1; i < n; i++) { const u = i / n, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, c = 1 - a, d = u ** 3 - u * u; found.push([a * o.x + b * 11 * T + c * o.tx + d * o.ex * T, a * o.y + b * 0 + c * o.ty + d * o.ey * T, 1]); } }
  const keep = []; for (const q of found) if (!keep.some(r => Math.abs(r[0] - q[0]) < 1.1 && Math.abs(r[1] - q[1]) < 1.1) && !items.some(o => (o.t === 'bramble' || o.t === 'bell' || o.t === 'burr') && Math.hypot(o.x - q[0], o.y - q[1]) < 1.7)) keep.push(q);
  // A burr can be lifted clear of the trail once the sparks are laid, so their number stays the same.
  for (const o of items) if (o.t === 'burr') o.y -= o.up;
  keep.sort((a, b) => a[0] - b[0]).forEach(q => items.push({ t: 'mote', x: q[0], y: q[1], id: items.length }));
  C.motes = keep.length; C.lights = items.filter(o => o.t === 'light').length; index(C); return C;
}
// Beats a minute of each song, the same numbers as in music.js (a test keeps them equal), so the rules never need the sound.
const BPM = [118, 126, 112, 104, 132, 140, 84, 116, 126, 134, 142, 98, 146, 88, 128, 116, 138, 104, 150, 152, 92, 112, 124, 108, 120, 144, 132, 80];
// Bellblooms in a row throw you for a whole number of half beats, and cannons sweep in whole beats, so the road keeps time with its tune.
function inTime(C) {
  const half = C.beat / 2; for (const o of C.items) {
    if (o.t === 'flower' && o.next && !C.steady) { let best = null; for (let v = o.v - 1.6; v <= o.v + 1.6; v += .05) { const T = flight(v, o.next.y - o.y - .4), n = Math.round(T / half), miss = Math.abs(T - n * half), pace = (o.next.x - o.x) / T; if (pace < 6.6 || pace > 15.4) continue; const cost = miss * 40 + Math.abs(v - o.v) * .35 + (n % 2) * .3; if (!best || cost < best[0]) best = [cost, v]; } if (best) o.v = +best[1].toFixed(2); }
    if (o.t === 'cannon' && !o.auto) { const k = [2, 4, 6].map(n => n * C.beat).sort((a, b) => Math.abs(a - o.per) - Math.abs(b - o.per))[0]; if (Math.abs(k / o.per - 1) < .2) o.per = k; }
  }
}
const clampT = o => Math.min(1.1, Math.max(.42, Math.hypot(o.tx - o.x, o.ty - o.y) / 23));
function index(C) {
  const n = Math.ceil((C.last + 60) / 8) + 1; C.bucket = Array.from({ length: n }, () => ({ pieces: [], items: [], rings: [], drafts: [], pads: [], ropes: [], posts: [], winds: [], zones: [] }));
  const put = (a, b, key, i) => { for (let q = Math.max(0, Math.floor(a / 8)); q <= Math.min(n - 1, Math.floor(b / 8)); q++) C.bucket[q][key].push(i); };
  C.pieces.forEach((p, i) => put(p.x0 - 1, p.x1 + 1, 'pieces', i));
  C.pieces.forEach(p => { p.next = p.main && !p.serpent ? C.pieces.findIndex(q => q.main && Math.abs(q.x0 - p.x1) < .01 && Math.abs(q.ys[0] - p.ys[p.ys.length - 1]) < .05) : -1; });
  // Pads over a gap know what comes next: another pad, or the far bank.
  const pads = C.items.filter(o => o.t === 'flower' || o.t === 'moth' || (THINGS[o.t] && THINGS[o.t].pad)).sort((a, b) => a.x - b.x), solid = C.pieces.filter(p => p.main);
  pads.forEach((o, i) => { put(o.x - 9, o.x + 3, 'pads', o.id); o.chain = !solid.some(p => o.x > p.x0 && o.x < p.x1); if (!o.chain) return; const bank = solid.find(p => p.x0 > o.x), n = pads[i + 1]; o.next = n && n.x < bank.x0 ? { x: n.x, y: n.y, pad: 1 } : { x: bank.x0 + 4, y: bank.ys[8] }; });
  C.items.forEach((o, i) => o.t === 'ring' ? put(o.x - 4, o.x + 4, 'rings', i) : o.t === 'draft' ? put(o.x, o.x + o.w, 'drafts', i) : o.t === 'rope' ? put(o.x0 - 1, o.x1 + 1, 'ropes', i) : o.t === 'post' ? put(o.x - 9, o.x + 4, 'posts', i) : o.t === 'wind' ? put(o.x, o.x + o.w, 'winds', i) : THINGS[o.t] && THINGS[o.t].force ? put(o.x, o.x + o.w, 'zones', i) : put(o.x - Math.max(5, o.near || 0), o.x + Math.max(5, o.near || 0), 'items', i));
}
// Extra thorns on open, level ground, never close to a landing, an edge or another surprise.
function season(C) {
  const busy = C.items.filter(o => !['light', 'card', 'rope', 'wind', 'hoop'].includes(o.t)).map(o => [o.x, o.t === 'moth' || o.t === 'flower' ? 15 : o.t === 'bramble' || o.t === 'bell' ? 11.5 : 0]), r = C.spice, room = r.room || 9.5; let n = 0, last = -99, high = -99;
  for (const p of C.pieces) if (!(r.to < p.x0) && (p.main || (p.x1 - p.x0 >= 20 && C.id.slice(0, 4) !== 'dew')) && !p.frail && !p.ink && !(p.belt < 0) && p.look !== 'ray' && p.look !== 'swift' && !p.serpent && !(p.x1 - p.x0 > 65 && C.id.startsWith('bough')) && p.x1 < C.end - 4 && p.x0 > 5) for (let x = p.x0 + (p.main && C.pieces.some(q => q.main && q !== p && q.x1 < p.x0 && q.x1 > p.x0 - 28) ? 11 : p.main && p.x0 > 5 ? 25 : 10); x < p.x1 - 9 && !(x > r.to); x++) {
    if (x - (p.main ? last : high) < r.gap || Math.abs(slope(p, x)) > .5 || Math.abs(slope(p, x - 4)) > .5 || busy.some(([b, after]) => b > x - Math.max(room, after) && b < x + (after ? 11.5 : room)) || C.items.some(o => o.w && THINGS[o.t] && o.x < x + 6 && o.x + o.w > x - 6) || C.items.some(o => o.t === 'rope' && x > o.x0 - 2 && x < o.x1 + 14 && p.main) || (p.main && C.pieces.some(q => !q.main && q.x0 < x + 5 && q.x1 > x - 6 && surf(q, Math.max(q.x0, Math.min(q.x1, x)), 0) > surf(p, x, 0) - 6))) continue;
    const it = { x, y: surf(p, x, x), id: C.items.length }, k = r.mix[n++ % r.mix.length]; if (k === 'moth') Object.assign(it, { t: 'moth', y: it.y - 1, a: .8, p: x }); else Object.assign(it, { t: 'bramble', w: k === 2 ? 1.2 : k === 'wide' ? r.wide || 4 : 1.6, h: 1.3, k: k === 'wide' || k === 'duck' ? 0 : k }); C.items.push(it); let to = x; if (k === 'duck' && x + 14 < p.x1 && !busy.some(([b]) => b > x + 1 && b < x + 20)) { to = x + (r.duck || 8.5); C.items.push({ t: 'bell', x: to, y: surf(p, to, to) - 3.4, id: C.items.length }); busy.push([to, 11.5]); } if (p.main) last = x; else high = x; busy.push([x, k === 'moth' ? 15 : 11.5]); }
}
// Three kinds of road. Fast ones throw you forward and give little back; wild ones are full of thorns and lights; the low road is safe and steady.
// A ring's last word says which it leads to, and a painted sign stands before the leap.
// Each way has something of its own: Fast saves time, Wild brings lights, Easy brings sparks. LOW is what Easy pays at each sign, in the order you meet them. HIGH: on Hollow the wild ledge is the harder one and its lights are little use to a rider who arrives with a full lantern, so there it pays instead. low, high: the pay. to: where the roads are one again. ways: the rings that lead up. None of it touches the road or how anything moves.
const LOW = { fork: [25, 10], moth: [5], bough: [15], glass: [20], serpent: [10], tower: [15], belt: [10], boom: [15], plate: [20], thrum: [15], shore: [20], chime: [20], pale: [15], deep: [20] }, HIGH = { hollow: [10] };
function lowRoads(C) { const id = String(C.id).split('-')[0], pay = LOW[id] || [], top = HIGH[id] || []; C.signs.forEach((s, n) => { const up = C.items.filter(o => o.t === 'ring' && o.road === s.road && o.x > s.x && o.x < s.x + 60), last = up[up.length - 1]; if (!last || !pay[n] && !top[n]) return; let to = last.tx + 10; for (const p of C.pieces.filter(p => !p.main).sort((a, b) => a.x0 - b.x0)) if (p.x0 > up[0].x && p.x0 < to + 24) to = Math.max(to, p.x1); s.low = pay[n] || 0; s.high = top[n] || 0; s.ways = up.map(o => o.x); s.to = Math.min(to + 10, C.end - 4); }); }
function signs(C) { C.signs = []; for (const o of C.items) if (o.road && o.t === 'ring') { const p = C.pieces.filter(q => q.main && q.x1 < o.x + 1).pop(); if (!p || C.signs.some(q => o.x - q.x < 60 && q.road === o.road)) continue; let x = Math.max(p.x0 + 1.5, p.x1 - 8.5); const by = C.items.find(q => q.t === 'beacon' && Math.abs(q.x - x) < 3.5); if (by) x = Math.max(p.x0 + 1.5, by.x - 5.5); const T = Math.max(o.tx - o.x, 20), n = C.items.filter(q => q.t === 'light' && q.x > o.x + 6 && q.x < o.x + T + 40 && q.y < surf(p, p.x1, 0) - 5).length; C.signs.push({ x, y: surf(p, x, x), road: o.road, back: n, cost: C.items.filter(q => q.t === 'ring' && q.x >= o.x && q.x < o.x + 45).length }); } }
const list = [], sources = [], regions = [];
// Adds a region of six courses. Themes and songs are numbered 0 to 5 inside the region.
// The wide picture shows about twice as much road ahead as the upright one did, so everything runs faster to match: gently on the first two courses, and less where timing is already tight.
const PACE = { light: .2, dew: .5, star: .4, lode: .4, plate: 0, tower: .5 }, quick = m => { const p = PACE[m.id] == null ? .8 : PACE[m.id], h = m.hush; return { pace: p, rush: +((m.rush || 0) + p).toFixed(2), hush: h && Object.assign({}, h, { v: +(h.v + p * .8).toFixed(2) }) }; };
function add(r) { const n = regions.length, from = list.length; regions.push({ name: r.name, village: r.village || r.name, from, n: r.courses.length, secret: r.secret }); for (const [m, f] of r.courses) { const M = Object.assign({}, m, quick(m), { region: n, theme: n * 6 + m.theme, song: n * 7 + (m.song == null ? m.theme : m.song) }); sources.push([M, f, r.after]); const C = Course(M, f); if (r.after) r.after(C); list.push(C); } }
add({ name: 'Sunleaf', after: mossback, secret: [{ id: 'root', name: 'The Rootway', line: 'Under Sunleaf, where the Hush was born.', theme: 3, swift: 52, rush: 1.3, hush: { from: 30, to: 590, v: 11.1 }, spice: { gap: 15, room: 8.5, mix: ['duck', 'wide', 2, 1], wide: 5 }, card: 'It was never angry. It was only quiet, for a very long time, and nobody came.' }, w => { w
  .g(10, 1).g(24, 13, .6, [['row', 4, 9]]).g(9, 1, -.5, [['free', 7, .8, 15]]).gap(18, 2, [['light', 9, 6.8]]).g(20, 5, 0, [['beacon', 6]])
  .g(9, 0, 0, [['line', 7.3, .14]]).gap(6, 0, [], { frail: .7, look: 'bough' }).g(8, 0, 0, [['line', 6.2, .14]]).gap(6, .8, [], { frail: .7, look: 'bough' }).g(8, 0, 0, [['line', 6.2, .14]]).gap(6, -.6, [], { frail: .7, look: 'bough' }).g(8, 0, 0, [['line', 6.2, .5]]).gap(8, 1).g(26, 5, .2)
  .g(24, 0, 0, [['line', 22, .3]]).gap(36, 1, [['moth', 6, 1, .5, 0], ['moth', 14, 2.2, .5, 2], ['moth', 22, 3.2, .5, 4], ['moth', 30, 3.6, .5, 0], ['light', 18.5, 6.6]]).g(24, 6, .3, [['beacon', 6]])
  .g(24, 13, .7, [['row', 1, 11]]).g(9, 1, -.55, [['free', 7, 2, 16]]).gap(26, 3, [['draft', 6, 8, 24, 9], ['burr', 19, 10, 1.3]]).g(30, 5, .1, [['light', 8, 1.4]])
  .g(12, 0, 0, [['line', 10, 9]]).shot(4, 54, { zoom: 9, up: 3 }).gap(52, -12, [['draft', 4, 7, 22, 8], ['burr', 15, 14.5, 1.2], ['draft', 19, 7, 26, 6], ['burr', 31, 9, 1.2], ['draft', 35, 9, 30, 4], ['light', 27, 13]]).g(26, 8, .3, [['beacon', 7]])
  .g(24, 3, 0).g(9, 0, 0, [['line', 7.2, .5]]); for (let i = 0; i < 6; i++) w.gap(6, i % 2 ? -1 : 1.5, [], { frail: .65, look: 'bough' }).g(7.5, 0, 0, [['line', 5.7, .16]].concat(i === 3 ? [['light', 4, 3.4]] : []));
  w.gap(7, 1).g(22, 9, .5, [['row', 1, 8]]).g(10, 1.2, -.6, [['gust', 8, 19, 15], ['free', 7, 9, 16]]).gap(40, 12, [['hoop', 16, 14], ['card', 26, 13]]).g(24, 5, .1).g(48, 1, 0); }], courses: [
[{ id: 'light', dark: 0.5, name: 'First Light', line: 'Outrun the Hush, then leap into the sunrise.', theme: 0, song: 0, from: 'the old bridge', card: 'Somebody has been keeping a lamp lit here. I thought we were the last ones.', swift: 41, show: { from: 0, to: 60, v: 9 } }, w => { w.shot(34, 44, { zoom: 9, up: 2 })
  .g(8, 1).g(26, 14, .7).g(8, 1.5, -.55, [['gust', 6.8, 18, 16], ['free', 6, [.3, .5, 9], 15]])
  .gap(27, 13).g(20, 5, .2, [['row', 9, 6]]).g(12, 1, 0, [['beacon', 3], ['row', 5, 4], ['light', 8, 1.6]])
  .say('Tap to jump', -7).g(4, 0, 0, [['tap', 2.2], ['line', 2.4, .12, 10.4]]).gap(5.5, .5).g(20, 5, .15, [['row', 6, 5]])
  .g(8, 1, 0, [['line', 6, .12]]).gap(6, 1).g(14, 2, 0, [['light', 9, 1.4]])
  .say('Hold to glide', -6).g(5, 0, 0, [['hold', 3], ['line', 3.2, 9, 10.4]]).gap(13, 3).g(18, 6, .3, [['beacon', 5]])
  .g(18, 8, .2, [['row', 2, 8]]).g(14, 1.5, 0).g(18, 0, 0, [['bramble', 9, 1.6], ['line', 5.8, .15]])
  .g(12, 5, .35).g(12, 1, -.4, [['free', 8, 1.2, 13.5]]).gap(15, 1.5, [['light', 8, 5.6]]).g(16, 6, .35).g(16, 6, 0, [['row', 0, 6]])
  .g(12, 0, 0, [['beacon', 2], ['line', 9.2, .7]]).gap(10, -.5).g(27, 4, 0, [['bramble', 21], ['line', 17.8, .15]]).gap(7, 1.5).g(16, 4, .3)
  .g(20, 9, .45, [['row', 2, 10]]).g(10, 1, -.5, [['free', 8, 9, 15]]).gap(24, 6, [['hoop', 11, 5.5], ['card', 17, 10.5]]).g(20, 5, .2).g(14, 1.5, 0, [['light', 4, 1.4], ['row', 6, 4]]).g(46, 0, 0); }],

[{ id: 'dew', dark: -0.2, name: 'Dewdrop Descent', line: 'Land on the bellblooms and let them throw you.', theme: 1, song: 1, card: 'Pip says the flowers only bounce for couriers. I have tried. It is true.', swift: 41, spice: { gap: 40, room: 15, mix: [0, 2] } }, w => { w
  .g(10, 1).g(24, 12, .5, [['row', 6, 9]]).g(10, 2, 0).say('Bellblooms bounce you', -4).g(8, 0, 0, [['flower', 4], ['free', 3, 1.1, 12]])
  .ledge(6, -6.5, 14, 1, [['light', 5, 1.3], ['row', 7, 3]]).g(26, 4, 0, [['row', 8, 4], ['beacon', 20]])
  .g(10, 0, 0, [['line', 8, .12]]).gap(12, 2, [['flower', 6, 15, -1.2], ['light', 9, 7]]).g(16, 5, .3).g(12, 1.5, 0, [['row', 1, 6]])
  .g(10, 0, 0, [['bramble', 5], ['line', 2.2, .14]]).g(6, 0, 0, [['line', 4.3, .14]])
  .shot(0, 34, { zoom: 7, up: 3 }).gap(33, -3, [['flower', 6, 16, -1], ['flower', 16.5, 16, 0], ['flower', 27, 16, 1]]).g(18, 6, .3, [['beacon', 6]])
  .g(16, 7, .5, [['row', 0, 8]]).g(9, 1, -.5, [['free', 7, 2, 15]]).gap(17, 0, [['light', 9, 6.6]]).g(18, 5, 0, [['row', 5, 4]])
  .g(14, 0, 0, [['moth', 10, 1, .3], ['line', 6.4, .35]]).say('Hop on a wind moth from above', -12).g(16, 4, .2)
  .g(14, 2, 0, [['beacon', 4], ['line', 12.3, .75]]).gap(10.5, 0).g(8, 0, 0, [['flower', 5, 19], ['free', 4, 9, 11]])
  .ledge(4, -8, 26, 2, [['row', 3, 4], ['light', 12, 1.3], ['card', 22, 5]]).g(36, 3, 0, [['bramble', 15], ['bramble', 27], ['line', 11.8, .14], ['line', 23.8, .14]])
  .g(20, 10, .6, [['row', 2, 10]]).g(10, 1.2, -.6, [['free', 8, [.5, .2, 9], 16]]).gap(26, 9, [['hoop', 12, 9]])
  .g(16, 5, .2, [['beacon', 7]]).g(10, 1, 0, [['line', 8.2, .14]]).gap(24, 2, [['flower', 6, 15, -.8], ['flower', 16, 17, .4], ['light', 11.5, 6.5]]).g(20, 6, .2, [['row', 6, 7]]).g(46, 1, 0); }],

[{ id: 'fork', dark: 0.9, name: 'Canopy Fork', line: 'Two roads. The high one costs a light.', theme: 2, song: 2, card: 'The high road was my mother\'s. She said the low one has better mushrooms.', swift: 36, rush: .2, spice: { gap: 26, mix: [2, 'duck', 0, 1] } }, w => { w
  .g(10, 1).g(18, 7, .3, [['row', 5, 7]]).g(10, 1, 0, [['line', 8.2, .5]]).say('Tap inside a gold ring to spend a light', -9)
  .gap(9, 0, [['ring', 3, 4.6, [21, -5, 11, 1]]]).ledge(5, -6, 26, 3, [['row', 5, 6], ['light', 15, 1.3], ['light', 22, 1.3]])
  .g(28, 2.4, 0, [['bell', 20, 3.4], ['row', 13, 3]]).say('Stay low under the bells', -12).g(14, 2, 0, [['bramble', 9], ['line', 5.7, .14], ['beacon', 1]]).g(16, 5, .3)
  .g(12, 1.2, 0, [['line', 10, .7]]).gap(10, 1).g(14, 2, 0, [['moth', 8, 1.2, 1], ['line', 4.3, .4]]).g(12, 0, 0, [['beacon', 4], ['row', 5, 3], ['line', 10, .8]])
  .gap(11, 0, [['ring', 4, 5, [19, -6, 11, 0], 'wild']]).ledge(8, -7.5, 11, 0, [['row', 5, 3]]).ledge(23, -7.2, 9, 0, [['light', 5, 1.4]], { frail: .7 }).ledge(36, -6.5, 16, 3, [['light', 5, 1.4], ['bramble', 10.5], ['light', 10.5, 4.3], ['card', 13, 5], ['row', 7, 5, 3.4]])
  .g(25, 4, 0, [['bramble', 18], ['line', 14.8, .14]]).gap(6, 1).g(14, 3, .2).g(12, 1, 0, [['bell', 6, 3.3]])
  .g(16, 7, .5, [['beacon', 3]]).g(9, 1, -.5, [['free', 7, 1.4, 15]]).gap(17, 2, [['light', 9, 7]]).g(18, 5, 0, [['row', 4, 5]])
  .g(10, 0, 0, [['line', 8.3, .5]]).say('Three rings. Three taps.', -8)
  .shot(4, 62, { zoom: 9, up: 5 }).gap(8, 0, [['ring', 2, 4.6, [15, -4, 11, -3], 'fast'], ['ring', 20, 9.8, [15, -3, 11, -3], 'fast'], ['ring', 38, 13.5, [16, 0, 12, 0], 'fast']]).ledge(47, -13.4, 34, 5, [['row', 3, 15], ['light', 31, 1.4]], SWIFT)
  .g(28, 1, 0, [['bramble', 19], ['line', 15.8, .14]]).gap(6, 0).g(16, 0, 0, [['moth', 9, 1, 2], ['line', 5.3, .4]]).gap(7, 1).g(24, 3, 0, [['beacon', 14], ['bell', 8, 3.4]])
  .g(24, 12, .5, [['row', 2, 11]]).g(10, 1, -.5, [['free', 8, 9, 15]]).gap(23, 6, [['hoop', 11, 6]]).g(18, 4, 0, [['light', 11, 1.4]]).g(46, 0, 0); }],

[{ id: 'moth', dark: -0.2, name: 'Moth Garden', line: 'Dusk. Cross the ravine on their backs.', theme: 3, song: 3, card: 'They are not pests. They carry the pollen the wind forgot.', swift: 44, rush: .4, spice: { gap: 20, room: 9, mix: [2, 'duck', 'wide', 1], wide: 5 } }, w => { w
  .g(10, 1).g(20, 8, .3, [['row', 5, 8]]).g(12, 1, 0, [['moth', 9, 1, .4], ['line', 5.4, .3]]).g(14, 2, 0, [['row', 6, 3]])
  .g(12, 0, 0, [['line', 10.2, .16]]).gap(19, 1, [['moth', 6, 1, .5, 0], ['moth', 13.5, 2, .5, 1]]).g(16, 5, .3, [['beacon', 5]])
  .g(18, 3, 0, [['bramble', 12], ['line', 8.8, .14]]).g(10, 0, 0, [['flower', 6, 17], ['free', 5, .8, 11]]).ledge(5, -7, 20, 2, [['light', 8, 1.3], ['row', 10, 4]])
  .g(24, 3, 0, [['bell', 8, 3.4], ['bell', 14, 3.4], ['row', 17, 3]]).g(16, 7, .5, [['beacon', 1]]).g(9, 1, -.45, [['free', 7, .9, 14]])
  .gap(14, 0, [['light', 8, 5.4]]).g(14, 3, 0).g(12, 0, 0, [['line', 10.2, .16]]).say('Moth to moth to moth', -8)
  .shot(0, 38, { zoom: 8, up: 2 }).gap(37, -2, [['moth', 6, 1, .5, 0], ['moth', 14, 2.2, .5, 2], ['moth', 22, 3.2, .5, 4], ['moth', 30, 3.6, .5, 0], ['light', 18.5, 6.6]]).g(20, 7, .3, [['beacon', 6]])
  .g(12, 1.2, 0, [['line', 10, .6]]).gap(9, 0, [['ring', 3, 4.8, [22, -6, 13, 0], 'fast']]).ledge(8, -7.4, 32, 2, [['row', 4, 14], ['card', 29, 5]], SWIFT)
  .g(18, 1, 0, [['light', 4, 1.4], ['moth', 12, .9, 1.2], ['line', 8.4, .4]]).g(20, 2, 0, [['bramble', 14], ['line', 10.8, .14]]).gap(6, 1).g(18, 6, .4, [['beacon', 3], ['calm', 10, 0], ['row', 6, 7]])
  .g(14, 2, 0, [['line', 12.2, .8]]).gap(11, 1).g(10, 0, 0, [['flower', 6, 15], ['free', 5, .5, 11]])
  .gap(30, 0, [['moth', 9, 1.4, .4, 0], ['moth', 18, 1.4, .4, 2], ['flower', 25, 16, -1], ['light', 22, 7]]).g(20, 6, .3, [['beacon', 7]])
  .g(22, 11, .55, [['row', 2, 10]]).g(10, 1, -.55, [['free', 8, [.4, .2, 9], 16]]).gap(26, 8, [['hoop', 12, 8.6]]).g(18, 4, 0, [['light', 11, 1.4]]).g(46, 0, 0); }],

[{ id: 'bough', dark: 0.4, name: 'High Bough', line: 'Ride the wind up. Something huge lives here.', theme: 4, song: 4, card: 'Old Mossback has carried that garden for a hundred years. Do not wake her.', swift: 46, rush: .75, spice: { gap: 17, room: 7.5, mix: ['duck', 'wide', 2, 'moth'], wide: 5.5 } }, w => { w
  .g(10, 1).g(18, 7, .3, [['row', 5, 7]]).g(12, 1, 0, [['line', 10, 9]]).say('Hold in a wind column to rise', -10)
  .gap(20, -7, [['draft', 4, 8, 20, 9]]).g(18, 5, .3, [['beacon', 5]]).g(14, 2, 0, [['bramble', 8], ['line', 4.7, .14]])
  .g(10, 0, 0, [['line', 8, 9]]).gap(34, -9, [['draft', 4, 7, 20, 9], ['draft', 19, 8, 24, 6], ['light', 15, 7], ['burr', 27.5, 12.2, 1.2]]).g(24, 6, .3, [['beacon', 6], ['bramble', 17, 1.2, 1.3, 2]])
  .g(16, 7, .5, [['row', 0, 8]]).g(10, 1, -.55, [['free', 8, 2, 15]]).say('Here she comes', 4)
  .gap(20, 2).g(1, 0); w
  // Mossback: her back rises and dips with where you are, so every rider gets the same ride.
  .g(9, -1, 0).g(52, 0, 0, [['beacon', 2], ['row', 6, 6], ['light', 22, 1.4], ['moth', 32, 1.1, .3], ['line', 28.4, .4], ['row', 40, 5], ['bell', 47, 3.6]]).g(10, 1.4, .3, [['line', 8, 9]]);
  const ray = w.here(); w.gap(17, 1, [['draft', 5, 7, 20, 8]], { tag: 1 }).g(18, 4, 0, [['beacon', 6]])
  .g(12, 0, 0, [['line', 10, .7]]).gap(10, 0, [['ring', 3.5, 5, [24, -7, 11, 0], 'wild']]).ledge(11, -8.3, 14, 0, [['light', 6, 3.2]]).ledge(28, -8, 8, 0, [['row', 2, 3]], { frail: .7 }).ledge(39, -7.6, 16, 3, [['light', 5, 1.4], ['bramble', 10.5], ['light', 10.5, 4.3], ['row', 7, 5, 3.4]])
  .g(16, 2, 0, [['bell', 6, 3.4], ['bramble', 12.5], ['line', 9.3, .14]]).gap(8, 0).g(14, 1, 0, [['flower', 9, 15], ['free', 8, .4, 11]]).g(18, 2, 0, [['bell', 10, 3.4], ['row', 12, 3]]).g(16, 4, .2, [['beacon', 3], ['bramble', 9, 1.6, 1.3, 1]])
  .g(12, 1, 0, [['line', 10, 9]]).shot(4, 46, { zoom: 9, up: 4 }).gap(44, -14, [['draft', 4, 7, 22, 8], ['draft', 18, 7, 26, 6], ['draft', 32, 8, 28, 4], ['card', 27, 13], ['light', 15.5, 6], ['burr', 28, 12.6, 1.2], ['burr', 34, 21.5, 1.2]])
  .g(16, 4, .3, [['beacon', 5]]).g(24, 13, .6, [['row', 2, 11]]).g(10, 1, -.6, [['free', 8, 9, 16]]).gap(30, 12, [['hoop', 13, 10]]).g(20, 5, 0, [['light', 11, 1.4]]).g(46, 0, 0); }],

[{ id: 'fall', dark: -0.3, name: 'Falling Canopy', line: 'The Hush is coming down on Sunleaf. Do not stop.', theme: 5, song: 5, card: 'If you are reading this, the bridge held. It always holds for someone carrying light.', swift: 55, rush: .6, hush: { from: 24, to: 606, v: 10.6 }, spice: { gap: 19, room: 8.5, mix: ['duck', 2, 'wide', 1], wide: 5.5 } }, w => { w
  .g(10, 1).g(22, 11, .5, [['row', 5, 8]]).say('The Hush is behind you. Run!', -14).g(9, 1, -.45, [['free', 7, .8, 15]]).gap(16, 2, [['light', 8, 6.4]]).g(18, 5, 0, [['beacon', 8]])
  .g(8, 0, 0, [['line', 6.3, .14]]).gap(5, 0, [], { frail: .8, look: 'bough' }).g(9, 0, 0, [['line', 7.2, .14]]).gap(5, .5, [], { frail: .8, look: 'bough' }).g(9, 0, 0, [['line', 7.2, .14]]).gap(5, .5, [], { frail: .8, look: 'bough' }).g(9, 0, 0, [['line', 7.2, .5]])
  .gap(8, 1).g(18, 5, .2, [['beacon', 5], ['row', 7, 6]]).g(17, 1, 0, [['bramble', 12], ['line', 8.8, .14]])
  .g(12, 0, 0, [['line', 10, .5]]).gap(8, 0, [['ring', 3, 4.7, [26, -5, 13, 1]]]).ledge(12, -6.3, 28, 4, [['light', 10, 1.4], ['light', 18, 1.4], ['row', 20, 4]])
  .g(14, 1, 0, [['moth', 8, 1, 0], ['line', 4.4, .4]]).g(16, 2, 0, [['bell', 8, 3.4]]).gap(6, 1).g(18, 7, .4, [['beacon', 3], ['row', 5, 7]])
  .g(10, 1, 0, [['line', 8.2, .15]]).gap(32, -2, [['flower', 6, 14, -1], ['moth', 15.5, 2, .3], ['flower', 25.5, 15, 1], ['light', 20, 7]], { frail: .9, look: 'bough' }).g(12, 0, 0, [['line', 10, .6]]).gap(8, 1).g(16, 5, .3, [['beacon', 6]])
  .g(18, 8, .5, [['row', 1, 9]]).g(9, 1, -.5, [['free', 7, 2, 15]]).gap(18, 2, [['draft', 5, 8, 22, 9]]).g(24, 3, 0, [['bramble', 16], ['line', 12.7, .14], ['beacon', 2]])
  .say('Hold on to something', -4).g(8, 0, 0, [['line', 6.2, .14]]);
  for (let i = 0; i < 5; i++) w.gap(5.5, i % 2 ? -.8 : 1.4, [], { frail: .75, look: 'bough' }).g(8, 0, 0, [['line', 6.2, .16]].concat(i === 2 ? [['light', 4, 3.4]] : []));
  w.gap(6, 1).g(16, 4, .2, [['beacon', 5]]).g(12, 1, 0, [['line', 10, .5]])
  .gap(38, -5, [['ring', 3.5, 5, [15, -3, 11, -3]], ['flower', 7, 17, -1], ['moth', 17, 3.4, .3], ['flower', 28, 17.5, 1], ['card', 23, 8.4]]).g(20, 6, .3, [['beacon', 6], ['row', 8, 6]])
  .g(26, 15, .7, [['row', 1, 12]]).g(10, 1.2, -.6, [['gust', 8, 19, 15], ['free', 7, 9, 16]]).gap(38, 12, [['hoop', 16, 14], ['light', 28, 9]]).g(24, 5, .1).g(48, 1, 0); }]
] });
// Mossback is the long piece in High Bough.
function mossback(C) {
  if (!C.id.startsWith('bough')) return; const p = C.pieces.find(q => q.main && q.x1 - q.x0 > 65 && q.x0 > 150); if (!p) throw Error('no Mossback'); p.look = 'ray'; const a = p.x0; p.lift = px => { const u = Math.max(0, Math.min(1, (px - a + 30) / 30)); return (1 - u * u * (3 - 2 * u)) * 26 + Math.sin((px - a) * .13) * 1.3 * u; }; C.ray = p;
}
// Night runs: the same road in the dark, a little faster, with more thorns and the Hush behind you. Made when first opened.
// One secret course a region: fast, dark, few lamps, no rescues. A region passes { secret: [meta, write] } to add().
function secret(q) { const R = regions[q]; if (!R || !R.secret) return null; if (R.secret.end) return R.secret; const [m, f] = R.secret, C = Course(Object.assign({ secret: true, strict: true, region: q }, m, { theme: q * 6 + m.theme + 100, song: q * 7 + m.theme }), f); return R.secret = C; }
// The course of the day: one road, one piece of gear and one twist, the same for everyone on that date. day counts days since 1970.
const TWIST = [['Double time', 'Everything is faster.', { rush: 1 }], ['Bramble day', 'Thorns everywhere.', { spice: { gap: 13, room: 7, mix: ['duck', 2, 'wide', 1, 'moth'], wide: 5 } }], ['The Hush is out', 'It is behind you all the way.', { chase: 1 }], ['Lamps out', 'Only one lamp post, halfway.', { lamps: 1 }], ['Tumbling thorns', 'Every thorn is on the move.', { spice: { gap: 15, room: 7.5, mix: [2, 1], wide: 4 } }]], DAYGEAR = ['scarf', 'silk', 'boots', 'stone', 'magnet', 'thistle', 'hook', 'comet'], days = {};
function daily(day) {
  if (days[day]) return days[day]; const mixUp = (a, b) => ((day * a + b) % 9973 * 7 + (day >> 3)) >>> 0, n = 18, i = (day * 5 + Math.floor(day / n)) % n, k0 = mixUp(31, 7) % TWIST.length; return days[day] = twisted(day, i, k0 === 2 && sources[i][0].hush ? 4 : k0, DAYGEAR[mixUp(17, 3) % DAYGEAR.length]);
}
// One course with one twist.
function twisted(day, i, kind, gear) {
  const [m, f, after] = sources[i], [name, text, o] = TWIST[kind], base = Object.assign({}, m, { id: m.id + '-day', day: m.id, daily: day, gear, twist: name, text, show: null, theme: m.theme });
  if (o.rush) base.rush = (m.rush || 0) + o.rush; if (o.spice) base.spice = o.spice; if (o.chase && !m.hush) base.hush = { from: 24, to: list[i].end - 30, v: 9.95 + (m.rush || 0) }; const C = Course(base, f); if (after) after(C); const mid = C.items.filter(q => q.t === 'beacon').sort((a, b) => Math.abs(a.x - C.end / 2) - Math.abs(b.x - C.end / 2))[0]; C.items = C.items.filter(q => !(q.t === 'beacon' && o.lamps && q !== mid) && q.t !== 'card' && q.t !== 'tap' && q.t !== 'hold'); C.items.forEach((q, k) => q.id = k); index(C); C.says = []; C.from = i; return C;
}
// Played rides stand outside the regions: one speed, and every step of the road on a beat of its own tune.
const PLAYED = {}, played = id => { const q = PLAYED[id]; if (!q) return null; if (q.end) return q; const C = Course(q[0], q[1]); q[2](C); C.items.forEach((o, n) => o.id = n); index(C); q[2].notes(C); C.items.forEach((o, n) => o.id = n); index(C); return PLAYED[id] = C; };
function play(meta, write, after) { BPM[meta.song] = meta.bpm; PLAYED[meta.id] = [meta, write, after]; }
// On three nights an added thorn left too little time after a long glide or the thorn before it. [where it falls, where it stands instead, how wide], or only the first to leave it out. Done once the sparks are laid, so those stay as they are.
const EASE = { tower: [[276, 274]], belt: [[101], [505, 505.8, 1.2]], drift: [[153, 152.1]] };
function easeOff(C) { for (const [x, to, w] of EASE[C.day] || []) { const o = C.items.find(q => q.t === 'bramble' && q.x === x); if (!o) continue; if (to == null) C.items.splice(C.items.indexOf(o), 1); else { const p = C.pieces.find(q => q.main && x >= q.x0 && x <= q.x1); o.x = to; o.y = surf(p, to, to); if (w) o.w = w; } } }
const dark = {}; function night(i) {
  if (dark[i]) return dark[i]; const [m, f, after] = sources[i], C = Course(Object.assign({}, m, { id: m.id + '-night', day: m.id, theme: m.theme + 100, night: true, rush: m.rush - m.pace / 2 + .7, show: null, hush: { from: 24, to: m.hush ? m.hush.to : list[i].end - 30, v: 10.9 + m.rush - m.pace * .95 + (m.dark || 0) }, spice: { gap: m.spice ? Math.max(15, m.spice.gap * .7) : 30, room: m.spice ? 7.2 : 9, mix: m.spice ? ['duck', 2, 'wide', 1] : [0, 2, 1], wide: m.spice ? Math.min(6.5, (m.spice.wide || 4) + .7) : 4 } }), f); if (after) after(C); easeOff(C); let lamp = 0; C.items = C.items.filter(o => !(o.t === 'beacon' && lamp++ % 2) && o.t !== 'card' && o.t !== 'tap' && o.t !== 'hold'); C.items.forEach((o, n) => o.id = n); index(C); C.says = []; return dark[i] = C;
}
// Wicks: three special flames a course, then a trickier three. Places are found and proved by test/wicks.js. set 0 or 1, n 0 to 2.
function wicks(table) { for (const C of list) { const t = table[C.id]; if (!t || C.items.some(o => o.t === 'wick')) continue; t.forEach((q, i) => C.items.push({ t: 'wick', set: i / 3 | 0, n: i % 3, x: q[0], y: q[1], id: C.items.length })); index(C); } }
// A road in a storm (storm.js): made from the road as nights are, with its own thorns. q: one strength from Storm.ROADS.
const wet = {}; function storm(i, k, q) {
  const key = i + ':' + k; if (wet[key]) return wet[key]; const [m, f, after] = sources[i], C = Course(Object.assign({}, m, { id: m.id + '-storm' + k, day: m.id, storm: true, rush: m.rush - m.pace / 2 + q.rush, show: null, spice: q.spice, hush: q.hush ? { from: 24, to: m.hush ? m.hush.to : list[i].end - 30, v: 10.9 + m.rush - m.pace * .95 + (m.dark || 0) + q.hush } : m.hush }), f); if (after) after(C);
  let n = 0; C.items = C.items.filter(o => !(o.t === 'light' && ++n % q.light) && !['card', 'tap', 'hold', 'wick'].includes(o.t)); C.items.forEach((o, n) => o.id = n); index(C); C.says = []; return wet[key] = C;
}
// Keep the published roads intact for other modes and their recorded inputs.
const OPENING = {
  light: { swift: [43, 85], sights: [['dragon', 75], ['hare', 119]] },
  dew: { swift: [43, 86], sights: [['hare', 107]] },
  fork: { swift: [39, 76], sights: [['hare', 113]] },
  moth: { swift: [46, 91], sights: [['dragon', 198]] },
  bough: { swift: [48, 95], sights: [['dragon', 225]] }
};
const revised = new WeakMap(), REV = 2;
const revision = id => root.CampaignMix && root.CampaignMix.has(id) ? root.CampaignMix.REV : OPENING[id] ? REV : 0;
const revisionKey = (id, long, rev = revision(id)) => rev ? id + (long ? '-long' : '') + '-day' + rev : null;
function campaign(base) {
  const plan = OPENING[base.id]; if (!plan) return base;
  if (revised.has(base)) return revised.get(base);
  const C = Object.assign({}, base, {
    campaignRev: REV, swift: plan.swift[base.long ? 1 : 0],
    pieces: base.pieces.map(p => ({ ...p })),
    items: base.items.map(o => ({ ...o })),
    says: base.says.slice(), signs: (base.signs || []).map(s => ({ ...s }))
  });
  if (base.ray) C.ray = C.pieces[base.pieces.indexOf(base.ray)];
  const surface = x => surf(C.pieces.find(p => p.main && x >= p.x0 && x <= p.x1), x, x);
  const add = (t, x, y, props) => C.items.push({ t, x, y, ...props });
  const say = (x, text) => C.says.push({ x, text });
  const crack = (a, b, frail) => {
    const i = C.pieces.findIndex(p => p.main && p.x0 < a && p.x1 > b), p = C.pieces[i];
    const slice = (x0, x1, props) => ({ ...p, x0, x1, ys: p.ys.slice(Math.round((x0 - p.x0) / STEP), Math.round((x1 - p.x0) / STEP) + 1), ...props });
    C.pieces.splice(i, 1, slice(p.x0, a), slice(a, b, { frail, look: 'bough' }), slice(b, p.x1));
  };
  C.sights = plan.sights.map(([kind, x]) => ({ kind, x, y: surface(x) - (kind === 'dragon' ? 9.5 : .7) }));
  if (C.id === 'light') {
    C.hush = { from: 323, to: 385, v: 8.4, lesson: true };
    say(315, 'The Hush is back. Keep moving');
    say(360, 'Hold across, then release to land');
    add('bell', 380, surface(380) - 3.5);
  } else if (C.id === 'dew') {
    C.items.find(o => o.t === 'flower' && o.x === 160.5).manual = true;
    say(138, 'Glide off the first bloom. Release to land on the next');
  } else if (C.id === 'fork') {
    crack(56, 60, .95); crack(231, 237, .56); crack(280, 286, .57);
    say(52, 'A cracked bough gives way if you linger');
    say(226, 'Hop the cracked boughs');
    const thorn = C.items.find(o => o.t === 'bramble' && o.x === 84);
    Object.assign(thorn, { rising: true, h: 1.75 });
    say(77, 'Watch the leaves. Jump when the thorns rise');
    const ledge = C.pieces.find(p => !p.main && p.x0 === 187);
    add('light', 193.5, surf(ledge, 193.5, 193.5) - 2.8);
  } else if (C.id === 'moth') {
    C.duskBand = [194, 261];
    say(195, 'Hop the thorns, then drop under the bell');
    for (const o of C.items) if (o.x >= 204 && o.x <= 250 && ['bramble', 'bell', 'moth'].includes(o.t)) o.duskGlow = true;
  } else if (C.id === 'bough') {
    const y = surface(186);
    add('wind', 186, y + 14, { w: 11, h: 26, d: 1, pennant: true });
    add('burr', 198.5, y - 3.1, { r: 1.12 });
    say(169, 'Read the flags: catch the gust, then drop below the burr');
    say(201, 'Hold again to land on Mossback');
  }
  C.items.forEach((o, i) => o.id = i);
  C.says.sort((a, b) => a.x - b.x);
  index(C); return revised.set(base, C), C;
}
root.Courses = { source: i => sources[i], campaign, revision, revisionKey, storm, index, play, played, PLAYED, BPM, wicks, secret, daily, twisted, TWIST, list, night, regions, add, Course };
})(globalThis);
