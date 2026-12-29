// The landing: the picture on the stairs between two floors. Night and the street on the left, warm light and the way up on the right,
// the thief and the real bag in between, each side above its own button. It fills only the room the cards leave free, and stays away when there is too little.
// The house is painted once and kept. The light and the breathing are moved by the page itself (CSS), so nothing is drawn while somebody reads,
// and all of it stops when the sheet is hidden. Looks only: it reads the run and never writes to it.
// Also here: which long page still has something under its buttons, for the fade behind them.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, glow, fan, box, oval, grain } = D, INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, min, max, round } = Math;
  const SIDES = 4, LEAST = 150, WIDEST = 560, noise = i => { const v = sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }, fit = (v, a, b) => max(a, min(b, v));

  // ---- each building's walls, by its look at that height (Stages.of: 1 low, 2 middle, 3 high), its pattern, and the low panels with their edge.
  const HOUSE = {
    hotel: { walls: [['#c9b183', '#8b7450'], ['#17555d', '#0f333c'], ['#4a2340', '#2a1226']], pat: 'fan', low: ['#7c1a2c', '#4a0d1b'], tile: ['#dccbab', '#2b2733'] },
    museum: { walls: [['#9c8052', '#6b5434'], ['#64293a', '#431825'], ['#25366a', '#131d40']], pat: 'block', low: ['#ddd5c4', '#8f887c'], tile: ['#3b5365', '#263a49'] },
    factory: { walls: [['#6d5148', '#46312d'], ['#a8502f', '#76321f'], ['#a84a60', '#6a2a40']], pat: 'brick', low: ['#2f7f78', '#17494f'], tile: ['#855335', '#6b3f25'], lamp: 'cage' },
    ship: { walls: [['#7d8f7c', '#4a5d50'], ['#e6dac0', '#b3a486'], ['#7a4629', '#42210f']], pat: 'plank', low: ['#a3233a', '#5d1022'], tile: ['#c79a62', '#a87c48'], lamp: 'tulip' },
    theatre: { walls: [['#6e5560', '#43313c'], ['#9c2238', '#5d0f1e'], ['#14594a', '#0b332c']], pat: 'stripe', low: ['#5a3724', '#2f1a10'], tile: ['#5a2349', '#3c1430'] },
    wedding: { walls: [['#bcae88', '#827655'], ['#a8686a', '#74414a'], ['#8a5562', '#5b3540']], pat: 'stripe', low: ['#8a5a2e', '#4a2c16'], tile: ['#d8caa8', '#7c8a58'], lamp: 'tulip' },
    palace: { walls: [['#cfc3a4', '#8f8268'], ['#3a4d96', '#1f2c60'], ['#9a5a76', '#5f3049']], pat: 'dia', low: ['#efe4c8', '#a89a7c'], tile: ['#efe4c8', '#33458a'] }
  };
  // A building that isn't in the list yet is painted in the colours of its own front on the street.
  function house(loc, look) { const h = HOUSE[loc], o = ((root.Street && root.Street.tables || {}).LOOK || {})[loc]; if (!h && o) return { wall: [o.wall[1], o.wall[2]], pat: 'panel', low: [o.frame, INK], tile: [o.ledge, o.frame], lamp: 'deco' }; const q = h || HOUSE.hotel; return { ...q, wall: q.walls[(look || 2) - 1] }; }

  const clip = (g, p, draw) => { g.save(); g.clip(p); draw(); g.restore(); }, arch = (x, r, a, b) => new Path2D(`M${x - r} ${b} V${a + r} A${r} ${r} 0 0 1 ${x + r} ${a + r} V${b}Z`);
  const line = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };

  // ---- the wall behind everything
  const PAT = {
    fan(g, w, a, b) { g.strokeStyle = '#e3b7682e'; g.lineWidth = 1.2; for (let y = b, k = 0; y > a - 26; y -= 26, k++) for (let x = k % 2 ? 26 : 0; x < w + 26; x += 52) for (const r of [8, 16, 24]) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } },
    block(g, w, a, b) { g.lineWidth = 1.4; for (let y = b, k = 0; y > a; y -= 34, k++) { g.strokeStyle = '#0000002e'; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); for (let x = k % 2 ? 34 : 0; x < w; x += 68) { g.moveTo(x, y); g.lineTo(x, y - 34); } g.stroke(); g.strokeStyle = '#ffffff12'; g.beginPath(); g.moveTo(0, y - 32.4); g.lineTo(w, y - 32.4); g.stroke(); } },
    brick(g, w, a, b) { for (let y = b, k = 0; y > a; y -= 13, k++) { for (let x = (k % 2 ? -15 : 0), i = 0; x < w; x += 30, i++) { const v = noise(i * 3 + k * 17); if (v > 0.6) { g.fillStyle = v > 0.8 ? '#ffffff14' : '#0000001f'; g.fillRect(x, y - 13, 30, 13); } } g.strokeStyle = '#1a0a0a44'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); for (let x = k % 2 ? 15 : 0; x < w; x += 30) { g.moveTo(x, y); g.lineTo(x, y - 13); } g.stroke(); } },
    plank(g, w, a, b) { for (let x = 0, i = 0; x < w; x += 44, i++) { g.fillStyle = i % 2 ? '#ffffff0d' : '#0000000f'; g.fillRect(x, a, 44, b - a); g.fillStyle = '#00000038'; g.fillRect(x, a, 1.4, b - a); for (let y = b - 14; y > a; y -= 30) for (const k of [5, 39]) { oval(g, x + k, y + 0.7, 1.7, 1.7, '#00000040'); oval(g, x + k, y, 1.4, 1.4, '#ffffff3a'); } } },
    stripe(g, w, a, b) { for (let x = 0; x < w; x += 36) { g.fillStyle = '#ffffff10'; g.fillRect(x, a, 18, b - a); g.fillStyle = '#e3b7682e'; g.fillRect(x, a, 1, b - a); g.fillRect(x + 17, a, 1, b - a); } for (let y = b - 26, k = 0; y > a; y -= 40, k++) for (let x = k % 2 ? 27 : 9; x < w; x += 36) fan(g, x, y + 5, 9, '#e3b7683a', 1, 3); },
    dia(g, w, a, b) { g.strokeStyle = '#e3b76833'; g.lineWidth = 1.1; for (let y = b, k = 0; y > a - 20; y -= 20, k++) for (let x = k % 2 ? 20 : 0; x < w + 20; x += 40) { g.beginPath(); g.moveTo(x, y - 17); g.lineTo(x + 14, y); g.lineTo(x, y + 17); g.lineTo(x - 14, y); g.closePath(); g.stroke(); oval(g, x, y, 1.6, 1.6, '#e3b76855'); } },
    panel(g, w, a, b) { for (let x = 8; x < w; x += 62) for (const [d, c] of [[0, '#00000038'], [1.6, '#ffffff1c']]) { g.strokeStyle = c; g.lineWidth = 1.4; g.strokeRect(x + d, a + 12 + d, 48, b - a - 24); } }
  };

  // ---- the way out: an open door, a quiet street, the moon
  function street(g, x, r, a, b, f) {
    const w = r * 2, h = b - a, l = x - r, y = u => a + h * u; g.fillStyle = grad(g, 0, a, 0, b, '#0a1638', '#1b3a70', '#3f7ba0', '#7fb7c4'); g.fillRect(l, a, w, h);
    for (let i = 0; i < 26; i++) oval(g, l + noise(i) * w, y(noise(i + 40) * 0.42), 0.5 + noise(i + 9) * 0.6, 0.5 + noise(i + 9) * 0.6, '#eaf6ffcc');
    const m = r * 0.27; glow(g, l + w * 0.36, y(0.24), m * 4.4, '190,225,255', 0.6); oval(g, l + w * 0.36, y(0.24), m, m, '#f4f8ec'); oval(g, l + w * 0.36 + m * 0.3, y(0.24) - m * 0.2, m * 0.24, m * 0.24, '#cfdcd8'); oval(g, l + w * 0.36 - m * 0.3, y(0.24) + m * 0.36, m * 0.16, m * 0.16, '#cfdcd8');
    for (const [n, c, up, wide] of [[1, '#1f4a72', 0.5, 0.21], [5, '#143252', 0.34, 0.27]]) for (let i = 0; i * wide < 1.1; i++) { const bw = w * wide * 0.94, bx = l + i * wide * w - w * 0.04, t = y(0.93 - up * (0.62 + noise(i + n) * 0.5)); g.fillStyle = c; g.fillRect(bx, t, bw, b - t); if (noise(i * 3 + n) > 0.5) g.fillRect(bx + bw * 0.6, t - 5, bw * 0.18, 6); for (let v = t + 5; v < y(0.86); v += 9) for (let z = bx + 3; z < bx + bw - 4; z += 7) if (noise(z * 1.7 + v * 3.1) > 0.66) { g.fillStyle = noise(z + v) > 0.5 ? '#ffe39a' : '#a9dcea'; g.fillRect(z, v, 2.6, 4); } }
    g.fillStyle = grad(g, 0, y(0.86), 0, b, '#1b3950', '#4d8296'); g.fillRect(l, y(0.86), w, h * 0.14); L(g, `M${l} ${y(0.86)} H${l + w}`, '#8fc4cc', 1.2); // wet stones
    const X = l + w * 0.76, t = y(0.47); glow(g, X, t, r * 1.15, '200,240,255', 0.75); g.fillStyle = '#d6f4f82e'; g.beginPath(); g.moveTo(X - 4, t); g.lineTo(X + 4, t); g.lineTo(X + r * 0.55, b); g.lineTo(X - r * 0.75, b); g.fill(); L(g, `M${X} ${y(0.95)} V${t + 6}`, '#0a1420', 3.4); L(g, `M${X - 5} ${y(0.95)} H${X + 5}`, '#0a1420', 4); part(g, `M${X - 4} ${t + 7} L${X - 6} ${t - 6} H${X + 6} L${X + 4} ${t + 7}Z`, '#f2fdff', [], 1.6, '#0a1420'); part(g, `M${X - 8} ${t - 6} L${X} ${t - 12} L${X + 8} ${t - 6}Z`, '#0a1420', [], 0.6);
  }
  function door(g, x, r, a, b, f) {
    const hole = arch(x, r, a, b); clip(g, hole, () => { street(g, x, r, a, b, f); });
    // the door itself, pushed wide open against the wall outside
    const q = r * 0.34, l = x - r; clip(g, hole, () => { part(g, `M${l - 2} ${a - 4} L${l + q} ${a + r * 0.28} V${b - r * 0.1} L${l - 2} ${b + 3}Z`, grad(g, l, 0, l + q, 0, '#1d5a62', '#0f343d'), [[`M${l + q * 0.22} ${a + r * 0.75} L${l + q * 0.74} ${a + r * 0.8} V${a + (b - a) * 0.52} L${l + q * 0.22} ${a + (b - a) * 0.53}Z M${l + q * 0.22} ${a + (b - a) * 0.6} L${l + q * 0.74} ${a + (b - a) * 0.58} V${b - r * 0.26} L${l + q * 0.22} ${b - r * 0.2}Z`, '#d9a856', 1.5]], 2); oval(g, l + q * 0.84, a + (b - a) * 0.56, 2.4, 3, '#f6d98e'); });
    line(g, hole, INK, 12); line(g, hole, '#8d5f2a', 8.6); line(g, hole, '#d9b06a', 5.4); line(g, hole, '#fff0c4', 1.1);
    part(g, `M${x - r - 9} ${b + 1} H${x + r + 9} V${b + 6} H${x - r - 9}Z`, '#cfe0dc', [[`M${x - r - 9} ${b + 1.6} H${x + r + 9}`, '#f4ffff', 1.4]], 2);
  }

  // ---- the way up: a flight along the wall to a gold arch, and the light of the next floor in it
  function flight(g, x0, x1, b, up, n, low) {
    const w = (x1 - x0) / n, h = up / n; let d = `M${x0} ${b}`; for (let i = 0; i < n; i++) d += ` V${b - (i + 1) * h} H${x0 + (i + 1) * w}`; const side = `${d} V${b}Z`;
    part(g, side, grad(g, x0, 0, x1, 0, low[1], low[0]), [], 2.4); // its side, with a panel sunk in it
    clip(g, new Path2D(side), () => { g.fillStyle = grad(g, 0, b - up, 0, b, '#ffd98a38', '#00000040'); g.fillRect(x0, b - up, x1 - x0, up); if (up > 60) for (const [c, k] of [['#00000050', 0], ['#e3b768a0', 1.6]]) L(g, `M${x0 + (x1 - x0) * 0.42 + k} ${b - 9} H${x1 - 9} V${b - up + h * 1.6 + 12}Z`, c, 1.5); });
    for (let i = 0; i < n; i++) { const x = x0 + i * w, y = b - (i + 1) * h; box(g, x - 3, y - 1, w + 5, 5, 1.5, INK); }
    for (let i = 0; i < n; i++) { const x = x0 + i * w, y = b - (i + 1) * h; box(g, x - 2, y, w + 3, 3, 1, '#f3e0b4'); box(g, x + 0.6, y + 3, 2, h - 3, 0, '#c22f47'); box(g, x + w * 0.18, y - 0.4, w * 0.82, 3, 0, '#d23a4e'); }
  }
  // The rail in front of the flight: brass, with a globe on its first post.
  function rail(g, x0, x1, b, up, n, tall) {
    const w = (x1 - x0) / n, h = up / n, y = x => b - (x - x0) / (x1 - x0) * up, a = x0 + w * 0.4, z = x1 - w * 0.2; for (let i = 1; i < n; i++) { const x = x0 + (i + 0.45) * w, t = b - (i + 1) * h; L(g, `M${x} ${t} V${y(x) - tall + 3}`, INK, 3.6); L(g, `M${x} ${t} V${y(x) - tall + 3}`, '#c8964a', 1.8); }
    const d = `M${a} ${y(a) - tall} L${z} ${y(z) - tall}`; L(g, d, INK, 7.4); L(g, d, '#b07a3a', 4.8); L(g, `M${a} ${y(a) - tall - 1.2} L${z} ${y(z) - tall - 1.2}`, '#fbe7b2', 1.3);
    part(g, `M${a - 4.5} ${b + 1} V${b - tall - 5} H${a + 4.5} V${b + 1}Z`, gold(g, a - 5, b - tall, a + 5, b), [], 2); part(g, `M${a - 7} ${b + 2} H${a + 7} V${b - 5} H${a - 7}Z`, gold(g, a - 7, b - 5, a + 7, b), [], 1.8); glow(g, a, b - tall - 12, 34, '255,206,120', 0.7); oval(g, a, b - tall - 12, 8.4, 8.4, INK); oval(g, a, b - tall - 12, 6.8, 6.8, '#ffe6a4'); oval(g, a - 1.8, b - tall - 14, 2.8, 2.8, '#fffdf0');
  }
  function above(g, x, r, a, b, next) {
    glow(g, x, (a + b) / 2, (b - a) * 1.05, '255,196,96', 0.55); const p = arch(x, r, a, b), h = b - a;
    clip(g, p, () => { g.fillStyle = grad(g, 0, a, 0, b, '#fff6d0', '#ffdc8c', '#c97c3c'); g.fillRect(x - r, a, r * 2, h); const T = a + r * 0.98; glow(g, x, T, r * 1.5, '255,250,214', 0.9);
      const n = max(4, round((b - T) / 9)); for (let i = 0; i < n; i++) { const y = b - (i + 1) * (b - T) / n, s = (b - T) / n, w = r * (1.02 - 0.5 * i / n), k = w * 0.62; box(g, x - w, y, w * 2, s + 0.4, 0, '#f0dcb2'); box(g, x - w, y + s * 0.56, w * 2, s * 0.44, 0, '#a87c50'); box(g, x - k, y, k * 2, s + 0.4, 0, i % 2 ? '#cf3a50' : '#bb2c44'); box(g, x - k, y + s * 0.56, k * 2, s * 0.44, 0, '#7a1527'); }
      for (const q of [-1, 1]) { g.fillStyle = '#7a4a2a66'; g.beginPath(); g.moveTo(x + q * r, b); g.lineTo(x + q * r * 1.02, b); g.lineTo(x + q * r, a); g.lineTo(x + q * r * 0.52, T); g.fill(); L(g, `M${x + q * r * 0.98} ${b - h * 0.2} L${x + q * r * 0.5} ${T - h * 0.07}`, '#8d5f2a', 3.4); L(g, `M${x + q * r * 0.98} ${b - h * 0.2 - 1} L${x + q * r * 0.5} ${T - h * 0.07 - 1}`, '#fbe7b2', 1.3); } });
    line(g, p, INK, 14); line(g, p, gold(g, x - r, a, x + r, b), 10.4); line(g, p, '#fff3cf', 1.3); const o = arch(x, r + 4, a - 4, b); line(g, o, '#6b431b', 1);
    const R = fit(r * 0.34, 11, 17); for (let i = 0; i < 9; i++) { const q = -Math.PI + (i + 0.5) * Math.PI / 9; L(g, `M${x + cos(q) * (R + 1)} ${a + sin(q) * (R + 1)} L${x + cos(q) * (R + 8)} ${a + sin(q) * (R + 8)}`, INK, 4.6); L(g, `M${x + cos(q) * (R + 1)} ${a + sin(q) * (R + 1)} L${x + cos(q) * (R + 8)} ${a + sin(q) * (R + 8)}`, '#f0cd84', 2.4); }
    oval(g, x, a, R + 2, R + 2, INK); oval(g, x, a, R, R, '#e3b768'); oval(g, x, a, R - 2.4, R - 2.4, '#5d1022'); g.fillStyle = '#ffe9b8'; g.font = `900 ${round(R * 1.45)}px Alegreya,Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(String(next), x, a + R * 0.48); // the number of that floor
  }

  // Whoever owns the floor you have just robbed, in oils. They have noticed.
  const SIT = { rex: [22, 4], panto: [21, -14] }; // those whose head isn't over their feet
  let sitter = null; function sit(run) {
    const o = run.floor.owner, id = o && o.id || ((root.Core.OWNERS || {})[run.loc] || [[]])[0][0]; if (!id || !root.Sprites) return null; if (sitter && sitter.id === id) return sitter; const z = 3;
    const raw = document.createElement('canvas'), c = document.createElement('canvas'); raw.width = c.width = 124 * z; raw.height = c.height = 124 * z; const k = raw.getContext('2d'); k.setTransform(z, 0, 0, z, 62 * z, 110 * z); root.Sprites.owner(k, id, { id, dir: Math.PI / 2, m: 0, t: 0.35, mode: 'idle' }); D.ink(c, raw, 1.05, null, z); return sitter = { id, c };
  }
  function portrait(g, x, y, r, run) {
    const who = r < 26 ? null : sit(run); if (!who) return; const { id, c } = who, R = r * 1.22, face = new Path2D(); face.ellipse(x, y, r, R, 0, 0, TAU);
    L(g, `M${x} ${y - R - 16} L${x - r * 0.5} ${y - R + 3} M${x} ${y - R - 16} L${x + r * 0.5} ${y - R + 3}`, '#d9a85699', 1.4); oval(g, x + 3, y + 6, r + 9, R + 9, '#00000055'); g.fillStyle = grad(g, 0, y - R, 0, y + R, '#3a5a58', '#1a2f34'); g.fill(face); glow(g, x, y - R * 0.2, r * 1.2, '255,214,150', 0.4);
    const q = r / 27, [ox, oy] = SIT[id] || [0, 0]; clip(g, face, () => { g.drawImage(c, x - (62 + ox) * q, y + R * 0.42 - (72 + oy) * q, 124 * q, 124 * q); g.fillStyle = grad(g, 0, y - R, 0, y + R, '#2a180800', '#2a180866'); g.fillRect(x - r, y - R, r * 2, R * 2); });
    line(g, face, INK, 11); line(g, face, gold(g, x - r, y - R, x + r, y + R), 7.6); line(g, face, '#fff0c4', 1); box(g, x - 13, y + R - 3, 26, 9, 2, INK); box(g, x - 11.6, y + R - 1.6, 23.2, 6.2, 1.4, '#e3b768');
  }

  // Where everything stands, from the size of the free space.
  function plan(w, h) {
    const fd = fit(h * 0.19, 32, 84), b = h - fd, top = h > 300 ? fit((h - 300) * 0.22, 0, 40) : 0, tall = b - top, r = min(w * 0.133, 78), dh = min(tall * 0.8, r * 4.5), ar = min(w * 0.125, 72), up = fit(tall * 0.31 - max(0, 260 - tall) * 0.22, 14, 150), ah = min(tall - up - 46, ar * 3.5), ax = w * 0.838;
    return { w, h, b, top, r, dx: w * 0.045 + r, da: b - dh, ar, ax, up, aa: b - up - ah, x0: w * 0.525, x1: ax - ar - 7, me: { x: w * 0.425, y: b + fd * 0.5, k: fit(h / 215, 1, 2.05) } };
  }
  function paint(g, P, run) {
    const { w, h, b, top, up, x0, x1, ax, ar } = P, F = run.floor, S = root.Stages, H = house(run.loc, S ? S.of({ ...F, loc: run.loc, f: run.f }) : 2), dado = fit((b - top) * 0.17, 20, 52), n = max(3, round(up / 13));
    g.fillStyle = grad(g, 0, top, 0, b, ...H.wall); g.fillRect(0, 0, w, b); g.save(); g.beginPath(); g.rect(0, top, w, b - top - dado); g.clip(); PAT[H.pat](g, w, top, b - dado); g.restore();
    g.fillStyle = grad(g, 0, b - dado, 0, b, ...H.low); g.fillRect(0, b - dado, w, dado); for (let x = 6; x < w; x += 46) { g.strokeStyle = '#00000045'; g.lineWidth = 1.4; g.strokeRect(x, b - dado + 8, 36, dado - 17); g.strokeStyle = '#ffffff1f'; g.strokeRect(x + 1.4, b - dado + 9.4, 36, dado - 17); } g.fillStyle = INK; g.fillRect(0, b - dado - 4.4, w, 6.2); g.fillStyle = gold(g, 0, b - dado - 4, w, b - dado); g.fillRect(0, b - dado - 3.4, w, 3.8); g.fillStyle = '#d9a856'; g.fillRect(0, b - 3, w, 3);
    g.fillStyle = grad(g, 0, 0, 0, b, '#060d14a8', '#060d1438', '#060d1430'); g.fillRect(0, 0, w, b); // it is night
    // the floor: tiles running away from you
    const [c, d] = H.tile, V = w * 0.5, y1 = h + 6, rows = 4; g.fillStyle = d; g.fillRect(0, b, w, h - b); for (let j = 0; j < rows; j++) { const p = b + (y1 - b) * (j / rows) ** 1.35, q = b + (y1 - b) * ((j + 1) / rows) ** 1.35, X = (i, y) => V + i * w / 9 * (0.72 + 0.5 * (y - b) / (y1 - b)); g.fillStyle = c; for (let i = -8; i < 8; i++) if ((i + j) % 2) { g.beginPath(); g.moveTo(X(i, p), p); g.lineTo(X(i + 1, p), p); g.lineTo(X(i + 1, q), q); g.lineTo(X(i, q), q); g.fill(); } } g.fillStyle = grad(g, 0, b, 0, h, '#0a121a73', '#0a121a99'); g.fillRect(0, b, w, h - b); g.fillStyle = '#00000066'; g.fillRect(0, b, w, 2.4);
    // lamps, from the kit the game's own walls are lit with
    const K = S && S.tables.LAMP, lamp = K && (K[H.lamp] || K.deco), lx = (P.dx + P.r + x0) / 2 + w * 0.045, ly = max(top + 64, P.me.y - 64 * P.me.k - 34); if (lamp && ly - top > 40 && h > 250) for (const x of [lx]) { g.save(); g.translate(x, ly); g.scale(1.5, 1.5); lamp(g, 0); g.restore(); }
    if (ly - top > 190) portrait(g, lx, top + 26 + (ly - 70 - top - 26) * 0.5, min(w * 0.125, (ly - top - 100) * 0.36), run);
    door(g, P.dx, P.r, P.da, b, run.f);
    // the ledge the arch stands on
    const ly0 = b - up; above(g, ax, ar, P.aa, ly0, run.f + 1); part(g, `M${x1 - 2} ${b} V${ly0} H${w + 4} V${b}Z`, grad(g, x1, 0, w, 0, H.low[0], H.low[1]), [], 2.4); g.fillStyle = grad(g, 0, ly0, 0, b, '#ffd98a30', '#00000050'); g.fillRect(x1, ly0, w - x1, up); if (up > 44) for (const [q, k] of [['#00000050', 0], ['#e3b76890', 1.6]]) { g.strokeStyle = q; g.lineWidth = 1.5; g.strokeRect(x1 + 12 + k, ly0 + 15 + k, w - x1 - 24, up - 27); }
    flight(g, x0, x1, b, up, n, H.low); box(g, x1 - 6, ly0 - 1.4, w - x1 + 10, 7.4, 0, INK); box(g, x1 - 5, ly0, w - x1 + 10, 4.4, 0, '#f3e0b4'); box(g, x1 - 5, ly0 + 3, w - x1 + 10, 1.4, 0, '#b98d52');
    rail(g, x0, x1, b, up, n, fit(up * 0.42, 15, 40));
    // light on the floor: cold from the street, warm from upstairs
    g.save(); g.beginPath(); g.rect(0, b + 6, w, h); g.clip(); g.globalCompositeOperation = 'lighter'; const pool = (x, r0, lean, rgb, a) => { const q = g.createLinearGradient(0, b, 0, h); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x - r0, b); g.lineTo(x + r0, b); g.lineTo(x + r0 * 1.5 + lean, h); g.lineTo(x - r0 * 1.1 + lean, h); g.fill(); }; pool(P.dx, P.r * 0.92, w * 0.09, '120,190,230', 0.42); pool(w * 0.84, w * 0.3, -w * 0.12, '255,176,84', 0.36); g.restore();
    if (top) { g.fillStyle = grad(g, 0, 0, 0, top, '#081820', '#0c2630'); g.fillRect(0, 0, w, top); } g.fillStyle = INK; g.fillRect(0, top, w, 9); g.fillStyle = gold(g, 0, top, w, top + 7); g.fillRect(0, top + 1, w, 6); if (h > 250) { g.fillStyle = '#e3b768'; for (let x = 7; x < w; x += 14) g.fillRect(x - 3.4, top + 9, 6.8, 4.4); g.fillStyle = '#00000040'; g.fillRect(0, top + 13.4, w, 6); }
    grain(g, 0, 0, w, h, 0.5);
    // the corners fall away, and the foot runs out into the sheet
    const v = g.createRadialGradient(w / 2, h * 0.55, min(w, h) * 0.42, w / 2, h * 0.55, max(w, h) * 0.8); v.addColorStop(0, '#050c1400'); v.addColorStop(1, '#050c14b0'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = grad(g, 0, h - 26, 0, h, '#0000', '#000'); g.fillRect(0, h - 26, w, 26); g.globalCompositeOperation = 'source-over';
  }

  // ---- the thief: three still pictures (to you, to the door, to the stairs), inked like in the game
  const HW = 68, UP = 122, DN = 14, WAY = { left: Math.PI, down: Math.PI / 2, right: 0 };
  const thief = (...o) => sketch(...o)();
  function sketch(c, z, who, run, way, mood) { // drawn first, inked by what it returns
    const W = c.width = Math.ceil(HW * 2 * z), H = c.height = Math.ceil((UP + DN) * z), raw = document.createElement('canvas'); raw.width = W; raw.height = H; const k = raw.getContext('2d'); k.setTransform(z, 0, 0, z, HW * z, UP * z);
    const cake = run.load.findLast(l => l.kind === 'cake'), bag = { load: run.load, floor: null }, w = root.Core.weight(run.load); if (cake) root.Cake.reach(k, { who }, z);
    root.Peep.thief(k, who, bag, 0.4, { s: z, still: true }, { dir: WAY[way], m: 0, t: 0.4, w, ...(mood && way === 'down' ? { mood } : {}) }); if (cake) root.Cake.carried(k, { who, tiers: cake.tiers || 3, wob: 0, lean: 0, t: 0, still: true }, z);
    return () => D.ink(c, raw, 1.05, '#ffe9b8', z);
  }

  // ---- on the page
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
  let box0 = null, wall, body, faces, sig = '', on = false, since = 0, face = '', held = '', shy = false, jobs = [], ready = {};
  function build(sheet) {
    wall = el('canvas', 'house'); faces = Object.fromEntries(['down', 'left', 'right'].map(k => [k, el('canvas', k)])); body = el('div', 'who', ...Object.values(faces)); box0 = el('div', '', wall, el('i', 'out'), el('i', 'up'), body); box0.id = 'landing'; box0.setAttribute('aria-hidden', true); box0.hidden = true; sheet.prepend(box0);
    // A finger on a button: the thief looks that way at once and the light there comes up. The button does its work as always.
    for (const [id, way] of [['left', 'left'], ['right', 'right']]) { const b = document.getElementById(id); b.addEventListener('pointerdown', () => { if (on) { held = way; turn(way); } }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { if (held === way) { held = ''; since = performance.now(); if (on) turn('down'); } }); }
  }
  function turn(way) { if (!ready[way]) way = 'down'; if (face === way && box0.dataset.go === held) return; face = way; box0.dataset.go = held; for (const k in faces) faces[k].style.visibility = k === way ? 'visible' : 'hidden'; }
  const gone = () => { if (on) { on = false; box0.hidden = true; } };
  const LOOKS = [['down', 1900], ['left', 1100], ['down', 1300], ['right', 1300]], ROUND = LOOKS.reduce((t, l) => t + l[1], 0);
  // Called with every picture of the game. run: the run while its stairs are on show, else null. o: who, still (reduced motion), lite (lighter drawing).
  function frame(run, o) {
    more(); if (!run) return gone(); if (shy) return; const now = performance.now(), sheet = document.getElementById('sheet'), title = document.getElementById('title'); if (!title || sheet.hidden) return gone(); if (!box0) build(sheet);
    const h = title.offsetTop - 8, wide = sheet.clientWidth, w = min(wide, WIDEST), beside = title.offsetWidth < min(wide - 40, 430) - 2; if (h < LEAST || beside) return gone();
    const id = [w, h, wide, run.seed, run.f, run.load.length, run.loc, o.who, (root.Outfits && root.Outfits.worn || {})[o.who], o.lite].join();
    // One piece a picture, so the sheet and its buttons never wait: the house, the thief, and when all is quiet the two side views.
    if (id !== sig) {
      gone(); sig = id; const P = plan(w, h), d = min(o.lite ? 1.5 : 2, max(1, root.devicePixelRatio || 1)), z = P.me.k; ready = {};
      const view = k => { let done; return [() => { done = sketch(faces[k], d * z, o.who, run, k, run.hunted && 'phew'); }, () => { done(); ready[k] = true; }]; };
      jobs = [() => sit(run), () => { wall.width = round(w * d); wall.height = round(h * d); const g = wall.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); paint(g, P, run); }, ...view('down'), ...view('left'), ...view('right')];
      box0.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;--lx:${P.dx}px;--ly:${(P.da + P.b) / 2}px;--rx:${P.ax}px;--ry:${(P.aa + P.b - P.up) / 2}px;--r:${round(h * 0.62)}px`; box0.classList.toggle('slim', wide > w); body.style.cssText = `left:${P.me.x - HW * z}px;top:${P.me.y - UP * z}px;width:${HW * 2 * z}px;height:${(UP + DN) * z}px;transform-origin:50% ${UP / (UP + DN) * 100}%`;
      return;
    }
    if (jobs.length && (jobs.length > SIDES || now - since > 450)) try { jobs.shift()(); } catch { shy = true; return gone(); } // the choice is all there without a picture
    if (jobs.length > SIDES) return; if (!on) { held = ''; face = ''; turn('down'); since = now; on = true; box0.hidden = false; }
    box0.classList.toggle('still', !!o.still || !!(root.Feel && root.Feel.spare === false)); if (held || o.still) return;
    let u = (now - since) % ROUND, i = 0; while (u >= LOOKS[i][1]) u -= LOOKS[i++][1]; turn(LOOKS[i][0]); // thinking it over
  }

  // ---- long pages: 'more' while something is still to come under the buttons that stay at the foot
  let looked = 0; function more() { const now = performance.now(); if (now - looked < 90) return; looked = now; for (const s of document.querySelectorAll('.screen:not([hidden])')) s.classList.toggle('more', s.scrollHeight - s.clientHeight - s.scrollTop > 3); }
  root.Landing = { frame, plan, paint, thief, house, HOUSE, LEAST };
})(globalThis);
