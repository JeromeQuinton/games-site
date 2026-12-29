// How a thief throws, leaps, lifts something heavy and arrives at the stairs. The rules have already acted when the first picture is drawn, so the wind-up is
// over within 70 ms and most of the acting is in what follows. Looks only: reads a run, never changes it. The feet stay at run.x, run.y, but for a hop on the stairs.
(function (root) {
  if (!root.Antics) return; // it builds on antics.js; without that, index.html has a plain stand-in
  const TAU = Math.PI * 2, INK = '#1c1019', CREAM = '#fff6e2', { sin, cos, abs, min, max, hypot, exp } = Math, A = root.Antics, C = () => root.Core, clamp = (v, a, b) => max(a, min(b, v)), num = v => Number.isFinite(v) ? v : 0;
  const LIMIT = { lean: 0.36, low: 0.74, high: 1.15, pull: 0.07 }, HEAVY = { from: 4, full: 9 }, NEAR = 70, HOT = 0.13;
  // amp: how big. pace: how long the follow-through takes. bend: how deep the knees go. wob, rate: how much and how fast they wobble under a weight. spring: bounce on landing.
  // after a throw: a 'bow', 'proud' (chest out), 'spill' (nearly over), 'boing' or 'fuss'. On the stairs: hops [how many, how high, how long each], then an end of the same kinds or 'curtsy'.
  const WAYS = {
    magpie: { amp: 1, pace: 1, bend: 1, wob: 1, rate: 13, spring: 1, after: '', hops: [1, 17, 0.36], end: 'boing' },
    velvet: { amp: 0.85, pace: 1.45, bend: 0.75, wob: 0.55, rate: 8, spring: 0.6, after: 'proud', hops: [1, 6, 0.33], end: 'curtsy' },
    pocket: { amp: 1.25, pace: 0.95, bend: 1.2, wob: 1.45, rate: 15, spring: 1.2, after: 'spill', hops: [2, 11, 0.24], end: 'boing' },
    dapper: { amp: 0.8, pace: 1, bend: 0.85, wob: 0.7, rate: 11, spring: 0.7, after: 'bow', hops: [1, 9, 0.32], end: 'bow' },
    biscuit: { amp: 1.15, pace: 0.85, bend: 1.1, wob: 1.1, rate: 18, spring: 1.7, after: 'boing', hops: [2, 20, 0.29], end: 'boing' },
    nan: { amp: 0.6, pace: 1.35, bend: 1.15, wob: 1.2, rate: 7, spring: 0.5, after: 'fuss', hops: [1, 5, 0.3], end: 'fuss' },
    flourish: { amp: 1.15, pace: 1.15, bend: 0.95, wob: 0.9, rate: 12, spring: 1, after: 'proud', hops: [1, 15, 0.4], end: 'proud' }
  };
  const wayOf = who => WAYS[who] || WAYS.magpie, all = new WeakMap(), power = (run, id) => !!run.power && run.power.id === id;
  // Anybody dressed, posed, carried along or balancing a cake is left as they are.
  const off = run => !!(run.gone || run.over || run.ride || run.posed || run.framed || run.wrapped > 0 || run.stun > 0 || (run.leap && run.leap.high) || power(run, 'glide') || !Array.isArray(run.load) || run.load.some(l => l && l.kind === 'cake'));
  // A line through [when, how much, when, how much...], eased at both ends of every stretch.
  const key = (K, a) => { if (a <= K[0]) return K[1]; for (let i = 2; i < K.length; i += 2) if (a < K[i]) { const u = (a - K[i - 2]) / (K[i] - K[i - 2]); return K[i - 1] + (K[i + 1] - K[i - 1]) * u * u * (3 - 2 * u); } return K[K.length - 1]; };
  const TOSS = [0, 0, 0.055, -0.13, 0.17, 0.26, 0.3, 0.14, 0.52, 0], TOSSQ = [0, 0, 0.05, 0.08, 0.15, -0.07, 0.3, 0.05, 0.52, 0], LIFTQ = [0, 0, 0.1, 0.09, 0.32, 0.17, 0.48, -0.08, 0.64, 0.035, 0.85, 0], LIFTL = [0, 0, 0.12, 0.07, 0.34, 0.09, 0.5, -0.05, 0.62, 0],
    LANDQ = [0, 0, 0.12, 0, 0.22, -0.065, 0.36, 0.04, 0.52, 0], LANDL = [0, 0.3, 0.08, 0.16, 0.24, -0.05, 0.44, 0], LEAPQ = [0, 0, 0.1, 0.07, 0.34, -0.14, 0.75, -0.03, 1, 0], SECS = { toss: 1.7, lift: 1.7, land: 0.8, top: 3 };

  // What they do once the action itself is over: added to o, u seconds after it began. d: 1 or -1, the way they were going.
  function finish(o, kind, u, d, A) {
    if (u <= 0) return; const p = A.pace;
    if (kind === 'bow') { const k = key([0, 0, 0.2, 1, 0.42, 1, 0.68, 0], u); o.x += d * 0.17 * k; o.sq += 0.07 * k; }
    else if (kind === 'proud') { const k = key([0, 0, 0.18, 1, 0.45, 1, 0.75, 0], u / p); o.x -= d * 0.11 * k; o.sq -= 0.045 * k; }
    else if (kind === 'curtsy') { const k = key([0, 0, 0.2, 1, 0.45, 1, 0.85, 0], u); o.x += d * 0.05 * k; o.sq += 0.13 * k; }
    else if (kind === 'spill') o.x += d * sin(u * 15) * 0.13 * exp(-u * 4.5);
    else if (kind === 'boing') o.sq += sin(u * 24) * 0.065 * exp(-u * 6) * min(1, A.spring);
    else if (kind === 'fuss') o.x += sin(u * 9) * 0.06 * exp(-u * 2.6);
  }
  // One action, a seconds in, added to o: x, y the lean, sq the squash, hop the height off the ground.
  const ACT = {
    toss(o, a, e, A) { const u = a < LIMIT.pull ? a : LIMIT.pull + (a - LIMIT.pull) / A.pace, k = key(TOSS, u) * A.amp; o.x += e.x * k; o.y += e.y * k; o.sq += key(TOSSQ, u) * A.amp; finish(o, A.after, a - 0.3 * A.pace, abs(e.x) > 0.3 ? Math.sign(e.x) : e.d, A); },
    lift(o, a, e, A) { const q = key(LIFTQ, a) * e.k; o.sq += q * (q > 0 ? A.bend : 1); o.x += e.x * key(LIFTL, a) * e.k; o.y += e.y * key(LIFTL, a) * e.k; const u = a - 0.42; if (u > 0) o.x += e.d * sin(u * A.rate) * 0.21 * A.wob * e.k * min(1, u * 8) * exp(-u * 3.1); },
    land(o, a, e, A) { o.sq += key(LANDQ, a) * A.spring; o.x += e.x * key(LANDL, a); if (A.spring > 1.5) finish(o, 'boing', a - 0.3, e.d, A); else if (A.after === 'fuss') finish(o, 'fuss', a - 0.2, e.d, A); },
    // A short skid with the heels dug in, then a hop that turns them round, and on to the end they like best.
    top(o, a, e, A) {
      const [n, high, secs] = A.hops, u = a - HOT, i = Math.floor(u / secs), s = key([0, 0, 0.05, 1, HOT, 0.8, HOT + 0.08, 0], a); o.x -= e.x * 0.17 * s; o.sq += 0.13 * s;
      if (u >= 0 && i < n) { const p = (u % secs) / secs, h = high * (1 - i * 0.28); o.hop += h * 4 * p * (1 - p); o.sq += -0.07 * sin(p * Math.PI) + (i || p > 0.5 ? 0.1 * max(0, 1 - min(p, 1 - p) * 7) : 0); }
      if (e.turn) { const w = key([0, 0, 1, 1], (u - secs * 0.12) / min(0.24, secs * 0.6)); e.round = w >= 0.5; o.wide = 0.5 + 0.5 * abs(cos(w * Math.PI)); } finish(o, A.end, u - n * secs, e.d, A);
    }
  };

  const fresh = (run, t, now) => ({ F: run.floor, t, now, clock: 0, on: 1, who: '', acts: [], n: num(run.load && run.load.length), last: run.load && run.load[run.load.length - 1], air: false, top: !!run.atStairs, busy: 0, eager: 0, crouch: 0, left: new Map(), way: { x: 0, y: 0 }, old: null, out: null, look: 0, jump: null });
  const begin = (S, kind, e) => { S.old = S.out && kind !== 'land' ? { ...S.out, at: S.clock } : null; S.acts = S.acts.filter(b => kind !== 'top' && b.kind !== kind && !(kind === 'toss' && b.kind === 'lift')); S.acts.push({ kind, at: S.clock, ...e }); };
  const side = run => cos(num(run.dir)) >= 0 ? 1 : -1;

  // Once a picture. t: the floor's own time, which stops with the game. now: the time of the picture, for the moment after the stairs are reached.
  function tick(run, t, view, who) {
    if (!run || !run.floor) return null; if (view && view.still) { all.delete(run); return null; }
    const now = num(view && view.now) || t; let S = all.get(run); if (!S || S.F !== run.floor) { all.set(run, S = fresh(run, t, now)); S.who = who; return S; } S.who = who;
    const gap = run.atStairs ? now - S.now : t - S.t, dt = gap > 0 ? min(0.05, gap) : 0; S.t = t; S.now = now; S.clock += dt; if (!run.atStairs && (gap > 0.25 || gap < 0)) { S.acts.length = 0; S.old = null; }
    const go = root.Feel && root.Feel.spare === false ? 0 : 1; S.on = clamp(S.on + (go ? dt : -dt) * 7, 0, 1);
    const L = Array.isArray(run.load) ? run.load : [], n = L.length, last = L[n - 1], F = run.floor, dir = num(run.dir), ux = cos(dir), uy = sin(dir), d = side(run);
    if (off(run)) { S.acts.length = 0; S.old = S.out = null; S.busy = S.eager = S.crouch = 0; S.n = n; S.last = last; S.air = !!run.leap; S.top = S.top || !!run.atStairs; return S; }
    if (go) {
      if (n > S.n && last !== S.last && last && last.w >= HEAVY.from && !run.leap) { const x = num(last.x) - run.x, y = num(last.y) - run.y, q = hypot(x, y) || 1; begin(S, 'lift', { x: q < 80 ? x / q : 0, y: q < 80 ? y / q : 0, d, k: 0.4 + 0.6 * min(1, (last.w - HEAVY.from) / (HEAVY.full - HEAVY.from)) }); }
      else if (n === S.n - 1 && S.last && last !== S.last) { const to = thrown(run, S.last); if (to) { const x = to.x - run.x, y = to.y - run.y, q = hypot(x, y) || 1; begin(S, 'toss', { x: x / q, y: y / q, d }); } }
      if (S.air && !run.leap && !run.atStairs) begin(S, 'land', { x: d, y: 0, d });
      if (run.atStairs && !S.top) begin(S, 'top', { x: ux, y: uy, d, turn: !(F.guest && F.guest.on), round: false });
    }
    S.n = n; S.last = last; S.air = !!run.leap; S.top = !!run.atStairs; if (S.acts.length) S.acts = S.acts.filter(b => S.clock - b.at < SECS[b.kind] || b.round); if (S.old && S.clock - S.old.at > 0.2) S.old = null;
    warn(run, S, F, dt); S.out = S.on > 0 && (S.acts.length || S.old || run.leap || S.busy + S.eager + S.crouch > 0.01) ? sum(run, S, wayOf(who)) : null; return S;
  }
  // Where the last thing in the bag went, if they threw it. Loot that is knocked out of their hands always lands nearer, or behind them.
  function thrown(run, l) {
    if (run.atStairs) return null; const F = run.floor, L = F.loot || [];
    for (let i = L.length - 1; i >= 0 && i > L.length - 5; i--) { const q = L[i]; if (q.from && q.kind === l.kind && q.v === l.v && q.cool > 0.45 && q.cool <= 0.7 && hypot(q.from.x - run.x, q.from.y - run.y) < 30) return q.x === q.from.x && q.y - q.from.y > 0 && q.y - q.from.y < 35 && !(sin(num(run.dir)) > 0.9) ? null : q; }
    if (l.kind !== 'china' || L.includes(l)) return null; const g = (F.guards || []).find(g => g.dizzy > 1.6 && hypot(g.x - run.x, g.y - run.y) < 150); return g || { x: run.x + cos(num(run.dir)), y: run.y + sin(num(run.dir)) };
  }
  // The three times the rules do give warning: standing at a safe, a switch or an alarm box while it opens, a leap that is about to come, and the last steps to the stairs.
  function warn(run, S, F, dt) {
    let busy = 0; for (const o of [F.safe, F.panel, F.sw]) if (o) { const was = S.left.get(o), x = num(o.x ?? o.at) - run.x, y = num(o.y) - run.y; if (was > o.left && !run.moving && hypot(x, y) < 34) { busy = 1; const q = hypot(x, y) || 1; S.way.x = x / q; S.way.y = y / q; } if (dt || was === undefined) S.left.set(o, o.left); else if (was > o.left) busy = 1; }
    if (dt) S.busy += (busy - S.busy) * min(1, dt * 7); const T = F.stairs, far = T && F.open && !run.leap && run.moving > 0.5 ? hypot(T.x - run.x, T.y + 10 - run.y) : 99, near = !run.atStairs && far < NEAR ? 1 - far / NEAR : 0; if (dt) S.eager += (near - S.eager) * min(1, dt * 12);
    let k = 0; if (!run.leap && !run.atStairs && run.moving >= 0.85 && run.stride > 0.45 && !(run.rest > 0.25)) { if (S.look-- <= 0) { const P = C().leapAhead && C().leapAhead(run, 46); S.jump = P ? P.a : null; S.look = 2; } if (S.jump) k = 1 - min(1, hypot(S.jump.x - run.x, S.jump.y - run.y) / 46); } else { S.look = 0; S.jump = null; } // looked for every third picture: it is the dearest thing here
    if (dt) S.crouch += (k - S.crouch) * min(1, dt * (run.leap ? 40 : 22));
  }
  function sum(run, S, W) {
    const o = { x: 0, y: 0, sq: 0, hop: 0, wide: 1 }, ux = cos(num(run.dir)), uy = sin(num(run.dir));
    for (const b of S.acts) ACT[b.kind](o, S.clock - b.at, b, W);
    if (run.leap) o.sq += key(LEAPQ, run.leap.t) * (0.55 + 0.45 * W.spring); if (S.crouch > 0.01) { o.sq += 0.085 * S.crouch * W.bend; o.x += ux * 0.05 * S.crouch; o.y += uy * 0.05 * S.crouch; }
    if (S.busy > 0.01) { const w = sin(S.clock * W.rate) * 0.012; o.x += (S.way.x * 0.09 + w) * S.busy; o.y += S.way.y * 0.09 * S.busy; o.sq += 0.07 * W.bend * S.busy; } if (S.eager > 0.01) { o.x += ux * 0.1 * S.eager * W.amp; o.y += uy * 0.1 * S.eager * W.amp; o.sq += 0.04 * S.eager; }
    if (S.old) { const f = S.old.from = S.old.from || { ...o }, k = (1 - (S.clock - S.old.at) / 0.2) ** 3; for (const i of ['x', 'y', 'sq', 'hop']) o[i] += (S.old[i] - f[i]) * k; } return o; // whatever they were doing before melts away
  }

  // The body about the feet as [a, b, c, d, hop], on top of the lean and squash that antics.js and the game have already given it, never past the limits; or null.
  function shape(run, who) {
    const S = all.get(run); if (!S || S.F !== run.floor || !S.out || off(run)) return null; const o = S.out, k = S.on; if (abs(o.x) + abs(o.y) + abs(o.sq) + o.hop < 0.002 && o.wide === 1) return null;
    const M = A.shape(run, who), was = M ? -M[2] / M[3] : 0, tall = (M ? M[3] : 1) * (1 - num(run.look && run.look.sq) * 0.24), x = clamp(was + o.x * k, -max(LIMIT.lean, abs(was)), max(LIMIT.lean, abs(was))) - was, y = clamp(o.y * k, -0.32, 0.32), q = clamp(o.sq * k, -0.2, 0.26);
    const r = x * 0.3, s = x * 0.75, sx = (1 + q * 0.9) * (1 + (o.wide - 1) * k), sy = clamp((1 - 0.34 * y) * (1 - q), min(1, LIMIT.low / tall), max(1, LIMIT.high / tall)), c = cos(r), z = sin(r); return [c * sx, z * sx, (-c * s - z) * sy, (c - z * s) * sy, o.hop * k];
  }
  const lean0 = A.lean, shift0 = A.shift, over0 = A.over, put = (g, M) => { if (M[4]) g.translate(0, -M[4]); g.transform(M[0], M[1], M[2], M[3], 0, 0); };
  A.lean = (g, run, t, still, who) => { const M = still ? null : shape(run, who); if (M) put(g, M); lean0(g, run, t, still, who); };
  A.shift = (run, high, who) => { const p = shift0(run, high, who), M = shape(run, who); if (!M) return p; const y = high - p.y; return { x: M[0] * p.x - M[2] * y, y: high - M[3] * y + M[1] * p.x - M[4] }; };
  A.over = (g, add, run) => { over0(g, add, run); arm(g, add, run); };

  // The arm that throws: swung low from behind and up, so it never crosses the face, with two strokes of air behind it. In the sleeve they are wearing, for a third of a second.
  const UP = { magpie: 73, velvet: 78, pocket: 66, dapper: 81, biscuit: 59, nan: 75, flourish: 74 }, PLAIN = ['#3b3290', '#fffaf0'];
  function arm(g, add, run) {
    const S = all.get(run), e = S && S.on > 0.5 && !run.leap && !run.atStairs && !power(run, 'fade') && !off(run) && S.acts.find(b => b.kind === 'toss'); if (!e) return; const a = S.clock - e.at, W = wayOf(S.who), secs = 0.26 + 0.08 * W.pace; if (a >= secs) return;
    add(run.y + 0.01, () => {
      const up = (UP[S.who] || 73) * 0.42, [sleeve, hand] = (root.Cake && root.Cake.sleeve && root.Cake.sleeve(S.who)) || PLAIN, end = 1.3 - max(0, -e.y) * 0.7 + max(0, e.y) * 0.5, swing = key([0, 4, 0.055, 4.35, 0.165, end, 0.24, end - 0.25, 0.4, end + 0.5], a), R = 21 * key([0, 0.8, 0.12, 1.12, 0.2, 1, secs, 0.45], a), flat = abs(e.x), k = abs(e.x) > 0.3 ? Math.sign(e.x) : e.d, sx = k * (2 + 6 * (1 - flat));
      const at = (w, r) => [sx + k * sin(w) * r * (0.35 + 0.65 * flat), -up - cos(w) * r], [x, y] = at(swing, R), [mx, my] = at(swing + 0.4, R * 0.55), M = shape(run, S.who); g.save(); g.translate(run.x, run.y + 6); if (M) put(g, M); g.globalAlpha = min(1, (secs - a) * 14) * S.on; g.lineCap = 'round';
      if (a > 0.06 && a < 0.27) { const fade = g.globalAlpha; g.strokeStyle = CREAM; for (const [r, long, w] of [[R + 5, 1.15, 2.6], [R - 3, 0.8, 1.8]]) { g.globalAlpha = fade * 0.6 * min(1, (0.27 - a) * 9); g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 6; i++) { const p = at(min(4.35, swing + 0.25 + long * i / 6), r); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } g.globalAlpha = fade; }
      for (const [c, w] of [[INK, 7], [sleeve, 4.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(sx, -up); g.quadraticCurveTo(mx, my, x, y); g.stroke(); } g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fillStyle = hand; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.restore();
    });
  }

  // On the stairs they stop running and turn to face you. Everywhere else, exactly what the run says.
  const arrived = run => { const S = run.atStairs && all.get(run); return (S && !off(run) && S.acts.find(b => b.kind === 'top')) || null; };
  const dir = run => { const e = arrived(run); return e && e.round ? Math.PI / 2 : run.dir; }, step = run => arrived(run) ? 0 : run.moving;
  root.Windup = { tick, shape, dir, step, stateOf: run => all.get(run) || null, WAYS, LIMIT, HEAVY }; if (typeof module !== 'undefined') module.exports = root.Windup;
})(typeof window === 'undefined' ? globalThis : window);
