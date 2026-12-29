// The Unreliable Museum, drawn: the sneezing statue, the rolling case, the suit of armour and the two mummy cases, with their warnings on the floor.
// Rules are in unreliable.js. Reads a run, never changes it. Still pieces are inked once and kept (Deco.put). 0,0 of each piece is its spot on the floor.
((root) => {
  if (!root.Unreliable) return; // no rules, no pictures
  const { part, stroke: L, grad, box, oval, put } = root.Deco, U = root.Unreliable, INK = '#1c1019', G = '#e3b768', PALE = '#fff6e2', AMBER = '#ffb13d', H = 560, TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math;
  const P = (g, d, c, marks) => part(g, d, c, marks, 0), clamp = u => max(0, min(1, u)), mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u);
  const at = (g, x, y, f, a = 0, kx = 1, ky = kx) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (kx !== 1 || ky !== 1) g.scale(kx, ky); f(); g.restore(); };
  const shade = (g, x, y, a, b, k = 0.3) => { g.save(); g.globalAlpha = k; oval(g, x, y, a, b, '#04090f'); g.restore(); };
  const line = (g, c, w, f, cap = 'round') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
  const words = (g, s, x, y, size) => { g.font = `400 ${size}px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(s, x, y); g.fillStyle = PALE; g.fillText(s, x, y); };

  // ---- warnings on the floor. A dashed ring marks where not to stand; a thick band runs round it as time runs out.
  function circle(g, x, y, r, k, sign) {
    g.save(); g.globalAlpha = 0.3 + 0.16 * k; oval(g, x, y, r, r, INK); g.globalAlpha = 1; g.setLineDash([7, 6]); line(g, PALE, 1.8, () => g.arc(x, y, r - 1, 0, TAU), 'butt'); g.setLineDash([]);
    if (k > 0.01) for (const [c, w] of [[INK, 8], [AMBER, 4.6]]) line(g, c, w, () => g.arc(x, y, r - 3, -PI / 2, -PI / 2 + TAU * min(1, k)), 'butt');
    if (sign) { g.globalAlpha = 0.9; at(g, x, y, () => sign(g)); } g.restore();
  }
  const twice = (g, d, w = 2.6) => { L(g, d, INK, w + 3); L(g, d, PALE, w); };
  const SIGN = {
    axe: g => { twice(g, 'M-7 9 L5 -8'); P(g, 'M1 -13 C9 -13 13 -7 12 1 C8 -3 3 -5 -2 -6Z', INK); P(g, 'M3 -11 C8 -11 11 -7 10.6 -2 C8 -4 4 -6 0 -7Z', PALE); },
    swap: g => twice(g, 'M-10 -4 H8 L3 -9 M10 5 H-8 L-3 10'), // in at one, out at the other
    wind: (g, r, k) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + PI / 8, e = mix(40, r - 12, k); at(g, cos(a) * e, sin(a) * e, () => twice(g, 'M-6 -5 L1 0 L-6 5', 2.4), a); } }
  };
  function road(g, o, t, still) {
    const k = o.mode === 'go' ? 1 : clamp(o.k), w = o.way, a = o.x, b = o.to + w * 30, x0 = min(a, b), n = abs(b - a), y = o.y, h = 24, go = still ? 18 : (t * (40 + 50 * k)) % 36; if (n < 8) return;
    g.save(); g.beginPath(); g.rect(x0, y - h - 4, n, h * 2 + 8); g.clip(); g.globalAlpha = 0.26 + 0.16 * k; box(g, x0, y - h, n, h * 2, 0, INK); g.globalAlpha = 0.9;
    for (let i = 0; i * 36 < n + 40; i++) at(g, a + w * (i * 36 - 18 + go), y, () => { L(g, 'M-6 -13 L6 0 L-6 13', INK, 8); L(g, 'M-6 -13 L6 0 L-6 13', PALE, 4); }, 0, w, 1);
    g.globalAlpha = 1; for (const s of [-1, 1]) { g.setLineDash([7, 6]); line(g, PALE, 1.8, () => { g.moveTo(a, y + s * h); g.lineTo(b, y + s * h); }, 'butt'); g.setLineDash([]); for (const [c, q] of [[INK, 7], [AMBER, 4]]) line(g, c, q, () => { g.moveTo(a, y + s * h); g.lineTo(a + (b - a) * k, y + s * h); }, 'butt'); } g.restore();
  }

  // ---- the statue: a marble worthy with a very large nose
  const M = ['#fdfaf2', '#d9d4dc', '#a7a2b4', '#77718a'];
  const plinth = g => {
    box(g, -24, -31, 48, 38, 2, grad(g, 0, -31, 0, 7, '#8f86a6', '#c2bace')); box(g, -20, -28, 40, 31, 2, '#7a7192'); box(g, -24, 4, 48, 15, 2, grad(g, -24, 0, 24, 0, '#8a80a2', '#cfc8da', '#70678a')); box(g, -24, 4, 48, 2.6, 1, '#f1ecf6'); box(g, -24, 15, 48, 4, 1, '#5d5576'); box(g, -11, 7.6, 22, 6.4, 1, G); L(g, 'M-7 10.8 H7', '#5a3d18', 1.4);
  };
  const chest = g => P(g, 'M-20 -6 C-22 -22 -14 -27 -6 -29 V-38 H6 V-29 C14 -27 22 -22 20 -6 C10 -1 -10 -1 -20 -6Z', grad(g, -20, 0, 20, 0, M[0], M[0], M[1], M[2]), [['M4 -38 H6 V-29 C14 -27 22 -22 20 -6 L12 -4 C14 -16 10 -24 4 -28Z', M[2]], ['M-20 -9 C-12 -12 2 -20 9 -28 L15 -25 C8 -15 -6 -6 -17 -4Z', M[1]], ['M-18 -10 C-8 -13 2 -20 10 -27 L11.6 -26 C4 -17 -7 -10 -17.6 -7.6Z', M[3]], ['M-7 -31 C-2 -28 3 -28 7 -31 L7 -29 C2 -26 -3 -26 -7 -29Z', M[2]]]);
  const HEAD = mood => g => { // 0,0 is the middle of the face
    P(g, 'M-17 -8 C-17 -24 17 -24 17 -8 C18 4 15 20 0 22 C-15 20 -18 4 -17 -8Z', grad(g, -17, 0, 17, 0, M[0], M[0], M[1], M[2])); for (const s of [-1, 1]) oval(g, s * 17.4, 0, 3, 5.4, s < 0 ? M[0] : M[2]);
    for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) * PI / 7; oval(g, cos(a) * 16, -9 + sin(a) * 11.5, 5, 5, i > 4 ? M[2] : M[1]); oval(g, cos(a) * 16 - 1, -10 + sin(a) * 11.5, 3, 3, i > 4 ? M[1] : M[0]); }
    for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, j = i % 4; at(g, s * (15.5 - j * 3.8), -11 - j * 2.1, () => { oval(g, 0, 0, 4.6, 2.2, '#8a5f1e'); oval(g, -0.4, -0.5, 3.8, 1.5, '#f0cd84'); }, s * (1 - j * 0.3)); }
    const brow = mood === 'calm' || mood === 'sniff' ? 0 : mood === 'choo' ? 2.5 : -2; for (const s of [-1, 1]) {
      const X = s * 8; if (mood === 'calm') { oval(g, X, -1.5, 4.6, 3.4, M[3]); oval(g, X, -1, 3.8, 2.7, '#ffffff'); L(g, `M${X - 4.8} -2.4 q4.8 -3.6 9.6 0`, INK, 1.7); }
      else if (mood === 'choo') L(g, `M${X + s * 4.6} -5 L${X - s * 3} -1.4 L${X + s * 4.6} 2`, INK, 2.3); else if (mood === 'sniff') { oval(g, X, -0.6, 4.6, 2.6, '#ffffff'); L(g, `M${X - 5} -1.4 H${X + 5}`, INK, 2.2); L(g, `M${X - 3} 3.4 q3 1.6 6 0`, M[3], 1.3); } else L(g, `M${X - 4.6} -0.6 q4.6 ${mood === 'ah' ? -3 : -5} 9.2 0`, INK, 2.2);
      L(g, `M${X - s * 4.6} ${-6.6 + brow * (mood === 'choo' ? 1 : 0.6)} L${X + s * 5} ${-7 - brow * 0.4}`, M[3], 2.4);
    }
    if (mood === 'calm') L(g, 'M-4.5 15.6 q4.5 1.6 9 -0.4', INK, 1.8); else if (mood === 'sniff') L(g, 'M-4.5 16.6 q4.5 -3 9 0', INK, 1.8); else { const [a, b] = { ah: [3.6, 3], aah: [6, 5], choo: [8, 5.4] }[mood]; oval(g, 0, 16, a, b, INK); oval(g, 0, 16 + b * 0.4, a * 0.6, b * 0.42, '#8f4a5a'); if (mood === 'choo') box(g, -5, 11.4, 10, 2.2, 1, '#ffffff'); }
  };
  const nose = pink => g => { P(g, 'M-3.4 -9 C-4 -2 -9 1 -9 6 C-9 11 -4 11.4 0 10.4 C4 11.4 9 11 9 6 C9 1 4 -2 3.4 -9Z', pink ? grad(g, -8, 0, 9, 0, '#fff0ec', '#f3b9b4', '#cf8d92') : grad(g, -8, 0, 9, 0, '#ffffff', M[0], M[2])); oval(g, -3.8, 8.8, 2.1, 1.5, '#4a4058'); oval(g, 3.8, 8.8, 2.1, 1.5, '#4a4058'); oval(g, -3, 3, 1.8, 2.8, '#ffffffd0'); };
  function statue(g, add, o, t, still) {
    const m = o.mode, k = clamp(o.k), up = m === 'warn' ? ease(k) : 0, mood = m === 'warn' ? k < 0.45 ? 'ah' : 'aah' : m === 'go' ? 'choo' : m === 'rest' && k < 0.8 ? 'sniff' : 'calm', sneeze = m === 'go' ? still ? 1 : 1 - k * 0.6 : 0;
    add(o.y + 19, () => {
      put(g, 'fickle-plinth', o.x, o.y, -34, -40, 68, 66, plinth, 1.2, q => shade(q, 3, 15, 29, 9)); put(g, 'fickle-chest', o.x, o.y, -28, -44, 56, 48, chest, 1.2);
      at(g, o.x + sneeze * 1, o.y - 47 - up * 7 + sneeze * 9, () => {
        put(g, 'fickle-head-' + mood, 0, 0, -26, -30, 52, 58, HEAD(mood), 1.2);
        const twitch = still ? 0 : m === 'warn' ? sin(t * 24) * 0.16 * (0.5 + k) : m === 'still' ? sin(t * 1.3) > 0.93 ? sin(t * 26) * 0.08 : 0 : 0, z = 1 + up * 0.55 + sneeze * 0.3; at(g, 0, 1, () => put(g, 'fickle-nose' + (m === 'still' ? '' : 'p'), 0, 0, -14, -14, 28, 30, nose(m !== 'still'), 1.1), twitch, z, z);
        if (mood === 'sniff') { const d = still ? 5 : 3 + (t * 0.6 % 1) * 4; P(g, `M4 ${10} q3 ${d} 0 ${d + 2} q-3 -2 0 ${-d - 2}Z`, '#9fd8ee'); }
      }, m === 'warn' ? -0.1 * up : sneeze * 0.05, 1, 1);
    });
    if (m === 'warn') add(H + 1, () => words(g, k < 0.45 ? 'ah…' : 'ah… ah…', o.x, o.y - 84, 15 + k * 4));
    if (m === 'go') {
      const u = still ? 0.8 : clamp(k * 1.5), a0 = still ? 1 : 1 - clamp((k - 0.55) / 0.45); const gust = back => { g.save(); g.globalAlpha = a0; const r = mix(30, U.SNEEZE.r - 8, ease(u)); // every way at once, but never across the face
        for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.31; if (sin(a) < -0.1 !== back) continue; at(g, o.x + cos(a) * r, o.y + sin(a) * r, () => { const d = 'M-26 -4 C-14 -8 -2 -8 4 -3 C9 2 3 8 -1 4 M-20 4 C-14 2 -9 2 -5 4'; L(g, d, INK, 6); L(g, d, PALE, 3); }, a); }
        if (!back) words(g, 'CHOO!', o.x, o.y - 78, 22); g.restore(); }; add(o.y + 18.9, () => gust(true)); add(H + 1, () => gust(false));
    }
  }

  // ---- the rolling case. The back is drawn before what is inside it and the front after, so the prize sits in the glass.
  const rail = (g, x, y, h) => { box(g, x - 2.2, y - 0.5, 4.4, h + 1, 1.4, INK); box(g, x - 1.2, y, 2.4, h, 1, '#f3d694'); };
  const caseBack = g => {
    box(g, -22, -54, 44, 28, 1, '#9fc4d42a'); box(g, -23, -28, 46, 31, 2, '#6a3a26'); box(g, -20, -25, 40, 25, 2, grad(g, 0, -25, 0, 0, '#241f4e', '#3f3780')); oval(g, 0, -1.6, 14, 4, '#17133a'); P(g, 'M-14 -5 C-8 -8 8 -8 14 -5 L12 0 C4 2 -4 2 -12 0Z', '#8a2f4a', [['M-14 -5 C-8 -8 8 -8 14 -5 C8 -3 -8 -3 -14 -5Z', '#b8506a']]);
    box(g, -23, 1, 46, 11, 2, grad(g, 0, 1, 0, 12, '#9a5a38', '#5a2c1c')); box(g, -23, 1, 46, 2.2, 1, G); rail(g, -21.5, -54, 28); rail(g, 21.5, -54, 28); box(g, -23, -55, 46, 3, 1, G);
  };
  const caseFront = g => { rail(g, -21.5, -26, 28); rail(g, 21.5, -26, 28); box(g, -23.6, -28.6, 47.2, 4.2, 1.6, INK); box(g, -23, -28, 46, 3, 1, '#f3d694'); for (const s of [-1, 1]) L(g, `M${s * 21.8} -53 V-27`, G, 1.8); g.globalAlpha = 0.32; P(g, 'M-17 -50 h7 l-9 19 h-2 v-10Z', '#ffffff'); g.globalAlpha = 0.24; P(g, 'M13 -23 h5 l-3 21 h-5Z', '#ffffff'); g.globalAlpha = 1; };
  const wheel = g => { oval(g, 0, 0, 6, 6, '#8a5f1e'); oval(g, 0, 0, 4.6, 4.6, '#f0cd84'); L(g, 'M-4 0 H4 M0 -4 V4', '#7a4f18', 1.5); oval(g, 0, 0, 1.6, 1.6, '#7a4f18'); };
  function glass(g, add, o, t, still) {
    const m = o.mode, k = clamp(o.k), lean = m === 'warn' ? still ? o.way * 0.09 : sin(t * 17) * (0.025 + 0.05 * k) : m === 'go' ? -o.way * 0.05 : 0, side = lean > 0 ? 18 : -18, tip = f => at(g, o.x + (lean ? side : 0), o.y + 13, () => at(g, lean ? -side : 0, -13, f), lean), spin = m === 'go' ? o.x / 6 : 0;
    add(o.y + 14.9, () => {
      shade(g, o.x + 2, o.y + 15, 27, 8); if (m === 'go') for (let i = 0; i < 4; i++) { const x = o.x - o.way * (30 + (i % 2) * 6), y = o.y - 30 + i * 13; line(g, INK, 5, () => { g.moveTo(x, y); g.lineTo(x - o.way * (16 + (i % 2) * 8), y); }); line(g, PALE, 2.4, () => { g.moveTo(x, y); g.lineTo(x - o.way * (16 + (i % 2) * 8), y); }); }
      tip(() => put(g, 'fickle-case', 0, 0, -32, -62, 64, 82, caseBack, 1.2)); for (const x of [-16, 16]) { const lift = lean && x * side < 0 ? abs(sin(lean)) * 32 : 0; at(g, o.x + x, o.y + 14 - lift, () => put(g, 'fickle-wheel', 0, 0, -10, -10, 20, 20, wheel, 1.1), spin); }
    });
    add(o.y + 15.3, () => tip(() => { put(g, 'fickle-glass', 0, 0, -32, -62, 64, 82, caseFront, 0); if (m !== 'still' || o.t < 1.2) at(g, 0, 7.4, () => { L(g, 'M-7 0 H6 M2 -3.2 L6.4 0 L2 3.2', INK, 4.6); L(g, 'M-7 0 H6 M2 -3.2 L6.4 0 L2 3.2', PALE, 2.2); }, 0, o.way, 1); }));
  }

  // ---- the suit of armour. Everything is drawn as if its axe side were the right, then turned round for the other side.
  const S = ['#f3f6fb', '#b9c3d6', '#7f8aa4', '#4b5470'];
  const legs = g => { box(g, -17, -20, 34, 22, 3, '#5a3a5a'); box(g, -17, -20, 34, 20, 3, '#8a6488'); box(g, -17, 0, 34, 6, 2, '#3f2740'); box(g, -17, -0.6, 34, 1.8, 1, G); for (const x of [-7, 7]) { P(g, `M${x - 5} -30 H${x + 5} L${x + 4.4} -6 H${x - 4.4}Z`, grad(g, x - 5, 0, x + 5, 0, S[0], S[1], S[2])); oval(g, x, -18, 5.4, 3.8, S[1]); oval(g, x - 1, -19, 3, 1.8, S[0]); P(g, `M${x - 5} -9 H${x + 5} C${x + 10} -6 ${x + 9} -3 ${x + 8} -3 H${x - 5}Z`, S[2]); L(g, `M${x - 4} -9 H${x + 5}`, S[0], 1.4); } };
  const torso = g => { // 0,0 is the waist
    P(g, 'M-12 -1 L-15 6 H15 L12 -1Z', grad(g, -14, 0, 14, 0, S[0], S[1], S[3]), [['M-0.8 -1 h1.6 v7 h-1.6Z', S[3]]]); P(g, 'M-13 -24 C-6 -28 6 -28 13 -24 C16 -14 12 -4 11 0 H-11 C-12 -4 -16 -14 -13 -24Z', grad(g, -13, 0, 13, 0, S[0], S[0], S[1], S[2], S[3])); L(g, 'M0 -25 V-1', S[2], 1.3); box(g, -11.6, -3, 23.2, 3.6, 1, G); P(g, 'M0 -19 l4 3 -1 6 -3 3 -3 -3 -1 -6Z', '#a8324a', [['M0 -19 l4 3 -1 6 -3 3Z', '#7a1f34']]);
    at(g, 0, -34, () => { P(g, 'M-2 -12 C-16 -26 -22 -10 -17 2 C-14 -5 -10 -8 -3 -9Z', '#c2324a', [['M-4 -13 C-13 -20 -18 -12 -17 -4 C-14 -12 -9 -13 -4 -11Z', '#ef6a78']]); P(g, 'M-10 8 C-12 -8 -8 -13 1 -13 C9 -13 12 -6 12 0 L10 8 C4 11 -5 11 -10 8Z', grad(g, -10, 0, 12, 0, S[0], S[0], S[1], S[2])); P(g, 'M-4 -4 H13 V0 H-4Z', INK); for (const x of [1.4, 7.6]) oval(g, x, -2, 1.7, 1.3, '#ffe9a8'); L(g, 'M1 3 v4 M4.4 3 v4 M7.8 3 v3.6', S[3], 1.5); L(g, 'M-1 -13 V-5', G, 2); });
  };
  const axe = g => { box(g, -1.9, -50, 3.8, 58, 1.6, grad(g, -2, 0, 2, 0, '#c08a50', '#6b3f22')); P(g, 'M1 -53 C11 -62 21 -56 22 -42 C22 -34 17 -29 12 -28 C13 -35 9 -39 1 -39Z', grad(g, 2, 0, 22, 0, S[2], S[1], S[0]), [['M17 -56 C24 -50 24 -36 12 -28 C17 -36 20 -46 17 -56Z', '#ffffff']]); P(g, 'M-1 -51 L-10 -47 L-1 -42Z', S[2]); box(g, -3, -54, 6, 16, 1.6, G); oval(g, 0, 8, 3, 3, G); };
  // Where the axe is held (x, y), how it is turned, and how far the suit leans, at each moment.
  const POSE = { rest0: [16, -24, 0, 0], up: [2, -62, -0.45, -0.2], down: [14, -45, 2.3, 0.3], tug: [9, -50, 2.24, 0.12] }, blend = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
  function armour(g, add, o, t, still) {
    const m = o.mode, k = clamp(o.k), w = o.way; let p = POSE.rest0;
    if (m === 'warn') p = blend(POSE.rest0, POSE.up, still ? 1 : ease(clamp(k * 1.25))); if (m === 'go') p = blend(POSE.up, POSE.down, still ? 1 : clamp(k * 3.4)); if (m === 'rest') p = k > 0.86 ? blend(POSE.tug, POSE.rest0, still ? 1 : ease((k - 0.86) / 0.14)) : still ? POSE.down : blend(POSE.down, POSE.tug, 0.5 - 0.5 * cos(t * 5));
    const shake = still || m !== 'warn' ? 0 : sin(t * 21) * 0.02, lean = p[3] + shake, down = m === 'go' || (m === 'rest' && k <= 0.86);
    const arm = s => { const sx = s * 11 * cos(lean) + 21 * sin(lean), sy = -29 + s * 11 * sin(lean) - 21 * cos(lean), hx = p[0] - sin(p[2]) * (s > 0 ? 7 : -3), hy = p[1] + cos(p[2]) * (s > 0 ? 7 : -3), ex = (sx + hx) / 2 + s * 5, ey = (sy + hy) / 2 + 5; for (const [c, q] of [[INK, 10.4], [s > 0 ? S[1] : S[2], 7]]) line(g, c, q, () => { g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); }); oval(g, sx, sy, 6.8, 6.2, INK); oval(g, sx, sy, 5.4, 4.8, S[1]); oval(g, sx - 1.2, sy - 1.2, 2.8, 2.2, S[0]); return [hx, hy]; };
    add(o.y + 6, () => at(g, o.x, o.y, () => {
      put(g, 'fickle-legs', 0, 0, -26, -38, 52, 52, legs, 1.2, q => shade(q, 2, 3, 22, 7)); const back = arm(-1); at(g, 0, -29, () => put(g, 'fickle-torso', 0, 0, -30, -66, 60, 80, torso, 1.2), lean);
      if (!down) { at(g, p[0], p[1], () => put(g, 'fickle-axe', 0, 0, -18, -66, 48, 84, axe, 1.2), p[2]); const front = arm(1); for (const [x, y] of [back, front]) { oval(g, x, y, 5, 4.8, INK); oval(g, x, y, 3.7, 3.5, S[0]); } }
    }, 0, w, 1));
    if (down) add(o.at.y + 7, () => at(g, o.x, o.y, () => at(g, p[0], p[1], () => put(g, 'fickle-axe', 0, 0, -18, -66, 48, 84, axe, 1.2), p[2]), 0, w, 1)); // under anything still lying there to take
    if (down) add(o.y + 6.1, () => at(g, o.x, o.y, () => { const b = arm(1); for (const [x, y] of [b]) { oval(g, x, y, 5, 4.8, INK); oval(g, x, y, 3.7, 3.5, S[0]); } if (m === 'rest' && !still) for (const i of [0, 1]) { const u = (t * 0.8 + i / 2) % 1; g.globalAlpha = 0.8 * (1 - u); P(g, `M${-12 - i * 8} ${-78 - u * 8} q3 5 0 6 q-3 -1 0 -6Z`, '#9fd8ee'); g.globalAlpha = 1; } }, 0, w, 1));
  }
  const crack = g => { const d = 'M0 0 L-12 -7 L-20 -3 M0 0 L-9 9 L-18 12 M0 0 L10 10 L9 17 M0 0 L15 3 L22 -3 M0 0 L4 -12 L12 -17'; L(g, d, INK, 4); L(g, d, '#00000070', 6); L(g, d, INK, 2.6); oval(g, 0, 0, 7, 5, INK); };

  // ---- the mummy cases. Two of a kind, joined at the back by nobody knows what. 0,0 is the foot.
  const outline = 'M-13 2 L-20 -48 C-22 -62 -15 -78 0 -78 C15 -78 22 -62 20 -48 L13 2Z';
  const shell = g => { box(g, -22, -10, 44, 12, 2, '#4a2f3a'); box(g, -22, -11, 44, 3, 1, '#8a6a4a'); P(g, outline, '#7a4d1e'); at(g, 0, -4, () => P(g, outline, '#150d20'), 0, 0.84, 0.88); for (const [x, y] of [[-6, -52], [7, -44], [-3, -30], [5, -20], [2, -60]]) oval(g, x, y, 1.1, 1.1, '#fff6e2'); };
  const lid = g => {
    P(g, outline, grad(g, -20, 0, 20, 0, '#f6d98c', '#e0ab48', '#9a6722')); at(g, 0, -4, () => P(g, outline, grad(g, -18, 0, 18, 0, '#2f7f9a', '#1f5f7f', '#143f5c')), 0, 0.87, 0.9);
    P(g, 'M-15 -40 C-17 -66 -9 -72 0 -72 C9 -72 17 -66 15 -40 L8 -38 H-8Z', '#f0c868'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) L(g, `M${s * 8.6} ${-62 + i * 5} L${s * (13.6 + min(i, 1))} ${-60 + i * 5}`, '#1b4a6a', 2.3); oval(g, 0, -55, 8.4, 10.4, '#d08f4a'); oval(g, -0.8, -55.6, 7.4, 9.4, '#eab676');
    for (const s of [-1, 1]) { oval(g, s * 3.6, -56, 2.6, 1.7, '#ffffff'); oval(g, s * 3.6, -56, 1.2, 1.5, INK); L(g, `M${s * 1} -57.4 q${s * 3} -2.4 ${s * 6.4} 0.4`, INK, 1.5); } L(g, 'M-2.4 -49.6 q2.4 1.6 4.8 0', '#7a3a24', 1.4); box(g, -1.7, -46, 3.4, 8, 1.4, '#1b4a6a'); P(g, 'M-2.4 -66 q2.4 -7 4.8 0Z', '#c2324a');
    L(g, 'M-12 -30 L9 -22 M12 -30 L-9 -22', '#f0c868', 4.6); for (const y of [-15, -8]) { L(g, `M${-13.4 - (y + 8) * -0.12} ${y} H${13.4 + (y + 8) * -0.12}`, '#f0c868', 2.4); } oval(g, 0, -3, 3.4, 2.4, '#c2324a'); L(g, 'M-9 -11.6 h3 M-2 -11.6 h4 M6 -11.6 h3', PALE, 1.6);
  };
  const wrap = (g, d, w) => { L(g, d, INK, w + 3.6); L(g, d, '#d3c39c', w); L(g, d, '#f7edd2', w - 3); };
  function mummy(g, add, o, t, still) {
    const m = o.mode, k = clamp(o.k); let gap = 0; // 0 is shut, 1 is wide open
    if (m === 'warn') gap = still ? 0.3 : 0.1 + 0.12 * k + 0.07 * sin(t * 19 + o.n); if (m === 'go') gap = still ? 1 : clamp(k * 5); if (m === 'rest') gap = still ? 0 : 1 - clamp(k * 14);
    add(o.y + 2, () => {
      put(g, 'fickle-shell', o.x, o.y, -32, -90, 64, 100, shell, 1.2, q => shade(q, 3, 1, 25, 7)); if (gap > 0.15) for (const s of [-1, 1]) { const x = o.x + 5 + s * 3.6 + (m === 'warn' ? 6 : 0); oval(g, x, o.y - 53, 2.5, 3, '#fff3b0'); oval(g, x, o.y - 52.6, 1.1, 1.5, INK); }
      const z = max(0.2, 1 - gap * 0.8); at(g, o.x - 20 - gap * 5, o.y, () => put(g, 'fickle-lid', 20, 0, -32, -90, 64, 100, lid, 1.2), gap ? -0.05 * gap + (still || m !== 'warn' ? 0 : sin(t * 23 + o.n) * 0.02) : 0, z, 1); // hinged on the left
      if (m === 'warn' && !still) for (const s of [-1, 1]) twice(g, `M${o.x + s * 27} ${o.y - 62} l${s * 6} -4 M${o.x + s * 27} ${o.y - 50} h${s * 7}`, 2);
      if (m === 'warn') at(g, o.x + 20 - gap * 22, o.y - 34, () => { for (let i = 0; i < 4; i++) wrap(g, `M-5 ${i * 4} H${3 + (i % 2)}`, 4); }); // fingers round the edge
      if (m === 'rest' && k < 0.85) wrap(g, `M${o.x + 15} ${o.y - 24} q8 3 5 11 q-3 6 3 9`, 5);
    });
    if (m === 'go') add(o.at.y + 14, () => { // the arm reaches right out to the spot in front
      const u = still ? 1 : sin(clamp(k * 1.15 + 0.12) * PI), x = o.x + 5, y0 = o.y - 40, y = mix(y0, o.at.y - 12, u), X = x - 4 * u; wrap(g, `M${x} ${y0} Q${x + 15 * u} ${(y0 + y) / 2} ${X} ${y}`, 11); for (let i = 1; i < 6; i++) { const q = i / 6, bx = mix(mix(x, x + 15 * u, q), mix(x + 15 * u, X, q), q), by = mix(y0, y, q); L(g, `M${bx - 4} ${by - 2} L${bx + 4} ${by + 1.6}`, '#a8946c', 1.2); }
      for (const a of [-0.75, -0.25, 0.25, 0.75]) wrap(g, `M${X} ${y} L${X + sin(a) * 12} ${y + cos(a) * 11}`, 4.4); oval(g, X, y, 6.6, 6, '#d3c39c'); oval(g, X - 0.8, y - 0.8, 5, 4.4, '#f7edd2'); wrap(g, `M${X + 6} ${y - 6} q9 3 6 12`, 4);
    });
  }

  const DRAW = { statue, case: glass, armour, mummy };
  function under(g, run, t = 0, still = false) {
    for (const o of run.floor.fickle.things) {
      const k = clamp(o.k), w = o.mode === 'warn'; if (o.id === 'statue' && w) circle(g, o.x, o.y, U.SNEEZE.r, k, q => SIGN.wind(q, U.SNEEZE.r, k)); if (o.id === 'case' && (w || o.mode === 'go')) road(g, o, t, still); if (o.id === 'mummy' && w) circle(g, o.at.x, o.at.y, U.MUMMY.r, k, SIGN.swap);
      if (o.id === 'armour') { if (w) circle(g, o.at.x, o.at.y, U.AXE.r, k, SIGN.axe); if ((o.mode === 'go' && (still || k > 0.29)) || o.mode === 'rest') { g.save(); g.globalAlpha = o.mode === 'rest' ? 1 - clamp((k - 0.7) / 0.3) : 1; put(g, 'fickle-crack', o.at.x, o.at.y, -28, -24, 56, 48, crack, 0); g.restore(); } }
    }
  }
  function draw(g, add, run, t = 0, still = false) { for (const o of run.floor.fickle.things) if (DRAW[o.id]) DRAW[o.id](g, add, o, t, still); }
  { const p = root.Scenery.PLACES.museum; if (p && p.rugs) p.rugs.fickle = p.rugs.plain; }
  root.UnreliableArt = { under, draw };
  root.Fickle.push({ under, draw });
})(globalThis);
