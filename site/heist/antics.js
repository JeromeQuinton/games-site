// How a thief carries themself: leaning into a heavy bag, lagging behind it at a turn or a stop, puffing, and skidding round tight corners. Looks only: reads a run, never changes it.
// The feet never leave run.x, run.y: the body is sheared, turned and squashed about them.
(function (root) {
  const TAU = Math.PI * 2, INK = '#1c1019', { sin, cos, abs, min, max, hypot } = Math, C = () => root.Core, clamp = (v, k) => max(-k, min(k, v)), bend = (a, b) => Math.atan2(sin(a - b), cos(a - b));
  const HEAVY = { from: 6, full: 24, lean: 0.17, back: 0.12, lag: 0.24, squash: 0.075 }, SKID = { turn: 70 * Math.PI / 180, secs: 0.27, lean: 0.27, cool: 5, straight: 0.6, mark: 1.5, dust: 0.6, most: 12, marks: 3 }, BREATH = 0.75, DROP = 0.55;
  // w: how quickly the body catches up. sway: how far it rolls, at rate rolls a second. hop: bounce in the step. mouth: height above the feet. puff: seconds between breaths.
  const WAYS = {
    magpie: { w: 8.5, sway: 1, rate: 1.2, hop: 0.2, mouth: 43, puff: 1 }, velvet: { w: 7.6, sway: 0.8, rate: 1, hop: 0, mouth: 50, puff: 1.2 }, pocket: { w: 9.4, sway: 1.3, rate: 1.45, hop: 0.4, mouth: 36, puff: 0.85 }, dapper: { w: 8, sway: 0.7, rate: 1.05, hop: 0.1, mouth: 46, puff: 1.2 },
    biscuit: { w: 10.5, sway: 1, rate: 1.7, hop: 1, mouth: 37, puff: 0.75 }, nan: { w: 6, sway: 1.2, rate: 0.75, hop: 0, mouth: 42, puff: 1.35 }, flourish: { w: 8.5, sway: 1.1, rate: 1.15, hop: 0.3, mouth: 46, puff: 1.1 }
  };
  const wayOf = who => WAYS[who] || WAYS.magpie, all = new WeakMap(), hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const load = run => run.load || [], doing = (run, id) => !!run.power && run.power.id === id, heft = run => doing(run, 'light') ? 0 : C().weight(load(run)), how = w => { const u = max(0, min(1, (w - HEAVY.from) / (HEAVY.full - HEAVY.from))); return u * (2 - u); };
  const free = run => !(run.gone || run.over || run.atStairs || run.leap || run.ride || run.posed || run.framed || run.wrapped > 0 || run.stun > 0 || doing(run, 'glide') || (run.look && run.look.h > 0.5) || load(run).some(l => l.kind === 'cake'));
  const fresh = (run, t) => ({ F: run.floor, t, clock: 0, h: how(heft(run)), lx: 0, ly: 0, vx: 0, vy: 0, amt: 0, going: 0, tired: 0, since: 9, kx: 0, ky: 0, face: run.dir || 0, phase: 0, past: [], head: run.dir || 0, straight: 0, ran: 0, cool: 0, skid: null, skids: 0, marks: [], dust: [], breath: [], drops: [], next: 0.4, drip: 1.2, puffs: 0 });
  const calm = S => { S.lx = S.ly = S.vx = S.vy = S.amt = S.going = S.tired = 0; S.since = 9; S.past.length = S.straight = S.ran = 0; S.skid = null; };

  // Once a frame, from the drawing time. Anything odd about the time only means a frame in which nothing happens.
  function tick(run, t, still, who) {
    if (still || (root.Feel && root.Feel.spare === false)) { all.delete(run); return null; }
    let S = all.get(run); if (!S || S.F !== run.floor) { all.set(run, S = fresh(run, t)); return S; }
    const gap = t - S.t; S.t = t; if (!(gap > 0)) { if (gap < 0) calm(S); return S; } if (gap > 0.25) calm(S);
    const dt = min(0.05, gap), A = wayOf(who); S.clock += dt; S.cool -= dt; S.since += dt;
    for (const [k, life] of [['marks', SKID.mark], ['dust', SKID.dust], ['breath', BREATH], ['drops', DROP]]) if (S[k].length && S.clock - S[k][0].at > life) S[k] = S[k].filter(p => S.clock - p.at <= life);
    if (!free(run)) { calm(S); S.face = run.dir || 0; return S; }
    S.h += (how(heft(run)) - S.h) * min(1, dt * 5); if (S.h < 0.004) S.h = 0;
    { const d = run.dir || 0; if (!((run.moving || 0) >= 0.85)) S.straight = 0; else if (abs(bend(d, S.head)) > 0.35) { if (S.straight > 0.15) S.ran = S.straight; S.straight = 0; S.head = d; } else { S.straight += dt; S.head += bend(d, S.head) * min(1, dt * 6); } } // how long the last straight run was
    heavy(S, run, dt, A); skid(S, run, t, gap); if (S.skid && S.clock - S.skid.at > SKID.secs) S.skid = null; return S;
  }
  function heavy(S, run, dt, A) {
    const m = run.moving || 0, on = m > 0.5, dir = run.dir || 0, h = S.h, ux = cos(dir), uy = sin(dir), was = S.going;
    const kick = () => { S.since = 0; S.kx = -ux; S.ky = -uy; S.face = dir; };
    if (on) { S.going += dt; S.tired = min(2.2, S.tired + dt * 1.5); if (abs(bend(dir, S.face)) > 0.85 && S.since > 0.45) kick(); } else { if (was > 0.3) kick(); S.going = 0; S.tired = max(0, S.tired - dt); }
    S.face += bend(dir, S.face) * min(1, dt * 5); S.amt += ((on ? m : 0) - S.amt) * min(1, dt * 7);
    if (!h) { S.lx = S.ly = S.vx = S.vy = 0; return; }
    const late = S.since < HEAVY.lag, k = h * (late ? HEAVY.back : on ? HEAVY.lean * m : 0), tx = (late ? S.kx : ux) * k, ty = (late ? S.ky : uy) * k, w = A.w;
    S.vx += ((tx - S.lx) * w * w - S.vx * 0.78 * w) * dt; S.vy += ((ty - S.ly) * w * w - S.vy * 0.78 * w) * dt; S.lx += S.vx * dt; S.ly += S.vy * dt; S.phase = (S.phase + dt * A.rate * TAU * (on ? 1 : 0.4)) % (TAU * 2);
    if (h < 0.75 || S.tired < 0.7) return; const y = 6 - A.mouth, up = uy < -0.7, side = abs(ux) > 0.4 ? Math.sign(ux) : S.puffs % 2 ? 1 : -1;
    if ((S.next -= dt) <= 0) { S.next = A.puff; S.puffs++; S.breath.push({ at: S.clock, x: side * 18 + ux * 3, y: y + (up ? -3 : 0), way: side }); }
    if ((S.drip -= dt) <= 0) { S.drip = 1.7 + hash(run.seed % 997 + S.puffs * 3) * 1.6; S.drops.push({ at: S.clock, x: -side * 14, y: y - 11, way: -side }); }
  }
  // The real way they are going, from where they have been in the last quarter of a second.
  function skid(S, run, t, gap) {
    const P = S.past, l = P[P.length - 1]; if (gap > 0.1 || (l && hypot(run.x - l.x, run.y - l.y) > 30)) P.length = 0;
    P.push({ t, x: run.x, y: run.y }); while (P.length > 60 || (P.length > 2 && t - P[1].t > 0.24)) P.shift();
    if (S.cool > 0 || (run.moving || 0) < 0.85 || S.ran < SKID.straight || S.straight > 0.2 || t - P[0].t < 0.2) return;
    let b = P[0], c = b; for (const p of P) { if (t - p.t >= 0.145) b = p; if (t - p.t >= 0.045) c = p; }
    const a = P[0], full = 180 * (run.floor.fast || 1) * max(0.6, 1 / (1 + 0.02 * heft(run))), bx = b.x - a.x, by = b.y - a.y, cx = run.x - c.x, cy = run.y - c.y, before = hypot(bx, by), after = hypot(cx, cy);
    if (b === a || c === P[P.length - 1] || before / (b.t - a.t) < full * 0.8 || after / (t - c.t) < full * 0.6) return;
    const ox = bx / before, oy = by / before, nx = cx / after, ny = cy / after; if (ox * nx + oy * ny > cos(SKID.turn)) return;
    let at = b, far = -1; for (const p of P) { const d = (p.x - b.x) * (ox - nx) + (p.y - b.y) * (oy - ny); if (p.t >= b.t && d > far) { far = d; at = p; } } // the corner itself
    const q = hypot(ox - nx, oy - ny), lx = (ox - nx) / q, ly = (oy - ny) / q, n = ++S.skids, r = i => hash((run.seed || 0) % 997 + n * 13 + i * 1.7);
    S.cool = SKID.cool; S.skid = { at: S.clock, x: lx, y: ly }; S.marks.push({ at: S.clock, x: at.x, y: at.y + 6, ox, oy, nx, ny }); if (S.marks.length > SKID.marks) S.marks.shift();
    const many = min(3 + Math.floor(r(0) * 4), SKID.most - S.dust.length); for (let i = 0; i < many; i++) { const a = Math.atan2(ly, lx) + ((i + 0.5) / many - 0.5) * 2.5 + (r(i + 1) - 0.5) * 0.5, v = 42 + r(i + 9) * 46; S.dust.push({ at: S.clock, x: at.x + ox * 5, y: at.y + 6 + oy * 3, vx: cos(a) * v, vy: sin(a) * v * 0.75, r: 3.4 + r(i + 17) * 2.8 }); }
  }

  // The body about the feet, as [a, b, c, d] of a canvas transform, or null when they simply stand as drawn.
  function shape(run, who) {
    const S = all.get(run); if (!S || S.F !== run.floor || !free(run)) return null; const A = wayOf(who), h = S.h, k = S.skid ? sin(min(1, (S.clock - S.skid.at) / SKID.secs) * Math.PI) * SKID.lean : 0; if (!h && !k) return null;
    const u = (S.since - 0.32) / 0.3, q = h * (u > 0 && u < 1 ? sin(u * Math.PI) * HEAVY.squash : 0) - h * S.amt * A.hop * 0.045 * abs(sin(S.phase)), roll = sin(S.phase) * 0.05 * A.sway * h * S.amt;
    const x = clamp(S.lx + roll + (k ? S.skid.x * k : 0), 0.32), y = clamp(S.ly + (k ? S.skid.y * k : 0), 0.32), r = x * 0.3, s = x * 0.75, sx = 1 + q, sy = (1 - 0.34 * y) * (1 - q * 1.1), c = cos(r), z = sin(r);
    return [c * sx, z * sx, (-c * s - z) * sy, (c - z * s) * sy];
  }
  const lean = (g, run, t, still, who) => { const M = still ? null : shape(run, who); if (M) g.transform(M[0], M[1], M[2], M[3], 0, 0); };
  // Where a spot on the body, high above the feet, has gone: for anything pinned to the thief but drawn separately.
  const shift = (run, high, who) => { const M = shape(run, who); return M ? { x: -M[2] * high, y: high - M[3] * high } : { x: 0, y: 0 }; };

  // Skid marks, on the floor under everyone.
  function under(g, run, t, still, who) {
    const S = tick(run, t, still, who); if (!S) return; const now = S.clock;
    if (S.marks.length) { g.save(); g.lineCap = 'round'; for (const m of S.marks) { const u = (now - m.at) / SKID.mark, px = -m.oy * 4.2, py = m.ox * 4.2; g.globalAlpha = 0.42 * (1 - u) * min(1, u * 14); g.strokeStyle = INK; g.lineWidth = 3; for (const k of [-1, 1]) { const x = m.x + px * k, y = m.y + py * k; g.beginPath(); g.moveTo(x - m.ox * 17, y - m.oy * 17); g.quadraticCurveTo(x + m.ox * 3, y + m.oy * 3, x + m.ox * 3 + m.nx * 10, y + m.oy * 3 + m.ny * 10); g.stroke(); } } g.restore(); }
  }
  // Dust stays where it was kicked up, behind the thief. Breath and sweat go along with them, in front.
  function over(g, add, run) {
    const S = all.get(run); if (!S || S.F !== run.floor) return; const now = S.clock;
    if (S.dust.length) add(min(run.y - 0.02, S.dust[S.dust.length - 1].y), () => { g.save(); for (const p of S.dust) { const a = now - p.at, u = a / SKID.dust, e = 1 - (1 - u) ** 2, r = p.r * (0.7 + e * 0.9); puff(g, p.x + p.vx * SKID.dust * e * 0.7, p.y + p.vy * SKID.dust * e * 0.7 - e * 7, r, '#f3e6cf', 0.75 * (1 - u)); } g.restore(); });
    if (S.breath.length || S.drops.length) add(run.y + 0.02, () => { g.save(); g.translate(run.x, run.y);
      for (const p of S.breath) { const u = (now - p.at) / BREATH, e = 1 - (1 - u) ** 2, x = p.x + p.way * e * 10, y = p.y - e * 6, a = min(1, u * 8) * (1 - u) * 0.85; puff(g, x, y, 1.8 + e * 2.6, '#fff', a); puff(g, x - p.way * 4, y + 1.5, 1.2 + e * 1.4, '#fff', a); }
      for (const p of S.drops) { const a = now - p.at, x = p.x + p.way * a * 24, y = p.y - 34 * a + 130 * a * a; g.globalAlpha = min(1, (1 - a / DROP) * 3); g.beginPath(); g.moveTo(x, y - 4.6); g.bezierCurveTo(x + 4, y, x + 2.6, y + 3, x, y + 3); g.bezierCurveTo(x - 2.6, y + 3, x - 4, y, x, y - 4.6); g.fillStyle = '#9fdcf5'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); } g.restore(); });
  }
  function puff(g, x, y, r, c, a) { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.lineWidth = 0.9; g.globalAlpha = a * 0.55; g.strokeStyle = INK; g.stroke(); }

  const api = { tick, under, over, lean, shape, shift, stateOf: run => all.get(run) || null, WAYS, HEAVY, SKID }; root.Antics = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
