// Loot that peeps out of the bag, and the thief's face in danger and just after it. Looks only: the run is read, never written to.
((root) => {
  const INK = '#1c1019', TAU = Math.PI * 2, SHOW = 3, CAP = 24, FLIGHT = 0.34;
  // How each thief carries the bag, the same numbers as in cast.js and deco.js, and the top edge of the bag there, left to right, in the bag's own units.
  const BAG = {
    magpie: { quick: 1, lift: 5, back: 10, hip: 27, turn: 1, up: 10, top: [[-22, 0], [-17, -9], [-13.6, -26], [-6, -23.6], [6, -23.6], [13.6, -26], [17, -9], [22, 0]] },
    velvet: { quick: 1, lift: 1.6, back: 11, hip: 25, turn: 1, top: [[-24, -15], [-20, -17], [20, -17], [24, -15]] },
    pocket: { quick: 2, lift: 2.4, back: 9, hip: 17, turn: 1, top: [[-27, -28], [-20, -33], [20, -33], [27, -28]] },
    biscuit: { quick: 1, lift: 4, back: 10, hip: 22, turn: 1, up: 11, top: [[-22, -8], [-15, -26], [-8, -16], [0, -19], [8, -16], [14, -27], [22, -6]] },
    nan: { quick: 1, lift: 1.8, back: 12, hip: 21, turn: 1, top: [[-24, -14], [24, -14]] },
    dapper: { quick: 1, lift: 3, back: 10, hip: 27, turn: 0, top: [[-24, -5], [-18, -15.5], [-6, -21], [4, -20], [12, -16], [20, -23], [25, -13]] },
    flourish: { quick: 1, lift: 3.4, back: 12, hip: 23, turn: 1, top: [[-27, -15], [-16, -17], [-10, -20], [10, -21], [18, -16], [27, -15]] }
  };
  // Where they stand in the bag, the most telling first. From behind they lean out at the sides, clear of the head.
  const SPOTS = { side: [-4, -12, 6], down: [-9, -13, 0], up: [17, -16] };

  // ---- which things
  const num = v => typeof v === 'number' && v > 0 ? v : 0, odd = k => !!(root.Vane && root.Vane.has(k)), rank = l => l.treasure || l.prize || odd(l.kind) ? 1 : 0;
  // Treasures, prizes and Lord Vane's odd things, then the largest; the newest wins a tie. A cake is carried in both hands, not in the bag.
  const pick = (load, n = SHOW) => (Array.isArray(load) ? load : []).map((l, i) => ({ l, i })).filter(({ l }) => l && typeof l.kind === 'string' && l.kind && l.kind !== 'cake').sort((a, b) => rank(b.l) - rank(a.l) || num(b.l.w) - num(a.l.w) || b.i - a.i).slice(0, n).map(q => q.l);

  // ---- the little pictures: one for each kind and size
  const kept = new Map();
  function bundle(g) { const { part, stroke } = root.Deco; part(g, 'M-3 -9 C-15 -6 -15 11 -6 13 C2 15 14 13 13 1 C12 -6 7 -9 3 -9Z', '#c79a68', [['M-15 5 C-6 12 6 12 15 3 L15 17 L-15 17Z', '#7a4f2e66'], ['M-9 -3 C-11 1 -10 5 -8 7', '#f0d2a4', 2]], 0); part(g, 'M-3 -8 L-8 -16 C-3 -14 3 -14 8 -17 L4 -8Z', '#dcb27c', [], 0); stroke(g, 'M-4 -8.4 H4.4', '#a01f3c', 2.8); }
  function icon(l, z) {
    const melt = typeof l.left === 'number' ? Math.ceil(l.left * 6) : '', id = [l.kind, l.tiers || '', melt, z].join('/'); let c = kept.get(id); if (c) { kept.delete(id); kept.set(id, c); return c; }
    const X = 38, Y = 66, W = Math.ceil(76 * z), H = Math.ceil(92 * z), sheet = () => { const q = document.createElement('canvas'); q.width = W; q.height = H; return q; }, raw = sheet(), k = raw.getContext('2d', { willReadFrequently: true }), out = sheet();
    k.setTransform(z, 0, 0, z, X * z, Y * z); k.save();
    if (l.kind === 'bag') bundle(k); else { k.fill = function () { delete k.fill; }; /* the first thing painted is the shadow on the floor, which has no place in a bag */ try { (root.Scenery.raw || root.Scenery.item)(k, { ...l, x: 0, y: 0, on: false, act: 0, bounce: 0 }, 0); } catch { delete k.fill; } } k.restore();
    const d = k.getImageData(0, 0, W, H).data; let a = W, b = H, p = -1, q = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) { a = Math.min(a, x); p = Math.max(p, x); b = Math.min(b, y); q = Math.max(q, y); }
    if (p < 0) c = null; else { root.Deco.ink(out, raw, 1.9, null, z); const e = Math.ceil(2 * z), x = Math.max(0, a - e), y = Math.max(0, b - e), w = Math.min(W, p + e + 1) - x, h = Math.min(H, q + e + 1) - y; c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(out, x, y, w, h, 0, 0, w, h); c.wide = w / z; c.high = h / z; }
    kept.set(id, c); if (kept.size > CAP) kept.delete(kept.keys().next().value); return c;
  }

  // ---- where the bag is in the kept picture, worked out from the same steps as person() in deco.js
  const edgeAt = (top, x) => { for (let i = 1; i < top.length; i++) if (x <= top[i][0]) { const [a, b] = top[i - 1], [c, d] = top[i]; return b + (d - b) * Math.max(0, (x - a) / (c - a)); } return top[top.length - 1][1]; };
  const facing = dir => { const s = Math.sin(dir), c = Math.cos(dir); return Math.abs(c) > 0.62 ? { face: 'side', flip: c < 0 } : { face: s > 0 ? 'down' : 'up', flip: false }; };
  function place(who, o) {
    const B = BAG[who]; if (!B || !(o.w > 0)) return null; const m = o.m > 0.7 ? 1 : o.m > 0.15 ? 0.5 : 0, f = TAU / (m ? 9 : 2), n = Math.floor((((o.t % f) + f) % f) / f * 12), ph = n / 12 * f * 9 * B.quick, r = Math.round(Math.sqrt(o.w) * 2) / 2, b = 5 + r * 2.5, a = Math.sin(ph) * m, { face, flip } = facing(o.dir || 0);
    return { face, flip, m, k: b / 20, x: face === 'side' ? -B.back - b * 0.62 : face === 'up' ? 2 : -B.back - 1 - b * 0.2, y: -B.hip - b * 0.3 - Math.abs(a) * B.lift + Math.sin(ph + 1) * m, turn: a * 0.06 * B.turn, top: B.top, reach: B.up, ph: o.t * 9 * B.quick };
  }

  // ---- what is remembered about a run
  const runs = new WeakMap();
  function state(run, t) {
    let s = runs.get(run); if (!s) { runs.set(run, s = { t, now: 0, came: new WeakMap(), mood: undefined, since: -9, near: false, calm: 0, alerts: new WeakMap(), seen: -9, due: false }); for (const l of Array.isArray(run.load) ? run.load : []) if (l && typeof l === 'object') s.came.set(l, -9); }
    s.dt = Math.min(0.05, Math.max(0, t - s.t)) || 0; s.t = t; s.now += s.dt; return s;
  }
  // New loot is still flying to the bag for a moment (Feel.fly).
  const landed = (s, load) => (Array.isArray(load) ? load : []).filter(l => { if (!l || typeof l !== 'object') return false; if (!s.came.has(l)) s.came.set(l, s.now); return s.now - s.came.get(l) >= FLIGHT; });

  // Sorting the bag for every picture is waste: the answer is kept until the bag changes or something new has just landed.
  function shown(s, load, n) {
    const L = Array.isArray(load) ? load : [], end = L[L.length - 1], k = s.kept; if (k && k.n === n && k.size === L.length && k.end === end && k.first === L[0] && k.whole) return k.list;
    const down = landed(s, L), list = pick(down, n); s.kept = { n, size: L.length, end, first: L[0], whole: down.length === L.length, list }; return list;
  }

  function loot(g, who, s, run, o, view, front) {
    const p = root.Deco && root.Deco.on !== false && place(who, o); if (!p || (p.face === 'up') !== front) return; const list = shown(s, run.load, Math.min(SPOTS[p.face].length, o.w < 8 ? 2 : SHOW)); if (!list.length) return;
    const z = Math.max(1, Math.min(2.5, Math.round((view.s || 2) * 2.6) / 4)), quiet = view.still || run.leap || run.ride || (run.power && run.power.id === 'glide') || !p.m;
    g.save(); if (p.flip) g.scale(-1, 1); g.translate(p.x, p.y); g.rotate(p.turn);
    // From behind, or while the thief is see-through, nothing may show over the sack itself.
    if (front || g.globalAlpha < 1) { const T = p.top; g.beginPath(); g.moveTo(-60, -90); const L = T[0], R = T[T.length - 1]; for (const [x, y] of [[-60, L[1] + 14], [L[0], L[1] + 14], ...T, [R[0], R[1] + 14], [60, R[1] + 14]]) g.lineTo(x * p.k, y * p.k); g.lineTo(60, -90); g.closePath(); g.clip(); }
    for (let i = list.length - 1; i >= 0; i--) {
      const c = icon(list[i], z); if (!c) continue; const spot = SPOTS[p.face][i], x = front && p.reach ? Math.sign(spot) * p.reach : spot, big = Math.max(c.wide, c.high) > 44 ? 0.45 : 0.56, f = Math.min(big, 13 / c.high + 0.14) * (front ? 0.88 : 1), h = c.high * f, w = c.wide * f, up = quiet ? 0 : Math.max(0, Math.sin(p.ph * 2 - 1.1 - i * 0.9)) * 2, age = Math.min(1, (s.now - (s.came.get(list[i]) ?? -9) - FLIGHT) * 8);
      g.save(); g.translate(x * p.k, edgeAt(p.top, x) * p.k + (view.still ? 0 : (1 - age) * h * 0.5)); g.rotate(x * 0.022 + (quiet ? 0 : Math.sin(p.ph - 0.8 - i) * 0.07)); if (p.flip) g.scale(-1, 1); g.drawImage(c, -w / 2, -h * (front ? 0.58 : 0.62) - up, w, h); g.restore();
    }
    g.restore();
  }

  // ---- how the thief feels: nothing, 'eek' or 'phew'
  const FEEL = { far: 170, leave: 195, near: 70, calm: 0.5, hold: 0.5, phew: 1.6, peak: 0.6, seen: 0.3 }, away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), list = a => Array.isArray(a) ? a.filter(Boolean) : [], after = q => !!q && !(q.dizzy > 0) && /^(chase|charge)$/.test(q.mode);
  // Everybody who is after the thief on this floor.
  function chasers(F) { const B = F.boss, bosses = B ? [B, ...list(B.two)] : []; return [...list(F.guards), F.owner, ...list(F.mob), ...list(F.corgis), ...bosses.filter(q => q.mode === 'aim' || after(q)).map(q => ({ x: q.x, y: q.y, mode: 'chase' })), ...(B && list(B.arms).some(a => a.mode === 'aim') ? [{ x: B.x, y: B.y, mode: 'chase' }] : [])].filter(after); }
  // The one place that says what counts as a narrow escape. s.near: a chaser came within reach. s.calm: seconds since anybody chased. s.peaked: a guard almost knew you, and has now forgotten.
  // feel.js may also say so itself (Feel.narrowEscape), so that the face and the effect agree.
  const told = () => { const n = root.Feel && root.Feel.narrowEscape; return !!n && n.ago < 0.8; };
  const escaped = s => (s.near && s.calm >= FEEL.calm) || s.peaked;
  function feel(run, s) {
    const F = run.floor; if (!F || run.over || run.gone) { s.near = s.due = s.peaked = false; s.told = told(); s.mood = undefined; return undefined; }
    let d = Infinity, wary = false; const mob = chasers(F); s.peaked = false; for (const q of mob) d = Math.min(d, away(q, run));
    for (const q of list(F.guards)) { const a = num(q.alert), was = s.alerts.get(q) || { a: 0, top: 0 }, top = q.mode === 'chase' || q.dizzy > 0 ? 0 : a > 0 ? Math.max(was.top, a) : 0; if (q.mode !== 'chase' && q.mode !== 'sleep' && a > was.a && a > 0.04) s.seen = s.now; if (!(a > 0) && was.top > FEEL.peak && q.mode !== 'chase') s.peaked = true; if (top > FEEL.peak) wary = true; s.alerts.set(q, { a, top }); }
    if (mob.length) s.calm = 0; else s.calm += s.dt; if (d <= FEEL.near) s.near = true;
    const fear = d <= (s.mood === 'eek' ? FEEL.leave : FEEL.far) || s.now - s.seen < FEEL.seen, held = s.now - s.since;
    const word = told(), news = word && !s.told; s.told = word; if (escaped(s) || news) { s.near = false; s.due = !fear; } if (fear) s.due = false;
    const want = fear || (s.mood === 'eek' && (wary || (s.near && !mob.length))) ? 'eek' : s.due || (s.mood === 'phew' && held < FEEL.phew) ? 'phew' : undefined;
    if (want !== s.mood && held >= FEEL.hold) { s.mood = want; s.since = s.now; if (want === 'phew') s.due = false; }
    return s.mood;
  }

  // The whole thief, loot and all. o: what Sprites.thief is given.
  function thief(g, who, run, t, view, o) {
    const s = state(run, t), mood = feel(run, s); loot(g, who, s, run, o, view, false); root.Sprites.thief(g, who, mood && facing(o.dir || 0).face !== 'up' ? { ...o, mood } : o); loot(g, who, s, run, o, view, true);
  }

  // ---- the faces, painted into the kept picture by cast.js and deco.js. 0,0 is the feet. No outfit repaints these colours.
  const DARK = '#1d111a', PALE = '#fff4dc', MAW = '#5a1622', RED = '#e2596b', TEETH = '#fffcf1';
  // eyes [y, from the front, from the side, size, line], mouth [x more than the face, y, size], drop [front x, y, side x, y]
  const FACE = {
    magpie: { e: [-51.2, 4.4, [2.2, 7.6], 2.8, PALE], m: [0.4, 2.4, -44, 1], d: [10.4, -46, -5, -47] }, velvet: { e: [-56.4, 4.2, [2.2, 7.6], 2.5, DARK], m: [0, 0, -49.6, 0.9], d: [11, -49, -4, -50] },
    pocket: { e: [-35.2, 5.2, [2.2, 7.6], 3.7, PALE], m: [0, 0, -26.4, 1.1], d: [12.6, -31, -7, -30] }, biscuit: { e: [-45.8, 5, [2.2, 7.6], 3.2, PALE], m: [0, 4, -34.6, 1.1], d: [11.6, -41, -7, -40] },
    nan: { e: [-46.6, 4.8, [2.4, 9.6], 3.7, DARK], m: [0, 0, -39.6, 0.95], d: [10.4, -44, -5, -43] }, dapper: { e: [-50.4, 4.4, [2.4, 7.4], 2.8, PALE], m: [0, 0, -42.4, 0.9], d: [11.4, -46.4, -5, -46] },
    flourish: { e: [-50.8, 4.5, [2.2, 7.6], 2.9, PALE], m: [0.6, 0.6, -43.6, 1.1], d: [10.4, -46, -5, -46] }
  };
  function eyes(g, q, who) {
    const { stroke: L, oval } = root.Deco, [y, gap, side, r, line] = FACE[who].e, xs = q.s ? side : [-gap, gap], lens = who === 'nan';
    xs.forEach((x, i) => { const k = q.s ? 0 : i ? 1 : -1;
      if (q.mood === 'phew') return L(g, `M${x - r * 0.9} ${y + r * 0.42} Q${x} ${y - r * 0.95} ${x + r * 0.9} ${y + r * 0.42}`, line, 1.7);
      if (!lens) oval(g, x, y, r * 1.2, r * 1.4, '#fffdf4'); oval(g, x + (q.s ? 0.8 : 0), y + 0.2, r * 0.36, r * 0.44, INK); const up = y - (lens ? 6.4 : r * 1.4 + 1.5); L(g, `M${x - r * 0.9} ${up + k * -0.7 + (q.s ? 0.6 : 0)} Q${x} ${up - 1.5} ${x + r * 0.9} ${up + k * 0.7}`, line, 1.5); });
  }
  function mouth(g, q, who) {
    const { part, stroke: L, oval } = root.Deco, [dx, ds, y, k] = FACE[who].m, x = q.c + (q.s ? ds : dx), P = (d, c, marks) => part(g, d, c, marks, 0);
    if (q.mood === 'eek') { if (who === 'velvet') oval(g, x, y, 2.9, 3.2, '#d8324f'); oval(g, x, y, 2.1 * k, 2.6 * k, MAW); oval(g, x, y + 1.3 * k, 1.2 * k, 0.9 * k, RED); return; }
    if (who === 'pocket') { for (const s of q.s ? [4.4] : [-6.6, 6.6]) { oval(g, x + s, y - 1, 4, 3.3, '#f39a80'); oval(g, x + s - 0.8, y - 2.2, 1.3, 0.8, '#ffd9c2'); } oval(g, x, y, 1.9, 1.5, '#c9694f'); oval(g, x, y, 1.1, 0.8, MAW); return; }
    const w = 5 * k; P(`M${x - w} ${y - 1.8} Q${x} ${y - 0.4} ${x + w} ${y - 1.8} C${x + w * 0.8} ${y + w * 0.75} ${x - w * 0.8} ${y + w * 0.75} ${x - w} ${y - 1.8}Z`, MAW, who === 'biscuit' ? [] : [[`M${x - w} ${y - 1.3} Q${x} ${y + 0.1} ${x + w} ${y - 1.3}`, TEETH, 2.2]]);
    if (who === 'velvet') L(g, `M${x - w} ${y - 1.8} Q${x} ${y - 0.4} ${x + w} ${y - 1.8} C${x + w * 0.8} ${y + w * 0.75} ${x - w * 0.8} ${y + w * 0.75} ${x - w} ${y - 1.8}Z`, '#d8324f', 1.1);
    if (who === 'biscuit') P(`M${x - 2.6} ${y - 0.4} Q${x} ${y - 1} ${x + 3} ${y - 0.4} C${x + 3.8} ${y + 7.6 - q.f * 0.3} ${x - 2.2} ${y + 7.6 - q.f * 0.3} ${x - 2.6} ${y - 0.4}Z`, '#f2707f', [[`M${x + 0.2} ${y} V${y + 3.8}`, '#b93e52', 0.9]]);
  }
  // What a cast member paints instead of their own eyes or mouth. Remembers who, for the drop of sweat.
  const face = (g, q, who, only) => { q.who = who; if (only !== 'mouth') eyes(g, q, who); if (only !== 'eyes') mouth(g, q, who); };
  // One drop of sweat, over whatever is worn, so it shows beside dark glasses and hoods too.
  function drop(g, q) { const F = FACE[q.who]; if (q.mood !== 'phew' || !F) return; const x = q.s ? F.d[2] : F.d[0], y = (q.s ? F.d[3] : F.d[1]) + q.f * 0.2, d = `M${x} ${y - 4.4} C${x + 1} ${y - 2} ${x + 2.6} ${y - 0.8} ${x + 2.6} ${y + 1} C${x + 2.6} ${y + 4} ${x - 2.6} ${y + 4} ${x - 2.6} ${y + 1} C${x - 2.6} ${y - 0.8} ${x - 1} ${y - 2} ${x} ${y - 4.4}Z`; root.Deco.part(g, d, '#7fdcff', [[`M${x - 1.1} ${y + 0.6} v0.8`, '#f4fdff', 1.3]], 1, DARK); }

  const api = { thief, pick, place, face, drop, FEEL, FACE, BAG, kept, mood: (run, t) => feel(run, state(run, t)) }; if (typeof module !== 'undefined') module.exports = api; root.Peep = api;
})(globalThis);
