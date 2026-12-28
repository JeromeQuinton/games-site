// Surprise moments on the road. Rules only; loads in Node. One at most on each visit to an area, never in the middle of a fight.
// world.js calls Road.step every tick when W.opts.road names a moment: cart, ducks, hat, knight or star. Words come from Content.road, pictures from play.js.
(function (root) {
'use strict';
const C = root.Content, { min, max, hypot, atan2, cos, sin, floor, abs } = Math, TAU = Math.PI * 2, KINDS = ['cart', 'ducks', 'hat', 'knight', 'star'];
// What the knight can do grows with each duel, so it's never the same one twice.
const THRUST = { do: 'swipe', range: 1.5, windup: .5, rest: .75, push: 1 }, LUNGE = { do: 'charge', range: 5, length: 5.5, speed: 13, windup: .6, rest: 1 }, LEAP = { do: 'leap', range: 5.5, radius: 1.5, windup: .7, rest: 1.1 }, THORNS = { do: 'shoot', range: 7, count: 3, spread: .7, speed: 7, windup: .55, rest: 1 }, SPIN = { do: 'slam', range: 2, radius: 2.1, windup: .65, rest: 1.2, push: 1 }, FLOURISH = { do: 'ring', range: 6, count: 12, speed: 5, windup: .8, rest: 1.3 };
const STYLES = [[THRUST, LUNGE], [THRUST, LUNGE, LEAP], [THRUST, LUNGE, THORNS], [THRUST, LEAP, SPIN], [LUNGE, SPIN, THORNS, THRUST], [LUNGE, LEAP, FLOURISH, THRUST, SPIN]];
if (!C.foes.knight) C.foes.knight = { id: 'knight', name: 'The Thimble Knight', art: 'knight', hp: 215, dmg: 14, speed: 3, size: .36, xp: 26, sight: .01, attacks: STYLES[0], blurb: 'Would like a word, and then a duel.' };
const words = (W, kind, key, n) => { const l = ((C.road || {})[kind] || {})[key]; if (!l || !l.length) return []; const here = q => q.every(([who]) => !C.heroes[who] || W.units.some(u => u.id === who)), q = l[n == null ? floor(W.rng() * l.length) : min(n, l.length - 1)] || []; return n == null && !here(q) ? l[0] : q; }; // lines for a hero who stayed at home are dropped in speak

// ---- choosing one ----
// Everybody meets all five once, gentlest first. After that it is a surprise, and the knight turns up a little more often until the last duel.
function choose(save, rng = Math.random) { const r = save.road = save.road || { seen: {}, last: '' }, all = KINDS.filter(k => k !== 'knight' || ((save.rival || {}).won || 0) < 6), first = all.find(k => !r.seen[k]); if (first) return first; if (rng() < .15) return null; const l = all.filter(k => k !== r.last); if (l.includes('knight')) l.push('knight'); return l[floor(rng() * l.length)]; }

// ---- finding a place: open ground a little way ahead, away from everything ----
function spot(W, H, room = 1.6, from = 8, to = 15) {
  const L = H.lead(W), T = H.target(W), out = [], open = (x, y) => { for (let i = 0; i < 10; i++) if (H.solid(W, x + cos(i * TAU / 10) * room, y + sin(i * TAU / 10) * room)) return false; return !H.solid(W, x, y); };
  for (let y = 1; y < W.h - 1; y++) for (let x = 1; x < W.w - 1; x++) { const d = W.fld ? W.fld[y * W.w + x] : 255; if (d < from || d > to) continue; const p = { x: x + .5, y: y + .5 }; if (!open(p.x, p.y) || '~fmi^='.includes(H.tile(W, p.x, p.y))) continue;
    if (W.things.some(t => !t.gone && H.dist(t, p) < (t.kind === 'door' || t.kind === 'enter' ? 5 : 2)) || W.foes.some(f => H.dist(f, p) < (f.guardian ? 15 : 6))) continue; out.push([p, (T ? H.dist(p, T) - H.dist(L, T) : 0) + W.rng() * 4]); }
  return out.length ? out.sort((a, b) => a[1] - b[1])[0][0] : null;
}
const around = (W, H, p, r) => { for (let k = 0; k < 24; k++) { const a = W.rng() * TAU, q = { x: p.x + cos(a) * r, y: p.y + sin(a) * r }; if (!H.solid(W, q.x, q.y) && !H.solid(W, q.x + .4, q.y) && !H.solid(W, q.x - .4, q.y) && (W.fld ? W.fld[floor(q.y) * W.w + floor(q.x)] : 0) < 20) return q; r = max(2.5, r * .96); } return { x: p.x, y: p.y }; };
const locals = W => { const l = Object.values(W.area.marks || {}).flatMap(m => m.pack || []).filter(id => { const f = C.foes[id]; return f && f.hp < 90 && !f.heavy && !f.thief && !f.twin && !f.beat && !f.dome && !f.mirror && (f.speed ?? 2) > 1 && !(f.attacks || []).some(a => ['burst', 'burrow', 'summon', 'mend'].includes(a.do)); }); return l.length ? l : ['husk', 'mite']; };
const some = (W, n) => { const l = locals(W); return Array.from({ length: n }, () => l[floor(W.rng() * l.length)]); };
const thing = (W, look, p, o) => { const t = { kind: 'road', look, x: p.x, y: p.y, t: 0, r: .4, m: {}, hit: 0, face: 1, act: 'idle', ...o }; W.things.push(t); return t; };
// One line after another over the speaker's head. 'you' is the hero being steered.
function speak(W, H, lines, u, wait = 0) { let t = wait; for (const [who, text] of lines || []) { if (C.heroes[who] && !W.units.some(h => h.id === who)) continue; H.later(W, t, () => { if (!who) return H.say(W, 'say', { lines: [[who, text]] }); const s = who === 'knight' || who === 'mouse' ? u : W.units.find(h => h.id === who && !h.down) || H.lead(W); H.say(W, 'roadsay', { u: s || u, text, who }); }); t += 1.2 + text.length * .045; } return t; }
const task = (W, H, text) => { W.task = text; H.say(W, 'task', { text }); };
function prize(W, H, x, y, from, n) { H.loot(W, from, x, y); for (let i = 0; i < n; i++) H.drop(W, { kind: 'heart', n: 1 }, x, y); }
function over(W, H, R, won) { R.done = true; task(W, H, ''); H.say(W, 'roadend', { kind: R.kind, won, x: R.x, y: R.y }); }

const BEGIN = {
  cart(W, H, R, p) { const t = R.o = thing(W, 'pie-cart', p, { kind: 'cart', r: .55, hp: 4, max: 4, born: W.t, hurtT: 0, roll: 0, dir: atan2(H.lead(W).y - p.y, H.lead(W).x - p.x) }); W.cart = t; R.end = 24; for (const id of ['mite', 'mite', 'mite']) { const q = around(W, H, p, 2.4), f = H.foe(W, id, q.x, q.y, { called: true }); f.awake = true; } speak(W, H, words(W, 'cart', 'roll'), t); task(W, H, 'Strike the runaway cart'); },
  ducks(W, H, R, p) { R.l = [0, 1, 2].map(i => thing(W, 'duckling', { x: p.x + cos(i * 2.1) * .5, y: p.y + sin(i * 2.1) * .4 }, { n: i, r: .15 })); R.end = 1e9; },
  hat(W, H, R, p) { R.o = thing(W, 'hat', p); R.l = []; const kinds = [...new Set(locals(W))], a = kinds[floor(W.rng() * kinds.length)], b = kinds.filter(k => k !== a)[floor(W.rng() * (kinds.length - 1))] || a; for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const q = around(W, H, { x: p.x + (s ? 1.6 : -1.6), y: p.y }, .9), f = H.foe(W, s ? b : a, q.x, q.y, { feud: s + 1 }); f.awake = true; f.max = f.hp = Math.round(f.hp * 1.6); R.l.push(f); } R.end = 60; },
  knight(W, H, R, p) { const n = min(5, R.met), f = R.o = H.foe(W, 'knight', p.x, p.y, { duel: 'wait', armour: 0 }); f.attacks = STYLES[n]; f.max = f.hp = Math.round(f.hp * (1 + n * .14)); f.speed *= 1 + n * .03; f.name = ((C.road || {}).knight || {}).name || f.name; R.end = 1e9; },
  star(W, H, R, p) { H.say(W, 'starfall', { x: p.x, y: p.y, T: 1.05 }); speak(W, H, words(W, 'star', 'fall'), H.lead(W), 1.4); H.later(W, 1.05, () => { R.o = thing(W, 'star', p, { k: 0, solid: true, r: .38 }); H.say(W, 'boom', { x: p.x, y: p.y, r: 2.6 }); H.area(W, p.x, p.y, 2.6, f => { H.shove(W, f, atan2(f.y - p.y, f.x - p.x), 9); H.stun(W, f, 1); }); }); R.end = 90; R.wave = 0; },
};
const RUN = {
  cart(W, H, R, dt) { const t = R.o, L = H.lead(W); if (t.stopped) return; t.roll += dt * 9; t.hit = max(0, t.hit - dt * 5);
    // it goes where it likes, but never far from you, and turns away from walls
    if ((t.think = (t.think || 0) - dt) <= 0) { t.think = .12; const d = H.dist(t, L), want = d > 5 ? atan2(L.y - t.y, L.x - t.x) : t.dir + (W.rng() - .5) * .7; let b = t.dir, m = -9; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; let free = 0; for (const q of [.7, 1.3, 2, 2.8]) { if (H.solid(W, t.x + cos(a) * q, t.y + sin(a) * q)) break; free++; } const v = free + cos(H.turn(want, a)) * (d > 5 ? 2.4 : 1.1) + cos(H.turn(t.dir, a)) * .8; if (v > m) { m = v; b = a; } } t.aim = b; }
    t.dir += H.clamp(H.turn(t.dir, t.aim ?? t.dir), -dt * 5, dt * 5); const v = 4.3 - (1 - t.hp / t.max) * 1.2; H.slide(W, t, cos(t.dir) * v * dt, sin(t.dir) * v * dt); if (abs(cos(t.dir)) > .25) t.face = cos(t.dir) > 0 ? 1 : -1;
    for (const f of [...W.foes]) if (H.dist(f, t) < f.r + .6 && !(f.bumped > W.t)) { f.bumped = W.t + .8; f.awake = true; H.hurt(W, f, 9 * W.scale, null, { heavy: true, how: 'cart' }); if (!f.dead) { H.shove(W, f, t.dir + (W.rng() - .5), 9); H.stun(W, f, .8); } H.say(W, 'carthit', { x: f.x, y: f.y }); }
    for (const h of H.standing(W)) if (H.dist(h, t) < h.r + .5 && h.dash <= 0 && !(h.bumped > W.t)) { h.bumped = W.t + 1; const a = atan2(h.y - t.y, h.x - t.x); h.kx += cos(a) * 5; h.ky += sin(a) * 5; }
    if ((t.tick = (t.tick || 0) - dt) <= 0) { t.tick = .25; H.say(W, 'cartroll', { x: t.x, y: t.y }); }
    if (R.t > R.end) { t.gone = true; W.cart = null; H.say(W, 'poof', t); speak(W, H, words(W, 'cart', 'lost'), H.lead(W)); over(W, H, R, false); } },
  ducks(W, H, R, dt) { const L = H.lead(W), a = R.l[0]; if (!R.found) { if (H.dist(a, L) < 2.2) { R.found = true; H.say(W, 'quack', { x: a.x, y: a.y, n: 0 }); speak(W, H, words(W, 'ducks', 'find'), L); task(W, H, 'Take the ducklings to a lantern'); R.from = { x: L.x, y: L.y }; } return; }
    R.l.forEach((d, i) => { const to = i ? R.l[i - 1] : L, q = H.dist(d, to), gap = i ? .5 : .85; if (q > 9) { d.x = L.x; d.y = L.y; } if (q > gap) { const w = i || q < 3 ? atan2(to.y - d.y, to.x - d.x) : H.way(W, d, to), v = min(7.5, (q - gap) * 7) * dt; H.slide(W, d, cos(w) * v, sin(w) * v); d.act = v / dt > .5 ? 'run' : 'idle'; if (abs(cos(w)) > .25) d.face = cos(w) > 0 ? 1 : -1; } else d.act = 'idle'; if (W.rng() < dt * .22) H.say(W, 'quack', { x: d.x, y: d.y, n: i }); });
    const lamp = W.things.find(t => t.kind === 'lantern' && t.lit && H.dist(t, L) < 2.4 && (hypot(t.x - R.from.x, t.y - R.from.y) > 6 || t.t < 3)); if (lamp && awake(W, H) < 1 || W.done) { const p = lamp || L; R.x = a.x; R.y = a.y; for (const d of R.l) { d.act = 'cheer'; d.leave = W.t + 3.2 + d.n * .15; } H.say(W, 'ducks', { x: p.x, y: p.y, n: 3 }); speak(W, H, words(W, 'ducks', 'home'), L, .4); prize(W, H, a.x, a.y, 'elite', 1); over(W, H, R, true); } },
  hat(W, H, R, dt) { const L = H.lead(W), l = R.l = R.l.filter(f => !f.dead), near = H.dist(R.o, L); if (!R.found && near < 7) { R.found = true; R.t = 0; speak(W, H, words(W, 'hat', 'see'), L); task(W, H, 'Win the hat'); }
    if (!R.found) { for (const f of l) f.hp = max(f.hp, f.max * .7); return; } const sides = new Set(l.map(f => f.feud)); if (!R.turned && (W.angry || sides.size < 2 || R.t > 11)) { R.turned = true; W.angry = false; for (const f of l) { f.feud = 0; f.plan = null; f.rest = .5; } if (l.length) H.say(W, 'spot', { u: l[0], x: R.o.x, y: R.o.y - .5 }); }
    if (!l.length) { R.o.gone = true; R.x = R.o.x; R.y = R.o.y; H.say(W, 'hatwon', { x: R.x, y: R.y }); speak(W, H, words(W, 'hat', 'won'), L, .3); prize(W, H, R.x, R.y, 'elite', 1); over(W, H, R, true); } else if (H.dist(R.o, L) > 20) { for (const f of l) { f.dead = true; f.gone = 0; } W.foes = W.foes.filter(f => !l.includes(f)); R.o.gone = true; over(W, H, R, false); } },
  knight(W, H, R, dt) { const f = R.o, L = H.lead(W), d = H.dist(f, L); f.st.sleep = f.st.fire = 0;
    if (f.duel === 'wait') { f.want = [0, 0]; f.dir = atan2(L.y - f.y, L.x - f.x); if (d < 4.6 && !L.down && awake(W, H, f) < 1) { f.duel = 'bow'; f.act = 'bow'; f.actT = 0; f.actD = 1.3; H.say(W, 'duelbow', { u: f, x: f.x, y: f.y, name: f.name }); R.go = W.t + max(1.6, min(6.5, speak(W, H, words(W, 'knight', 'meet', R.met), f, .2))); } return; }
    if (f.duel === 'bow') { if (W.t < R.go) { f.dir = atan2(L.y - f.y, L.x - f.x); if (f.act !== 'bow') { f.act = 'idle'; } return; } f.duel = 'on'; f.awake = true; f.rest = .4; W.duel = f; H.say(W, 'duelon', { x: f.x, y: f.y }); task(W, H, 'Duel ' + f.name.replace(/^The /, 'the ')); return; }
    if (f.duel === 'on' && d > 15) leave(W, H, R, 'knight', 'idle', false); },
  star(W, H, R, dt) { const t = R.o; if (!t) return; const L = H.lead(W), near = !L.down && H.dist(t, L) < 3.6; if (!R.found) { if (near) { R.found = true; R.t = 0; speak(W, H, words(W, 'star', 'hold'), L); task(W, H, 'Guard the star'); } else if (R.t > 60) { t.gone = true; over(W, H, R, false); } return; }
    R.end = 1e9; if (near) { t.k = min(1, t.k + dt / 20); for (const h of H.standing(W)) if (H.dist(h, t) < 3.6) h.hp = min(h.max, h.hp + h.max * .02 * dt); } t.near = near; if ((R.tick = (R.tick || 0) - dt) <= 0 && near) { R.tick = .5; H.say(W, 'starfill', { x: t.x, y: t.y, k: t.k }); }
    const at = [.02, .3, .62][R.wave]; if (t.k > at) { const n = R.wave++; for (const id of some(W, 3 + n)) { const q = around(W, H, t, 6), f = H.foe(W, id, q.x, q.y, { called: true }); f.awake = true; f.rest = .6; H.say(W, 'poof', q); } }
    if (H.dist(t, L) > 22) { t.gone = true; for (const f of [...W.foes]) if (f.called) { f.dead = true; f.gone = 0; } W.foes = W.foes.filter(f => !f.dead); over(W, H, R, false); return; }
    if (t.k >= 1) { t.open = true; t.solid = false; t.leave = W.t + 2.5; R.x = t.x; R.y = t.y; H.say(W, 'staropen', { x: t.x, y: t.y }); H.area(W, t.x, t.y, 7, f => { H.hurt(W, f, 60 * W.scale, L, { full: true, heavy: true }); if (!f.dead) H.shove(W, f, atan2(f.y - t.y, f.x - t.x), 10, L); }); for (const h of H.standing(W)) h.hp = h.max; W.meter = 1; speak(W, H, words(W, 'star', 'open'), L, .6); W.big = true; prize(W, H, t.x, t.y, 'chest', 1); W.big = false; over(W, H, R, true); } },
};
const awake = (W, H, not) => W.foes.filter(f => f !== not && f.awake && H.dist(f, H.lead(W)) < 9).length;
// The knight steps out of the fight and becomes somebody standing in the road, then goes.
function leave(W, H, R, look, act, won) { const f = R.o; f.dead = true; f.gone = 0; W.foes = W.foes.filter(g => g !== f); W.duel = null; for (const s of W.shots) if (s.by === f) s.t = 0; const t = thing(W, look, f, { act, face: f.face }); t.leave = W.t + (act === 'idle' ? .1 : 5.5); R.x = f.x; R.y = f.y; over(W, H, R, won); return t; }
// Called by world.js when the knight has had enough, or the hero has. Nobody falls down in a duel.
function yielded(W, H, won) { const R = W.moment; if (!R || R.kind !== 'knight' || R.done) return; const L = H.lead(W), t = leave(W, H, R, 'knight', won ? 'kneel' : 'bow', won); H.say(W, 'duelend', { x: t.x, y: t.y, won }); speak(W, H, words(W, 'knight', won ? 'lose' : 'win', won ? R.met : null), t, .7); if (won) { W.kills++; H.say(W, 'xp', { n: Math.round(26 * 4 * W.scale), x: t.x, y: t.y }); W.big = R.met > 1; prize(W, H, t.x, t.y, 'chest', 1); W.big = false; } else { L.hp = max(L.hp, Math.round(L.max * .5)); L.safe = 2; H.drop(W, { kind: 'heart', n: 1 }, t.x, t.y); } }
function knock(W, H, t, by, power) { if (t.stopped || W.t < t.hurtT || W.t - t.born < .5) return; t.hurtT = W.t + .22; t.hp -= power > 2 ? 2 : 1; t.hit = 1; const R = W.moment; H.say(W, 'carthit', { x: t.x, y: t.y, k: t.hp / t.max }); if (by && by.x != null) t.dir = atan2(t.y - by.y, t.x - by.x); if (t.hp > 0) return; t.stopped = true; W.cart = null; t.solid = true; R.x = t.x; R.y = t.y; H.say(W, 'cartstop', { x: t.x, y: t.y }); speak(W, H, words(W, 'cart', 'stopped'), t, .3); prize(W, H, t.x, t.y + .4, 'elite', 3); over(W, H, R, true); }

