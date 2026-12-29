// Three moments: the first of each showpiece held aloft, a whole building carried off its own roof, and an admirer at the hideout's door. Looks only; played by moments.js.
// Lengths are in units of a page 400 wide: 0,0 is the middle of the ground line, which stays clear of the words. Figures come from the game's own drawings, 0,0 at the feet.
((root) => {
  const M = root.Moments, D = root.Deco, S = root.Sprites; if (!M || !D || !S || !root.Street || !root.Scenery || !root.Fans) return;
  const { part, stroke, grad, gold, glow, oval, box, fan, grain } = D, INK = '#1c1019', { sin, cos, abs, min, max, floor, round, PI } = Math, TAU = PI * 2;
  const clamp = v => max(0, min(1, v)), u01 = (t, a, b) => clamp((t - a) / (b - a)), out = u => 1 - (1 - u) ** 3, soft = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u, boing = u => u >= 1 ? 1 : 1 - Math.exp(-u * 5) * cos(u * 11), dice = n => { const v = sin(n * 12.9898 + 4.1) * 43758.5453; return v - floor(v); };
  const at = (g, x, y, f, turn = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(sx, sy); f(); g.restore(); };
  const frame = (w, h) => { const foot = min(h * 0.735, h * 0.89 - 92), U = min(w / 400, foot / 560); return { foot, U, x0: -w / 2 / U, y0: -foot / U, wide: w / U, tall: h / U, deep: (h - foot) / U }; };

  // ---- kept pictures. One new one for each picture drawn, so the first moments stay smooth; with reduced motion all at once.
  let had = new Set(), of = '', last = 0, left = 1;
  const begin = (o, w, h, t, d) => { const id = w + 'x' + h; if (of !== id || t < last || had.d !== d) { of = id; had = new Set(); had.d = d; } last = t; left = o.still ? 99 : 1; };
  const get = (o, id, w, h, paint) => { if (!had.has(id)) { if (left < 1) return null; left--; had.add(id); } return o.sheet(id, w, h, paint); };
  // A figure, inked and rimmed like in the game. k: how large it is shown.
  const HW = 66, UP = 122, HIGH = 138;
  const fig = (o, id, k, draw) => { k = min(k, 2.4); return get(o, id, HW * 2 * k, HIGH * k, g => { const c = g.canvas, raw = document.createElement('canvas'), z = c.width / HW / 2, q = raw.getContext('2d'); raw.width = c.width; raw.height = c.height; q.setTransform(z, 0, 0, z, HW * z, UP * z); q.save(); try { draw(q); } finally { q.restore(); } D.ink(c, raw, 1.05, '#ffe9b8', z); }); };
  const show = (g, c, x = 0, y = 0, k = 1, { turn = 0, sx = 1, sy = 1 } = {}) => { if (c) at(g, x, y, () => g.drawImage(c, -HW, -UP, HW * 2, HIGH), turn, k * sx, k * sy); };
  // Where the paint is, [left, top, right, bottom] in the figure's units, and its three strongest colours.
  function look(c) {
    if (!c) return null; if (c.seen) return c.seen; const w = 66, h = 69, q = document.createElement('canvas'); q.width = w; q.height = h; const k = q.getContext('2d', { willReadFrequently: true }); k.drawImage(c, 0, 0, w, h); const p = k.getImageData(0, 0, w, h).data, bins = {}; let a = w, b = h, r = 0, s = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (p[i + 3] < 120) continue; a = min(a, x); r = max(r, x + 1); b = min(b, y); s = max(s, y + 1); const R = p[i], G = p[i + 1], B = p[i + 2], hi = max(R, G, B); if (hi < 130) continue; const id = [R, G, B].map(v => round(v / 64)).join(), e = bins[id] || (bins[id] = [0, R, G, B]); e[0] += 0.25 + (hi - min(R, G, B)) / 255; }
    const tones = Object.values(bins).sort((m, n) => n[0] - m[0]).slice(0, 3).map(e => `rgb(${e[1]},${e[2]},${e[3]})`); return c.seen = { box: r ? [a * 2 - HW, b * 2 - UP, r * 2 - HW, s * 2 - UP] : [-20, -40, 20, 0], tones: tones.length ? tones : ['#ffd95e'] };
  }

  // ---- the thief with their arms where we want them: the hanging ones are taken out of the picture and new ones drawn from the shoulder. [body's half width at the shoulder and at the hands, shoulder, hands, how high they reach]
  const ARM = { magpie: [8.6, 8.6, -38, -14, 72], velvet: [8.4, 8.4, -45, -19, 77], pocket: [9.4, 9.4, -23, -5, 62], dapper: [9.6, 9.6, -41, -16, 80], biscuit: [9.4, 9.4, -31, -12, 58], nan: [10.4, 12.6, -36, -15, 74], flourish: [9, 11.6, -37, -13, 76] };
  const known = who => ARM[who] ? who : 'magpie';
  const thief = (o, who, k, pose, mood) => fig(o, ['t', who, pose, mood].join(), k, g => {
    const [x, x2, a, b, up] = ARM[who], [cloth, hand] = root.Cake.sleeve(who) || ['#f1ead9', '#fffaf0'], sides = pose === 'mask' ? [-1] : pose ? [-1, 1] : [];
    S.thief(g, who, { face: 'down', flip: false, m: 0, t: 0.4, w: 0, ...(mood ? { mood } : {}) });
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const s of sides) { g.beginPath(); for (const [p, q] of [[x, a], [60, a], [60, 9], [21, 9], [21, b], [x2, b]]) g.lineTo(s * p, q); g.fill(); } if (who === 'nan' && pose && pose !== 'mask') g.fillRect(14.6, a, 40, 60);
    if (pose === 'mask') { // one hand up at the edge of the mask
      g.globalCompositeOperation = 'source-over'; const e = root.Peep.FACE[who].e, X = -e[1] - e[3] - 1.6, Y = e[0] + 1.4, d = `M${-x + 1} ${a + 4} Q${-x - 13} ${a + 6} ${X - 2} ${Y + 2}`; stroke(g, d, INK, 7.2); stroke(g, d, cloth, 4.8); oval(g, X, Y, 4.2, 4.2, INK); oval(g, X, Y, 3.1, 3.1, hand); return; }
    g.globalCompositeOperation = 'destination-over'; const wide = pose === 'cheer' ? 23 : 13; for (const s of sides) { oval(g, s * wide, -up, 3.6, 3.6, hand); stroke(g, `M${s * 7} ${a + 3} C${s * 19} ${a - 2} ${s * (wide + 6)} ${-up + 16} ${s * wide} ${-up}`, cloth, 5); }
  });
  const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * 0.26 : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.fill(); };
  const lash = (g, c, m, f, e = 3) => { g.lineCap = 'round'; for (const [q, l] of [[INK, m + e], [c, m]]) { g.strokeStyle = q; g.lineWidth = l; g.beginPath(); f(); g.stroke(); } }; // a line with ink round it
  const gem = (g, x, y, r, c, turn) => at(g, x, y, () => { g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.75, 0); g.lineTo(0, r); g.lineTo(-r * 0.75, 0); g.closePath(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.fill(); }, turn);
  const mark = (g, s, x, y, size, turn = 0) => at(g, x, y, () => { g.font = `400 ${size}px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.24; g.strokeStyle = INK; g.strokeText(s, 0, 0); g.fillStyle = '#ffe08a'; g.fillText(s, 0, 0); }, turn);

  // ---- 1. the first of its kind, held up in one warm light. The thief can only just manage it.
  const MORE = { comet: 'the crystal comet', robot: 'the golden robot', anchor: 'the golden anchor', star: 'the golden star' }, HELD = 1.25;
  const called = k => { const { NAMED, THING } = root.Core, s = MORE[k] || NAMED[k] || THING[k] || 'A real treasure'; return s[0].toUpperCase() + s.slice(1); };
  M.add('prize', { secs: HELD, words: d => [called(d.kind) + '!', (d.v > 0 ? `Worth ${round(d.v).toLocaleString('en-GB')}. ` : '') + 'Heavy, though.'],
    draw(g, w, h, t, d, o) {
      begin(o, w, h, t, d); const { foot, U } = frame(w, h), who = known(d.who), K = 2.2 * U, k0 = min(w / 360, h / 640), e = o.still ? 1 : soft(u01(t, 0.02, 0.26)) * (1 - soft(u01(t, HELD - 0.23, HELD - 0.03))), sx = d.x ?? w / 2, sy = (d.y ?? h / 2) + 6, X = mix(sx, w / 2, e), Y = mix(sy, foot - 42 * U, e), k = mix(k0, K, e);
      const up = fig(o, 'prize', K * 1.5, q => { q.fill = function () { delete q.fill; }; /* its shadow stays on the floor */ q.translate(0, -16); try { root.Scenery.raw(q, { kind: d.kind, x: 0, y: 0, on: false, act: 0, bounce: 0 }, 0); } catch { delete q.fill; } }), me = thief(o, who, K, 'up', 'phew'), eek = o.still ? null : thief(o, who, K, '', 'eek'), seen = look(up), [a, b, c, f] = seen ? seen.box : [-20, -40, 20, 0], tones = seen ? seen.tones : ['#ffd95e'], big = min(98 / (c - a), 80 / (f - b), 2.7);
      const lit = o.still ? 1 : u01(t, 0.3, 0.42) * e, q = g.createRadialGradient(X, Y - 70 * k * 0.9, 20, X, Y - 70 * k * 0.9, max(w, h) * 0.62); q.addColorStop(0, `rgba(38,20,34,${0.8 * e})`); q.addColorStop(1, `rgba(8,5,16,${0.93 * e})`); g.fillStyle = q; g.fillRect(0, 0, w, h);
      // the light, from somewhere above the page
      if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = lit; for (const [n, v] of [[1, 0.3], [0.62, 0.2]]) { const l = g.createLinearGradient(0, 0, 0, Y); l.addColorStop(0, `rgba(255,226,160,${v})`); l.addColorStop(1, `rgba(255,196,104,${v * 0.45})`); g.fillStyle = l; g.beginPath(); g.moveTo(X - 24 * U * n, -4); g.lineTo(X + 24 * U * n, -4); g.lineTo(X + 122 * U * n, Y); g.ellipse(X, Y, 122 * U * n, 22 * U * n, 0, 0, PI); g.fill(); } g.restore(); g.globalAlpha = lit; oval(g, X, Y, 122 * U, 22 * U, '#e8a94a40'); oval(g, X, Y, 74 * U, 12 * U, '#ffe0a050'); g.globalAlpha = 1; }
      const T = o.still ? 0.98 : t, heave = u01(T, 0.3, 0.52), after = max(0, T - 0.52), sag = heave < 1 ? -0.1 * sin(heave * PI) : 0.17 * Math.exp(-after * 5) * cos(after * 15) + 0.03, lean = o.still ? 0.05 : heave < 1 ? 0 : sin(after * 12) * 0.075 * e, reach = -ARM[who][4], over = heave >= 0.5;
      // bits of its own colours thrown up at the top of the heave
      if (o.spare && T > 0.44) for (let i = 0; i < 22; i++) { const v = T - 0.44 - i % 3 * 0.02; if (v < 0) continue; const n = -PI / 2 + (i / 21 - 0.5) * 4.4, r = (56 + dice(i) * 118) * out(clamp(v * 1.9)), px = X + cos(n) * r * U * 1.12, py = Y - 104 * K + sin(n) * r * U + v * v * 120 * U, s = (4 + dice(i + 30) * 5.4) * U * e; if (i % 3) gem(g, px, py, s, tones[i % tones.length], v * 5 + i); else star(g, px, py, s * 1.5 * (0.7 + 0.3 * sin(v * 9 + i)), '#fff6d2'); }
      g.save(); g.globalAlpha = o.still ? 1 : min(1, e * 3); g.translate(X + (over ? sin(after * 9) * 2.4 * U * e : 0), Y); g.rotate(lean); oval(g, 0, 0, 17 * k, 4.6 * k, '#0a040899');
      if (up && !over) show(g, eek, 0, 0, k, { sy: 1 - 0.13 * sin(heave * PI * 2), sx: 1 + 0.05 * sin(heave * PI * 2) }); else show(g, me, 0, 0, k, { sy: 1 - sag, sx: 1 + sag * 0.5 });
      if (up) { const y = over ? (reach + 2) * (1 - sag) - sin(u01(heave, 0.5, 1) * PI) * 15 : mix(2, reach * 0.5, soft(heave * 2)); at(g, 0, y * k, () => g.drawImage(up, -HW - (a + c) / 2, -UP - f, HW * 2, HIGH), over ? -lean * 1.7 : sin(T * 40) * 0.03, k * big); }
      if (up && over && heave >= 1) for (const s of [-1, 1]) for (const n of [0, 1]) { const x = s * ((c - a) / 2 * big + 7 + n * 6) * k, y = (reach - (f - b) * big * 0.42) * k, j = o.still ? 0 : sin(T * 34) * 1.2 * U, l = (8 - n * 2.4) * k * 0.62; lash(g, '#fff0c0', 2.4 * U, () => { g.moveTo(x + j, y - l); g.quadraticCurveTo(x + j + s * 5 * U, y, x + j, y + l); }); }
      g.restore();
    } });

  // ---- 2. out from the top with everything: one bag, set down on the roof, and the whole building goes dark.
  const FIRE = { hotel: ['#ff5a6e', '#ffd166'], museum: ['#8fd0ff', '#f3e6c4'], factory: ['#ff9a4a', '#6fe0c8'], ship: ['#6fd4f4', '#ff6a78'], theatre: ['#ff6fb0', '#ffc94d'], palace: ['#8aa6ff', '#ff9ac0'], wedding: ['#ffa6c4', '#a9e08a'], library: ['#6fdc9c', '#ffd166'], studio: ['#ffb24a', '#7fd8e8'] };
  const MASK = 'M-10 -3 C-6 -5.4 -2.6 -4.6 0 -3 C2.6 -4.6 6 -5.4 10 -3 L15 -5.4 L12.8 -1.6 L15 1.8 L10 0.6 C8.6 4.4 3 5 0 1.6 C-3 5 -8.6 4.4 -10 0.6 L-15 1.8 L-12.8 -1.6 L-15 -5.4Z', DOWN = 0.52, TOP = 362, ROOF = 62, ROW = 20; let dots = null;
  const masked = () => { if (!dots) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', MASK); const l = p.getTotalLength(); dots = Array.from({ length: 40 }, (_, i) => { const q = p.getPointAtLength(l * i / 40); return [q.x / 15, q.y / 8.6]; }); for (const k of [-1, 1]) for (let i = 0; i < 7; i++) dots.push([k * 0.31 + cos(i / 7 * TAU) * 0.13, -0.04 + sin(i / 7 * TAU) * 0.13]); } return dots; };
  function shell(g, x, y, r, v, cs, shape) { // v: from 0, the burst, to 1
    if (v <= 0 || v >= 1) return; const e = out(clamp(v * 1.7)), a = 1 - soft(u01(v, 0.62, 1)), n = shape ? shape.length : 20; g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const c = cs[shape ? i < 40 ? 1 : 0 : i % 3], k = i * TAU / n, [p, q] = shape ? shape[i] : [cos(k) * (i % 2 ? 1 : 0.62), sin(k) * (i % 2 ? 1 : 0.62)], X = x + p * r * e, Y = y + q * r * e + v * v * 13; if (!shape) { g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + p * r * e * mix(0.3, 0.8, v), y + q * r * e * mix(0.3, 0.8, v) + v * v * 6); g.lineTo(X, Y); g.stroke(); } oval(g, X, Y, shape ? 3.2 : 2.9, shape ? 3.2 : 2.9, c); oval(g, X, Y, 1.3, 1.3, '#fffbe8'); }
    g.restore();
  }
  function town(g, F, A) { // the night, the houses either side, the street
    g.fillStyle = grad(g, 0, F.y0, 0, 20, ...A.sky); g.fillRect(F.x0, F.y0, F.wide, F.tall); for (let i = 0; i < 80; i++) { const s = i % 7 ? 0.8 : 1.6; g.globalAlpha = 0.35 + dice(i) * 0.6; oval(g, F.x0 + dice(i + 9) * F.wide, F.y0 + dice(i + 50) * -F.y0 * 0.7, s, s, '#fff8e0'); } g.globalAlpha = 1;
    const tower = root.Scenery.parts.tower; for (const far of [1, 0]) { const step = far ? 44 : 62; for (let x = F.x0 - 20, i = 0; x < -F.x0; x += step, i++) if (far || abs(x + step / 2) > 120) tower(g, x, -20, step * 0.88, far ? 150 + (i * 61) % 110 : 70 + (i * 47) % 84, far ? [A.sky[1], A.far[0]] : A.far, i * 3 + far); }
    g.fillStyle = grad(g, 0, -27, 0, 60, '#24303a', '#0f1a23', '#0a1118'); g.fillRect(F.x0, -27, F.wide, 27 + F.deep); g.fillStyle = '#0a121999'; for (let y = -18, r = 0; y < F.deep; y += 7 + r * 1.8, r++) { g.fillRect(F.x0, y, F.wide, 1.2); for (let x = F.x0 + r % 2 * 12; x < -F.x0; x += 24) g.fillRect(x, y, 1.2, 7 + r * 1.8); }
    g.fillStyle = grad(g, 0, 20, 0, F.deep, '#0a111800', '#0a1118d0'); g.fillRect(F.x0, 20, F.wide, F.deep); grain(g, F.x0, F.y0, F.wide, F.tall, 0.6);
  }
  M.add('out', { secs: 2, words: d => ['Cleaned out!', d.name || ''],
    draw(g, w, h, t, d, o) {
      begin(o, w, h, t, d); const F = frame(w, h), { U, foot } = F, who = known(d.who), St = root.Street, W = root.Scenery, loc = St.tables.LOOK[d.loc] ? d.loc : 'hotel', A = W.skies[loc] || W.skies.hotel, tones = [...(FIRE[d.loc] || FIRE.hotel), '#fff0c0'];
      const H = TOP, TALL = H + 12, y1 = ROOF + 10 * ROW, Hf = y1 + (H - 27 - y1) / 0.72, front = robbed => q => { q.scale(U, U); const all = Array(10).fill(robbed ? 8 : 0); all.every = () => false; /* no bunting: that is for the street */ q.beginPath(); q.rect(0, 0, 320, TALL); q.clip(); q.translate(10, 30); St.front(q, loc, 300, Hf, ROOF, 10, ROW, loc !== d.loc, all); };
      const G = root.Caught, back = get(o, 'town', w, h, q => { q.translate(w / 2, foot); q.scale(U, U); town(q, F, A); }), lit = !o.still && get(o, 'lit', 320 * U, TALL * U, front(false)), dark = get(o, 'dark', 320 * U, TALL * U, front(true)), pose = thief(o, who, 1.1 * U, 'cheer', 'phew');
      const sack = G && get(o, 'sack', 1, 1, () => G.sack(who, 4)) && G.sack(who, 4), men = [0, 1].map(i => fig(o, 'g' + i, 0.92 * U, q => S.guard(q, loc, { dir: 0, m: i ? 0 : 0.6, t: 0.3 + i * 0.4, chase: false }))), T = o.still ? 1.62 : t;
      g.save(); if (back) g.drawImage(back, 0, 0, w, h); else { g.fillStyle = '#0b1a26'; g.fillRect(0, 0, w, h); } g.translate(w / 2, foot); g.scale(U, U);
      // fireworks, behind everything: one of them is a mask
      for (const [b, x, y, r, m] of [[0.66, -122, -470, 62], [0.86, 124, -478, 66, 1], [1.12, -146, -398, 44], [1.3, 142, -392, 48], [1.42, -96, -508, 50]].slice(0, o.spare ? 5 : 2)) { const X = max(F.x0 + r * 0.8, min(-F.x0 - r * 0.8, x)), v = (T - b) / 1.05; if (v < 0 && v > -0.22) { box(g, X - 1.5, y + 150 * -v / 0.22, 3, 14, 1.5, tones[1]); } if (m) shell(g, X, y, r, v * 0.8, tones, masked()); else shell(g, X, y, r, v, tones); }
      // the building: it sinks under the weight and comes up again
      const hit = T - DOWN, give = hit < 0 ? 0 : 0.075 * Math.exp(-hit * 6) * cos(hit * 17), rows = hit < 0 ? 0 : clamp(hit / 0.36); g.save(); g.translate(0, -27); g.scale(1 + give * 0.5, 1 - give); g.translate(0, 27); const img = (c, a, b) => { const k = c.height / TALL; g.drawImage(c, 0, a * k, c.width, (b - a) * k, -160, -TOP - 30 + a, 320, b - a); };
      if (lit && rows < 1) img(lit, 0, TALL); if (dark && (rows >= 1 || o.still)) img(dark, 0, TALL); else if (dark && rows > 0) img(dark, 0, 30 + ROOF + round(rows * 10) * ROW); if (hit > 0) { g.fillStyle = `rgba(6,10,24,${0.2 * rows})`; g.fillRect(-137, -TOP + ROOF, 274, 10 * ROW); }
      // the bag, larger than anybody has business carrying
      const rise = u01(T, 0.14, 0.36), fall = u01(T, 0.36, DOWN), E = look(sack), B = E ? E.box : [-20, -40, 20, 0], s = min(180 / (B[2] - B[0]), 112 / (B[3] - B[1])), base = -TOP + ROOF * 0.68, lift = hit >= 0 ? 0 : fall ? 26 * (1 - fall * fall) : mix(-110, 26, out(rise)), fat = hit < 0 ? -0.05 * fall : 0.2 * Math.exp(-hit * 7) * cos(hit * 20), y = base - lift, tall = (B[3] - B[1]) * s * (1 - fat);
      if (T > 0.14 || o.still) { g.save(); if (hit < 0 && !fall) { g.beginPath(); g.rect(-200, -900, 400, 900 + base); g.clip(); }
        const jump = hit < 0 ? 0 : abs(sin(u01(hit, 0.03, 0.42) * PI)) * 20 + (o.still ? 0 : abs(sin(max(0, hit - 0.42) * 8)) * 5); show(g, pose, 4, y - tall + 12 - jump, 1.1, { turn: o.still ? 0.04 : sin(T * 9) * 0.07 });
        if (sack) at(g, 0, y, () => g.drawImage(sack, -HW - (B[0] + B[2]) / 2, -UP - B[3], HW * 2, HIGH), hit < 0 ? -0.06 * (1 - fall) : 0, s * (1.16 + fat * 0.7), s * (1 - fat)); g.restore(); }
      if (hit > 0 && hit < 0.6) for (let i = 0; i < 8; i++) { const q = hit / 0.6, k = i % 2 ? 1 : -1; g.globalAlpha = 0.75 * (1 - q); oval(g, k * (62 + (i >> 1) * 9 + out(q) * 66), base - 2 - (i >> 1) * 5 - q * 14, 8 + q * 11, 6 + q * 8, '#e9d8bf'); } g.globalAlpha = 1; g.restore();
      // whatever was still loose comes out of the windows
      if (o.spare && hit > 0.05) for (let i = 0; i < 16; i++) { const v = hit - 0.05 - i * 0.022, k = i % 2 ? 1 : -1; if (v < 0) continue; const x = k * (30 + dice(i) * 88 + out(clamp(v)) * (26 + dice(i + 5) * 60)), Y = -TOP + ROOF + 12 + (i * 37) % 180 + v * v * 70 + sin(v * 8 + i) * 5; at(g, x, Y, () => { box(g, -5.6, -4, 11.2, 8, 1, INK); box(g, -4.5, -2.9, 9, 5.8, 0.6, i % 3 ? '#fff6e2' : '#b9e0c0'); }, sin(v * 6 + i) * 0.8, 1, max(0.3, abs(cos(v * 5 + i)))); }
      // and below, two guards and what they were guarding
      const run = o.still ? 1 : out(u01(T, 0.72, 1.12)); glow(g, 0, -14, 74, '255,206,130', 0.5); oval(g, 0, 9, 25, 5, '#04090f99'); part(g, 'M-17 8 V2 H-13 V-20 H-17 V-26 H17 V-20 H13 V2 H17 V8Z', grad(g, -17, 0, 17, 0, '#b9ad98', '#fffaf0', '#a3967f'), [['M-13 -17 H13 M-13 0 H13', '#8d7f69', 1.4]], 2); part(g, 'M-14 -26 C-17 -33 -10 -33 0 -31 C10 -33 17 -33 14 -26Z', '#a3233a', [['M-10 -30 C-4 -29 4 -29 10 -30', '#e0607a', 1.4]], 1.8);
      g.setLineDash([5, 3.6]); g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); for (const [x, q] of [[0, -36], [-18, -55], [-10, -65], [10, -65], [18, -55]]) g.lineTo(x, q); g.closePath(); g.strokeStyle = INK; g.lineWidth = 5.4; g.stroke(); g.strokeStyle = '#fff3cf'; g.lineWidth = 2.6; g.stroke(); g.setLineDash([]);
      for (const i of [0, 1]) { const k = i ? 1 : -1, x = k * mix(-F.x0 + 40, 50, run), up = run < 1 ? abs(sin(T * 26 + i)) * 5 : 0; oval(g, x, 10, 14, 4, '#04090f88'); at(g, x, 10 - up, () => show(g, men[i], 0, 0, 0.92), 0, -k, 1); if (run >= 1) mark(g, i ? '?' : '!', x + k * 17, -72 - (o.still ? 0 : 7 * sin(u01(T, 1.12 + i * 0.1, 1.34 + i * 0.1) * PI)), 25, k * 0.14); }
      g.restore();
    } });

  // ---- 3. a knock at the hideout. The hatch slides, and somebody has been looking forward to this.
  // Where each face is, and how close to go: [x, y, how large].
  const FACE = { purl: [0, -84, 1.9], twins: [-4, -68, 1.5], gerald: [2, -79, 2], nibs: [-3, -90, 1.9], mittens: [0, -70, 1.75], smirke: [0, -92, 1.5], frankie: [0, -62, 1.9], colin: [2, -84, 1.75], joan: [-6, -76, 1.8], shammy: [-7, -76, 2] };
  const HX = 126, HT = -452, HB = -296; // the hatch
  function door(g, F) {
    g.fillStyle = grad(g, 0, F.y0, 0, 0, '#0f3a40', '#14474c', '#0c2d36'); g.fillRect(F.x0, F.y0, F.wide, F.tall); for (let y = F.y0, r = 0; y < 0; y += 34, r++) for (let x = F.x0 - r % 2 * 23; x < -F.x0 + 23; x += 46) if (abs(x) > 150) fan(g, x, y, 17, '#c8964a3a', 1.2, 5);
    g.fillStyle = '#6f4227'; g.fillRect(F.x0, 0, F.wide, F.deep); for (let i = 0, y = 0; y < F.deep; y += 13 + i * 3, i++) { g.fillStyle = ['#7a4a2c', '#8a5534', '#6f4227'][i % 3]; g.fillRect(F.x0, y, F.wide, 40); g.fillStyle = '#3f2214'; g.fillRect(F.x0, y, F.wide, 1.6); for (let x = F.x0 + i * 71 % 130; x < -F.x0; x += 130) g.fillRect(x, y, 1.6, 13 + i * 3); } g.fillStyle = grad(g, 0, 0, 0, F.deep, '#1a0a1400', '#1a0a14c0'); g.fillRect(F.x0, 0, F.wide, F.deep);
    for (const k of [-1, 1]) { g.fillStyle = grad(g, 0, -44, 0, 0, '#6b3a22', '#3f1f14'); g.fillRect(k < 0 ? F.x0 : 160, -44, -F.x0 - 160, 44); g.fillStyle = '#d9a856'; g.fillRect(k < 0 ? F.x0 : 160, -47, -F.x0 - 160, 4); }
    part(g, 'M-172 2 V-526 H-150 L-138 -546 H138 L150 -526 H172 V2Z', gold(g, -172, -540, 172, 0), [['M-160 0 V-520 H160 V0', '#6b431b', 2]], 3); part(g, 'M-150 2 V-514 H150 V2Z', grad(g, -150, -514, 150, 0, '#8d2438', '#6d1428', '#430b1c'), [], 3);
    const line = (d, w = 2.4) => { stroke(g, d, INK, w + 2.4); stroke(g, d, '#d9a856', w); }; line('M-138 -4 V-502 H138 V-4'); line('M-120 -20 V-196 L-100 -216 H100 L120 -196 V-20Z'); fan(g, 0, -472, 22, '#e3b768', 2.2, 7);
    for (const k of [-1, 1]) for (const y of [-250, -262, -274]) line(`M${k * 138} ${y} H${k * 100}`, 1.8); for (const y of [-430, -90]) { part(g, `M-168 ${y - 17} H-128 L-116 ${y} L-128 ${y + 17} H-168Z`, gold(g, -168, y - 17, -116, y + 17), [], 2.2); oval(g, -142, y, 3.4, 3.4, '#6b431b'); }
    part(g, 'M108 -262 H134 V-222 H108Z', gold(g, 108, -262, 134, -222), [], 2.2); oval(g, 121, -242, 11, 11, INK); oval(g, 121, -242, 9, 9, '#e3b768'); oval(g, 118, -245, 4, 4, '#fff3cf');
    part(g, 'M-42 -152 H82 V-104 H-42Z', gold(g, -42, -152, 82, -104), [], 2.6); box(g, -30, -142, 100, 28, 3, INK); g.fillStyle = grad(g, 0, -140, 0, -114, '#07050c', '#3a2418'); g.fillRect(-28, -140, 96, 24);
    // the hatch: its frame, and a hole through all of it
    part(g, `M${-HX - 17} ${HT - 15} H${HX + 17} V${HB + 15} H${-HX - 17}Z`, gold(g, -HX, HT - 15, HX, HB + 15), [[`M${-HX - 11} ${HT - 9} H${HX + 11} V${HB + 9} H${-HX - 11}Z`, '#8d5f2a', 1.6]], 3); grain(g, F.x0, F.y0, F.wide, F.tall, 0.6);
    const v = g.createRadialGradient(0, -260, 170, 0, -260, 470); v.addColorStop(0, '#0a051000'); v.addColorStop(1, '#0a0510c0'); g.fillStyle = v; g.fillRect(F.x0, F.y0, F.wide, F.tall); g.clearRect(-HX, HT, HX * 2, HB - HT); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-HX, HT, HX * 2, HB - HT);
  }
  // An autograph book on its way in, with a pencil on a string.
  function album(g, u, sway) {
    at(g, 0, -114, () => { part(g, 'M-44 -20 H44 L50 34 H-50Z', '#17494f', [], 2.4); part(g, 'M-40 -22 C-26 -27 -10 -25 0 -19 V29 C-12 23 -30 22 -45 27Z', grad(g, -44, 0, 0, 0, '#fffdf2', '#e6d6b0'), [], 1.8); part(g, 'M40 -22 C26 -27 10 -25 0 -19 V29 C12 23 30 22 45 27Z', grad(g, 0, 0, 44, 0, '#e6d6b0', '#fffdf2'), [['M7 17 L36 14', '#b39a72', 1.8]], 1.8);
      stroke(g, 'M-33 -9 C-30 -17 -26 -14 -27 -7 C-28 0 -24 1 -21 -6 C-19 -11 -16 -8 -17 -3 C-17 1 -12 0 -9 -5 M-35 10 C-26 6 -18 7 -8 10', '#7a4fae', 2); star(g, 22, -3, 10, '#ffc83d'); }, 0, 1, max(0.08, u));
    if (u > 0.6) at(g, 45, -86, () => { stroke(g, 'M0 0 C6 10 -4 16 0 26', INK, 3); stroke(g, 'M0 0 C6 10 -4 16 0 26', '#fff3cf', 1.4); part(g, 'M-3.6 26 H3.6 V54 L0 62 L-3.6 54Z', '#ffc83d', [['M-4 28 H4', '#d23a4e', 5], ['M-3 57 H3', '#f4d8b0', 5]], 1.8); }, sway);
  }
  const names = d => (d.ids || []).map(root.Fans.byId).filter(Boolean).slice(0, 2);
  M.add('fan', { secs: 1.95, words: d => { const l = names(d), n = l.map(o => o.name).sort((a, b) => b.includes(' and ') - a.includes(' and ')), many = l.length > 1 || l[0] && l[0].id === 'twins'; return [many ? 'You have fans!' : 'You have a fan!', n.length > 1 ? n[0].replace(' and ', ', ') + ' and ' + n[1] : n[0] || '']; },
    draw(g, w, h, t, d, o) {
      begin(o, w, h, t, d); const F = frame(w, h), { U, foot } = F, who = known(d.who), art = root.Fans.art, list = names(d).map(f => f.id).filter(id => FACE[id]), T = o.still ? 1.56 : t, two = list.length > 1;
      const leaf = get(o, 'door', w, h, q => { q.translate(w / 2, foot); q.scale(U, U); door(q, F); }), eek = o.still ? null : thief(o, who, 2.25 * U, '', 'eek'), half = two ? HX : HX * 2, wide = half * (two ? 1.8 : 1.12), size = (HB - HT) / 108 * (two ? 0.8 : 1), faces = list.map(id => get(o, 'f' + id, wide * U, (HB - HT) * U * 1.4, q => { const [x, y, z] = FACE[id], k = size * z * (id === 'twins' && two ? 0.86 : 1); q.scale(U, U); q.translate(wide / 2, (HB - HT) * 0.55); q.scale(k, k); q.translate(-x, -y); art.put(q, 'who', id, min(5, k * U * 2)); }));
      const prim = thief(o, who, 2.25 * U, 'mask'), proud = thief(o, who, 2.25 * U, ''), knock = [0.1, 0.27].reduce((m, b) => m + (T > b && T < b + 0.13 ? sin((T - b) / 0.13 * PI) : 0), 0), open = T > 0.5 ? min(1, out(u01(T, 0.5, 0.62))) : 0;
      g.fillStyle = '#0c2029'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2 + (T < 0.5 ? sin(T * 90) * knock * 3 : 0) * U, foot); g.scale(U, U);
      if (open) {
        g.save(); g.beginPath(); g.rect(-HX, HT, HX * 2, HB - HT); g.clip(); g.fillStyle = grad(g, 0, HT, 0, HB, '#14263e', '#2f4468', '#9a6a55'); g.fillRect(-HX, HT, HX * 2, HB - HT); glow(g, 0, HT + 30, 170, '255,226,160', 0.9); const v = T - 0.56;
        faces.forEach((c, i) => { if (!c) return; const u = o.still ? 1 : boing(u01(v, i * 0.09, 0.6 + i * 0.09)), hop = o.still ? 0 : abs(sin(max(0, v - 0.5) * 8 + i * 1.3)) * 5; at(g, two ? (i ? 1 : -1) * HX * 0.5 : 0, HB + 8 + (1 - u) * 120 - hop, () => g.drawImage(c, -wide / 2, -(HB - HT) * 1.1, wide, (HB - HT) * 1.4), o.still ? 0 : sin(v * 9 + i * 2) * 0.035); });
        g.fillStyle = grad(g, 0, HT, 0, HT + 24, '#0a051099', '#0a051000'); g.fillRect(-HX, HT, HX * 2, 24); g.restore(); }
      if (open < 1) at(g, open * HX * 2, 0, () => { g.save(); g.beginPath(); g.rect(-HX - open * HX * 2, HT, HX * 2, HB - HT); g.clip(); g.fillStyle = grad(g, 0, HT, 0, HB, '#a86a34', '#7a4524', '#4a2414'); g.fillRect(-HX, HT, HX * 2, HB - HT); for (const x of [-84, -42, 0, 42, 84]) { g.fillStyle = '#2a120c'; g.fillRect(x - 1, HT, 2.4, HB - HT); } fan(g, 0, -352, 46, '#e3b768', 3, 9); part(g, 'M-116 -394 H-100 V-352 H-116Z', gold(g, -116, -394, -100, -352), [], 2.2); g.restore(); });
      if (leaf) g.drawImage(leaf, -w / 2 / U, -foot / U, w / U, h / U);
      if (knock > 0.05) { g.globalAlpha = min(1, knock * 1.6); const s = T < 0.25 ? -1 : 1; for (let i = -1; i < 2; i++) { const a = -PI / 2 + i * 0.62, x = s * 44, y = -372; lash(g, '#ffe08a', 7, () => { g.moveTo(x + cos(a) * 32, y + sin(a) * 32); g.lineTo(x + cos(a) * 58, y + sin(a) * 58); }, 5); } g.globalAlpha = 1; }
      const lit = o.still ? 1 : u01(T, 0.52, 0.72); if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(0, HB, 0, 40); q.addColorStop(0, `rgba(255,206,130,${0.19 * lit})`); q.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-HX, HB + 16); g.lineTo(HX, HB + 16); g.lineTo(HX + 60, 44); g.lineTo(-HX - 60, 44); g.fill(); g.restore(); }
      const book = o.still ? 1 : boing(u01(T, 0.86, 1.4)); if (T > 0.86) at(g, 20, 0, () => album(g, book, o.still ? 0.1 : sin(T * 9) * 0.22 * (1 - u01(T, 1.1, 2.2)) + 0.05), o.still ? 0 : sin((T - 0.86) * 30) * 0.04 * (1 - u01(T, 0.9, 1.3)));
      if (o.spare && T > 0.7) for (let i = 0; i < 8; i++) { const v = (T - 0.7 - i * 0.07) * 0.8; if (v < 0) continue; const x = (i % 2 ? 1 : -1) * (44 + dice(i) * 74 + v * 34) + sin(v * 6 + i) * 9, y = HB + 12 - 14 * dice(i + 4) - v * (60 + dice(i + 8) * 80) + (i % 3) * 14, r = (6 + dice(i + 2) * 6) * min(1, v * 7); g.globalAlpha = 1 - u01(v, 0.75, 1.1); at(g, x, y, () => part(g, 'M0 10 C-17 -1 -10 -12 0 -4 C10 -12 17 -1 0 10Z', i % 3 ? '#e8415c' : '#ff8fa6', [['M-6 -4 C-5 -7 -3 -7 -2 -6', '#ffd3da', 2]], 2), sin(v * 5 + i) * 0.3, r / 10); g.globalAlpha = 1; }
      // our side: caught unprepared, then every inch the famous thief
      const jump = T > 0.27 && T < 0.5 ? sin(u01(T, 0.27, 0.5) * PI) * 30 : 0, fix = T >= 0.5 && T < 1.22, X = -112; oval(g, X, 8, 34 * (1 - jump / 60), 7, '#0a040899');
      if (o.still) show(g, prim, X, 8, 2.25); else show(g, T < 0.5 ? eek : fix ? prim : proud, X + (fix ? sin(T * 46) * 0.9 : 0), 8 - jump, 2.25, { turn: fix ? -0.05 : 0, sy: T > 1.22 ? 1 + 0.06 * sin(u01(T, 1.22, 1.5) * PI) : 1 - 0.1 * sin(u01(T, 0.5, 0.62) * PI) });
      if (T > 1.22 && T < 1.6) { const v = u01(T, 1.22, 1.6); star(g, X + 20, 8 + (ARM[who][2] - 16) * 2.25, 15 * sin(v * PI), '#fffbe8'); }
      g.restore();
    } });
})(typeof window !== 'undefined' ? window : globalThis);
