// Six second ways to fight, one for each hero. A style changes the order, reach, recovery and movement of the strikes.
// You still press for every blow, on the same button and to the same beat, and the weapon you wear keeps its strength and its tricks.
// World.create asks Styles.of(W, id) as it dresses a hero; world.js hands the blow itself to Styles.swing. Loads in Node.
(function (root) {
'use strict';
const { cos, sin, atan2, hypot, min, max, abs } = Math, TAU = Math.PI * 2;

// A step: t how long until the next blow (1 is that hero's ordinary beat), k how hard, and what it does.
//   line: [length, half width]   sweep: [reach, half angle]   land: radius, wherever the hop comes down   ring: radius, all round
//   go: squares forward (minus is back)   past: slides out this far on the other side of whatever it hits   shove, stun, act
// even: one number that makes the whole run worth the same as the hero's own strikes on a single straw man (test/styles.test.js).
const LIST = {
  pole: { hero: 'sorrel', name: 'The Long Lamp-Pole', short: 'Lamp-Pole', look: 'style-pole', even: 1.2, does: 'Two long pokes that go through a whole row, then a sweep. Each poke steps you back.', catch: 'Up close, the pokes only do half.',
    H: { reach: 2.75, arc: .5, rate: 1.6 }, steps: [
      { act: 'swing1', t: .95, k: 1, line: [3, .34], near: .95, go: -.4, shove: 2.5 }, { act: 'swing1', t: .95, k: 1, line: [3, .34], near: .95, go: -.4, shove: 2.5 }, { act: 'swing3', t: 1.5, k: 1.7, sweep: [2.7, 1.75], shove: 7, stun: .4 }],
    heavy: { act: 'swing3', line: [4.3, .55], go: 1, shove: 10, stun: .85 } },
  skates: { hero: 'kit', name: 'The Borrowed Skates', short: 'Skates', look: 'style-skates', even: 1.25, does: 'Each strike slides you through a foe and out the other side, then a spin hits everything round you.', catch: 'You end up behind them, wherever that is.',
    H: { reach: 2.3, arc: .8, rate: 2.2 }, steps: [
      { act: 'swing1', t: 1, k: 1, past: 1.05, wide: .5, shove: .8 }, { act: 'swing2', t: 1, k: 1, past: 1.05, wide: .5, shove: .8 }, { act: 'swing3', t: 1.35, k: 1.6, ring: 1.6, shove: 6, stun: .4 }],
    heavy: { act: 'swing3', slide: 4.2, wide: .7, shove: 5, stun: .85 } },
  boots: { hero: 'moss', name: 'The Wellington Boots', short: 'Boots', look: 'style-boots', even: 1.25, does: 'Hop, hop, belly-flop. Each one lands on a foe and hits everything under you.', catch: 'You can’t stop half way through a hop.',
    H: { reach: 2.5, arc: 1, rate: 1.4 }, steps: [
      { act: 'swing1', t: 1, k: 1, hop: 2.3, land: 1.1, shove: 2 }, { act: 'swing2', t: 1, k: 1, hop: 2.3, land: 1.1, shove: 2 }, { act: 'swing3', t: 1.4, k: 1.7, hop: 2.5, land: 1.75, shove: 6.5, stun: .5 }],
    heavy: { act: 'swing3', hop: 3.6, land: 2.2, shove: 9, stun: .85 } },
  fan: { hero: 'purl', name: 'The Paper Fan', short: 'Fan', look: 'style-fan', even: 1.34, does: 'A burst of glass close up. Every burst blows Purl backwards.', catch: 'From far away, most of it misses.',
    H: { shot: 2.9, rate: 1.75 }, steps: [
      { act: 'cast', t: .95, k: 1, spray: 3, wide: .3, far: 3.1, go: -.75, shove: 1.6 }, { act: 'cast', t: .95, k: 1, spray: 3, wide: .3, far: 3.1, go: -.75, shove: 1.6 }, { act: 'cast', t: 1.45, k: 1.7, spray: 5, wide: .6, far: 3.1, go: -1.7, shove: 5 }],
    heavy: { act: 'cast', sweep: [3.4, 1], go: -2.2, shove: 11, stun: .85 } },
  tacks: { hero: 'brass', name: 'The Tack Hammers', short: 'Tack Hammers', look: 'style-tacks', even: 0.66, does: 'Five light taps, each quicker than the last, then both hammers at once.', catch: 'Stop, and you start slow again.',
    H: { reach: 1.5, arc: 1, rate: 1.9 }, steps: [
      { act: 'swing1', t: 1.15, k: .7, sweep: [1.75, 1.2], shove: .6 }, { act: 'swing2', t: 1, k: .7, sweep: [1.75, 1.2], shove: .6 }, { act: 'swing1', t: .88, k: .7, sweep: [1.75, 1.2], shove: .6 }, { act: 'swing2', t: .76, k: .7, sweep: [1.75, 1.2], shove: .6 }, { act: 'swing1', t: .66, k: .7, sweep: [1.75, 1.2], shove: .6 }, { act: 'swing3', t: 1.6, k: 3.4, ring: 2.1, shove: 7, stun: .8, thump: true }],
    heavy: { act: 'swing3', k: .45, sweep: [2.1, 1.5], shove: 10, stun: 1, thump: true } },
  book: { hero: 'nim', name: 'The Overdue Book', short: 'Overdue Book', look: 'style-book', even: 1.12, does: 'Throw a book that always comes back, and hits both ways. Walk to meet it and you can throw again sooner.', catch: 'Nothing to throw until it’s back.',
    H: { shot: 4.4, rate: 1.7 }, steps: [
      { act: 'shoot', t: 1.6, k: 1, book: 4.2, r: .34, shove: 1.4 }, { act: 'shoot', t: 1.6, k: 1, book: 4.2, r: .34, shove: 1.4 }, { act: 'shoot', t: 1.9, k: 1.6, book: 5.2, r: .55, shove: 4, stun: .4 }],
    heavy: { act: 'shoot', book: 6, r: .8, shove: 8, stun: .85 } },
};
for (const id in LIST) LIST[id].id = id;
const FOR = {}; for (const id in LIST) FOR[LIST[id].hero] = id;

// What a hero is fighting with: save.style = { sorrel: 'pole' }. Anything else, or nothing, is their own way.
function chosen(save, hero) { const id = save && save.style && typeof save.style === 'object' ? save.style[hero] : null, S = typeof id === 'string' && Object.prototype.hasOwnProperty.call(LIST, id) ? LIST[id] : null; return S && S.hero === hero ? S : null; }
const of = (W, hero) => W.auto || W.opts.lent ? null : chosen(W.opts.save, hero);
function choose(save, hero, id) { const s = save.style && typeof save.style === 'object' ? save.style : save.style = {}; if (LIST[id] && LIST[id].hero === hero) s[hero] = id; else delete s[hero]; }

// Moving under your own power for a moment: through foes, over them, or away. It is not a dodge: blows still land.
function glide(W, u, dir, far, T, o = {}) { u.glide = { x: cos(dir) * far / T, y: sin(dir) * far / T, t: T, ...o }; }
function step(W, K, dt) {
  for (const u of W.units) { const g = u.glide; if (!g) continue; if (u.down || u.fly || u.dash > 0) { u.glide = null; continue; } const s = min(dt, g.t); K.slide(W, u, g.x * s, g.y * s); u.vx = u.vy = 0; if (g.hit) g.hit(); if ((g.t -= dt) <= 0) u.glide = null; }
  for (const z of W.zones) if (z.kind === 'book') book(W, K, z, dt);
}
// The book goes out, slows, turns, and comes home to wherever Nim is now.
function book(W, K, z, dt) {
  const u = z.by; if (u.down || !W.units.includes(u)) { z.t = 0; return; } z.age += dt; const was = z.back; z.t = 1;
  if (!z.back) { const v = z.v * max(.25, 1 - z.gone / z.far * .75) * dt; if (K.solid(W, z.x + cos(z.dir) * v, z.y + sin(z.dir) * v) && K.tile(W, z.x + cos(z.dir) * v, z.y + sin(z.dir) * v) !== 'W') { K.strikeThings(W, z.x + cos(z.dir) * .5, z.y + sin(z.dir) * .5, .4, u, null, 1); z.back = true; } else { z.x += cos(z.dir) * v; z.y += sin(z.dir) * v; z.gone += v; if (z.gone >= z.far - .05) z.back = true; } if (z.back) z.hit = new Set; }
  else { const a = atan2(u.y - z.y, u.x - z.x), v = min(17, z.v * (.5 + (z.home += dt) * 2.2)) * dt, d = hypot(u.x - z.x, u.y - z.y); if (d < v + .45 || z.age > 4) { z.t = 0; if (z.mine && u.id === W.lead) { u.cool = min(u.cool, .1); u.landed = u.landed || z.any; } K.say(W, 'caughtbook', { x: u.x, y: u.y, u }); return; } z.x += cos(a) * v; z.y += sin(a) * v; z.dir = a; }
  for (const f of [...W.foes]) if (!z.hit.has(f) && !(f.under > .4) && hypot(f.x - z.x, f.y - z.y) < f.r + z.r) { z.hit.add(f); z.any = true; z.blow(f, z.dir, z.back); }
  if (!was) K.strikeThings(W, z.x, z.y, z.r * .6, u, t => !(z.met = z.met || new Set).has(t) && z.met.add(t), 1);
}

// The blow. o: { d the ordinary beat, P strength, n which of the run, last, heavy, mine, how, knack, good, open }
function swing(W, K, u, f, o) {
  const S = u.style, B = o.heavy ? S.heavy : S.steps[o.n - 1], E = o.heavy ? 1 : S.even, long = 1 + .5 * (u.knack.longShove || 0), dir = u.dir, x0 = u.x, y0 = u.y, hitAt = u.actD * (o.mine ? .28 : .4); let any = 0;
  u.act = B.act;
  const blow = (g, a = dir, k = 1, how = o.how) => { any++; K.hurt(W, g, o.P * (B.k || 1) * E * k * max(.4, 1 - .12 * max(0, any - 3)), u, how); if (g.dead) return; K.shove(W, g, a, (B.shove || 1.5) * long * u.kit.push, u); if (o.mine && (B.stun || o.open)) K.stun(W, g, B.stun || .4); if (!how.loose) { o.knack(g); if (u.knack.doubleShot && W.rng() < .3 * u.knack.doubleShot) K.later(W, .09, () => !g.dead && K.hurt(W, g, o.P * .8, u)); } };
  const broken = () => W.things.reduce((n, t) => n + (t.gone ? 1 : 0), 0), things = (x, y, r) => K.strikeThings(W, x, y, r, u, null, o.heavy ? 3 : 1);
  const done = was => { if (!o.mine) return; u.landed = any > 0; if (any) u.struck = W.t; else if (W.knockT !== W.t && !W.area.fair && broken() === was) { u.beats = 0; K.say(W, 'whiff', { u, x: u.x, y: u.y }); } mend(); }, mend = () => { if (any && u.H.mends) for (const h of K.standing(W)) h.hp = min(h.max, h.hp + h.max * u.H.mends); };
  const show = (more = {}) => K.say(W, 'swing', { u, x: u.x, y: u.y, dir: u.dir, n: (o.n - 1) % 3 + 1, r: B.ring || B.sweep && B.sweep[0] || 1.6, heavy: o.heavy, style: S.id, step: o.n, ...more });
  // which foes a poke or a slide goes through
  const along = (x, y, a, len, wide) => W.foes.filter(g => { if (g.under > .4) return false; const dx = g.x - x, dy = g.y - y, q = dx * cos(a) + dy * sin(a); return q > -.2 && q < len + g.r && abs(dy * cos(a) - dx * sin(a)) < wide + g.r; });

  if (B.book) { show({ shape: 'book' }); const z = { kind: 'book', x: u.x + cos(dir) * .4, y: u.y + sin(dir) * .4, dir, r: B.r, far: B.book, v: o.heavy ? 11 : 13, gone: 0, home: 0, age: 0, t: 1, by: u, mine: o.mine, hit: new Set, big: !!o.heavy || o.last }; z.blow = (g, a, back) => blow(g, back ? a : dir, z.hit.size > 2 ? .25 : .5); K.later(W, u.actD * .2, () => { if (!u.down && u.style === S) { W.zones.push(z); K.say(W, 'shot', { x: u.x, y: u.y, by: u.id, big: o.heavy }); } }); return; }

  if (B.spray || B.sweep && u.H.shot) { K.later(W, u.actD * .2, () => { if (u.down) return; const a = u.dir; show({ shape: B.spray ? 'spray' : 'sweep', wide: B.wide || B.sweep[1], len: B.far || B.sweep[0] }); K.say(W, 'shot', { x: u.x, y: u.y, by: u.id, big: o.heavy || o.last });
      if (B.spray) { const hit = new Set; for (let i = 0; i < B.spray; i++) { const q = a + (i - (B.spray - 1) / 2) / (B.spray - 1) * B.wide * 2, v = 14 + (i % 2) * 1.5, s = { side: 'hero', by: u, x: u.x + cos(q) * .3, y: u.y + sin(q) * .3, vx: cos(q) * v, vy: sin(q) * v, t: B.far / v, dmg: o.P * B.k * E / B.spray, kind: 'glass', shard: true, r: .14, big: o.last, push: B.shove / B.spray, how: { ...o.how, good: o.how.good, loose: i !== (B.spray >> 1), heavy: o.last }, through: null, knack: g => { if (hit.has(g)) return; hit.add(g); o.knack(g); if (o.mine && B.stun && !g.dead) K.stun(W, g, B.stun); } }; W.shots.push(s); if (u.knack.doubleShot && i === 0) W.shots.push({ ...s, vx: cos(a) * v, vy: sin(a) * v }); } }
      else { K.cone(W, u, B.sweep[0], B.sweep[1], g => blow(g, a)); things(u.x + cos(a), u.y + sin(a), 1.2); if (u.knack.heirPurl && K.heir) { const g = W.foes.filter(g => hypot(g.x - u.x, g.y - u.y) < B.sweep[0] + g.r)[0]; if (g) K.heir.sneeze(W, u, g); } }
      const room = min(-B.go, 3); glide(W, u, a + Math.PI, room, .16 + room * .04); }); return; }

  if (B.past || B.slide) { // out the other side
    const far = B.slide || (f && f.r !== undefined ? min(3.6, hypot(f.x - u.x, f.y - u.y) + (f.st ? f.r + B.past : -.5)) : 1.7), T = .1 + far * .035, seen = new Set, was = broken(); show({ shape: 'slide', len: far });
    glide(W, u, dir, far, T, { hit: () => { for (const g of along(u.x - cos(dir) * .3, u.y - sin(dir) * .3, dir, .5, B.wide)) if (!seen.has(g)) { seen.add(g); blow(g, dir + (seen.size % 2 ? 1.2 : -1.2)); } } });
    K.later(W, T * .5, () => !u.down && things(x0 + cos(dir) * far * .6, y0 + sin(dir) * far * .6, .8)); K.later(W, T + .02, () => { if (!u.down) { if (f && !f.dead && f.st) u.dir = atan2(f.y - u.y, f.x - u.x); done(was); } }); return; }

  if (B.hop) { const far = f ? min(B.hop, max(0, hypot(f.x - u.x, f.y - u.y) - (f.guardian ? f.r * .8 : f.st ? 0 : .7))) : B.hop * .7, T = o.heavy ? .34 : .26; u.air = u.hopTo = W.t + T; u.hopT = T; u.actD = max(u.actD, T + .1); show({ shape: 'hop', len: far }); glide(W, u, dir, far, T);
    K.later(W, T, () => { if (u.down) return; const was = broken(); K.say(W, 'landed', { x: u.x, y: u.y, r: B.land, big: !!(o.heavy || o.last), u }); K.area(W, u.x, u.y, B.land, g => blow(g, hypot(g.x - u.x, g.y - u.y) > .15 ? atan2(g.y - u.y, g.x - u.x) : dir)); things(u.x, u.y, B.land * .8); done(was); }); return; }

  // pokes, sweeps and rings
  show({ shape: B.line ? 'poke' : B.ring ? 'ring' : 'sweep', len: B.line ? B.line[0] : B.sweep ? B.sweep[0] : B.ring, wide: B.line ? B.line[1] : B.sweep ? B.sweep[1] : Math.PI, thump: !!B.thump });
  if (f && !B.line) { const need = hypot(f.x - u.x, f.y - u.y) - (f.r || .3) - (B.sweep ? B.sweep[0] * .55 : .5); if (need > 0) glide(W, u, dir, min(o.mine ? 1.1 : .5, need), hitAt); } else if (!f && o.mine && !B.line) { u.kx += cos(dir) * 2.2; u.ky += sin(dir) * 2.2; }
  K.later(W, hitAt, () => { if (u.down) return; const was = broken();
    if (B.line) { const l = along(u.x, u.y, dir, B.line[0], B.line[1]); for (const g of l) blow(g, dir, B.near && hypot(g.x - u.x, g.y - u.y) - g.r < B.near ? .5 : 1); for (let q = .8; q < B.line[0]; q += .8) things(u.x + cos(dir) * q, u.y + sin(dir) * q, .45); if (B.go) glide(W, u, dir + (B.go < 0 ? Math.PI : 0), abs(B.go), .12); }
    else if (B.ring) { K.area(W, u.x, u.y, B.ring, g => blow(g, atan2(g.y - u.y, g.x - u.x))); things(u.x, u.y, B.ring * .85); }
    else { K.cone(W, u, B.sweep[0], B.sweep[1], g => blow(g, dir)); things(u.x + cos(dir) * .8, u.y + sin(dir) * .8, o.heavy ? 1.1 : .75); }
    if (B.thump) K.say(W, 'ring', { x: u.x, y: u.y, r: B.ring || 2, kind: 'slam' }); done(was); });
}
const ready = (hero, H) => { for (const id in LIST) if (LIST[id].hero === hero && !LIST[id].all) LIST[id].all = { ...H, ...(LIST[id].H.shot ? { reach: undefined, arc: undefined } : { shot: undefined }), ...LIST[id].H }; };
// Choosing one is free, any time, from level 5 on. fresh: open, and nobody has looked at it yet.
const OPEN = 5, open = save => (save.level || 1) >= OPEN, fresh = save => open(save) && !(save.seen || {}).styles, saw = save => { if (fresh(save)) (save.seen = save.seen || {}).styles = true; };
// A change of mind in the middle of a fight: whatever was in the air goes, and the run starts again.
function swapped(W, u) { for (const z of W.zones || []) if (z.kind === 'book' && z.by === u) z.t = 0; u.glide = null; u.swing = 0; u.beats = 0; u.heavyNow = false; u.cool = min(u.cool || 0, .3); }
root.Styles = { LIST, FOR, OPEN, open, fresh, saw, of, chosen, choose, swapped, swing, step, ready };
if (typeof module !== 'undefined') module.exports = root.Styles;
})(typeof window === 'undefined' ? globalThis : window);
