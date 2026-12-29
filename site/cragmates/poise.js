// How each mate moves: it winds up when something comes in reach, strikes as the rules strike, and settles in its own way. In between it looks about and has a habit of its own.
// Drawing only. It reads the rules' clocks (wait, act, hurt) and never changes them, so a blow lands exactly when it always did. The pictures of a mate that isn't in a fight don't use it.
(function (root) {
const C = root.Carved, { P, RIG, set } = C, HIP = -8, NIP = .05, CROWD = 14, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = u => u * u * (3 - 2 * u), n = (f, a) => Math.sin(f) * a, face = s => s.blink ? 'shut' : '';
for (const k of ['tuffLegs', 'fernLegs', 'hareLegs', 'pipLegs', 'tollLegs', 'owlFeet', 'cinLegs', 'twiReel', 'thrLegs', 'lobBack', 'lobFoot', 'marLegs']) P[k].foot = true;   // these stay on the ledge while the rest leans: see "set" in carved.js

// "lead" is how long it winds up, "damp" how fast it comes to rest after a blow, "spring" how quickly it rocks while it does, and "heft" how little a bite moves it.
// "body" leans (a), shifts (x), squashes (w, h) and lifts (up) the mate. v goes from -1, wound up, to 1, struck. b and k are how far each of those has gone.
const WAYS = [
  { lead: .6, damp: 6, spring: 10, heft: .5, body(p, b, k) { p.a = k * .04 - b * .05; p.w = 1 - b * .05 + k * .12; p.h = 1 + b * .08 - k * .16; } },                              // Tuff heaves a boulder over its head and throws it down
  { lead: .22, damp: 11, spring: 18, heft: .55, body(p, b, k) { p.a = k * .13 - b * .08; p.x = k * 4 - b * 2; p.h = 1 - b * .05; } },                                                // Fern braces, then shoves with the shield
  { lead: .2, damp: 12, spring: 22, heft: 1.3, body(p, b, k) { p.a = k * .1 - b * .15; p.x = k * 2.5 - b * 2.5; p.h = 1 - b * .1 + k * .05; p.w = 1 + b * .05; } },                    // Pebble draws back with its ears flat and lets go
  { lead: .75, damp: 4.6, spring: 13, heft: 1.2, body(p, b, k) { p.h = 1 - b * .17 + k * .12; p.w = 1 + b * .11 - k * .07; p.up = k * 6; p.a = p.io * .09; } },                     // Pip sinks down, then pops up off its feet
  { lead: .6, damp: 2.3, spring: 10.5, heft: .7, body(p, b, k) { p.a = p.v * -.03; p.h = 1 - k * .04; } },                                                                             // Toll swings as a bell does, and goes on swinging
  { lead: .2, damp: 9, spring: 17, heft: .8, body(p, b, k) { p.a = p.side * (k * .13 - b * .08); p.h = 1 - b * .07 + k * .05; p.w = 1 + b * .04; } },                                // Cinder draws its fire in and throws it over the rim
  { lead: .95, damp: 4.2, spring: 9, heft: 1.2, body(p, b, k) { p.a = k * .17 - b * .12; p.x = k * 3 - b * 2; } },                                                                       // Twine swings a loop overhead, throws, then hauls
  { lead: .3, damp: 9, spring: 20, heft: .8, body(p, b, k) { p.h = 1 + b * .05 - k * .12; p.w = 1 - b * .03 + k * .07; } },                                                          // Thrum lifts both sticks
  { lead: .5, damp: 4.6, spring: 9, heft: .7, body(p, b, k) { p.a = -k * .1 - b * .09; p.h = 1 - b * .16 + k * .05; p.w = 1 + b * .08; } },                                         // Lob squats, then leans back behind the boot
  { lead: .55, damp: 6, spring: 9, heft: .5, body(p, b, k) { p.x = k * 6 - b * 4; p.a = k * .08; p.h = 1 - b * .08; } },                                                               // Marl pulls into its shell and butts the rock away
  { lead: .65, damp: 3.4, spring: 7.5, heft: 1, body(p, b, k) { p.a = k * .15 - b * .12 + p.io * .05; p.h = 1 + b * .05 - k * .04; } }];                                                   // Glimmer puffs up, then leans out with the lamp

const been = new WeakMap(), spots = new Map(), turning = new WeakMap(), p = { v: 0, a: 0, x: 0, w: 1, h: 1, up: 0, hip: HIP, id: 0, io: 0, eye: 0, side: 1, spin: 0, lift: 0, head: 0 }, s = { walk: 0, go: 0, rise: 0, air: false, blink: false, sway: 0, p, face: 1 };
// What a mate would strike if its turn came now, picked in the same order as the rules pick (core.js, matesAct), so it looks where it is about to hit. "E" is how much further it sees than it reaches.
// "way" is the side it will face. Those with work that never stops always have some.
let way = 0; const lit = k => k.mark > 0 ? 1 : 0;
function row(g, q, dir, E) { const R = root.Rules; let n = 0; for (let c = q.c; c >= 0 && c < R.COLS; c += dir) { const gap = !R.cell(g, c, q.r); for (const k of g.critters) if (!k.fall && k.type !== 'm' && Math.abs(k.x - c) < .5 && (gap ? k.y < q.r + .8 : k.y > q.r - .4 - E && k.y < q.r + .9)) n++; if (gap) break; } return n; }
const picked = [], wears = (g, k, id) => !!g.gear && g.gear[k] === id;   // gear.js
function sees(g, q, m, E = .4) {
  way = 0; const R = root.Rules, K = m.kind, top = m.level === 3, alt = top && m.path === 1; if (K === 3 || K === 7) return q;
  if (K === 9) { const a = row(g, q, -1, E), b = row(g, q, 1, E); way = a + b ? b >= a || top && !alt && b ? 1 : -1 : 0; return a + b ? q : null; }
  if (K === 5) for (const w of g.webs) if (w.hp > 0 && Math.hypot(w.c - q.c, w.r - q.r - .3) < 1.75) return q;
  if (K === 4 && wears(g, 4, 'sun')) { const near = o => Math.hypot(o.c - q.c, o.r - q.r) < R.reachOf(m, g); if (g.webs.some(w => w.hp > 0 && near(w)) || g.cells.some(l => l.some(o => o && o.mate && o.mate.ice > 0 && near(o)))) return q; }
  const far = K === 0 || K === 1 || K === 8 ? 0 : R.reachOf(m, g) + E, many = K === 2 ? alt ? 2 : m.level : K === 6 ? top && !alt ? 3 : Math.min(2, m.level) : (K === 8 || K === 10) && top && !alt ? 2 : 1; let first = null, last = null; picked.length = 0;
  for (let n = 0; n < many; n++) {
    let best = null, high = -Infinity;
    for (const k of g.critters) {
      if (k.fall || k.type === 'm' && (K === 0 || K === 8) || picked.includes(k)) continue; const x = Math.abs(k.x - q.c), y = k.y - q.r - .45;
      if (K === 1 ? !(k.biting && k.at === q || m.champ && !k.rush && Math.hypot(x, y) < R.CHAMPION.thorns || wears(g, 1, 'bramble') && !k.rush && k.type !== 'm' && Math.abs(x - 1) < .5 && Math.abs(k.y - q.r) < .5)
        : K === 0 ? !(y < 0 && x < .55 || (q.r < R.LOW || wears(g, 0, 'boots')) && x < 2.4 && y > -.85 - E && y < .45)
        : k.y <= (K === 5 ? -.5 : -.4) || (K === 8 ? x >= ((R.pairFor(8, q) || {}).id === 'hook' ? 2.2 : 1.2) + E * .5 || Math.abs(k.y - q.r) >= R.KICK + E * .5 : Math.hypot(x, y) >= far)
        || (K === 6 || K === 10) && k.rush || K === 6 && (k.push || !k.boss && x <= .5 || (R.cell(g, q.c, Math.floor(k.y + .2)) || {}).stone)) continue;
      const v = K === 2 ? lit(k) * 1e3 + (k.type === 'd' ? 200 : k.type === 'm' ? 100 : 0) + k.y : K === 5 ? lit(k) * 1e3 + k.y : K === 8 ? lit(k) * 1e3 + (k.biting ? 100 : 0) + k.y : K === 10 ? k.grip - lit(k) * 1e6 : k.y; if (v > high) { high = v; best = k; }
    }
    if (!best) break; first = first || best; last = best; picked.push(best);
  }
  if (last && K !== 0 && K !== 1 && K !== 4) way = K === 8 ? Math.sign(last.x - q.c) : last.x < q.c ? -1 : 1; return first;
}
// Works out how the mate on ledge "q" stands in this picture. The same two objects are filled in again for each mate.
function of(q, g, now, calm, shut, size = 1, Y = 0) {
  if (run !== g) { run = g; kept.clear(); }   // outfits can change between runs
  const m = q.mate, W = WAYS[m.kind]; let o = been.get(m); if (!o) been.set(m, o = { ready: 0, last: 0, act: m.act, wait: m.wait, time: g.time, rate: 1, face: m.face < 0 ? -1 : 1, side: m.face < 0 ? -1 : 1, at: now, clock: now, blow: -9, low: 0, turn: 0, eyed: -9, looked: -9, prey: null, way: 0, held: 0, full: 0 });
  const dt = clamp((now - o.at) / 1000, 0, .1), cold = m.ice > 0, lost = cold || m.dizzy > 0; o.at = now; { const at = spots.get(q.c * 8 + q.r) || {}; at.m = m; at.now = now; at.size = size; at.Y = Y; spots.set(q.c * 8 + q.r, at); }
  if (!cold) o.clock += dt * 1000; const t = o.clock / 1000, el = g.time - o.time;
  if (el > 0) { if (m.wait > o.wait + .05) { if (m.kind === 1) { if (o.on) o.blow = g.time; } } else if (m.wait > 0) o.rate = clamp((o.wait - m.wait) / el, .4, 5); if (m.act < o.act) o.turn = 1; o.act = m.act; o.wait = m.wait; o.time = g.time; }
  const act = m.kind === 1 ? g.time - o.blow : m.act, left = m.wait / o.rate, near = !lost && left < W.lead + .2 && !g.over;
  // looking round costs a little, so it looks every few pictures, and every picture once the blow is close
  if (!near) o.prey = null; else if (left < NIP * 2 || !(t - o.looked < .06)) { o.looked = t; o.prey = sees(g, q, m, 0) || sees(g, q, m); o.way = way; } const prey = o.prey, side = o.way; o.on = !!prey;
  o.ready += ((prey ? 1 : 0) - o.ready) * Math.min(1, dt * (prey ? 16 : 7)); if (prey && side && side !== o.side && t - o.eyed > (o.full > .5 ? 1 : .3)) { o.side = side; o.eyed = t; }
  // the blow itself: it lets go a twentieth of a second early if something is sure to be hit, so it is at full stretch as the blow lands. Then it rocks to rest
  const sure = !!prey && left < NIP && o.ready > .8 && act > .2 && (m.kind === 1 || !!sees(g, q, m, 0)); o.held = sure ? o.held + Math.max(0, el) : 0;   // if the blow doesn't come after all, it takes it back
  const loose = sure && o.held < .12, blow = act < NIP ? 1 : act < 2.5 ? Math.cos((act - NIP) * W.spring) * Math.exp(-(act - NIP) * W.damp) : 0, wind = act < NIP ? 0 : soft(clamp(1 - (left - NIP) / W.lead)) * o.ready * (left > 0 ? 1 : .8);
  const flinch = calm || cold ? 0 : m.hurt < .5 ? Math.exp(-m.hurt * 9) * Math.min(1, m.hurt * 40) : 0; let v = loose ? 1 : blow * (1 - wind) - wind - flinch * .5 * (1 - o.ready * .6); if (calm) v *= .4; v = o.last += clamp(clamp(v, -1.1, 1) - o.last, -dt * 42, dt * 42);   // never a jump, whatever happens in the fight
  // a habit of its own, every seven seconds or so, when nothing is near
  const T = 6.4 + m.kind * .41, u = (t + q.c * 2.3 + q.r * 1.7) % T, idle = calm || cold ? 0 : (1 - o.ready) * clamp(act - .8) * clamp(m.hurt - .6), env = u < 1.3 ? Math.sin(u / 1.3 * Math.PI) * idle : 0;
  p.v = v; p.id = env; p.io = Math.sin(u * 15) * env; p.side = o.side * (o.face < 0 ? -1 : 1); p.eye = calm ? 0 : clamp(Math.sin(t * .8 + q.c * 1.9 + q.r) * 3, -1, 1) * 1.1 * idle + 1.1 * o.ready; p.spin = t * 13; p.lift = loose ? 0 : wind; p.head = 0;
  p.a = p.x = p.up = 0; p.w = p.h = 1; W.body(p, Math.max(0, -v), Math.max(0, v));
  o.low += ((m.hp < m.max * .35 ? 1 : 0) - o.low) * Math.min(1, dt * 3); const tired = o.low * (1 - o.ready * .5), puff = calm || cold ? 0 : Math.sin(t * (2.6 + tired * 5)) * (.011 + tired * .016); p.h *= 1 + puff - tired * .06; p.w *= 1 - puff * .7; p.a += tired * .07 - flinch * .16 / (.4 + W.heft) * (W.heft > .9 ? 1.6 : 1);
  if (m.dizzy > 0 && !calm) { p.a += Math.sin(t * 6) * .13; p.x += Math.cos(t * 6) * 2; }
  p.a = Math.sign(p.a) * Math.max(0, Math.abs(p.a) - .018 - (root.Smooth.sharp < 2 ? .5 : .5 - .4 * clamp((Math.abs(v) - .25) / .25)) * (o.full = clamp(o.full + (g.critters.length >= CROWD ? dt : -dt))));   // a small tilt costs as much to paint as a large one, so a crowded wave keeps only the strikes, and a phone that is falling behind keeps none
  // turning round: quick, but never while it strikes
  const turns = m.kind === 2 || m.kind === 6 || m.kind > 7, want = turns ? o.side : m.face < 0 ? -1 : 1; if (o.turn || calm) { o.face = o.side = m.face < 0 ? -1 : 1; if (o.turn) o.eyed = t; o.turn = 0; } else o.face += clamp(want - o.face, -dt * 17, dt * 17); s.face = (o.face < 0 ? -1 : 1) * Math.max(.45, Math.abs(o.face));
  s.sway = calm ? now / 500 + q.c : t * 2 + q.c; s.blink = shut || !cold && (now / 1000 + q.c * 1.7 + q.r) % 3.4 < .13; s.go = s.walk = 0; s.air = false; s.top = m.level === 3 ? m.path : -1; s.back = clamp((act - .12) / .3); s.rise = Math.max(0, v);
  if (m.kind === 1) { s.air = true; s.rise = -v * .9 - env * 2.2; } if (m.kind === 2) { s.air = true; s.rise = v < 0 ? -v : -v * .5; } if (m.kind === 3) s.rise *= 2; if (m.kind === 4) { s.walk = Math.PI / 2; s.go = -v * 1.15 + p.io * .8; }
  // in a crowd a mate between blows is the old still picture, which is cheaper to paint
  s.p = o.full === 1 && Math.abs(v) < .07 && flinch < .07 && !(m.dizzy > 0) ? null : p; if (!s.p) { s.air = false; s.rise = s.go = s.walk = 0; }
  return s;
}

// ---------- each mate's own parts ----------
const still = { ...RIG }, MOVE = {
  0(c, s, p) { const b = n(s.sway, .7), w = Math.max(0, -p.v), k = Math.max(0, p.v), up = w * 27 - k * 5; set(c, P.tuffArm, -19 + w * 7 + k * 4, -12 + b - up, -.2 + w * .7); set(c, P.tuffLegs); set(c, P.tuffBody, 0, b, n(s.sway * .5, .02), 0, -6); set(c, P.tuffEyes, p.eye, b, 0, 0, 0, 1, 1, face(s)); if (w > .12 && s.top !== 1) { c.save(); c.translate(0, -30 - up * .95); c.rotate(w * .5); const z = Math.min(1, w * 1.8); c.scale(z, z); root.Props.rock(c, 13, 1); c.restore(); } set(c, P.tuffArm, 20 - w * 6 - k * 4 - p.id * 7, -10 + b * 1.4 - up - p.id * 25 + p.io * 2.5, .2 - w * .7 - p.id); },
  1(c, s, p) { const b = n(s.sway, .5), w = Math.max(0, -p.v), k = Math.max(0, p.v); set(c, P.fernCape, 0, b, n(s.sway, .06) + k * .4 - w * .15 + p.io * .1, -3, -27); set(c, P.fernLegs); set(c, P.fernBody, 0, b * .5); set(c, P.fernHead, 0, b, s.rise * -.08, 0, -26); set(c, P.fernEyes, p.eye, b, 0, 0, 0, 1, 1, face(s)); set(c, P.fernShield, k * 10 - w * 3, b * .7 - w * 5 - k * 6 + p.id * 2.5, k * .16 - w * .1 + p.id * .16, 11, -16); },
  2(c, s, p) { const e = s.rise, b = n(s.sway, .6), w = Math.max(0, -p.v), k = Math.max(0, p.v); set(c, P.hareTail, p.io * 1.6 - w); set(c, P.hareEar, 4 - e * 2, -36 + b, -.42 - e * .62 + n(s.sway, .06) + p.io * .45 + p.id * .5); set(c, P.hareLegs); set(c, P.hareBody, -e * 1.5, b * .5); set(c, P.hareEar, 9 - e * 2, -38 + b, -.12 - e * .5 - n(s.sway, .05)); set(c, P.hareHead, -e * 2, b); set(c, P.hareEye, -e * 2 + p.eye * .7, b, 0, 0, 0, 1, 1, face(s)); set(c, P.hareSling, k * 4 - w, 2 + b * .5, k * .42 - w * .3, 19, -2); },
  3(c, s, p) { const b = n(s.sway, .7), w = Math.max(0, -p.v), k = Math.max(0, p.v); set(c, P.pipArm, -14, -21 + b, .5 + n(s.sway, .1) + k * 2 - w * .4); set(c, P.pipLegs); set(c, P.pipHair, 0, b, n(s.sway * .8, .04), 0, -32, 1, 1 + n(s.sway, .02) + s.rise * .1); set(c, P.pipPot, 0, b); set(c, P.pipEyes, p.eye, b, 0, 0, 0, 1, 1, face(s)); set(c, P.pipArm, 15, -21 + b, -.7 - n(s.sway, .16) - k * 1.8 + w * .6 - p.id * 1.7 + p.io * .45); },
  4(c, s, p) { const a = n(s.walk, s.go * .28), y = n(s.sway, .4); set(c, P.tollLegs); set(c, P.tollBell, 0, y, a, 0, -40); set(c, P.tollEyes, p.eye, y, a, 0, -40, 1, 1, face(s)); },
  5(c, s, p) { const f = n(s.sway * 3, .12) + p.side * p.v * .42, up = 1 + n(s.sway * 5, .06) + (p.v > 0 ? p.v * .32 : p.v * .3) + p.id * .16, g = up * (1 + p.io * .12); set(c, P.cinLegs); set(c, P.cinSmall, -9, -25, -.34 + f, 0, 0, g, g); set(c, P.cinSmall, 10, -25, .34 + f, 0, 0, up * 2 - g, up * 2 - g); set(c, P.cinBig, 0, -24, f, 0, 0, 1 + (up - 1) * .5, up); set(c, P.cinBowl); set(c, P.cinEyes, p.eye, 0, 0, 0, 0, 1, 1, face(s)); },
  6(c, s, p) { const b = n(s.sway, .5), k = Math.max(0, p.v), l = p.lift, S = Math.sin(p.spin), K = Math.cos(p.spin); set(c, P.twiArm, -14, -21 + b - p.id * 8, p.id * -1.4 + p.io * .5); set(c, P.twiReel); set(c, P.twiHand, 12, -20 + b - l * 3, k * .5 - l * .35); set(c, P.twiLoop, 19 + k * 15 + (K * 8 - 7) * l, -38 - k * 2 + (S * 2.4 - (s.top < 0 ? 15 : 27)) * l, n(s.sway * 1.6, .35) * (1 - l) + K * .3 * l, 0, 0, 1 + k * .35 + l * .2, (1 + k * .35) * (1 - l * .35)); set(c, P.twiBall, 0, b); set(c, P.twiCap, 0, b); set(c, P.twiEyes, p.eye, b, 0, 0, 0, 1, 1, face(s)); },
  7(c, s, p) { const w = Math.max(0, -p.v), b = n(s.sway * 2, 1.2 * (1 - w)); set(c, P.thrLegs); set(c, P.thrDrum, 0, 0, 0, 0, 0, 1 + s.rise * .04, 1 - s.rise * .05); set(c, P.thrEyes, p.eye, 0, 0, 0, 0, 1, 1, face(s)); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); set(c, P.thrArm, 16, -20 - w * 4); set(c, P.thrStick, 21 - w * 2, -31 + b * d + s.rise * 4.5 - w * 9, s.rise * -.5 + w * .35); c.restore(); } },
  8(c, s, p) { const k = s.rise, w = Math.max(0, -p.v), y = -k * 3 + n(s.sway, .4), out = k > .15; set(c, P.lobBack); if (!out) set(c, P.lobFoot, -w * 5); set(c, P.lobBody, 0, y, k * -.1, 0, -8, 1 + p.id * .07 + p.io * .05, 1 + p.id * .03 - p.io * .03); set(c, P.lobEyes, p.eye, y, k * -.1, 0, -8, 1, 1, face(s)); if (out) set(c, P.lobKick, k * 6 - 1, -k * 6, (1 - k) * .25, 4, -10); },
  9(c, s, p) { const w = Math.max(0, -p.v), up = s.rise * 4 + n(s.sway, .5), x = p.head = s.rise * 2 - w * 8 - p.id * 7; set(c, P.marTail, 0, 0, s.rise * .45 - w * .25 + n(s.sway, .05) + p.io * .3, -12, -10); set(c, P.marLegs); set(c, P.marHead, x, -up); set(c, P.marEye, x + p.eye * .5, -up, 0, 0, 0, 1, 1, face(s)); set(c, P.marShell, 0, n(s.sway, .3)); },
  10(c, s, p) { const b = n(s.sway, .6), k = s.rise, w = Math.max(0, -p.v); set(c, P.owlWing, -14, -28 + b, .2 + k * 1.15 + w * .25 + p.id * .5 + p.io * .3); set(c, P.owlFeet); set(c, P.owlBody, 0, b); set(c, P.owlEyes, p.eye, b, 0, 0, 0, 1, 1, face(s)); set(c, P.owlLamp, k * 3, b * .5 - w * 3, k * .3 - w * .2, 15, 0); set(c, P.owlWing, 15, -25 + b, -.25 - k * 1 - w * .25 - p.id * .5 + p.io * .3); }
};
for (const k in MOVE) RIG[k] = (c, s) => s.p ? MOVE[k](c, s, s.p) : still[k](c, s);

