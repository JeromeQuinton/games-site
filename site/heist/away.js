// Three first moments: the getaway, the hideout while it is nearly empty, and the gadget on the street's button. Looks only.
// Works on top of scenes.js: without this file the drawings there are used as they were. A picture is a plain function of the time, so nothing runs by itself.
((root) => {
  const D = root.Deco, S = root.Sprites, W = root.Scenery, OLD = W && W.parts; if (!D || !S || !OLD) return;
  const { part, stroke, grad, gold, glow, grain, fan, box, oval } = D, INK = '#1c1019', { sin, cos, PI, min, max, abs, floor, round, ceil } = Math, TAU = PI * 2;
  const P = (g, d, c, m = [], w = 1.6) => part(g, d, c, m, w), L = (g, d, c, w) => stroke(g, d, c, w), rod = (g, d, c, w) => { L(g, d, INK, w + 2); L(g, d, c, w); };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); if (a) g.rotate(a); f(); g.restore(); }, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), soft = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, dice = n => { const v = sin(n * 12.9898 + 4.1) * 43758.5453; return v - floor(v); };
  const still = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, spare = () => !(root.Feel && root.Feel.spare === false), $ = id => root.document.getElementById(id), tint = (who, c, plain = c) => root.Outfits ? root.Outfits.tint(who, c, plain) : plain;
  // Big still parts, painted once for a size. A new building or size lets the old ones go.
  const keeper = () => { let set = '', all = new Map(); return (key, id, w, h, draw) => { if (key !== set) { set = key; all = new Map(); } let c = all.get(id); if (!c) { c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); draw(c.getContext('2d')); all.set(id, c); } return c; }; };

  // ---- the thieves' own ways out. 0,0 is the feet, facing right; more: { lean, beat } while it is really happening.
  const dusk = (c, k) => '#' + [1, 3, 5].map(i => round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  // Wings from the side: they go up, through edge-on, and down, with the feathers trailing behind.
  function wing(g, x, y, up, turn, near) {
    const own = tint('magpie', '#1f3d5e', ''), c = own || '#24507a', dark = own ? dusk(own, 0.45) : '#10233a', k = abs(up) < 0.14 ? (up < 0 ? -0.14 : 0.14) : up;
    at(g, x, y, turn, () => { g.scale(1, k); P(g, 'M6 2 C10 -10 9 -22 4 -34 C1 -46 -8 -60 -24 -72 L-25 -62 L-36 -66 L-33 -55 L-44 -55 L-37 -46 L-46 -42 L-36 -36 L-41 -29 L-29 -27 L-30 -19 L-18 -17 L-15 -8 L-8 3Z', near ? grad(g, 6, 0, -40, -44, c, c, dark) : own ? dusk(own, 0.6) : '#13294a', near ? [['M-18 -17 L-6 -22 M-29 -27 L-6 -29 M-36 -36 L-7 -36 M-37 -46 L-10 -44 M-33 -55 L-14 -51 M-25 -62 L-17 -58', '#0d1d30', 1.4], ['M3 0 C7 -12 6 -22 1 -34 C-2 -45 -9 -56 -20 -66', '#43c4bd', 2.6]] : [['M3 0 C7 -12 6 -22 1 -34 C-2 -45 -9 -56 -20 -66', '#2a7f8c', 2]], 1.8); if (near) P(g, 'M-1 -5 C3 -14 2 -24 -2 -33 C-9 -33 -18 -31 -24 -27 C-19 -23 -15 -14 -11 -7Z', '#fbf5ea', [['M-1 -13 L-15 -14 M-1 -22 L-20 -23', '#cfc3ab', 1.2]], 0.9); });
  }
  const WAYS = {
    // Beats three times, then glides with the wings held.
    magpie(g, t, w, o) {
      const u = t * 0.62 % 1, go = o && o.beat ? 1 : soft((0.66 - u) * 9) * soft(u * 9), beat = sin(t * 11), up = 0.8 + go * (beat * 0.8 - 0.55) + (1 - go) * sin(t * 2.3) * 0.07, rise = -beat * 2.2 * go;
      g.translate(o ? -2 : -4, rise); if (!o) g.scale(0.82, 0.82); g.translate(0, -34); g.rotate(o ? o.lean : 0.2); g.translate(0, 34);
      wing(g, 5, -38, up * 0.94, 0.16, false); S.thief(g, 'magpie', { face: 'side', m: 0.5, t: t * 0.5, w }); wing(g, -5, -36, up, -0.3, true);
    },
    // Hangs from the wheel on the line, and swings from there.
    velvet(g, t, w, o) {
      if (!o) L(g, 'M-90 -92 L90 -56', '#e9e4f4', 1.5); g.translate(0, -74); 
      g.rotate((o ? o.lean : 0.12) + sin(t * 2.2) * 0.075); L(g, 'M-1 26 C-7 14 -5 6 0 2', INK, 6.4); L(g, 'M-1 26 C-7 14 -5 6 0 2', tint('velvet', '#7b2f8f', '#7a34a2'), 4.2); P(g, 'M-10 0 L10 0 L8 4 L-8 4Z', '#f1cf73', [], 1.4); oval(g, 0, 3, 3.4, 3, INK); oval(g, 0, 3, 2.4, 2, '#fffaf0'); oval(g, 0, -4, 4.4, 4.4, INK); oval(g, 0, -4, 3, 3, '#d9a856'); L(g, `M0 -4 l${cos(t * 22) * 2.6} ${sin(t * 22) * 2.6}`, INK, 1.1);
      g.translate(3, 94); S.thief(g, 'velvet', { face: 'side', m: 0.45, t: t * 0.6, w });
    },
    // Under an umbrella that fills and slackens, with the coat and scarf blowing behind.
    dapper(g, t, w, o) {
      const puff = 1 + sin(t * 2.6) * 0.035, x = 11; g.translate(0, -112); g.rotate((o ? o.lean : 0.04) + sin(t * 1.5) * 0.09); g.translate(0, 112); rod(g, `M${x} -112 V-36 q0 7 -5 6`, '#8a5630', 2.4);
      at(g, x, -84, 0, () => { g.scale(puff, 2 - puff); P(g, 'M-38 2 C-34 -20 -18 -31 0 -31 C18 -31 34 -20 38 2 Q29 -6 20 1 Q10 -7 0 1 Q-10 -7 -20 1 Q-29 -6 -38 2Z', grad(g, -30, -28, 30, 0, '#f0566a', '#d92f45', '#9c1a34'), [['M-20 1 C-18 -16 -10 -27 0 -31 C10 -27 18 -16 20 1 Q10 -7 0 1 Q-10 -7 -20 1Z', '#f6ead0'], ['M-20 1 C-18 -16 -10 -27 0 -31 C10 -27 18 -16 20 1 M0 1 V-31', '#7d1429', 1.2], ['M-30 -9 C-26 -18 -20 -23 -13 -26', '#ffffff66', 2.4]], 1.8); oval(g, 0, -32, 2, 3, INK); });
      S.thief(g, 'dapper', { face: 'side', m: 0.5, t: t * 0.5, w }); oval(g, x - 0.6, -34, 3.8, 3.8, INK); oval(g, x - 0.6, -34, 2.8, 2.8, '#3b2f45');
    },
    // A cart that will never catch its sausage.
    biscuit(g, t, w) {
      const j = abs(sin(t * 8)) * 1.6, s = sin(t * 5) * 0.28; P(g, 'M-18 -9 H18 L15 -1 H-15Z', grad(g, 0, -9, 0, 0, '#f0566a', '#a81c34'), [['M-17 -6.6 H17', '#ffb0a0', 1.1]], 1.6); for (const x of [-11, 11]) { oval(g, x, 0.6, 5, 5, INK); oval(g, x, 0.6, 3, 3, '#f3e6c4'); L(g, `M${x - cos(t * 14) * 2.6} ${0.6 - sin(t * 14) * 2.6} L${x + cos(t * 14) * 2.6} ${0.6 + sin(t * 14) * 2.6}`, INK, 1.2); }
      rod(g, `M15 -6 C22 -30 24 -52 37 ${-56 - j * 0.4}`, '#c98f4a', 2); at(g, 37, -56 - j * 0.4, s, () => { L(g, 'M0 0 V15', INK, 1.4); P(g, 'M-4.6 17 C-4.8 12.4 4.8 12.4 4.6 17 C6 23 6 27 4.6 32 C4.6 36.4 -4.6 36.4 -4.6 32 C-3.2 27 -3.2 23 -4.6 17Z', grad(g, -5, 0, 6, 0, '#e8794a', '#a83c22'), [['M-1.6 18 C-0.4 23 -0.4 27 -1.6 31', '#ffc09a', 1.4]], 1.5); });
      g.translate(-2, -8 - j); S.thief(g, 'biscuit', { face: 'side', m: 0.8, t, w });
    }
  };
  const USUAL = { ...S.AWAY }; for (const id in WAYS) S.AWAY[id] = (g, t, w) => WAYS[id](g, t, w);

  // ---- the city going by. In picture units: 400 wide, the roofs' edge at 300.
  const ROOF = 300, FAR = 640, MID = 640, FORE = 800, HOME = 400, ROOFS = [[36, 270], [306, 572], [608, 800]], HOPS = [18, 288, 590]; // roofs along the front, and the middle of each gap between them
  const kept = keeper(), sea = loc => loc === 'ship';
  function sky(g, w, h, A, low) { // low: where the horizon is
    g.fillStyle = grad(g, 0, 0, 0, low, ...A.sky); g.fillRect(0, 0, w, h); const k = low / 330; for (let i = 0; i < 90; i++) { const y = (i * 53) % 190; g.globalAlpha = 1 - y / 220; oval(g, (i * 97) % 400, y * k, i % 6 ? 0.8 : 1.5, i % 6 ? 0.8 : 1.5, '#fff8e0'); } g.globalAlpha = 1;
    g.save(); g.translate(300, 98 * k); g.scale(max(0.62, min(1, k)), max(0.62, min(1, k))); glow(g, 0, 0, 160, '255,226,160', 0.55); oval(g, 0, 0, 45, 45, '#e8c98a'); oval(g, 0, 0, 43, 43, '#fff3cf'); for (const [x, y, r] of [[-14, -10, 9], [12, 14, 7], [10, -18, 4], [-8, 20, 4]]) oval(g, x, y, r, r * 0.9, '#f0dcae'); g.restore(); grain(g, 0, 0, w, h, 0.7);
  }
  // Two rows of houses that join up with themselves. At sea: other ships' lights, then the swell.
  function row(g, A, near, loc) {
    const base = 210, n = near ? 10 : 13, step = (near ? MID : FAR) / n, all = near ? MID : FAR;
    if (sea(loc)) { if (near) { for (let r = 0; r < 4; r++) for (const o of [0, 1]) { const y = 146 + r * 15; g.fillStyle = grad(g, 0, y, 0, y + 40, ['#1f6076', '#195468', '#12465a', '#0d394c'][r], '#0a3346'); g.beginPath(); g.moveTo(-10, 260); for (let x = -10; x <= all + 10; x += 5) g.lineTo(x, y + sin(x / all * TAU * (8 + r) + r * 2) * 3.4); g.lineTo(all + 10, 260); g.fill(); if (o) for (let i = 0; i < 12; i++) box(g, (i * 53 + r * 27) % all, y + 7 + i % 3 * 2, 10 + i % 4 * 5, 1.3, 0.6, '#8fd6d84d'); } return; }
      g.fillStyle = grad(g, 0, 146, 0, 210, '#236a80', '#0a3346'); g.fillRect(0, 146, all, 70); for (const [x, k] of [[90, 1], [410, 0.7]]) { g.save(); g.translate(x, 147); g.scale(k, k); g.fillStyle = A.far[1]; g.fill(new Path2D('M-60 0 L-70 -12 H66 L52 0Z M-44 -12 V-22 H38 V-12Z M-26 -22 V-31 H22 V-22Z M-16 -31 L-13 -46 H-3 L-2 -31Z M6 -31 L8 -46 H17 L18 -31Z')); for (let i = 0; i < 12; i++) { g.fillStyle = '#ffcf7a'; g.fillRect(-40 + i * 6.4, -18.6, 2.6, 2.6); } g.restore(); }
      for (const x of [250, 560]) { L(g, `M${x} 147 V104`, A.far[1], 6); glow(g, x, 102, 30, '255,226,160', 0.8); oval(g, x, 102, 3.4, 3.4, '#fff3cf'); } return; }
    for (let i = 0; i < n; i++) for (const o of [-all, 0, all]) { const x = i * step + o, w = step * (near ? 0.8 : 0.84) + (i * 7) % 9; if (x > -80 && x < all) OLD.tower(g, x, base, w, near ? 52 + (i * 47) % 72 : 92 + (i * 61) % 96, near ? A.far : [A.sky[1], A.far[0]], i * (near ? 5 : 3) + (near ? 2 : 1)); }
    if (!near) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = grad(g, 0, 60, 0, 220, '#ffd8a000', '#ffd8a038'); g.fillRect(0, 0, all, 260); g.globalCompositeOperation = 'source-over'; }
  }
  // What the wheels run on, and what the wings go over. y 300 is the top of the wall.
  function roofs(g, A, loc) {
    if (sea(loc)) { // a long ship: more of the same deck
      g.fillStyle = grad(g, 0, 300, 0, 450, ...A.wall); g.fillRect(0, 300, FORE, 200); L(g, `M0 278 H${FORE} M0 287 H${FORE}`, INK, 3); L(g, `M0 278 H${FORE} M0 287 H${FORE}`, '#fffaf0', 1.4); for (let x = 20; x < FORE; x += 40) rod(g, `M${x} 278 V296`, '#fffaf0', 1.6); g.fillStyle = grad(g, 0, 296, 0, 316, '#fffaf0', '#a99f8c'); g.fillRect(0, 296, FORE, 17); g.fillStyle = INK; g.fillRect(0, 294, FORE, 2.4); g.fillRect(0, 313, FORE, 2.6);
      for (let x = 34; x < FORE; x += 66.67) { oval(g, x, 366, 21, 21, INK); oval(g, x, 366, 19, 19, '#d9a856'); oval(g, x, 366, 14, 14, '#f3b04c'); oval(g, x - 4, 361, 7, 7, '#ffe9a8'); } for (const x of [150, 440, 700]) { rod(g, `M${x - 40} 294 V262 q0 -6 8 -6 M${x + 40} 294 V262 q0 -6 -8 -6`, '#d9a856', 2.4); P(g, `M${x - 44} 262 H${x + 44} C${x + 38} 284 ${x + 24} 287 ${x} 287 C${x - 24} 287 ${x - 38} 284 ${x - 44} 262Z`, grad(g, 0, 262, 0, 287, '#fffaf0', '#b8ab95'), [[`M${x - 44} 266 H${x + 44}`, '#c22f47', 4]], 2.2); }
      for (const x of HOPS) { for (const [r, y] of [[13, 293], [10, 289], [7, 285.4]]) { oval(g, x, y, r + 1, 3.6, INK); oval(g, x, y, r, 2.6, '#d9b27a'); } } return; }
    ROOFS.forEach(([a, b], i) => {
      const w = b - a, wall = [[A.sky[1], A.far[1]], [A.wall[1], A.far[1]], [A.far[0], A.far[1]]][i]; g.save(); g.beginPath(); g.rect(a - 6, 0, w + 12, 500); g.clip(); g.fillStyle = grad(g, 0, 300, 0, 450, wall[0], wall[1]); g.fillRect(a, 300, w, 200);
      for (let k = 0; k < floor(w / 38); k++) for (const y of [338, 392]) { const x = a + 14 + k * 38, on = (k * 5 + i * 3 + (y > 350 ? 2 : 0)) % 4 < 2; box(g, x - 2, y - 2, 21, 34, 2, INK); box(g, x, y, 17, 30, 1, on ? '#f0b45c' : '#17303e'); if (on) box(g, x, y, 17, 9, 1, '#ffe0a0'); L(g, `M${x + 8.5} ${y} V${y + 30} M${x} ${y + 13} H${x + 17}`, INK, 1.6); }
      const lip = i === 1 ? ['#c9a878', '#6b4a34'] : ['#8fa8a8', '#33505a']; g.fillStyle = grad(g, 0, 296, 0, 314, ...lip); g.fillRect(a - 4, 296, w + 8, 15); g.fillStyle = INK; g.fillRect(a - 4, 294, w + 8, 2.4); g.fillRect(a - 4, 311, w + 8, 2.4); g.fillStyle = '#ffe9b888'; g.fillRect(a - 3, 296.6, w + 6, 1.2); g.fillStyle = INK; g.fillRect(a - 1, 312, 2, 200); g.fillRect(b - 1, 312, 2, 200);
      if (i === 1) fan(g, a + w / 2, 326, 9, '#d9a85688', 1.4, 5); g.restore();
    });
    const c = A.far[0], d = A.far[1], pot = (x, h) => { P(g, `M${x - 13} 295 V${295 - h} H${x + 13} V295Z`, grad(g, x - 13, 0, x + 13, 0, '#8d4a38', '#4a2028'), [[`M${x - 13} ${295 - h + 9} H${x + 13} M${x - 13} ${295 - h + 18} H${x + 13}`, '#2c1218', 1.1]], 2); P(g, `M${x - 16} ${295 - h} h32 v-6 h-32Z`, '#b98a5a', [], 1.8); for (const k of [-6, 6]) P(g, `M${x + k - 4} ${289 - h} l1 -11 h6 l1 11Z`, '#b5583c', [], 1.6); };
    pot(76, 26); pot(520, 32); // chimneys
    P(g, 'M168 295 L172 276 H222 L226 295Z', grad(g, 0, 276, 0, 295, '#fff0b8', '#e8a04c'), [['M189 276 L187 295 M205 276 L207 295 M170 285 H224', INK, 1.6]], 2); glow(g, 197, 276, 60, '255,206,130', 0.4); // a skylight with somebody up
    rod(g, 'M392 295 L396 262 M428 295 L424 262 M394 282 L427 276', '#6a4a34', 2.6); P(g, 'M386 264 V232 H434 V264Z', grad(g, 386, 0, 434, 0, '#a9703e', '#5a3420'), [['M386 240 H434 M386 256 H434', '#d9a856', 2], ['M398 232 V264 M410 232 V264 M422 232 V264', '#3a2014', 1]], 2); P(g, 'M382 233 L410 217 L438 233Z', c, [], 2); // the water tank
    L(g, 'M700 295 V246 M688 252 H712 M691 260 H709', INK, 3); L(g, 'M700 295 V246 M688 252 H712 M691 260 H709', '#8fa8a8', 1.2); // an aerial
    P(g, 'M646 295 C643 284 648 279 652 279 L653 273 L656 276 L660 276 L663 273 L663 280 C665 284 663 288 662 295Z', d, [], 1.4); L(g, 'M646 294 C636 293 637 284 632 285', INK, 3); for (const x of [656, 660]) oval(g, x, 280, 0.9, 1.2, '#ffd666'); // someone else who is up late
  }
  // The building just robbed, with the stairs' own little house on its roof and the door still open.
  function home(g, A, loc, z) {
    g.save(); g.translate(0, -150 * z); OLD.backdrop(g, 400 * z, 460 * z, loc, true); g.restore(); g.save(); g.scale(z, z); g.translate(0, -150); if (!sea(loc)) { g.fillStyle = INK; g.fillRect(398, 296, 2, 170); }
    glow(g, 62, 250, 105, '255,206,130', 0.5); P(g, 'M22 295 V218 L102 206 V295Z', grad(g, 22, 0, 102, 0, ...(sea(loc) ? ['#f6eedd', '#b0a58f'] : [A.wall[0], A.wall[1]])), [], 2.4); P(g, 'M15 220 L107 205 V197 L15 212Z', sea(loc) ? '#c22f47' : gold(g, 15, 197, 107, 220), [], 2.2);
    P(g, 'M40 295 V240 A22 22 0 0 1 84 240 V295Z', grad(g, 0, 218, 0, 295, '#fff6d0', '#ffd27a', '#e8964a'), [], 3); for (let i = 0; i < 4; i++) L(g, `M${44 + i * 5} ${291 - i * 9} H${80 - i * 2}`, '#b0642c66', 2); P(g, 'M40 295 V240 C38 236 34 233 28 232 L22 236 V292Z', grad(g, 22, 0, 40, 0, '#6b3a22', '#a8683c'), [['M26 244 L36 246 V262 L26 262Z M26 268 L36 268 V286 L26 285Z', '#4a2414', 1.4]], 2); oval(g, 25.6, 266, 1.7, 1.7, '#ffd666'); L(g, 'M36 295 V240 A26 26 0 0 1 88 240 V295', A.trim, 2.2);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = grad(g, 60, 0, 190, 0, 'rgba(255,206,130,.5)', 'rgba(255,206,130,0)'); g.beginPath(); g.moveTo(40, 296); g.lineTo(84, 296); g.lineTo(200, 311); g.lineTo(46, 311); g.fill(); g.restore();
  }

  // ---- how it goes. Everything below is worked out from t alone.
  const gone = t => { const u = clamp((t - 0.35) / 2.1), k = max(0, t - 0.35); return 92 * (k < 0.6 ? k * k / 1.2 : k - 0.3) + 190 * (u - sin(u * TAU) / TAU); }; // how far the city has moved
  const TALL = { magpie: 119, velvet: 94, dapper: 128, flourish: 98 }, AIR = id => id in TALL;
  // How much height above the roofs' edge each needs, and how far they reach behind them: the camera steps back until all of it is in the picture. This is the one place where anything is made to fit.
  const NEED = { magpie: 256, velvet: 230, dapper: 254, flourish: 236, bicycle: 232, bath: 250, train: 282, swan: 280, book: 240, camera: 254 }, BACK = { velvet: 80, flourish: 156, bicycle: 92, bath: 143, train: 117, swan: 160, sedan: 122, cake: 170, book: 100, camera: 84 };
  const across = (t, a) => a + (200 - a) * out((t - 0.05) / 1.35), SPAN = 62; // SPAN: half the length of a hop
  function hop(x) { let h = 0, d = 0; for (const p of HOPS) { const k = ((x - HOME - p) % FORE + FORE + FORE / 2) % FORE - FORE / 2; if (abs(k) < SPAN && x > HOME - 90) { h = cos(k / SPAN * PI / 2); d = -k / SPAN; } } return { h: h * 34, d }; }
  function place(id, t, top, a) { // where the feet are and how they lean
    const x = across(t, a) + (id === 'flourish' ? 13 : 0), u = soft((t - 0.12) / 1.5); if (!AIR(id)) { const j = hop(gone(t) + x); return { x, y: ROOF - 8 - j.h, lean: -0.2 * j.d * (j.h > 0 ? 1 : 0), shade: 1 - j.h / 60 }; }
    if (id === 'velvet') { const y = max(212, top + TALL[id] * 1.75 + 4) + sin(t * 1.3) * 4; return { x, y: y - (1 - out(t / 1.35)) * 42, lean: 0.1 + 0.26 * (1 - u) }; }
    const sink = id === 'magpie' ? sin(clamp(t / 0.7) * PI) * 20 : 0, calm = soft((t - 1.4) / 1.2), y = max(226, top + TALL[id] * 1.75 + 10); return { x: x + calm * sin(t * 0.55) * 13, y: ROOF - 6 - (ROOF - 6 - y) * u + sink * 0.5 + calm * sin(t * 1.1) * 9, lean: (id === 'magpie' ? 0.4 : 0.02) - 0.34 * sin(clamp((t - 0.3) / 1.3) * PI) + calm * cos(t * 1.1) * 0.09, beat: t < 1.9 };
  }
  // Money. Each piece is thrown at its own moment and falls behind.
  function coin(g, x, y, r, a) { const w = max(0.22, abs(cos(a))); oval(g, x, y, r * w + 1.2, r + 1.2, INK); oval(g, x, y, r * w, r, '#e8a92e'); if (w > 0.35) { oval(g, x, y, r * w * 0.72, r * 0.72, '#ffd95e'); oval(g, x - r * w * 0.25, y - r * 0.3, r * w * 0.22, r * 0.2, '#fffbe4'); } }
  function note(g, x, y, a, k) { at(g, x, y, a, () => { g.scale(1, max(0.25, abs(k))); box(g, -9.5, -5.7, 19, 11.4, 1.6, INK); box(g, -8.3, -4.5, 16.6, 9, 1, '#b9e0c0'); oval(g, 0, 0, 3, 3, '#4f9a78'); g.fillStyle = '#4f9a78'; g.fillRect(-7, -3.2, 2.4, 1.6); g.fillRect(4.6, 1.6, 2.4, 1.6); }); }
  function money(g, t, where, joy) {
    const fly = (n, born, life, x, y, vx, vy, paper) => { const a = t - born; if (a < 0 || a > life) return; const f = paper ? 90 : 330, fall = paper ? vy * a * exp(a) + f * a * a / 2 : vy * a + f * a * a / 2, sway = paper ? sin(a * 7 + n) * 9 : 0; g.globalAlpha = min(1, (life - a) * 5); if (paper) note(g, x + vx * a + sway, y + fall, sin(a * 5 + n) * 0.6, cos(a * 6 + n)); else coin(g, x + vx * a, y + fall, 4.4 + n % 3 * 0.7, a * 9 + n); g.globalAlpha = 1; }, exp = a => Math.exp(-a * 1.2);
    const from = b => { const q = where(b); return [q.x - 42, q.y - 74]; };
    for (let i = 0; i < 14; i++) { const b = 0.16 + i * 0.066, [x, y] = from(b); fly(i, b, 1.2, x, y, -70 - dice(i) * 70, -60 - dice(i + 40) * 90, i % 4 === 3); }
    if (joy) { const [x, y] = from(LAND); for (let i = 0; i < 18; i++) { const a = -PI / 2 + (i / 17 - 0.5) * 2.5, v = 190 + dice(i + 9) * 110; fly(i, LAND, 1.5, x + 40, y - 6, cos(a) * v, sin(a) * v, i % 3 === 1); } }
    const n = floor((t - 2.6) / 1.9); for (const k of [n - 1, n]) if (k >= 0) { const b = 2.6 + k * 1.9, [x, y] = from(b); fly(k, b, 1.9, x, y, -58 - dice(k) * 30, -50, k % 3 === 2); } // now and then one more
  }
  const LAND = 1; // the moment the count is done
  // A gold fan opens behind the thief when the sum is there.
  function cheer(g, x, y, t) { const u = (t - LAND) / 0.95; if (u < 0 || u > 1) return; const e = out(u * 1.25), a = 1 - soft((u - 0.35) / 0.65); g.save(); g.translate(x, y); g.globalAlpha = a * 0.85; for (let i = 0; i < 16; i++) { const k = i * TAU / 16 + 0.1, r0 = 66 + e * 40, r1 = r0 + (i % 2 ? 34 : 62) * sin(clamp(u * 1.1) * PI) + 2, c = cos(k), s = sin(k); g.lineCap = 'round'; for (const [q, lw] of [[INK, i % 2 ? 6 : 8.4], [i % 2 ? '#fff3cf' : '#ffc83d', i % 2 ? 3.4 : 5.8]]) { g.strokeStyle = q; g.lineWidth = lw; g.beginPath(); g.moveTo(c * r0, s * r0); g.lineTo(c * r1, s * r1); g.stroke(); } } g.restore(); }

  // A vehicle's own road, laid end to end: [where it starts, how long, how far it rises along that, the posts' feet, their colour].
  const ROAD = { bicycle: [-10, 420, 0, [], ''], bath: [-10, 420, 54.6, [36, 138, 250], '#8a5a34'], train: [80, 320, -32, [103, 121, 167, 185, 231, 249, 295, 313, 359, 377], '#8a5a34'], cake: [-10, 420, 0, [34, 134, 266, 366], '#8a5a34'] };
  function road(g, R, t, far, wide) { const drop = R.id === 'train' ? 12 : 0;
    const [a, len, rise, legs, c] = ROAD[R.id], slope = rise / len, n = floor((200 - wide / 2 + far - a) / len), low = R.id === 'bicycle' ? 296 : 330; let y = 0;
    for (let k = n; a + k * len - far < 200 + wide / 2; k++) { const dx = k * len - far, dy = dx * slope; g.save(); g.beginPath(); g.rect(a + dx - 0.4, -300, len + 0.8, 800); g.clip(); g.translate(dx, dy + drop); for (const x of legs) { L(g, `M${x} 290 V360`, INK, 5.4); L(g, `M${x} 290 V360`, c, 3.2); } R.route(g, 205 - dx, t); g.restore(); const own = 205 - dx; if (own >= a && own < a + len) y = R.way(own, t, 1) + dy + drop; }
    return y;
  }
  // The thief and what they leave on, inked as one. Their pose is drawn 30 times a second at most: the ink is the dearest part.
  let raw = null, done = null, posed = '', when = -9; function inked(g, draw, z, id, t) { if (posed === id && t >= when && t - when < 0.03 && done) return g.drawImage(done, -150, -190, 300, 242); posed = id; when = t; const w = ceil(300 * z), h = ceil(242 * z); if (!raw || raw.width !== w || raw.height !== h) { raw = document.createElement('canvas'); done = document.createElement('canvas'); raw.width = done.width = w; raw.height = done.height = h; } const k = raw.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, h); k.setTransform(z, 0, 0, z, 150 * z, 190 * z); draw(k); D.ink(done, raw, 1.05, '#ffe9b8', z); g.drawImage(done, -150, -190, 300, 242); }

  // How much of the picture is free above the words, in picture units. Asked twice a second at most; the sheet's shade begins where the words do.
  let seen = null, asked = -9, room0 = 0; function free(o, s, t, above) {
    const T = o && $('title'), box = o && $('sheet'); if (!T || !box || box.hidden) return above ? above / s : 380; if (seen === o && t - asked < 0.5 && t >= asked) return room0; seen = o; asked = t; const top = T.offsetTop, px = box.clientWidth ? min(520, box.clientWidth) / 400 : 1, v = round(clamp(top, 110, innerHeight)); if (box.style.getPropertyValue('--low') !== v + 'px') { box.style.setProperty('--low', v + 'px'); box.style.setProperty('--dim', round(v - clamp(v * 0.3, 30, 64)) + 'px'); } return room0 = top / px;
  }
  function getaway(g, w, h, loc, who, t, load, above, o) {
    if (!W.skies[loc]) loc = 'hotel'; const s = w / 400, A = W.skies[loc], rich = spare(), calm = still.matches, joy = (!o || o.sum !== 0) && !calm, R = root.Rides && root.Rides.taken(who), space = free(o, s, t, above); if (calm) t = 1.72;
    const room = space < 80 ? 300 : space, G = clamp(room - clamp(26 + (room - 150) * 0.4, 26, 58), 54, 420), id = R ? R.id : who, q = clamp((G - 4) / (NEED[id] || 226), 0.17, 1.16), top = ROOF - G / q, wide = 400 / q, z = min(2.2, s * q), key = [loc, id, round(w), round(h), round(G), root.Outfits ? 1 : 0].join(), far = calm ? 26 : gone(t);
    g.drawImage(kept(key, 'sky', w, min(h, (G + 180) * s), k => { k.scale(s, s); sky(k, 400, G + 180, A, G + 30); }), 0, 0); if ((G + 180) * s < h) { g.fillStyle = '#0a1c24'; g.fillRect(0, floor((G + 180) * s), w, h); }
    g.save(); g.scale(s, s); if (space >= 80) { g.beginPath(); g.rect(0, 0, 400, room + 14); g.clip(); } if (rich) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, a, c] of [[70, -0.2 + sin(t * 0.5) * 0.3, '255,240,200'], [330, 0.2 - sin(t * 0.4 + 1) * 0.35, '180,230,230']]) { g.save(); g.translate(x, G + 20); g.rotate(a); const l = g.createLinearGradient(0, 0, 0, -330); l.addColorStop(0, `rgba(${c},.24)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-34, -340); g.lineTo(34, -340); g.lineTo(4, 0); g.fill(); g.restore(); } g.restore(); }
    for (let i = 0; i < 4; i++) { const k = [1, 0.7, 1.1, 0.8][i], x = ((i * 137 + 60 - t * (3 + i)) % 520 + 520) % 520 - 60, y = [0.22, 0.42, 0.52, 0.12][i] * G; g.globalAlpha = 0.17; for (const [a, b, r] of [[-22, 3, 15], [0, -3, 20], [22, 4, 14]]) oval(g, x + a * k, y + b * k, r * 1.5 * k, r * 0.42 * k, '#ffe9c8'); } g.globalAlpha = 1;
    // the stage: everything from here in units where the roofs' edge is at 300
    g.translate(200, G); g.scale(q, q); g.translate(-200, -ROOF); const x0 = 200 - wide / 2, px = s * q, strip = (c, len, y, high, x) => { const X = round((x - x0) * px) / px + x0, W0 = len + 1 / px; g.drawImage(c, X, y, W0, high); }, line = (c, len, y, high, off) => { for (let x = floor((x0 + off) / len) * len - off; x < x0 + wide; x += len) strip(c, len, y, high, x); };
    line(kept(key, 'far', FAR * z, 260 * z, k => { k.scale(z, z); row(k, A, false, loc); }), FAR, 104, 260, far * 0.07 + t * 2); line(kept(key, 'mid', MID * z, 260 * z, k => { k.scale(z, z); row(k, A, true, loc); }), MID, 126, 260, far * 0.24 + t * 4);
    const road0 = R && ROAD[R.id]; let way = 0; const wash = road0 && R.id === 'bicycle'; if (road0 && !wash) way = road(g, R, t, far, wide);
    line(kept(key, 'fore', FORE * z, 260 * z, k => { k.scale(z, z); k.translate(0, -200); roofs(k, A, loc); }), FORE, 200, 260, far - HOME); if (far < 400 - x0) strip(kept(key, 'home', 400 * z, 310 * z, k => home(k, A, loc, z)), 400, 150, 310, -far);
    if (wash) way = road(g, R, t, far, wide); // the washing hangs in front of the wall
    if ((loc === 'factory' || loc === 'ship') && far < 480) for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; g.globalAlpha = 0.34 * (1 - u); oval(g, (loc === 'ship' ? 354 : 343) - far + u * 40, ROOF - 104 - u * 90, 9 + u * 20, 8 + u * 16, '#f1e4d8'); } g.globalAlpha = 1;
    const from = max(62, x0 + (BACK[id] || 74)), spot = v => { if (calm) v = 9; if (!R) return place(who, v, top, from); const e = out((v - 0.05) / 1.6); return { x: from + e * (205 - from), y: road0 ? way : R.way(from + e * (205 - from), v, e), lean: 0 }; }, me = spot(t);
    if (R && !road0) R.route(g, me.x, t); else if (!R && !AIR(who)) { g.globalAlpha = 0.35 * me.shade; oval(g, me.x, ROOF - 2, 44 * me.shade, 4, INK); g.globalAlpha = 1; }
    if (who === 'velvet' && !R) { const Y = me.y - 78 * 1.75, a = Y + (x0 - me.x) * 0.2, b = Y + (x0 + wide - me.x) * 0.2; L(g, `M${x0} ${a} L${x0 + wide} ${b}`, INK, 3.4); L(g, `M${x0} ${a} L${x0 + wide} ${b}`, '#e9e4f4', 1.6); for (let x = -((far * 1.5) % 110); x < x0 + wide; x += 110) if (x > x0) at(g, x, Y + (x - me.x) * 0.2, 0.2, () => { box(g, -4, -4, 8, 8, 2, INK); box(g, -2.6, -2.6, 5.2, 5.2, 1, '#e3b768'); }); }
    if (joy && rich) cheer(g, me.x, me.y - 78, t); const pop = joy ? 1 + 0.09 * sin(clamp((t - LAND) / 0.4) * PI) : 1, small = R ? 1 : 0.7 + 0.3 * out(t / 0.5);
    if (!o || o.sum !== 0) if (calm) { for (const [x, y, a, p] of [[128, 168, 0.3, 0], [104, 196, 1, 0], [86, 176, 0.4, 1], [72, 216, 0.2, 0]]) p ? note(g, x, y, -0.3, 1) : coin(g, x, y, 5, a); } else money(g, t, spot, joy && rich);
    if (who === 'velvet' && !R && rich && !calm) at(g, me.x, me.y - 78 * 1.75, 0.2, () => { for (let i = 0; i < 6; i++) { const u = (t * 2.7 + i / 6) % 1; g.globalAlpha = 1 - u; L(g, `M${-8 - u * 44} ${1 + u * (i * 7 - 6)} l-${9 - u * 5} ${i - 1}`, i % 2 ? '#fff3c4' : '#ffb648', 2.4); } g.globalAlpha = 1; });
    g.save(); g.translate(me.x, me.y); g.scale(1.75 * pop * small, 1.75 * pop * small); if (!R && !AIR(who) && me.lean) g.rotate(me.lean);
    if (who === 'nan' && !R && rich) for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - u); oval(g, -24 - u * 30, -6 - u * 10, 2.5 + u * 5, 2 + u * 4, '#f1e4d8'); g.globalAlpha = 1; }
    inked(g, k => { if (R) R.draw(k, who, t, load); else if (WAYS[who]) WAYS[who](k, t, load, me); else { if (who === 'flourish') k.rotate(me.lean); USUAL[who](k, t, load); } }, min(2.5, 1.75 * px), key + who + load + (R ? R.id : ''), t); g.restore();
    g.restore(); if (space < 80) { g.fillStyle = '#0a1c2499'; g.fillRect(0, 0, w, h); } // the words are over the picture: it steps back
  }
  W.getaway = getaway;
  // ---- the hideout's cabinet. A few things stand large in the lamplight; more of them, and the shelves are divided finer, until it is the full cabinet of scenes.js.
  // upto: how many kinds of loot; z: how large they stand; from: the first column of the lower shelves, where the thief stands in front; at, size: the thief.
  const SHELF = [{ upto: 7, cols: 4, rows: 3, z: 1.42, from: 1, at: 136, size: 1.9 }, { upto: 18, cols: 6, rows: 4, z: 0.92, from: 0, at: 62, size: 1.74 }, { upto: 32, cols: 8, rows: 5, z: 0.6, from: 0, at: 60, size: 1.68 }], LIFT = 9, X0 = 120, X1 = 386, Y0 = 21, WARM = '255,206,130';
  const slots = p => { const l = []; for (let r = 0; r < p.rows; r++) for (let c = r ? p.from : 0; c < p.cols; c++) l.push([r, c]); return l; }, shut = keeper(), dim = {};
  // The shape of something still to come: only its outline, filled with a little of the wall.
  function shape(kind, z) { const id = kind + z; if (dim[id]) return dim[id]; const c = document.createElement('canvas'), k = c.getContext('2d'), a = document.createElement('canvas'), q = a.getContext('2d'); c.width = a.width = ceil(76 * z); c.height = a.height = ceil(92 * z); q.scale(z, z); q.translate(38, 68); try { W.raw(q, { x: 0, y: 0, kind, bag: { cpu: true, chain: [1, 2, 3] } }, 0); } catch { return null; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#5f9492'; q.fillRect(0, 0, a.width, a.height); for (let i = 0; i < 12; i++) k.drawImage(a, cos(i / 12 * TAU) * z * 1.1, sin(i / 12 * TAU) * z * 1.1); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#0f2f38'; q.fillRect(0, 0, a.width, a.height); k.drawImage(a, 0, 0); return dim[id] = c; }
  function cabinet(g, H, p, all, have) {
    const fl = H - 58, high = fl - 42, rh = high / p.rows, cw = (X1 - X0) / p.cols, list = slots(p); g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, high); g.clip(); g.fillStyle = grad(g, 0, Y0, 0, Y0 + high, '#1c3f45', '#143239', '#102a33'); g.fillRect(X0, Y0, X1 - X0, high); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) fan(g, X0 + 8 + x * 34 + y % 2 * 17, Y0 + 24 + y * 27, 13, '#d9a8561f', 1, 5);
    const cone = g.createLinearGradient(0, Y0, 0, Y0 + high); cone.addColorStop(0, `rgba(${WARM},.42)`); cone.addColorStop(1, `rgba(${WARM},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = cone; g.beginPath(); g.moveTo(222, Y0); g.lineTo(284, Y0); g.lineTo(390, Y0 + high); g.lineTo(116, Y0 + high); g.fill(); g.globalCompositeOperation = 'source-over'; g.restore();
    for (let r = 0; r < p.rows; r++) { const y = Y0 + (r + 1) * rh - 9; g.fillStyle = grad(g, 0, y, 0, y + 9, '#d99a55', '#7a4526'); g.fillRect(X0, y, X1 - X0, 9); g.fillStyle = '#0006'; g.fillRect(X0, y + 9, X1 - X0, 3); g.fillStyle = '#ffe0a0'; g.fillRect(X0, y, X1 - X0, 1.2); }
    list.forEach(([r, c], i) => { const k = all[i]; if (!k) return; const x = X0 + (c + 0.5) * cw, y = Y0 + (r + 1) * rh - 9; if (have[k]) { glow(g, x, y - 20 * p.z, 46 * p.z + 8, WARM, 0.5); oval(g, x, y + 1.6, 17 * p.z, 2.4, '#3a1c1066'); } else { const q = shape(k, 3); if (q) { const z = p.z * 0.9 * (k === 'balloons' ? 0.74 : 1); g.globalAlpha = 0.5; g.drawImage(q, x - 38 * z, y - (LIFT + 68) * z, 76 * z, 92 * z); g.globalAlpha = 1; } } });
    g.strokeStyle = '#d9a856'; g.lineWidth = 1.6; g.strokeRect(X0, Y0, X1 - X0, high);
    P(g, 'M250 10 H256 V20 H250Z', '#8d5f2a', [], 1.4); P(g, 'M224 27 C226 17 240 15 253 15 C266 15 280 17 282 27Z', gold(g, 224, 14, 282, 28), [['M229 24 C234 19 242 18 250 18', '#fff6d8', 1.4]], 1.8); box(g, 229, 27, 48, 3, 1.5, '#fff6d0'); // the picture lamp
  }
  function plaque(g, x, y, text, z) { g.font = `900 ${round(9.5 + z * 3.4)}px Alegreya,Georgia,serif`; const w = max(17, g.measureText(text).width + 9); box(g, x - w / 2 - 1.2, y - 1.2, w + 2.4, 12.6 + z * 2, 3, INK); box(g, x - w / 2, y, w, 10.2 + z * 2, 2.2, '#ecca86'); g.fillStyle = '#2a1408'; g.fillText(text, x, y + 9 + z * 1.4); }
  const idle = { seed: 5, moving: 0, load: [], floor: { guards: [], mob: [], corgis: [], cams: [], f: 1 } };
  function person(g, who, t, x, y, size) {
    const still0 = () => D.stand(g, room, { face: 'down', m: 0, t: still.matches ? 0 : t, w: 0, who, big: 1.25 }); g.save(); g.translate(x, y); oval(g, 0, 1, 20 * size, 4.4 * size, '#00000055'); g.scale(size, size); const H = root.Habits, was = root.Peep;
    if (!H || !H.stateOf || !was || still.matches || !spare()) still0(); else { root.Peep = { ...was, thief: still0, mood: null }; try { H.thief(g, who, idle, t, { still: false }, { dir: PI / 2, m: 0, t }); } finally { root.Peep = was; } } g.restore();
  }
  function dust(g, t, x, y, wide, high, n) { if (still.matches || !spare()) return; for (let i = 0; i < n; i++) { const u = (t * (0.018 + dice(i) * 0.02) + dice(i + 7)) % 1, k = x + (dice(i + 3) - 0.5) * wide * (0.35 + u * 0.65) + sin(t * 0.5 + i * 2) * 7; g.globalAlpha = 0.55 * sin(u * PI) * (0.6 + 0.4 * sin(t * 0.9 + i)); oval(g, k, y + u * high, 0.9 + dice(i + 5) * 0.8, 0.9 + dice(i + 5) * 0.8, '#ffe9b8'); } g.globalAlpha = 1; }
  // Warm light over the finished picture: painted once, a breath stronger and weaker.
  function lamp(g, w, h, t, a) { const c = shut2(w + 'x' + h, 'light', w / 4, h / 4, k => { k.scale(w / 1600, w / 1600); glow(k, 253, 34, 215, '255,190,104', 0.34); glow(k, 100, 215, 170, '255,176,90', 0.3); }); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (still.matches ? 1 : 0.94 + 0.06 * sin(t * 1.7) * sin(t * 0.63)); g.drawImage(c, 0, 0, w, h); g.restore(); }
  const shut2 = keeper(); let painted = 0, last = '';
  function room(g, w, h, who, trophies, t, medals = {}) {
    const list = W.TROPHIES, own = list.filter(k => trophies[k]), s = w / 400, H = h / s, p = SHELF.find(p => own.length <= p.upto); if (!p) { OLD.room(g, w, h, who, trophies, t, medals); lamp(g, w, h, t, 0.55); g.save(); g.scale(s, s); dust(g, t, 200, 30, 240, H - 90, 9); g.restore(); return; }
    const all = [...own, ...list.filter(k => !trophies[k])], key = [w, h, own.join(), Object.values(medals).join()].join('/'), fl = H - 58, high = fl - 42, rh = high / p.rows, cw = (X1 - X0) / p.cols, begun = performance.now(); if (key !== last) { last = key; painted = 0; }
    g.drawImage(shut(key, 'den', w, h, k => { OLD.den(k, w, h); k.setTransform(s, 0, 0, s, 0, 0); cabinet(k, H, p, all, trophies); awards(k, medals); if (p.at > 90) { k.save(); k.translate(400, 0); k.scale(-1, 1); k.drawImage(k.canvas, 264 * s, (fl + 11) * s, 130 * s, 40 * s, 264, fl + 11, 130, 40); k.restore(); k.save(); k.translate(p.at, H - 25); /* the rug comes along */ k.scale(1, 0.3); for (const [r, c] of [[62, INK], [60, '#d9a856'], [56, '#8d1c33'], [42, '#d9a856'], [40, '#134650']]) oval(k, 0, 0, r, r, c); k.restore(); } }), 0, 0);
    g.save(); g.scale(s, s); g.textAlign = 'center'; slots(p).forEach(([r, c], i) => { const k = own[i]; if (!k) return; if (i >= painted) { if (performance.now() - begun > 12) return; painted = i + 1; } const z = p.z * (k === 'balloons' ? 0.74 : 1); g.save(); g.translate(X0 + (c + 0.5) * cw, Y0 + (r + 1) * rh - 9 - LIFT * z); g.scale(z, z); D.loot2(g, { x: 0, y: 0, kind: k, bag: { cpu: true, chain: [1, 2, 3] } }, still.matches ? 0 : t * 0.6 + i, W.raw); g.restore(); });
    slots(p).forEach(([r, c], i) => { const k = own[i]; if (k) plaque(g, X0 + (c + 0.5) * cw, Y0 + (r + 1) * rh - 7.6, trophies[k] > 99 ? String(trophies[k]) : '×' + trophies[k], p.z); }); g.restore();
    lamp(g, w, h, t, 1); g.save(); g.scale(s, s); dust(g, t, 253, 34, 220, high - 10, 16); person(g, who, t, p.at, H - 25, p.size); g.restore();
  }
  // The awards, one for each building, in the places scenes.js gives them.
  function awards(g, medals) {
    const halls = Object.keys(W.PLACES), few = halls.length < 6; g.textAlign = 'center'; halls.forEach((loc, i) => { const m = medals[loc] || 0, x = few ? 19 + i * 19.5 : 0, y = few ? 108 : 0, c = m >= 6 ? ['#8d5f2a', '#ffd666'] : m >= 3 ? ['#6a7688', '#e6edf5'] : m ? ['#6b3a22', '#c98a5a'] : ['#0a2028', '#1b4a50']; g.save(); if (!few) { g.translate(17 + i % 5 * 20, 101 + floor(i / 5) * 21); g.scale(0.78, 0.78); } for (const k of [-1, 1]) part(g, `M${x + k} ${y + 5} L${x + k * 8} ${y + 20} L${x + k * 4.4} ${y + 18} L${x + k * 2} ${y + 21}Z`, m ? '#a3233a' : '#123840', [], 0.8, INK); oval(g, x, y, 9.6, 9.6, INK); oval(g, x, y, 8.6, 8.6, c[0]); oval(g, x, y, 7, 7, c[1]); g.fillStyle = m ? INK : '#cfe6e0'; g.font = '900 11.5px Alegreya,Georgia,serif'; g.fillText(String(m), x, y + 3.8); g.restore(); });
  }
  W.room = room;

  // ---- the street. The next gadget fills its picture to the edges, inked like the rest; true if it was drawn. The button gives it whatever room the words leave.
  function gadget(c, id, den) {
    const z = 4, a = document.createElement('canvas'), b = document.createElement('canvas'), k = a.getContext('2d', { willReadFrequently: true }), n = 80 * z; a.width = a.height = b.width = b.height = n; k.scale(z, z); k.translate(40, 40); den ? root.Den.icon(k, id) : S.tool(k, id);
    const d = k.getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = -1, y1 = -1; for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (d[(y * n + x) * 4 + 3] > 40) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } if (x1 < 0) return false;
    D.ink(b, a, 1.15, null, z); x0 = max(0, x0 - 8); y0 = max(0, y0 - 8); c.width = min(n, x1 + 10) - x0; c.height = min(n, y1 + 10) - y0; c.getContext('2d').drawImage(b, -x0, -y0); return true;
  }
  // The thief on the hideout's button, close enough to know them.
  const EYES = { magpie: 53, velvet: 58, pocket: 38, dapper: 56, biscuit: 42, nan: 48, flourish: 55 };
  function face(c, who, t) { const g = c.getContext('2d'), s = c.height / 56; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, c.width / 2 + (who === 'velvet' ? -2 : 0), c.height * 0.54 + (EYES[who] || 50) * s); D.stand(g, c, { face: 'down', m: 0, t: still.matches ? 0 : t, w: 0, who, big: 1.4 }); }
  root.Away = { WAYS, SHELF, gadget, face };
})(globalThis);
