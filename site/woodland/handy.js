// Four things that stand about where fights happen. Strike one and it goes the way you struck it. Not one of them ever goes off by itself:
// it takes your own hero's blow, a foe's big blow, or somebody thrown into it. No goal, lamp or quest needs one, and none is ever on a story path's only way through.
// world.js calls begin when an area starts, knock when one is struck, step on every step, and marks for World.danger. Loads after every area; changes no map and nothing a save remembers.
(function (root) {
'use strict';
const C = root.Content, { hypot, sin, cos, atan2, min, max, abs, PI } = Math;
const SITES = { millrace: ['buckets', 26.5, 19.4], nettlecombe: ['seesaw', 49, 20.4], 'bell-barge': ['bell', 44.5, 20.6], 'high-street': ['awning', 29.5, 20.7] };
// Ground dug later may have more of the same (the late boats, one deck bell each).
const MORE = { 'bell-barge': [[32.5, 59.5], [50.5, 55.5], [66.5, 59.5]] };
const NAMES = { buckets: 'Mill buckets', seesaw: 'School seesaw', bell: 'Deck bell', awning: 'Market awning' };
// how long each part takes: going off, doing its work, getting ready again
const TIMES = { buckets: { go: .35, down: .7, back: 7 }, seesaw: { go: .12, down: .9, back: 1.2 }, bell: { go: 9, ring: 3.5, back: 4 }, awning: { go: .7, down: 2.6, back: 8 } };
const WAVE = { length: 5.2, width: 1.9, v: 9 }, THROW = { far: 4.4, air: .75, r: 1.25, near: 1.25 }, ROLL = { v: 8.5, far: 5.5, hear: 8 }, FALL = { far: 2.9, r: 1.75, hold: 2.6 }, REACH = 1.45;
const wallAt = (W, K, x, y) => K.solid(W, x, y) && K.tile(W, x, y) !== 'W';
// as far along as there is room to be, and never in a wall
function along(W, K, x, y, dir, far, dry) { let d = 0; while (d < far && !(dry ? K.solid(W, x + cos(dir) * (d + .5), y + sin(dir) * (d + .5)) : wallAt(W, K, x + cos(dir) * (d + .5), y + sin(dir) * (d + .5)))) d += .1; return min(d, far); }

function begin(W) {
  const s = SITES[W.id]; if (!s || W.area !== C.areas[W.id] || W.opts.plain) return; const [look, x, y] = s; if (root.World.solid(W, x, y)) return;
  const t = { kind: 'handy', look, name: NAMES[look], x, y, r: look === 'bell' ? .42 : .3, solid: true, hit: 0, t: 0, m: {}, key: 'handy', state: 'ready', X: x, Y: y, p: 0, dir: 0, uses: 0, roll: 0 }; W.handy = [t]; W.things.push(t);
  for (const [a, b] of MORE[W.id] || []) if (!root.World.solid(W, a, b)) { const u = { ...t, x: a, y: b, X: a, Y: b, n: W.handy.length }; W.handy.push(u); W.things.push(u); }
  if (look === 'seesaw') { t.ends = [{ x: x - 1.5, y }, { x: x + 1.5, y }]; t.high = 1; W.things.push(t.pad = { kind: 'handy', look: 'seesaw-end', of: t, x: x + 1.5, y, r: .3, solid: false, hit: 0, t: 0, m: {}, key: 'handy-end' }); }
}
// What Strike takes: one of these when you stand at it, facing it, and nobody is nearer than it is. The outline on the ground shows only then, so what is drawn is always what will happen.
function pick(W, K, u, dir, wide) {
  const calm = wide > 1 && !W.foes.some(f => !f.dead && f.awake && f.under <= .4 && K.dist(f, u) - f.r < 2.5); // with nobody near, you turn to it whichever way you face
  for (const t of W.handy) { const q = t.pad || t, d = K.dist(u, q); if (t.state !== 'ready' || d > REACH || !calm && abs(K.turn(dir, atan2(q.y - u.y, q.x - u.x))) > min(wide, 1)) continue; if (!W.foes.some(f => !f.dead && f.under <= .4 && f.awake && K.dist(f, u) - f.r < d - q.r && abs(K.turn(dir, atan2(f.y - u.y, f.x - u.x))) < 1.2)) return q; } return null;
}
const main = t => t.of || t, ready = t => main(t).state === 'ready';
const set = (t, state) => { t.state = state; t.p = 0; t.at = 0; };

// Where it would go, struck now from this way.
function plan(W, K, t, dir) {
  if (t.look === 'buckets') return { shape: 'line', x: t.x, y: t.y, dir, length: max(1, along(W, K, t.x, t.y, dir, WAVE.length)) + .5, width: WAVE.width };
  if (t.look === 'awning') { const d = max(1.2, along(W, K, t.x, t.y, dir, FALL.far)); return { shape: 'circle', dir, cx: t.x + cos(dir) * d, cy: t.y + sin(dir) * d, r: FALL.r }; }
  if (t.look === 'seesaw') { const e = t.ends[1 - t.high], d = along(W, K, e.x, e.y, dir, THROW.far); return { shape: 'circle', dir, cx: e.x + cos(dir) * d, cy: e.y + sin(dir) * d, r: THROW.r }; }
  const d = along(W, K, t.x, t.y, dir, ROLL.far, true); return { shape: 'line', x: t.x, y: t.y, dir, length: d + .4, width: .9 };
}
// Which way a blow sends it: the way your hero faces, or straight on from whoever hit it.
function way(W, K, t, by) {
  if (by && by.kit) { const a = atan2(t.y - by.y, t.x - by.x); return abs(K.turn(a, by.dir)) < 1.2 ? by.dir : a; }
  if (by && hypot(by.kx || 0, by.ky || 0) > 1) return atan2(by.ky, by.kx);
  if (by) return by.plan && by.plan.a.do === 'charge' ? by.plan.dir : atan2(t.y - by.y, t.x - by.x); return 0;
}
const hitter = (W, K, t) => { let b = null, m = 9; for (const f of W.foes) if (f.plan && f.plan.done && !f.dead) { const d = K.dist(f, t); if (d < m) { m = d; b = f; } } return b; }; // world.js doesn't say whose big blow it was

function knock(W, K, q, by, power) {
  const t = main(q), mine = !!(by && by.kit), dull = (why, o) => { if (mine) W.knockT = W.t; if (mine && !(t.dullT > W.t)) { t.dullT = W.t + .5; K.say(W, 'handydull', { x: o.x, y: o.y, look: t.look, why }); } };
  if (!mine) { by = by || hitter(W, K, q); if (!by || K.dist(by, q) > (by.plan && by.plan.a.do === 'charge' ? by.r + q.r + .3 : 2.8)) return; } // it always has to be somebody's doing, and somebody you can see
  t.hit = q.hit = 1; if (t.state !== 'ready') return dull('not yet', q); if (q === t && t.pad) return dull('this end', t.pad); if (mine) W.knockT = W.t; t.dir = way(W, K, q, by); t.by = by; t.mine = mine || !!(by && by.pushed && by.pushed.kit); t.uses++; set(t, 'go'); t.plan = plan(W, K, t, t.dir);
  if (t.look === 'awning') { t.cx = t.plan.cx; t.cy = t.plan.cy; t.R = FALL.r; t.under = []; } if (t.look === 'bell') { t.left = t.plan.length - .4; t.solid = false; t.bowled = new Set; }
  K.say(W, 'handy', { look: t.look, x: q.x, y: q.y, dir: t.dir, mine, foe: mine ? null : { x: by.x, y: by.y, scale: by.scale || 1 } });
}
// What one blow of the hero you steer is worth, or of the foe who blundered. Friends never set one off, so nothing here is halved for them.
const worth = (W, K, t) => { const L = K.lead(W); return t.mine ? L.kit.power * L.H.power : t.by && t.by.dmg ? t.by.dmg * 1.4 : 8 * W.scale; };
const who = (W, K, t) => t.mine ? K.lead(W) : null;
const HOW = { full: true, quiet: true, heavy: true, how: 'handy' };
function pain(W, K, t, u, n) { if (u.side === 'hero') return K.hurt(W, u, 7 * W.scale, null, {}); const b = who(W, K, t); return K.hurt(W, u, n, b, b ? HOW : { ...HOW, how: 'friend' }); }

const DO = {
  buckets(W, K, t, dt) {
    if (t.state === 'go' && t.p >= 1) { set(t, 'down'); t.wave = { d: .4, hit: new Set, wet: 0 }; K.say(W, 'wash', { x: t.x + cos(t.dir), y: t.y + sin(t.dir) }); }
    const w = t.wave; if (!w) return; w.d += WAVE.v * dt; const x = t.x + cos(t.dir) * w.d, y = t.y + sin(t.dir) * w.d; w.x = x; w.y = y; if (w.d > t.plan.length) { t.wave = null; return; }
    if ((w.wet -= dt) <= 0) { w.wet = .12; K.pool(W, 'wet', x, y, .95, 7); for (const p of W.pools) if (p.kind === 'fire' && hypot(p.x - x, p.y - y) < 1 + p.r * .5) p.t = 0; }
    for (const u of [...W.units]) { if (w.hit.has(u) || u.dead || u.down || u.fly || u.thrown) continue; const a = (u.x - t.x) * cos(t.dir) + (u.y - t.y) * sin(t.dir), b = abs((u.y - t.y) * cos(t.dir) - (u.x - t.x) * sin(t.dir)); if (a < 0 || a > w.d + .5 || a < w.d - 1.1 || b > WAVE.width / 2 + u.r * .5) continue; w.hit.add(u); K.wet(W, u);
      if (u.side === 'hero') { u.kx += cos(t.dir) * 7; u.ky += sin(t.dir) * 7; K.say(W, 'handysoak', { u, x: u.x, y: u.y }); } else { pain(W, K, t, u, worth(W, K, t) * 2); if (!u.dead) { K.shove(W, u, t.dir, 13, who(W, K, t)); K.stun(W, u, .35); if (!u.pushed) u.pushed = t.by || u; } } }
  },
  seesaw(W, K, t) {
    if (t.state !== 'go' || t.p < 1) return; set(t, 'down'); const e = t.ends[1 - t.high]; t.thrown = [];
    for (const u of W.units) { if (u.dead || u.down || u.fly || u.guardian || u.under > .4 || K.dist(u, e) > THROW.near + u.r * .5) continue; const big = u.heavy || u.elite, d = along(W, K, e.x, e.y, t.dir, THROW.far * (big ? .6 : 1), u.side === 'hero'); if (u.side === 'foe') K.wake(W, u); u.thrown = true; u.plan = null; u.vx = u.vy = u.kx = u.ky = 0; if (u.side === 'hero') { u.fly = true; u.charge = 0; u.press = null; } t.thrown.push({ u, x: u.x, y: u.y, X: e.x + cos(t.dir) * d, Y: e.y + sin(t.dir) * d, t: 0, big }); }
    if (t.thrown.length) K.say(W, 'handythrow', { x: e.x, y: e.y, n: t.thrown.length }); else if (t.mine) K.say(W, 'handydull', { x: e.x, y: e.y, look: t.look, why: 'nobody on it' }); W.thrown = (W.thrown || []).concat(t.thrown.map(o => ({ ...o, of: t })));
  },
  bell(W, K, t, dt) { // when the ringing is over it rolls home, touching nobody, so it can't be lost among the reeds
    if (t.state === 'back') { const d = hypot(t.X - t.x, t.Y - t.y), v = min(d, 2.4 * dt); t.solid = d < .05 && !W.units.some(u => u.side === 'hero' && K.dist(u, t) < .5); if (d > .001) { t.x += (t.X - t.x) / d * v; t.y += (t.Y - t.y) / d * v; t.roll -= v / .22; } return; }
    if (t.state === 'go') { const v = min(ROLL.v, 2 + t.left * 4) * dt; t.x += cos(t.dir) * v; t.y += sin(t.dir) * v; t.left -= v; t.roll += v / .22; for (const u of W.foes) if (!t.bowled.has(u) && !u.dead && K.dist(u, t) < u.r + .5) { t.bowled.add(u); pain(W, K, t, u, worth(W, K, t) * 1.6); if (!u.dead) { K.shove(W, u, t.dir + (((u.y - t.y) * cos(t.dir) - (u.x - t.x) * sin(t.dir)) > 0 ? .9 : -.9), 7, who(W, K, t)); K.stun(W, u, .4); } }
      if (t.left <= .05) { set(t, 'ring'); t.solid = true; t.id = 'deck-bell' + (t.n || ''); t.peal = 0; W.zones.push({ kind: 'peal', id: t.id, side: 'bait', x: t.x, y: t.y, r: .4, t: TIMES.bell.ring }); } return; }
    if (t.state === 'ring') { if ((t.peal -= dt) <= 0) { t.peal = .7; K.say(W, 'handyring', { x: t.x, y: t.y }); for (const f of W.foes) if (!f.dead && !f.guardian && !(f.st.sleep > 1e6 && K.dist(f, t) > 5) && K.dist(f, t) < ROLL.hear) { K.wake(W, f); f.after = t.id; f.afterT = max(f.afterT || 0, .9); if (f.plan && !f.plan.done && f.plan.t < .15) f.plan = null; } } }
  },
  awning(W, K, t) {
    if (t.state === 'go' && t.p >= 1) { set(t, 'down'); K.say(W, 'handydrop', { x: t.cx, y: t.cy, r: t.R }); for (const u of [...W.units]) { if (u.dead || u.down || u.fly || u.thrown || hypot(u.x - t.cx, u.y - t.cy) > t.R + u.r * .4) continue; const got = pain(W, K, t, u, worth(W, K, t) * 3); if (u.dead || u.side === 'hero' && !got) continue; t.under.push(u); if (u.side === 'hero') u.st.held = .8; else if (!u.guardian) { u.plan = null; K.stun(W, u, (u.elite ? 1.4 : FALL.hold) / (u.elite ? .6 : 1)); } } }
    if (t.state === 'down') t.under = t.under.filter(u => !u.dead && !u.down && hypot(u.x - t.cx, u.y - t.cy) < t.R + .5 && (u.side === 'foe' || u.st.held > 0));
  }
};
const NEXT = { buckets: { down: 'back' }, seesaw: { down: 'back' }, bell: { ring: 'back' }, awning: { down: 'back' } };
function step(W, K, dt) {
  if (W.thrown) fly(W, K, dt); const L = K.lead(W); W.handyAim = null;
  for (const t of W.handy) {
    t.at = (t.at || 0) + dt; t.p = t.state === 'ready' ? 0 : min(1, t.at / TIMES[t.look][t.state]); DO[t.look](W, K, t, dt);
    if (t.state !== 'ready' && t.p >= 1) { const n = (NEXT[t.look] || {})[t.state]; if (n) set(t, n); else if (t.state === 'back') { set(t, 'ready'); t.solid = true; K.say(W, 'handyready', { x: t.x, y: t.y, look: t.look }); } }
    t.over = !!t.cx && hypot(L.x - t.cx, L.y - t.cy) < (t.R || 0) + .4; const q = t.pad || t; if (t.state === 'ready') { // somebody thrown hard into it sets it off too
      for (const f of W.foes) if (!f.dead && !f.thrown && hypot(f.kx, f.ky) > 7 && K.dist(f, q) < f.r + q.r + .2) { knock(W, K, q, f, 1); break; }
      const d = K.dist(L, q); if (t.state === 'ready' && !L.down && pick(W, K, L, L.dir, L.move > .1 ? .8 : 1.6) === q) { const dir = atan2(q.y - L.y, q.x - L.x), p = plan(W, K, t, dir); W.handyAim = { look: t.look, x: t.x, y: t.y, cx: p.cx, cy: p.cy, ...p }; if (t.ends) { const low = t.ends[1 - t.high]; if (!W.units.some(u => !u.dead && !u.down && !u.guardian && K.dist(u, low) < THROW.near + u.r * .5)) Object.assign(W.handyAim, { empty: true, cx: low.x, cy: low.y, r: .85 }); } if (!W.toldHandy) { W.toldHandy = true; K.say(W, 'handynear', { look: t.look, x: t.x, y: t.y }); } }
    }
  }
}
// Everybody the seesaw has thrown. They come down on whoever is there.
function fly(W, K, dt) {
  for (const o of W.thrown) { const u = o.u; o.t += dt; const k = min(1, o.t / THROW.air); u.x = o.x + (o.X - o.x) * k; u.y = o.y + (o.Y - o.y) * k; u.z = sin(k * PI) * 2.1; u.kx = u.ky = u.vx = u.vy = 0; if (u.side === 'foe') { u.plan = null; u.st.stun = max(u.st.stun || 0, .15); } else { u.safe = max(u.safe, .3); u.act = 'dodge'; u.actD = THROW.air; u.actT = o.t; }
    if (k < 1) continue; o.done = true; u.z = 0; u.thrown = false; if (u.side === 'hero') { u.fly = false; u.act = 'idle'; u.actD = 0; } const t = o.of, p = worth(W, K, t); K.say(W, 'handyland', { x: o.X, y: o.Y, r: THROW.r });
    const hit = o.of.landed && o.of.landed.at > W.t - .2 ? o.of.landed.set : new Set; o.of.landed = { at: W.t, set: hit }; if (u.side === 'foe' && !u.dead) { pain(W, K, t, u, p * (o.big ? 3 : 4.5)); if (!u.dead) K.stun(W, u, 1.1); }
    for (const v of [...W.units]) if (v !== u && !v.dead && !v.down && !v.fly && !v.thrown && !hit.has(v) && !W.thrown.some(q => q.u === v) && hypot(v.x - o.X, v.y - o.Y) < THROW.r + v.r * .4) { hit.add(v); pain(W, K, t, v, p * 3.5); if (!v.dead && v.side === 'foe') { K.shove(W, v, atan2(v.y - o.Y, v.x - o.X), 6, who(W, K, t)); K.stun(W, v, .7); } } }
  W.thrown = W.thrown.filter(o => !o.done); if (!W.thrown.length) W.thrown = null;
}
// For World.danger: the ground that is about to hurt, whoever stands on it. The water hurts no hero but carries them, so it is marked the other colour (breath), as the hiccups are.
const FALLS = { do: 'handy' }, SPLASH = { do: 'splash' };
function marks(W, out) {
  for (const t of W.handy) { if (t.look === 'awning' && t.state === 'go') out.push({ f: t, a: FALLS, shape: 'circle', x: t.cx, y: t.cy, r: t.R, k: t.p, live: false }); if (t.look === 'buckets' && (t.state === 'go' || t.wave)) out.push({ f: t, a: SPLASH, shape: 'line', x: t.x, y: t.y, dir: t.dir, length: t.plan.length, width: WAVE.width, k: t.state === 'go' ? t.p : 1, live: false, breath: true });
    if (t.look === 'seesaw' && t.state === 'go' && W.units.some(u => !u.dead && !u.guardian && hypot(u.x - t.ends[1 - t.high].x, u.y - t.ends[1 - t.high].y) < THROW.near + u.r * .5)) out.push({ f: t, a: FALLS, shape: 'circle', x: t.plan.cx, y: t.plan.cy, r: THROW.r, k: 0, live: false }); }
  const seen = new Set; for (const o of W.thrown || []) { const k = o.X.toFixed(1) + o.Y.toFixed(1); if (!seen.has(k)) { seen.add(k); out.push({ f: o.of, a: FALLS, shape: 'circle', x: o.X, y: o.Y, r: THROW.r, k: o.t / THROW.air, live: false }); } }
}
root.Handy = { SITES, NAMES, TIMES, THROW, FALL, WAVE, ROLL, begin, pick, knock, step, marks, plan, ready };
})(typeof window === 'undefined' ? globalThis : window);
