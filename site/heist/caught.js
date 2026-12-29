// Being caught: the half second when somebody has you by the collar, and the small scene at the top of the sheet after it. Looks only: the run is read, and left as it was found.
(root => {
  const D = root.Deco, S = root.Sprites, C = root.Core, { part, stroke, grad, gold, glow, oval, box } = D, TAU = Math.PI * 2, INK = '#1c1019', { sin, cos, abs, min, max, round, floor, sqrt } = Math;
  const clamp = (v, a, b) => max(a, min(b, v)), u01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), out = u => 1 - (1 - u) ** 3, ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const spare = () => !(root.Feel && root.Feel.spare === false), sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: max(1, Math.ceil(w)), height: max(1, Math.ceil(h)) });

  // ---- figures: each pose is inked once for its size and kept. 0,0 is the feet.
  const HW = 66, UP = 122, DN = 16, CAP = 48, kept = new Map(); let made = 0, blank = null;
  function fig(id, z, draw, rim) {
    id = [id, z, rim || ''].join('|'); let c = kept.get(id); if (c) { kept.delete(id); kept.set(id, c); return c; }
    const w = Math.ceil(HW * 2 * z), h = Math.ceil((UP + DN) * z); if (!blank || blank.width !== w || blank.height !== h) blank = sheet(w, h); const k = blank.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, h); k.setTransform(z, 0, 0, z, HW * z, UP * z); k.save(); try { draw(k); } finally { k.restore(); }
    c = sheet(w, h); D.ink(c, blank, 1.05, rim, z); kept.set(id, c); made++; if (kept.size > CAP) kept.delete(kept.keys().next().value); return c;
  }
  const show = (g, c, x, y, { flip, turn = 0, sx = 1, sy = 1 } = {}) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale((flip ? -1 : 1) * sx, sy); g.drawImage(c, -HW, -UP, HW * 2, UP + DN); g.restore(); };
  // Where the paint is, in the figure's own units: [left, top, right, bottom, middle of the very top]. Found on a small copy, once.
  function edges(c) { if (c.at) return c.at; const w = 66, h = 69, t = sheet(w, h), k = t.getContext('2d', { willReadFrequently: true }); k.drawImage(c, 0, 0, w, h); const d = k.getImageData(0, 0, w, h).data; let a = w, b = h, p = 0, q = 0, m = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) { a = min(a, x); p = max(p, x + 1); if (y < b) b = y; if (y < b + 2) { m += x + 0.5; n++; } q = max(q, y + 1); } return c.at = p ? [a * 2 - HW, b * 2 - UP, p * 2 - HW, q * 2 - UP, m / n * 2 - HW] : [-10, -30, 10, 0, 0]; }
  // The colour of the sleeve that does the holding, taken from the painted figure.
  function sleeve(c, z) { if (c.arm) return c.arm; const t = sheet(1, 1), k = t.getContext('2d', { willReadFrequently: true }); k.drawImage(c, round((HW + 3) * z), round((UP - 31) * z), 1, 1, 0, 0, 1, 1); const [r, g, b, a] = k.getImageData(0, 0, 1, 1).data; return c.arm = a < 200 ? '#3a2a44' : `rgb(${r},${g},${b})`; }

  const RIM = '#ffe9b8', LOOP = TAU / 9, worn = who => (root.Outfits && root.Outfits.worn && root.Outfits.worn[who]) || '';
  // n of eight steps; face 'side' looks right.
  const thief = (who, z, { face = 'down', m = 0, n = 0, mood } = {}) => fig(['t', who, worn(who), face, m, n, mood || ''].join(), z, k => S.thief(k, who, { face, flip: false, m, t: n / 8 * LOOP, w: 0, ...(mood ? { mood } : {}) }), RIM);
  // Whoever did the catching. by: { kind: 'guard' | 'dog' | 'owner', id, type }.
  const catcher = (by, loc, z, { face = 'side', m = 0, n = 0 } = {}) => { const dir = face === 'side' ? 0 : face === 'up' ? -Math.PI / 2 : Math.PI / 2; return fig(['c', by.kind, by.id || '', by.type || '', loc, face, m, n].join(), z, k => {
    if (by.kind === 'dog') S.dog(k, loc, { dir, m, t: n / 8 * TAU / 9, chase: false, mode: 'patrol' }); else if (by.kind === 'owner') S.owner(k, by.id, { id: by.id, dir, m, t: n / 8 * TAU / 18, mode: m ? 'fetch' : 'idle' }); else { S.guard(k, loc, { dir, m, t: n / 8 * TAU / 8, chase: false, type: by.type }); if (by.type) S.rank(k, { dir, type: by.type }); } }); };
  function whom(run, g) { if (!g) return null; if (g.dog) return { kind: 'dog' }; const F = run.floor || {}; if (g === F.owner || (F.mob || []).includes(g)) return { kind: 'owner', id: g.id }; return { kind: 'guard', type: g.type }; }

  // The thief's own bag, without the thief: everything they paint after the bag is left out.
  const sack = (who, z) => fig('sack' + who, z, k => {
    let deep = 0, shut = false; const real = {}, all = ['fill', 'stroke', 'fillRect', 'drawImage', 'strokeRect']; const save = k.save, restore = k.restore; for (const f of all) real[f] = k[f];
    k.translate(0, -2); for (const f of all) k[f] = function (...a) { if (!shut) return real[f].apply(this, a); }; k.save = function () { deep++; return save.call(this); }; k.restore = function () { deep--; if (deep === 1) shut = true; return restore.call(this); };
    try { S.thief(k, who, { face: 'side', flip: false, m: 0, t: 0, w: 30, wear: '' }); } finally { for (const f of [...all, 'save', 'restore']) delete k[f]; while (deep-- > 0) k.restore(); }
  });
  // Stands the bag on its own bottom, s times its size.
  function bag(g, who, z, x, y, { s = 1, turn = 0, sx = 1, sy = 1 } = {}) { const c = sack(who, z), [a, , p, q] = edges(c); g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * sx, s * sy); g.drawImage(c, -HW - (a + p) / 2, -UP - q, HW * 2, UP + DN); g.restore(); }
  const thing = (l, z) => fig(['i', l.kind, l.tiers || '', l.left ? Math.ceil(l.left * 6) : ''].join(), z, k => { k.fill = function () { delete k.fill; }; /* its shadow, painted first, stays on the floor */ try { root.Scenery.raw(k, { ...l, x: 0, y: 0, on: false, act: 0, bounce: 0 }, 0); } finally { delete k.fill; } });

  // The hand on the collar.
  const collar = who => { const F = root.Peep && root.Peep.FACE && root.Peep.FACE[who]; return (F ? F.m[2] : -43) + 7; };
  function grip(g, x, y, X, Y, c) { const d = `M${x} ${y} Q${(x + X) / 2} ${max(y, Y) + 3} ${X} ${Y}`; stroke(g, d, INK, 7.4); stroke(g, d, c, 5); oval(g, X, Y, 4.5, 4.3, INK); oval(g, X, Y, 3.4, 3.2, '#fffaf0'); }
  const shade = (g, x, y, r, a = 0.42) => { g.save(); g.globalAlpha = a; oval(g, x, y, r, r * 0.36, '#04070c'); g.restore(); };

  // ---- 1. The moment
  const LAST = 0.85, COLD = 0.75; let now = null;
  const TINT = { magpie: ['#1f8f93', '#17304c', '#fbf5ea'], velvet: ['#c078dd', '#fff4f8', '#e3b768'], pocket: ['#f58a2c', '#a3c065', '#fff0d0'], biscuit: ['#e8ad62', '#d14c40', '#fff3df'], nan: ['#ff9ccb', '#cfd8e6', '#fff4e2'], dapper: ['#d92f45', '#ffd23f', '#fff4dc'], flourish: ['#7d47a0', '#b6f36a', '#ffc93c'] };
  const burst = (g, r, k, n = 14) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = r * k * (i % 2 ? 0.72 : 0.94 + (i * 7 % 5) * 0.03); g.lineTo(cos(a) * q, sin(a) * q * 0.86); } g.closePath(); };
  // Called when the rules say 'caught'. by: whoever they say did it.
  function start(run, by, who) {
    const F = run.floor, w = whom(run, by), list = (root.Peep && root.Peep.pick ? root.Peep.pick(run.load, 3) : []).filter(l => l.kind !== 'bag'), side = w && by.x > run.x ? 1 : -1; // the side the catcher stands on
    now = { run, F, by, w, who, side, t: 0, list, full: run.load.some(i => i.kind !== 'coins'), snap: null, cold: !!run.cold }; return now.cold ? COLD * 1000 : LAST * 1000;
  }
  // The room as it was, without the two of them: painted once, then only moved and dimmed.
  function freeze(g, q, view) {
    const { run, F, by } = q, was = { gone: run.gone, ring: run.ring, lit: run.lit, guards: F.guards, owner: F.owner, mob: F.mob };
    run.gone = true; run.ring = 0; run.lit = 0; if (by) { F.guards = F.guards.filter(d => d !== by); F.mob = (F.mob || []).filter(d => d !== by); if (F.owner === by) F.owner = null; }
    try { root.Scenery.floor(g, run, [], { ...view, still: true, tilted: true }, q.who); } finally { run.gone = was.gone; run.ring = was.ring; run.lit = was.lit; F.guards = was.guards; F.owner = was.owner; F.mob = was.mob; }
    q.snap = sheet(g.canvas.width, g.canvas.height); q.snap.getContext('2d').drawImage(g.canvas, 0, 0);
  }
  function moment(g, dt, view, still) {
    const q = now, W = g.canvas.width, H = g.canvas.height; if (!q.snap || q.snap.width !== W || q.snap.height !== H) { q.view = { ...view }; freeze(g, q, view); } q.t += dt; const t = still ? 0.7 : q.t, { run, F, who, side, w } = q, v = q.view, zz = 1 + 0.06 * (v.zoom || 0), k0 = v.s * zz, cx = (run.x + F.stairs.x) / 2;
    const px = x => v.x + v.s * (cx + (x - cx) * zz), py = y => v.y + v.s * (-40 + (y + 40) * zz), apart = !w ? 0 : w.kind === 'owner' ? 33 : w.kind === 'dog' ? 36 : 27, mx = run.x + side * apart / 2, my = run.y + 6;
    // the view eases in until the two of them are about a quarter of the screen high
    const Z = clamp(H * 0.25 / (64 * k0), 1.35, 2.2), e = still ? 1 : out(u01(t, 0.02, 0.3)), z = mix(1, Z, e), fx = px(mx), fy = py(my - 32), ox = clamp(mix(fx, W / 2, e) - fx * z, W - W * z, 0), oy = clamp(mix(fy, H * 0.54, e) - fy * z, H - H * z, 0), k = k0 * z, X = ox + fx * z, Y = oy + py(my) * z;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(q.snap, ox, oy, W * z, H * z);
    { const a = still ? 1 : u01(t, 0, 0.14), y = Y - 30 * k, c = g.createRadialGradient(X, y, 40 * k, X, y, 125 * k); c.addColorStop(0, `rgba(10,12,28,${0.1 * a})`); c.addColorStop(1, `rgba(10,12,28,${0.8 * a})`); g.fillStyle = c; g.fillRect(0, 0, W, H); }
    const art = min(3.4, round(k0 * Z * 2) / 2), rich = !still ? spare() : true; g.save(); g.setTransform(k, 0, 0, k, X, Y); g.lineJoin = 'round';
    // a comic star behind them
    { const s = still ? 1 : t < 0.07 ? 0.5 + t / 0.07 * 0.64 : 1 + 0.14 * (1 - u01(t, 0.07, 0.2)); g.save(); g.translate(0, -31); g.rotate(0.06 * side); burst(g, 63, s); g.fillStyle = '#c22f47'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); burst(g, 53, s); g.fillStyle = grad(g, 0, -40, 0, 44, '#fff8dc', '#ffdf8e'); g.fill(); g.restore(); }
    const edge = X - side * k * (apart / 2 + 74), o = edge < 0 || edge > W ? side : -side, tx = -side * apart / 2, bx = side * apart / 2, come = still ? 1 : out(u01(t, 0, 0.12)), hop = still ? 0 : abs(sin(u01(t, 0.26, 0.72) * TAU)) * 5, up = (still ? 1 : out(u01(t, 0.03, 0.15))) * (w && w.kind !== 'dog' ? 11 : 6), dangle = still ? 0.07 * side : sin(t * 15) * 0.15 * (1 - u01(t, 0.15, 1.1)) + 0.05 * side, fast = t * 2.4;
    shade(g, tx, 0, 13); if (w) shade(g, bx, 0, w.kind === 'owner' ? 18 : 14);
    if (rich) { const c = TINT[who] || TINT.dapper; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.42 + sin(i * 9) * 0.1, r = 16 + 38 * (still ? 0.8 : out(u01(t, 0.02, 0.5))) * (0.8 + i * 7 % 4 * 0.12), fall = still ? 6 : t * t * 34, x = tx + cos(a) * r + (still ? 0 : sin(t * 9 + i) * 3), y = -38 + sin(a) * r + fall; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (still ? 0 : sin(t * 8 + i * 2) * 0.6)); if (who === 'magpie') part(g, 'M0 7 C-5 2 -4 -6 0 -9 C4 -6 5 2 0 7Z', c[i % 3], [['M0 8 V-6', '#0e1d3088', 0.9]], 0.9); else part(g, i % 2 ? 'M-3.6 -2 H3.6 V2 H-3.6Z' : 'M0 -4 L3.4 0 L0 4 L-3.4 0Z', c[i % 3], [], 0.9); g.restore(); } }
    // the bag bounces out of reach behind them
    if (q.full && rich) {
      const B = still ? 1 : u01(t, 0.03, 0.42), Bx = (o === side ? bx : tx) + o * (8 + 36 * B), By = B < 1 ? -26 * (1 - B) - sin(B * Math.PI) * 34 : -abs(sin(u01(t, 0.42, 0.62) * Math.PI)) * 5, flat = B < 1 || still ? 0 : 0.2 * (1 - u01(t, 0.42, 0.56));
      if (B >= 1) shade(g, Bx, 1, 15); bag(g, who, art, Bx, By + 2, { s: 0.92, turn: B < 1 ? o * (B * 5.2 - 5.2) * 0.35 : 0.08 * o, sx: 1 + flat, sy: 1 - flat });
    }
    let biter = null; if (w) { const body = catcher(w, run.loc, art, w.kind === 'dog' && !still && t < 0.5 ? { m: 0.5, n: floor(t * 16) % 4 * 2 } : {}), sq = still ? 0 : 0.1 * sin(u01(t, 0, 0.2) * Math.PI), x = mix(bx + clamp((q.by.x - run.x) * side - apart, -apart, 20) * side, bx, come), put = () => show(g, body, x, -hop, { flip: side > 0, turn: (w.kind === 'dog' ? 0.1 : 0.05) * side, sx: 1 + sq, sy: 1 - sq }); if (w.kind === 'dog') biter = put; else put(); { const E = edges(body), r = 0.05 * side; q.top = -hop + E[1]; q.tip = x + (side > 0 ? -1 : 1) * E[4] - sin(r) * E[1]; if (side * (q.tip - tx) < 29) q.tip = tx + side * 29; /* never over the thief's face */ } q.bx = x; q.body = body; }
    const pose = thief(who, art, { face: 'down', m: 1, n: still ? 2 : floor(fast / LOOP * 4) % 4 * 2, mood: 'eek' }), neck = collar(who); show(g, pose, tx, -up, { turn: dangle, sy: 1 + (still ? 0 : 0.08 * sin(u01(t, 0, 0.25) * Math.PI * 2)) });
    if (w && w.kind !== 'dog') grip(g, q.bx - side * 5, -31 - hop, tx + side * 7, neck - up, sleeve(q.body, art));
    if (w && w.kind === 'dog') biter();
    // and the best of it jumps out
    if (q.full && rich) {
      q.list.forEach((l, i) => { const a = 0.05 + i * 0.05, T = 0.46 + i * 0.05, u = still ? 1 : u01(t, a, a + T); if (!u) return; const c = thing(l, art), [x0, y0, x1, y1] = edges(c), s = min(1, 24 / max(x1 - x0, y1 - y0)), hat = i === 0 && w && w.kind !== 'dog', X1 = hat ? q.tip : (o === side ? bx : tx) + o * (i === 1 ? 24 : i ? 58 : 41), Y1 = hat ? (q.top || -60) + 3 : i === 1 ? 7 : i ? 3 : 10, x = mix(tx + o * 10, X1, u), y = mix(-34, Y1, u) - sin(u * Math.PI) * (hat ? 34 : 48 - i * 6), r = u < 1 ? (1 - u) * 5 * (i % 2 ? 1 : -1) : hat && !still ? sin(t * 14) * 0.12 : 0.1 * o; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(c, -HW - (x0 + x1) / 2, -UP - y1, HW * 2, UP + DN); g.restore(); });
    }
    g.restore();
    // the word, as big as the one for getting away
    { const s = q.cold ? 'So close!' : 'Caught!', d = v.s, size = 58 * (still ? 1 : 1 + 0.55 * max(0, 1 - (t - 0.05) * 8)); if (still || t > 0.05) { g.setTransform(d, 0, 0, d, 0, 0); g.font = `400 58px 'Lilita One',sans-serif`; const wide = g.measureText(s).width, high = max(92, 16 - edges(pose)[1] + (still ? 6 : 11), (w && w.kind !== 'dog' ? 34 - edges(q.body)[1] : 0)), y = max(112, (Y - high * k) / d), x = clamp(X / d, wide / 2 + 12, W / d - wide / 2 - 12); g.translate(x, y); g.rotate(-0.05); g.scale(size / 58, size / 58); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = INK; g.strokeText(s, 0, 3); g.lineWidth = 5; g.strokeStyle = '#a01f3c'; g.strokeText(s, 0, 2); g.fillStyle = grad(g, 0, -42, 0, 4, '#fff3b8', '#ffd95e', '#ffb93d'); g.fillText(s, 0, 0); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---- 2. The scene over the result. It takes the empty band above the words and never asks for more.
  let scene = null; const LEAST = 54;
  // A big lit window upstairs. what: paints whoever or whatever is in it.
  function window1(g, x, y, L) { const w = 27, h = 41; glow(g, x, y - 18, 64, '255,206,130', 0.34); const d = (w, h, e) => `M${x - w} ${y + e} V${y - h * 0.5} C${x - w} ${y - h - 5} ${x + w} ${y - h - 5} ${x + w} ${y - h * 0.5} V${y + e}Z`; part(g, d(w + 4.6, h + 5, 0), grad(g, x - w, 0, x + w, 0, L.shade, L.trim, L.shade), [], 1.8, INK); part(g, d(w, h, 0), grad(g, 0, y - h, 0, y, '#fff1bf', '#ffcf78', '#d98a34'), [[`M${x} ${y - h} V${y}`, '#8a4a1e66', 1.4], [`M${x - w} ${y - h * 0.52} H${x + w}`, '#8a4a1e66', 1.4]], 1.4, '#3a1c0e'); for (const k of [-1, 1]) part(g, `M${x + k * w} ${y} V${y - h * 0.5} C${x + k * w} ${y - h - 2} ${x + k * 12} ${y - h - 2} ${x + k * 6} ${y - h - 1} C${x + k * 12} ${y - h * 0.6} ${x + k * 21} ${y - h * 0.5} ${x + k * 19} ${y}Z`, '#a3233a', [[`M${x + k * 23} ${y} C${x + k * 24} ${y - 18} ${x + k * 20} ${y - 28} ${x + k * 13} ${y - h}`, '#d2495c', 1.6]], 1.1, INK); }
  const sill = (g, x, y, L) => { box(g, x - 37, y - 1, 74, 7.6, 2, INK); box(g, x - 35.6, y + 0.4, 71.2, 4.8, 1.4, L.trim); box(g, x - 35.6, y + 3.6, 71.2, 1.8, 0.8, L.shade); };
  function backdrop(q) {
    const { w, h, s, loc } = q, d = q.d, c = sheet(w * d, h * d), g = c.getContext('2d'), U = w / s, Hu = h / s, foot = Hu - 21, G = foot - 8, FL = 55, Q = 106, y1 = G - Q * 0.72, wide = U * 1.36, n = max(1, Math.ceil(y1 / FL) + 1), T = root.Street.tables, L = T.LOOK[loc] || T.LOOK.hotel; g.scale(d * s, d * s);
    g.save(); g.translate(q.door - wide / 2, y1 - n * FL - 90); root.Street.front(g, loc, wide, 90 + n * FL + Q, 90, n, FL, true); g.restore();
    { const v = g.createRadialGradient(q.door, G - 30, 30, q.door, G - 30, U * 0.8); v.addColorStop(0, '#0a123030'); v.addColorStop(1, '#0a1230a0'); g.fillStyle = v; g.fillRect(0, 0, U, Hu); }
    // lower light at the edges, so the light by the door and the window lead the eye
    q.win = [q.door + min(U * 0.33, 104), y1 - 6]; if (q.win[1] > 26) { window1(g, ...q.win, L); if (!q.tug) { const [x, y] = q.win; part(g, `M${x - 17} ${y - 1} C${x - 20} ${y - 9} ${x + 20} ${y - 9} ${x + 17} ${y - 1}Z`, '#2f7f78', [[`M${x - 15} ${y - 3} H${x + 15}`, '#8fe0d8', 1]], 1.1, INK); bag(g, q.who, q.z, x, y - 5, { s: 0.66, turn: -0.06 }); sill(g, x, y, L); } }
    const e = g.createLinearGradient(0, 0, U, 0); e.addColorStop(0, '#060b14b8'); e.addColorStop(0.16, '#060b1400'); e.addColorStop(0.86, '#060b1400'); e.addColorStop(1, '#060b14b8'); g.fillStyle = e; g.fillRect(0, 0, U, Hu); const p = g.createLinearGradient(0, 0, 0, Hu); p.addColorStop(0, '#060b1490'); p.addColorStop(min(0.3, 40 / Hu), '#060b1400'); g.fillStyle = p; g.fillRect(0, 0, U, Hu); glow(g, q.right, foot - 6, 58, '255,206,130', 0.16);
    return c;
  }
  // The two figures at a time in the loop: { a: thief, b: catcher }, each { x, face, flip, m, n, lift, turn, mood }.
  const ROUND = 12, step = (t, v) => floor(t * v * 8) & 7;
  function march(t, q) {
    const A = 20, B = q.right - q.door - 6, gap = q.by.kind === 'owner' ? 33 : 28, a = {}, b = {}, walk = (o, from, to, u, n) => { o.x = mix(from, to, u); o.face = 'side'; o.flip = to < from; o.m = 1; o.n = n; }, rest = (o, x, face, flip) => { o.x = x; o.face = face; o.flip = flip; o.m = 0; o.n = 0; };
    if (t < 3.6) { const u = t / 3.6; walk(a, A, B, u, step(t, 1.5)); walk(b, A - gap, B - gap, u, step(t, 1.35)); a.lift = 4 + abs(sin(t * 13)) * 2; a.turn = 0.09; b.hold = 1; }
    else if (t < 4.7) { const u = u01(t, 3.6, 4); rest(a, B + 9 * ease(u), 'down'); a.lift = sin(u * Math.PI) * 11 + 4 * (1 - u); a.turn = 0.1 * (1 - u); a.sq = 0.16 * sin(u01(t, 4, 4.2) * Math.PI); rest(b, B - gap, 'side'); b.dust = t > 3.95 ? u01(t, 3.95, 4.6) : 0; b.lift = abs(sin(u01(t, 3.95, 4.6) * TAU)) * 2; }
    else if (t < 7.7) { rest(a, B + 9, t < 5.5 ? 'down' : 'side', true); walk(b, B - gap, -8, u01(t, 4.7, 7.7), step(t, 1.2)); }
    else if (t < 10.7) { const w = t - 7.7, u = (floor(w) + ease(u01(w % 1, 0.1, 0.72))) / 3, go = w % 1 > 0.1 && w % 1 < 0.72; walk(a, B + 9, A + 12, u, step(w, 0.9)); if (!go) { a.m = 0; a.n = 0; } a.lift = go ? 1.5 : 0; a.turn = go ? -0.06 : 0.03; rest(b, -8, 'down'); }
    else if (t < 11.5) { rest(a, A + 12, 'down'); a.mood = 'eek'; a.lift = sin(u01(t, 10.72, 11) * Math.PI) * 9; b.mark = 1; if (t < 11) rest(b, -8, 'side'); else walk(b, -8, A + 12 - gap, ease(u01(t, 11, 11.5)), step(t, 1.8)); }
    else { const u = u01(t, 11.5, 12); rest(a, mix(A + 12, A, u), 'side'); a.mood = 'eek'; a.lift = 5 * out(u); a.turn = 0.09 * u; rest(b, mix(A + 12, A, u) - gap, 'side'); b.hold = 1; }
    return { a, b };
  }
  const mark = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(0.08); g.font = "400 25px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText('!', 0, 0); g.fillStyle = '#ffe08a'; g.fillText('!', 0, 0); g.restore(); };
  function paint(q, t, still) {
    const g = q.g, { s, d, z, who, by, loc, door } = q, foot = q.h / s - 21; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.c.width, q.c.height); g.drawImage(q.back, 0, 0); g.setTransform(d * s, 0, 0, d * s, 0, 0);
    if (q.tug) {
      const seen = q.win[1] > 26; if (seen) { const [x, y] = q.win; g.save(); g.beginPath(); g.rect(x - 18, y - 44, 36, 44); g.clip(); show(g, catcher({ kind: 'guard' }, loc, z, { face: 'down' }), x, y + 25 - (still ? 0 : abs(sin(t * 3.3)) * 1.6 * (t % 6 < 2.8)), { sx: 0.86, sy: 0.86 }); g.restore(); sill(g, x, y, (root.Street.tables.LOOK[loc] || root.Street.tables.LOOK.hotel)); }
      // heave, heave, and then the dog has a go
      const T = still ? 0.62 : t % 6, big = T > 4 ? ease(u01(T, 4, 4.35)) * (1 - ease(u01(T, 4.6, 6))) : 0, pull = T < 4 ? sin(T * Math.PI) * (1 - u01(T, 3.6, 4) * 0.5) : 0, m = q.mid - big * 24 + pull * 6, tense = 0.5 + 0.5 * abs(pull) + big * 0.6, X = m - 36 - pull * 2, Y = m + 34 + tense * 2;
      shade(g, X - 2, foot, 19); shade(g, Y, foot, 13);
      bag(g, who, z, m, foot - 7 + sin(T * TAU) * 0.8, { s: 0.94, turn: -0.12 + pull * 0.09, sx: 1.02 + tense * 0.16, sy: 1 - tense * 0.08 });
      show(g, catcher({ kind: 'dog' }, loc, z, { m: big > 0.02 && T < 4.7 ? 1 : 0, n: step(T, 1.4) }), X - 3, foot, { turn: -0.09 * tense });
      const n = T >= 4 && T < 4.8 ? step(T, 2.2) : 0; show(g, thief(who, z, { face: 'side', m: T >= 4 && T < 4.8 ? 1 : 0, n, mood: big > 0.1 ? 'eek' : undefined }), Y, foot - (T >= 4 && T < 4.6 ? abs(sin(T * 14)) * 3 : 0), { flip: true, turn: 0.2 * tense - big * 0.34 });
      { const y = foot + collar(who) + 15; grip(g, Y - 4, y - 3, m + 15 + tense * 2, foot - 23, sleeve(thief(who, z, { face: 'side' }), z)); }
      if (big > 0.1 && spare() && !still) for (let i = 0; i < 4; i++) { g.globalAlpha = 0.5 * big; oval(g, Y + 8 + i * 7, foot - 1 - i % 2 * 3, 4 - i * 0.6, 3 - i * 0.4, '#e9d8bf'); g.globalAlpha = 1; }
    } else {
      const { a, b } = march(still ? 2.3 : t, q); a.x += door; b.x += door; const boss = by.kind === 'dog' ? { kind: 'guard' } : by; shade(g, a.x, foot, 13); shade(g, b.x, foot - 1, boss.kind === 'owner' ? 18 : 14);
      const body = catcher(boss, loc, z, { face: b.face, m: b.m, n: b.n }); show(g, body, b.x, foot - 1 - (b.lift || 0), { flip: b.flip }); show(g, thief(who, z, { face: a.face, m: a.m, n: a.n, mood: a.mood }), a.x, foot - (a.lift || 0), { flip: a.flip, turn: a.turn || 0, sx: 1 + (a.sq || 0), sy: 1 - (a.sq || 0) });
      if (b.hold) grip(g, b.x + 4, foot - 32, a.x - 7, foot + collar(who) - (a.lift || 0), sleeve(catcher(boss, loc, z), z)); if (b.mark) mark(g, b.x + 2, foot + edges(body)[1] - 13);
      if (b.dust) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.6 * (1 - b.dust); oval(g, b.x + 17 + i * 5 + b.dust * 8, foot - 27 - i % 2 * 5 - b.dust * 6, 2.6 + b.dust * 3, 2.2 + b.dust * 2.6, '#fff0d8'); g.globalAlpha = 1; }
      // now and then the lost bag catches the light
      const T = t % 6; if (!still && q.win[1] > 26 && T > 1 && T < 1.7) { const r = sin((T - 1) / 0.7 * Math.PI) * 6, x = q.win[0] + 6, y = q.win[1] - 24; g.fillStyle = '#fffbe4'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, v = i % 2 ? r * 0.22 : r; g.lineTo(x + cos(a) * v, y + sin(a) * v); } g.fill(); }
    }
    // the ground sinks into the dark of the sheet
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; const H = q.c.height, f = g.createLinearGradient(0, H - 26 * d, 0, H); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, H - 26 * d, q.c.width, 26 * d);
    if (q.soft) for (const k of [0, 1]) { const e = 46 * d, x = k ? q.c.width - e : 0, m = g.createLinearGradient(x, 0, x + e, 0); m.addColorStop(k, '#000'); m.addColorStop(1 - k, '#0000'); g.fillStyle = m; g.fillRect(x, 0, e, H); } g.globalCompositeOperation = 'source-over';
  }
  // Called for every picture while the sheet is up. The canvas sits in the sheet's empty row and goes when the next sheet clears it. $: finds an element by its id.
  function after(dt, run, who, still, $) {
    const over = $('sheet'), row = $('tricks'), top = $('title').offsetTop; let q = scene; if (!q || q.run !== run || q.c.parentNode !== row) q = scene = { run, t: 0, c: sheet(1, 1), w: 0, h: 0, sick: false }; if (q.sick) return;
    const w = min(over.clientWidth, 560), h = min(top - 4, 380); if (q.w !== w || q.h !== h || q.who !== who) {
      q.w = w; q.h = h; q.who = who; q.drawn = false; q.c.className = 'marched'; q.c.setAttribute('aria-hidden', 'true'); if (!q.c.parentNode) row.append(q.c); q.c.style.cssText = `position:absolute;top:0;left:50%;margin-left:${-w / 2}px;width:${w}px;height:${max(0, h)}px;z-index:-1;pointer-events:none;${h < LEAST ? 'display:none' : ''}`; if (h < LEAST) return;
      q.d = min(2.5, root.devicePixelRatio || 1); q.s = clamp(h / 166, 0.5, 1.6); q.z = min(3, round(q.d * q.s * 4) / 4); q.loc = run.loc; q.soft = over.clientWidth > w; q.by = now && now.run === run && now.w || { kind: 'guard' }; q.tug = q.by.kind === 'dog'; const U = w / q.s; q.door = U * (q.tug ? 0.3 : 0.31); q.right = U - max(34, U * 0.13); q.mid = U * 0.52; q.c.width = round(w * q.d); q.c.height = round(h * q.d); q.g = q.c.getContext('2d'); q.back = backdrop(q);
    }
    if (h < LEAST || (still || !spare()) && q.drawn) return; if (over.scrollTop > h) return; if (!still) q.t += min(dt, 0.1); paint(q, q.t % ROUND, still); q.drawn = true; if (!still && spare() && q.t < 0.3) q.c.style.opacity = u01(q.t, 0, 0.25); else if (q.c.style.opacity) q.c.style.opacity = '';
  }
  // The one call in game.js. True when it has painted the big picture, or when nothing behind the sheet can be seen.
  function frame(mode, g, dt, view, who, still, $) {
    try { if (mode === 'fall' && now) { moment(g, dt, view, still); return true; } if (mode === 'end') { if (now && now.snap) { now.snap.width = 0; now.snap = null; } after(dt, view.run, who, still, $); return true; } if (mode !== 'fall' && now && now.run !== view.run) now = null; } catch (e) { if (root.Caught.loud) throw e; now = null; if (scene) scene.sick = true; } return false;
  }
  root.Caught = { start, frame, moment, after, march, sack, bag, fig, kept, made: () => made, get now() { return now; }, get scene() { return scene; }, LAST, COLD, LEAST, ROUND };
})(window);
