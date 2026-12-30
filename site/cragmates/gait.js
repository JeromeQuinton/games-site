// Critters in motion: how each one climbs, bites, slips, turns, hangs, leaps and falls. Drawing only: it reads the critter and the clock, and writes to neither.
// Everything follows the clock of the rules (g.time), so a pause, a slam that stops the fight and a faster fight all look right by themselves.
(function (root) {
const C = root.Carved, { W, H } = root.Scene, TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, sign } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mid = (a, b, u) => a + (b - a) * u, soft = u => u * u * (3 - 2 * u);
let calm = false;

// ---------- one row for each kind ----------
// grip: how far a planted hand travels past the body before it lets go. duty: the share of the time it holds on. order: which limbs move together. lift: how far a free hand swings out.
// bob, snap: how far each pull heaves the body, and how much of the time that takes. sway, lean: towards the hand that holds. twist: how much head and tail (or ears, or horns) trail. long: how much it stretches.
// bite: [lunge, rear, tilt, squash (+ stretches at the bite, - crumples like a butt), wind-up in seconds (at most .28, or it runs into the last recoil), shake].
// fall: [turns, curl, flail, how fast it flails, trail].
const K = {
  n: { grip: 13, duty: .56, order: 'trot', lift: 3, bob: 1.5, snap: .4, sway: 1.8, lean: .09, twist: .05, long: .04, bite: [7, 3, .1, .1, .2, 0], fall: [7.5, 0, .55, 30, .22] },
  s: { grip: 16, duty: .5, order: 'trot', lift: 3, bob: 1, snap: .5, sway: 2.2, lean: .2, twist: -.42, long: .05, bite: [6.5, 3, .24, .14, .16, 0], fall: [10, 0, .4, 24, .5] },
  h: { grip: 15, duty: .62, order: 'heave', lift: 3, bob: 3.2, snap: .34, sway: .8, lean: .03, twist: .03, long: .11, bite: [6, 4, .04, .2, .28, 0], fall: [5.5, .85, .12, 12, .05] },
  r: { grip: 16, duty: .66, order: 'trot', lift: 5, bob: 2.6, snap: .24, sway: 3, lean: .11, twist: .04, long: .05, bite: [9, 5, .13, -.18, .28, 0], fall: [3.6, .1, .4, 15, .1] },
  d: { grip: 13, duty: .6, order: 'trot', lift: 3, bob: 1.8, snap: .45, sway: 2.2, lean: .07, twist: .17, long: .06, bite: [5, 3, .08, .08, .2, 0], fall: [4, 0, .4, 20, .32] },
  j: { grip: 15, duty: .5, order: 'hop', lift: 4, bob: 5, snap: .36, sway: 0, lean: .03, twist: .03, long: .15, bite: [6.5, 4, .06, .16, .22, 0], fall: [9, .3, .25, 18, .2] },
  p: { grip: 11, duty: .56, order: 'trot', lift: 2, bob: 1.6, snap: .5, sway: 3.6, lean: .3, twist: 0, long: .06, bite: [7, 2, .3, -.2, .26, 0], fall: [12, .4, .2, 20, 0] },
  i: { grip: 13, duty: .68, order: 'trot', lift: 3, bob: 1.8, snap: .16, sway: 1.4, lean: .06, twist: 0, long: .02, bite: [8, 3, .16, -.06, .24, 0], fall: [5, .1, .3, 22, 0] },
  x: { grip: 10, duty: .5, order: 'trot', lift: 2, bob: 1.4, snap: .3, sway: 1.6, lean: .16, twist: 0, long: .04, bite: [8, 3, .2, .1, .16, 0], fall: [14, 0, .4, 34, 0] },
  f: { grip: 13, duty: .54, order: 'trot', lift: 4, bob: 2.2, snap: .3, sway: 1.6, lean: -.1, twist: .08, long: .07, bite: [7, 3, .12, -.12, .24, .5], fall: [15, 0, .3, 30, .1] },
  o: { grip: 13, duty: .6, order: 'trot', lift: 4, bob: 1.8, snap: .26, sway: 1.8, lean: .08, twist: .04, long: .05, shake: .75, bite: [8, 4, .1, -.14, .28, 1.4], fall: [6, 0, .7, 36, .15] },
  t: { grip: 15, duty: .6, order: 'trot', lift: 4, bob: 1.4, snap: .5, sway: 4.2, lean: .2, twist: -.08, long: .05, bite: [7, 3, .26, .08, .24, 0], fall: [5, 0, .45, 14, .2] },
  c: { grip: 15, duty: .62, order: 'trot', lift: 4, bob: 2, snap: .3, sway: 1.8, lean: .07, twist: .08, long: .08, bite: [6, 3, .14, .1, .2, 0], fall: [5.5, .1, .5, 24, .2] },
  q: { grip: 15, duty: .58, order: 'trot', lift: 4, bob: 2, snap: .34, sway: 3, lean: .13, twist: .05, long: .05, bite: [7, 3, .12, -.1, .24, 0], fall: [4.5, 0, .5, 24, .1] },
  l: { grip: 14, duty: .58, order: 'trot', lift: 4, bob: 2, snap: .36, sway: 2, lean: .06, twist: .05, long: .06, bite: [7, 3, .1, .1, .22, 0], fall: [6.5, 0, .55, 28, .2] },
  u: { grip: 15, duty: .66, order: 'trot', lift: 4, bob: 2.6, snap: .26, sway: 2.4, lean: .06, twist: .03, long: .05, bite: [8, 4, .1, -.12, .28, 0], fall: [4, .1, .5, 16, .1] },
  B: { grip: 19, duty: .74, order: 'wave', lift: 5, bob: 4.4, snap: .2, sway: 2, lean: .03, twist: .02, long: .08, bite: [9, 5, .06, -.1, .28, 0], fall: [1.9, .15, .3, 9, .04] },
  Z: { grip: 17, duty: .68, order: 'trot', lift: 5, bob: 2, snap: .2, sway: 3.4, lean: .075, twist: 0, long: .03, bite: [9, 5, .1, -.13, .28, .7], fall: [2.5, .1, .3, 12, .03] },
  Y: { grip: 19, duty: .7, order: 'trot', lift: 6, bob: 2.4, snap: .4, sway: 5.4, lean: .14, twist: .04, long: .04, bite: [9, 5, .08, -.12, .28, 0], fall: [1.6, 0, .4, 10, .06] },
  W: { grip: 16, duty: .62, order: 'creep', lift: 7, bob: 1, snap: .5, sway: 1, lean: .02, twist: .09, long: .02, bite: [7.4, 4, .07, .06, .28, 0], fall: [2.2, .25, .4, 12, .08] },
  m: { grip: 12, duty: .5, order: 'trot', lift: 0, bob: 2.4, snap: .5, sway: 0, lean: 0, twist: .06, long: .03, bite: [0, 0, 0, 0, .2, 0], fall: [0, 0, 0, 0, .1] }
};
// Where in the round a limb starts: i counts pairs from the top, and "right" is the side.
const START = {
  trot: (i, right) => (i + right) % 2 * .5,
  heave: (i, right) => (i ? .5 : 0) + right * .1,      // both hands reach, then both feet follow
  hop: i => i ? .1 : 0,
  wave: (i, right) => right * .5 + i * .25,            // one paw at a time
  creep: (i, right) => right * .5 + i * .22
}, ONE = { heave: 1, hop: 1 };                          // these pull once a round; the rest pull twice

// ---------- what each critter is doing ----------
// One small record for each critter, made once and forgotten with it. The pose handed to the painters is always the same object.
const folk = new WeakMap(), P = { k: K.n, o: null, a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, sx: 0, sy: 0, turn: 0, z: 1, hx: 0, hy: -1, tx: 0, ty: 0, size: 1, wing: [0, 0, 0, 0], swing: 0, late: 0, q: 1, live: 1, t: 0, gait: 1, free: false };
const fresh = (k, t) => ({ t, x: k.x, y: k.y, clock: k.id * 1.7, step: k.id * .381966 % 1, turn: 0, want: 0, spin: 0, rate: 0, hx: 0, hy: -1, vx: 0, vy: 0, wx: 0, wy: 0, go: 1, bite: 0, cling: 0, side: k.id % 2 ? 1 : -1, wait: k.wait, since: 9, slip: 0, held: 0, leap: 0, push: 0, thread: 0, fall: 0, aim: 0, ox: 0, oy: 0, ux: 0, uy: 0, rise: 0, quiet: calm ? 1 : 0 });
const toward = (v, to, dt, r) => v + (to - v) * (1 - Math.exp(-dt * r));
const next = (g, k) => (g.cells[Math.floor(k.y + .2) + 1] || [])[Math.round(k.x)];
// Seconds until this critter's next bite lands, or 9 if none is coming.
function due(g, k, R) {
  if (k.fall || k.rush || k.slip > 0 || k.held > 0 || k.push || k.leap > 0) return 9; if (k.biting) return max(0, k.wait); const T = R.CRITTERS[k.type]; if (T.fly || k.to !== null) return 9;
  const q = next(g, k); if (!q || !(q.stone ? T.ram || k.type === 'n' && g.dares.includes('eat') : q.mate)) return 9; return (Math.floor(k.y + .2) + .8 - k.y) / (k.speed * (k.slow ? .45 : 1) * (k.clay > 0 ? root.Gear.STICK : 1)) + max(0, k.wait);
}
// -1 is reared right back, 1 is the moment of the bite. "left" is the time until it lands and "since" the time from the last one.
function jaw(left, since, wind) {
  if (since < .22) { const u = since / .22; return cos(u * 1.571) * (1 - u * .4); }
  if (left >= wind) return 0; const snap = min(.1, wind * .4); if (left > snap) return -soft(clamp((wind - left) / (wind - snap) * 1.3, 0, 1)); const u = 1 - left / snap; return -1 + 2 * u * u;
}
function move(g, k, R, z, o, dt) {
  const T = K[k.type] || K.n, f = k.fall, dx = (k.x - o.x) * W, dy = (o.y - k.y) * H, vx = f ? f.dx * W : clamp(dx / dt, -420, 420), vy = f ? -f.v * H : clamp(dy / dt, -420, 420); o.t = g.time; o.x = k.x; o.y = k.y; o.clock += dt;
  const slip = !f && k.slip > 0, push = !f && !slip && !!k.push, held = !f && !slip && !push && k.held > 0, leap = !f && !slip && !push && !held && k.leap > 0, fly = k.type === 'm', turning = !f && !slip && !push && k.to !== null, thread = slip && k.snapped && !k.boss, going = !f && !slip && !push && !held && !leap && !k.biting;
  o.quiet = toward(o.quiet, calm ? 1 : 0, dt, 9); o.fall = toward(o.fall, f ? 1 : 0, dt, 16); o.slip = toward(o.slip, slip && !thread ? 1 : 0, dt, slip ? 18 : 11); o.thread = toward(o.thread, thread ? 1 : 0, dt, thread ? 14 : 7); o.push = toward(o.push, push ? 1 : 0, dt, push ? 20 : 10); o.held = toward(o.held, held ? 1 : 0, dt, 12); o.leap = toward(o.leap, leap ? 1 : 0, dt, leap ? 16 : 11); o.rise = toward(o.rise, leap ? 1 : 0, dt, 16); o.aim = toward(o.aim, k.aim != null ? 1 : 0, dt, 6);
  // A change of speed throws the body on for a moment, and it springs back.
  { const kx = clamp((o.vx - vx) * .2, -70, 70), ky = clamp((o.vy - vy) * .2, -80, 80); o.vx = vx; o.vy = vy; if (!f && !calm) { o.ux += kx; o.uy += ky; } for (let left = dt; left > 0; left -= .016) { const s = min(.016, left); o.ux -= (o.ox * 420 + o.ux * 17) * s; o.uy -= (o.oy * 420 + o.uy * 17) * s; o.ox += o.ux * s; o.oy += o.uy * s; } }
  // Falling keeps whatever turn it began with, and picks up its spin from there.
  const was = o.turn; if (f) { const way = sign(f.dx) || o.side; o.rate = toward(o.rate, calm ? 0 : way * T.fall[0] * (.7 + min(.6, abs(f.dx) * .6)), dt, 12); o.spin += o.rate * dt; if (calm) o.spin = toward(o.spin, way * .35, dt, 5); else if (fly) o.spin = toward(o.spin, sin(o.clock * 9) * .75, dt, 9); } else { o.want = toward(o.want, turning ? sign(k.to - k.x) * .82 : fly ? clamp(vx / W * .34, -.3, .3) : push ? clamp(-vx / 420, -1, 1) * .46 : 0, dt, fly ? 6 : 20); o.turn = toward(o.turn, o.want, dt, 16); }   // eased twice, so it neither starts nor stops with a jerk
  { const s = max(300, hypot(vx, vy)); o.wx = toward(o.wx, -vx / s, dt, 16); o.wy = toward(o.wy, -vy / s, dt, 16); }
  // The round of the limbs is measured in distance, not in time, which is what keeps a planted hand still on the wall.
  const far = hypot(dx, dy) / z; o.go = toward(o.go, going && far > .001 ? 1 : 0, dt, 12); if (going) { const round = max(T.grip / T.duty, far / dt / 4.6); o.step = (o.step + min(.4, (far + abs(o.turn - was) * 5) / round)) % 1; if (far > .001) { const l = hypot(dx, dy); o.hx = toward(o.hx, dx / l, dt, 14); o.hy = toward(o.hy, dy / l, dt, 14); } }
  const left = calm ? 9 : due(g, k, R), wind = T.bite[4]; if (k.biting && k.wait > o.wait + .1) { o.since = 0; o.side = -o.side; } else o.since += dt; o.wait = k.wait; const on = left < wind || o.since < .22;
  o.bite = on && !(f || slip || push || held || leap) ? jaw(left, k.biting ? max(0, .5 - k.wait) + (o.since > .5 ? 9 : 0) : o.since, wind) : toward(o.bite, 0, dt, 14); o.cling = toward(o.cling, k.biting || left < .12 ? 1 : 0, dt, 12);
}
// Works out the pose of one critter for this picture and turns the canvas for it. Call it where the critter is, before it is drawn at size "z".
function pose(x, k, g, R, z) {
  let o = folk.get(k); if (!o) folk.set(k, o = fresh(k, g.time)); const dt = clamp(g.time - o.t, 0, .15); if (dt > 0) move(g, k, R, z, o, dt);
  const T = K[k.type] || K.n, q = 1 - o.quiet * .62, live = 1 - o.quiet, t = o.clock, [lunge, rear, tilt, crush, , shiver] = T.bite, still = (1 - o.fall) * (1 - o.slip) * (1 - o.thread) * (1 - o.held) * (1 - o.push) * (1 - o.leap), gait = still * o.go * (1 - o.cling) * (1 - o.aim * .5) * q, one = ONE[T.order], th = (o.step - T.duty / 2) * TAU;
  // the pull: up quickly, then a slower sag
  const p = (o.step * (one ? 1 : 2) + .1) % 1, w = p < T.snap ? p / T.snap * .5 : .5 + (p - T.snap) / (1 - T.snap) * .5, up = -cos(w * TAU), pull = sin(w * TAU), side = one ? 0 : cos(th), late = one ? 0 : cos(th - .9);
  const angle = o.turn + o.spin, C = cos(angle), S = sin(angle), tx = o.wx * C + o.wy * S, ty = o.wy * C - o.wx * S;   // the wind of its own fall, as the critter feels it
  let X = T.sway * side * gait, Y = -T.bob * up * gait, A = T.lean * side * gait, tw = T.twist * late * gait, long = T.long * pull * gait, wide = 0;
  const idle = still * (1 - o.go) * live; long += sin(t * 3.1) * .018 * idle;
  if (T.shake) { const n = T.shake * live * (1 - o.fall) * (1 - o.slip); X += sin(t * 51) * n; Y += sin(t * 43 + 1) * n * .5; }
  if (o.bite) { const b = o.bite * live; Y += b > 0 ? -lunge * b : -rear * b; A += o.side * tilt * b * (b > 0 ? 1 : .8); long += b > 0 ? crush * b : -abs(crush) * .7 * -b; tw += -o.side * T.twist * .6 * b; if (shiver && b < 0) X += sin(t * 60) * shiver * -b; }
  X += o.ox * live * .8; Y += o.oy * live * .8; tw += clamp(o.ox * .035, -.2, .2) * (T.twist ? 1 : .3) * live;
  if (o.slip > .01) { const n = o.slip; const r = T.fall[3] * .7; long += .15 * n * q; Y += 3 * n * q; A += sin(t * r) * (.07 + abs(T.lean) * .9) * n * live; tw += cos(t * r) * T.twist * .8 * n * live; X += sin(t * r + .8) * 2 * n * live; }
  if (o.thread > .01) { const n = o.thread * q; A += sin(t * 4.2) * .2 * n; X += sin(t * 4.2) * -4 * n; long += .05 * n; tw += cos(t * 4.2) * .08 * n; }
  if (o.held > .01) { const n = o.held * live, r = 7 + T.fall[3] * .3, h = sin(t * r), beat = .55 + .45 * sin(t * 2.7); A += h * .14 * n * beat; X += sin(t * r + .6) * 2 * n * beat; long -= .05 * n * h; tw += cos(t * r) * .06 * n * beat; }
  if (o.push > .01) { const n = o.push * q; tw += clamp(-tx, -1, 1) * .16 * n; long += .05 * n; }
  if (o.leap > .01) { const n = o.leap * q; long += .13 * n; Y -= 2 * n; }
  if (o.fall > .01) { const n = o.fall * live; tw += -tx * T.fall[4] * n; long += abs(ty) * T.fall[4] * .15 * n; A += sin(t * T.fall[3] * .5) * .07 * n * (1 - T.fall[1]); }
  if (k.type === 'm') wings(o, T, t, q, live, tx, ty); if (o.wing) Y += o.wing;
  // Any tilt is dear to paint. In a crowd (clear.js) an ordinary climber is one picture (crowd.js), so it stays upright and only its lunge, its slip and its fall are kept.
  const many = !!(root.Clear && root.Clear.on), act = max(o.fall, o.slip, o.thread, abs(o.bite)); o.full = toward(o.full || 0, many ? 1 : 0, dt, 9); if (o.full < .01) o.full = 0;
  const keep = k.boss ? 1 : 1 - o.full * (1 - clamp((act - .1) / .3, 0, 1)); X *= keep; Y *= keep; A *= keep; tw *= keep; long *= keep; wide *= keep; P.whole = act > .1;
  if (o.full && !k.boss) { const n = 1 - o.full, tilt = max(n, clamp(max(o.slip, o.thread) * 1.4 - .4, 0, 1)), tumble = 1 - o.fall * o.full; A *= tilt * tumble; tw *= tilt * tumble; long *= tumble; wide *= tumble; X *= tumble; Y *= tumble; if (o.full > .5 && o.fall > .9) P.whole = false; }   // a lunge thrusts without a tilt, and a fall only tumbles
  if (abs(A) < .008) A = 0; if (abs(tw) < .008) tw = 0;   // even a tilt nobody can see is painted the slow way
  // The middle of the critter never strays far, so it is where a finger expects it.
  const edge = 5.8 / max(1, z), reach = o.bite > 0 ? mid(edge, 9 / max(1, z), min(1, o.bite * 1.5)) : edge, ca = cos(A), sa = sin(A), sy = 1 + clamp(long, -.24, .26), sx = 1 - (sy - 1) * .6 + wide, hip = 11 * (k.boss ? 1.6 : 1);
  P.a = ca * sx; P.b = sa * sx; P.c = -(ca * tw + sa) * sy; P.d = (ca - sa * tw) * sy; P.e = -P.c * hip + X; P.f = hip - P.d * hip + Y; { const e = P.e, f = P.f, l = hypot(e, f); if (l > reach) { P.e = e / l * reach; P.f = f / l * reach; } }
  P.k = T; P.o = o; P.hx = o.hx * C + o.hy * S; P.hy = o.hy * C - o.hx * S; P.tx = tx; P.ty = ty; P.q = q; P.live = live; P.t = t; P.gait = max(0, 1 - o.cling - o.slip - o.thread - o.leap - o.push - o.fall); P.late = late * gait; P.swing = tw + A * .5; P.size = z;
  if (abs(angle) > (o.full > .5 && !k.fall && k.to === null && !k.boss ? .36 : .01)) x.rotate(angle); if (o.rise > .01) x.scale(1 + o.rise * .18, 1 + o.rise * .18); return P;
}
// A Duskwing's beat: down hard, up softly. The body rides against it. Falling, it rocks from side to side like a leaf with its wings blown up.
function wings(o, T, t, q, live, tx, ty) {
  const u = t * 2.1 % 1, down = u < .4, v = down ? soft(u / .4) : 1 - soft((u - .4) / .6), n = 1 - o.fall, stuck = max(o.held, o.slip, o.push) * .4;
  for (let i = 0; i < 2; i++) { const d = i ? 1 : -1, bank = clamp(o.turn * d * 1.1, -.3, .3); P.wing[i] = mid(clamp(1.02 - v * .46 * (1 - stuck) + bank * .5, .4, 1.15), .74 + sin(t * 18 + i * 3.1) * .2 * live, o.fall); P.wing[i + 2] = mid((v - .5) * .5 * q + bank * .3, clamp(-.7 - tx * d * .5, -1.1, .3) + sin(t * 27 + i * 3) * .16 * live, o.fall); }
  o.wing = (.5 - v) * T.bob * 1.6 * n * q;
}
// ---------- a limb ----------
// Where limb "i" on side "d" goes. x, y, a are its shoulder and turn at rest, as drawn for the right side, and fx, fy where its paw is when it isn't turned. The answer is left in P.sx, P.sy, P.turn and P.z (its length).
function limb(p, i, d, x, y, a, fx, fy) {
  const T = p.k, o = p.o, t = p.t, right = d > 0 ? 1 : 0, L = hypot(fx, fy), fa = fy ? atan2(fy, fx) : 0, ra = a + fa, hx = x + cos(ra) * L, hy = y + sin(ra) * L, bx = d * (p.a * d * x + p.c * y + p.e), by = p.b * d * x + p.d * y + p.f, top = ra < .1 && i < 2, live = p.live;
  // climbing: planted, or reaching on
  const s = (o.step + START[T.order](i, right)) % 1, R = T.grip, u = s / T.duty, v = (s - T.duty) / (1 - T.duty), free = s >= T.duty, e = free ? 1 - (1 - v) ** 2.2 * (1 + v * 1.2) : 0, along = free ? R * (.5 - e) : R * (u - .5), out = free ? sin(v * Math.PI) * T.lift : 0;
  p.free = free; let X = hx - d * p.hx * along + out, Y = hy - p.hy * along - out * .3, g = 1, n;
  if (o.cling > .01) { n = o.cling; const b = o.bite * live; X = mid(X, hx + (top ? 1 : 0), n); Y = mid(Y, hy + (top ? -3 + (b < 0 ? b * 4 : b * 2) : 2), n); }
  // The shoulder gives a little, hidden behind the body, and the arm does the rest.
  p.sx = bx + (X - hx) * .28 * p.gait; p.sy = by + (Y - hy) * .28 * p.gait; const mx = X - p.sx, my = Y - p.sy; let r = atan2(my, mx), l = hypot(mx, my) / L, cx, cy; g = 0;
  // Every other state is a direction and a length, so a limb always swings round to it and never folds up on the way.
  const wave = sin(t * T.fall[3] + i * 2.1 + right * 2.6) * live;
  if (o.slip > .01) { n = o.slip * mid(.5, 1, live); g = max(g, n); r = mid(r, (top ? -.95 : -.42) + wave * (.3 + T.fall[2] * .7), n); l = mid(l, 1.34, n); }
  if (o.thread > .01) { n = o.thread; g = max(g, n); if (top) { cx = (i ? 5 : 1.5) + 1.5 * right - bx; cy = -27 - 5 * right + i * 8 - by; r = mid(r, atan2(cy, cx), n); l = mid(l, hypot(cx, cy) / L, n); } else { r = mid(r, 1.15 + sin(t * 9 + right * 3.1 + i) * .35 * live, n); l = mid(l, 1, n); } }
  if (o.held > .01) { n = o.held; g = max(g, n); r = mid(r, ra * .6 + sin(t * 17 + i * 2.4 + right * 3.1) * .4 * live, n); l = mid(l, .92, n); }
  if (o.leap > .01) { n = o.leap; g = max(g, n); r = mid(r, top ? -1.2 : 1.25, n); l = mid(l, 1.15, n); }
  // Blown about, a limb streams away from where its owner is going, with a wave in it.
  if (o.push > .01) { n = o.push; g = max(g, n); cx = cos(ra) * .8 + d * p.tx * 1.1; cy = sin(ra) * .8 + p.ty * 1.1; r = mid(r, atan2(cy, max(.25, cx)) + wave * .25, n); l = mid(l, 1.12, n); }
  if (o.fall > .01) { n = o.fall; g = max(g, n); cx = cos(ra) * .85 + d * p.tx * .8; cy = sin(ra) * .85 + p.ty * .8; r = mid(r, atan2(cy, max(.12, cx)) + wave * T.fall[2], n); l = mid(l, mid(1.3, .5, T.fall[1] * live), n); }
  p.turn = r - fa; p.z = clamp(l, fy ? .86 : .62, fy ? 1.2 : 1.42);
  // What the arm can't reach or fold, the shoulder makes up, so that a planted hand really is planted.
  n = (l - p.z) * L * (1 - g); p.sx += cos(r) * n; p.sy += sin(r) * n;
}
root.Gait = {
  set calm(v) { calm = v; }, KINDS: K, pose, limb, jaw,
  // Draws a limb's picture where limb() says. A bent leg grows both ways, a straight one only gets longer.
  put(c, part, p, i, d, x, y, a, fx = part.grip, fy = 0) {
    limb(p, i, d, x, y, a, fx, fy); const { res } = C, q = C.picture(part, res), u = cos(p.turn) * p.z, v = sin(p.turn) * p.z, w = fy ? 1 : 1 / p.z;
    c.save(); c.transform(d * u, v, -d * v * w, u * w, d * p.sx, p.sy); c.drawImage(q.c, part.x + q.x / res, part.y + q.y / res, q.c.width / res, q.c.height / res); c.restore();
  },
  // Everything drawn between these two leans and stretches with the body.
  on(c, p) { c.save(); c.transform(p.a, p.b, p.c, p.d, p.e, p.f); }, off(c) { c.restore(); },
  state: k => folk.get(k)
};
})(globalThis);
