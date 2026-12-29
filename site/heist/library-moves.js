// How the Grand Library's people move between their poses: the Head Librarian, everybody she has shushed, the cat, the Bookworm and the pop-up book. Reads a run, never changes it.
// Kept pictures (Deco.put and the Sprites) are leaned, stretched and cut about the feet, with a few small things drawn live over them. Where the rules give a clock, that clock is used, so nothing ends late.
// With reduced motion none of this runs and library-room.js and library-folk.js draw their one good picture of each state.
((root) => {
  const D = root.Deco || {}, { oval, box, put, look } = D, INK = '#1c1019', CREAM = '#fff6e6', TAU = Math.PI * 2, { sin, cos, abs, min, max, PI, floor, hypot, exp } = Math;
  const num = (v, or = 0) => Number.isFinite(v) ? v : or, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), soft = x => { x = clamp(num(x)); return x * x * (3 - 2 * x); }, frac = x => x - floor(x), dice = n => frac(sin(n * 127.1 + 3.3) * 43758.5453), hump = x => x > 0 && x < 1 ? sin(x * PI) : 0;
  // A line through [when, how much, when, how much...], eased at both ends of every stretch.
  const key = (K, a) => { if (!(a > K[0])) return K[1]; for (let i = 2; i < K.length; i += 2) if (a < K[i]) { const u = (a - K[i - 2]) / (K[i] - K[i - 2]); return K[i - 1] + (K[i + 1] - K[i - 1]) * u * u * (3 - 2 * u); } return K[K.length - 1]; };
  const spring = (x, w = 17, d = 6) => x <= 0 ? 0 : 1 - exp(-d * x) * cos(w * x); // from 0 past 1 and back to it
  const kit = root.Books && root.Books.kit || {}, rich = still => !still && D.on !== false, extras = () => !(root.Feel && root.Feel.spare === false);
  // Live strokes and shapes: no path strings, because those are kept for ever.
  const ln = (g, c, w, x, y, ...q) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y); q.length === 2 ? g.lineTo(q[0], q[1]) : g.quadraticCurveTo(...q); g.stroke(); };
  const about = (g, x, y, r, sx, sy, f) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); g.translate(-x, -y); f(); g.restore(); };
  const dot = (g, x, y, r, c, a = 1) => { if (a <= 0.01 || r <= 0) return; const was = g.globalAlpha; g.globalAlpha = was * min(1, a); oval(g, x, y, r + 0.9, r * 0.85 + 0.9, '#1c101988'); oval(g, x, y, r, r * 0.85, c); g.globalAlpha = was; };
  // One picture in pieces. parts: [x, y, w, h, tilt, about x, about y, wider, taller, across, down]; what is left stays where it was.
  function pieces(g, draw, parts) {
    g.save(); g.beginPath(); if (parts[0][2] === 120) { const y = parts[0][1] + parts[0][3] - 0.5; g.rect(-60, y, 120, 40 - y); g.clip(); } else { g.rect(-90, -140, 180, 180); for (const [x, y, w, h] of parts) g.rect(x + 0.5, y + 0.5, w - 1, h - 1); g.clip('evenodd'); } draw(g); g.restore();
    for (const [x, y, w, h, r, px, py, sx = 1, sy = 1, dx = 0, dy = 0] of parts) { g.save(); g.translate(px + dx, py + dy); g.rotate(r); g.scale(sx, sy); g.translate(-px, -py); g.beginPath(); g.rect(x - 0.3, y - 0.3, w + 0.6, h + 0.6); g.clip(); draw(g); g.restore(); }
  }

  // ---- what is kept about anybody: how long they have been doing this, what came before, how fast they are going
  const all = new WeakMap();
  function tick(o, t, mode) {
    let s = all.get(o); const x = num(o.x), y = num(o.y); if (!s) all.set(o, s = { t: num(t), dt: 0, mode, was: null, at: 0, before: 0, clock: 0, x, y, vx: 0, vy: 0, wa: 0, wv: 0 });
    const dt = s.dt = max(0, min(0.05, num(t) - s.t)); s.t = num(t); s.clock += dt; if (s.mode !== mode) { s.was = s.mode; s.before = s.at; s.mode = mode; s.at = 0; } else s.at += dt;
    if (dt > 0) { const k = min(1, dt * 14), X = (x - s.x) / dt, Y = (y - s.y) / dt; if (hypot(X, Y) < 900) { s.vx += (X - s.vx) * k; s.vy += (Y - s.vy) * k; } else s.vx = s.vy = 0; } s.x = x; s.y = y; return s;
  }

  // ---- the Head Librarian. Her books are always drawn live, so they can jump, slide to her hip and come back.
  const TOMES = [['#1f6b4e', 16, 0], ['#d9a856', 14, 0.9], ['#2f6699', 15, -1]], tome = (g, i, x, y, r) => about(g, x, y, r, 1, 1, () => put(g, 'library-tome' + i, x, y, -12, -5, 24, 11, k => { const w = TOMES[i][1]; box(k, -w / 2, -2.2, w, 4.2, 1, TOMES[i][0]); box(k, w / 2 - 3.2, -1.4, 3.4, 2.6, 0.4, '#fff3d6'); }, 1));
  function books(g, side, hip, hop, ph, m, jolt) { // hip: 0 against the chest, 1 under the arm
    const X = side ? 12 : 0, bow = sin(hip * PI) * 4; g.save(); if (hip > 0) { g.translate((side ? -1.6 : -16.4) * hip, (side ? 2 : -1.4) * hip + bow); g.translate(X, -44); g.rotate((side ? -0.14 : -1.42) * hip); g.translate(-X, 44); }
    TOMES.forEach(([, , off], i) => tome(g, i, X + off + m * sin(ph - 0.7 - i * 0.6) * (0.3 + i * 0.55) - jolt * i * 1.2, -42.3 - i * 4.2 - hump(hop * 1.25 - i * 0.1) * (2.4 + i * 3), m * sin(ph - 0.9 - i * 0.6) * 0.035 * i + hump(hop * 1.25 - i * 0.1) * (i - 1) * 0.16 - jolt * 0.05 * i)); g.restore();
  }
  const LEAN = [0, -0.12, 0.05, 0.2, 0.13, 0.09, 0.24, 0.135, 0.46, 0.02, 0.6, 0], TALL = [0, 1.075, 0.05, 0.9, 0.14, 1.045, 0.24, 0.985, 0.4, 1], WIDE = [0, 1.03, 0.05, 1.09, 0.14, 0.97, 0.28, 1], NOSE = [0, 1, 0.05, 1.13, 0.15, 1.03, 0.28, 1.05, 0.5, 1];
  function librarian(g, run, o, t, still, draw) {
    const mode = o.mode || 'walk', walk = mode === 'walk', u = clamp(num(o.u)); if (!rich(still)) return draw(g, { u: round(u) }); const s = tick(o, t, mode), f = look(num(o.dir, PI / 2)), side = f.face === 'side', w = f.flip ? -1 : 1, up = walk && f.face === 'up', ph = num(t) * 8, more = extras(), after = walk && s.was === 'shh' ? s.at : 9;
    // The little silver watch on her belt swings on its chain and gets there last.
    if (s.mode !== s.kick) { s.kick = s.mode; s.wv += mode === 'shh' ? 9 : mode === 'breath' ? -5 : 2; } s.wv += ((walk ? cos(ph) * 20 : 0) - s.wa * 62 - s.wv * 3.4) * s.dt; s.wa = clamp(s.wa + s.wv * s.dt, -1.2, 1.2);
    const face = up ? 'u' : side ? 's' + w : 'd'; if (s.face !== face) { s.turn = s.face ? 0 : 1; s.face = face; } s.turn = min(1, num(s.turn, 1) + s.dt / 0.12);
    let lean = 0, tall = 1, wide = 1 - 0.26 * (1 - soft(s.turn)), back = 0, nod = 0, nose = 1, lift = 0, hop = 0, hip = 0, jolt = 0; const A = u * 0.8, a = u * 0.6, tight = soft((u - 0.1) / 0.75);
    if (mode === 'breath') { hop = A / 0.24; hip = soft((u - 0.16) / 0.26); tall = 1 + 0.05 * hump(A / 0.13) - 0.035 * hump((A - 0.1) / 0.14) + 0.075 * tight; wide *= 1 + 0.03 * tight; const shake = u > 0.75 ? sin(num(t) * 17) * 0.009 : 0; lean = (side ? -0.12 * tight : 0) + shake; nod = side ? -0.17 * tight : shake * 2; lift = -1.6 * hump(A / 0.16) - tight; }
    else if (mode === 'shh') { hip = 1 - soft((a - 0.44) / 0.15); lean = side ? key(LEAN, a) : 0; tall = key(TALL, a); wide *= key(WIDE, a); nose = 1 + (key(NOSE, a) - 1) * (side ? 0.5 : 1); back = -2.6 * key([0.03, 0, 0.1, 1, 0.36, 0], a); jolt = hump(a / 0.22) - 0.5 * hump((a - 0.2) / 0.2); lift = side ? 0 : key([0, -1, 0.05, 1.6, 0.16, 0], a); }
    else { lean = side ? 0 : sin(ph) * 0.024; nod = -sin(ph - 0.9) * 0.032 * hump(after); hop = after / 0.22; if (after < 0.95) { const q = soft(after / 0.15) * soft((0.95 - after) / 0.25); nod -= side ? 0.1 * q : 0; lift = -0.8 * q; } }
    const smug = after < 0.85 ? 1 : undefined, pose = { u: round(u), bare: 1, smug }, neck = -57.4 - (mode === 'breath' ? 0.25 + round(u) * 0.75 : mode === 'shh' ? max(0, 0.6 - round(u)) : 0) * 5;
    g.translate(back * (side ? w : 0), 0); if (lean) g.rotate(lean * w); g.scale(wide, tall);
    // Pleased with that: a pat for the hair behind her, while the other arm has the books.
    const pat = smug && !up ? soft(after / 0.16) * soft((0.85 - after) / 0.2) : 0, tap = hump(frac(after * 2.9)) * 2; if (pat) { const [x, y, X, Y] = side ? [-4, -54, -9, -86] : [8, -54, 8, -84]; g.save(); g.scale(w, 1); const hx = x + (X - x) * pat, hy = y + (Y - tap - y) * pat; for (const [c, z] of [[INK, 7.2], ['#97331f', 5]]) ln(g, c, z, x, y, x + (side ? -13 : 8) * pat, (y + hy) / 2 + 6, hx, hy); oval(g, hx, hy, 3.6, 3.6, INK); oval(g, hx, hy, 2.6, 2.6, '#f3c8a8'); g.restore(); }
    if (walk && after > 1) draw(g, pose); else pieces(g, k => draw(k, pose), [[-60, -140, 120, 140 + neck, nod * w, 0, neck + 1, nose, nose, 0, lift]]); // on an ordinary round she is one picture, which is quicker
    g.save(); g.scale(w, 1); if (!up) books(g, side, hip, hop, ph, walk ? 1 : 0, jolt);
    { const x = side ? 5.6 : 8.4, y = -35, r = s.wa + (side ? 0.1 : 0), X = x + sin(r) * 9, Y = y + cos(r) * 9; if (!up) { ln(g, INK, 2.4, x, y, X, Y); ln(g, '#c9d2da', 1.1, x, y, X, Y); oval(g, X, Y + 2, 3.5, 3.5, INK); oval(g, X, Y + 2, 2.6, 2.6, '#dfe6ec'); ln(g, INK, 0.8, X, Y + 2, X, Y + 0.4); } }
    const c = side ? 3.4 : 0;
    if (mode === 'breath' && more) for (const k of side ? [1] : [-1, 1]) for (let i = 0; i < 3; i++) { const v = frac(A * 2.1 + i / 3 + 0.2), r = 27 - 15 * v * v, q = i - 1, y = neck - 3; g.globalAlpha = 0.85 * hump(v * 0.9 + 0.08) * clamp((1.04 - u) * 12); ln(g, CREAM, 1.8, c + k * (r + 9), y + q * 14, c + k * (r + 5), y + q * 6, c + k * r, y + q * 3.6); g.globalAlpha = 1; }
    if (mode === 'shh') for (const k of side ? [1] : [-1, 1]) for (let i = -1; i < 2; i++) { const v = more ? clamp(a / 0.4) : 0.3, e = 1 - (1 - v) ** 3, r = 13 + 15 * e, l = 9 * (1 - v * 0.6), n = hypot(1, i * 0.5); g.globalAlpha = more ? clamp((0.46 - a) * 9) : 1; ln(g, CREAM, 2.4 - v, c + k * r, -59 + i * (5 + 5 * e), c + k * (r + l / n), -59 + i * (5 + 5 * e + l * 0.5)); g.globalAlpha = 1; }
    g.restore();
  }
  const round = u => Math.round(u * 6) / 6;

  // ---- shushed: a jump, a finger to the lips, sideways looks, and out of it again just before the rules let them go
  const SHUSH = 2.4, GLANCE = [1, 2, 1, 3, 1];
  const finger = d => { const s = all.get(d), left = num(d.dizzy), e = max(0, (s && s.long || SHUSH) - left); return e < 0.17 ? 0 : left < 0.2 ? 5 : left < 0.42 ? 0 : GLANCE[floor(e / 0.42 + dice(num(d.see) + num(d.leg) + (s ? s.id : 0))) % 5]; };
  function hushed(g, run, d, t, draw) {
    const s = tick(d, t, 'hush'), left = num(d.dizzy); if (!(s.last > 0) || left > s.last + 0.02) { s.long = max(SHUSH, left); s.id = run.floor && run.floor.guards ? max(0, run.floor.guards.indexOf(d)) * 0.37 : 0; } s.last = left; const e = s.long - left, on = soft((e - 0.2) / 0.2) * soft(left / 0.36), T = e + s.id * 2;
    const tall = 1 + 0.085 * hump(e / 0.17) - 0.07 * hump((e - 0.13) / 0.2) - 0.04 * on + 0.045 * hump((0.42 - left) / 0.36), toe = on * max(0, sin(T * 3.1)) * 0.028, r = on * sin(T * 1.55) * 0.028;
    g.save(); g.rotate(r); g.scale(1 + 0.05 * hump((e - 0.13) / 0.2) - 0.03 * hump(e / 0.17), tall + toe); draw(g); g.restore(); if (!extras()) return; const y = d.dog ? -36 : -52, x = d.dog ? 0 : 13;
    if (left < 0.34) { const v = 1 - left / 0.34, w = cos(num(d.dir)) < -0.3 ? -1 : 1; dot(g, w * (10 + (d.dog ? 26 : 0) + v * 9), (d.dog ? -22 : -38) - v * 4, 1.4 + v * 2.6, '#fff6e6', 0.8 * hump(v * 0.9 + 0.1)); } // and breathe out
    const v = frac(T / 1.15) * 1.7; if (on > 0.5 && v < 1) { g.save(); g.globalAlpha *= hump(v * 0.94 + 0.03); g.translate(x + v * 2, y + v * v * 13); for (const [c, q] of [[INK, 1], ['#9fdcf5', 0.68]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -5 * q); g.bezierCurveTo(4.4 * q, 0, 3 * q, 3.6 * q, 0, 3.6 * q); g.bezierCurveTo(-3 * q, 3.6 * q, -4.4 * q, 0, 0, -5 * q); g.fill(); } g.restore(); }
  }

  // ---- the library cat. own(act, more) puts down its kept picture for one of the acts in library-folk.js; go() the one the game asked for.
  const DOWN = 0.95;
  function cat(g, o, q, still, prev) {
    const own = (act, more) => prev(g, { ...q, mode: 'look', m: 0, t: 0, high: false, act, ...more }), mode = o.mode || 'sleep'; if (!rich(still)) return prev(g, q);
    const s = tick(o, now, mode), more = extras(), hot = mode === 'chase' || mode === 'fetch', left = num(o.wait), dirt = (x, y, r, a) => { if (more) dot(g, x, y, r, '#e8dcc0', a); };
    if (q.shush || q.mode === 'sleep' && !(s.was === 'fetch' || s.was === 'chase')) { if (!q.shush) return prev(g, q); const e = SHUSH - num(o.dizzy), l = num(o.dizzy); g.save(); g.scale(1 + 0.05 * hump(e / 0.2), 1 + 0.12 * hump(e / 0.18) - 0.07 * hump((e - 0.14) / 0.2)); g.rotate(sin(e * 1.7) * 0.02); if (e < 0.16 || l < 0.3) own('sit'); else prev(g, q); g.restore(); return; }
    // Which way it faces has a little give, or it would flicker when it runs straight up or down.
    const c = cos(num(o.dir)); if (!s.way || c * s.way < -0.22) { if (s.way) { s.flip = 0; s.dust = s.at; s.dx = s.x; s.dy = s.y; } s.way = c < 0 ? -1 : 1; } s.flip = min(1, num(s.flip, 1) + s.dt / 0.13); const w = s.way, dir = w > 0 ? 0 : PI, squeeze = 0.35 + 0.65 * soft(s.flip);
    if (mode === 'sleep') { // back to its place: once round, a flop, and gone
      const a = s.at; if (a >= DOWN) { s.was = 'sleep'; return prev(g, q); } const k = a < 0.36 ? cos(a / 0.36 * PI) : -1, d = a < 0.18 ? dir : dir + PI;
      g.save(); if (a < 0.36) { g.scale(max(0.2, abs(k)), 1 - 0.06 * hump(a / 0.36)); own('drowse', { dir: d }); } else { const b = a - 0.36; g.scale(1 + key([0, -0.04, 0.1, 0.1, 0.24, -0.02, 0.4, 0], b), key([0, 1.35, 0.1, 0.84, 0.24, 1.05, 0.4, 1], b)); own(b < 0.34 ? 'nod' : 'loaf', { dir: a > 0.75 ? num(o.dir) : dir }); if (b < 0.3) for (const z of [-1, 1]) dirt(z * (34 + b * 40), -2 - b * 10, 2 + b * 10, 0.7 * (1 - b / 0.3)); } g.restore(); return;
    }
    if (mode === 'wake') {
      if (q.mode === 'look') { s.jump = s.at + 0.0001; const a = s.at; g.save(); g.scale(1 + key([0, -0.03, 0.05, 0.02, 0.14, 0.05, 0.2, 0.03], a), key([0, 1.1, 0.06, 1.03, 0.16, 0.9, 0.24, 0.84], a)); own(a < 0.13 ? 'peek' : 'low', { dir }); g.restore(); return; }
      const a = s.at - num(s.jump), end = left < 0.13 ? soft(1 - left / 0.13) : 0, p = clamp(a / 0.34), h = 25 * 4 * p * (1 - p), b = a - 0.34, n = floor(b / 0.2), z = frac(b / 0.2), stiff = b > 0.14 && !end ? 5 * 4 * z * (1 - z) : 0; // one great leap, and then stiff little hops
      g.save(); g.translate(0, -h - stiff); g.scale(1 + key([0, -0.12, 0.17, 0.05, 0.33, -0.03, 0.4, 0.13, 0.52, 0], a) + 0.08 * end, key([0, 1.22, 0.17, 0.97, 0.33, 1.08, 0.4, 0.8, 0.52, 1.02, 0.6, 1], a) - 0.22 * end); g.rotate(w * (key([0, -0.16, 0.17, 0, 0.33, 0.1, 0.42, 0], a) + (stiff ? (n % 2 ? 0.05 : -0.05) : 0)));
      const tail = 0.13 * sin(a * 12) * exp(-a * 1.6); g.scale(w, 1); pieces(g, k => { k.scale(w, 1); prev(k, { ...q, dir, t: 0, mode: 'wake' }); k.scale(w, 1); }, [[-60, -96, 48, 52, tail, -22, -44]]); g.restore(); if (b > 0 && b < 0.3) for (const z of [-1, 1]) dirt(z * (38 + b * 40), 1 - b * 12, 2 + b * 10, 0.7 * (1 - b / 0.3)); return;
    }
    if (num(o.dizzy) > 0) { const e = s.clock; g.save(); g.rotate(sin(e * 5) * 0.09); g.scale(1, 1 - 0.03 * abs(sin(e * 5))); own('daze', { dir }); g.restore(); return; }
    if (!hot) return prev(g, q);
    if (o.play > 0 && !num(o.moving)) { // the toy is all there is in the world, until it isn't
      const e = 2.2 - o.play, u = frac(e / 0.62), n = floor(e / 0.62) % 3, bat = n < 2 ? floor(clamp(u * 1.9) * 2.99) : 0, wig = n === 2 ? sin(u * TAU * 1.6) : 0, end = soft((0.3 - o.play) / 0.2); g.save(); g.translate(wig * 1.6, 0); g.scale(1 + 0.03 * hump(u * 2), 1 - 0.05 * hump(u * 2) + 0.07 * end); g.rotate(w * (0.05 * hump(u * 1.9) + wig * 0.02 - 0.06 * end)); own(end > 0.5 ? 'crouch' : n < 2 && bat ? 'bat' + bat : 'low', { dir }); g.restore(); return;
    }
    // Running. Over the furniture the body follows an arc; a sharp turn throws it into the new way with the tail left behind.
    const air = !!q.high; if (air !== !!s.air) { s.air = air; s.off = 0; s.h0 = s.h || 0; } s.off = num(s.off, 9) + s.dt; s.h = air ? key([0, s.h0, 0.13, 24, 0.3, 20], s.off) : key([0, s.h0 || 0, 0.12, 0], s.off); const v = hypot(s.vx, s.vy), fast = clamp(v / 90);
    const ang = Math.atan2(s.vy, s.vx); if (v > 40) { if (s.go === undefined) s.go = ang; const bend = Math.atan2(sin(ang - s.go), cos(ang - s.go)); if (abs(bend) > 1 && s.at - num(s.dust, -9) > 0.35) { s.dust = s.at; s.dx = s.x - cos(s.go) * -6; s.dy = s.y - sin(s.go) * -6; s.side = Math.sign(bend); } s.go += bend * min(1, s.dt * 10); }
    const k = s.at - num(s.dust, -9), skid = k >= 0 && k < 0.34 ? 1 - k / 0.34 : 0, land = !air && s.off < 0.3 ? s.off : 9, start = s.at < 0.24 ? 1 - s.at / 0.24 : 0, climb = air ? key([0, -0.34, 0.14, -0.1, 0.4, 0.08], s.off) : 0;
    if (skid && more) for (let i = 0; i < 4; i++) dirt(num(s.dx) - s.x - num(s.side, w) * 3 + (i - 1.5) * 7 - s.way * k * 40, num(s.dy) - s.y - 1 - k * (14 + i * 9), 2 + k * 9 + i % 2, 0.75 * skid);
    if (land < 0.3) for (const z of [-1, 1]) dirt(z * (20 + land * 60), -1 - land * 12, 2 + land * 9, 0.7 * (1 - land / 0.3));
    g.save(); g.translate(0, -s.h); g.scale(squeeze, 1); g.rotate(w * (climb - 0.2 * skid * skid - 0.15 * start + 0.03 * fast)); g.scale(1 + 0.03 * fast - 0.07 * skid + key([0, 0, 0.07, 0.11, 0.2, 0], land) + 0.08 * start, 1 + 0.06 * skid - key([0, 0, 0.07, 0.17, 0.2, -0.03, 0.28, 0], land)); const tail = 0.42 * skid * sin(k * 22) - 0.12 * fast + 0.05 * sin(s.clock * 9) + climb * 0.9;
    g.scale(w, 1); pieces(g, n => { n.scale(w, 1); air ? own('leap', { dir }) : prev(n, { ...q, dir, high: false }); n.scale(w, 1); }, [[-64, -72, 37, 38, -tail, -31, -33]]); g.restore();
  }
  let now = 0;

  // ---- the Bookworm. Its rings are separate, so its neck can stretch, sway late and swallow.
  const ring = (g, x, y, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, max(0.1, a), max(0.1, b), 0, 0, TAU); g.stroke(); };
  // x: how far the head leans over; tall: stretch of the neck; lump: 0 at the throat, 1 down the hole; head: which face; tilt, sx, sy: of the head.
  function neck(g, q) {
    const n = 5, step = 11.2 * q.tall, fat = i => 1 + (q.lump === undefined ? 0 : 0.34 * exp(-(((1 - q.lump) * (n + 1) - 0.6 - i) ** 2) * 1.1)), at = i => [q.x * ((i + 1) / (n + 1)) ** 1.6 + (q.sway || 0) * sin(i * 0.9 + 0.6), -3 - i * step], R = i => (26.8 - i * 0.65) * fat(i) * (1 + (1 - q.tall) * 0.35), z = max(1, q.tall);
    for (let i = 0; i < n; i++) { const [x, y] = at(i); oval(g, x, y, R(i) + 1.6, 14.4 * z, INK); } for (let i = 0; i < n; i++) { const [x, y] = at(i); about(g, x, y, 0, R(i) / 26, z, () => put(g, 'library-ring', x, y, -28, -15, 56, 30, k => kit.seg(k, 0, 0, 26, 12.7), 0)); }
    const y = -3 - n * step; g.save(); g.translate(q.x, y + (q.up || 0)); g.save(); g.rotate(q.tilt || 0); g.scale(q.sx || 1, q.sy || 1); put(g, 'library-head-' + q.head, 0, 0, -56, -62, 112, 100, k => { k.scale(1.3, 1.3); k.translate(0, 45); kit.HEAD[q.head](k, 1); }, 1.1); g.restore(); about(g, 0, 26, q.tie || 0, 1, 1, () => put(g, 'library-bow', 0, 38 + (q.low || 0), -22, -13, 44, 26, k => { k.scale(1.3, 1.3); kit.tie(k, 0); }, 1.1)); g.restore();
  }
  const EARTH = ['#5a6ca4', '#fff6e2', '#42548c', '#c9b48a'];
  function clods(g, x, y, a, n = 8, far = 46) { if (a >= 0.6 || a < 0 || !extras()) return; for (let i = 0; i < n; i++) { const r = i * TAU / n + 0.4, z = 0.7 + dice(i + 3) * 0.6, X = x + cos(r) * (22 + far * a * z * 1.5), Y = y + sin(r) * (8 + far * 0.5 * a) - (190 * z * a - 620 * a * a); if (Y > y + sin(r) * 26 + 4) continue; g.globalAlpha = clamp((0.6 - a) * 8); g.save(); g.translate(X, Y); g.rotate(a * 9 * (i % 2 ? 1 : -1)); box(g, -4, -3, 8, 6, 1.6, INK); box(g, -3, -2, 6, 4, 1, EARTH[i % 4]); g.restore(); } g.globalAlpha = 1; }
  function wormHole(g, o, t, still) { // the hole opens as it breaks through and closes after it
    if (!rich(still)) return false; const s = tick(o, t, o.mode), here = o.mode === 'bite' || o.mode === 'chew' || o.mode === 'burp' || o.mode === 'wake'; if (here) { const k = o.mode === 'bite' ? key([0, 0.7, 0.07, 1.12, 0.16, 1], s.at) : o.mode === 'wake' ? soft((0.98 - num(o.t)) / 0.34) : 1; s.hole = { x: o.x, y: o.y, k }; s.shut = 0; } else if (s.hole) { s.shut += s.dt; s.hole.k = 1 - soft(s.shut / 0.26); if (s.shut > 0.26) s.hole = null; }
    const H = s.hole; if (H && H.k > 0.05) about(g, H.x, H.y, 0, H.k, H.k, () => put(g, 'library-hole', H.x, H.y, -48, -24, 96, 50, kit.hole, 1)); return true;
  }
  // Round the prize it lies in rings. Waking, they run down into the floor head first, like a rope.
  const coilAt = i => { if (i <= 17) { const a = PI + i * PI / 9; return [cos(a) * 42, sin(a) * 25 - 4]; } const u = clamp((i - 17) / 5), a = PI + 17 * PI / 9; return [cos(a) * 42 * (1 - u), (sin(a) * 25 - 4) * (1 - u) + 2 * u]; }, coilZ = i => i > 14 ? 1 - (i - 14) * 0.17 : 1;
  const link = (g, x, y, z, back) => { oval(g, x, y, 15 * z + 1.3, 14 * z + 1.3, INK); about(g, x, y, 0, z, z, () => put(g, 'library-link', x, y, -17, -16, 34, 32, k => kit.seg(k, 0, 0, 15, 14), 0)); };
  function worm(g, add, o, t, still) {
    if (!rich(still)) return false; const s = tick(o, t, o.mode), T = num(o.t), x = o.x, y = o.y, more = extras(), hid = f => { g.save(); g.beginPath(); g.rect(x - 90, y - 170, 180, 173); g.ellipse(x, y + 3, 31, 9, 0, 0, PI); g.clip(); f(); g.restore(); }, c = cos(num(o.dir)), way = c > 0.3 ? 1 : c < -0.3 ? -1 : 0, show = q => { g.save(); g.translate(x + way * 2, y + 5 + (1 - q.rise) * 86); neck(g, { x: 0, tall: 1, ...q }); g.restore(); };
    if (o.mode === 'sleep') { // a slow breath goes round the rings, and the nose rides on top of it
      const b = sin(t * 1.7), coil = (id, from, to, k) => about(g, x, y + 20, 0, 1 + k * 0.014, 1 - k * 0.03, () => put(g, 'library-coil' + id, x, y + 4, -64, -52, 128, 100, p => { for (let i = from; i <= to; i++) { const [X, Y] = coilAt(i), z = coilZ(i); kit.seg(p, X, Y - 4 + (1 - z) * 8, 15 * z, 14 * z); } }, 1.3));
      add(y - 14, () => coil('back', 1, 8, sin(t * 1.7 - 1.4))); add(y + 25, () => { coil('front', 9, 17, b); about(g, x + 24, y + 31, 0.02 * sin(t * 1.7 + 0.6), 1 + b * 0.02, 1 - b * 0.035, () => put(g, 'library-worm-nap', x + 24, y + 31 + b * 0.9, -58, -118, 116, 134, k => { k.scale(1.15, 1.15); kit.HEAD.nap(k); }, 1.3)); });
      add(561, () => { for (let i = 0; i < 3; i++) { const u = frac(t * 0.4 + i / 3); g.globalAlpha = sin(u * PI); kit.words(g, 'z', x + 44 + u * 18 + sin(u * 6) * 3, y - u * 32, 12 + u * 10, '#fff6e2'); g.globalAlpha = 1; } }); return true;
    }
    if (o.mode === 'wake') { // a jolt, the rings run away underneath, and up it comes where the page should be
      const a = clamp(1 - T), pull = soft((a - 0.13) / 0.36) * 23, jolt = hump(a / 0.13) * 5, eye = a < 0.2;
      if (pull < 22.5) { const back = [], front = []; for (let i = 1; i <= 17; i++) { const j = i + pull; if (j < 21.6) { const [X, Y] = coilAt(j), z = coilZ(min(j, 17)) * (1 - clamp((j - 17) / 5) * 0.4); (Y < 2 ? back : front).push([x + X, y + Y - jolt * (0.5 + 0.5 * abs(sin(i))) + (1 - z) * 6, z]); } } add(y - 14, () => back.forEach(p => link(g, ...p))); add(y + 25, () => { front.forEach(p => link(g, ...p)); if (eye) about(g, x + 24, y + 31, -0.12 * soft(a / 0.1), 1 + 0.05 * hump(a / 0.12), key([0, 1, 0.07, 1.16, 0.2, 0.96], a), () => put(g, 'library-worm-woke', x + 24, y + 31 - jolt * 1.4 + 14 * soft((a - 0.13) / 0.08), -58, -118, 116, 134, k => { k.scale(1.15, 1.15); kit.HEAD.nap(k, 1); }, 1.3)); }); }
      if (a > 0.34) { const b = a - 0.34, rise = b < 0.5 ? key([0, 0, 0.13, 1.07, 0.24, 0.97, 0.34, 1], b) : 1 - soft((b - 0.52) / 0.14) + 0.05 * hump((b - 0.46) / 0.1); add(y + 9, () => { hid(() => show({ rise, head: 'burp', tall: key([0, 1.18, 0.13, 1.12, 0.22, 0.93, 0.34, 1], b), tilt: key([0.2, 0, 0.27, -0.12, 0.36, -0.12, 0.42, 0.12, 0.5, 0.05], b), x: key([0.2, 0, 0.27, -3, 0.36, -3, 0.42, 3, 0.5, 0], b), tie: 0.16 * sin(b * 17) * exp(-b * 4), sway: sin(b * 14) * 2 * exp(-b * 4) })); clods(g, x, y, b, 7, 34); }); } return true;
    }
    if (o.mode === 'dig') { // the earth heaves along in surges, leaning the way it goes. When it has lost you it stops, and listens.
      const v = hypot(s.vx, s.vy), f = clamp(v / 120), q = soft(s.at / 0.16), b = sin(s.clock * 9), h = sin(s.clock * 2.3); add(y + 9, () => { g.save(); g.translate(x, y + 6); g.transform(1, 0, -clamp(s.vx / 170, -1, 1) * 0.3, 1, 0, 0); g.scale((1 + 0.06 * b * f + 0.02 * h * (1 - f)) * (0.72 + 0.28 * q), (1 - 0.09 * b * f - (1 - f) * (0.12 + 0.03 * h)) * (0.4 + 0.6 * q)); put(g, 'library-mound', 0, -6, -32, -26, 64, 46, kit.mound, 1.1); g.restore();
        if (more && f > 0.2) { for (let i = 0; i < 4; i++) { const u = frac(s.clock * 1.6 + i / 4), d = num(o.dir); kit.puff(g, x - cos(d) * (14 + u * 18) + sin(i * 2.4) * 9, y + 2 - sin(d) * (10 + u * 14) - u * 9, 2 + u * 4, 0.55 * (1 - u) * f); } for (let i = 0; i < 2; i++) { const u = frac(s.clock * 1.45 + i / 2), z = i ? 1 : -1, X = x + z * (20 + u * 15) - s.vx * 0.05 * u, Y = y + 2 - 60 * u * (1 - u) * 1.3; g.globalAlpha = f * clamp((1 - u) * 5); box(g, X - 3, Y - 2.4, 6, 4.8, 1.4, INK); box(g, X - 2, Y - 1.5, 4, 3, 0.8, EARTH[i * 2]); g.globalAlpha = 1; } } }); return true;
    }
    if (o.mode === 'aim') { // swells in heaves, and draws in for an instant before it bursts
      const u = clamp(num(o.u)), q = soft(s.at / 0.12), heave = 0.055 * sin(u * u * TAU * 2.4) * min(1, u * 4), last = soft((u - 0.84) / 0.13), wide = 0.7 + u * 0.4, tall = 0.5 + u * 0.8;
      add(561, () => ring(g, x, y, 28, 28, '#ff6b72', 2.6)); add(y + 9, () => { g.save(); g.translate(x, y + 4); g.scale((1 + (wide - 1) * q) * (1 - heave) * (1 + 0.07 * last), (1 + (tall - 1) * q) * (1 + heave * 1.5) * (1 - 0.2 * last)); put(g, 'library-mound', 0, 0, -32, -26, 64, 46, kit.mound, 1.1); g.restore(); kit.words(g, '!', x, y - 30 - u * 12 - abs(heave) * 40, 26 + 3 * last, '#ff6b72'); }); return true;
    }
    if (o.mode === 'bite') { const a = max(0, 0.4 - T); add(y + 9, () => { hid(() => show({ rise: key([0, 0.36, 0.05, 0.95, 0.1, 1.1, 0.17, 0.93, 0.27, 1], a), tall: key([0, 1.16, 0.09, 1.16, 0.17, 0.8, 0.26, 1.06, 0.36, 1], a), head: a < 0.145 ? 'bite' : o.full ? 'crunch' : 'snap', sx: key([0.09, 1, 0.17, 1.14, 0.27, 0.97, 0.37, 1], a), sy: key([0, 1.06, 0.09, 1.06, 0.17, 0.82, 0.27, 1.05, 0.37, 1], a), tie: 0.3 * sin(a * 26) * exp(-a * 8), low: 8 * hump(a / 0.18) })); clods(g, x, y, a, 9); }); return true; }
    if (o.mode === 'chew') { // four good chews, chin up, and down it goes
      const a = max(0, 1.3 - T), n = floor(a / 0.21), z = frac(a / 0.21), k = a < 0.84 ? hump(z) : 0, d = n % 2 ? 1 : -1, sw = soft((a - 0.84) / 0.1) * soft((1.22 - a) / 0.1), full = a < 0.93; s.fed = 1;
      add(y + 9, () => { hid(() => show({ rise: 1, x: d * 2.4 * k, tall: 1 - 0.05 * k + 0.1 * sw, head: full ? 'full' + (z < 0.5 ? 1 : 0) : 'gulp', tilt: d * 0.07 * k, sx: 1 + 0.05 * k - 0.04 * sw, sy: 1 - 0.06 * k + 0.05 * sw - 0.09 * hump((a - 1.02) / 0.16), up: -4 * sw, lump: a > 0.92 ? (a - 0.92) / 0.36 : undefined, tie: d * 0.09 * k, low: 3 * hump((a - 0.98) / 0.14) })); if (more && a < 0.84) for (let i = 0; i < 3; i++) { const v = z * (0.95 - i * 0.12), k = i === 1 ? -d : d, X = x + k * (24 + v * (13 + i * 7)), Y = y - 36 - i * 3 - (20 + i * 8) * v + 62 * v * v; g.globalAlpha = clamp((0.95 - v) * 6) * min(1, v * 9); box(g, X - 2.6, Y - 2, 5.2, 4, 0.8, INK); box(g, X - 1.7, Y - 1.2, 3.4, 2.4, 0.4, '#fff6e2'); g.globalAlpha = 1; } }); return true;
    }
    if (o.mode === 'burp') { const fed = s.was === 'chew' || s.fed && s.was !== 'bite' || T > 0.26, a = max(0, (fed ? 0.5 : 0.25) - T), sink = fed ? soft((a - 0.33) / 0.17) : soft((a - 0.08) / 0.17); if (sink > 0.98) s.fed = 0;
      const q = fed ? { head: a < 0.07 ? 'puffed' : a < 0.26 ? 'burp' : 'chew0', tall: key([0, 0.92, 0.07, 0.86, 0.12, 1.14, 0.2, 0.96, 0.25, 0.95, 0.29, 1.09, 0.36, 1], a), sx: key([0, 1, 0.06, 1.08, 0.12, 0.92, 0.2, 1.02, 0.29, 0.97, 0.36, 1], a), sy: key([0, 1, 0.06, 0.92, 0.12, 1.1, 0.2, 0.98, 0.29, 1.05, 0.36, 1], a), tilt: key([0, 0, 0.06, 0.1, 0.12, -0.12, 0.25, 0, 0.29, 0.06, 0.36, 0], a), tie: 0.25 * sin(a * 24) * exp(-a * 5) } : { head: 'burp', tilt: key([0, 0, 0.08, 0.1, 0.17, -0.08], a), tall: key([0, 1, 0.08, 1.05, 0.25, 0.9], a) };
      add(y + 9, () => { hid(() => show({ rise: 1 - sink, ...q })); if (fed && a > 0.06) for (let i = 0; i < (more ? 4 : 2); i++) { const u = (a - 0.06 - i * 0.05) * 2.6; if (u <= 0 || u >= 1) continue; g.globalAlpha = 0.9 * (1 - u); ring(g, x + sin(u * 5 + i) * 7 + 6, y - 72 - u * 34, 3 + u * 8, 3 + u * 7, '#e9f7b0', 2.6); g.globalAlpha = 1; } }); return true;
    }
    return false;
  }

  // ---- the pop-up book
  const PW = 50, PH = 21, REST = 0.7;
  // One page standing on the spine. a: how far over it is at the root, b: at the edge, 0 to PI; the edge always comes after the root.
  function page(g, s, a, b, back) {
    const X1 = cos(a) * PW * 0.55, Z1 = sin(a) * PW * 0.55 * 0.95, X = s * (X1 + cos(b) * PW * 0.45), Z = max(0, Z1 + sin(b) * PW * 0.45 * 0.95), mx = s * X1 * 1.12, mz = Z1 * 1.12, side = X * s > 0;
    g.fillStyle = '#1a0c1244'; g.fillRect(min(0, X * 1.1), -PH, abs(X * 1.1), PH * 2); g.beginPath(); g.moveTo(0, -PH); g.quadraticCurveTo(mx, -PH - mz, X, -PH - Z); g.lineTo(X, PH - Z); g.quadraticCurveTo(mx, PH - mz, 0, PH); g.closePath(); g.fillStyle = back ? '#2f7356' : side ? '#efe1bb' : '#fff3d6'; g.fill(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.moveTo(mx * 0.96, -PH - mz * 0.9 + 2); g.quadraticCurveTo((mx + X) / 2, -PH - (mz + Z) / 2 + 1, X, -PH - Z + 1); g.lineTo(X, PH - Z - 1); g.quadraticCurveTo((mx + X) / 2, PH - (mz + Z) / 2 - 1, mx * 0.96, PH - mz * 0.9 - 2); g.closePath(); g.fillStyle = back ? '#143a2c88' : side ? '#cdb98a88' : '#e9dab288'; g.fill(); g.strokeStyle = back ? '#e3b768' : '#a8946c'; g.lineWidth = 1.1; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(mx * 0.3, k * PH * 1.4 - mz * 0.34); g.quadraticCurveTo(mx, k * PH * 1.4 - mz, X * 0.9, k * PH * 1.4 - Z * 0.95); g.stroke(); } return [X, Z];
  }
  // How far over at u: thrown up at once, hanging for a moment, and slapped down at the very end.
  const over = u => PI * (u < 0.42 ? 0.5 * (1 - (1 - u / 0.42) ** 2) : 0.5 + 0.5 * ((u - 0.42) / 0.58) ** 2);
  const stateOf = (S, t) => { const s = tick(S, t, S.mode); if (s.mode === 'rest' || s.mode === 'shut') s.down = s.mode === 'rest' ? max(0, REST - num(S.t)) : s.was ? s.at : 9; else s.down = 9; return s; };
  function bookUnder(g, S, t, still) { if (!rich(still)) return 0; const s = stateOf(S, t); return S.mode === 'rest' ? 1.6 * hump(s.down / 0.09) : S.mode === 'shut' && s.down < 0.34 ? -s.down / 0.34 - 0.001 : 0; } // the thud
  const fade = (S, t, still) => rich(still) && S.mode === 'rest' ? soft((num(all.get(S) && all.get(S).down, 9) - 0.22) / 0.3) : 1;
  const scene = (g, x, y, f, lean) => { ['hills', 'castle', 'flag'].forEach((id, i) => { const k = f[i]; if (k < (i === 2 ? 0.3 : 0.04)) return; g.save(); g.translate(x, y); if (i === 2) g.translate(23 * lean[1], -23 * f[1]); g.transform(1, 0, -lean[i], k, 0, 0); if (i === 2) g.translate(0, 23); put(g, 'library-' + id, 0, 0, -32, -38, 64, 42, p => kit.paper(p, i + 1), 1); g.restore(); }); };
  function bookDraw(g, add, S, t, still, shut) {
    if (!rich(still)) return false; const s = stateOf(S, t), d = s.down, x = S.x, y = S.y, k = S.side || 1, u = clamp(num(S.u)), more = extras(), dust = () => { if (more && d < 0.4) for (let i = 0; i < 5; i++) { const v = d / (0.28 + dice(i + 4) * 0.12), e = 1 - (1 - min(1, v)) ** 2, q = i / 4, z = 0.6 + dice(i + 9) * 0.9; dot(g, x - k * (16 + q * 38 + (dice(i) - 0.5) * 9 + e * (q * 14 - 3)), y + PH + 4 + e * (2 - dice(i) * 9), (1.6 + e * 4.4) * z, '#efe2c4', 0.8 * (1 - v)); } };
    if (S.mode === 'shut') { // the back cover comes over, and that is that
      if (d >= 0.7) return false; const v = clamp(d / 0.34); if (d < 0.34) add(y + PH + 2, () => { g.save(); g.translate(x, y); const a = over(v); page(g, -k, a, clamp(a - 0.4 * hump(v), 0, PI), 1); g.restore(); dust(); }); else add(y + 12, () => { const b = d - 0.34; about(g, x, y + 24, 0, key([0, 1.14, 0.1, 0.96, 0.2, 1.01, 0.3, 1], b), key([0, 0.8, 0.1, 1.07, 0.2, 0.98, 0.3, 1], b), shut); for (const z of more && b < 0.3 ? [-1, 1] : []) dot(g, x + z * (34 + b * 40), y + 20 - b * 14, 2.4 + b * 11, '#efe2c4', 0.8 * (1 - b / 0.3)); }); return true;
    }
    // The scenery folds away before the page passes over it and jumps up again behind it: hills, castle, flag.
    let f = [1, 1, 1], lean = [0, 0, 0.03 * sin(s.clock * 2.6)]; if (S.mode === 'curl') { const q = u * u; f = [1 - 0.1 * q, 1 - 0.07 * q, 1]; const w = sin(u * 16) * 0.05 * u; lean = [k * 0.16 * q + w, k * 0.12 * q - w, k * 0.2 * q + w * 2]; } else if (S.mode === 'turn') { f = [0, 1, 2].map(i => key([0, 0.92, 0.1, 1.1, 0.36 + i * 0.04, 0], u)); lean = f.map(v => -k * 0.7 * (1 - clamp(v))); } else if (S.mode === 'rest') { f = [0, 1, 2].map(i => spring(d - 0.05 - i * 0.09, 17, 7)); lean = f.map((v, i) => k * 0.4 * (1 - v) + (i === 2 ? 0.3 * sin(d * 19) * exp(-d * 6) : 0)); }
    add(y - PH - 1, () => scene(g, x, y - PH - 1, f.map(v => clamp(v, 0, 1.3)), lean));
    if (S.mode === 'rest') { const b = 0.2 * hump(d / 0.17); add(y - PH, () => { if (d < 0.24) { g.save(); g.globalAlpha = clamp((0.24 - d) / 0.1); g.translate(x, y); page(g, k, PI - b * 0.4, PI - b * 1.6); g.restore(); } }); add(y + PH + 2, dust); }
    if (S.mode === 'curl') add(y + PH - 6, () => { const e = 1 - (1 - u) ** 1.6, q = 7 + (u * 0.55 + e * 0.45) * 25, X = x + k * PW, Y = y + PH, j = 1 + 0.05 * sin(s.clock * 17) * u; g.fillStyle = '#1a0c1255'; g.beginPath(); g.moveTo(X, Y - q * 1.1); g.lineTo(X - k * q * 1.3, Y); g.lineTo(X - k * q * 1.3, Y - q * 0.9); g.fill(); g.fillStyle = '#1a0c1222'; g.beginPath(); g.moveTo(X, Y - q * 1.7); g.lineTo(X - k * q * 2, Y); g.lineTo(X - k * q * 1.25, Y); g.lineTo(X, Y - q * 1.05); g.fill();
      g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X, Y - q); g.quadraticCurveTo(X - k * q * 0.5, Y - q * 0.62, X - k * q * 1.2, Y); g.quadraticCurveTo(X - k * q * 1.2 * j, Y - q * 0.95, X - k * q * (0.86 + 0.12 * u), Y - q * (1.5 + 0.2 * u) * j); g.quadraticCurveTo(X - k * q * 0.4, Y - q * 1.36, X, Y - q); g.fill(); g.stroke(); g.fillStyle = '#e4d3a6'; g.beginPath(); g.moveTo(X - k * 1.5, Y - q); g.quadraticCurveTo(X - k * q * 0.5, Y - q * 0.66, X - k * q * 1.1, Y - 2.5); g.quadraticCurveTo(X - k * q * 0.72, Y - q * 0.95, X - k * 1.5, Y - q); g.fill();
      for (const [w, c] of [[5.6, INK], [3, '#ffb13d']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x + k * 25, y - 4, 25, k > 0 ? -0.5 : PI + 0.5, k > 0 ? -0.5 - 1.5 * u - 0.3 : PI + 0.5 + 1.5 * u + 0.3, k > 0); g.stroke(); } });
    if (S.mode === 'turn') add(y + PH + 2, () => { const a = over(u), b = clamp(over(u - 0.09 * hump(u * 0.98 + 0.01)) - 0.28 * hump(u), 0, PI); g.save(); g.translate(x, y); const [X, Z] = page(g, k, max(0, a), u > 0.985 ? a : b); if (more) for (const i of [0, 1]) { g.globalAlpha = hump(u) * 0.65; ln(g, '#fff', 2.2, X + k * (8 + i * 8), -PH - Z + 10 + i * 6, X + k * (8 + i * 8) + k * hump(u) * 7, PH - Z - 8 + i * 6); } g.globalAlpha = 1; g.restore(); }); return true;
  }

  // ---- sausage dogs: the back half hears about it later
  function hound(g, run, d, t, draw) {
    const s = tick(d, t, 'dog'), v = hypot(s.vx, s.vy), w = cos(num(d.dir)) < 0 ? -1 : 1; if (s.way && s.way !== w) s.flip = 0; s.way = w; s.flip = min(1, num(s.flip, 1) + s.dt / 0.12); const push = clamp((v - num(s.slow)) / 90, -1, 1); s.slow = num(s.slow, v) + (v - num(s.slow, v)) * min(1, s.dt * 7);
    s.wv += ((push * 0.16 - s.wa) * 190 - s.wv * 13) * s.dt; s.wa = clamp(s.wa + s.wv * s.dt, -0.16, 0.16); const q = 1 + s.wa; g.save(); g.scale(q * (0.4 + 0.6 * soft(s.flip)), 2 - q); if (abs(s.wa) > 0.004) g.rotate(-w * s.wa * 0.4); draw(g); g.restore();
  }

  // ---- plug in, once everybody has their clothes on
  const dress = D.dress; if (dress) D.dress = (Sp, Sc) => {
    dress(Sp, Sc); let still = true, run = null; const { guard, owner, dog } = Sp, floorOf = Sc.floor; Sc.floor = (g, r, fx, view, who) => { still = !!(view && view.still); run = r; now = num(r && r.floor && r.floor.t); floorOf(g, r, fx, view, who); };
    const live = o => o.key && run && rich(still); // finger: which of the shushed poses
    Sp.guard = (g, loc, o) => guard(g, loc, loc === 'library' && o.shush && live(o) ? (o = { ...o, pose: finger(o.key) }, o.pose === 5 ? { ...o, shush: undefined, pose: undefined } : o) : o);
    Sp.owner = (g, id, o) => id === 'cat' && live(o) && o.key.id === 'cat' ? cat(g, o.key, o, still, (k, q) => owner(k, id, q)) : owner(g, id, o);
    const P = root.Slapstick; if (P && P.put) { const was = P.put; P.put = (g, d, draw, calm) => { const here = run && run.loc === 'library' && d && !calm && rich(calm); if (here && d.shush && d.dizzy > 0) return hushed(g, run, d, now, draw); if (here && d.dog && !(d.dizzy > 0) && !d.pose) return hound(g, run, d, now, k => was(k, d, draw, calm)); was(g, d, draw, calm); }; if (P.TWITCH) P.TWITCH.cat = { y: -62, side: true, cut: () => [] }; }
  };
  root.LibraryMoves = { kit, tick, key, librarian, hushed, finger, cat, worm, wormHole, bookUnder, bookDraw, fade, over, hound }; if (typeof module !== 'undefined') module.exports = root.LibraryMoves;
})(globalThis);
