// The theatre's musical showpiece, drawn: a polished film stage, two swinging chandeliers, a chorus line, the grand stairs and the star's lift.
// Reads Musical.view(F) and never changes the run. Still parts are painted once and kept. Load it after the inline Deco.dress(...) and before game.js.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, glow, fan, box, oval, grain, put } = D, P = (g, d, c, marks) => part(g, d, c, marks, 0);
  const W = 360, H = 560, INK = '#1c1019', G = '#e3b768', PALE = '#fbe7b2', CREAM = '#fff6e2', AMBER = '#ffb13d', TAU = Math.PI * 2, { sin, cos, PI, min, max, abs, floor, round, hypot } = Math;
  const clamp = v => max(0, min(1, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, u) => a + (b - a) * u, LAMP = [62, 298], Y = [400, 164];
  // Light, shadows and marks on the floor: kept without the ink line that Deco.put gives solid things.
  let size = 2, kept = new Map();
  const fit = g => { const m = g.getTransform(), s = min(3, max(1, hypot(m.a, m.b))); if (abs(s - size) > 0.01) { size = s; kept = new Map(); } }; // once a frame, before anything is turned or scaled
  function pic(g, name, x0, y0, w, h, draw) {
    let c = kept.get(name); if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * size); c.height = Math.ceil(h * size); const k = c.getContext('2d'); k.setTransform(size, 0, 0, size, -x0 * size, -y0 * size); draw(k); if (root.OffscreenCanvas && OffscreenCanvas.prototype.transferToImageBitmap) { const o = new OffscreenCanvas(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); c = o.transferToImageBitmap(); } kept.set(name, c); } return c;
  }
  function lay(g, a, name, x, y, x0, y0, w, h, draw, { k = 1, light = false, flip = 1, ky = k } = {}) {
    if (a < 0.01) return; const c = pic(g, name, x0, y0, w, h, draw), m = g.getTransform(); g.save(); g.globalAlpha *= min(1, a); if (light) g.globalCompositeOperation = 'lighter';
    if (flip * k === 1 && ky === 1 && !m.b && abs(m.a - size) < 0.001) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, round(m.a * (x + x0) + m.e), round(m.d * (y + y0) + m.f)); g.restore(); return; }
    g.translate(x, y); if (flip * k !== 1 || ky !== 1) g.scale(flip * k, ky); g.drawImage(c, x0, y0, w, h); g.restore();
  }
  const ring = (g, x, y, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.stroke(); };
  const soft = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([u, c]) => q.addColorStop(u, c)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const chev = (x, y, w, h, q) => `M${x} ${y - h} L${x + w * q} ${y} L${x} ${y + h} L${x + 7 * q} ${y + h} L${x + (w + 7) * q} ${y} L${x + 7 * q} ${y - h}Z`;

  // ---- the stage, painted into the floor's own kept picture
  function stage(g, F) {
    const X = 180, YY = 284; g.lineCap = 'butt'; const q = g.createRadialGradient(X, YY, 20, X, YY, 340); q.addColorStop(0, '#704458'); q.addColorStop(0.45, '#54304a'); q.addColorStop(1, '#331c34'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    // a sunburst in two close shades of polished wood
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = a + TAU / 80; g.fillStyle = i % 5 ? '#ffd9a00d' : '#ffd9a01c'; g.beginPath(); g.moveTo(X + cos(a) * 62, YY + sin(a) * 62); g.lineTo(X + cos(a) * 420, YY + sin(a) * 420); g.lineTo(X + cos(b) * 420, YY + sin(b) * 420); g.lineTo(X + cos(b) * 62, YY + sin(b) * 62); g.fill(); }
    g.strokeStyle = '#1c10193a'; g.lineWidth = 1; for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; g.beginPath(); g.moveTo(X + cos(a) * 62, YY + sin(a) * 62); g.lineTo(X + cos(a) * 420, YY + sin(a) * 420); g.stroke(); }
    for (const [r, c, w] of [[62, '#e3b768a0', 2], [57, '#e3b76850', 1], [150, '#e3b76838', 1.4], [155, '#e3b76822', 1], [236, '#e3b76830', 1.4]]) ring(g, X, YY, r, r, c, w);
    // a star inlaid round the lift
    for (let i = 0; i < 16; i++) { const a = i * PI / 8 - PI / 2, r = i % 2 ? 42 : 56, z = PI / 16; for (const k of [-1, 1]) { g.fillStyle = k > 0 ? '#c8964a5c' : '#f3d69440'; g.beginPath(); g.moveTo(X + cos(a) * 26, YY + sin(a) * 26); g.lineTo(X + cos(a + k * z) * 30, YY + sin(a + k * z) * 30); g.lineTo(X + cos(a) * r, YY + sin(a) * r); g.fill(); } }
    // brass set in the wood shows where each thing moves: chandeliers, chorus line, stairs
    for (const y of Y) { for (let x = LAMP[0]; x <= LAMP[1]; x += 14.75) { g.fillStyle = '#e3b76848'; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 3, y); g.lineTo(x, y + 3); g.lineTo(x - 3, y); g.fill(); } for (const x of LAMP) { ring(g, x, y, 15, 15, '#e3b76855', 1.4); ring(g, x, y, 11, 11, '#e3b76830', 1); } }
    for (const y of [207, 229]) L(g, `M14 ${y} H346`, '#f3d69426', 1.2); for (const y of [339, 353]) { L(g, `M50 ${y + 1.4} H310`, '#1c101990', 3); L(g, `M50 ${y} H310`, '#d9a85688', 1.4); }
    for (const [x, y, sx, sy] of [[16, 16, 1, 1], [344, 16, -1, 1], [16, 544, 1, -1], [344, 544, -1, -1]]) { g.save(); g.translate(x, y); g.scale(sx, sy); for (let i = 0; i < 4; i++) L(g, `M0 ${44 - i * 9} H${8 + i * 9} V${26 - i * 9 > 0 ? 26 - i * 9 : 0}`, '#e3b76850', 1.2); g.rotate(PI * 0.75); fan(g, 0, 0, 34, '#e3b76860', 1.2, 5); g.restore(); }
    // shine: the lights standing on their heads in the polish
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const x = 30 + i * 30; g.fillStyle = grad(g, 0, 548, 0, 440, '#ffbe6a2e', '#ffbe6a00'); g.beginPath(); g.moveTo(x - 4, 548); g.lineTo(x + 4, 548); g.lineTo(x + 13, 440); g.lineTo(x - 13, 440); g.fill(); } for (const x of [54, 110, 180, 250, 306]) { g.fillStyle = grad(g, 0, 0, 0, 96, '#ffdca026', '#ffdca000'); g.fillRect(x - 7, 0, 14, 96); } g.restore();
    g.fillStyle = grad(g, 0, 0, W, 0, '#120814a0', '#12081400', '#12081400', '#12081400', '#12081400', '#120814a0'); g.fillRect(0, 0, W, H); g.fillStyle = grad(g, 0, 0, 0, 40, '#120814b0', '#12081400'); g.fillRect(0, 0, W, 40);
    g.strokeStyle = '#1a0c18'; g.lineWidth = 9; g.strokeRect(4.5, 4.5, W - 9, H - 9); for (const [d, w] of [[9.5, 1.6], [12.5, 0.8]]) { g.strokeStyle = '#d9a856'; g.lineWidth = w; g.strokeRect(d, d, W - d * 2, H - d * 2); }
    // footlights: a row of gold shells along the front
    box(g, 0, H - 9, W, 9, 0, '#241019'); box(g, 0, H - 9.6, W, 1.6, 0, G); for (let x = 15; x < W; x += 22) if (abs(x - F.start.x) > 27) { glow(g, x, H - 11, 26, '255,190,100', 0.5); P(g, `M${x - 7.6} ${H - 1} C${x - 8} ${H - 11} ${x + 8} ${H - 11} ${x + 7.6} ${H - 1}Z`, INK); P(g, `M${x - 6.4} ${H - 1} C${x - 6.6} ${H - 9.6} ${x + 6.6} ${H - 9.6} ${x + 6.4} ${H - 1}Z`, G, [[`M${x} ${H} V${H - 9} M${x} ${H} L${x - 5} ${H - 8} M${x} ${H} L${x + 5} ${H - 8}`, '#8d5f2a', 1]]); oval(g, x, H - 9, 4.6, 1.8, '#fff3c4'); }
    grain(g, 0, 0, W, H, 0.4); g.save(); g.translate(X, YY); disc(g); for (const [a, b] of four) { g.save(); g.translate(a * 25, b * 25); bulb0(g); g.restore(); } g.restore();
  }
  // The backcloth: a gold sunrise in a night sky, silver clouds, a swag of velvet and two tall drapes.
  function wall(g, F) {
    g.save(); g.beginPath(); g.rect(0, -50, W, 50); g.clip(); g.fillStyle = grad(g, 0, -50, 0, 0, '#131a45', '#3a2a66', '#8a3f62'); g.fillRect(0, -50, W, 50); for (let i = 0; i < 21; i++) { const a = PI + i / 21 * PI, b = a + PI / 42; g.fillStyle = i % 2 ? '#e3b76870' : '#f3d694a8'; g.beginPath(); g.moveTo(180, 10); g.lineTo(180 + cos(a) * 260, 10 + sin(a) * 260); g.lineTo(180 + cos(b) * 260, 10 + sin(b) * 260); g.fill(); }
    oval(g, 180, 6, 38, 34, INK); oval(g, 180, 6, 36, 32, grad(g, 0, -26, 0, 2, '#fff3cf', G, '#a87434')); for (const r of [28, 20]) ring(g, 180, 6, r, r * 0.9, '#8d5f2a90', 1.2); fan(g, 180, 2, 22, '#8d5f2a', 1.3, 7);
    for (const k of [-1, 1]) for (const [x, y, r] of [[64, -4, 13], [82, -7, 11], [99, -3, 10], [116, -8, 12], [134, -4, 14]]) { const X = 180 + k * x; oval(g, X, y, r + 1.2, r + 1.2, '#4a3a6a'); oval(g, X, y, r, r, grad(g, 0, y - r, 0, y + r, '#e6e0f0', '#a99cc4', '#6a5a90')); ring(g, X, y, r * 0.62, r * 0.62, '#ffffff66', 1.1); }
    for (let i = 0; i < 7; i++) { const x = i * 51.4; part(g, `M${x} -52 H${x + 51.4} C${x + 40} -30 ${x + 11} -30 ${x} -52Z`, grad(g, 0, -50, 0, -34, '#a3233a', '#5d1022'), [[`M${x + 12} -50 C${x + 20} -38 ${x + 32} -38 ${x + 40} -50`, '#d2495c70', 1.6]], 1, '#2a0a12'); L(g, `M${x + 1} -50 C${x + 11} -31 ${x + 40} -31 ${x + 50.4} -50`, G, 2); oval(g, x, -43, 2.6, 4.4, G); }
    for (const k of [0, 1]) { g.save(); if (k) { g.translate(W, 0); g.scale(-1, 1); } part(g, 'M-2 -52 H46 C44 -36 38 -26 26 -20 C24 -12 27 -6 28 2 H-2Z', grad(g, 0, 0, 42, 0, '#4d0c1a', '#a3233a', '#6d1428', '#c23a52', '#7c1a2c'), [['M12 -50 C12 -30 8 -14 9 2 M25 -50 C24 -34 17 -24 17 2 M37 -50 C35 -36 26 -28 23 -18', '#3d081590', 2]], 1.6); L(g, 'M-2 -19 C8 -14 18 -15 27 -21', G, 3); g.restore(); }
    g.restore(); g.fillStyle = grad(g, 0, -5, 0, 0, '#fbe7b2', '#8d5f2a'); g.fillRect(0, -4, W, 4); g.fillStyle = INK; g.fillRect(0, -5, W, 1);
  }

  // ---- marks and light on the floor
  const PATH = [62 - 30, -34, 236 + 60, 68];
  const band = g => { const x = 34, w = 292; g.fillStyle = grad(g, 0, -26, 0, 26, '#ff9d3c30', '#ffb14d78', '#ff9d3c30'); g.beginPath(); g.roundRect(x, -26, w, 52, 26); g.fill(); g.lineCap = 'round'; for (const [c, k] of [[INK, 4.6], ['#ffd58a', 2.4]]) { g.strokeStyle = c; g.lineWidth = k; g.setLineDash([10, 8]); g.beginPath(); g.roundRect(x, -26, w, 52, 26); g.stroke(); } g.setLineDash([]); };
  const dart = g => { const d = chev(-10, 0, 14, 15, 1); L(g, d, INK, 4); P(g, d, '#ffe2a4'); };
  function path(g, y, way, a, wipe) { // the arrow unrolls the way the lamp will go
    for (let i = 0; i < 5; i++) lay(g, a * smooth(wipe * 5.4 - i), 'mdart', 180 + way * (i * 48 - 96), y, -16, -20, 34, 40, dart, { flip: way, ky: 1 });
  }
  const pool = g => soft(g, 0, 0, 56, [[0, '#ffcf7a'], [0.5, '#ffb85a70'], [1, '#ffb85a00']]), dusk = g => { soft(g, 0, 0, 30, [[0, '#05030a'], [0.66, '#05030af0'], [1, '#05030a00']]); };
  const aura = g => soft(g, 0, 0, 60, [[0, '#ffd99a'], [0.3, '#ffc97066'], [1, '#ffc97000']]);

  // ---- a chandelier. 0,0 is its middle.
  const drop = (g, x, y, r = 2, c = '#dff6fa') => { P(g, `M${x} ${y - r * 1.5} L${x + r} ${y} L${x} ${y + r * 1.9} L${x - r} ${y}Z`, c, [[`M${x} ${y - r * 1.5} L${x + r} ${y} L${x} ${y + r * 1.9}Z`, '#8cc4d6b0']]); };
  const candle = (g, x, y, k = 1) => { box(g, x - 1.7 * k, y - 7 * k, 3.4 * k, 7 * k, 1, '#fff3da'); oval(g, x, y, 3.6 * k, 1.5 * k, G); P(g, `M${x} ${y - 14.5 * k} C${x + 3.6 * k} ${y - 9.4 * k} ${x + 2.2 * k} ${y - 6.4 * k} ${x} ${y - 6.4 * k} C${x - 2.2 * k} ${y - 6.4 * k} ${x - 3.6 * k} ${y - 9.4 * k} ${x} ${y - 14.5 * k}Z`, '#ffd676', [[`M${x} ${y - 11 * k} V${y - 8 * k}`, '#fffdf0', 2 * k]]); };
  function lustre(g) {
    for (const x of [-13, 0, 13]) candle(g, x, -2, 0.8); // the far side
    P(g, 'M-5 -31 C-3 -35 3 -35 5 -31 L9 -24 C5 -21 -5 -21 -9 -24Z', gold(g, -9, -34, 9, -22), [['M-7 -25 Q0 -22.4 7 -25', '#8d5f2a', 1.2]]); oval(g, 0, -34, 3, 2.6, PALE); box(g, -2, -24, 4, 26, 1.4, gold(g, -2, 0, 2, 0));
    P(g, 'M-7 -23 C-9 -10 -17 -4 -27 0 C-14 7 14 7 27 0 C17 -4 9 -10 7 -23Z', '#a9d8e858'); for (const x of [-4.4, 0, 4.4]) L(g, `M${x * 0.9} -23 C${x * 1.1} -12 ${x * 1.7} -4 ${x * 2.4} 3`, '#e8f8fcc0', 1.2);
    for (const k of [-1, 1]) { L(g, `M${k * 7} -23 C${k * 9} -10 ${k * 17} -4 ${k * 27} 0`, '#9fcfdd', 3); L(g, `M${k * 7} -23 C${k * 9} -10 ${k * 17} -4 ${k * 27} 0`, '#f2fdff', 1.5); L(g, `M${k * 4} -22 C${k * 5} -10 ${k * 9} -2 ${k * 14} 2`, '#c4e8f0', 1.6); for (const u of [0.3, 0.55, 0.8]) drop(g, k * (7 + u * u * 20), -23 + sin(u * 1.5) * 21, 1.8); }
    P(g, 'M-14 -13 C-9 -9 9 -9 14 -13 L13 -9.6 C8 -5.6 -8 -5.6 -13 -9.6Z', gold(g, -14, 0, 14, -8), [['M-13 -12 C-8 -8.6 8 -8.6 13 -12', PALE, 1]]); for (const [x, y] of [[-13, -12], [-5, -9.6], [5, -9.6], [13, -12]]) candle(g, x, y, 0.72); for (const x of [-9, 0, 9]) drop(g, x, -3.4 - abs(x) * 0.1, 1.7);
    P(g, 'M-27 1 C-22 16 -10 23 0 24 C10 23 22 16 27 1 C16 7 -16 7 -27 1Z', grad(g, 0, 0, 0, 24, '#c9ecf4', '#7fb7cb', '#4f86a0'), [['M-27 6 C-14 14 14 14 27 6 M-20 14 C-9 19 9 19 20 14', '#ffffff90', 1.1], ['M-18 2 L-9 23 M-9 5 L-4 24 M0 5 V25 M9 5 L4 24 M18 2 L9 23', '#eafcffb0', 1.2]]);
    P(g, 'M-29 -1 C-20 8 20 8 29 -1 L28 4 C18 12 -18 12 -28 4Z', gold(g, -28, 0, 28, 6), [['M-28 1 C-16 8 16 8 28 1', PALE, 1.3]]); for (const x of [-24, -16, -8, 0, 8, 16, 24]) drop(g, x, 12 - abs(x) * 0.2, 2.2); for (const x of [-11, 0, 11]) drop(g, x, 21 - abs(x) * 0.12, 2.1);
    for (const [x, y] of [[-26, 0], [-14, 4], [0, 5.6], [14, 4], [26, 0]]) candle(g, x, y, 1); oval(g, 0, 25, 3, 2.4, G); drop(g, 0, 30, 3, '#f4fdff');
  }
  const chain = g => { for (let i = 0; i < 17; i++) { const y = -i * 6.4 - 3; ring(g, 0, y, i % 2 ? 1 : 2.4, 3.8, INK, 3); ring(g, 0, y, i % 2 ? 1 : 2.4, 3.8, i % 2 ? '#a87434' : G, 1.4); } g.globalCompositeOperation = 'destination-in'; g.fillStyle = grad(g, 0, -92, 0, -24, '#0000', '#000'); g.fillRect(-8, -112, 16, 114); };
  // Everything about where a chandelier hangs at this moment.
  function hang(F, o) {
    const twice = o.u >= 1 && o.soon > 0 && root.Musical.lampAt(F, o.i, o.next - 0.75).u < 1, lean = o.u >= 1 ? smooth(twice ? o.soon * 2 - 1 : o.soon) : 1 - smooth(o.u / 0.2), k = smooth(o.low / 0.42), ready = max(o.soon, 1 - o.u);
    return { k, x: o.x - o.way * lean * 13, h: mix(mix(170, 150, ready), 24, k), lean };
  }

  // ---- the chorus. 0,0 is the feet; they face the house and kick to one side.
  const SKIN = [['#f0bd96', '#c98a62'], ['#8a5a3c', '#623a24'], ['#d99a72', '#a86a48'], ['#f3cba6', '#cc9166'], ['#6f452e', '#4a2c1c']], HAIR = ['#8a3522', '#1d1426', '#23151e', '#d9a24a', '#1d1426'];
  const plume = (g, x, y, a, l, c, d, w = 5) => { g.save(); g.translate(x, y); g.rotate(a); P(g, `M0 0 C${-w} ${-l * 0.35} ${-w * 1.05} ${-l * 0.9} 0 ${-l} C${w * 1.05} ${-l * 0.9} ${w} ${-l * 0.35} 0 0Z`, c, [[`M0 0 V${-l * 0.86} M0 ${-l * 0.3} L${-w * 0.7} ${-l * 0.55} M0 ${-l * 0.3} L${w * 0.7} ${-l * 0.55} M0 ${-l * 0.55} L${-w * 0.6} ${-l * 0.78} M0 ${-l * 0.55} L${w * 0.6} ${-l * 0.78}`, d, 0.9]]); g.restore(); };
  function limbs(g, side, u, c, shoe, w) { // one leg to stand on, one that swings up to `side`
    const a = 0.12 + u * 1.75, hx = side * 3.4, hy = -19, bend = (1 - abs(u * 2 - 1)) * 0.5, l = mix(7.2, 9.8, min(1, u * 2)), kx = hx + side * sin(a + bend) * l, ky = hy + cos(a + bend) * l, fx = kx + side * sin(a - bend * 0.6) * l, fy = ky + cos(a - bend * 0.6) * l;
    L(g, `M${-side * 3.4} -19 L${-side * 4} -3`, c, w); P(g, `M${-side * 4 - 3.4} -4.4 H${-side * 4 + 3.4} L${-side * 4 + 4} 0.6 H${-side * 4 - 4}Z`, shoe); L(g, `M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`, c, w); g.save(); g.translate(fx, fy); g.rotate(-side * (a - 0.1)); P(g, 'M-3.2 -1.6 H3.2 L2.6 5 C1 6.6 -1 6.6 -2.6 5Z', shoe); g.restore();
  }
  function face(g, i, y) {
    const [s, d] = SKIN[i]; P(g, `M-7.6 ${y - 1} C-8 ${y + 5.6} -4 ${y + 8.4} 0 ${y + 8.4} C4 ${y + 8.4} 8 ${y + 5.6} 7.6 ${y - 1} C7 ${y - 9.4} -7 ${y - 9.4} -7.6 ${y - 1}Z`, s, [[`M-9 ${y + 4} C-4 ${y + 7.6} 4 ${y + 7.6} 9 ${y + 4} V${y + 10} H-9Z`, d]]);
    for (const k of [-1, 1]) { oval(g, k * 3, y, 1.7, 2, '#fffdf6'); oval(g, k * 3, y + 0.3, 1.1, 1.4, INK); L(g, `M${k * 1.4} ${y - 3} Q${k * 3} ${y - 4.4} ${k * 5} ${y - 3}`, HAIR[i], 1.1); oval(g, k * 5, y + 3, 1.4, 0.9, '#e8806c90'); } P(g, `M-2.8 ${y + 3.6} Q0 ${y + 4.4} 2.8 ${y + 3.6} Q0 ${y + 7.4} -2.8 ${y + 3.6}Z`, '#fffdf6', [[`M-3 ${y + 3.6} Q0 ${y + 4.6} 3 ${y + 3.6}`, '#a8203c', 1.2]]);
  }
  function girl(g, i, side, u) {
    const [s] = SKIN[i], c = [['#e0457f', '#8a1d50'], 0, ['#2fa7a4', '#17595f'], 0, ['#e0457f', '#8a1d50']][i]; for (const a of [-1.25, 1.25, -0.8, 0.8, -0.36, 0.36]) plume(g, 0, -22, a, 25 - abs(a) * 2, '#fbe3ea', '#e09ab4', 5.4);
    limbs(g, side, u, s, '#ffe2a0', 4.2); P(g, 'M-6.6 -36 C-6 -30 -4.6 -29 -5 -26 C-7.6 -22 -7.6 -18 -6 -16.4 C-2 -14.6 2 -14.6 6 -16.4 C7.6 -18 7.6 -22 5 -26 C4.6 -29 6 -30 6.6 -36 C3 -33.6 -3 -33.6 -6.6 -36Z', grad(g, -6, -36, 6, -16, c[0], c[1]), [['M-8 -20 Q0 -15 8 -20', PALE, 1.8], ['M0 -34 V-18 M-3.6 -31 l1 3 M3.6 -31 l-1 3', G, 1.2]]);
    P(g, 'M-6.4 -36 C-3 -39 3 -39 6.4 -36 C3 -33.4 -3 -33.4 -6.4 -36Z', s); for (const k of [-1, 1]) { const Y1 = -43 - u * 3; L(g, `M${k * 6} -35.6 L${k * 12} -35 L${k * 16.4} ${Y1}`, s, 3.4); L(g, `M${k * 15} ${Y1 + 4} L${k * 17.4} ${Y1 + 4.6}`, G, 2.2); oval(g, k * 17, Y1 - 1, 2.2, 2.2, s); }
    for (const a of [-0.62, 0.62, -0.3, 0.3, 0]) plume(g, 0, -53, a, 19 - abs(a) * 6, c[0], c[1], 3.7); P(g, 'M-8.6 -46 C-9.6 -55 -5 -58 0 -58 C5 -58 9.6 -55 8.6 -46 C9 -42 7 -41 6 -42 H-6 C-7 -41 -9 -42 -8.6 -46Z', HAIR[i]); face(g, i, -46.6); P(g, 'M-8.4 -50.4 C-5 -54 5 -54 8.4 -50.4 L6 -55.4 L3.4 -53.8 L0 -59 L-3.4 -53.8 L-6 -55.4Z', G, [['M-7 -51.4 C-4 -53.8 4 -53.8 7 -51.4', '#fffbe0', 1]]); oval(g, 0, -55, 1.5, 1.5, '#e0304f');
  }
  function gent(g, i, side, u) {
    const [s] = SKIN[i], N = ['#4f63b0', '#2a3670']; limbs(g, side, u, '#33417f', '#fff6e2', 5); for (const k of [-1, 1]) P(g, `M${k * 2} -26 L${k * 9} -24 L${k * (10 + u * 3)} -9 L${k * 4} -14Z`, '#2a3670'); P(g, 'M-8 -36 C-9 -28 -7.6 -22 -7 -17 C-3 -15 3 -15 7 -17 C7.6 -22 9 -28 8 -36 C4 -39 -4 -39 -8 -36Z', grad(g, -8, 0, 8, 0, N[0], N[1]), [['M-3.8 -39 H3.8 L2.6 -20 L0 -17 L-2.6 -20Z', '#fffaf0'], ['M-5 -38 L-2.4 -21 M5 -38 L2.4 -21', G, 1.4], ['M0 -30 v0.1 M0 -25 v0.1', G, 1.8]]);
    const Y1 = -43 - u * 3; for (const k of [-1, 1]) { L(g, `M${k * 7.4} -34.6 L${k * 13} -34 L${k * 16.6} ${Y1}`, N[k > 0 ? 1 : 0], 4.4); L(g, `M${k * 15} ${Y1 + 2.4} L${k * 18} ${Y1 + 3}`, '#fffaf0', 2); oval(g, k * 17, Y1 - 1.4, 2.5, 2.5, '#fffaf0'); } L(g, `M${17 - side * 0} ${Y1 + 8} L${21} ${Y1 - 18}`, '#fbe7b2', 2); oval(g, 21.2, Y1 - 19, 2.2, 2.2, G);
    P(g, 'M0 -36.4 L-4.6 -39 V-34Z M0 -36.4 L4.6 -39 V-34Z', '#e0304f'); P(g, 'M-8 -45 C-9 -54 9 -54 8 -45Z', HAIR[i]); face(g, i, -46); P(g, 'M-7 -52 L-7.8 -68 C-4 -70 4 -70 7.8 -68 L7 -52Z', grad(g, -8, 0, 8, 0, '#6a7fd0', '#3a4a94', '#2a3670'), [['M-8 -55 H8', '#e0304f', 3.6]]); P(g, 'M-12.6 -53.4 C-6 -50 6 -50 12.6 -53.4 C11 -49 5 -48.4 0 -48.4 C-5 -48.4 -11 -49 -12.6 -53.4Z', '#4f63b0', [['M-12 -52.6 C-6 -49.6 6 -49.6 12 -52.6', '#a9b8ee', 1]]);
  }
  const FRAMES = 5, one = (g, i, side, n, x, y) => { const u = n / (FRAMES - 1); put(g, `mdance${i}${n ? side : 0}${n}`, x, y, -34, -84, 68, 90, k => (i % 2 ? gent : girl)(k, i, side, u), 0.95); };
  function dancer(g, i, x, y, hop, step) { const n = round(hop * (FRAMES - 1)), side = (step % 2 + 2) % 2 ? -1 : 1, up = hop * 3; oval(g, x, y + 6, 12 - hop * 2, 5, '#00000058'); one(g, i, side, n, x, y + 6 - up); }
  // A tall velvet leg at the edge of the stage; the chorus waits between two of them.
  const leg = g => { part(g, 'M-6 -92 H12 C14 -60 10 -30 13 0 C8 3 0 3 -6 1Z', grad(g, -6, 0, 13, 0, '#5d1022', '#c23a52', '#7c1a2c', '#a3233a'), [['M1 -92 C2 -60 -1 -30 1 4 M7.4 -92 C8 -60 5 -30 7 4', '#3d081590', 1.8], ['M4 -92 C5 -60 2 -30 4 4', '#e8788670', 1.2], ['M-8 -3 C0 0 8 0 15 -3', G, 3.4]], 0); P(g, 'M-6 -95 H13.6 V-88 C11 -84 7 -84 4.4 -88 C2 -84 -2 -84 -6 -88Z', '#8d1c33', [['M-6 -88 C-2 -84 2 -84 4.4 -88 C7 -84 11 -84 13.6 -88', G, 2], ['M-6 -94.4 H14', G, 2.6]]); };

  // ---- the grand stairs, from the top left corner of their 168 by 24 on the floor
  function steps(g) {
    const w = 168, tiers = [[0, 11, 13], [20, 4, 8], [40, 3, 7]]; let y = 24; const rows = []; for (const [inset, deep, rise] of tiers) { rows.push([inset, y - rise, rise, deep]); y -= rise + deep; } for (const x of [20, 60, 108, 148]) { oval(g, x, 25, 4.6, 4.6, '#2c1a20'); oval(g, x, 25, 2.2, 2.2, G); }
    for (const [q, top, rise, deep] of rows.slice().reverse()) {
      box(g, q, top - deep, w - q * 2, deep + rise, 2, '#8d5f2a'); box(g, q, top - deep, w - q * 2, deep + 1, 2, grad(g, 0, top - deep, 0, top, '#fffdf4', '#e8d9b8')); box(g, q + 1, top, w - q * 2 - 2, rise, 1, grad(g, 0, top, 0, top + rise, '#f6ead0', '#c9ac74')); g.fillStyle = gold(g, q, 0, w - q, 0); g.fillRect(q, top - 1, w - q * 2, 2.6); g.fillRect(q, top + rise - 1.6, w - q * 2, 1.6);
      for (let x = q + 8; x < w - q - 4; x += 10) if (abs(x - 84) > 22) { oval(g, x, top + rise * 0.54, 2.5, 2.5, '#8d5f2a'); oval(g, x, top + rise * 0.5, 1.9, 1.9, '#fff3c4'); }
    }
    for (const [i, [, top, rise, deep]] of rows.entries()) { const a = 21 - i * 3.4, b = 21 - (i + 1) * 3.4; P(g, `M${84 - b} ${top - deep} H${84 + b} L${84 + a} ${top} H${84 - a}Z`, '#b02a45'); box(g, 84 - a, top, a * 2, rise, 0, grad(g, 0, top, 0, top + rise, '#8d1c33', '#5d1022')); for (const k of [-1, 1]) L(g, `M${84 + k * (b - 1.4)} ${top - deep} L${84 + k * (a - 1.4)} ${top} V${top + rise}`, G, 1.4); L(g, `M${84 - a + 3} ${top} H${84 + a - 3}`, '#e06a7c', 1.2); }
    for (const [q, top, , deep] of rows) for (const k of [0, 1]) { const x = k ? w - q - 7 : q + 7, y0 = top - deep * 0.5; box(g, x - 1.8, y0 - 7, 3.6, 7, 1, gold(g, x - 2, 0, x + 2, 0)); box(g, x - 3.4, y0 - 1.8, 6.8, 2.4, 1, G); oval(g, x, y0 - 10.4, 4.4, 4.4, '#fff3cf'); }
const T = rows[2][1] - 3; for (const k of [-1, 1]) for (const [a, l] of [[1.25, 13], [0.85, 11]]) plume(g, 84 + k * 13, T + 1, k * a, l, '#fffaf0', '#d8c2a0', 3.6); P(g, `M66 ${T + 1} C68 ${T - 14} 100 ${T - 14} 102 ${T + 1}Z`, gold(g, 66, 0, 102, 0)); fan(g, 84, T + 1, 9.4, '#6b431b', 1.1, 7);
  }

  // ---- the star's lift. n: 0 standing, 12 flush with the floor
  const LEVELS = 12;
  function podium(g, n) {
    const up = 1 - n / LEVELS; if (!n || up > 0) for (const [r, y, h] of [[25, 14 * up, 7 * up], [18.5, 7 * up, 5 * up]]) {
      const b = r * mix(0.98, 0.6, up); g.fillStyle = grad(g, -r, 0, r, 0, '#8d5f2a', PALE, '#d9a856', '#a87434', '#6b431b'); g.beginPath(); g.ellipse(0, y, r, b, 0, 0, PI); g.lineTo(-r, y - h); g.ellipse(0, y - h, r, b, 0, PI, 0, true); g.lineTo(r, y); g.fill(); if (h > 3) for (let i = 1; i < 12; i++) { const a = PI * i / 12, x = cos(a) * r, yy = y + sin(a) * b; L(g, `M${x} ${yy - 1.4} V${yy - h + 2}`, '#6b431b80', 1); if (i % 2) oval(g, x, yy - h * 0.5, 1.5, 1.7, '#fff3c4'); }
      oval(g, 0, y - h, r, b, PALE); oval(g, 0, y - h, r - 1.6, b - 1.2, G); oval(g, 0, y - h, r - 3.2, b - 2.4, r > 20 ? '#7c1a2c' : '#fff6e2'); if (r < 20) { ring(g, 0, y - h, r - 5.4, b - 4, '#c8964a', 1); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(g, `M${cos(a) * 4} ${y - h + sin(a) * 2.6} L${cos(a) * 11} ${y - h + sin(a) * 7}`, '#d9a856', 1.2); } }
    }
  }
  const disc = g => { oval(g, 0, 0, 27, 27, INK); g.strokeStyle = gold(g, -26, -26, 26, 26); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); oval(g, 0, 0, 21.6, 21.6, '#4a2a40'); for (let i = 0; i < 16; i++) { const a = i * PI / 8; g.fillStyle = i % 2 ? '#7d5266' : '#69425a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 20.6, a, a + PI / 8); g.fill(); } ring(g, 0, 0, 20.6, 20.6, '#1c101970', 1); ring(g, 0, 0, 14, 14, '#e3b76890', 1.2); };
  const four = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const bulb0 = g => { oval(g, 0, 0, 5.6, 5.6, INK); oval(g, 0, 0, 4.4, 4.4, '#a87434'); oval(g, 0, 0, 3, 3, '#3a2230'); }, bulb1 = g => { soft(g, 0, 0, 20, [[0, '#ffd98ac0'], [0.4, '#ffc46050'], [1, '#ffc46000']]); oval(g, 0, 0, 7, 7, INK); oval(g, 0, 0, 5.8, 5.8, G); oval(g, 0, 0, 4.4, 4.4, '#fffbe6'); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(g, `M${cos(a) * 8.6} ${sin(a) * 8.6} L${cos(a) * 11.4} ${sin(a) * 11.4}`, '#ffe9a8', 1.6); } };
  const seen = new WeakMap(), tookAt = S => { if (!S.got) return null; if (!seen.has(S)) seen.set(S, S.beat < S.E ? S.beat : S.E - 1); return seen.get(S); };
  const litAt = (beat, k) => { const q = ((beat % 16) + 16) % 16; return beat < 0 ? 0 : smooth((q - 4 - k) / 0.6) * (1 - smooth((q - 15 + k) / 0.7)); };
  const lit = (S, k) => { const at = tookAt(S); return at === null ? litAt(S.beat, k) : mix(litAt(at, k), 1, smooth(S.beat - at)); };
  const warmth = (S, v) => S.E === null ? 0 : v.waiting ? 0.3 * smooth((S.beat - tookAt(S)) / max(0.6, S.E - tookAt(S))) : 0.3 + 0.7 * smooth((S.beat - S.E) / 2.5);

  // ---- the encore's light and paper
  const beams = g => { for (const [x, to, w] of [[60, 120, 74], [180, 180, 100], [300, 240, 74], [120, 40, 54], [240, 320, 54]]) { g.fillStyle = grad(g, 0, -50, 0, H, '#ffcf7a50', '#ffb85a26', '#ffb85a0a'); g.beginPath(); g.moveTo(x - 9, -50); g.lineTo(x + 9, -50); g.lineTo(to + w, H); g.lineTo(to - w, H); g.fill(); } soft(g, 180, 284, 230, [[0, '#ffc87048'], [0.6, '#ffb85a1c'], [1, '#ffb85a00']]); };
  const full = g => { g.globalAlpha = 0.62; beams(g); }; // settled: already at its strength, so it copies faster
  const bits = Array.from({ length: 26 }, (_, i) => { const n = q => { const s = sin((i + 1) * q) * 43758.5453; return s - floor(s); }; return { x: n(12.9), y: n(78.2), v: 15 + n(37.7) * 12, s: n(5.3), c: ['#ffe08a', '#d9a03c', '#fff3cf'][i % 3] }; });
  function paper(g, a, t, still) { if (a < 0.02) return; g.save(); g.globalAlpha = a * 0.9; const m = g.getTransform(); for (const [i, b] of bits.entries()) { const y = still ? b.y * H : (b.y * 640 + t * b.v) % 640 - 60, x = still ? b.x * W : ((b.x * W + sin(t * 0.5 + i) * 15) + W) % W, q = max(0.18, still ? 0.8 : abs(cos(t * 1.1 + i * 2))), n = b.s * 3 + (still ? 0 : sin(t * 0.6 + i) * 0.5), c = cos(n), z = sin(n); g.setTransform(m); g.transform(c * q, z * q, -z, c, x, y); g.fillStyle = b.c; g.fillRect(-2, -3.2, 4, 6.4); } g.setTransform(m); g.restore(); }

  // ---- each moment
  let cur = null, jobs = [], scrap = null;
  // The chorus's steps are inked one a frame during the drum roll, so none is new in the middle of the dance.
  function warm(g) { const m = g.getTransform(), id = m.a.toFixed(2); if (warm.id !== id) { warm.id = id; jobs = []; for (let i = 0; i < 5; i++) for (let n = 0; n < FRAMES; n++) for (const s of n ? [1, -1] : [1]) jobs.push(k => one(k, i, s, n, 0, 0)); for (let n = 0; n <= LEVELS; n++) jobs.push(k => put(k, 'mlift' + n, 0, 0, -30, -30, 60, 66, q => podium(q, n), 0.9)); } if (warm.kept !== kept) { warm.kept = kept; jobs.unshift(k => pic(k, 'mbeams1', 0, 0, W, H, full), k => pic(k, 'mbeams', 0, 0, W, H, beams)); jobs.push(k => pic(k, 'mband', ...PATH, band)); } const j = jobs.pop(); if (j) { scrap = scrap || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); j(scrap); } }
  function under(g, run, t, still) {
    const F = run.floor, S = F.musical, v = root.Musical.view(F), w = warmth(S, v), hangs = v.lamps.map(o => hang(F, o)); cur = { v, t, still, w, F }; fit(g); warm(g); g.save(); g.setLineDash([]);
    if (w >= 1) lay(g, 1, 'mbeams1', 0, 0, 0, 0, W, H, full); else lay(g, w * 0.62, 'mbeams', 0, 0, 0, 0, W, H, beams);
    // where the next line comes on
    if (v.line.soon > 0) { const a = smooth(v.line.soon * 2.4) * (1 - smooth(v.line.soon * 5 - 4)); lay(g, a, 'mcomes', v.line.next > 0 ? 0 : W, 218, 0, -20, 100, 40, k => { for (let i = 0; i < 3; i++) { const d = chev(32 + i * 20, 0, 9, 9, 1); L(k, d, INK, 3.4); P(k, d, ['#ffc4d6', '#ffc4d6c0', '#ffc4d680'][i]); } }, { k: 1, ky: 1, flip: v.line.next > 0 ? 1 : -1 }); }
    // where the stairs will stand
    const s = v.stairs, go = S.beat < 0 ? 0 : s.moving ? 1 - smooth((S.beat % 16) / 1.4) : smooth(s.soon * 1.6); if (go > 0.01) { const to = s.moving ? (s.way > 0 ? 52 : 140) : s.to, way = to > 96 ? 1 : -1; lay(g, go, 'mgoes', way > 0 ? to : to + 168, 334, -6, -6, 180, 36, k => { k.fillStyle = '#ffb14d3c'; k.beginPath(); k.roundRect(0, 0, 168, 24, 4); k.fill(); k.lineCap = 'round'; for (const [c, z] of [[INK, 5], [CREAM, 2.6]]) { k.strokeStyle = c; k.lineWidth = z; k.setLineDash([9, 7]); k.beginPath(); k.roundRect(0, 0, 168, 24, 4); k.stroke(); } k.setLineDash([]); for (let i = 0; i < 3; i++) { const d = chev(92 + i * 23, 12, 9, 8, 1); L(k, d, INK, 3.4); P(k, d, '#ffe2a4'); } }, { flip: way, ky: 1 }); }
    // the lift: ring, lamps and, when it is down, the way in
    const l = v.lift; four.forEach(([a, b], k) => { const on = lit(S, k), x = l.x + a * 25, y = l.y + b * 25; lay(g, on, 'mbulb1', x, y, -22, -22, 44, 44, bulb1, { k: 0.75 + 0.25 * on }); });
    if (!l.got) lay(g, smooth(l.down * 4 - 3), 'min', l.x, l.y, -50, -50, 100, 100, k => { for (let i = 0; i < 4; i++) { k.save(); k.rotate(i * PI / 2); const d = 'M-6 -44 L0 -37 L6 -44 V-39 L0 -32 L-6 -39Z'; L(k, d, INK, 3.4); P(k, d, CREAM); k.restore(); } });
    // the chandeliers' paths, light and shadows
    v.lamps.forEach((o, i) => {
      const q = hangs[i], on = o.u < 1 ? 1 - smooth(o.u / 0.62) : 0, a = max(on, smooth(o.soon * 1.5)); lay(g, a, 'mband', 0, o.y, ...PATH, band); if (o.u < 1) path(g, o.y, o.way, on, 1); if (o.soon > 0) path(g, o.y, o.u < 1 ? -o.way : o.way, 1, o.soon * 1.25);
      lay(g, q.k * 0.62, 'mpool', q.x, o.y, -56, -56, 112, 112, pool, { light: true, ky: 0.8 }); lay(g, mix(0.3, 1, q.k), 'mdusk', q.x, o.y + 2, -30, -30, 60, 60, dusk, { k: mix(0.5, 1, q.k), ky: mix(0.3, 0.74, q.k) });
    });
    g.restore();
  }
  function draw(g, add, run, t, still) {
    const F = run.floor, S = F.musical, v = cur && cur.F === F ? cur.v : root.Musical.view(F), w = warmth(S, v), l = v.lift, n = round(l.down * LEVELS);
    if (n < LEVELS) add(l.y + 7.9, () => put(g, 'mlift' + n, l.x, l.y, -30, -30, 60, 66, k => podium(k, n), 0.9)); // just before the star, so the star stands on it
    // the wings, and whoever is in them
    for (const y of [209, 243]) add(y, () => { for (const k of [1, -1]) { g.save(); if (k < 0) { g.translate(W, 0); g.scale(-1, 1); } if (y < 220) { g.translate(0, y); g.scale(0.72, 1); g.translate(0, -y); } put(g, 'mleg', 0, y, -8, -98, 24, 103, leg, 1); g.restore(); } });
    const edge = f => { g.save(); g.beginPath(); g.rect(-1, 0, W + 2, H); g.clip(); f(); g.restore(); }, hop = v.line.hop;
    for (const d of v.line.dancers) if (d.x > -30 && d.x < W + 30) add(d.y + 2, () => { const f = () => dancer(g, d.i, d.x, d.y, hop, v.line.step + d.i); d.x < 32 || d.x > W - 32 ? edge(f) : f(); });
    if (v.line.soon > 0) { const u = v.line.soon, out = smooth(u * 2.5) * (1 - smooth(u * 5 - 4)), q = v.line.next; for (const i of [1, 0]) add(218 + (i ? -0.1 : 0), () => edge(() => dancer(g, i, q > 0 ? -16 + out * (i ? 12 : 34) : W + 16 - out * (i ? 12 : 34), 218 - i * 5, 0, 0))); }
    v.lamps.forEach((o, i) => {
      const q = hang(F, o), y = o.y - q.h, tilt = -(q.x - 180) / 118 * mix(0.1, 0.17, q.k) - o.way * q.lean * 0.12 + (still || o.u < 1 ? 0 : sin(t * 1.7 + i * 2) * 0.012), near = smooth((hypot(run.x - q.x, (run.y - 22 - y) * 0.8) - 26) / 34), a = mix(mix(0.25, i ? 0.94 : mix(0.5, 0.94, smooth(o.soon * 1.5)), near), 1, q.k), k = mix(0.86, 1.06, q.k);
      add(q.h < 62 ? o.y + 4 : H + 0.4, () => { g.save(); g.translate(q.x, y); lay(g, a * (0.26 + 0.2 * q.k + 0.16 * w), 'maura', 0, -4, -60, -60, 120, 120, aura, { light: true }); g.globalAlpha = a; g.rotate(tilt); g.scale(k, k); g.save(); g.translate(0, -35); g.rotate(tilt * -0.4); g.drawImage(pic(g, 'mchain', -8, -112, 16, 114, chain), -8, -112, 16, 114); g.restore(); put(g, 'mlustre', 0, 0, -34, -42, 68, 82, lustre, 1, null, k => { for (const [x, y] of [[-26, -10], [-14, -6], [0, -4.4], [14, -6], [26, -10], [-13, -20], [-5, -17], [5, -17], [13, -20]]) glow(k, x, y, 8, '255,214,130', 0.55); }); g.restore(); });
    });
    if (w > 0.3) add(H + 1, () => paper(g, (w - 0.3) / 0.7, t, still));
  }
  function stairs(g, b, t) {
    const c = cur || { v: { stairs: { soon: 0 } } }, soon = c.still ? 0 : c.v.stairs.soon || 0, x = b.x + (soon ? sin(t * 26) * 0.9 * smooth(soon) : 0);
    if (soon) { g.save(); g.translate(x - b.x, 0); } put(g, 'mstairs', b.x, b.y, -10, -76, 188, 116, steps, 1, k => { for (const [e, a] of [[5, '2a'], [2, '50']]) { k.fillStyle = '#04090f' + a; k.beginPath(); k.roundRect(-e, 4, 168 + e * 2, 25 + e, 6); k.fill(); } }, k => { for (const [X, Y1] of [[7, -4.9], [161, -4.9], [27, -20.4], [141, -20.4], [47, -30.9], [121, -30.9]]) { oval(k, X, Y1, 4.2, 4.2, '#ffe9b0'); oval(k, X - 0.4, Y1 - 0.4, 2.9, 2.9, '#fffbe6'); } }); if (soon) g.restore();
    lay(g, 0.2 + 0.25 * (c.w || 0), 'mgleam', b.x + 84, b.y - 8, -90, -46, 180, 80, k => { for (const [X, Y1] of [[-77, -12], [77, -12], [-57, -23], [57, -23], [-37, -33], [37, -33]]) soft(k, X, Y1 + 8, 22, [[0, '#ffdf9ab0'], [1, '#ffcf7a00']]); });
  }

  // ---- into the theatre, beside whatever is there already
  function join(P0) {
    const p = P0 && P0.theatre; if (!p || p.musical) return; const was = { floor: p.floor, wall: p.wall, under: p.under, draw: p.draw, lit: p.lit }, on = F => F.musical && root.Musical; p.musical = true;
    p.floor = function (g, F) { on(F) ? stage(g, F) : was.floor.call(this, g, F); }; p.wall = function (g, F) { on(F) ? wall(g, F) : was.wall.call(this, g, F); };
    p.under = function (g, run, ...a) { if (was.under) was.under.call(this, g, run, ...a); if (on(run.floor)) under(g, run, ...a); }; p.draw = function (g, add, run, ...a) { if (was.draw) was.draw.call(this, g, add, run, ...a); if (on(run.floor)) draw(g, add, run, ...a); };
    p.lit = function (F, run) { const more = was.lit ? was.lit.call(this, F, run) : []; if (!on(F)) return more; const v = root.Musical.view(F); return [...more, { x: v.lift.x, y: v.lift.y, r: 62 }, { x: v.stairs.x + 84, y: v.stairs.y - 4, r: 104 }, ...v.lamps.filter(o => o.low > 0.05).map(o => ({ x: o.x, y: o.y - 16, r: 40 + 20 * o.low }))]; };
    p.blocks.mstairs = stairs; p.blocks.mlift = () => {}; // the podium is sorted in draw(), just behind the star
  }
  const worlds = root.Worlds; if (worlds) root.Worlds = P0 => { worlds(P0); join(P0); }; join(root.Scenery.PLACES);
  root.MusicalArt = { join, hang, stage, wall, lustre, girl, gent, steps, podium };
})(globalThis);