// ---------- turning to stone ----------
// The block comes up out of the ledge while a grey likeness of the mate sinks into it. The star of the slam covers the first moment.
const WAIT = .17, RISE = .22, GONE = .6;
let kept = new Map(), run = null; if (root.document) document.addEventListener('repaint', () => kept.clear());
function likeness(m) {
  const z = C.res, key = `${m.kind} ${m.level === 3 ? m.path : ''} ${z}`; let c = kept.get(key); if (c) return c; kept.set(key, c = document.createElement('canvas')); const w = c.wide = m.level === 3 ? 84 : 70, h = c.tall = m.level === 3 ? 82 : 70; c.width = w * z; c.height = h * z; const q = c.getContext('2d'); q.setTransform(z, 0, 0, z, w / 2 * z, (h - 4) * z); root.Art.figure(q, m.kind, { blink: true }, undefined, m.level === 3 ? m.path : undefined);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .45; q.fillStyle = '#c9bfa8'; q.fillRect(0, 0, c.width, c.height); q.globalAlpha = .1; q.fillStyle = '#fff3d8'; q.fillRect(0, 0, c.width, c.height); return c;
}
// Call where a stone is about to be drawn, with its foot at 0,0. "paint" draws the stone.
function stone(x, s, X, Y, now, calm, paint) {
  let o = turning.get(s); if (o === undefined) { const { W, H } = root.Scene, at = spots.get(Math.round((X - 20 - W / 2) / W) * 8 + Math.round((-Y - 10) / H)); o = at && !calm && now - at.now < 200 && at.m.kind === s.look && s.hurt > 1 ? { m: at.m, at: now, size: at.size / 1.32, dy: (at.Y - Y) / 1.32 } : null; turning.set(s, o); }
  if (!o) return paint(); const u = (now - o.at) / 1000; if (u > GONE || calm) { turning.set(s, null); return paint(); }
  if (!o.c) { o.c = likeness(o.m); C.scale(x); } const r = Math.max(0, u - WAIT) / RISE, h = r < 1 ? .25 + .85 * soft(r) : 1 + .1 * Math.cos((r - 1) * 8) * Math.exp(-(r - 1) * 4), z = o.size, down = soft(clamp((u - .2) / (GONE - .24)));
  x.save(); x.scale(2 - h > 1.2 ? 1.2 - (h - .25) * .1 : 2 - h, h); paint(); x.restore(); x.save(); x.globalAlpha = clamp((GONE - u) / .1); x.translate(0, o.dy * (1 - down)); x.scale(z * (1 + down * .1) * (o.m.face < 0 ? -1 : 1), z * (1 - down * .5)); x.drawImage(o.c, -o.c.wide / 2, 4 - o.c.tall, o.c.wide, o.c.tall); x.restore();
}
root.Poise = { of, stone, WAYS,
  // True while a mate is still seen sinking into this stone. Its badge waits for that.
  turning(s, now) { const o = turning.get(s); return !!o && (now - o.at) / 1000 < .34; } };
})(globalThis);
