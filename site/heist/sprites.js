// Characters, seen from slightly above. Every function draws at 0,0 = the feet. Original designs, shapes only.
(function (root) {
  const INK = '#1d1426';
  let flat = false; const dim = c => flat && c.length === 9 && c.startsWith('#000000'); // painted pieces bring their own shadows
  const oval = (g, x, y, rx, ry, c, a = 0) => { if (dim(c)) return; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, 7); g.fill(); };
  const box = (g, x, y, w, h, r, c) => { if (dim(c)) return; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  // path('M x y L x y Q cx cy x y Z') without the cost of parsing SVG strings every frame
  const shape = (g, c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.closePath(); g.fill(); };
  const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.stroke(); };
  const eyes = (g, face, y, gap, c = '#fff', pupil = INK, r = 1.9) => { if (face === 'up') return; const xs = face === 'side' ? [gap * 0.55, gap * 1.75] : [-gap, gap]; for (const x of xs) { oval(g, x, y, r, r * 1.15, c); oval(g, x + (face === 'side' ? 0.7 : 0), y + 0.2, r * 0.5, r * 0.65, pupil); } };

  const LOOK = {
    magpie: {
      stride: 9, step: 3, lift: 5, // hops
      bag(g, s) { oval(g, 0, 0, s, s * 1.02, '#4d6f8f'); oval(g, -s * 0.25, -s * 0.25, s * 0.6, s * 0.55, '#6d92b3'); box(g, -s * 0.1, s * 0.05, s * 0.6, s * 0.5, 1, '#e8c34a'); line(g, '#2f4a63', 1, [[-s * 0.1, s * 0.05], [s * 0.5, s * 0.55]]); shape(g, '#4d6f8f', [[-s * 0.35, -s * 0.85], [s * 0.35, -s * 0.85], [s * 0.5, -s * 1.35], [-s * 0.5, -s * 1.35]]); line(g, '#e8c34a', 1.6, [[-s * 0.4, -s * 0.9], [s * 0.4, -s * 0.9]]); },
      draw(g, p) {
        const { face, a, b, t } = p, sway = Math.sin(t * 7) * 1.5 * (0.3 + p.m);
        const tail = () => { if (face === 'side') { shape(g, '#14283f', [[-5, -20], [-16, -12, -25, -6 + sway], [-21, -3 + sway], [-13, -7, -4, -9]]); shape(g, '#1f8f93', [[-5, -16], [-14, -9, -21, -3 + sway], [-16, -1 + sway], [-9, -5, -3, -8]]); } else for (const k of [-1, 1]) { shape(g, '#14283f', [[k * 5, -18], [k * 15, -10, k * 15 + sway, 0], [k * 9 + sway, 1], [k * 8, -6, k * 2, -8]]); line(g, '#1f8f93', 1.6, [[k * 8, -11], [k * 12, -6, k * 12 + sway, -1]]); } };
        if (face !== 'up') tail();
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 4 : k * 4.2, y = -Math.max(0, face === 'side' ? 0 : l) * 2.5; line(g, INK, 3, [[x * 0.6, -8], [x, -2 + y]]); oval(g, x + (face === 'side' ? 2 : 0), -1 + y, 4, 2.4, '#e8a21c'); }
        oval(g, 0, -15, 10.5, 11, '#1b2f49'); if (face !== 'up') oval(g, face === 'side' ? 4 : 0, -13.5, face === 'side' ? 5.5 : 6.5, 8.5, '#f7f3ea');
        shape(g, '#f0b92c', face === 'up' ? [[-9.5, -19], [9, -11], [8, -7.5], [-10, -15]] : [[9.5, -20], [-9.5, -11], [-8, -7.5], [10.5, -16]]);
        if (face === 'up') tail();
        for (const k of face === 'side' ? [1] : [-1, 1]) line(g, '#1b2f49', 4.5, [[k * 8, -20], [k * 12.5, -16 + k * a * 2, k * 11, -11 + k * a * 2]]);
        oval(g, 0, -31, 10, 9.5, face === 'up' ? '#1b2f49' : '#e7a57c');
        if (face !== 'up') { shape(g, '#1b2f49', [[-10.5, -31], [-10, -42, 0, -41.5], [10, -42, 10.5, -31], [6, -36.5, 0, -35.5], [-6, -36.5, -10.5, -31]]); box(g, face === 'side' ? -3 : -9, -34, face === 'side' ? 13 : 18, 6, 3, '#1f8f93'); eyes(g, face, -31, 3.7); oval(g, face === 'side' ? 6 : 0, -25.6, 2.2, 0.9, '#a8513d'); }
        shape(g, '#1b2f49', [[-3, -40], [-9, -49, -3, -51 + sway], [0, -47], [3, -53, 8, -49 + sway], [6, -44, 3, -40]]); shape(g, '#f7f3ea', [[-1.5, -40], [-1, -46, 1, -47], [2, -43, 1.5, -40]]);
      }
    },
    velvet: {
      stride: 5, step: 5, lift: 1.2, // glides
      bag(g, s) { box(g, -s * 1.15, -s * 0.72, s * 2.3, s * 1.5, s * 0.6, '#7d3aa0'); box(g, -s * 1.0, -s * 0.6, s * 2, s * 0.6, s * 0.3, '#9d57c2'); for (const k of [-0.55, 0.55]) line(g, '#5c2579', 1.2, [[s * k, -s * 0.68], [s * k, s * 0.72]]); line(g, '#f1cf73', 1.6, [[-s * 0.55, -s * 0.7], [0, -s * 1.7, s * 0.55, -s * 0.7]]); oval(g, 0, -s * 0.2, 2, 2, '#f1cf73'); },
      draw(g, p) {
        const { face, a, b, t } = p, sw = Math.sin(t * 5) * 2.2 * (0.35 + p.m), hip = Math.sin(t * 5) * 0.9 * p.m;
        const hair = () => { if (face === 'side') shape(g, '#e9e4f4', [[-3, -47], [-15, -46, -17 - sw, -31], [-16 - sw, -24], [-10, -29, -7, -36]]); else shape(g, '#e9e4f4', [[5, -48], [18, -45, 15 + sw, -27], [11 + sw, -22], [10, -32, 4, -38]]); };
        if (face !== 'up') hair();
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 5 : k * 3.4, y = -Math.max(0, face === 'side' ? 0 : l) * 1.5; shape(g, '#4b1d5e', [[-3 + hip, -17], [3 + hip, -17], [x + 4, -2 + y], [x - 3, -2 + y]]); box(g, x - 2.5, -2.6 + y, 7, 2.6, 1.2, '#f1cf73'); }
        shape(g, '#7b2f8f', [[-9, -30], [9, -30], [6, -23, 4 + hip, -20], [7.5 + hip, -13], [-7.5 + hip, -13], [-4 + hip, -20], [-6, -23, -9, -30]]);
        if (face !== 'up') { shape(g, '#f39ac0', face === 'side' ? [[2, -30], [8, -30], [6, -21]] : [[-5, -30.5], [5, -30.5], [0, -20]]); shape(g, '#fff4f8', face === 'side' ? [[4.5, -30], [7.5, -30], [6, -24]] : [[-2.4, -30.5], [2.4, -30.5], [0, -24.5]]); }
        for (const k of face === 'side' ? [1] : [-1, 1]) { line(g, '#7b2f8f', 3.8, [[k * 8, -28], [k * 11.5, -23, k * (9.5 - a), -18]]); oval(g, k * (9.5 - a), -17, 2.2, 2.2, '#fff4f8'); }
        oval(g, 0, -38, 8, 9, face === 'up' ? '#e9e4f4' : '#8d5638');
        if (face !== 'up') { shape(g, '#e9e4f4', [[-8.5, -37], [-10, -49, 1, -49.5], [10, -49, 8.5, -38], [6, -44, -1, -43.5], [-6, -43, -8.5, -37]]); shape(g, '#f1cf73', face === 'side' ? [[-1, -40.5], [10, -41.5], [8, -35.5], [1, -35.5]] : [[-9.5, -41.5], [0, -39.6], [9.5, -41.5], [6.5, -35.2], [1, -36.8], [-1, -36.8], [-6.5, -35.2]]); eyes(g, face, -38, 3.5, '#fff', '#4b1d5e', 1.7); oval(g, face === 'side' ? 5 : 0, -32.4, 1.9, 0.9, '#e0506f'); }
        oval(g, face === 'side' ? -4 : 3, -50, 6.2, 5, '#e9e4f4'); line(g, '#c9bfe0', 1.1, [[face === 'side' ? -8 : -1, -51], [face === 'side' ? -4 : 3, -54, face === 'side' ? 0 : 7, -50]]); if (face === 'up') hair();
      }
    },
    pocket: {
      stride: 15, step: 5, lift: 1.8, // scurries
      bag(g, s) { box(g, -s * 0.85, -s * 1.35, s * 1.7, s * 2.25, s * 0.5, '#5d7a35'); box(g, -s * 0.72, -s * 1.2, s * 1.44, s * 0.8, s * 0.35, '#7d9c4a'); box(g, -s * 0.55, -s * 0.15, s * 1.1, s * 0.75, 2, '#4a6329'); box(g, -s, -s * 1.75, s * 2, s * 0.55, s * 0.27, '#d9623f'); line(g, '#f4e3bd', 1.2, [[-s * 0.5, -s * 1.74], [-s * 0.5, -s * 1.22]]); line(g, '#f4e3bd', 1.2, [[s * 0.5, -s * 1.74], [s * 0.5, -s * 1.22]]); oval(g, 0, s * 0.15, 1.6, 1.6, '#f4e3bd'); },
      draw(g, p) {
        const { face, a, b, t } = p, w = k => Math.sin(t * 9 - k) * (1 + 3 * p.m);
        const scarf = () => { const d = face === 'side' ? -1 : 0.75, far = 10 + 9 * p.m; for (const [o, c] of [[0, '#d95a17'], [4, '#f58a2c']]) shape(g, c, [[d * 5, -21 + o * 0.4], [d * (far * 0.6), -21 + w(1) + o, d * far, -15 + w(2) + o], [d * (far - 1), -9 + w(2) + o], [d * (far * 0.6), -13 + w(1) + o, d * 4, -15 + o * 0.4]]); };
        if (face !== 'up') scarf();
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 5 : k * 3.8, y = -Math.max(0, face === 'side' ? 0 : l) * 3; line(g, '#3a4a7a', 3.6, [[x * 0.5, -7], [x, -2.5 + y]]); oval(g, x + (face === 'side' ? 1.5 : 0), -1.4 + y, 4, 2.6, '#f7f3ea'); }
        box(g, -8, -18, 16, 13, 5, '#3f5fa8'); if (face !== 'up') { box(g, -4 + (face === 'side' ? 2 : 0), -13, 8, 6.5, 2, '#5b7fd0'); }
        for (const k of face === 'side' ? [1] : [-1, 1]) line(g, '#5b7fd0', 4, [[k * 7, -15], [k * 10, -11 - k * a * 2]]);
        oval(g, 0, -29, 11.5, 10.5, face === 'up' ? '#c93d55' : '#f4c69a');
        if (face !== 'up') { eyes(g, face, -28.5, 4.4, '#fff', INK, 2.7); for (const x of face === 'side' ? [7] : [-7.5, 7.5]) oval(g, x, -24.5, 2, 1.2, '#ee8f78'); oval(g, face === 'side' ? 7.5 : 0, -26, 1.4, 1.1, '#d9875f'); }
        shape(g, '#c93d55', [[-12.5, -31], [-13, -43.5, 0, -43.5], [13, -43.5, 12.5, -31], [6, -34.5, 0, -34.5], [-6, -34.5, -12.5, -31]]); box(g, -12.8, -35, 25.6, 5, 2.5, '#f7dfc0'); oval(g, -2 - w(0) * 0.4, -46, 4.6, 4.4, '#f7dfc0');
        box(g, -11, -22.5, 22, 7.5, 3.7, '#f58a2c'); line(g, '#d95a17', 1.2, [[-8, -18], [0, -16.6, 8, -18.4]]); if (face === 'up') scarf();
      }
    },
    biscuit: {
      stride: 13, step: 5, lift: 3, // trots
      bag(g, s) { oval(g, 0, 0, s * 1.05, s, '#d8584a'); oval(g, -s * 0.2, -s * 0.25, s * 0.65, s * 0.55, '#ee7a68'); for (const [x, y] of [[0.3, 0.3], [-0.45, 0.35], [0.5, -0.3]]) oval(g, s * x, s * y, 1.6, 1.6, '#fff1dc'); line(g, '#8f2f27', 2, [[-s * 0.35, -s * 0.85], [0, -s * 1.35, s * 0.35, -s * 0.85]]); },
      draw(g, p) {
        const { face, a, b, t } = p, wag = Math.sin(t * 16) * 5, f = '#e0a458', d = '#b9772f', w = '#fff3df';
        const tail = () => line(g, f, 5, face === 'side' ? [[-6, -13], [-13, -16, -15, -24 + wag * 0.4]] : [[4, -12], [11, -15, 13 + wag, -24]]); if (face !== 'up') tail();
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 5 : k * 4.5, y = -Math.max(0, face === 'side' ? 0 : l) * 3; line(g, d, 5, [[x * 0.6, -9], [x, -3 + y]]); oval(g, x + (face === 'side' ? 2 : 0), -1.6 + y, 4.6, 2.8, w); }
        oval(g, 0, -16, 10, 11, f); if (face !== 'up') oval(g, face === 'side' ? 4 : 0, -14, 6, 8, w); for (const y of [-21, -15.5]) line(g, '#2f4a7a', 2.6, [[-9.5, y], [0, y + 3, 9.5, y]]);
        for (const k of face === 'side' ? [1] : [-1, 1]) { line(g, f, 5, [[k * 8, -20], [k * 12, -14 + k * a * 2]]); oval(g, k * 12, -12 + k * a * 2, 3, 3, w); }
        oval(g, 0, -32, 11.5, 10.5, f); const ear = Math.sin(t * 9) * 2 * p.m; for (const k of [-1, 1]) shape(g, d, [[k * 7, -41], [k * 17, -42 - ear, k * 16, -26 - ear], [k * 11, -25, k * 9, -34]]);
        if (face !== 'up') { const x = face === 'side' ? 5 : 0; box(g, -10, -37, 20 + (face === 'side' ? 1 : 0), 7, 3.4, INK); eyes(g, face, -33.5, 4, '#fff', INK, 2.3); oval(g, x, -26.5, 6.5, 4.8, w); oval(g, x + (face === 'side' ? 3 : 0), -29, 2.8, 2, INK); oval(g, x, -23, 1.8, 2.2 + Math.abs(ear) * 0.3, '#f06a7a'); }
        if (face === 'up') tail();
      }
    },
    nan: {
      stride: 9, step: 3, lift: 1.4, // shuffles
      bag(g, s) { shape(g, '#c25a8a', [[-s * 1.05, -s * 0.5], [s * 1.05, -s * 0.5], [s * 0.85, s * 0.95], [-s * 0.85, s * 0.95]]); for (let i = -1; i < 2; i++) shape(g, '#f0c0d4', [[i * s * 0.55, -s * 0.25], [i * s * 0.55 + s * 0.2, s * 0.15], [i * s * 0.55, s * 0.55], [i * s * 0.55 - s * 0.2, s * 0.15]]); box(g, -s * 1.1, -s * 0.72, s * 2.2, s * 0.32, 2, '#d9b45a'); line(g, '#8a5a2a', 2.2, [[-s * 0.5, -s * 0.7], [0, -s * 1.7, s * 0.5, -s * 0.7]]); },
      draw(g, p) {
        const { face, a, b, t } = p, x0 = face === 'side' ? 4 : 0;
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 4 : k * 4; line(g, '#e8c9b0', 4, [[x * 0.7, -8], [x, -3]]); oval(g, x + (face === 'side' ? 1.6 : 0), -1.6, 4.8, 2.8, '#ff8fb0'); oval(g, x + (face === 'side' ? 3 : 0), -3, 2, 1.6, '#fff'); }
        shape(g, '#6b8fc9', [[-8, -26], [8, -26], [12, -6], [0, -3, -12, -6]]); for (let i = 0; i < 6; i++) oval(g, -8 + (i % 3) * 8, -18 + Math.floor(i / 3) * 7, 1.5, 1.5, '#fff');
        shape(g, '#8a6bb8', [[-10, -28], [0, -31, 10, -28], [11, -17], [4, -15], [x0, -22], [-4, -15], [-11, -17]]);
        for (const k of face === 'side' ? [1] : [-1, 1]) { line(g, '#8a6bb8', 4.6, [[k * 8, -25], [k * 12, -19, k * 10, -14 + k * a]]); oval(g, k * 10, -13 + k * a, 2.3, 2.3, '#f0c8ac'); }
        line(g, '#7a4a2a', 2, [[12, -15 + a], [13 + a, -0.5]]); line(g, '#7a4a2a', 2, [[12, -15 + a], [9, -19 + a, 7, -15 + a]]);
        oval(g, 0, -35, 9.5, 9, face === 'up' ? '#e9e6f0' : '#f0c8ac'); for (const [x, y, r] of [[-8, -39, 5], [-4, -44, 5.5], [3, -44.5, 5.5], [8, -39, 5], [-9, -34, 3.6], [9, -34, 3.6]]) oval(g, x, y, r, r, '#e9e6f0'); oval(g, 0, -49, 5.5, 4.8, '#d6d1e4');
        if (face !== 'up') { for (const k of [-4, 4]) { oval(g, x0 + k, -34.5, 3.8, 3.6, INK); oval(g, x0 + k, -34.5, 2.9, 2.8, '#dff3ff'); oval(g, x0 + k + (face === 'side' ? 0.8 : 0), -34.2, 1.2, 1.4, INK); } line(g, '#a8513d', 1.4, [[x0 - 2.6, -29.2], [x0, -27.8, x0 + 2.6, -29.2]]); for (const k of [-7, 7]) oval(g, x0 + k, -31, 1.8, 1.2, '#ee9a88'); }
      }
    },
    rival: {
      stride: 13, step: 5, lift: 2,
      bag(g, s) { oval(g, 0, 0, s, s, '#c9b48a'); oval(g, -s * 0.25, -s * 0.25, s * 0.6, s * 0.55, '#e0cda5'); line(g, '#7a6238', 1.6, [[-s * 0.4, -s * 0.85], [s * 0.4, -s * 0.85]]); },
      draw(g, p) {
        const { face, a, b } = p, x0 = face === 'side' ? 4 : 0; for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 5 : k * 4; line(g, '#2a2a3a', 4, [[x * 0.5, -10], [x, -3]]); oval(g, x + (face === 'side' ? 2 : 0), -1.5, 4, 2.4, INK); }
        box(g, -8.5, -27, 17, 18, 6, '#f4f0e6'); for (const y of [-24, -18.5, -13]) box(g, -8.5, y, 17, 2.8, 0, '#2a2a3a'); for (const k of face === 'side' ? [1] : [-1, 1]) line(g, '#2a2a3a', 4.2, [[k * 8, -23], [k * 12, -16 + k * a * 2]]);
        oval(g, 0, -35, 9, 8.6, face === 'up' ? '#4a3a6a' : '#e2ab84'); shape(g, '#4a3a6a', [[-9.6, -36], [-9, -46, 0, -46], [9, -46, 9.6, -36]]); box(g, -10, -38.5, 20, 4, 2, '#6a55a0'); if (face !== 'up') { box(g, face === 'side' ? -3 : -8.5, -36.5, face === 'side' ? 12 : 17, 5.5, 2.6, INK); eyes(g, face, -33.8, 3.6, '#fff', INK, 2); line(g, '#7a3a2a', 1.4, [[x0 - 3, -29.4], [x0 + 3, -30.4]]); }
      }
    },
    dapper: {
      stride: 7, step: 4, lift: 2.4, // marches
      bag(g, s) { shape(g, '#a14632', [[-s * 0.75, -s * 0.8], [s * 0.75, -s * 0.8], [s * 1.15, s * 0.9], [-s * 1.15, s * 0.9]]); for (const [x, y] of [[-0.5, 0.35], [0.5, 0.35], [0, -0.25]]) shape(g, '#e3b04b', [[s * x, s * (y - 0.32)], [s * (x + 0.28), s * y], [s * x, s * (y + 0.32)], [s * (x - 0.28), s * y]]); box(g, -s * 0.85, -s * 0.98, s * 1.7, s * 0.3, 1.5, '#5b2a1f'); line(g, '#5b2a1f', 1.8, [[-s * 0.35, -s * 0.95], [0, -s * 1.7, s * 0.35, -s * 0.95]]); },
      draw(g, p) {
        const { face, a, b, t } = p, hat = Math.max(0, Math.sin(t * 7)) * 2 * p.m;
        const tails = () => { for (const k of face === 'side' ? [0] : [-1, 1]) shape(g, '#b57a18', face === 'side' ? [[-6, -17], [-14, -10, -12 + a, -4], [-6, -6], [-2, -14]] : [[k * 7, -17], [k * 11, -9, k * 9, -4], [k * 3, -8], [k * 2, -15]]); };
        if (face !== 'up') tails();
        for (const [k, l] of [[-1, a], [1, b]]) { const x = face === 'side' ? l * 5 : k * 3.6, y = -Math.max(0, l) * 3.5; line(g, '#d9d2c3', 3.4, [[x * 0.5, -13], [x * 0.9, -7 + y * 0.6], [x, -3 + y]]); oval(g, x + (face === 'side' ? 1.8 : 0), -1.3 + y, 3.8, 2.1, INK); }
        box(g, -8.5, -28, 17, 16, 5, '#d99a2b'); if (face !== 'up') { shape(g, '#f3e6c4', face === 'side' ? [[1, -28], [8, -28], [7, -14], [3, -13]] : [[-4.8, -28], [4.8, -28], [3, -13], [-3, -13]]); const x = face === 'side' ? 5.5 : 0; shape(g, '#d92f45', [[x - 5, -29], [x, -26.4], [x + 5, -29], [x + 5, -23.4], [x, -25.4], [x - 5, -23.4]]); for (const y of [-20.5, -16.5]) oval(g, x, y, 0.9, 0.9, '#c79a3a'); }
        for (const k of face === 'side' ? [1] : [-1, 1]) { line(g, '#d99a2b', 4, [[k * 7.5, -25], [k * 12, -21, k * 11, -16 + k * a]]); oval(g, k * 11, -15 + k * a, 2.3, 2.3, '#fff'); }
        line(g, '#7a4a2a', 1.8, [[face === 'side' ? 11 : 12, -16 + a], [(face === 'side' ? 11 : 13) + a * 1.5, -0.5]]); oval(g, face === 'side' ? 11 : 12, -17.5 + a, 1.9, 1.9, '#f1cf73');
        if (face === 'up') tails();
        oval(g, 0, -36, 8.6, 8.4, face === 'up' ? '#d8d3cf' : '#f2c9ad');
        if (face !== 'up') { eyes(g, face, -36.5, 3.5, '#fff', INK, 1.7); const x = face === 'side' ? 5.5 : 0; for (const k of [-1, 1]) shape(g, '#d8d3cf', [[x, -33.4], [x + k * 4, -34.8, x + k * 8.2, -32.6], [x + k * 5, -29.6, x, -31]]); g.strokeStyle = '#f1cf73'; g.lineWidth = 1.3; g.beginPath(); g.arc(face === 'side' ? 6.1 : 3.5, -36.5, 3.1, 0, 7); g.stroke(); }
        g.save(); g.translate(0, -hat); box(g, -7.2, -60, 14.4, 18.5, 2, '#2a1f3d'); box(g, -5.6, -59, 3, 16, 1.5, '#51406f'); box(g, -7.2, -47, 14.4, 4, 0, '#d92f45'); box(g, -11.5, -43.6, 23, 3.4, 1.7, '#2a1f3d'); g.restore();
      }
    }
  };

  const facing = dir => { const s = Math.sin(dir), c = Math.cos(dir); return Math.abs(c) > 0.62 ? { face: 'side', flip: c < 0 } : { face: s > 0 ? 'down' : 'up', flip: false }; };
  // opts: dir, m (0..1 movement), t (seconds), w (weight carried), alpha
  function thief(g, id, o) {
    const L = LOOK[id] || LOOK.magpie, { face, flip } = o.face ? { face: o.face, flip: !!o.flip } : facing(o.dir), m = o.m || 0, ph = o.t * L.stride, a = Math.sin(ph) * m, up = Math.abs(Math.sin(ph)) * L.lift * m + Math.sin(o.t * 2.2) * 0.5;
    g.save(); if (flip) g.scale(-1, 1);
    const s = o.w > 0 ? 6 + Math.sqrt(o.w) * 1.9 : 0, bag = () => { if (!s) return; g.save(); g.translate(face === 'side' ? -9 - s * 0.55 : face === 'down' ? -9 - s * 0.25 : 0, -14 - s * 0.35 - up + Math.sin(ph + 1) * m); g.rotate(Math.sin(ph) * 0.07 * m - (face === 'side' ? 0.12 : 0)); L.bag(g, s); g.restore(); };
    if (face !== 'up') bag();
    g.save(); g.translate(0, -up); if (m) g.rotate(face === 'side' ? 0.09 * m : a * 0.03); L.draw(g, { face, a, b: -a, t: o.t, m }); g.restore();
    if (face === 'up') bag();
    g.restore();
  }

  const UNIFORM = { theatre: { coat: '#6a3a9a', dark: '#4a2470', trim: '#ffd23f', trouser: '#23203a', skin: '#8a5a3c' }, hand: { coat: '#2b2b38', dark: '#1a1a24', trim: '#8ff0ea', trouser: '#1a1a24', skin: '#edbd95' }, ship: { coat: '#f4f1e6', dark: '#cfc8b4', trim: '#23407a', trouser: '#23407a', skin: '#a8704c' }, factory: { coat: '#2f8f5b', dark: '#1d6540', trim: '#ffd23f', trouser: '#f4efe2', skin: '#f0c49a' }, hotel: { coat: '#b3283d', dark: '#7f1729', trim: '#f1cf73', trouser: '#2a1b36', skin: '#edbd95' }, museum: { coat: '#4a5d8c', dark: '#2f3c62', trim: '#dfe6f2', trouser: '#232a44', skin: '#c98d66' } };
  function guard(g, loc, o) {
    const u = UNIFORM[loc] || UNIFORM.hotel, { face, flip } = facing(o.dir), m = o.m, a = Math.sin(o.t * (o.chase ? 17 : 8)) * m, up = Math.abs(a) * 1.6;
    g.save(); if (flip) g.scale(-1, 1); if (o.type === 'chief') g.scale(1.24, 1.18); if (o.asleep) { g.translate(0, 5); g.rotate(0.1); g.scale(1.04, 0.86 + Math.sin(o.t * 2) * 0.02); }
    for (const [k, l] of [[-1, a], [1, -a]]) { const x = face === 'side' ? l * 6 : k * 4.3, y = -Math.max(0, face === 'side' ? 0 : l) * 3; line(g, u.trouser, 4.4, [[k * 1.6, -12], [x, -3 + y]]); oval(g, x + (face === 'side' ? 2 : 0), -1.4 + y, 4.4, 2.5, INK); }
    g.translate(0, -up); if (o.chase) g.rotate(face === 'side' ? 0.16 : 0); else if (o.wary) { g.rotate(face === 'side' ? 0.09 : Math.sin(o.t * 3) * 0.06); g.scale(1, 0.96); } // hunched and looking about
    if (loc === 'factory' && face !== 'down') { const k = Math.cos(o.t * 6) * 6, x = face === 'side' ? -13 : 0; line(g, '#c9a227', 3, [[x + 3, -20], [x - 2, -20]]); oval(g, x - 3, -20 - k * 0.8, 3.4, 4, '#ffd23f'); oval(g, x - 3, -20 + k * 0.8, 3.4, 4, '#ffd23f'); }
    box(g, -10.5, -29, 21, 19, 7, u.coat); box(g, -10.5, -14, 21, 3.4, 0, u.dark); if (face !== 'up') { const x = face === 'side' ? 4 : 0; for (const y of [-25, -20.5, -16.5]) for (const k of loc === 'hotel' ? [-3, 3] : [0]) oval(g, x + k, y, 1.1, 1.1, u.trim); } if (loc === 'hotel') for (const k of [-1, 1]) box(g, k * 9 - 3.5, -30, 7, 3, 1.5, u.trim);
    if (face !== 'side') line(g, u.dark, 4.6, [[-9.5, -26], [-13, -19 + a * 2]]);
    if (face === 'side') { line(g, u.dark, 4.6, [[2, -24], [10, -20]]); box(g, 9, -22, 9, 4, 1.5, '#2c2c36'); oval(g, 18, -20, 1.6, 2.4, '#fff2b0'); } else { line(g, u.dark, 4.6, [[9.5, -26], [12, face === 'down' ? -18 : -22]]); box(g, 10, face === 'down' ? -19 : -27, 4, 8, 1.5, '#2c2c36'); if (face === 'down') oval(g, 12, -11, 2.4, 1.6, '#fff2b0'); }
    oval(g, 0, -37, 9, 8.6, face === 'up' ? '#4a2c22' : u.skin);
    if (face !== 'up') { eyes(g, face, -36, 3.7, '#fff', INK, 1.8); const x = face === 'side' ? 5.5 : 0; if (o.wary) for (const k of [-1, 1]) line(g, INK, 2, [[x + k * 5.4, -42.6], [x + k * 1.4, -40.4]]); line(g, o.chase ? INK : '#4a2c22', 1.4, [[x - 5, o.chase ? -40.5 : -39.6], [x - 1.5, o.chase ? -39 : -40]]); line(g, o.chase ? INK : '#4a2c22', 1.4, [[x + 5, o.chase ? -40.5 : -39.6], [x + 1.5, o.chase ? -39 : -40]]); if (loc === 'museum') for (const k of [-1, 1]) shape(g, '#5b3a29', [[x, -33.6], [x + k * 6.5, -33.6], [x + k * 5.5, -30.4], [x, -31.4]]); else if (o.chase) oval(g, x, -31.6, 2.4, 1.8, '#7f1729'); }
    if (loc === 'ship') { if (face !== 'down') box(g, face === 'side' ? -11 : -8, -30, face === 'side' ? 9 : 16, 8, 1, '#23407a'); if (face !== 'up') { shape(g, '#23407a', [[-9, -30], [9, -30], [face === 'side' ? 4 : 0, -20]]); oval(g, face === 'side' ? 4 : 0, -22, 2.6, 2.6, '#e0394a'); } oval(g, 0, -47, 9.5, 4.6, '#fff'); box(g, -10, -46.5, 20, 5, 2.5, '#fff'); box(g, -10, -43, 20, 2, 1, '#23407a'); oval(g, 0, -51, 2.6, 2, '#e0394a'); }
    else if (loc === 'factory') { if (face !== 'up') for (const k of [-5, 5]) oval(g, k + (face === 'side' ? 4 : 0), -33, 2.2, 1.6, '#ff7a7a'); box(g, -8.5, -61, 17, 19, 6, '#2a2a3a'); box(g, -9, -45, 18, 3, 1, u.trim); oval(g, face === 'side' ? 4 : 0, -51, 2.6, 2.6, u.trim); line(g, '#ff5a5a', 4, [[5, -60], [9, -66]]); }
    else if (loc === 'hand') { shape(g, '#1a1a24', [[-9.6, -39], [-9, -49, 0, -49], [9, -49, 9.6, -39]]); line(g, '#8592a8', 2, [[-9.5, -38], [-9, -49, 0, -49.5], [9, -49, 9.5, -38]]); oval(g, face === 'side' ? -2 : 9.5, -36, 3, 3.8, '#8ff0ea'); if (face !== 'up') line(g, '#8592a8', 1.6, [[face === 'side' ? -1 : 9, -33], [face === 'side' ? 7 : 4, -30]]); }
    else if (loc === 'theatre') { if (face !== 'up') { const x = face === 'side' ? 5 : 0; shape(g, '#e0394a', [[x, -28], [x - 6, -31.5], [x - 6, -25]]); shape(g, '#e0394a', [[x, -28], [x + 6, -31.5], [x + 6, -25]]); } box(g, -8, -54, 16, 12, 3, u.coat); box(g, -8.6, -45.5, 17.2, 3.4, 1.5, u.trim); shape(g, '#ff7aa2', [[4, -46], [2, -62, 13, -66 + a], [15, -56, 8, -45]]); line(g, '#ffd9e4', 1.4, [[6, -47], [7, -56, 12, -62 + a]]); }
    else if (loc === 'hotel') { box(g, -7, -50.5, 14, 8.5, 2.5, u.coat); box(g, -7.4, -44.5, 14.8, 2.6, 1.2, u.trim); oval(g, 0, -51, 1.8, 1.4, u.trim); } else { shape(g, u.coat, [[-11.5, -45], [-8, -52, 0, -51], [8, -52, 11.5, -45], [9, -41.5], [-9, -41.5]]); box(g, -9, -44, 18, 3, 1, u.dark); if (face !== 'up') { shape(g, INK, face === 'side' ? [[0, -42], [13, -41], [9, -39.5], [0, -40]] : [[-9, -41.5], [9, -41.5], [6, -38.8, 0, -38.6], [-6, -38.8, -9, -41.5]]); oval(g, face === 'side' ? 5 : 0, -46.5, 2, 2, u.trim); } }
    g.restore();
  }
  // Marks added over a guard: closed eyes for a dozing one, a moustache and medals for the head guard.
  function rank(g, o) {
    const { face, flip } = facing(o.dir), x = face === 'side' ? 5.5 : 0; if (face === 'up') return; g.save(); if (flip) g.scale(-1, 1);
    if (o.type === 'chief') { g.scale(1.24, 1.18); for (const k of [-1, 1]) shape(g, '#3a2118', [[x, -34], [x + k * 5, -36, x + k * 11, -31], [x + k * 6, -29.5, x, -31.5]]); for (const [i, c] of [[0, '#ffd23f'], [1, '#e8edf5'], [2, '#ffd23f']]) oval(g, x - 7 + i * 3.6, -22, 1.9, 1.9, c); }
    if (o.asleep) { g.translate(0, 5); g.rotate(0.1); g.scale(1.04, 0.86); for (const k of face === 'side' ? [2, 6.5] : [-3.7, 3.7]) { oval(g, k, -36, 2.6, 2.6, '#e2b08a'); line(g, INK, 1.4, [[k - 2, -36], [k, -34.6, k + 2, -36]]); } }
    g.restore();
  }
  // Hotel: a clipped poodle. Museum: a long-eared bloodhound.
  function dog(g, loc, o) {
    const c = Math.cos(o.dir), flip = c < 0, a = Math.sin(o.t * (o.chase ? 20 : 9)) * o.m; g.save(); if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a));
    if (loc === 'factory') { const f = '#7fb7d9', d = '#4a84a8'; for (const [x, l] of [[-9, a], [9, -a]]) { oval(g, x, -4, 5, 5, INK); oval(g, x, -4, 2.2, 2.2, '#ffd23f'); line(g, '#fff', 1, [[x - 3 * Math.cos(l * 3), -4 - 3 * Math.sin(l * 3)], [x + 3 * Math.cos(l * 3), -4 + 3 * Math.sin(l * 3)]]); } box(g, -14, -19, 27, 12, 3, f); box(g, -14, -11, 27, 4, 2, d); for (const x of [-10, 9]) oval(g, x, -13, 1.3, 1.3, d); const k = Math.cos(o.t * 7) * 6; line(g, '#c9a227', 2.4, [[-2, -19], [-2, -25]]); oval(g, -2 - k * 0.7, -26, 3.6, 2.8, '#ffd23f'); oval(g, -2 + k * 0.7, -26, 3.6, 2.8, '#ffd23f'); line(g, d, 2, [[-14, -16], [-18, -21], [-16, -24], [-20, -28]]); box(g, 9, -31, 15, 13, 3, f); box(g, 19, -25, 9, 6, 2, d); oval(g, 28, -24, 1.8, 1.8, INK); shape(g, d, [[9, -31], [5, -22], [11, -25]]); oval(g, 17, -27, 2.4, 2.4, o.chase ? '#ff4a44' : '#fff'); oval(g, 17.5, -27, 1, 1, INK); }
    else if (loc === 'hotel' || loc === 'theatre') { const show = loc === 'theatre', f = show ? '#ffb3d0' : '#f6eff2', d = show ? '#ef86b2' : '#dccbd5'; for (const [x, l] of [[-8, a], [-4, -a], [6, -a], [10, a]]) { line(g, d, 2, [[x, -10], [x + l * 4, -2]]); oval(g, x + l * 4, -2.5, 2.7, 2.5, f); } oval(g, 0, -14, 9, 4.6, d); oval(g, 7, -16, 7, 7, f); oval(g, -9, -14, 5, 5, f); line(g, d, 2, [[-12, -16], [-15, -23]]); oval(g, -15, -25, 3.4, 3.4, f); oval(g, 14, -25, 5.5, 5, d); box(g, 15, -26, 9, 4.6, 2.3, d); oval(g, 24, -25, 1.6, 1.6, INK); oval(g, 12, -30.5, 6, 5, f); oval(g, 9, -23, 3, 5, f); oval(g, 16.5, -27, 1.2, 1.5, INK); line(g, '#d92f45', 2.4, [[8.5, -20], [13, -18.5]]); if (show) { for (let i = 0; i < 5; i++) oval(g, 5 + i * 2.2, -20.5 + i * 0.9, 3, 3.6, i % 2 ? '#fff' : '#ffd23f'); shape(g, '#6a3a9a', [[7, -34], [14, -48], [18, -33]]); oval(g, 14, -48, 2.6, 2.6, '#ffd23f'); } }
    else { const sea = loc === 'ship', f = sea ? '#f2ede2' : '#9a5a34', d = sea ? '#3b3f4e' : '#6e3b20'; for (const [x, l] of [[-10, a], [-6, -a], [6, -a], [10, a]]) { line(g, d, 3.4, [[x, -9], [x + l * 4, -1.5]]); } box(g, -14, -18, 27, 11, 5.5, f); box(g, -8, -18.5, 14, 5, 2.5, d); line(g, f, 2.6, [[-13, -15], [-19, -22 + a * 2]]); oval(g, 15, -19, 7, 6, f); box(g, 16, -19, 11, 6.6, 3.3, '#c08a5e'); oval(g, 27, -17.5, 2, 1.8, INK); oval(g, 11, -15, 3.4, 7.5, d, 0.25); oval(g, 17.5, -21.5, 1.3, 1.6, INK); line(g, sea ? '#e0394a' : '#dfe6f2', 2.2, [[8.5, -13.5], [13.5, -11]]); if (sea) { oval(g, 13, -27, 6.5, 3.2, '#fff'); box(g, 6.5, -26, 13, 3, 1.5, '#23407a'); oval(g, 13, -30, 1.8, 1.5, '#e0394a'); } }
    g.restore();
  }
  // People who don't work there. k picks who they are in a group.
  const FOLKS = [['#e0394a', '#f0c49a', '#4a2c22'], ['#ffc83d', '#a8704c', '#1d1426'], ['#2f9aa6', '#edbd95', '#c96a34'], ['#ff7aa2', '#8a5a3c', '#1d1426'], ['#7dd65a', '#f0c49a', '#d9b56a'], ['#8a4bb0', '#c98d66', '#8f889e']];
  function folk(g, id, k, o) {
    const { face, flip } = facing(o.dir), side = face === 'side', x = side ? 4 : 0, [c, skin, hair] = FOLKS[k % 6], a = Math.sin(o.t * (id === 'walker' ? 4 : 8) + k) * o.m, party = id === 'conga', hop = party ? Math.abs(Math.sin(o.t * 5 + k)) * 5 : Math.abs(a) * 1.4;
    g.save(); if (flip) g.scale(-1, 1);
    if (id === 'walker') { // nightgown, nightcap, arms out in front
      for (const q of [-4, 4]) oval(g, q + a * (side ? 4 : 0), -1, 4.4, 2.4, '#ff9ccb'); shape(g, '#fff6f0', [[-8, -29], [8, -29], [13, -4], [-13, -4]]); shape(g, '#ffd3e2', [[-12.4, -8], [12.4, -8], [13, -4], [-13, -4]]);
      if (face !== 'up') for (const q of side ? [0] : [-1, 1]) { line(g, '#fff6f0', 5, [[side ? 4 : q * 8, -24], [side ? 16 : q * 10, side ? -25 : -15]]); oval(g, side ? 18 : q * 10, side ? -25 : -13, 2.8, 2.8, skin); }
      if (o.held && face !== 'up') { const X = side ? 20 : 10, Y = side ? -27 : -15; box(g, X - 1.8, Y - 13, 3.6, 13, 1, '#c3cedb'); box(g, X - 4, Y - 1, 8, 2.4, 1, '#dfe8f2'); box(g, X - 1.6, Y - 20, 3.2, 8, 1, '#fffaf0'); oval(g, X, Y - 24, 2.6, 4 + Math.sin(o.t * 11) * 0.6, '#ffb52e'); oval(g, X, Y - 23, 1.2, 2, '#fff6c0'); }
      oval(g, 0, -37, 9, 8.6, face === 'up' ? '#c98f4a' : skin); if (face !== 'up') { if (o.awake) { eyes(g, face, -37, 3.7, '#fff', INK, 3); oval(g, x, -31, 3, 3.6, '#7f1729'); } else for (const q of side ? [2, 6.5] : [-3.7, 3.7]) line(g, INK, 1.4, [[q - 2, -37], [q, -35.4, q + 2, -37]]); }
      shape(g, '#7fb8e6', [[-9.5, -40], [-7, -49, 2, -48], [14, -50, 15, -36], [9, -42, 9.5, -40]]); box(g, -10, -42, 20, 4, 2, '#fff'); oval(g, 15, -35, 3.2, 3.2, '#fff'); g.restore(); return;
    }
    if (id === 'understudy') { // striped jumper, home-made mask, and the script
      for (const [q, l] of [[-1, a], [1, -a]]) { const X = side ? l * 6 : q * 4.3; line(g, '#23305a', 4.4, [[q * 1.6, -12], [X, -3]]); oval(g, X + (side ? 2 : 0), -1.4, 4.4, 2.5, INK); }
      g.translate(0, -hop); box(g, -10, -29, 20, 19, 7, '#fff6e2'); for (const y of [-26, -20.5, -15]) box(g, -10, y, 20, 2.8, 0, INK); for (const q of [-1, 1]) line(g, '#fff6e2', 4.4, [[q * 9, -25], [q * 11, -16]]); if (face !== 'up') { box(g, x - 9, -21, 18, 12, 1, '#ffd23f'); box(g, x - 7.5, -20, 7, 10, 0, '#fffaf0'); box(g, x + 0.5, -20, 7, 10, 0, '#fffaf0'); for (const y of [-18, -15.5, -13]) for (const q of [-6.5, 1.5]) box(g, x + q, y, 5, 1, 0, '#8592a8'); }
      oval(g, 0, -37, 9, 8.6, face === 'up' ? '#c96a34' : '#f0c49a'); shape(g, '#c96a34', [[-9.6, -37], [-10, -50, 0, -48], [10, -51, 9.6, -37], [5, -42, 0, -41.5], [-5, -42, -9.6, -37]]); for (const q of [-6, 0, 6]) oval(g, q, -47, 4.4, 4, '#c96a34'); if (face !== 'up') { box(g, side ? -3 : -9, -39.5, side ? 13 : 18, 6, 3, INK); eyes(g, face, -36.5, 3.7, '#fff', INK, 1.9); shape(g, '#a8513d', [[x - 3.4, -32.6], [x + 3.4, -32.6], [x, -29.4]]); } g.restore(); return;
    }
    const elf = id === 'wrapper', top = elf ? '#3a9a5a' : c;
    for (const [q, l] of [[-1, a], [1, -a]]) { const X = side ? l * 6 : q * 4.3; line(g, elf ? '#e0394a' : party ? '#fff6e2' : '#3b4757', 4.4, [[q * 1.6, -12], [X, -3]]); oval(g, X + (side ? 2 : 0), -1.4, 4.4, 2.5, elf ? '#1d6540' : INK); }
    g.translate(0, -hop); box(g, -10, -29, 20, 19, 7, top);
    if (party) { for (let i = 0; i < 5; i++) oval(g, -8 + i * 4 + x * 0.5, -26 + Math.sin(i * 0.8) * 5, 2.6, 2.6, ['#ff5c95', '#ffd23f', '#fff', '#4fc4d6', '#ff9d5c'][i]); for (const q of [-1, 1]) line(g, skin, 4.2, [[q * 9, -25], [side ? 13 : q * 13, -34 + Math.sin(o.t * 10 + k + q) * 3]]); }
    else if (elf) { box(g, -10, -16, 20, 3, 0, '#ffd23f'); if (face !== 'up') { for (const q of [-1, 1]) line(g, top, 4.6, [[q * 9, -25], [q * 9, -15]]); box(g, -15, -17, 30, 8, 4, '#ff5c95'); for (let i = 0; i < 4; i++) box(g, -11 + i * 7, -17, 3, 8, 0, '#fff6e2'); oval(g, 15, -13, 2.5, 4, '#fff6e2'); } }
    else { for (const q of [-1, 1]) line(g, top, 4.4, [[q * 9, -25], [q * 10.5, -16 - q * a * 2]]); if (k && face !== 'up') { line(g, INK, 1.4, [[x - 6, -28], [x, -19], [x + 6, -28]]); box(g, x - 5, -21, 10, 7, 2, '#2c2c36'); oval(g, x, -17.5, 2.6, 2.6, '#7fd8ff'); } if (!k) { line(g, '#8a5a34', 2, [[11, -16], [13, -62]]); shape(g, '#ffd23f', [[13, -62], [31, -57 + Math.sin(o.t * 6) * 2], [13, -50]]); } }
    oval(g, 0, -37, 9, 8.6, face === 'up' ? hair : skin); if (face !== 'up') { eyes(g, face, -36, 3.7, '#fff', INK, 1.8); shape(g, '#a8513d', [[x - 3.4, -32.6], [x + 3.4, -32.6], [x, -29.4]]); shape(g, hair, [[-9.6, -37], [-9, -47, 0, -46.5], [9, -47, 9.6, -37], [5, -42, 0, -41.5], [-5, -42, -9.6, -37]]); }
    if (elf) { shape(g, '#3a9a5a', [[-10, -41], [-2, -57], [13, -55], [10, -41]]); box(g, -10.5, -43.5, 21, 4.4, 2, '#e0394a'); oval(g, 14, -55, 3, 3, '#ffd23f'); if (face !== 'up') for (const q of side ? [-1] : [-1, 1]) shape(g, skin, [[q * 8, -39], [q * 16, -42], [q * 8.5, -34]]); }
    else if (party) { if (k % 3 === 0) { shape(g, '#ffd23f', [[-7, -44], [1, -61], [8, -43]]); oval(g, 1, -61, 3, 3, '#ff5c95'); } else if (k % 3 === 1) { oval(g, 0, -43, 13, 4, '#f0dca8'); oval(g, 0, -46, 7.5, 5, '#f0dca8'); box(g, -7.5, -45, 15, 2.6, 0, '#e0394a'); } else for (let i = 0; i < 5; i++) oval(g, 6 + Math.cos(i * 1.26) * 3.4, -44 + Math.sin(i * 1.26) * 3.4, 2.4, 2.4, i % 2 ? '#ff7aa2' : '#fff'); }
    else if (!k) { oval(g, 0, -43, 11, 3.4, '#23305a'); box(g, -7.5, -49, 15, 6, 3, '#23305a'); } else if (k % 2) { oval(g, 0, -43, 12, 3.8, '#fff6e2'); oval(g, 0, -46, 7.5, 4.6, '#fff6e2'); }
    g.restore();
  }
  // Gift-wrapped, with eyes peeping out and feet underneath.
  function gift(g, o) {
    const a = Math.sin(o.t * 12) * o.m; for (const q of [-1, 1]) oval(g, q * 6 + a * 3 * q, -1, 4.4, 2.6, INK); g.save(); g.translate(0, -Math.abs(a) * 2); g.rotate(a * 0.04); box(g, -17, -36, 34, 33, 3, '#c4305f'); box(g, -17, -36, 34, 26, 3, '#ff5c95'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) oval(g, -11 + i * 11, -20 + j * 8, 1.8, 1.8, '#fff6e2'); box(g, -3.5, -36, 7, 33, 0, '#ffd23f'); box(g, -19, -41, 38, 9, 3, '#ff7aa2'); box(g, -3.5, -41, 7, 9, 0, '#ffd23f');
    for (const q of [-1, 1]) oval(g, q * 7, -45, 7.5, 4.6, '#ffd23f', q * 0.45); oval(g, 0, -43, 3.4, 3.4, '#e9aa24'); box(g, -10, -30, 20, 7, 3.5, INK); for (const x of [-4.5, 4.5]) { oval(g, x, -26.5, 2.6, 2.8, '#fff'); oval(g, x + Math.cos(o.dir || 0), -26.5, 1.2, 1.4, INK); } g.restore();
  }
  // The people (and one dinosaur) who own the big treasures.
  function owner(g, id, o) {
    const { face, flip } = facing(o.dir), awake = o.mode !== 'sleep', run = o.mode === 'chase' || o.mode === 'fetch', a = Math.sin(o.t * 18) * (o.m ? 1 : 0), wave = run ? Math.sin(o.t * 15) * 4 : 0, side = face === 'side' ? 4 : 0;
    g.save(); if (!awake) g.scale(1 + Math.sin(o.t * 2) * 0.02, 1 - Math.sin(o.t * 2) * 0.03); if (o.mode === 'wake') g.translate(0, -Math.abs(Math.sin(o.t * 11)) * 11);
    if (id === 'rex') {
      const c = '#f6efdc', d = '#c9ba95'; if (Math.cos(o.dir) < 0) g.scale(-1, 1); g.translate(-3, -Math.abs(a) * 3);
      if (!awake) { g.translate(0, 9); }
      line(g, d, 4.5, [[-4, -20], [-7 - a * 5, -10], [-3 - a * 7, -1]]); line(g, c, 4.5, [[1, -20], [4 + a * 5, -11], [2 + a * 7, -1]]); for (const k of [-3 - a * 7, 2 + a * 7]) line(g, c, 3.5, [[k, -1], [k + 6, -1]]);
      line(g, c, 5, [[-27, -17 + wave], [-15, -29, -2, -24], [8, -28, 10, -37]]); for (let i = 0; i < 4; i++) line(g, d, 2.4, [[-5 + i * 4, -25], [-6 + i * 4, -15, -2 + i * 4, -13]]);
      line(g, c, 2.4, [[7, -27], [13, -24 + wave * 0.4], [14, -20 + wave * 0.4]]); const j = run ? 3 + Math.abs(wave) : 0;
      shape(g, c, [[4, -38], [6, -52, 18, -51], [32, -48], [33, -40], [16, -36]]); shape(g, d, [[9, -36], [30, -37 + j], [29, -32 + j], [12, -31 + j * 0.4]]); for (let i = 0; i < 4; i++) shape(g, '#fff', [[18 + i * 4, -40], [22 + i * 4, -40], [20 + i * 4, -35.5]]);
      if (awake) { oval(g, 15, -45, 4, 4, INK); oval(g, 16, -45, 1.8, 1.8, '#ff5a4a'); } else line(g, INK, 1.8, [[11, -45], [15, -43, 19, -45]]);
      g.restore(); return;
    }
    if (id === 'panto') { // two people, one horse
      const c = '#c98a4e', d = '#9a6230', p = '#f3dfba'; if (Math.cos(o.dir) < 0) g.scale(-1, 1); const b = awake ? Math.abs(a) * 3 : -3, jaw = run ? 3 + Math.abs(wave) * 0.8 : 0; for (const [k, l, h] of [[-20, a, '#2f86c4'], [-13, -a, '#2f86c4'], [9, -a, '#e0394a'], [16, a, '#e0394a']]) { line(g, h, 5.4, [[k, -13], [k + l * 7, -3]]); oval(g, k + l * 7 + 2.5, -1.6, 5, 2.7, INK); }
      g.translate(0, -b); line(g, '#5a3420', 5, [[-26, -28], [-37, -28 + wave, -36, -12 + wave]]); shape(g, c, [[-27, -14], [-31, -36, -16, -36], [-3, -30, 8, -36], [23, -36, 22, -12], [8, -15, -2, -11], [-14, -9, -27, -14]]); line(g, d, 1.6, [[-2, -32], [-5, -22, -2, -12]]); for (const y of [-28, -22, -16]) oval(g, -3.4, y, 1.5, 1.5, '#fff6e2'); box(g, -21, -30, 11, 11, 2, '#7dd65a'); for (const q of [0, 4, 8]) line(g, '#fff6e2', 1, [[-20 + q, -32], [-20 + q, -28]]); shape(g, p, [[4, -24], [14, -29, 20, -22], [16, -14, 6, -16]]);
      shape(g, c, [[9, -30], [10, -52, 18, -60], [31, -63, 34, -52], [27, -46, 23, -30]]); for (let i = 0; i < 5; i++) oval(g, 11 - i * 0.4 + i * i * 0.45, -36 - i * 6.2, 5, 4.6, '#5a3420'); shape(g, c, [[19, -61], [17, -72, 23, -70], [26, -62]]); shape(g, '#ff9ccb', [[20.5, -62], [20, -68, 22.6, -67], [24, -62]]); if (jaw) shape(g, d, [[28, -46], [45, -44 + jaw], [44, -38 + jaw], [30, -40]]); if (jaw) box(g, 32, -47, 11, 5 + jaw * 0.6, 1, '#7f1729'); shape(g, p, [[27, -58], [43, -58, 48, -50], [48, -43, 40, -44], [28, -45]]); for (let i = 0; i < 3; i++) box(g, 34 + i * 4.3, -45.5, 3.8, 4.6, 1, '#fff'); oval(g, 44, -52.5, 1.7, 1.4, d);
      if (awake) { oval(g, 26, -58, 6.2, 6.8, '#fff'); oval(g, 27.6 + Math.sin(o.t * 13) * 1.6, -56.6 + Math.cos(o.t * 11) * 1.6, 3, 3.2, INK); } else { oval(g, 26, -57, 6, 5, d); line(g, INK, 1.8, [[21, -57], [26, -54, 31, -57]]); } line(g, '#e0394a', 2.4, [[23, -45], [31, -62]]); g.restore(); return;
    }
    if (id === 'ballerina') {
      const s = '#d99a72'; if (flip) g.scale(-1, 1); const up = o.high ? 20 : awake ? Math.abs(a) * 7 : 0, fan = Math.sin(o.t * 9) * 1.6; g.translate(0, -up); if (run) g.rotate(face === 'side' ? 0.12 : a * 0.04);
      if (o.high) { line(g, '#ffd9e4', 5, [[0, -18], [18, -14], [29, -18]]); line(g, '#ffd9e4', 5, [[0, -18], [-18, -14], [-29, -18]]); for (const k of [-1, 1]) oval(g, k * 30, -18, 4.6, 2.6, '#ff5c95'); } else for (const [k, l] of [[-1, a], [1, -a]]) { const x = face === 'side' ? l * 9 : k * 4; line(g, '#ffd9e4', 4.8, [[k * 2, -17], [x, -4]]); shape(g, '#ff5c95', [[x - 3, -6], [x + 3, -6], [x + 1, 1], [x - 1, 1]]); }
      for (const [r, q, h] of [[24, -17, '#ff9ccb'], [22, -20, '#ffc4dc'], [18, -22, '#ffe3ee']]) shape(g, h, [[-r, q + fan], [-r * 0.5, q + 7, 0, q + 6], [r * 0.5, q + 7, r, q - fan], [r * 0.4, q - 7, 0, q - 7], [-r * 0.4, q - 7, -r, q + fan]]);
      shape(g, '#e0508a', [[-8, -37], [8, -37], [6, -23], [-6, -23]]); if (face !== 'up') shape(g, '#ffd9e4', [[side - 4, -37], [side + 4, -37], [side, -31]]); if (awake) { line(g, s, 4.4, [[-8, -36], [-18, -45, -8, -62 + wave]]); line(g, s, 4.4, [[8, -36], [18, -45, 8, -62 - wave]]); } else { line(g, s, 4.4, [[-8, -36], [-15, -29, -4, -25]]); line(g, s, 4.4, [[8, -36], [15, -29, 4, -25]]); }
      line(g, s, 4.6, [[0, -36], [0, -43]]); oval(g, 0, -47, 8.6, 9, face === 'up' ? '#2b1b2a' : s); oval(g, 0, -59, 5.4, 5, '#2b1b2a'); if (face !== 'up') { shape(g, '#2b1b2a', [[-9.2, -47], [-9, -58, 0, -57.5], [9, -58, 9.2, -47], [5, -53, 0, -53.5], [-5, -53, -9.2, -47]]); if (awake) { for (const k of [-3.6, 3.6]) { oval(g, side + k, -47.5, 2.7, 3, '#fff'); oval(g, side + k + 0.4, -47.2, 1.2, 1.5, INK); line(g, INK, 1.8, [[side + k * 1.9, -52.6], [side + k * 0.5, -50.6]]); } oval(g, side, -41.6, 2.8, 2 + Math.abs(wave) * 0.4, '#7f1729'); } else { for (const k of [-3.6, 3.6]) line(g, INK, 1.5, [[side + k - 2.2, -47.4], [side + k, -46, side + k + 2.2, -47.4]]); oval(g, side, -41.8, 1.5, 1, '#a8304a'); } for (const k of [-6, 6]) oval(g, side * 0.6 + k, -43.6, 1.8, 1.2, '#ff8fa8'); }
      shape(g, '#ffd23f', [[-7, -55], [-8, -62], [-3.6, -58], [0, -65], [3.6, -58], [8, -62], [7, -55]]); g.restore(); return;
    }
    if (id === 'magician') {
      const n = '#2a1f4d', s = '#f0c49a'; if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 2.2); if (run) g.rotate(face === 'side' ? 0.1 : a * 0.03); shape(g, '#1c1438', [[-11, -40], [11, -40], [22 + wave * 0.6, -4], [10, -8], [0, -3], [-10, -8], [-22 + wave * 0.6, -4]]); shape(g, '#c8323f', [[-9, -38], [9, -38], [16, -8], [0, -6], [-16, -8]]);
      for (const [k, q] of [[-1, a], [1, -a]]) { const x = face === 'side' ? q * 7 : k * 4.4; line(g, n, 5, [[k * 2.4, -16], [x, -4]]); oval(g, x + side * 0.5, -2, 5, 2.7, INK); } shape(g, n, [[-10, -41], [10, -41], [8, -13], [-8, -13]]); if (face !== 'up') { shape(g, '#fff', [[side - 4.6, -41], [side + 4.6, -41], [side, -24]]); for (const k of [-1, 1]) shape(g, '#ffd23f', [[side, -38], [side + k * 6, -41.5], [side + k * 6, -34.5]]); }
      for (const k of [-1, 1]) { line(g, n, 5.2, awake ? [[k * 9, -37], [k * 18, -42], [k * 20, -51 + wave * k]] : [[k * 9, -36], [k * 14, -27], [k * 5, -23]]); oval(g, k * (awake ? 20 : 5), awake ? -53 + wave * k : -23, 3.2, 3.2, '#fff'); } if (awake) for (let i = 0; i < 4; i++) { const u = o.t * 5 + i * 1.57; oval(g, 21 + Math.cos(u) * 9, -56 + Math.sin(u) * 7, 1.9, 1.9, ['#ffd23f', '#ff7aa2', '#8ff0ea', '#fff'][i]); }
      oval(g, 0, -49, 8.6, 9.4, face === 'up' ? '#1d1426' : s); if (face !== 'up') { for (const k of [-3.5, 3.5]) if (awake) { oval(g, side + k, -50, 2.6, 2.8, '#fff'); oval(g, side + k + 0.4, -49.8, 1.2, 1.4, INK); line(g, INK, 2, [[side + k * 1.9, -56], [side + k * 0.4, -53]]); } else line(g, INK, 1.5, [[side + k - 2.2, -49.6], [side + k, -48.2, side + k + 2.2, -49.6]]); for (const k of [-1, 1]) line(g, INK, 2, [[side, -45.4], [side + k * 5, -44, side + k * 8, -48.5]]); shape(g, INK, [[side - 2.4, -42.4], [side + 2.4, -42.4], [side, -36.5]]); if (awake) oval(g, side, -43.6, 2.2, 1.2 + Math.abs(wave) * 0.25, '#7f1729'); }
      box(g, -13, -59, 26, 3.8, 1.9, INK); box(g, -8.4, -77, 16.8, 19, 2, INK); box(g, -8.4, -63, 16.8, 4, 0, '#c8323f'); for (const k of [-3.4, 3.4]) if (awake) { oval(g, k, -84 + Math.abs(wave), 2.4, 7, '#fff'); oval(g, k, -84 + Math.abs(wave), 1.1, 4.6, '#ffb3cf'); } g.restore(); return;
    }
    if (id === 'pirate') { // a ghost: no feet, and you can see through it
      if (flip) g.scale(-1, 1); const bob = Math.sin(o.t * 3) * 3 - (awake ? 8 : 2), c = '#a6f0d8', d = '#5fc9ae', w = k => Math.sin(o.t * 6 + k) * 3; g.globalAlpha *= 0.84; g.translate(0, bob); if (run) g.rotate(face === 'side' ? 0.16 : a * 0.05);
      shape(g, d, [[-15, -36], [-17, -14, -14, 1 + w(0)], [-9, -5], [-5, 4 + w(1)], [0, -4], [5, 4 + w(2)], [9, -5], [14, 1 + w(3)], [17, -14, 15, -36]]); shape(g, '#2f7f78', [[-14, -40], [14, -40], [16, -16], [6, -11], [2, -34], [-2, -34], [-6, -11], [-16, -16]]); for (const y of [-32, -25, -18]) for (const k of [-9, 9]) oval(g, k, y, 1.6, 1.6, '#ffe28a');
      for (const k of [-1, 1]) line(g, '#2f7f78', 7, awake ? [[k * 13, -35], [k * 21, -42], [k * 23, -52 + wave * k]] : [[k * 13, -34], [k * 17, -22]]); const hy = awake ? -55 : -19; oval(g, -(awake ? 23 : 17), hy - wave, 4, 4, c); g.strokeStyle = '#fff6d8'; g.lineWidth = 3; g.beginPath(); g.arc(awake ? 24 : 18, hy - 3 + wave, 4.5, -2.6, 1.8); g.stroke();
      oval(g, 0, -48, 11, 11, c); if (face !== 'up') { shape(g, d, [[side - 9, -44], [side + 9, -44], [side + 6, -31, side, -27], [side - 6, -31, side - 9, -44]]); oval(g, side - 4, -50, 3.6, 4, INK); line(g, INK, 1.6, [[side - 11, -55], [side + 9, -49]]); if (awake) { oval(g, side + 5, -49, 3.4, 3.8, '#fff'); oval(g, side + 5.6, -48.6, 1.4, 1.7, INK); oval(g, side, -40, 4, 2.6 + Math.abs(wave) * 0.6, '#17423e'); } else line(g, INK, 1.6, [[side + 2, -49], [side + 5, -47.4, side + 8, -49]]); }
      shape(g, '#1f4f58', [[-20, -55], [-14, -72, 0, -66], [14, -72, 20, -55], [0, -62, -20, -55]]); line(g, '#ffe28a', 2, [[-19, -56], [0, -63, 19, -56]]); oval(g, 0, -63.5, 3, 3, '#fff'); for (const k of [-1, 1]) line(g, '#fff', 1.6, [[-4 * k, -60], [4 * k, -57.5]]); g.restore(); return;
    }
    if (id === 'walrus') {
      const f = '#8d6a5c', d = '#6d4e44', c = '#b89080'; if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 3); g.rotate(a * 0.08); shape(g, d, [[-14, -8], [-31, -14 + wave * 0.5, -31, -4], [-25, 0], [-12, 0]]); oval(g, 0, -17, 21, 17, f); if (face !== 'up') oval(g, side * 1.4, -14, 14, 13, c);
      for (const k of [-1, 1]) shape(g, d, awake ? [[k * 15, -26], [k * 28, -36 + wave * k, k * 27, -42 + wave * k], [k * 20, -34, k * 13, -17]] : [[k * 15, -22], [k * 26, -8, k * 22, -2], [k * 14, -6, k * 12, -14]]);
      oval(g, side * 0.6, -42, 14.5, 13.5, f); if (face !== 'up') { for (const k of [-1, 1]) { shape(g, '#fffaf0', [[side + k * 7.5, -37], [side + k * 3, -37], [side + k * 5.5, -19]]); } for (const k of [-1, 1]) { oval(g, side + k * 5, -39, 6.6, 5.2, c); for (const [x, y] of [[4, -40], [7, -38], [4, -36.5]]) oval(g, side + k * x, y, 0.8, 0.8, d); } oval(g, side, -43.5, 3.6, 2.6, INK); for (const k of [-6, 6]) if (awake) { oval(g, side + k, -48.5, 2.9, 3.2, '#fff'); oval(g, side + k + 0.5, -48.2, 1.4, 1.7, INK); line(g, INK, 2, [[side + k * 1.55, -54.5], [side + k * 0.5, -52]]); } else line(g, INK, 1.7, [[side + k - 2.6, -48], [side + k, -46.4, side + k + 2.6, -48]]); }
      shape(g, '#e0394a', [[side - 11, -29], [side, -25], [side + 11, -29], [side + 9, -21], [side, -24], [side - 9, -21]]); box(g, -11 + side * 0.6, -58, 22, 5, 2, '#23233a'); box(g, -7.5 + side * 0.6, -72, 15, 15, 2, '#23233a'); box(g, -7.5 + side * 0.6, -62, 15, 3.5, 0, '#e0394a'); g.restore(); return;
    }
    if (id === 'captain') {
      if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 2.4); if (run) g.rotate(face === 'side' ? 0.1 : a * 0.04); const n = '#23407a', h = '#f6f2ea';
      for (const [k, q] of [[-1, a], [1, -a]]) { const x = face === 'side' ? q * 7 : k * 6; line(g, '#f4f1e6', 7, [[k * 4, -14], [x, -4]]); oval(g, x + side * 0.5, -2, 6, 3.2, INK); }
      shape(g, n, [[-14, -36], [14, -36], [16, -13], [-16, -13]]); if (face !== 'up') { shape(g, '#fff', [[side - 5, -37], [side + 5, -37], [side, -28]]); for (const y of [-26, -19]) for (const k of [-5, 5]) oval(g, side + k, y, 1.8, 1.8, '#ffd23f'); } for (const k of [-1, 1]) { line(g, n, 7, awake ? [[k * 14, -33], [k * 21, -40], [k * 21, -49 + wave * k]] : [[k * 14, -32], [k * 17, -20]]); box(g, k * 14 - 5, -38, 10, 4, 2, '#ffd23f'); oval(g, k * (awake ? 21 : 17), awake ? -51 + wave * k : -18, 4, 4, '#edbd95'); } if (awake) { g.save(); g.translate(21, -54 + wave); g.rotate(-0.5); box(g, -3, -4, 13, 8, 1, '#c98f1a'); box(g, 9, -5, 12, 10, 1, '#ffd23f'); g.restore(); }
      oval(g, 0, -47, 10.5, 10.5, face === 'up' ? h : '#edbd95'); if (face !== 'up') { shape(g, h, [[side - 11, -46], [side - 5, -43], [side + 5, -43], [side + 11, -46], [side + 11, -31, side, -27], [side - 11, -31, side - 11, -46]]); for (const k of [-1, 1]) shape(g, h, [[side, -43.5], [side + k * 5, -46, side + k * 9, -41], [side + k * 5, -39.5, side, -41]]); oval(g, side, -45, 2.6, 2.4, '#d98a70'); oval(g, side, -37.5, 3.4, awake ? 2.6 + Math.abs(wave) * 0.5 : 1, '#7f1729'); for (const k of [-4.4, 4.4]) if (awake) { oval(g, side + k, -49.5, 2.8, 3, '#fff'); oval(g, side + k + 0.5, -49.2, 1.3, 1.5, INK); line(g, h, 2.4, [[side + k * 1.7, -55], [side + k * 0.5, -53]]); } else line(g, INK, 1.6, [[side + k - 2.4, -49], [side + k, -47.6, side + k + 2.4, -49]]); }
      shape(g, '#fff', [[-14, -58], [-12, -67, 0, -67], [12, -67, 14, -58], [10, -54], [-10, -54]]); box(g, -10.5, -57, 21, 4, 1, n); if (face !== 'up') { shape(g, INK, [[side - 9, -53.5], [side + 9, -53.5], [side + 5, -50, side, -50], [side - 5, -50, side - 9, -53.5]]); oval(g, side, -60, 3.2, 3.2, '#ffd23f'); } g.restore(); return;
    }
    if (id === 'duck') {
      if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 3); g.rotate(a * 0.09 + (run ? 0.06 : 0)); const y = '#ffd23f', d = '#e5a81c';
      for (const k of [-1, 1]) oval(g, k * 8 + (face === 'side' ? k * a * 4 : 0), -2, 7, 3.6, '#ff8a2a'); shape(g, d, [[-14, -20], [-28, -30, -27, -37], [-17, -34, -8, -28]]); oval(g, 0, -17, 21, 15, d); oval(g, 1, -19, 20, 14, y);
      oval(g, -5, -19 + wave * 0.4, 9, 7, d, -0.3); oval(g, side, -42, 15, 14, y); oval(g, side - 4, -49, 5, 3.4, '#fff0a8'); shape(g, y, [[side - 2, -55], [side - 7, -65, side + 1, -61], [side + 5, -66, side + 5, -55]]);
      if (face !== 'up') { const x = side + (face === 'side' ? 9 : 0); shape(g, '#ff8a2a', [[x - 9, -41], [x, -47, x + 11, -40], [x, -37, x - 9, -41]]); if (awake) shape(g, '#d9621a', [[x - 7, -39], [x + 9, -39], [x + 1, -32 - Math.abs(wave) * 0.6]]); for (const k of face === 'side' ? [-2, 6] : [-6, 6]) if (awake) { oval(g, side + k, -47, 3.4, 3.8, '#fff'); oval(g, side + k + 0.6, -46.6, 1.6, 2, INK); line(g, INK, 2, [[side + k - 4, -52 + (k < 2 ? -1 : 2)], [side + k + 4, -52 + (k < 2 ? 2 : -1)]]); } else line(g, INK, 1.8, [[side + k - 3, -47], [side + k, -45, side + k + 3, -47]]); }
      g.restore(); return;
    }
    if (id === 'knight') {
      const m = '#b9c4d4', d = '#8592a8', l = '#e4ebf4'; if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 2.5);
      for (const [k, q] of [[-1, a], [1, -a]]) { const x = face === 'side' ? q * 6 : k * 6; line(g, d, 7.5, [[k * 4, -14], [x, -5]]); box(g, x - 5.5, -5.5, 12, 5.5, 2.5, m); }
      shape(g, m, [[-14, -37], [14, -37], [11, -13], [-11, -13]]); shape(g, l, [[-4 + side, -36], [4 + side, -36], [side, -14]]); box(g, -12, -17, 24, 4.5, 2, d); for (const k of [-1, 1]) { oval(g, k * 14, -34, 6.5, 6, l); line(g, d, 6, awake ? [[k * 15, -33], [k * 21, -40], [k * 20, -48 + wave * k]] : [[k * 15, -32], [k * 17, -20]]); oval(g, k * (awake ? 20 : 17), awake ? -49 + wave * k : -18, 3.6, 3.6, m); }
      box(g, -10, -57, 20, 21, 7, m); box(g, -10, -57, 20, 6, 4, l); if (face !== 'up') { box(g, side - 9, -49, 18, 5, 1, INK); if (awake) for (const k of [-4, 4]) oval(g, side + k, -46.6, 1.9, 1.9, '#ff6a4a'); for (const k of [-4, 0, 4]) line(g, d, 1.2, [[side + k, -42], [side + k, -38]]); } shape(g, '#d8323f', [[-2, -57], [-18, -68 + wave, -17, -52 + wave], [-9, -60, 2, -56]]); g.restore(); return;
    }
    if (id === 'butler') {
      if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 1.4); if (run) g.rotate(face === 'side' ? 0.1 : a * 0.03);
      for (const [k, q] of [[-1, a], [1, -a]]) { const x = face === 'side' ? q * 8 : k * 4; line(g, '#2a2a3a', 5, [[k * 2, -16], [x, -3]]); oval(g, x + side * 0.6, -1.6, 5, 2.6, INK); }
      shape(g, '#23233a', [[-10, -44], [10, -44], [9, -14], [4, -10], [0, -16], [-4, -10], [-9, -14]]); if (face !== 'up') { shape(g, '#fff', [[side - 4.5, -44], [side + 4.5, -44], [side, -24]]); shape(g, INK, [[side, -42], [side - 5, -45], [side - 5, -39]]); shape(g, INK, [[side, -42], [side + 5, -45], [side + 5, -39]]); }
      line(g, '#23233a', 5, [[-9, -40], [-13, -30 + a * 3, -11, -22]]); oval(g, -11, -21, 3, 3, '#fff'); line(g, '#23233a', 5, [[9, -40], [17, -36, 18, -44 + wave * 0.5]]); oval(g, 18, -46 + wave * 0.5, 3, 3, '#fff'); oval(g, 18, -50 + wave * 0.5, 13, 3, '#c3cedb'); oval(g, 18, -51 + wave * 0.5, 11, 2.2, '#eef3f8');
      oval(g, 0, -53, 7.5, 9.5, face === 'up' ? '#8a8a96' : '#f0cdb4'); for (const k of [-1, 1]) oval(g, k * 7, -55, 2.4, 5, '#8a8a96'); if (face !== 'up') { if (awake) for (const k of [-3, 3]) { oval(g, side * 0.7 + k, -54, 2.3, 2.5, '#fff'); oval(g, side * 0.7 + k + 0.4, -53.6, 1, 1.2, INK); } else for (const k of [-3, 3]) line(g, INK, 1.4, [[side * 0.7 + k - 2, -54], [side * 0.7 + k, -52.8, side * 0.7 + k + 2, -54]]); line(g, '#6a6a76', 1.8, [[side * 0.7 - 5.5, awake ? -59 : -57.5], [side * 0.7 - 1, -57.5]]); line(g, '#6a6a76', 1.8, [[side * 0.7 + 5.5, awake ? -59 : -57.5], [side * 0.7 + 1, -57.5]]); line(g, '#a8604a', 1.5, [[side * 0.7 - 2.5, -47], [side * 0.7 + 2.5, -47.4]]); }
      g.restore(); return;
    }
    if (id === 'bear') {
      const f = '#b9763f', d = '#96592b', c = '#e8bd86'; if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 4); if (run) g.rotate(a * 0.07);
      for (const k of [-1, 1]) { oval(g, k * 9 + (face === 'side' ? k * a * 5 : 0), -4 - Math.max(0, k * a) * 4, 8, 6, d); if (face !== 'up') oval(g, k * 9 + (face === 'side' ? k * a * 5 : 0), -3.5 - Math.max(0, k * a) * 4, 4.5, 3.2, c); }
      oval(g, 0, -20, 18, 17, f); if (face !== 'up') oval(g, side, -18, 11, 11, c);
      for (const k of [-1, 1]) line(g, d, 10, awake ? [[k * 14, -28], [k * 21, -40 + wave * k]] : [[k * 14, -26], [k * 15, -14]]);
      for (const k of [-1, 1]) { oval(g, k * 12, -59, 6.5, 6.5, d); oval(g, k * 12, -58.5, 3.5, 3.5, c); } oval(g, 0, -47, 16, 14.5, f);
      if (face !== 'up') { oval(g, side, -42, 7.5, 6, c); oval(g, side, -45, 3, 2.2, INK); for (const k of [-6, 6]) awake ? oval(g, side + k, -50, 2.8, 3, INK) : line(g, INK, 1.8, [[side + k - 3, -50], [side + k, -48, side + k + 3, -50]]); if (awake) { oval(g, side - 5.2, -51, 1, 1, '#fff'); oval(g, side + 6.8, -51, 1, 1, '#fff'); for (const k of [-1, 1]) line(g, INK, 2, [[side + k * 9.5, -57], [side + k * 3.5, -54.5]]); oval(g, side, -38.5, 3.8, 2.6 + Math.abs(wave) * 0.4, '#7f1729'); } }
      shape(g, '#e02d3c', [[0, -33], [-11, -38], [-11, -28]]); shape(g, '#e02d3c', [[0, -33], [11, -38], [11, -28]]); oval(g, 0, -33, 3, 3, '#ff6a74'); line(g, '#ffe0a8', 1.3, [[-14, -14], [-11, -20]]); g.restore(); return;
    }
    if (id === 'jack') {
      const up = awake ? 16 + Math.abs(a) * 9 : 0, w = 17; g.translate(0, -Math.abs(a) * 7); if (flip) g.scale(-1, 1);
      if (awake) { for (let i = 0; i < 4; i++) line(g, i % 2 ? '#ffd23f' : '#e8edf5', 3.6, [[-7, -30 - i * up / 4], [0, -27 - i * up / 4, 7, -32 - i * up / 4]]); const y = -30 - up; shape(g, '#8a4bd0', [[-12, y + 2], [12, y + 2], [9, y - 12], [-9, y - 12]]); for (const k of [-1, 1]) { line(g, '#e0508a', 5, [[k * 9, y - 9], [k * 20, y - 14 + wave * k]]); oval(g, k * 21, y - 15 + wave * k, 4, 4, '#fff'); } oval(g, 0, y - 20, 11, 10.5, '#fff1e2'); if (face !== 'up') { for (const k of [-4, 4]) { oval(g, side + k, y - 22, 2.8, 3.4, INK); oval(g, side + k + 0.6, y - 23, 1, 1, '#fff'); } oval(g, side, y - 18, 2.8, 2.8, '#e02d3c'); line(g, '#e02d3c', 2.4, [[side - 7, y - 15.5], [side, y - 9, side + 7, y - 15.5]]); } shape(g, '#e0508a', [[-11, y - 25], [-8, y - 40, -21, y - 36 + wave], [-14, y - 44, 0, y - 30]]); shape(g, '#2fa8c4', [[11, y - 25], [8, y - 40, 21, y - 36 - wave], [14, y - 44, 0, y - 30]]); oval(g, -21, y - 36 + wave, 3, 3, '#ffd23f'); oval(g, 21, y - 36 - wave, 3, 3, '#ffd23f'); shape(g, '#c8323f', [[-w, -29], [w, -29], [w + 9, -40], [-w + 7, -40]]); }
      box(g, -w, -30, w * 2, 29, 3, '#2f86c4'); box(g, -w, -30, w * 2, 5, 2, '#ffd23f'); box(g, -w, -6, w * 2, 5, 2, '#ffd23f'); shape(g, '#ffd23f', [[0, -24], [3, -18], [9, -17], [4.5, -13], [6, -7.5], [0, -10.5], [-6, -7.5], [-4.5, -13], [-9, -17], [-3, -18]]); line(g, '#e8edf5', 3, [[w, -16], [w + 6, -16], [w + 6, -22 + a * 4]]); oval(g, w + 6, -23 + a * 4, 3, 3, '#e02d3c'); if (!awake) { box(g, -w - 1, -34, w * 2 + 2, 6, 2, '#c8323f'); }
      g.restore(); return;
    }
    if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(a) * 2.5); if (run) g.rotate(face === 'side' ? 0.13 : a * 0.05);
    const L = { chef: ['#fbfaf5', '#e3dfd2', '#f0b491', '#3a3a48'], singer: ['#e0508a', '#b8316b', '#d99a72', '#b8316b'], mummy: ['#efe5c8', '#cdbf98', '#efe5c8', '#cdbf98'], king: ['#b3283d', '#7f1729', '#f0b98f', '#4b2a6b'] }[id];
    for (const [k, l] of [[-1, a], [1, -a]]) { const x = face === 'side' ? l * 7 : k * 6; line(g, L[3], 6, [[k * 3, -12], [x, -3]]); oval(g, x + side * 0.5, -1.6, 5.5, 3, id === 'mummy' ? '#cdbf98' : INK); }
    if (id === 'singer') shape(g, L[0], [[-9, -36], [9, -36], [21, -5], [0, 1, -21, -5]]); else oval(g, 0, -20, id === 'mummy' ? 12 : 16, 15, L[0]);
    if (id === 'singer') { line(g, '#f7b9d2', 2.4, [[-19, -8], [0, -2, 19, -8]]); oval(g, 0, -34, 9, 4, '#f7b9d2'); }
    if (id === 'king') { box(g, -16, -13, 32, 6, 3, '#fbf6ea'); for (const x of [-11, -3, 5, 12]) oval(g, x, -10, 1.3, 1.8, INK); }
    if (id === 'chef' && face !== 'up') { for (const y of [-25, -19, -13]) for (const k of [-3, 3]) oval(g, side + k, y, 1.3, 1.3, '#3a3a48'); shape(g, '#e02d3c', [[-8, -34], [8, -34], [3, -27], [-3, -27]]); }
    if (id === 'mummy') { for (let i = 0; i < 5; i++) line(g, L[1], 1.5, [[-11, -30 + i * 5], [0, -27 + i * 5, 11, -31 + i * 5]]); line(g, L[0], 3.5, [[-9, -15], [-19, -12 + wave], [-26, -17 - wave]]); }
    for (const k of [-1, 1]) line(g, id === 'singer' ? L[2] : L[1], 6, awake ? [[k * 12, -30], [k * 19, -38], [k * (18 + wave * 0.5), -47 + wave * k]] : [[k * 13, -28], [k * 17, -18], [k * 6, -14]]);
    if (id === 'chef' && awake) { g.save(); g.translate(18 + wave * 0.5, -49 + wave); g.rotate(0.6 + wave * 0.08); box(g, -10, -3, 20, 6, 3, '#c98f4a'); box(g, -14, -1.3, 28, 2.6, 1, '#8a5a2a'); g.restore(); }
    oval(g, 0, -44, 10.5, 10.5, face === 'up' && id !== 'mummy' ? { chef: '#3a2a22', singer: '#7a2f1f', king: '#eee7da' }[id] : L[2]);
    if (id === 'singer') { oval(g, 0, -56, 11, 9, '#9a3f28'); oval(g, -9, -49, 5, 7, '#9a3f28'); oval(g, 9, -49, 5, 7, '#9a3f28'); oval(g, 2, -65, 6, 5, '#9a3f28'); line(g, '#c25a3a', 1.6, [[-6, -57], [0, -62, 6, -56]]); }
    if (id === 'chef') { box(g, -8.5, -62, 17, 13, 2, '#fff'); for (const [x, y] of [[-8, -65], [0, -69], [8, -65]]) oval(g, x, y, 7.5, 7, '#fff'); box(g, -9.5, -53, 19, 4, 2, '#e3dfd2'); }
    if (id === 'king') { shape(g, '#4b6bb0', [[-10.5, -48], [-7, -62, 6, -63], [17, -56], [21, -44 + wave * 0.6], [13, -53], [10.5, -48]]); oval(g, 21, -43 + wave * 0.6, 3.6, 3.6, '#fbf6ea'); box(g, -11, -51, 22, 5, 2.5, '#fbf6ea'); }
    if (id === 'mummy') { line(g, L[1], 1.6, [[-9, -49], [0, -46, 9, -50]]); line(g, L[1], 1.6, [[-9, -39], [0, -37, 9, -40]]); if (face !== 'up') box(g, side - 8, -47, 16, 6, 3, '#3a3450'); }
    if (face !== 'up') {
      const x = side; if (awake) for (const k of [-4, 4]) { oval(g, x + k, -44, 3.1, 3.4, id === 'mummy' ? '#8dff9a' : '#fff'); oval(g, x + k + side * 0.2, -43.6, 1.3, 1.5, INK); } else for (const k of [-4, 4]) line(g, INK, 1.6, [[x + k - 2.5, -44], [x + k, -42.4, x + k + 2.5, -44]]);
      if (awake && id !== 'mummy') { line(g, INK, 2, [[x - 7.5, -50], [x - 2, -47.5]]); line(g, INK, 2, [[x + 7.5, -50], [x + 2, -47.5]]); }
      if (id === 'king') shape(g, '#eee7da', [[x - 9, -41], [x + 9, -41], [x + 7, -30, x, -25], [x - 7, -30, x - 9, -41]]);
      if (id === 'chef') for (const k of [-1, 1]) shape(g, '#3a2a22', [[x, -40], [x + k * 5, -42, x + k * 10, -38], [x + k * 5, -36, x, -38]]);
      oval(g, x, id === 'chef' ? -35.5 : -37.4, awake ? 3.4 : 1.5, awake ? 3 + Math.abs(wave) * 0.4 : 1.4, '#7f1729');
    }
    g.restore();
  }
  // The claw over the top floor of the factory. up: 0 on the floor, 1 near the ceiling.
  function claw(g, up, shut, r, warn) {
    oval(g, 0, 0, r * (1 - up * 0.25), r * 0.62 * (1 - up * 0.25), warn ? '#e02d3c90' : '#00000048'); g.strokeStyle = warn ? '#fff' : '#ffffff80'; g.lineWidth = 2.5; g.setLineDash([6, 6]); g.beginPath(); g.ellipse(0, 0, r, r * 0.62, 0, 0, 7); g.stroke(); g.setLineDash([]);
    const y = -14 - up * 95; line(g, '#59627a', 5, [[0, -700], [0, y - 26]]); box(g, -13, y - 32, 26, 18, 6, '#ff8f3d'); box(g, -13, y - 32, 26, 6, 3, '#ffc83d'); for (const k of [-1, 0, 1]) { const w = shut ? 9 : 22; line(g, '#c3cedb', 6, [[k * 7, y - 15], [k * w, y - 4], [k * w * 0.72, y + 12]]); oval(g, k * w, y - 4, 3.6, 3.6, '#8592a8'); }
  }
  // The Kraken in the ship's pool. up: 0 asleep with just its eyes showing, 1 risen and furious.
  function kraken(g, t, up, look) {
    const c = '#c2407a', d = '#8f2560', l = '#e8729f', y = -6 - up * 34 + Math.sin(t * 2.2) * 2; g.save(); g.beginPath(); g.rect(-60, -110, 120, 118); g.clip(); shape(g, d, [[-30, 14], [-34, y - 6, -24, y - 26], [-16, y - 52, 0, y - 54], [16, y - 52, 24, y - 26], [34, y - 6, 30, 14]]); shape(g, c, [[-27, 14], [-31, y - 8, -22, y - 27], [-15, y - 50, 0, y - 52], [13, y - 50, 20, y - 27], [27, y - 8, 24, 14]]); for (const [x, q, r] of [[-9, -40, 4], [4, -45, 3], [10, -35, 3.4], [-15, -28, 3]]) oval(g, x, y + q, r, r * 0.8, l);
    for (const k of [-11, 11]) { if (up > 0.3) { oval(g, k, y - 14, 8.5, 9, '#fff3b0'); box(g, k - 1.7 + look * 3.4, y - 21, 3.4, 14, 1.7, INK); shape(g, d, [[k - 10, y - (k < 0 ? 26 : 19)], [k + 10, y - (k < 0 ? 19 : 26)], [k + 10, y - 30], [k - 10, y - 30]]); } else { oval(g, k, y - 14, 8, 7, d); line(g, INK, 2, [[k - 6, y - 13], [k, y - 10, k + 6, y - 13]]); } } if (up > 0.3) shape(g, INK, [[-8, y + 4], [0, y - 4, 8, y + 4], [0, y + 9, -8, y + 4]]); g.restore();
  }
  // The six things on sale, drawn about 40 wide around 0,0.
  function tool(g, id) {
    if (id === 'banana') { shape(g, '#ffd23f', [[-17, -10], [-14, 12, 6, 14], [18, 5], [17, -1], [2, 5, -9, -13]]); line(g, '#c98f1a', 2, [[-13, -8], [-8, 9, 15, 3]]); box(g, -18, -15, 8, 6, 2, '#6a4a1a'); }
    if (id === 'gloves') { shape(g, '#e0394a', [[-16, 14], [-18, -14, 0, -16], [18, -14, 16, 14], [7, 14], [9, -5, 0, -6], [-9, -5, -7, 14]]); box(g, -16, 8, 9, 7, 1, '#e8edf5'); box(g, 7, 8, 9, 7, 1, '#e8edf5'); }
    if (id === 'slippers') { shape(g, '#8a6bd0', [[-19, 10], [-20, -6, -8, -5], [4, -4, 18, 3], [20, 10]]); box(g, -19, 8, 39, 5, 2, '#5a4190'); oval(g, 4, -5, 5, 5, '#fff'); }
    if (id === 'skates') { shape(g, '#ff7ab0', [[-13, -16], [0, -16], [2, -3], [16, 0], [17, 7], [-13, 7]]); box(g, -14, 6, 32, 3, 1, '#fff'); for (const x of [-9, 12]) { oval(g, x, 12, 5, 5, INK); oval(g, x, 12, 2, 2, '#ffd23f'); } line(g, '#fff', 2, [[-3, -11], [3, -11]]); line(g, '#fff', 2, [[-2, -6], [4, -6]]); }
    if (id === 'straps') { box(g, -13, -9, 26, 24, 6, '#3f8f63'); box(g, -10, 1, 20, 10, 3, '#5bb583'); line(g, '#ffc83d', 4, [[-8, -9], [-7, -18, 7, -18], [8, -9]]); box(g, -3, -2, 6, 6, 1, '#ffc83d'); }
    if (id === 'pockets') { shape(g, '#3f7fb0', [[-15, -10], [15, -10], [15, 8], [0, 18], [-15, 8]]); shape(g, '#2c5f88', [[-17, -14], [17, -14], [17, -5], [0, 4], [-17, -5]]); oval(g, 0, -4, 3, 3, '#ffd23f'); g.setLineDash([3, 3]); line(g, '#bfe0f5', 1.4, [[-11, 0], [-11, 7], [0, 14], [11, 7], [11, 0]]); g.setLineDash([]); }
    if (id === 'lockpick') { line(g, '#c3cedb', 4, [[-15, 12], [8, -9], [14, -8]]); line(g, '#8592a8', 4, [[-8, 16], [12, 3], [13, -2]]); box(g, -19, 6, 12, 10, 4, '#d8584a'); oval(g, 9, 13, 6, 6, '#ffc83d'); box(g, 7.8, 11, 2.6, 6, 1, INK); }
    if (id === 'hat') { shape(g, '#b3283d', [[-14, 4], [-15, -13, 0, -14], [15, -13, 14, 4]]); box(g, -15, 1, 30, 6, 2, '#ffd23f'); shape(g, INK, [[-17, 7], [17, 7], [11, 14, 0, 14], [-11, 14, -17, 7]]); oval(g, 0, -5, 4.5, 4.5, '#ffd23f'); }
    if (id === 'springs') { shape(g, '#e0394a', [[-14, -16], [-1, -16], [1, -6], [16, -3], [17, 3], [-14, 3]]); line(g, '#fff', 2, [[-4, -11], [3, -11]]); for (const x of [-8, 11]) line(g, '#c3cedb', 2.6, [[x - 5, 5], [x + 5, 7], [x - 5, 10], [x + 5, 13], [x - 5, 16]]); }
    if (id === 'fizz') { box(g, -10, -15, 20, 32, 4, '#ff5c95'); box(g, -10, -15, 20, 5, 2, '#dfe9f5'); shape(g, '#fff', [[2, -7], [-6, 4], [-1, 4], [-3, 12], [6, 0], [1, 0]]); for (const [x, y, r] of [[-6, -20, 2.4], [2, -21, 3], [8, -18, 2]]) oval(g, x, y, r, r, '#ffd23f'); }
    if (id === 'lift') { box(g, -15, -18, 30, 36, 4, '#3f7fb0'); box(g, -11, -9, 10, 23, 1, '#dfe9f5'); box(g, 1, -9, 10, 23, 1, '#dfe9f5'); shape(g, '#ffd23f', [[0, -17], [6, -11], [-6, -11]]); }
    if (id === 'smoke') { oval(g, -1, 4, 12, 12, INK); oval(g, -5, 0, 3.4, 3.4, '#8a7aa8'); line(g, '#c98f4a', 2.6, [[6, -5], [9, -14, 14, -11]]); for (const [x, y] of [[14, -15], [10, -18], [17, -10]]) oval(g, x, y, 2.4, 2.4, '#ffc83d'); }
  }
  // Icons for the six special moves, about 40 across.
  function power(g, id) {
    if (id === 'glide') { shape(g, '#f7f3ea', [[-19, 8], [-14, -14, 16, -17], [18, -8, 6, -4], [13, 0, 1, 3], [7, 7, -5, 8], [-10, 14, -19, 8]]); line(g, '#1f8f93', 2.4, [[-13, 6], [-6, -6, 9, -11]]); }
    if (id === 'fade') { shape(g, '#e9dcff', [[-13, 16], [-15, -18, 0, -18], [15, -18, 13, 16], [8, 10], [3, 16], [-3, 10], [-8, 16]]); oval(g, -5, -4, 2.6, 3.6, INK); oval(g, 5, -4, 2.6, 3.6, INK); }
    if (id === 'light') { shape(g, '#c8743a', [[-7, -6], [7, -6], [18, 4, 11, 16], [-11, 16], [-18, 4, -7, -6]]); box(g, -7, -11, 14, 5, 2, '#ffd23f'); shape(g, '#fff', [[0, -21], [6, -14], [2, -14], [2, -9], [-2, -9], [-2, -14], [-6, -14]]); line(g, '#fff', 2.6, [[-5, 5], [0, 1, 5, 5]]); }
    if (id === 'bow') { box(g, -10, -17, 20, 24, 2, INK); box(g, -10, -1, 20, 6, 0, '#e02d3c'); box(g, -18, 6, 36, 6, 3, INK); for (const [x, y] of [[-17, -10], [17, -10], [-14, 18], [14, 18]]) oval(g, x, y, 2.6, 2.6, '#ffd23f'); }
    if (id === 'zoom') { oval(g, 3, 6, 10, 8.5, '#fff6e2'); for (const [x, y] of [[-7, -4], [0, -10], [8, -10], [14, -3]]) oval(g, x, y, 3.8, 5, '#fff6e2'); for (const y of [-6, 3, 12]) line(g, '#ff9a86', 2.6, [[-20, y], [-12, y]]); }
    if (id === 'tea') { oval(g, 0, 4, 13, 11, '#ff9ccb'); line(g, '#ff9ccb', 4.4, [[10, 6], [17, 3, 18, -6]]); line(g, '#ff9ccb', 3.4, [[-11, -1], [-21, 0, -11, 10]]); box(g, -8, -9, 16, 4, 2, '#d9568f'); oval(g, 0, -11, 2.6, 2.6, '#d9568f'); oval(g, 0, 4, 4, 4, '#fff6e2'); }
  }
  const wings = (g, t) => { for (const k of [-1, 1]) { const f = Math.sin(t * 9) * 7; shape(g, '#14283f', [[0, -27], [k * 20, -40 - f, k * 40, -30 - f], [k * 33, -22 - f * 0.5], [k * 26, -20 - f * 0.4], [k * 20, -14], [k * 12, -12], [k * 5, -11]]); shape(g, '#f7f3ea', [[k * 14, -28 - f * 0.3], [k * 24, -31 - f * 0.7, k * 32, -27 - f * 0.8], [k * 22, -21, k * 14, -20]]); } };
  const clap = (g, y, t) => { const d = 3 + Math.abs(Math.sin(t * 14)) * 5; for (const k of [-1, 1]) { oval(g, k * d, y, 3.6, 5, '#fff6e2', k * 0.4); if (d < 4.5) line(g, '#ffd23f', 2, [[k * 9, y - 7], [k * 13, y - 11]]); } };
  const stars = (g, y, t) => { for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.57, x = Math.cos(a) * 14, Y = y + Math.sin(a) * 4; shape(g, '#ffd95e', [[x, Y - 5], [x + 1.5, Y - 1.5], [x + 5, Y], [x + 1.5, Y + 1.5], [x, Y + 5], [x - 1.5, Y + 1.5], [x - 5, Y], [x - 1.5, Y - 1.5]]); } };
  // Getaways: x runs 0..1 across the scene. Each thief leaves their own way, whatever they carry.
  const AWAY = {
    biscuit(g, t, w) { box(g, -16, -8, 32, 7, 3, '#e02d3c'); for (const x of [-12, 12]) { oval(g, x, 0, 4.5, 4.5, INK); oval(g, x, 0, 1.8, 1.8, '#fff'); } g.translate(0, -7 - Math.abs(Math.sin(t * 8)) * 2); root.Sprites.thief(g, 'biscuit', { face: 'side', m: 0.8, t, w }); line(g, '#ffd23f', 2, [[10, -20], [40, -26 + Math.sin(t * 9) * 3, 70, -18]]); },
    nan(g, t, w) { g.translate(0, -3 - Math.abs(Math.sin(t * 5)) * 1.5); box(g, -20, -13, 40, 9, 4, '#4f9a6b'); line(g, '#dfe6ec', 3, [[17, -12], [23, -32], [16, -34]]); box(g, 20, -26, 13, 10, 3, '#c98f4a'); for (const x of [-14, 15]) { oval(g, x, 0, 6, 6, INK); oval(g, x, 0, 2.4, 2.4, '#fff'); } g.translate(0, -11); root.Sprites.thief(g, 'nan', { face: 'side', m: 0, t, w }); },
    magpie(g, t, w) { g.rotate(Math.sin(t * 2.4) * 0.08 - 0.05); for (const k of [-1, 1]) { const f = Math.sin(t * 9) * 7; shape(g, '#14283f', [[0, -27], [k * 20, -40 - f, k * 38, -30 - f], [k * 32, -22 - f * 0.5], [k * 26, -22 - f * 0.4], [k * 20, -16], [k * 12, -14], [k * 5, -13]]); shape(g, '#f7f3ea', [[k * 14, -28 - f * 0.3], [k * 24, -31 - f * 0.7, k * 31, -27 - f * 0.8], [k * 22, -22, k * 14, -21]]); } root.Sprites.thief(g, 'magpie', { face: 'down', m: 0, t, w }); },
    velvet(g, t, w) { line(g, '#e9e4f4', 1.5, [[-600, -196], [600, 44]]); line(g, '#f1cf73', 3, [[-7, -73], [9, -70]]); line(g, '#7b2f8f', 4, [[-6, -27], [-3, -50, 0, -72]]); g.rotate(0.12 + Math.sin(t * 3) * 0.06); g.translate(0, 15); root.Sprites.thief(g, 'velvet', { face: 'side', m: 0.15, t, w }); },
    pocket(g, t, w) { box(g, -17, -5, 34, 4, 2, '#e8c34a'); for (const x of [-11, 11]) { oval(g, x, 0, 3.6, 3.6, INK); line(g, '#fff', 1, [[x, 0], [x + Math.cos(t * 20) * 3, Math.sin(t * 20) * 3]]); } g.translate(0, -5 - Math.abs(Math.sin(t * 6)) * 1.5); g.rotate(-0.08); root.Sprites.thief(g, 'pocket', { face: 'side', m: 0.5, t: t * 0.6, w }); },
    dapper(g, t, w) { g.rotate(Math.sin(t * 1.7) * 0.12); shape(g, '#d92f45', [[-32, -84], [-28, -112, 0, -113], [28, -112, 32, -84], [24, -90, 16, -84], [8, -90, 0, -84], [-8, -90, -16, -84], [-24, -90, -32, -84]]); shape(g, '#f3e6c4', [[-16, -84], [-12, -106, 0, -113], [12, -106, 16, -84], [8, -90, 0, -84], [-8, -90, -16, -84]]); line(g, '#7a4a2a', 2, [[0, -112], [0, -84], [12, -20]]); line(g, '#d99a2b', 4, [[7, -25], [12, -30, 9, -38]]); root.Sprites.thief(g, 'dapper', { face: 'down', m: 0.15, t: t * 0.5, w }); }
  };
  root.Sprites = { flat(on) { flat = on; }, thief, rank, claw, kraken, guard, dog, folk, gift, owner, tool, power, wings, clap, stars, AWAY, oval, box, shape, line, INK, LOOK };
})(globalThis);
