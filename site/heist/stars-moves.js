// How three television stars, a novelist and a professor move once they are awake: running, turning, stopping, shouting, swooning, being knocked silly and going back to bed.
// Looks only: reads a run, never changes it. Every one is a few kept pictures, bent, tilted and squashed about the feet, which stay where the rules have them. Load after habits.js.
((root) => {
  const D = root.Deco, SL = root.Slapstick; if (!D || !SL || !SL.owned) return;
  const { look } = D, INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, hypot, PI } = Math, num = (v, d = 0) => Number.isFinite(v) ? v : d, clamp = (v, a, b) => max(a, min(b, v)), was = SL.owned;
  // A line through [when, how much, when, how much...], eased at both ends of every stretch.
  const key = (K, a) => { if (a <= K[0]) return K[1]; for (let i = 2; i < K.length; i += 2) if (a < K[i]) { const u = (a - K[i - 2]) / (K[i] - K[i - 2]); return K[i - 1] + (K[i + 1] - K[i - 1]) * u * u * (3 - 2 * u); } return K[K.length - 1]; };
  // neck: where the body bends, and by how much it lags. lean: into a start and back from a stop. hat: what isn't fastened on, the height it turns about, and how far the kept picture lifts and leans under it.
  const WHO = {
    soapstar: { neck: -41, loose: 0.3, lean: 0.17, top: -88 }, quizzer: { neck: -42, loose: 0.13, lean: 0.17, top: -82, hat: { only: 'wig', y: -60, up: 2.4, lean: 0.1, slip: [-5, 5, -0.42] } }, weatherman: { neck: -42, loose: 0.14, lean: 0.12, top: -70 },
    novelist: { neck: -41, loose: 0.22, lean: 0.17, top: -78 }, professor: { neck: -20, loose: 0.17, lean: 0.15, top: -60, hat: { only: 'cap', y: -40, up: 3.4, lean: 0.12, slip: [-4, 3, -0.4] } }
  };
  const T = { turn: 0.17, go: 0.34, stop: 0.42, inside: 0.62, again: 3.4, bed: 0.95, card: 1.7, hop: 0.92, shout: 2.4 };
  // The swoon, by the rules' own second. ROT: how far back they lean. SQ: how squashed.
  const ROT = [0, -0.1, 0.07, -0.17, 0.2, 0.22, 0.29, 0.36, 0.39, 0.27, 0.5, 0.32, 0.57, 0.2, 0.66, 0.25, 0.75, 0.15, 0.86, 0, 1, -0.12], SQ = [0, 0, 0.07, 0.11, 0.19, -0.06, 0.3, 0.07, 0.4, 0.01, 0.5, -0.07, 0.57, 0.13, 0.67, 0.04, 0.76, -0.02, 0.86, 0.03, 0.95, 0.13, 1, 0.12], SWOON = [0.1, 0.23, 0.4, 0.51, 0.69, 0.84];
  const GOQ = [0, 0.12, 0.09, -0.12, 0.22, 0.04, 0.34, 0], CALL = [-0.16, 0, -0.02, 0.12, 0.07, -0.13, 0.2, 0.04, 0.38, 0], CALLR = [-0.16, 0, -0.02, 0.13, 0.07, -0.16, 0.24, 0], IDEAQ = [0, 0.1, 0.08, -0.13, 0.2, 0.05, 0.3, 0, 0.82, 0, 0.94, 0.12, 1, 0.1], HOP = [0, 0, 0.14, -0.22, 0.44, 1, 0.64, 0.92, 1, 0];

  const all = new WeakMap(), rich = () => !(root.Feel && root.Feel.spare === false);
  const fresh = (F, o, t) => ({ F, t, clock: 0, vx: 0, vy: 0, k: 0, vk: 0, rot: 0, face: '', turn: -9, go: -9, stop: -9, hard: -9, cool: 0, straight: 0, m: false, mode: o.mode, swoon: false, bed: -9, hit: -9, out: 0, ph: 0, legs: 0, high: 0, tilt: 0, vt: 0, hy: 0, vh: 0, hr: 0, cards: [], n: 0, called: false, low: 0, down: false, kh: {}, kb: {} });
  const facing = d => { const f = look(d); return f.face === 'side' ? f.flip ? 'l' : 'r' : f.face; };
  // Once a picture, by the drawing's own clock. A jump in time only means a picture in which nothing starts.
  function tick(run, o, t, id) {
    let S = all.get(o); if (!S || S.F !== run.floor) { all.set(o, S = fresh(run.floor, o, t)); S.face = facing(num(o.dir)); if (o.moving > 0.15) { S.vx = cos(num(o.dir)); S.vy = sin(num(o.dir)); S.m = true; } S.swoon = o.pause > 0; S.down = o.dizzy > 0; S.out = num(o.dizzy); return S; }
    const gap = t - S.t; S.t = t; const cut = gap < 0 || gap > 0.25, dt = gap > 0 ? min(0.05, gap) : 0; if (!dt && !cut) return S; S.clock += dt; S.cool -= dt; const now = S.clock, W = WHO[id];
    if (cut) { S.turn = S.go = S.stop = S.hard = S.bed = -9; S.cards.length = 0; S.k = S.vk = S.tilt = S.vt = S.hy = S.vh = S.hr = 0; }
    const down = o.dizzy > 0, m = o.moving > 0.15 && !down, dir = num(o.dir), ux = m ? cos(dir) : 0, uy = m ? sin(dir) : 0, face = facing(dir), pause = o.pause > 0, flip = () => { S.hard = now; S.cool = T.again; S.vh = max(S.vh, 104); deal(S, o, 1); };
    if (!cut) {
      if (face !== S.face) S.turn = now; if (o.mode === 'chase' && (S.mode === 'wake' || S.swoon && !pause)) S.go = now; if (o.mode === 'sleep' && S.mode === 'fetch') S.bed = now; else if (o.mode !== 'sleep') S.bed = -9;
      if (S.m && !m) { S.stop = now; if (S.straight > 0.5 && o.mode !== 'sleep' && !down && !pause && S.cool <= 0) flip(); } if (m && S.straight > 0.5 && S.cool <= 0 && hypot(ux - S.vx, uy - S.vy) > 0.95) flip();
      if (down && !S.down) { S.hit = now; S.vh = 110; deal(S, o, 3); } if (down && num(o.dizzy) > S.out + 0.05) S.low = o.dizzy;
    }
    S.out = num(o.dizzy); S.face = face; S.mode = o.mode; S.swoon = pause; S.down = down; S.m = m; S.straight = m ? S.straight + dt : 0;
    const e = min(1, dt * 7.5); S.ax = ux - S.vx; S.ay = uy - S.vy; S.vx += S.ax * e; S.vy += S.ay * e;
    const called = o.mode === 'chase' && m && o.shout0 && num(o.shout, 9) > T.shout - 0.3; if (called && !S.called) { S.vh = max(S.vh, 100); S.n++; } S.called = called;
    S.high += ((o.high && m ? 1 : 0) - S.high) * min(1, dt * 9); S.ph = (S.ph + dt / T.hop * (m ? 1 : 0.55)) % 1; S.legs = (S.legs + dt * (now - S.hard < T.inside ? 2.4 : m ? 1.5 : 0.6)) % 1;
    // what hangs or stands on the head: a spring that is pushed the other way by every start, stop and tilt
    S.vk += ((-S.ax * W.loose - S.k) * 190 - S.vk * 9) * dt; S.k = clamp(S.k + S.vk * dt, -0.34, 0.34); S.vt += ((S.vx * 0.13 + S.ax * 0.42 - S.tilt) * 110 - S.vt * 8) * dt; S.tilt = clamp(S.tilt + S.vt * dt, -0.55, 0.55);
    S.vh -= 560 * dt; S.hy += S.vh * dt; if (S.hy < 0) { S.hy = 0; if (S.vh < -45) S.hr = (S.n++ % 2 ? 1 : -1) * 0.3; S.vh = S.vh < -45 ? -S.vh * 0.32 : 0; } S.hr *= 1 - min(1, dt * (S.hy > 0.5 ? 1 : 3.4));
    if (S.cards.length) S.cards = S.cards.filter(c => now - c.at < T.card); return S;
  }
  // Question cards that get away.
  const deal = (S, o, n) => { if (o.id !== 'quizzer' || !rich()) return; for (let i = 0; i < n && S.cards.length < 4; i++) { const j = S.n++, a = j * 2.4; S.cards.push({ at: S.clock, x: num(o.x) + (n > 1 ? cos(a) * 8 : (S.face === 'l' ? -20 : 20)), y: num(o.y), vx: n > 1 ? cos(a) * 24 : -S.vx * 16 + sin(a) * 7, vy: n > 1 ? 4 + i * 4 : -S.vy * 10 + 3, c: j % 2, r: a }); } };
  function flutter(g, S, o) { for (const c of S.cards) { const a = S.clock - c.at, u = min(1, a / 0.95), h = 56 * (1 - u * u) + 9 * sin(u * PI); g.save(); g.globalAlpha *= clamp((T.card - a) * 4, 0, 1); g.translate(c.x - num(o.x) + c.vx * u + sin(u * 7 + c.r) * 6 * (1 - u), c.y - num(o.y) + c.vy * u - h); g.rotate(c.r * 0.3 + sin(u * 6 + c.r) * 0.5); g.scale(1, u < 1 ? 0.35 + 0.65 * abs(cos(u * 6.4)) : 0.55); g.fillStyle = INK; g.fillRect(-4.6, -6.2, 9.2, 12.4); g.fillStyle = c.c ? '#ffd98a' : '#fff6e2'; g.fillRect(-3.5, -5.1, 7, 10.2); g.fillStyle = '#5a2f1c'; g.fillRect(-1.8, -2.6, 3.6, 1.4); g.fillRect(-1.8, 0, 3.6, 1.4); g.restore(); } }
  // Dust from the heels, where somebody stopped or turned hard.
  function dust(g, S) { const a = min(S.clock - S.stop, S.clock - S.hard), u = a / 0.4; if (!(u >= 0 && u < 1) || a === S.clock - S.stop && S.mode === 'sleep') return; g.save(); g.globalAlpha *= 0.55 * (1 - u); g.fillStyle = '#f3e6cf'; for (let i = 0; i < 3; i++) { const r = 2.4 + u * 3.4 - i * 0.4; g.beginPath(); g.arc((i - 1) * (9 + u * 9), -1 - u * 5 + (i === 1 ? 3 : 0), r, 0, TAU); g.fill(); } g.restore(); }
  // Tears that leap out of both eyes and fall in an arc.
  function weep(g, e, c, y, up) { const fade = clamp((0.82 - e) * 12, 0, 1); g.save(); g.globalAlpha *= fade; for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const a = e - 0.49 - i * 0.09; if (a <= 0 || a > 0.3) continue; const X = c + k * (up ? 19 : 9.6) + k * a * (92 - i * 18), Y = y - 66 * a + 430 * a * a, r = min(2.7, 1 + a * 22), vy = 860 * a - 66, vx = k * (92 - i * 18), z = hypot(vx, vy); for (const [q, col] of [[r + 1.1, '#1f5f8a'], [r, '#9fe6ff']]) { g.fillStyle = col; g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); g.beginPath(); g.moveTo(X - vy / z * q, Y + vx / z * q); g.lineTo(X - vx / z * q * 2.7, Y - vy / z * q * 2.7); g.lineTo(X + vy / z * q, Y - vx / z * q); g.fill(); } } g.restore(); }

  // One picture, bent at the neck: k leans everything above it, tall stretches it. over: drawn with the head. The cut is level and on whole pixels, whatever the lean of the body: a slanted one costs as much again as the picture.
  function bend(g, y, k, tall, one, over) {
    const m = g.getTransform(); if (abs(k) < 0.006 && abs(tall - 1) < 0.004 || m.b || m.c || !(m.a > 0) || !(m.d > 0)) { one(); if (over) over(); return; }
    const X = v => (Math.round(m.a * v + m.e) - m.e) / m.a, Y = v => (Math.round(m.d * v + m.f) - m.f) / m.d, l = X(-100), wide = X(100) - l, cut = Y(y), top = Y(-150), low = Y(40);
    g.save(); g.beginPath(); g.rect(l, cut, wide, low - cut); g.clip(); one(); g.restore(); g.save(); g.beginPath(); g.rect(l, top, wide, cut - top); g.clip(); g.transform(1, 0, -k, tall, k * cut, cut * (1 - tall)); one(); if (over) over(); g.restore();
  }
  // What is on the head but not fastened: h up, r round, slip from 0 to 1 half over the eyes.
  function hat(g, paint, id, q, S, H, w, slip, b) { const a = q.m > 0.15 && !q.act ? sin(b * 18) : 0, side = look(q.dir).face === 'side'; g.save(); g.translate(0, -abs(a) * H.up - S.hy - (slip ? 0 : abs(sin(b * 18 - 0.7)) * 1.1 * (q.m ? 1 : 0))); g.rotate((side && !q.act ? H.lean * w : a * 0.03)); g.translate(w * H.slip[0] * slip, H.y + H.slip[1] * slip); g.rotate(S.hr + w * H.slip[2] * slip); g.translate(0, -H.y); paint(g, id, { key: S.kh, dir: q.dir, m: 0, t: 0, mode: 'look', only: H.only }); g.restore(); }
  const beat = t => { const f = TAU / 18; return floor(((num(t) % f) + f) % f / f * 12) / 12 * f; };

  // Everything there is to say about one owner in one picture.
  function star(g, run, o, still, paint, id, q) {
    const W = WHO[id], F = run.floor, dir = num(q.dir), l = look(dir), side = l.face === 'side', w = l.flip ? -1 : 1, c = side ? 5 * w : 0, out = num(o.dizzy), chase = o.mode === 'chase', hush = o.shush && out > 0, faint = id === 'soapstar' && chase && o.pause > 0 && !(out > 0), idea = id === 'novelist' && o.whim === 'write' && o.pause > 0 && o.idea > 3.5 && !(out > 0), lost = chase && !(q.m > 0.15) && !(o.pause > 0) && !(out > 0) && !!run.power && run.power.id === 'fade', e = clamp(1 - num(o.pause), 0, 1);
    if (still) { // the most telling moment of each, and nothing moves
      if (faint) { g.save(); g.rotate(-w * 0.24); paint(g, id, { ...q, act: 'swoon', n: 4, m: 0, t: 0 }); weep(g, 0.66, c, -45, l.face === 'up'); g.restore(); return; }
      if (out > 0 && !hush) { g.save(); g.rotate(w * 0.08); if (id === 'weatherman') { g.translate(0, 2); paint(g, id, { ...q, act: 'dizzy', n: 0, m: 0, t: 0 }); g.translate(w * 12, -51); paint(g, id, brolly(o, w, 5)); } else paint(g, id, { ...q, act: 'dizzy', n: 0, m: 0, t: 0 }); g.restore(); return; }
      if (lost) { if (id === 'novelist' || id === 'professor') return paint(g, id, { ...q, mode: 'look', m: 0 }); g.save(); if (id === 'weatherman') { g.translate(0, -6); g.save(); g.translate(w * 12, -43); paint(g, id, brolly(o, w, 2)); g.restore(); } paint(g, id, { ...q, act: 'lost', m: 0, t: 0 }); g.restore(); return; }
      return paint(g, id, q);
    }
    const S = tick(run, o, num(q.t), id), now = S.clock, fine = rich(), ax = num(S.ax), ay = num(S.ay); let rot = ax * W.lean, sq = 0.05 * abs(ay) - 0.03 * ay, k = S.k, tall = 1, hop = 0, x = 0, opt = q, slip = 0, tears = 0; const b = beat(q.t);
    const uT = (now - S.turn) / T.turn, thin = uT >= 0 && uT < 1 ? 0.78 + 0.22 * uT * (2 - uT) : 1, uG = now - S.go; if (uG >= 0 && uG < T.go) sq += key(GOQ, uG);
    const uB = now - S.bed; if (o.mode === 'sleep') { if (!(uB >= 0 && uB < T.bed)) return paint(g, id, q); return bed(g, S, W, id, q, paint, uB, w); }
    if (hush) { const u = now - S.hit, back = clamp(1 - out / 0.25, 0, 1); g.save(); const z = 0.06 * min(1, u / 0.12) * (1 - back) + 0.09 * max(0, 1 - abs(u - 0.09) / 0.09); g.scale(1 + z * 0.7, 1 - z); paint(g, id, q); g.restore(); return; }
    if (o.mode === 'wake') { // hopping mad, then down for the spring
      const left = num(o.wait, 1), p = (b * 18 / TAU), h = min(p, 1 - p); sq = h < 0.17 ? 0.13 * (1 - h / 0.17) : -0.05; let r = q; if (left < 0.13) { r = { ...q, t: 0 }; sq = 0.17 * (1 - left / 0.13) + 0.04; } g.save(); g.scale(1 + sq * 0.8, 1 - sq); paint(g, id, r); g.restore(); return;
    }
    if (id === 'weatherman') return float(g, S, W, o, q, paint, w, side, { lost, out, uG, thin, fine });
    const d = o.shout0 && chase && S.m ? num(o.shout, 9) : 9, call = d < 0.16 ? -d : d <= T.shout && d > T.shout - 0.38 ? T.shout - d : -9; // the rules count down to every shout, so the breath comes first
    if (faint) {
      const back = key(ROT, e); let n = 0; while (n < 6 && e >= SWOON[n]) n++; opt = { ...q, act: 'swoon', n, m: 0, t: 0 }; rot = rot * 0.25 - w * back; sq = key(SQ, e); k = S.k * 0.3 + w * key([0, -0.05, 0.1, -0.2, 0.27, 0.2, 0.42, -0.06, 0.5, 0.05, 0.58, -0.12, 0.72, 0, 0.8, 0.1, 0.92, -0.04, 1, 0], e); tall = 1 + key([0, 0, 0.08, -0.05, 0.18, 0.05, 0.34, -0.03, 0.5, 0.05, 0.57, -0.06, 0.7, 0.01, 1, 0], e); tears = e > 0.49 && e < 0.82 ? 1 : 0;
    } else if (out > 0) {
      const u = now - S.hit, end = clamp(out / 0.32, 0, 1), inn = min(1, max(0, u) / 0.16); if (out < 0.32) { opt = { ...q, mode: 'look', m: 0, t: 0 }; x = 0; k = sin((1 - end) * TAU * 1.0) * 0.16; sq = 0.05 * sin(end * PI); rot = 0; } else { opt = { ...q, act: 'dizzy', n: floor(now * 3) % 2, m: 0, t: 0 }; const s = now * 4; rot = (sin(s) * 0.12 + 0.3 * (S.vx || w * 0.5) * max(0, 1 - u / 0.2)) * inn; sq = 0.05 + 0.03 * sin(s * 2) + 0.13 * max(0, 1 - abs(u - 0.1) / 0.1); k = -sin(s - 0.9) * 0.13; slip = inn; }
    } else if (idea) { const n = e < 0.17 ? 0 : e < 0.86 ? 1 : 2; opt = { ...q, idea: true, act: 'idea', n, m: 0, t: n === 1 ? q.t : 0 }; sq = key(IDEAQ, e); rot = rot * 0.3 + w * key([0, 0.05, 0.1, -0.1, 0.25, 0.06, 0.82, 0.07, 0.95, 0.02, 1, 0.08], e); hop = 0; k = S.k * 0.5 + w * (e > 0.2 && e < 0.84 ? sin(e * 17) * 0.03 : 0); }
    else if (lost) { opt = id === 'novelist' || id === 'professor' ? { ...q, mode: 'look', m: 0 } : { ...q, act: 'lost', n: 0, m: 0, t: 0 }; rot = sin(now * 2.6) * 0.05; k = sin(now * 2.6 - 0.8) * 0.09; sq = 0.03; }
    else if (S.m) {
      if (call > -9) { sq += key(CALL, call); rot -= (side ? w : 0) * key(CALLR, call); tall += call > 0 ? 0.05 * max(0, 1 - call / 0.3) : 0; if (call > 0 && call < 0.34) opt = { ...q, loud: 1 }; }
      rot += id === 'professor' ? sin(b * 18) * 0.045 : 0; if (id === 'soapstar' && fine) tall += sin(b * 36 - 1.1) * 0.022; if (id === 'novelist' && fine) tall += sin(b * 36 - 1.1) * 0.018;
    }
    if (!fine) { k = 0; tall = 1; }
    if (fine) { if (S.cards.length) flutter(g, S, o); dust(g, S); }
    const H = W.hat, off = H && fine && !hush; if (off) opt = { ...opt, bare: 1 };
    g.save(); if (x) g.translate(x, 0); rot = clamp(rot, -0.42, 0.42); sq = clamp(sq, -0.16, 0.24); const lay = () => { g.rotate(rot); g.scale((1 + sq * 0.8) * thin, 1 - sq); }, one = () => { g.save(); lay(); paint(g, id, opt); g.restore(); };
    bend(g, W.neck * (1 - sq) * cos(rot), clamp(k, -0.36, 0.36), tall, one, off ? () => { g.save(); lay(); hat(g, paint, id, opt, S, H, w, slip, b); g.restore(); } : null); lay();
    if (tears && fine) { const ty = -45 - (e > 0.69 ? 0 : 1); weep(g, e, c, ty, l.face === 'up'); } g.restore();
  }

  // ---- the weather presenter goes where the umbrella goes
  const kb = new WeakMap(), brolly = (o, w, n) => { let k = kb.get(o); if (!k) kb.set(o, k = {}); return { key: k, dir: w < 0 ? PI : 0, m: 0, t: 0, mode: 'look', only: 'brolly', n }; };
  function float(g, S, W, o, q, paint, w, side, { lost, out, uG, thin, fine }) {
    const now = S.clock, id = 'weatherman', hx = w * (side ? 13 : 12), ax = num(S.ax), part = (n, x, y, r, z = 1, zy = z) => { g.save(); g.translate(x, y); g.rotate(r); if (z !== 1 || zy !== 1) g.scale(z, zy); paint(g, id, brolly(o, w, n)); g.restore(); };
    if (out > 0) { // down with a bump, and the umbrella shuts
      const u = now - S.hit, fall = clamp(u / 0.17, 0, 1), up = clamp(1 - out / 0.34, 0, 1), s = now * 4, h = 9 * (1 - fall * fall) + (up ? 7 * sin(min(1, up) * PI / 2) : 0) + (u > 0.17 && u < 0.36 ? 3.4 * sin((u - 0.17) / 0.19 * PI) : 0), sq = 0.17 * max(0, 1 - abs(u - 0.2) / 0.07) + 0.03 * sin(s * 2), r = up ? 0 : sin(s) * 0.11 * fall;
      if (fine) dust(g, S); g.save(); g.translate(0, 2 - h); g.rotate(r); g.scale(1 + sq * 0.8, 1 - sq); if (up) { part(0, hx, -43, 0, 0.6 + 0.4 * up, 0.5 + 0.5 * up + 0.2 * sin(up * PI)); paint(g, id, { ...q, act: 'lost', n: 0, m: 0, t: 0 }); } else { if (fall < 1) part(3, hx, -43, -w * 0.3 * fall); paint(g, id, { ...q, act: 'dizzy', n: floor(now * 3) % 2, m: 0, t: 0 }); if (fall === 1) part(5, w * 12 + (fine ? sin(s - 1) * 1.6 : 0), -50.5 - (u < 0.36 ? 5 * max(0, 1 - (u - 0.17) / 0.12) : 0), sin(s - 1) * 0.1 * w); } g.restore(); return;
    }
    const hard = now - S.hard, inside = hard >= 0 && hard < T.inside && fine, pop = hard - T.inside, p = S.ph, calm = lost ? 0.3 : 1; let h = 7 + 8 * key(HOP, p) * calm + 6 * S.high, n = p < 0.46 ? 1 : p < 0.72 ? 0 : 2, z = 1, zy = p < 0.14 ? 1 + 0.09 * sin(p / 0.14 * PI) : 1;
    if (lost) n = 2; if (inside) { n = hard < 0.06 || hard > T.inside - 0.06 ? 3 : 4; h -= 5 * sin(hard / T.inside * PI); } else if (pop >= 0 && pop < 0.3) { n = 1; z = 1 + 0.16 * sin(pop / 0.3 * PI * 2) * (1 - pop / 0.3); zy = z; h += 4 * sin(pop / 0.3 * PI); } if (uG >= 0 && uG < T.go) { h += 5 * sin(uG / T.go * PI) - 3 * max(0, 1 - uG / 0.1); zy *= 1 + 0.14 * sin(uG / T.go * PI); n = 1; }
    const d = o.shout0 && o.mode === 'chase' && S.m ? num(o.shout, 9) : 9, call = d < 0.16 ? -d : d <= T.shout && d > T.shout - 0.38 ? T.shout - d : -9, sq = (call > -9 ? key(CALL, call) * 0.8 : 0) + (p < 0.14 ? 0.05 * sin(p / 0.14 * PI) : p < 0.44 ? -0.045 * sin((p - 0.14) / 0.3 * PI) : 0), body = fine ? clamp(S.vx * 0.09 + ax * 0.2 - S.k * 0.5 + (inside ? sin(hard / T.inside * TAU * 1.5) * 0.09 : 0) + (lost ? sin(now * 2.4) * 0.04 : 0), -0.3, 0.3) : S.vx * 0.06, tilt = fine ? S.tilt + sin(now * 3.1) * 0.03 + (inside ? sin(hard / T.inside * TAU * 1.5) * 0.12 : 0) : S.vx * 0.13;
    if (fine) dust(g, S); g.save(); g.translate(clamp(body * 26, -3, 3), -max(1, h)); g.scale(thin, 1); part(n, hx, -43 - (p < 0.14 ? 2 * sin(p / 0.14 * PI) : 0), tilt, z, zy); g.translate(hx, -43); g.rotate(body); g.scale(1 + sq * 0.7, 1 - sq); g.translate(-hx, 43);
    paint(g, id, lost ? { ...q, act: 'lost', n: 0, m: 0, t: 0, high: undefined } : { ...q, act: 'fly', n: floor(S.legs * 8) % 8, m: 1, t: 0, high: undefined, ...(S.high > 0.5 ? { tuck: 1 } : {}), ...(call > 0 && call < 0.34 ? { loud: 1 } : {}) }); g.restore();
  }

  // ---- got it back: a small hop for joy, a yawn, and off
  function bed(g, S, W, id, q, paint, u, w) {
    const own = id === 'novelist' || id === 'professor', cloud = id === 'weatherman', drop = own ? 0.5 : 0.66, s = clamp((u - drop) / (T.bed - drop), 0, 1); g.save();
    if (u < drop) {
      const h = u < 0.3 ? 5 * abs(sin(u / 0.3 * PI)) : 0, land = 0.12 * max(0, 1 - abs(u - 0.32) / 0.06), y = u > 0.34 && !own, a = clamp((u - 0.34) / (drop - 0.34), 0, 1); let sq = land - (y ? 0.06 * sin(a * PI) : 0), r = own ? w * 0.5 * a * a : y ? -w * 0.07 * sin(a * PI) : 0;
      if (cloud) { g.translate(0, -h - 6 - 9 * a); g.save(); g.translate(w * (look(q.dir).face === 'side' ? 13 : 12), -43); g.rotate(-w * 0.1 * a); paint(g, id, brolly(q.key, w, a > 0.4 ? 2 : 0)); g.restore(); if (rich() && a > 0) { for (const [e, col] of [[1.2, INK], [0, '#e8f2f8']]) { g.fillStyle = col; for (const k of [-2, -1, 0, 1, 2]) { g.beginPath(); g.arc(k * (4 + 7 * a), 4 + 5 * a - (k % 2 ? 4 * a : 0), 1 + 9 * a + e, 0, TAU); g.fill(); } } } } else { g.translate(0, -h); g.rotate(r); }
      g.scale(1 + sq * 0.8, 1 - sq); paint(g, id, y ? { ...q, mode: 'look', act: 'yawn', n: 0, m: 0, t: 0 } : cloud ? { ...q, mode: 'look', act: 'glad', n: 0, m: 0, t: 0 } : { ...q, mode: 'look', m: 0, t: 0 }); g.restore(); return;
    }
    const z = key(cloud ? [0, 0.3, 0.3, -0.12, 0.62, 0.05, 1, 0] : [0, 0.2, 0.35, -0.05, 0.7, 0.03, 1, 0], s); g.scale(1 + z * (cloud ? -0.15 : 0.7), 1 - z); paint(g, id, q); g.restore();
  }

  const plain = o => o.pose || o.clap || o.tea || o.conga;
  // Every owner's picture passes through here. The twitch before the leap is slapstick.js's own, and is left as it is: only then does it ask for another mode than the owner's.
  function owned(run, o, still, paint, g, id, q) {
    if (!run || !run.floor || !o || !Object.hasOwn(WHO, id) || D.on === false || plain(o)) return was(run, o, still, paint, g, id, q);
    return was(run, o, still, (g, id, r) => r.mode === q.mode ? star(g, run, o, still, paint, id, r) : paint(g, id, r), g, id, q);
  }
  if (SL.TWITCH && SL.TWITCH.weatherman) SL.TWITCH.weatherman.under = g => { D.oval(g, 0, -28, 9.6, 6.6, INK); D.oval(g, 0, -28, 8.6, 6, '#2767a8'); }; // the waist, behind the kicking legs
  SL.owned = owned; root.StarsMoves = { owned, WHO, T, stateOf: o => all.get(o) || null };
})(typeof window !== 'undefined' ? window : globalThis);