const lampFor = (W, H, R) => { const L = H.lead(W), l = W.things.filter(t => t.kind === 'lantern' && (!t.lit || hypot(t.x - R.from.x, t.y - R.from.y) > 6)); return l.sort((a, b) => H.dist(a, L) - H.dist(b, L))[0] || null; };
function begin(W, H, kind, p) { const R = W.moment = { kind, t: 0, x: p.x, y: p.y, met: W.opts.rival ? W.opts.rival() : 0 }; BEGIN[kind](W, H, R, p); H.say(W, 'road', { kind, x: p.x, y: p.y }); return R; }
function step(W, H, dt) {
  const R = W.moment; for (const t of W.things) if (t.leave && W.t > t.leave && !t.gone) { t.gone = true; H.say(W, 'poof', t); }
  if (R) { if (!R.done) { R.t += dt; RUN[R.kind](W, H, R, dt); W.aim = R.done || W.fight ? null : R.kind === 'ducks' ? (R.found ? lampFor(W, H, R) : null) : R.kind === 'knight' ? null : R.kind === 'cart' || R.found ? R.o : null; } else W.aim = null; return; }
  // wait for a quiet stretch once the area has got going
  if (W.over || W.done || W.fight || W.t < (W.opts.roadAfter ?? 22) || W.kills < 3 && W.t < 60) return; W.quiet = W.heat < .06 && W.calmT > 2 ? (W.quiet || 0) + dt : 0; if (W.quiet < 2.5) return; W.quiet = 1.5;
  const p = spot(W, H, W.opts.road === 'ducks' ? .8 : W.opts.road === 'cart' ? 1.4 : 1.7); if (p) begin(W, H, W.opts.road, p);
}
root.Road = { KINDS, STYLES, choose, spot, begin, step, yielded, knock };
if (typeof module !== 'undefined') module.exports = root.Road;
})(typeof window === 'undefined' ? globalThis : window);
