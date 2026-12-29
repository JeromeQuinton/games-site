// The stuffed bear of the Unreliable Museum. Moth-eaten, glass-eyed, properly labelled, and only ever wants a hug. It creeps up on whoever isn't looking.
// Reads a run, never changes it. Each pose is inked once and kept (Deco.put). Drawn facing right; facing left is the same picture turned over.
((root) => {
  if (!root.Unreliable) return;
  const D = root.Deco, { part, stroke: L, oval, grad, put } = D, P = (g, d, c, marks) => part(g, d, c, marks, 0), { sin, cos, abs, max, min, PI, floor, hypot } = Math, TAU = PI * 2;
  const INK = '#1c1019', FUR = '#b17a45', LIT = '#cf9a5f', DARK = '#7d4f2b', BALD = '#e6bf93', FLUFF = '#fff6e2', BRASS = '#f0c04c', PALE = '#fff3d0';
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); if (a) g.rotate(a); f(); g.restore(); };
  // A limb: a thick line with a paw on the end. pad: the sole or palm shows.
  const limb = (g, d, x, y, r, c = FUR, pad) => { L(g, d, INK, 15); L(g, d, c, 12.6); oval(g, x, y, r + 1.2, r + 1.2, INK); oval(g, x, y, r, r, c); if (pad) { oval(g, x, y + 1, r * 0.52, r * 0.46, BALD); for (const k of [-1, 0, 1]) oval(g, x + k * r * 0.46, y - r * (k ? 0.36 : 0.56), r * 0.17, r * 0.17, BALD); } };
  // Where the moths have been: a bare patch with holes in it, and a tuft of stuffing.
  const moth = (g, x, y, k = 1) => at(g, x, y, 0, () => { g.scale(k, k); P(g, 'M-5 0 C-6 -5 -1 -6 1 -4.6 C5 -6 7 -1 5 1.4 C5 5 -1 5.4 -2 3.6 C-5 4 -5.6 2 -5 0Z', BALD); oval(g, -1.4, -1, 1.2, 1.1, DARK); oval(g, 2, 1.2, 1, 1, DARK); });
  const tuft = (g, x, y) => { for (const [a, b, r] of [[-3, 0, 2.7], [0.6, -2.4, 3], [3.4, 0.6, 2.5]]) oval(g, x + a, y + b, r + 1, r + 1, INK); for (const [a, b, r] of [[-3, 0, 2.7], [0.6, -2.4, 3], [3.4, 0.6, 2.5]]) oval(g, x + a, y + b, r, r, FLUFF); };
  // The museum's label on its chain. Lines, not words.
  const label = (g, x, y, a = 0) => { L(g, `M${x - 12} ${y - 10} Q${x - 5} ${y - 4} ${x} ${y - 4} Q${x + 5} ${y - 4} ${x + 12} ${y - 10}`, INK, 3.2); L(g, `M${x - 12} ${y - 10} Q${x - 5} ${y - 4} ${x} ${y - 4} Q${x + 5} ${y - 4} ${x + 12} ${y - 10}`, BRASS, 1.5); at(g, x, y, a, () => part(g, 'M-8.6 -5 H8.6 V5 H-8.6Z', grad(g, -8, -5, 8, 5, '#ffe9a0', BRASS, '#b97f22'), [['M-5.4 -1.8 H5.4 M-3.8 1.6 H3.8', '#6b431b', 1.4]], 1.1)); };
  const ear = (g, x, y, torn) => { oval(g, x, y, 7.2, 7.2, INK); oval(g, x, y, 6, 6, FUR); oval(g, x, y + 0.8, 3.4, 3.4, BALD); if (torn) tuft(g, x + 2, y - 4); };

  // mood: stare, sly, innocent, joy, bliss, doze. Middle of the head at 0,0.
  function head(g, face, mood) {
    if (face === 'up') { ear(g, -12, -11); ear(g, 12, -11, true); oval(g, 0, 0, 17.4, 15.6, INK); oval(g, 0, 0, 16.2, 14.4, FUR); L(g, 'M0 -13 V12', DARK, 1.6); L(g, 'M-2.4 -8 H2.4 M-2.4 -3 H2.4 M-2.4 2 H2.4 M-2.4 7 H2.4', DARK, 1.3); moth(g, -8, 2, 0.9); return; }
    const s = face === 'side', c = s ? 5 : 0, shut = mood === 'bliss' || mood === 'doze';
    ear(g, s ? -9 : -12, -11); ear(g, s ? 8 : 12, -11.6, true); oval(g, 0, 0, 17.4, 15.6, INK); oval(g, 0, 0, 16.2, 14.4, FUR); P(g, 'M-14 -5 C-11 -13 -4 -14.4 2 -14 C-5 -11 -9 -7 -10 0Z', LIT); moth(g, s ? -9 : -10.4, 4, 0.72);
    oval(g, c * 1.7, 5, 9.4, 7.4, INK); oval(g, c * 1.7, 5, 8.4, 6.4, '#efd0a2');
    // Glass eyes that never quite matched
    for (const [x, r] of s ? [[1, 4.2], [10.4, 3.7]] : [[-6.4, 4.4], [6.6, 3.8]]) {
      if (shut) { L(g, mood === 'bliss' ? `M${x - 4} -2 q4 -4.6 8 0` : `M${x - 4} -4 q4 4 8 0`, INK, 2.1); continue; }
      oval(g, x, -4, r + 1.2, r + 1.2, INK); oval(g, x, -4, r, r, '#ffc44a'); const [a, b] = mood === 'innocent' ? [s ? -1.4 : -1.8, -1.9] : mood === 'sly' ? [s ? 1.2 : 0, 0.8] : [0, 0]; oval(g, x + a, -4 + b, r * 0.54, r * 0.6, INK); oval(g, x - r * 0.35, -4 - r * 0.4, r * 0.3, r * 0.3, '#ffffff');
      if (mood === 'sly') { P(g, `M${x - r - 1.4} -9.6 H${x + r + 1.4} V-5.2 H${x - r - 1.4}Z`, FUR); L(g, `M${x - r - 1} -5 H${x + r + 1}`, INK, 1.7); }
      if (mood === 'innocent') L(g, `M${x - 3.4} -11 Q${x} -13.6 ${x + 3.4} -11`, INK, 1.7);
    }
    const m = c * 1.7; P(g, `M${m - 4} 0.4 C${m - 4} -2 ${m + 4} -2 ${m + 4} 0.4 C${m + 3} 3.4 ${m - 3} 3.4 ${m - 4} 0.4Z`, INK); oval(g, m - 1.2, -0.2, 1, 0.6, '#ffffff');
    if (mood === 'innocent') { oval(g, m + 1, 7.2, 2.5, 2.7, INK); oval(g, m + 1, 7.4, 1.1, 1.3, '#8a2f35'); } else if (mood === 'joy') { P(g, `M${m - 6} 4.6 Q${m} 6.4 ${m + 6} 4.6 Q${m + 5} 12 ${m} 12 Q${m - 5} 12 ${m - 6} 4.6Z`, INK); oval(g, m, 9.4, 3, 1.8, '#e8707c'); } else L(g, mood === 'stare' ? `M${m} 3 V5.6 M${m - 3.6} 7.4 H${m + 3.6}` : `M${m} 3 V5 M${m - 4.4} 5.6 Q${m - 2} 9 ${m} 6 Q${m + 2} 9 ${m + 4.4} 5.6`, INK, 1.6);
    if (shut || mood === 'joy') for (const x of s ? [-3] : [-12, 12]) oval(g, x, 3, 2.8, 1.9, '#e88a72');
  }
  function body(g, face) {
    P(g, 'M-20 -12 C-27 -32 -18 -56 0 -56 C18 -56 27 -32 20 -12 C15 -3 -15 -3 -20 -12Z', grad(g, -20, -40, 22, -10, LIT, FUR, DARK));
    if (face === 'up') { L(g, 'M0 -54 V-8', DARK, 1.8); L(g, 'M-3 -46 H3 M-3 -39 H3 M-3 -32 H3 M-3 -25 H3 M-3 -18 H3', DARK, 1.5); moth(g, 11, -30, 1.3); moth(g, -12, -17); oval(g, 0, -9, 6.6, 6.2, INK); oval(g, 0, -9.4, 5.4, 5, LIT); return; }
    const c = face === 'side' ? 6 : 0; oval(g, c, -26, 13, 17, '#dfb079'); L(g, `M${c} -42 V-11`, DARK, 1.4); L(g, `M${c - 2.4} -20 H${c + 2.4} M${c - 2.4} -14.6 H${c + 2.4}`, DARK, 1.3); moth(g, -15, -20, 1.05); if (face === 'side') { oval(g, -20, -13, 5.8, 5.6, INK); oval(g, -20, -13, 4.6, 4.4, FUR); }
  }
  const foot = (g, x, y, tip, c = FUR) => at(g, x, y, tip, () => { P(g, 'M-6 -9 H6 C12 -7 12 0 8 0 H-6 C-9 -2 -8 -7 -6 -9Z', INK); P(g, 'M-5 -8 H5.4 C10 -6 10 -1.2 7 -1.2 H-5 C-7.4 -2.4 -6.6 -6 -5 -8Z', c); });
  const stub = (g, d, c) => { L(g, d, INK, 15); L(g, d, c, 12.8); };

  const POSE = {
    // On its bottom, exactly as it was left.
    sit(g, face, n, rest) {
      const s = face === 'side', up = face === 'up'; g.translate(0, 8); if (up) { limb(g, 'M-14 -14 Q-20 -10 -22 -8', -22, -7, 7); limb(g, 'M14 -14 Q20 -10 22 -8', 22, -7, 7); }
      body(g, face); if (!up) label(g, s ? 6 : 0, rest ? -34 : -30, 0.05);
      if (s) { limb(g, 'M-4 -12 Q8 -12 18 -9', 21, -9, 7.6, FUR, true); limb(g, rest ? 'M-4 -42 Q-2 -26 8 -24' : 'M-6 -42 Q-8 -28 -3 -20', rest ? 9 : -3, rest ? -24 : -19, 6); } else if (!up) { for (const k of [-1, 1]) limb(g, `M${k * 11} -13 L${k * 17} -9`, k * 18, -8, 8.4, FUR, true); for (const k of [-1, 1]) limb(g, rest ? `M${k * 18} -42 Q${k * 24} -28 ${k * 10} -22` : `M${k * 18} -42 Q${k * 26} -30 ${k * 23} -22`, k * (rest ? 8 : 23), rest ? -21 : -21, 6); } else for (const k of [-1, 1]) L(g, `M${k * 18} -42 Q${k * 25} -30 ${k * 22} -20`, INK, 14), L(g, `M${k * 18} -42 Q${k * 25} -30 ${k * 22} -20`, FUR, 11.6);
      at(g, s ? 3 : 0, -62, rest ? 0.14 : s ? 0 : -0.07, () => head(g, face, rest ? 'doze' : 'stare'));
    },
    rest(g, face) { POSE.sit(g, face, 0, true); },
    // Tiptoe, bent low, paws dangling: the way everybody walks when they shouldn't be there.
    creep(g, face, n) {
      const a = sin(n / 6 * TAU), b = cos(n / 6 * TAU), s = face === 'side', up = face === 'up', dip = abs(a) * 2;
      if (s) {
        const x1 = -4 + a * 13, x2 = -4 - a * 13, y1 = -max(0, b) * 9, y2 = -max(0, -b) * 9; stub(g, `M-6 -16 L${x2} ${y2 - 7}`, DARK); foot(g, x2, y2, 0.5, DARK);
        at(g, 0, -dip, 0, () => { at(g, -5, -4, 0.3, () => { body(g, face); }); limb(g, 'M16 -44 Q28 -42 29 -33', 29, -31, 5.4, DARK); at(g, 22, -58, 0.1, () => head(g, face, 'sly')); label(g, 17, -28, 0.25); limb(g, 'M9 -44 Q22 -44 21 -34', 21, -31, 5.6); });
        stub(g, `M-6 -15 L${x1} ${y1 - 7}`, FUR); foot(g, x1, y1, 0.5);
      } else {
        for (const k of [-1, 1]) { const y = -max(0, a * k) * 10; stub(g, `M${k * 8} -14 L${k * 7} ${y - 6}`, FUR); oval(g, k * 7, y - 4, 7.6, 5.8, INK); oval(g, k * 7, y - 4.4, 6.4, 4.6, LIT); if (up && y < -4) oval(g, k * 7, y - 3.6, 3.4, 2.4, BALD); }
        at(g, a * 3, 1 - dip, a * 0.05, () => { if (up) for (const k of [-1, 1]) limb(g, `M${k * 15} -46 Q${k * 27} -46 ${k * 26} -36`, k * 26, -35, 5.6); body(g, face); if (up) at(g, 0, -57, a * 0.06, () => head(g, face)); else { label(g, 0, -27, a * 0.12); at(g, 0, -56, a * 0.05, () => head(g, face, 'sly')); for (const k of [-1, 1]) limb(g, `M${k * 18} -43 Q${k * 24} -35 ${k * 12} -34`, k * 11, -31, 5.6); } });
      }
    },
    // Seen! Bolt upright on one leg, whistling, with a halo it hasn't earned.
    freeze(g, face) {
      const s = face === 'side', up = face === 'up';
      if (s) { limb(g, 'M-4 -16 Q-12 -14 -18 -16', -20, -17, 6.6, DARK); stub(g, 'M1 -16 V-6', FUR); foot(g, 2, 0, 0); limb(g, 'M-8 -44 Q-22 -34 -18 -26', -17, -25, 5.6, DARK); body(g, face); label(g, 6, -31); limb(g, 'M-2 -44 Q-14 -34 -13 -26', -13, -25, 5.8); }
      else { limb(g, 'M9 -16 Q18 -14 20 -20', 20, -21, 6.8, FUR, up); stub(g, 'M-4 -16 V-6', FUR); oval(g, -4, -4, 8.6, 5.8, INK); oval(g, -4, -4.4, 7.4, 4.6, LIT); if (!up) for (const k of [-1, 1]) limb(g, `M${k * 15} -45 Q${k * 27} -36 ${k * 20} -28`, k * 18, -27, 5.6, DARK); body(g, face); if (up) { L(g, 'M-18 -44 Q-24 -32 -8 -27 M18 -44 Q24 -32 8 -27', INK, 14); L(g, 'M-18 -44 Q-24 -32 -8 -27 M18 -44 Q24 -32 8 -27', LIT, 11.4); oval(g, 0, -27, 7, 6.2, INK); oval(g, 0, -27, 5.8, 5, LIT); } else label(g, 0, -31); }
      at(g, s ? 2 : 0, -67, up ? 0.1 : -0.13, () => head(g, face, 'innocent'));
      const X = s ? -2 : up ? 2 : -4, h = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(X, -92, 11, 3.8, -0.1, 0, 7); g.stroke(); }; h(INK, 5); h('#ffe27a', 2.6);
    },
    // Arms up as wide as they go. Everybody has a moment to leave.
    warn(g, face) {
      const s = face === 'side', up = face === 'up'; for (const k of [-1, 1]) { stub(g, `M${k * 9} -14 L${k * 11} -6`, FUR); oval(g, k * 12, -4, 8.6, 5.8, INK); oval(g, k * 12, -4.4, 7.4, 4.6, LIT); }
      const arms = () => { for (const k of [-1, 1]) limb(g, `M${k * 15} -46 Q${k * 32} -52 ${k * 33} -72`, k * 33, -76, 7.4, FUR, !up); }; if (up) arms(); body(g, face); if (!up) { arms(); label(g, s ? 6 : 0, -31); } at(g, s ? 4 : 0, -67, 0, () => head(g, face, 'joy'));
    },
    hug(g) { for (const k of [-1, 1]) { stub(g, `M${k * 11} -14 L${k * 15} -6`, FUR); oval(g, k * 17, -4, 8.6, 5.8, INK); oval(g, k * 17, -4.4, 7.4, 4.6, LIT); } at(g, 0, -6, 0, () => body(g, 'down')); at(g, 0, -74, 0.16, () => head(g, 'down', 'bliss')); },
    // The half that goes in front of whoever is being hugged.
    arms(g) { for (const k of [1, -1]) limb(g, `M${k * 17} -46 Q${k * 32} -26 ${k * 7} ${k > 0 ? -20 : -17}`, k * 5, k > 0 ? -20 : -17, 6.6); at(g, -21, -31, 0.4, () => moth(g, 0, 0, 0.8)); },
    print(g) { P(g, 'M-3.4 2.6 C-4 -0.6 4 -0.6 3.4 2.6 C3 4.6 -3 4.6 -3.4 2.6Z', PALE); for (const [x, y] of [[-4, -1.6], [0, -3], [4, -1.6]]) oval(g, x, y, 1.5, 1.7, PALE); }
  };
  const show = (g, pose, face = '', n = 0) => put(g, `fickle-bear-${pose}${face}${n}`, 0, 0, -48, -104, 96, 120, k => POSE[pose](k, face, n), 1.1);
  const all = g => { for (const f of ['side', 'down', 'up']) { for (const p of ['sit', 'freeze', 'warn', 'rest']) show(g, p, f); for (let n = 0; n < 6; n++) show(g, 'creep', f, n); } show(g, 'hug'); show(g, 'arms'); print(g); };
  const print = g => put(g, 'fickle-bear-print', 0, 0, -8, -8, 16, 16, POSE.print, 0.9);
  const bears = run => run.floor.fickle ? run.floor.fickle.things.filter(o => o.id === 'bear') : [];

  // Where it has been. Kept here, because the rules have no use for it.
  const trails = new WeakMap();
  function trail(o, now) {
    let T = trails.get(o); if (!T || now < T.now) trails.set(o, T = { x: o.x, y: o.y, side: 1, list: [], now }); T.now = now; const d = hypot(o.x - T.x, o.y - T.y);
    if (d > 60) Object.assign(T, { x: o.x, y: o.y }); else if (d > 13) { const a = Math.atan2(o.y - T.y, o.x - T.x); T.side = -T.side; T.list.push({ x: o.x - sin(a) * 5 * T.side, y: o.y + 6 + cos(a) * 4 * T.side, a, born: now }); T.x = o.x; T.y = o.y; if (T.list.length > 9) T.list.shift(); }
    T.list = T.list.filter(p => now - p.born < 2.6); return T.list;
  }
  function under(g, run, t, still) {
    if (g.canvas.width === 1) all(g); // the floor is being painted ahead: have every pose ready
    for (const o of bears(run)) {
      for (const p of trail(o, run.floor.fickle.t)) if (hypot(p.x - o.x, p.y - o.y) > 14) at(g, p.x, p.y, 0, () => { g.globalAlpha = 0.75 * min(1, (2.6 - (run.floor.fickle.t - p.born)) / 1.2); g.rotate(p.a + PI / 2); print(g); });
      if (o.mode !== 'warn') continue; const r = 34, k = max(0, min(1, o.k || 0)), ring = (c, w, u) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, -PI / 2, -PI / 2 + TAU * u); g.stroke(); };
      at(g, o.x, o.y, 0, () => { g.globalAlpha = 0.34; oval(g, 0, 0, r, r, INK); g.globalAlpha = 1; g.setLineDash([6, 6]); ring(PALE, 1.8, 1); g.setLineDash([]); if (k > 0) { ring(INK, 7, k); ring('#ffb13d', 4, k); } });
    }
  }
  function draw(g, add, run, t, still) {
    for (const o of bears(run)) {
      const a = o.dir || 0, face = abs(cos(a)) > 0.62 ? 'side' : sin(a) < 0 ? 'up' : 'down', left = face === 'side' && cos(o.dir) < 0;
      const stand = (pose, n = 0, x = o.x, y = o.y, dy = 0) => { g.save(); g.translate(x, y + 6); g.globalAlpha = 0.3; oval(g, 0, 0, 24, 8, '#000000'); g.globalAlpha = 1; g.translate(0, dy); if (left) g.scale(-1, 1); show(g, pose, face, n); g.restore(); };
      if (o.mode === 'go' && o.held) { // it steps up to them, and back again at the end
        const h = o.held, k = o.k || 0, u = still ? 1 : min(1, k * 7, (1 - k) * 7), x = o.x + (h.x - o.x) * u, y = o.y + (h.y - o.y) * u, sway = still ? 0 : sin(t * 5) * 0.05, piece = (name, shade) => () => { g.save(); g.translate(x, y + 6); if (shade) { g.globalAlpha = 0.3; oval(g, 0, 0, 28, 9, '#000000'); g.globalAlpha = 1; } g.rotate(sway); show(g, name); g.restore(); };
        add(h.y - 0.5, piece('hug', true)); add(h.y + 0.5, piece('arms')); continue;
      }
      const m = o.mode; add(o.y, () => m === 'creep' ? o.seen ? stand('freeze') : stand('creep', still || !o.moving ? 1 : floor(t * 9) % 6) : m === 'warn' ? stand('warn', 0, o.x, o.y, still ? 0 : -abs(sin(t * 7)) * 1.6) : m === 'go' ? stand('warn') : m === 'rest' ? stand('rest', 0, o.x, o.y, 0) : stand('sit'));
    }
  }
  root.UnreliableBear = { show, POSE };
  root.Fickle.push({ under, draw });
})(globalThis);
