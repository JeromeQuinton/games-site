// Moonlight Blackout, the pictures. Out of the light everything is an indigo shape under the moon; inside a lantern's beam the room shows its true warm colours.
// The warm room is already painted when night() is called. The night is laid over it from its own canvas, with the beams cut out. Reads a run, never changes it. Loaded after deco.js, before Deco.dress or after, either will do.
(function (root) {
  const D = root.Deco, S = root.Sprites, C = root.Core, { part, stroke: L, grad, gold, box, oval, fan } = D, TAU = Math.PI * 2, { sin, cos, min, max, abs, PI, hypot } = Math, W = 360, H = 560, WALL = 50, HALF = 0.5;
  // Five indigos, one moon, one flame.
  const DEEP = '#0a0c26', SHAPE = '#10143a', FLOOR = '#262f6b', PANE = '#7f93de', RIM = '#8ea2ea', MOON = '#f3f5ff', FLAME = '255,178,72', INK = '#1c1019', SLANT = 0.4;
  const P = (g, d, c, marks) => part(g, d, c, marks, 0), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const size = (c, w, h) => { w = Math.ceil(w); h = Math.ceil(h); if (!c) return sheet(w, h); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
  const wipe = c => { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, c.width, c.height); return k; };

  // ---- what a lantern reaches: the exact edge, found from the corners of the furniture, so the shadows are crisp and never shiver
  function reach(F, d) {
    const see = C.sight(F, d), A = [], x = d.x, y = d.y, B = F.blocks.filter(b => { const u = max(b.x, min(b.x + b.w, x)) - x, v = max(b.y, min(b.y + b.h, y)) - y; return u * u + v * v < see * see; }), n = 28;
    const add = a => { a -= d.dir; a -= Math.round(a / TAU) * TAU; if (a > -HALF && a < HALF) A.push(a); };
    for (let i = 0; i <= n; i++) A.push(-HALF + i / n * HALF * 2);
    for (const b of B) {
      for (const X of [b.x, b.x + b.w]) for (const Y of [b.y, b.y + b.h]) if (hypot(X - x, Y - y) < see) { const a = Math.atan2(Y - y, X - x); add(a - 1e-4); add(a + 1e-4); }
      // where the far edge of the light crosses a side
      for (const X of [b.x, b.x + b.w]) { const q = see * see - (X - x) ** 2; if (q > 0) for (const s of [-1, 1]) { const Y = y + s * Math.sqrt(q); if (Y > b.y && Y < b.y + b.h) add(Math.atan2(Y - y, X - x)); } }
      for (const Y of [b.y, b.y + b.h]) { const q = see * see - (Y - y) ** 2; if (q > 0) for (const s of [-1, 1]) { const X = x + s * Math.sqrt(q); if (X > b.x && X < b.x + b.w) add(Math.atan2(Y - y, X - x)); } }
    }
    A.sort((a, b) => a - b); const out = [];
    for (const q of A) {
      const a = d.dir + q, dx = cos(a), dy = sin(a); let r = see;
      for (const b of B) { let t0 = 0, t1 = r, p = dx, lo = b.x - x, hi = b.x + b.w - x; for (let k = 0; k < 2; k++) { if (abs(p) < 1e-9) { if (lo > 0 || hi < 0) { t0 = 1; t1 = 0; } } else { const u = lo / p, v = hi / p; t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v)); } p = dy; lo = b.y - y; hi = b.y + b.h - y; } if (t0 <= t1) r = min(r, t0); }
      out.push([x + dx * r, y + dy * r, r]);
    }
    return out;
  }
  const trace = (g, d, pts) => { g.beginPath(); g.moveTo(d.x, d.y); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath(); };
  function beam(g, F, d) { trace(g, d, reach(F, d)); }

  // ---- the room, painted warm or by moonlight with the same lines
  const WARM = { wood: ['#a4672f', '#b67a3b', '#93592a'], seam: '#5f351a', rug: ['#6d1529', '#8a2138', '#d9a856'], wall: ['#5b2233', '#3b1424'], dado: ['#6b3f22', '#3c2010'], trim: '#e3b768', pier: ['#a98d6a', '#f7ecd2', '#8f7552'], frame: '#e3b768' };
  const COOL = { wood: ['#29326f', '#2d3777', '#252d66'], seam: '#1e2558', rug: ['#1f2659', '#242c64', '#4a58a4'], wall: ['#1b2152', '#151a42'], dado: ['#161b45', '#10143a'], trim: '#4c5aa6', pier: ['#232b62', '#36418a', '#1c2353'], frame: '#5f70c0' };
  const WINDOWS = [75, 180, 285];
  function floor(k, F, c, night, from = -99, to = 999) { // from, to: only the rows of wood in this band matter
    box(k, 0, 0, W, H, 0, c.wood[0]); const a = 40, b = 13.4; // herringbone
    k.save(); k.beginPath(); k.rect(0, 0, W, H); k.clip(); k.lineWidth = 0.9; k.strokeStyle = c.seam;
    for (let col = -1; col < 14; col++) for (let row = -3; row < 46; row++) { const x = col * 28.3, y = row * b, s = col % 2 ? 1 : -1; if (y + 32 < from || y - 18 > to) continue; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 28.3, y + s * 16); k.lineTo(x + 28.3, y + s * 16 + b); k.lineTo(x, y + b); k.closePath(); k.fillStyle = c.wood[(row * 7 + col * 5 + 90) % 3]; k.fill(); k.globalAlpha = night ? 0.55 : 0.75; k.stroke(); k.globalAlpha = 1; }
    k.restore();
    // border, and a round carpet under the Moonstone
    k.strokeStyle = c.rug[0]; k.lineWidth = 10; k.strokeRect(5, 5, W - 10, H - 10); k.strokeStyle = c.rug[2]; k.lineWidth = 1.6; k.strokeRect(10.5, 10.5, W - 21, H - 21);
    const X = 180, Y = 280, ring = (r, col, w) => { k.strokeStyle = col; k.lineWidth = w; k.beginPath(); k.ellipse(X, Y, r, r * 0.84, 0, 0, TAU); k.stroke(); };
    oval(k, X, Y, 82, 69, c.rug[0]); ring(78, c.rug[2], 1.8); ring(73, c.rug[2], 0.8); for (let i = 0; i < 24; i++) { const t = i * TAU / 24, p = r => [X + cos(t) * r, Y + sin(t) * r * 0.84], q = r => [X + cos(t + TAU / 48) * r, Y + sin(t + TAU / 48) * r * 0.84], z = r => [X + cos(t - TAU / 48) * r, Y + sin(t - TAU / 48) * r * 0.84]; k.beginPath(); k.moveTo(...z(48)); k.lineTo(...p(68)); k.lineTo(...q(48)); k.closePath(); k.fillStyle = i % 2 ? c.rug[1] : c.rug[1]; k.fill(); k.strokeStyle = c.rug[2]; k.lineWidth = 0.7; k.globalAlpha = 0.7; k.stroke(); k.globalAlpha = 1; } ring(46, c.rug[2], 1.4); oval(k, X, Y, 42, 35, c.rug[1]); ring(38, c.rug[2], 0.8);
    if (!night) { D.grain(k, 0, 0, W, H, 0.8); const v = k.createRadialGradient(180, 260, 140, 180, 280, 400); v.addColorStop(0, '#2a0c0000'); v.addColorStop(1, '#2a0c0088'); k.fillStyle = v; k.fillRect(0, 0, W, H); }
  }
  function pane(k, x, w, y0, y1) { k.beginPath(); k.roundRect(x - w / 2, y0, w, y1 - y0, [w / 2, w / 2, 0, 0]); }
  function wall(k, F, c, night) {
    k.fillStyle = grad(k, 0, -WALL, 0, 0, ...c.wall); k.fillRect(0, -WALL, W, WALL); k.fillStyle = grad(k, 0, -13, 0, 0, ...c.dado); k.fillRect(0, -13, W, 13); box(k, 0, -14.4, W, 1.6, 0, c.trim); box(k, 0, -1.5, W, 1.5, 0, c.trim); box(k, 0, -WALL, W, 3, 0, c.trim);
    k.strokeStyle = c.trim; k.globalAlpha = 0.35; k.lineWidth = 0.8; for (let x = 4; x < W; x += 16) k.strokeRect(x, -11, 12, 7.5); k.globalAlpha = 1;
    for (const x of [22, 128, 232, 338]) { if (abs(x - F.stairs.x) < 34) continue; k.fillStyle = grad(k, x - 7, 0, x + 7, 0, ...c.pier); k.fillRect(x - 6, -47, 12, 47); box(k, x - 8, -47, 16, 3.4, 0, c.trim); box(k, x - 8, -5, 16, 5, 0, c.trim); L(k, `M${x} -20 V-28`, c.trim, 1.6); P(k, `M${x - 4} -28 L${x - 6} -36 H${x + 6} L${x + 4} -28Z`, night ? '#141944' : '#8d6a45'); } // the wall lamps are dead
    WINDOWS.forEach((x, i) => {
      pane(k, x, 37, -48.5, -3); k.fillStyle = c.frame; k.fill(); k.save(); pane(k, x, 32, -46, -5); k.clip(); k.fillStyle = grad(k, 0, -46, 0, -5, '#5a6cc4', '#93a6ea', '#c8d3fb'); k.fillRect(x - 17, -47, 34, 43);
      if (i === (F.stairs.x > 180 ? 0 : 2)) { oval(k, x + 4, -34, 12, 12, '#ffffff33'); oval(k, x + 4, -34, 8, 8, MOON); oval(k, x + 1.6, -36, 1.7, 1.4, '#cfd8f6'); oval(k, x + 6.4, -32, 2.1, 1.7, '#d6def8'); } else for (const [p, q] of [[-9, -36], [3, -41], [9, -31], [-3, -28]]) oval(k, x + p, q, 0.9, 0.9, MOON);
      for (const [p, h, w] of [[-17, 13, 8], [-9, 19, 6], [-3, 10, 9], [6, 16, 6], [12, 11, 8]]) box(k, x + p, -5 - (h + (i * 5 + p * 3) % 5), w, 30, 0, '#38458f'); k.restore();
      box(k, x - 0.9, -47, 1.8, 43, 0, c.frame); for (const y of [-31, -18]) box(k, x - 17, y, 34, 1.4, 0, c.frame); box(k, x - 20, -5, 40, 3.2, 1, c.frame);
      // heavy curtains, tied back
      for (const s of [-1, 1]) P(k, `M${x + s * 22} -49 L${x + s * 9} -49 C${x + s * 11} -36 ${x + s * 17} -28 ${x + s * 18.5} -22 L${x + s * 17} -3 H${x + s * 24}Z`, night ? '#131840' : '#8a2138', [[`M${x + s * 15} -49 C${x + s * 17} -36 ${x + s * 20} -28 ${x + s * 21} -4`, night ? '#28316e' : '#b5304a', 1.5], [`M${x + s * 17} -22 H${x + s * 24}`, c.trim, 1.6]]);
    });
  }
  const homes = new WeakMap(); // where each floor's Moonstone stood at first, so the stand stays when it has gone
  function home(F) { let p = homes.get(F); if (!p) { const l = F.loot.find(l => l.kind === 'moonstone' && !l.from); p = F.moon && F.moon.stand || (l ? { x: l.x, y: l.y } : { x: 180, y: 280 }); homes.set(F, p = { x: p.x, y: p.y }); } return p; }
  function stand(g) { oval(g, 0, 5, 19, 8, '#1a081066'); box(g, -14, -2, 28, 7, 3, grad(g, -14, 0, 14, 0, '#8d5f2a', '#f3d694', '#7a4a1c')); P(g, 'M-9 -2 C-5 -5 -5 -10 -10 -15 H10 C5 -10 5 -5 9 -2Z', grad(g, -10, 0, 10, 0, '#8d7a5c', '#fff6de', '#a08a66')); oval(g, 0, -15, 13, 4.6, '#7a4a1c'); oval(g, 0, -16.4, 13, 4.6, '#e3b768'); oval(g, 0, -16.8, 10.4, 3.4, '#8a2138'); }
  function under(k, F) { floor(k, F, WARM); wall(k, F, WARM); const p = home(F); k.save(); k.translate(p.x, p.y); stand(k); k.restore(); }

  // ---- the furniture. 0,0 is the top left of the footprint, w by h on the floor, standing up from it.
  const WOOD = ['#a8623a', '#6e3820', '#3e1c10'];
  const PIECES = {
    pillar(g, w, h) {
      const x = w / 2; box(g, 0, h - 12, w, 12, 2, grad(g, 0, 0, w, 0, '#b39a78', '#fff4da', '#8f7755')); box(g, 0, h - 14, w, 5, 2, '#f7e8c8'); box(g, 3, h - 18, w - 6, 5, 2, grad(g, 0, 0, w, 0, '#8d5f2a', '#f3d694', '#7a4a1c'));
      box(g, 4, -50, w - 8, h + 33, 0, grad(g, 4, 0, w - 4, 0, '#a88f70', '#fffaf0', '#e0cda8', '#8a7252')); for (const p of [8, 13, 18]) L(g, `M${p} -48 V${h - 19}`, '#9a835f77', 1.3);
      P(g, `M3 -50 C0 -54 -2 -58 -2 -61 H${w + 2} C${w + 2} -58 ${w} -54 ${w - 3} -50Z`, grad(g, 0, 0, w, 0, '#8d5f2a', '#fbe7b2', '#7a4a1c')); box(g, -3, -65, w + 6, 5, 1, grad(g, 0, 0, w, 0, '#b39a78', '#fff4da', '#8f7755')); fan(g, x, -51, 8, '#7a4a1c', 1, 5);
    },
    clock(g, w, h) {
      const x = w / 2; box(g, 0, h - 14, w, 14, 1.5, grad(g, 0, 0, w, 0, ...WOOD)); L(g, `M3 ${h - 11} H${w - 3}`, '#e3b768', 1.2); box(g, 4, -30, w - 8, h + 17, 1, grad(g, 4, 0, w - 4, 0, ...WOOD));
      box(g, 7.5, -25, w - 15, h + 7, 2, '#2a1210'); L(g, `M${x} -24 L${x + 1.6} -8`, '#e3b768', 1.2); oval(g, x + 1.8, -5, 3.2, 3.2, '#f0c766');
      P(g, `M1 -28 V-50 C2 -60 ${x - 5} -57 ${x} -66 C${x + 5} -57 ${w - 2} -60 ${w - 1} -50 V-28Z`, grad(g, 0, 0, w, 0, ...WOOD), [[`M4 -31 V-49 C6 -56 ${x - 4} -54 ${x} -61 C${x + 4} -54 ${w - 6} -56 ${w - 4} -49 V-31`, '#c98a56', 1]]); oval(g, x, -66, 2.4, 2.6, '#f0c766'); for (const p of [2, w - 2]) oval(g, p, -55.5, 2, 2.4, '#f0c766');
      oval(g, x, -42, 9.4, 9.4, '#e3b768'); oval(g, x, -42, 7.8, 7.8, '#fff8e6'); for (let i = 0; i < 12; i++) oval(g, x + sin(i * PI / 6) * 6.2, -42 + cos(i * PI / 6) * 6.2, 0.6, 0.6, INK); L(g, `M${x} -42 V-47.4 M${x} -42 L${x - 3} -44.6`, INK, 1.3);
    },
    palm(g, w, h) {
      const x = w / 2, y = h; P(g, `M${x - 13} ${y - 20} H${x + 13} C${x + 14} ${y - 8} ${x + 10} ${y - 2} ${x + 8} ${y} H${x - 8} C${x - 10} ${y - 2} ${x - 14} ${y - 8} ${x - 13} ${y - 20}Z`, grad(g, x - 13, 0, x + 13, 0, '#e8a55a', '#d9a856', '#7a4a1c'), [[`M${x - 14} ${y - 10} H${x + 14}`, '#7a4a1c', 1.4]]); oval(g, x, y - 20, 14.4, 4.2, '#f3d694'); oval(g, x, y - 20, 11.6, 2.9, '#2a1712');
      L(g, `M${x - 1} ${y - 20} C${x - 4} ${y - 34} ${x + 3} -14 ${x} -30`, '#7a4a28', 4.4); L(g, `M${x + 3} ${y - 20} C${x + 6} ${y - 30} ${x + 5} 0 ${x + 8} -13`, '#7a4a28', 3.2);
      const leaf = (X, Y, a, l, drop) => { const ex = X + cos(a) * l, ey = Y + sin(a) * l + drop, mx = X + cos(a) * l * 0.55, my = Y + sin(a) * l * 0.8 - 7; for (let i = 1; i <= 10; i++) { const u = i / 10, q = 1 - u, px = q * q * X + 2 * q * u * mx + u * u * ex, py = q * q * Y + 2 * q * u * my + u * u * ey, n = Math.atan2(2 * q * (my - Y) + 2 * u * (ey - my), 2 * q * (mx - X) + 2 * u * (ex - mx)), s = 9.5 * sin(u * 2.5 + 0.45); for (const k of [-1, 1]) L(g, `M${px.toFixed(1)} ${py.toFixed(1)} L${(px + cos(n + k * 0.85) * s).toFixed(1)} ${(py + sin(n + k * 0.85) * s).toFixed(1)}`, k > 0 ? '#2a6a45' : '#469a58', 2.3); } L(g, `M${X} ${Y} Q${mx} ${my} ${ex} ${ey}`, '#8fc26a', 1.1); };
      for (const [a, l, d] of [[-0.05, 24, 8], [-PI + 0.05, 17, 7], [-0.8, 21, 3]]) leaf(x + 8, -13, a, l, d); for (const [a, l, d] of [[-PI + 0.1, 28, 11], [-0.1, 27, 8], [-2.6, 29, 1], [-0.55, 28, 0], [-2.05, 28, 0], [-1.1, 28, 0], [-1.57, 30, 0]]) leaf(x, -30, a, l, d);
    },
    armour(g, w, h) {
      const x = w / 2, M = ['#eef3f6', '#a9b6c2', '#56626f'], m = (a, b) => grad(g, a, 0, b, 0, ...M); box(g, 0, h - 11, w, 11, 1.5, grad(g, 0, h - 11, 0, h, '#8a4a28', '#3f1f12')); L(g, `M2 ${h - 8} H${w - 2}`, '#e3b768', 1.3);
      L(g, `M${w - 1} ${h - 11} V-58`, '#8a5a34', 2.8); P(g, `M${w - 1} -72 L${w + 2.4} -58 H${w - 4.4}Z`, M[0]); P(g, `M${w} -58 C${w + 9} -60 ${w + 11} -48 ${w + 6} -43 C${w + 5} -49 ${w + 3} -50 ${w} -49Z M${w - 2} -57 L${w - 8} -53 L${w - 2} -50Z`, m(w - 6, w + 9));
      for (const k of [-1, 1]) { box(g, x + k * 4.6 - 3.6, -14, 7.2, h + 1, 3, m(x + k * 4.6 - 4, x + k * 4.6 + 4)); oval(g, x + k * 4.6, -3, 4.2, 3.4, M[1]); oval(g, x + k * 5.4, h - 12, 5.2, 3, M[2]); }
      P(g, `M${x - 10} -37 C${x - 6} -41 ${x + 6} -41 ${x + 10} -37 L${x + 7} -17 L${x + 9} -9 H${x - 9} L${x - 7} -17Z`, m(x - 10, x + 10), [[`M${x} -39 V-10 M${x - 8} -17 H${x + 8} M${x - 9} -13 H${x + 9}`, '#56626f', 1.1]]); for (const k of [-1, 1]) { oval(g, x + k * 11, -35, 5.4, 5, M[k < 0 ? 0 : 1]); L(g, `M${x + k * 12} -32 L${x + k * 12.5} -20`, k < 0 ? '#c9d3dc' : '#7f8c99', 5); oval(g, x + k * 12.6, -18, 3.4, 3.6, M[1]); }
      P(g, `M${x - 7} -42 C${x - 9} -58 ${x + 9} -58 ${x + 7} -42 L${x} -38Z`, m(x - 7, x + 7), [[`M${x - 6} -49.6 H${x + 6}`, '#1c1019', 2], [`M${x} -48 V-39 M${x - 3} -45 v2 M${x + 3} -45 v2`, '#56626f', 1]]); P(g, `M${x - 1} -54 C${x - 3} -66 ${x - 14} -66 ${x - 15} -55 C${x - 10} -59 ${x - 6} -57 ${x - 1} -54Z`, '#c22f47');
    },
    screen(g, w, h) {
      const n = 4, q = w / n; for (let i = 0; i < n; i++) { const x = i * q, up = i % 2, y0 = up ? h - 8 : h, y1 = up ? h : h - 8, t0 = y0 - 56, t1 = y1 - 56; P(g, `M${x} ${y0} L${x + q} ${y1} V${t1} C${x + q * 0.8} ${t1 - 9} ${x + q * 0.2} ${t0 - 9} ${x} ${t0}Z`, up ? '#a3233a' : '#c23a52', [[`M${x + 2.6} ${y0 - 14} L${x + q - 2.6} ${y1 - 14} V${t1 + 2} L${x + 2.6} ${t0 + 2}Z`, up ? '#17606c' : '#1f7a80'], [`M${x} ${y0 - 13} L${x + q} ${y1 - 13} M${x + 1} ${y0} V${t0} M${x + q - 1} ${y1} V${t1}`, '#e3b768', 1.8]]); const c = x + q / 2, m = (y0 + y1) / 2; for (const [r, u] of [[7, 20], [5.4, 32], [4, 43]]) fan(g, c, m - u, r, i % 2 ? '#e3b768' : '#fbe7b2', 1.1, 5); }
      for (let i = 0; i <= n; i++) L(g, `M${i * q} ${i % 2 ? h - 8 : h} v-2`, '#7a4a1c', 3);
    },
    sofa(g, w, h) {
      P(g, `M3 12 V-10 C6 -22 ${w * 0.26} -17 ${w * 0.34} -22 C${w * 0.42} -28 ${w * 0.58} -28 ${w * 0.66} -22 C${w * 0.74} -17 ${w - 6} -22 ${w - 3} -10 V12Z`, grad(g, 0, -26, 0, 12, '#d4495f', '#9b2239', '#5d1022')); L(g, `M5 -9 C8 -19.5 ${w * 0.27} -14.6 ${w * 0.35} -19.6 C${w * 0.43} -25.4 ${w * 0.57} -25.4 ${w * 0.65} -19.6 C${w * 0.73} -14.6 ${w - 8} -19.5 ${w - 5} -9`, '#f0c766', 1.8);
      for (let i = 0; i < 4; i++) { const x = w * (0.2 + i * 0.2); oval(g, x, -8 - (i % 3 ? 4 : 0), 1.5, 1.5, '#f0c766'); } for (const p of [0.13, 0.505]) { box(g, w * p, 3, w * 0.365, h - 16, 5, grad(g, 0, 3, 0, h - 12, '#dd5a70', '#a3233a')); L(g, `M${w * p + 4} 6.4 H${w * (p + 0.365) - 4}`, '#f29aa4', 1.2); }
      box(g, 4, h - 14, w - 8, 11, 3, grad(g, 0, h - 14, 0, h, '#8d1c33', '#4d0c1a')); L(g, `M5 ${h - 5} H${w - 5}`, '#e3b768', 1.6); for (const x of [6, w - 9]) box(g, x, h - 4, 4, 5, 1, '#c8964a'); for (const x of [0, w - 11]) { box(g, x, -5, 11, h, 5.4, grad(g, x, 0, x + 11, 0, '#c23a52', '#7c1a2c')); oval(g, x + 5.5, h - 10, 4.6, 4.6, '#e3b768'); oval(g, x + 5.5, h - 10, 2.6, 2.6, '#8d1c33'); }
      g.save(); g.translate(w * 0.3, 11); g.rotate(0.4); box(g, -7, -7, 14, 14, 3, '#f0b548'); L(g, 'M-4 -4 L4 4 M4 -4 L-4 4', '#8d5f2a', 1); g.restore();
    },
    piano(g, w, h) { // a grand with its lid up, keys to the front
      const K = ['#6a4a6e', '#33203c', '#160c1a']; for (const [x, y] of [[5, h - 5], [w - 8, h - 5], [w * 0.36, h - 8]]) box(g, x, y, 4, 7, 1, '#c8964a');
      P(g, `M2 -4 C0 -30 ${w * 0.28} -46 ${w * 0.52} -40 C${w * 0.72} -34 ${w * 0.66} -20 ${w * 0.84} -14 C${w * 0.96} -10 ${w} -4 ${w} 2 L${w * 0.7} 6Z`, grad(g, 0, -42, w, 0, ...K), [[`M5 -6 C4 -28 ${w * 0.3} -42 ${w * 0.5} -36.6 C${w * 0.66} -32 ${w * 0.62} -18 ${w * 0.82} -11`, '#e3b768', 1.4]]); L(g, `M${w * 0.72} 6 L${w * 0.62} -18`, '#e3b768', 1.8);
      P(g, `M0 ${h - 6} V-2 C2 -14 ${w * 0.4} -14 ${w * 0.56} -4 C${w * 0.7} 6 ${w * 0.84} 4 ${w} 8 V${h - 6}Z`, grad(g, 0, -8, 0, h, ...K)); P(g, `M5 14 V1 C8 -9 ${w * 0.38} -9 ${w * 0.52} 0 C${w * 0.64} 8 ${w * 0.8} 8 ${w - 5} 12 V16Z`, grad(g, 0, -8, 0, 16, '#e3b768', '#8d5a26'), [[`M9 13 L${w * 0.34} -6 M16 14 L${w * 0.46} -3 M26 15 L${w * 0.56} 3 M38 15 L${w * 0.7} 8`, '#fbe7b2', 0.8]]);
      box(g, 0, h - 27, w, 8, 1.5, grad(g, 0, h - 27, 0, h - 19, '#4a3050', '#2a1830')); box(g, 3, h - 20, w - 6, 11, 1, '#fffaf0'); for (let i = 1; i < 13; i++) { box(g, 3 + i * (w - 6) / 13 - 0.4, h - 20, 0.8, 11, 0, '#a8977a'); if (i % 7 !== 3 && i % 7 !== 0) box(g, 3 + i * (w - 6) / 13 - 1.5, h - 20, 3, 6.6, 0.6, INK); } box(g, 0, h - 10, w, 7, 2, '#22122a'); L(g, `M3 ${h - 7} H${w - 3}`, '#e3b768', 1.2); box(g, w / 2 - 9, h - 38, 18, 12, 1, '#fff8e6'); L(g, `M${w / 2 - 6} ${h - 35} h12 m-12 3.4 h12`, '#8d5f2a', 0.8);
    },
    table(g, w, h) {
      P(g, `M1 6 V${h - 4} C${w * 0.12} ${h + 3} ${w * 0.18} ${h - 5} ${w * 0.3} ${h - 1} C${w * 0.4} ${h + 3} ${w * 0.6} ${h + 3} ${w * 0.7} ${h - 1} C${w * 0.82} ${h - 5} ${w * 0.88} ${h + 3} ${w - 1} ${h - 4} V6Z`, grad(g, 0, h - 20, 0, h, '#e9dcc0', '#b39f7c'), [[`M${w * 0.14} ${h - 13} V${h + 2} M${w * 0.32} ${h - 11} V${h} M${w * 0.68} ${h - 11} V${h} M${w * 0.86} ${h - 13} V${h + 2}`, '#927d5a', 1.4]]); box(g, 0, -10, w, h - 3, 9, '#fffaf0'); g.strokeStyle = '#c8964a'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(3.4, -6.6, w - 6.8, h - 9.8, 6.4); g.stroke();
      for (const x of [w * 0.2, w * 0.8]) { oval(g, x, h * 0.38 - 2, 7, 5.2, '#c9b68e'); oval(g, x, h * 0.38 - 2.8, 6.4, 4.6, '#fff'); oval(g, x, h * 0.38 - 2.8, 3.8, 2.6, '#e6dcc4'); }
      const x = w / 2, y = 9; oval(g, x, y, 9, 3.4, '#8d5f2a'); oval(g, x, y - 1.4, 8, 3, '#f0c766'); L(g, `M${x} ${y - 2} V-22`, '#d9a856', 3); L(g, `M${x - 13} -20 C${x - 12} -10 ${x + 12} -10 ${x + 13} -20`, '#d9a856', 2.4); oval(g, x, -13, 3.2, 3, '#fbe7b2'); for (const [q, u] of [[-13, -20], [0, -23], [13, -20]]) { box(g, x + q - 3.4, u - 1, 6.8, 2.4, 1, '#f0c766'); box(g, x + q - 1.8, u - 11, 3.6, 10.6, 1.2, '#fff4dc'); L(g, `M${x + q} ${u - 11} v-2.4`, INK, 1); }
    }
  };
  // What the moon picks out on the dark shapes, so each is itself and not only an outline.
  const GLINT = {
    clock(g, w) { const x = w / 2; oval(g, x, -42, 7.8, 7.8, '#c3cefa'); L(g, `M${x} -42 V-47.4 M${x} -42 L${x - 3} -44.6`, DEEP, 1.4); oval(g, x + 1.8, -5, 2.6, 2.6, '#8ea2ea'); },
    piano(g, w, h) { box(g, 3, h - 20, w - 6, 10, 1, '#aebcf4'); for (let i = 1; i < 13; i++) if (i % 7 !== 3 && i % 7 !== 0) box(g, 3 + i * (w - 6) / 13 - 1.5, h - 20, 3, 6.4, 0.6, DEEP); L(g, `M5 -6 C4 -28 ${w * 0.3} -42 ${w * 0.5} -36.6`, '#8ea2ea', 1.2); },
    armour(g, w) { const x = w / 2; L(g, `M${x - 4} -53 C${x - 6} -49 ${x - 6} -46 ${x - 5} -43`, '#c3cefa', 1.6); L(g, `M${x - 6} -36 C${x - 5} -28 ${x - 5} -22 ${x - 4} -18`, '#8ea2ea', 1.8); L(g, `M${w - 1} -70 V-60`, '#c3cefa', 1.6); L(g, `M${x - 5.6} -49.6 H${x + 5.6}`, DEEP, 2); },
    table(g, w, h) { g.globalAlpha = 0.34; box(g, 1, -9, w - 2, h - 5, 8, '#8ea2ea'); g.globalAlpha = 1; const x = w / 2; for (const [q, u] of [[-13, -20], [0, -23], [13, -20]]) box(g, x + q - 1.6, u - 11, 2, 10, 1, '#aebcf4'); },
    sofa(g, w) { L(g, `M5 -9 C8 -19.5 ${w * 0.27} -14.6 ${w * 0.35} -19.6 C${w * 0.43} -25.4 ${w * 0.57} -25.4 ${w * 0.65} -19.6 C${w * 0.73} -14.6 ${w - 8} -19.5 ${w - 5} -9`, '#8ea2ea', 1.2); for (const p of [0.13, 0.505]) L(g, `M${w * p + 4} 6.4 H${w * (p + 0.365) - 4}`, '#6f80cc', 1.2); },
    pillar(g, w, h) { L(g, `M8 -48 V${h - 20}`, '#7f93de', 2.2); L(g, `M13 -48 V${h - 20}`, '#46549f', 1.4); },
    screen(g, w, h) { const q = w / 4; for (let i = 0; i < 4; i++) for (const [r, u] of [[7, 24], [5.4, 36], [4, 47]]) { g.globalAlpha = i % 2 ? 0.4 : 0.8; fan(g, i * q + q / 2, h - u, r, '#8ea2ea', 1, 5); } g.globalAlpha = 1; }
  };
  const X0 = -20, Y0 = -78, kept = new Map(), PADH = 10; let scraps = [null, null, null, null];
  // Two pictures of each piece, one for the light and one for the dark.
  function pieces(b, z) {
    const id = [b.piece, b.w, b.h, z].join('/'); let c = kept.get(id); if (c) return c; if (kept.size > 40) kept.clear();
    const f = PIECES[b.piece] || PIECES.pillar, w = (b.w - X0 * 2) * z, h = (b.h - Y0 + PADH) * z, at = q => { const k = q.getContext('2d'); k.setTransform(z, 0, 0, z, -X0 * z, -Y0 * z); return k; }, [raw, warm, dark, rim] = scraps = scraps.map(c => size(c, w, h)); scraps.forEach(wipe);
    f(at(raw), b.w, b.h); D.ink(warm, raw, 1, null, z);
    let k = dark.getContext('2d'); k.drawImage(raw, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 0.92; k.fillStyle = grad(k, 0, 0, 0, h, '#131844', '#0e1236', DEEP); k.fillRect(0, 0, w, h); k.globalAlpha = 1; if (GLINT[b.piece]) { const q = at(dark); q.globalCompositeOperation = 'source-atop'; GLINT[b.piece](q, b.w, b.h); q.setTransform(1, 0, 0, 1, 0, 0); }
    k = rim.getContext('2d'); k.drawImage(raw, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = grad(k, 0, 0, 0, h, '#c3cefa', RIM, '#5566b4'); k.fillRect(0, 0, w, h); k.globalCompositeOperation = 'destination-out'; k.drawImage(raw, 1.2 * z, 1.1 * z);
    k = dark.getContext('2d'); k.globalCompositeOperation = 'source-atop'; k.drawImage(rim, 0, 0); k.globalCompositeOperation = 'destination-over'; const e = z; for (const [x, y] of [[-e, 0], [e, 0], [0, -e], [0, e]]) k.drawImage(tinted(raw, DEEP), x, y);
    const shade = q => { const k = at(q); k.globalCompositeOperation = 'destination-over'; for (const [o, a] of [[7, 0.18], [4, 0.24], [1, 0.4]]) { k.globalAlpha = a; k.fillStyle = '#060818'; k.beginPath(); k.roundRect(-o + 1, b.h * 0.45 - o * 0.4, b.w + o * 2, b.h * 0.55 + o, 7 + o); k.fill(); } }; shade(warm); shade(dark);
    const [l, d] = trim(warm, dark); kept.set(id, c = { warm: l, dark: d }); return c;
  }
  // Keeps only the part of a picture with paint on it, and where that part belongs. Found on a tiny copy.
  let tiny = null; function trim(...cs) {
    const n = 8, W = cs[0].width, H = cs[0].height, w = Math.ceil(W / n), h = Math.ceil(H / n); tiny = tiny || sheet(1, 1).getContext('2d', { willReadFrequently: true }); tiny.canvas.width = w; tiny.canvas.height = h; for (const c of cs) tiny.drawImage(c, 0, 0, W / n, H / n); const d = tiny.getImageData(0, 0, w, h).data; let a = w, b = h, p = 0, q = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { a = min(a, x); p = max(p, x + 1); b = min(b, y); q = max(q, y + 1); }
    a = max(0, a - 1) * n; b = max(0, b - 1) * n; p = max(a + 1, min(W, (p + 1) * n)); q = max(b + 1, min(H, (q + 1) * n)); return cs.map(c => { const o = sheet(p - a, q - b); o.getContext('2d').drawImage(c, -a, -b); o.dx = a; o.dy = b; return o; });
  }
  let tint0 = null; function tinted(c, col) { tint0 = size(tint0, c.width, c.height); const k = wipe(tint0); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, c.width, c.height); return tint0; }
  const zoom = s => Math.round(max(0.9, min(1.7, s || 1.7)) * 100) / 100;
  function block(g, b) { const z = zoom(g.getTransform().a), c = pieces(b, z).warm; g.drawImage(c, b.x + X0 + c.dx / z, b.y + Y0 + c.dy / z, c.width / z, c.height / z); }

  // ---- the Moonstone: 0,0 is where it lies
  function gem(g, t = 0) {
    P(g, 'M0 9 C-9 9 -13 2 -12 -5 C-11 -14 -5 -19 0 -19 C5 -19 11 -14 12 -5 C13 2 9 9 0 9Z', grad(g, -8, -16, 9, 8, '#ffffff', '#d3defd', '#93a9ee', '#6f83d6'), [['M-13 -2 C-6 8 8 8 14 -6 L14 12 L-14 12Z', '#7d92e055'], ['M-7 -8 C-7 -13 -4 -15.4 -1 -15.6', '#ffffff', 3], ['M4 4 C8 1 9 -4 8.6 -8', '#f3f5ff', 1.6]]);
    P(g, 'M-2 -11 L6 -7 L3 1 L-5 -2Z', '#ffffff66'); L(g, 'M-11 5 C-7 11 7 11 11 5', '#e3b768', 2.6); for (const k of [-1, 1]) L(g, `M${k * 11} 5 l${k * -1.4} -5`, '#e3b768', 2);
  }
  const glows = new Map(); let grid = null; // soft round lights, each painted once, and once more at each size the night uses, so that it can be copied dot for dot
  function glow(g, x, y, r, rgb, a, how = 'lighter') { let c = glows.get(rgb); if (!c) { c = sheet(128, 128); const k = c.getContext('2d'), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) { const u = i / 8; q.addColorStop(u, `rgba(${rgb},${((1 - u) ** 2 * (1 + u * 0.6)).toFixed(3)})`); } k.fillStyle = q; k.fillRect(0, 0, 128, 128); glows.set(rgb, c); } const m = g.globalAlpha, o = g.globalCompositeOperation; g.globalAlpha = m * a; g.globalCompositeOperation = how; if (grid === g) { const n = Math.round(r * 2 * Z), id = rgb + '/' + n; let q = glows.get(id); if (!q) { q = sheet(n, n); q.getContext('2d').drawImage(c, 0, 0, n, n); glows.set(id, q); } stamp(g, q, x - r, y - r); } else g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = m; g.globalCompositeOperation = o; }
  // Puts a picture made at the night's own size on whole dots: many times cheaper than between them, and as crisp as it was painted.
  let Z = 1, OY = 0; const stamp = (k, c, x, y) => { k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(c, Math.round(x * Z) + (c.dx || 0), Math.round(y * Z) + OY + (c.dy || 0)); k.setTransform(Z, 0, 0, Z, 0, OY); };
  const LOOT = { moonstone: gem }, onStand = l => l.kind === 'moonstone' && here && (p => p && abs(p.x - l.x) < 2 && abs(p.y - l.y) < 2)(homes.get(here)); let here = null;
  { const was = D.loot2, raw = root.Scenery.raw; root.Scenery.raw = (g, l, t) => l.kind === 'moonstone' ? (g.save(), g.translate(l.x || 0, l.y || 0), gem(g, t), g.restore()) : raw(g, l, t);
    D.loot2 = (g, l, t, draw) => l.kind === 'moonstone' ? was(g, onStand(l) ? { ...l, y: l.y - 20 } : l, t, (k, q) => { k.save(); k.translate(q.x, q.y); gem(k); k.restore(); }) : was(g, l, t, draw);
    if (root.Lift && root.Lift.TALL) root.Lift.TALL.moonstone = 48; }

  // ---- the still part of the night
  const LEAN = y => y * SLANT;
  function shafts(k, F) { // moonlight through the tall windows, laid across the floor with the bars of the window in it
    for (const [y0, y1, a0, a1] of [[6, 262, 0.92, 0.5], [292, 548, 0.72, 0.3]]) for (const wx of [-100, -30, 75, 180, 285]) {
      if (y0 < 100 && wx < 0) continue; const w = 40, x = wx, n = 5, gap = 4, hgt = (y1 - y0 - w * 0.9) / n, q = k.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(127,147,222,${a0})`); q.addColorStop(1, `rgba(127,147,222,${a1})`); k.fillStyle = q;
      k.save(); k.transform(1, 0, SLANT, 1, 0, 0); for (let i = 0; i < n; i++) for (const s of [0, 1]) k.fillRect(x - w / 2 + s * (w / 2 + 1.5), y0 + i * hgt, w / 2 - 1.5, hgt - gap); for (const s of [0, 1]) { const Y = y0 + n * hgt; k.beginPath(); k.moveTo(x + (s ? 1.5 : -1.5), Y); k.lineTo(x + (s ? w / 2 : -w / 2), Y); k.quadraticCurveTo(x + (s ? w / 2 : -w / 2), Y + w * 0.7, x + (s ? 1.5 : -1.5), Y + w * 0.85); k.fill(); } k.restore();
    }
  }
  // room: floor and wall under the moon. moon: its light alone. night: the two together with the stairs, at the size of the screen. All of it is painted in jobs, ahead if there is time.
  // How bright the moon is changes slowly, so a new brightness goes over the night a band at a time.
  const BANDS = 8, ROOMS = 6; let A = null; const names = new WeakMap(), nameOf = F => { let n = names.get(F); if (!n) { const p = home(F); names.set(F, n = [F.stairs.x, F.start.x, p.x, p.y, ...F.blocks.map(b => [b.x, b.y, b.w, b.h, b.high])].join()); } return n; };
  function scene(F, s) {
    const name = nameOf(F); if (A && A.name === name && A.s === s) { A.F = F; return A; }
    if (A && A.s !== s) { kept.clear(); nights.clear(); glows.clear(); stood = null; } const z = zoom(s), w = Math.round(W * s), oy = Math.round(WALL * s), h = oy + Math.round(H * s), a = A = { F, name, s, z, oy, w, h, room: size(A && A.room, W * z, (H + WALL) * z), moon: size(A && A.moon, W * z, (H + WALL) * z), night: A && A.night || document.createElement('canvas'), has: [], turn: 0, todo: [] }; if (a.night.width !== w || a.night.height !== h) { a.night.width = w; a.night.height = h; }
    const at = c => { const k = c.getContext('2d', c === a.night ? { alpha: false } : undefined); k.setTransform(z, 0, 0, z, 0, WALL * z); return k; }, rows = Math.ceil(a.room.height / ROOMS);
    for (let i = 0; i < ROOMS; i++) a.todo.push(() => { const F = a.F, y = i * rows, q = a.room.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.beginPath(); q.rect(0, y, a.room.width, rows); q.clip(); at(a.room); floor(q, F, COOL, true, y / z - WALL, (y + rows) / z - WALL); if (y < WALL * z) wall(q, F, COOL, true); const v = q.createRadialGradient(180, 260, 120, 180, 280, 390); v.addColorStop(0, '#0a0c2600'); v.addColorStop(1, '#0a0c26b8'); q.fillStyle = v; q.fillRect(0, 0, W, H); q.fillStyle = grad(q, 0, 0, 0, 16, '#0a0c26aa', '#0a0c2600'); q.fillRect(0, 0, W, 16); q.restore(); });
    a.todo.push(() => { const F = a.F; wipe(a.moon); const m = at(a.moon); m.save(); m.beginPath(); m.rect(0, 0, W, H); m.clip(); shafts(m, F);
      m.globalCompositeOperation = 'destination-out'; for (const b of F.blocks) { const l = b.high ? 74 : 34, c = [b.x, b.y + b.h * 0.3], d = LEAN(l); m.fillStyle = grad(m, 0, b.y, 0, b.y + b.h + l, '#000', '#000c', '#0000'); m.beginPath(); m.moveTo(b.x + 2, c[1]); m.lineTo(b.x + b.w, c[1]); m.lineTo(b.x + b.w + d, b.y + b.h + l); m.lineTo(b.x + d, b.y + b.h + l); m.lineTo(b.x, b.y + b.h); m.closePath(); m.fill(); } m.restore(); });
    for (let i = 0; i < BANDS; i++) a.todo.push(() => band(a, i, a.want ?? 0.55, a.F.open)); return a;
  }
  function band(a, i, o, open) {
    const F = a.F, s = a.s, k = a.night.getContext('2d', { alpha: false }), y0 = Math.floor(a.h * i / BANDS), y1 = Math.floor(a.h * (i + 1) / BANDS), top = (y0 - a.oy) / s, low = (y1 - a.oy) / s; k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.beginPath(); k.rect(0, y0, a.w, y1 - y0); k.clip(); k.setTransform(s, 0, 0, s, 0, a.oy);
    k.drawImage(a.room, 0, -WALL, W, H + WALL); k.globalCompositeOperation = 'lighter'; k.globalAlpha = 0.2 + o * 0.62; k.drawImage(a.moon, 0, -WALL, W, H + WALL); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
    if (top < 18) for (const x of WINDOWS) glow(k, x, -26, 44, '143,162,234', 0.25 + o * 0.35); const p = home(F); if (top < p.y + 92 && low > p.y - 92) glow(k, p.x, p.y, 92, '150,170,245', 0.2 + o * 0.25);
    if (top < 120) {
      // the stairs: a gate of pale bars when shut; open, the way out is the one doorway full of light
      const x = F.stairs.x; k.save(); D.stairs(k, open === F.open ? F : { ...F, open }, 0); if (open) { k.globalCompositeOperation = 'multiply'; k.fillStyle = '#e8c08a'; k.fillRect(x - 19, -53, 38, 86); k.globalCompositeOperation = 'source-over'; } if (!open) { k.globalCompositeOperation = 'source-over'; k.fillStyle = '#1a2158b8'; k.beginPath(); k.moveTo(x - 25, 34); k.lineTo(x - 25, -34); k.arc(x, -34, 25, PI, 0); k.lineTo(x + 25, 34); k.fill(); for (let i = 0; i < 6; i++) L(k, `M${x - 15 + i * 6} ${-46 + abs(i - 2.5) * 2.6} V31`, '#9fb0ee', 1.8); for (const y of [-28, 14]) L(k, `M${x - 18} ${y} H${x + 18}`, '#9fb0ee', 2.2); oval(k, x, -6, 9, 9, DEEP); oval(k, x, -6, 7.2, 7.2, '#dfe6ff'); oval(k, x, -8, 2, 2, DEEP); box(k, x - 1.1, -8, 2.2, 6.4, 1, DEEP); }
      const arch = new Path2D(`M${x - 22} 34 L${x - 22} -34 A22 22 0 0 1 ${x + 22} -34 L${x + 22} 34`); k.lineWidth = 5; k.strokeStyle = open ? '#fff6dc' : '#6f80cc'; k.stroke(arch); k.restore();
      if (open) { const q = k.createLinearGradient(0, 30, 0, 118); q.addColorStop(0, '#fff2cfb0'); q.addColorStop(1, '#fff2cf00'); k.fillStyle = q; k.beginPath(); k.moveTo(x - 20, 34); k.lineTo(x + 20, 34); k.lineTo(x + 40, 118); k.lineTo(x - 40, 118); k.fill(); glow(k, x, 6, 70, '255,226,170', 0.16); }
    }
    if (low > H - 15) { box(k, F.start.x - 21, H - 13, 42, 11, 2, DEEP); k.strokeStyle = '#6f80cc'; k.lineWidth = 1.2; k.strokeRect(F.start.x - 19, H - 11, 38, 7); /* the doormat */ }
    k.restore(); a.has[i] = o + (open ? 9 : 0);
  }
  function stillNight(F, s, out) {
    const a = scene(F, s), o = Math.round(out * 20) / 20, open = !!F.open, want = o + (open ? 9 : 0), old = i => a.has[i] !== want; a.want = o; if (a.todo.length) { for (const f of a.todo) f(); a.todo = []; }
    if (a.open !== open) { for (let i = 0; i < BANDS && (a.h * i / BANDS - a.oy) / s < 120; i++) if (old(i)) band(a, i, o, open); a.open = open; }
    for (let n = 0; n < BANDS; n++) { const i = a.turn = (a.turn + 1) % BANDS; if (old(i)) { band(a, i, o, open); break; } } return a;
  }

  // ---- people
  const PW = 124, PH = 128, FX = 62, FY = 110; let one = null, two = null, rim = null, layer = null, three = null, four = null;
  const pad = (c, z) => { c = size(c, PW * z, PH * z); const k = wipe(c); k.setTransform(z, 0, 0, z, FX * z, FY * z); return [c, k]; };
  const lay = (k, c, x, y) => k.drawImage(c, x - FX, y - FY, PW, PH), set = (k, c, x, y) => stamp(k, c, x - FX, y - FY);
  // The same shape in one colour, for rims and for shadows.
  function flat(c, col, z) { two = size(two, PW * z, PH * z); const k = wipe(two); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, two.width, two.height); return two; }
  const seen = new WeakMap(); // how lit each person is just now, eased so nobody pops
  function ease(o, want, t, still) { let s = seen.get(o); if (!s) seen.set(o, s = { v: want, t }); const dt = max(0, min(0.1, t - s.t)); s.t = t; s.v = still ? want : s.v + (want - s.v) * min(1, dt * 14); return s.v < 0.02 ? 0 : s.v > 0.98 ? 1 : s.v; }
  const angle = a => a - Math.round(a / TAU) * TAU;
  // How much of a lantern's light falls on a spot: 1 inside, easing off over the last of the cone.
  function falls(F, g, x, y) { const u = x - g.x, v = y - g.y, d = hypot(u, v), see = g.R; if (d > see) return 0; const a = HALF - abs(angle(Math.atan2(v, u) - g.dir)); if (a <= 0 || !C.clear(F, g, { x, y })) return 0; return min(1, a / 0.09) * min(1, (see - d) / 24) * (1 - 0.3 * d / see); }
  const lampAt = g => { const c = cos(g.dir), s = sin(g.dir); return abs(c) > 0.62 ? [c > 0 ? 15 : -15, -19] : s > 0 ? [13, -18] : [-13, -21]; };
  function lamp(k, x, y, t, still, dim) { // the lantern itself, the only flame in the room
    const w = still ? 0 : sin(t * 3 + x) * 0.05; k.save(); k.translate(x, y); k.rotate(w); L(k, 'M-3.4 -5 C-3.4 -11 3.4 -11 3.4 -5', DEEP, 3.4); L(k, 'M-3.4 -5 C-3.4 -11 3.4 -11 3.4 -5', '#e3b768', 1.5); box(k, -6, -6.6, 12, 15, 3, DEEP); box(k, -4.6, -4, 9.2, 10, 2, dim ? '#6a4a30' : '#ffb84d'); if (!dim) { oval(k, 0, 1.4, 2.8, 4, '#fff6d8'); } box(k, -5, -5.6, 10, 2.4, 1, '#e3b768'); box(k, -5, 5.4, 10, 2.4, 1, '#c8964a'); k.restore();
  }
  function shapeOf(k, run, d, t, still) { // a guard, as scenery.js draws one. 0,0 is the feet
    root.Slapstick.put(k, d, k => { if (d.dog) S.dog(k, run.loc, { key: d, dir: d.dir, m: d.moving, t, chase: d.mode === 'chase' }); else S.guard(k, d.hand ? 'hand' : run.loc, { key: d, dir: d.dir, m: d.moving, t: d.beat ?? t, chase: d.mode === 'chase', type: d.type, asleep: d.mode === 'sleep', smile: d.clap && d.smile > 0 && d.dizzy > 0 || undefined }); if (!d.dog && d.type) S.rank(k, { dir: d.dir, type: d.type, asleep: d.mode === 'sleep' }); }, still);
  }
  // A long soft shadow on the floor, thrown away from a lantern, that climbs the wall if it gets there.
  function cast(k, F, g, pts, p, sprite) {
    const u = p.x - g.x, v = p.y - g.y, d = hypot(u, v); if (d < 14 || d > g.R) return; const c = u / d, s = v / d, l = g.R - d, a = 7, b = 7 + l * 0.13; k.save(); trace(k, g, pts); k.clip(); const q = k.createLinearGradient(p.x, p.y, p.x + c * l, p.y + s * l); q.addColorStop(0, '#0a0c26d8'); q.addColorStop(0.6, '#0a0c269a'); q.addColorStop(1, '#0a0c2600'); k.fillStyle = q; k.beginPath(); k.moveTo(p.x - s * a, p.y + c * a); k.lineTo(p.x + c * l - s * b, p.y + s * l + c * b); k.lineTo(p.x + c * l + s * b, p.y + s * l - c * b); k.lineTo(p.x + s * a, p.y - c * a); k.closePath(); k.fill(); k.restore();
    if (s < -0.25) { const r = p.y / -s; if (r < l) climb(k, p.x + c * r, sprite, 1.15 + r / 170, 0.8 * (1 - r / l) + 0.15, F.stairs.x); }
  }
  function climb(k, x, c, n, a, avoid, wash) { k.save(); k.beginPath(); for (const [a, b] of [[0, avoid - 26], [avoid + 26, W]]) if (b > a) k.rect(a, -WALL + 3, b - a, WALL + 5); k.clip(); if (wash) glow(k, x, -20, 78, FLAME, wash); k.globalAlpha = a; k.translate(x, 8); k.scale(n, n * 0.86); lay(k, c, 0, 0); k.restore(); }

  // A guard by night, kept frame by frame the way deco.js keeps people, so walking costs one copy.
  const nights = new Map(); function guardArt(run, d, w, t, still, on, z, flatly) { // flatly: only the shape of him, for the shadow on the wall
    const steady = d === w && !d.pose && !(d.dizzy > 0), quick = d.mode === 'chase', m = d.moving > 0.7 ? 1 : d.moving > 0.15 ? 0.5 : 0, f = TAU / (m || quick ? quick ? 17 : 8 : 2), T = d.beat ?? t, n = Math.floor((((T % f) + f) % f) / f * 12), c = cos(d.dir), id = steady && [run.loc, d.hand, d.dog, d.type, d.mode === 'sleep', quick, m, n, abs(c) > 0.62 ? c < 0 ? 'l' : 'r' : sin(d.dir) > 0 ? 'd' : 'u', on, z, flatly].join('/');
    let o = id && nights.get(id); if (o) return o; if (nights.size >= 160) nights.delete(nights.keys().next().value);
    const [raw, q] = pad(three, z), [lx, ly] = lampAt(w); three = raw; if (d.pose && root.Surprise) root.Surprise.pose(q, d); q.save(); shapeOf(q, run, steady ? { ...d, beat: (n + 0.5) / 12 * f } : d, t, still); q.restore();
    if (flatly) { o = sheet(raw.width, raw.height); o.getContext('2d').drawImage(flat(raw, '#070920', z), 0, 0); if (id) nights.set(id, o); return o; }
    o = four = size(four, raw.width, raw.height);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; const cx = (FX + lx) * z, cy = (FY + ly) * z, g = q.createRadialGradient(cx, cy, 3 * z, cx, cy, 44 * z); if (on) { g.addColorStop(0, 'rgba(255,160,60,.2)'); g.addColorStop(0.35, 'rgba(50,28,58,.62)'); g.addColorStop(1, 'rgba(10,12,38,.94)'); } else g.addColorStop(0, 'rgba(12,15,46,.86)'), g.addColorStop(1, 'rgba(12,15,46,.86)'); q.fillStyle = g; q.fillRect(0, 0, raw.width, raw.height);
    const k = wipe(o), r = flat(raw, on ? '#e9a95c' : '#8ea2ea', z), e = 0.9 * z; for (const [a, b] of [[-e, 0], [e, 0], [0, -e]]) k.drawImage(r, a, b); k.drawImage(raw, 0, 0);
    if (id) nights.set(id, o = trim(o)[0]); return o;
  }

  function thiefArt(k, run, view, who, t, still) {
    const K = run.look || { h: 0, sq: 0, lean: 0 }; k.save(); k.translate(0, -(K.mid || 0)); k.rotate(K.lean || 0); if (K.mid) k.translate(0, K.mid); k.scale(1 + (K.sq || 0) * 0.22, 1 - (K.sq || 0) * 0.24); if (C.doing(run, 'fade')) k.globalAlpha = 0.4; if (C.doing(run, 'glide')) S.wings(k, t); if (root.Antics && root.Antics.lean) root.Antics.lean(k, run, t, still, who);
    if (run.wrapped > 0) S.gift(k, { m: run.moving, t, dir: run.dir }); else root.Habits.thief(k, who, run, t, view, { key: run, dir: root.Windup.dir(run), m: root.Windup.step(run) * (1 + 0.35 * (run.stride || 0)), t: t * (run.leap ? 0.4 : 1), w: C.weight(run.load) }); k.restore();
  }
  function eye(g, x, y) { box(g, x - 13, y - 9, 26, 17, 8.5, '#0a0c26e6'); g.strokeStyle = MOON; g.lineWidth = 1.2; g.beginPath(); g.roundRect(x - 13, y - 9, 26, 17, 8.5); g.stroke(); L(g, `M${x - 7} ${y - 2} Q${x} ${y + 5} ${x + 7} ${y - 2} M${x - 5} ${y + 1.4} l-2 2.6 M${x} ${y + 2.6} v3 M${x + 5} ${y + 1.4} l2 2.6`, MOON, 1.7); }

  // Everything else that may turn up on a floor keeps a soft pool of its own colours.
  function pools(F, run) {
    const a = [], add = (p, r, up = 14) => p && a.push({ x: p.x, y: p.y - up, r }); add(F.twin, 58); add(F.decoy, 50, 24); add(F.tea, 46, 8); add(F.owner, 70); for (const o of F.mob || []) add(o, 56); if (F.rival && !['gone', 'wait'].includes(F.rival.mode)) add(F.rival, 48, 16); add(F.folk && F.folk.mode !== 'gone' ? F.folk : null, 50, 16); add(F.cart, 40, 8); add(F.panel, 44, 6); add(F.sw, 40, 6); add(F.safe, 44, 20); for (const p of F.plinths || []) add(p, 34, 0); for (const v of F.vents || []) add(v, 36, 0); for (const b of F.barrels || []) add(b, 34, 0);
    if (F.odd && root.Lift) a.push(...root.Lift.lit(F)); if (F.stunt && root.Surprise) a.push(...root.Surprise.lit(F)); if (root.FoundArt && root.FoundArt.lit) a.push(...(root.FoundArt.lit(F, run) || [])); return a;
  }
  // How a lantern's light fades with distance, painted once and small: a gradient asked for afresh costs far more to fill with.
  const FADES = [[2, [0, '#080a20f0'], [0.82, '#080a20e0'], [1, '#0a0c2600']], [1, [0, '#000'], [0.5, '#000000f2'], [0.85, '#000000e0'], [1, '#000000c0']]].map(f => () => { const n = 256 * f[0], m = n / 2, c = sheet(n, n), k = c.getContext('2d'), q = k.createRadialGradient(m, m, 0, m, m, m - 4); for (const s of f.slice(1)) q.addColorStop(...s); k.fillStyle = q; k.fillRect(0, 0, n, n); return { p: k.createPattern(c, 'no-repeat'), m }; }), fades = [];
  function spread(k, l, i) { const f = fades[i] = fades[i] || FADES[i](), q = l.R / (f.m - 4); k.save(); k.translate(l.x, l.y); k.scale(q, q); k.translate(-f.m, -f.m); k.imageSmoothingEnabled = false; k.fillStyle = f.p; k.fill(); k.restore(); }
  function hole(k, x, y, r, a = 1) { k.save(); k.globalCompositeOperation = 'destination-out'; k.globalAlpha = a; const q = k.createRadialGradient(x, y, r * 0.35, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(1, '#0000'); k.fillStyle = q; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); k.restore(); }

  const lanterns = F => F.guards.filter(d => d.see && !d.dog && d.mode !== 'sleep' && !d.pose && !(d.dizzy > 0)).map(d => { const R = C.sight(F, d), pts = reach(F, d); return { d, x: d.x, y: d.y, dir: d.dir, R, pts, hot: d.mode === 'chase' }; });
  // The warm room only shows where a lantern falls, or by a pool of light. Just those parts of its picture are copied, and the frame round it. Answers whether any of it reaches a spot.
  let shining = null; function warm(run, g, base, s, x, y) {
    const F = run.floor, lights = lanterns(F), R = pools(F, run).map(p => [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r]); shining = { F, lights };
    for (const l of lights) { let a = l.x, b = l.y, c = l.x, d = l.y; for (const p of l.pts) { a = min(a, p[0]); c = max(c, p[0]); b = min(b, p[1]); d = max(d, p[1]); } R.push([a - 2, b <= 0 ? -WALL - 2 : b - 2, c + 2, d + 2]); }
    const E = 999; for (const [a, b, c, d] of [...R, [-E, -E, E, 2 - WALL], [-E, H - 2, E, E], [-E, -E, 2, E], [W - 2, -E, E, E]]) { const X = max(0, Math.floor((a - x) * s)), Y = max(0, Math.floor((b - y) * s)), w = min(base.width, Math.ceil((c - x) * s)) - X, h = min(base.height, Math.ceil((d - y) * s)) - Y; if (w > 0 && h > 0) g.drawImage(base, X, Y, w, h, x + X / s, y + Y / s, w / s, h / s); }
    return (a, b, c, d) => R.some(r => r[0] < c && r[2] > a && r[1] < d && r[3] > b);
  }
  function night(g, run, view, who, t, still) {
    const F = run.floor, M = F.moon, z = view.s || 1.7; here = F; if (g.canvas.width < 2) return plan(run, z, view, who, t); const a = stillNight(F, z, M.out ?? 0.55); Z = z; OY = a.oy; used = true; layer = size(layer, a.w, a.h); const k = grid = layer.getContext('2d');
    k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.drawImage(a.night, 0, 0); k.setTransform(z, 0, 0, z, 0, OY);
    const lights = shining && shining.F === F ? shining.lights : lanterns(F); shining = null;

    // 1. The dark fingers behind the furniture: whatever the cone would reach but for them goes deep. Then the light is cut out of the night.
    k.save(); k.beginPath(); k.rect(0, 0, W, H); k.clip();
    for (const l of lights) { k.beginPath(); k.arc(l.x, l.y, l.R, l.dir - HALF, l.dir + HALF); for (let i = l.pts.length; i--;) k.lineTo(l.pts[i][0], l.pts[i][1]); k.closePath(); spread(k, l, 0); }
    k.globalCompositeOperation = 'destination-out'; for (const l of lights) { trace(k, l, l.pts); spread(k, l, 1); }
    k.restore();
    // up the wall
    for (const l of lights) if (sin(l.dir) < 0.45 && l.y < l.R) { k.globalCompositeOperation = 'destination-out'; for (let i = 1; i < l.pts.length; i++) { const p = l.pts[i - 1], q = l.pts[i]; if (p[1] > 0 || q[1] > 0) continue; const x0 = l.x + (p[0] - l.x) * l.y / (l.y - p[1]), x1 = l.x + (q[0] - l.x) * l.y / (l.y - q[1]), r = hypot((x0 + x1) / 2 - l.x, l.y), a = max(0, 1 - r / l.R) ** 0.6; k.fillStyle = `rgba(0,0,0,${(a * 0.92).toFixed(3)})`; k.fillRect(min(x0, x1), -WALL, abs(x1 - x0) + 0.3, WALL); } k.globalCompositeOperation = 'source-over'; }
    for (const p of pools(F, run)) hole(k, p.x, p.y, p.r, 0.94);

    // 2. Edges: pale for a lantern, thick and broken for a chase.
    k.save(); k.beginPath(); k.rect(0, 0, W, H); k.clip(); k.lineJoin = 'round'; for (const l of lights) { trace(k, l, l.pts); if (l.hot) { k.setLineDash([9, 5]); k.lineWidth = 4; k.strokeStyle = '#ff4d55'; } else { k.lineWidth = 1.5; k.strokeStyle = '#fff0c4b0'; } k.stroke(); k.setLineDash([]); } k.restore();

    // 3. Pictures of everybody, made first because their shadows lie under everything.
    const draws = [], add = (y, f) => draws.push([y, f]), gone = run.gone, up = (run.look && run.look.h) || 0;
    const light = (x, y, not) => { let a = 0; for (const l of lights) if (l.d !== not) a = max(a, falls(F, l, x, y)); return a; };
    let T = null, mine; if (!gone) { [one, mine] = pad(one, z); thiefArt(mine, run, view, who, t, still); T = ease(run, light(run.x, run.y) > 0 ? 1 : 0, t, still); if (T > 0) for (const l of lights) if (falls(F, l, run.x, run.y) > 0) { k.globalAlpha = T; cast(k, F, l, l.pts, { x: run.x, y: run.y + 3 }, flat(one, '#070920', z)); k.globalAlpha = 1; } }
    // the noise ring, and how far the stone's glow is noticed
    if (run.ring > 3) { k.beginPath(); k.arc(run.x, run.y, run.ring, 0, TAU); k.fillStyle = '#c8d4ff1c'; k.fill(); k.lineWidth = run.tile ? 3.5 : 2; k.strokeStyle = run.tile ? '#ff9d5c' : '#e6ecffc8'; k.stroke(); }

    if (root.HeatArt) root.HeatArt.under(k, run, t, still); // the detective's dotted path, on the floor but over the dark
    for (const b of F.blocks) if (b.art === 'moon') add(b.y + b.h, () => {
      const c = pieces(b, z), X = b.x + X0, Y = b.y + Y0; let sum = 0; const at = [];
      for (let i = 0; i < 7; i++) { const x = b.x + b.w * i / 6, y = b.y + b.h + 1.5; let a = 0; for (const l of lights) { if (l.y > b.y + b.h) a = max(a, falls(F, l, x, y)); if (i === 0 && l.x < b.x) a = max(a, 0.75 * falls(F, l, b.x - 1.5, b.y + b.h * 0.7)); if (i === 6 && l.x > b.x + b.w) a = max(a, 0.75 * falls(F, l, b.x + b.w + 1.5, b.y + b.h * 0.7)); } at.push(a); sum += a; }
      if (!sum) return stamp(k, c.dark, X, Y);
      // Lit from the front, a slice at a time, so a light that slides along it slides across the picture. Whole pixels, so no seams.
      stamp(k, c.warm, X, Y); const n = b.w > 40 ? 20 : 10, w = c.dark.width, h = c.dark.height, x0 = Math.round(X * z) + c.dark.dx, y0 = Math.round(Y * z) + OY + c.dark.dy, e = i => i === 0 ? 0 : i === n ? w : min(w, max(0, Math.round((-X0 + b.w * i / n) * z) - c.dark.dx)); k.save(); k.setTransform(1, 0, 0, 1, 0, 0); const top = k.globalAlpha;
      let from = 0, was = -1; for (let i = 0; i <= n; i++) { const u = (i + 0.5) / n * 6, j = Math.floor(u), a = i < n ? at[j] + (at[j + 1] - at[j]) * (u - j) : -1; if (a === was) continue; if (i && was <= 0.98 && e(i) > e(from)) { const X = e(from), w = e(i) - X; k.globalAlpha = top * (1 - was * 0.96); k.drawImage(c.dark, X, 0, w, h, x0 + X, y0, w, h); } from = i; was = a; } k.restore();
    });
    const p0 = home(F); add(p0.y + 6, () => { k.save(); k.translate(p0.x, p0.y); stand(k); const a = light(p0.x, p0.y); k.restore(); if (a < 1) { k.save(); k.globalAlpha = 0.72 * (1 - a); stamp(k, standShape(z), p0.x - 24, p0.y - 26); k.restore(); } });
    for (const l of F.loot) if (!(l.from && root.Feel && root.Feel.aloft && root.Feel.aloft(l))) { const b = l.on && F.blocks.find(b => l.x > b.x && l.x < b.x + b.w && l.y > b.y && l.y < b.y + b.h); add(b ? b.y + b.h + 0.1 : l.y + (onStand(l) ? 9 : 8), () => {
      const u = l.from && l.cool > 0.42 ? (l.cool - 0.42) / 0.28 : 0, it = u ? { ...l, x: l.x + (l.from.x - l.x) * u, y: l.y + (l.from.y - 24 - l.y) * u - sin(u * PI) * 26 } : l;
      if (l.kind === 'moonstone') { const up = onStand(l) ? 26 : 4, br = still ? 0.5 : 0.5 + 0.5 * sin(t * 1.4); glow(k, it.x, it.y - up, 62, '160,184,255', 0.5 + br * 0.12); glow(k, it.x, it.y - up, 26, '240,244,255', 0.55); root.Scenery.item(k, it, t); }
      else { glow(k, it.x, it.y - (l.on ? 13 : 0), 24, '255,200,110', 0.42); root.Scenery.item(k, it, t); }
    }); }
    for (const w of F.guards) add(w.y + (w.pose && w.pose.up ? 60 : 0), () => {
      if (w.pose && w.pose.off) return; const d = root.Slapstick.shown(run, w, t, still), lit = ease(w, light(w.x, w.y, w) > 0 ? 1 : 0, t, still), on = lights.some(l => l.d === w), [lx, ly] = lampAt(w);
      if (on && w.y < 96 && sin(w.dir) > -0.35) climb(k, w.x - cos(w.dir) * w.y * 0.7, guardArt(run, d, w, t, still, on, z, true), 1.2 + w.y / 150, 0.9 - w.y / 190, F.stairs.x, 0.6 - w.y / 200); // light in front, so his own shadow stands up the wall behind him
      oval(k, w.x, w.y + 6, 14, 5.5, '#060818b0'); if (on) glow(k, w.x + lx, w.y + 6 + ly, 46, FLAME, 0.55); const c = guardArt(run, d, w, t, still, on, z); set(k, c, w.x, w.y + 6);
      if (lit > 0) { k.save(); k.globalAlpha = lit; k.translate(w.x, w.y + 6); if (d.pose && root.Surprise) root.Surprise.pose(k, d); shapeOf(k, run, d, t, still); k.restore(); }
      if (!w.dog && !w.pose && w.mode !== 'sleep') lamp(k, w.x + lx, w.y + 6 + ly, t, still, !on);
      if (w.dizzy > 0 && !(w.clap && w.smile > 0)) { k.save(); k.translate(w.x, w.y + 6); (w.clap ? S.clap : S.stars)(k, w.dog ? -34 : -50, t, w.dizzy); k.restore(); } if (w.mode === 'sleep') { k.fillStyle = MOON; k.textAlign = 'center'; for (let i = 0; i < 3; i++) { const u = still ? (i + 0.5) / 3 : (t * 0.45 + i / 3) % 1; k.globalAlpha = sin(u * PI); k.font = `400 ${11 + u * 9}px 'Lilita One',sans-serif`; k.fillText('z', w.x + 13 + u * 15, w.y - 44 - u * 28); } k.globalAlpha = 1; }
    });
    if (!gone) add(run.y + (run.leap ? 60 : 0), () => {
      const X = run.x, Y = run.y + 6 - up; if (M.glow) { const b = still ? 0.9 : 0.86 + 0.1 * sin(t * 1.4); glow(k, X, Y - 20, 120, '120,155,255', b); glow(k, X, Y - 20, 58, '215,228,255', 0.7); k.beginPath(); k.arc(X, run.y, 120, 0, TAU); k.setLineDash([1.5, 9]); k.lineCap = 'round'; k.lineWidth = 1.8; k.strokeStyle = '#c8d6ffa0'; k.stroke(); k.setLineDash([]); }
      oval(k, X, run.y + 6, 13 * max(0.45, 1 - up / 260), 5.5, '#060818b0'); const q = mine; q.setTransform(1, 0, 0, 1, 0, 0);
      const e = 1.25; rim = size(rim, one.width, one.height); const v = rim.getContext('2d'); v.globalCompositeOperation = 'copy'; const f = Math.round(e * z); v.drawImage(one, -f, 0); v.globalCompositeOperation = 'source-over'; v.drawImage(one, f, 0); v.globalCompositeOperation = 'source-in'; v.fillStyle = MOON; v.fillRect(0, 0, rim.width, rim.height); for (const b of [-e, e]) set(k, rim, X, Y + b);
      if (T < 1) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = (M.shade ? 0.66 : 0.5) * (1 - T); q.fillStyle = '#1c2360'; q.fillRect(0, 0, one.width, one.height); q.globalAlpha = 1; } set(k, one, X, Y);
    });
    draws.sort((a, b) => a[0] - b[0]).forEach(d => d[1]()); if (root.HeatArt) root.HeatArt.over(k, run, t, still);
    // Behind something tall the thief still shows, faintly, so nobody loses themselves.
    if (!gone && F.blocks.some(b => b.y + b.h > run.y && b.y + b.h - 62 < run.y && run.x > b.x - 14 && run.x < b.x + b.w + 14 && b.high)) { k.globalAlpha = 0.45; set(k, one, run.x, run.y + 6 - up); k.globalAlpha = 1; }
    if (!still) for (const l of F.loot) if (l.kind !== 'moonstone') { const u = (t * 0.5 + l.x * 0.13) % 1; if (u < 0.16) { const s = sin(u / 0.16 * PI) * 5, x = l.x + 7, y = l.y - (l.on ? 13 : 0) - 9; P(k, `M${x} ${y - s} L${x + 1} ${y - 1} L${x + s} ${y} L${x + 1} ${y + 1} L${x} ${y + s} L${x - 1} ${y + 1} L${x - s} ${y} L${x - 1} ${y - 1}Z`, '#fff6dc'); } }

    // The light itself is gold. One shape for all the beams, so where two cross it is no darker.
    if (lights.length) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffcb84'; g.beginPath(); for (const l of lights) { g.moveTo(l.x, l.y); for (const p of l.pts) g.lineTo(p[0], p[1]); g.closePath(); } g.fill(); g.restore(); }
    grid = null; const m = g.getTransform(); if (m.b || abs(m.a - z) > 1e-6 || abs(m.d - z) > 1e-6) g.drawImage(layer, 0, -OY / z, a.w / z, a.h / z); else { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer, Math.round(m.e), Math.round(m.f) - OY); g.setTransform(m); }
    // 4. Words and signs, sharp, over it all.
    root.Scenery.sign(g, F); const J = !gone && C.leapAhead(run); if (J) { const mx = (J.a.x + J.b.x) / 2, my = (J.a.y + J.b.y) / 2 - 46; g.save(); g.globalAlpha = 0.9; g.lineCap = 'round'; g.setLineDash([1, 8]); for (const [w, c] of [[6, DEEP], [3.6, MOON]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(J.a.x, J.a.y - 6); g.quadraticCurveTo(mx, my, J.b.x, J.b.y); g.stroke(); } g.setLineDash([]); g.lineWidth = 2; g.beginPath(); g.ellipse(J.b.x, J.b.y + 2, 10, 5, 0, 0, TAU); g.stroke(); g.restore(); }
    if (run.lit > 0 && !gone) { g.strokeStyle = '#e02d3c'; g.lineWidth = 4; g.beginPath(); g.arc(run.x, run.y, 19, -PI / 2, -PI / 2 + run.lit * TAU); g.stroke(); }
    if (M.shade && !gone) eye(g, run.x, run.y - up - 72);
  }
  let stood = null; function standShape(z) { if (stood && stood.z === z) return stood; stood = sheet(48 * z, 42 * z); stood.z = z; const k = stood.getContext('2d'); k.setTransform(z, 0, 0, z, 24 * z, 26 * z); stand(k); k.globalCompositeOperation = 'source-in'; k.setTransform(1, 0, 0, 1, 0, 0); k.fillStyle = SHAPE; k.fillRect(0, 0, stood.width, stood.height); return stood; }

  // What the next floor needs if it is this one, a small job at a time: called while its stairs are read, on a canvas nobody sees.
  function plan(run, z, view, who, t) {
    const F = run.floor, a = scene(F, z), job = D.job || ((id, f) => f()); used = false; guest = null; a.todo.forEach((f, i) => job('moon' + a.name + i, () => { if (A === a && a.todo[i] === f) { f(); a.todo[i] = () => {}; } })); for (const b of F.blocks) if (b.art === 'moon') job('moon' + [b.piece, b.w, b.h, z], () => pieces(b, z));
    const k = document.createElement('canvas').getContext('2d'); for (const l of F.loot) if (l.kind !== 'moonstone') root.Scenery.item(k, l, t); for (const d of F.guards) shapeOf(k, run, d, t, true); thiefArt(k, run, view, who, t, true);
    const lamp = (w, dir, m, n) => { if (w.dog || w.mode !== 'patrol') return; const d = { ...w, moving: m, beat: undefined, pose: null, dir }, c = cos(dir); job('lamp' + [d.type, d.hand, z, m, n, abs(c) > 0.62 ? c < 0 : sin(dir) > 0 ? 'd' : 'u'], () => { if (A === a) guardArt(run, d, d, (n + 0.5) / 12 * TAU / (m ? 8 : 2), true, true, z); }); }; // his walk, the way he sets out first
    for (const w of F.guards) lamp(w, w.dir, 0, 0); for (let n = 0; n < 12; n++) for (const w of F.guards) lamp(w, w.dir, 1, n); for (let i = 0; i < 4; i++) for (let n = 0; n < 12; n++) for (const w of F.guards) lamp(w, i * PI / 2, 1, n);
  }
  // Lets the pictures go once the player is somewhere else: straight away after the blackout, or after one floor more if they never came.
  let used = false, guest = null; function rest(F) { if (!A) return; if (!used && (!guest || guest === F)) { guest = F; return; } for (const c of [A.room, A.moon, A.night, layer]) if (c) c.width = c.height = 1; A = guest = layer = null; used = false; kept.clear(); nights.clear(); glows.clear(); }

  root.MoonArt = { rest, warm, state: () => ({ scene: A, pieces: kept, people: nights, glows, layer }), beam, reach, block, under, night, gem, eye, PIECES };
})(globalThis);
