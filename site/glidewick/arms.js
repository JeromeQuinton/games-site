// Mystical weapons and the shadows they are for. Rules only: no drawing, no clock, no randomness, so the same presses always give the same ride.
// Used only by roads that go through Arms.finish(C). Weapons are found on the road, change what the one press does, run out, and take one knock for you.
(function (root) {
const { THINGS, DT, addFlow, clamp, surf, near, mainY } = root.Core;
// The one table of numbers. `full` is a whole charge: arrows, seconds of fire, slams. `more` is a whole charge after the first step bought (arms-grow.js); the second step gives each its own trick, marked `grown(S, k) > 1` below.
const KIND = [null,
  { id: 'bow', name: 'Moonbow', say: 'Jump, then let go to shoot', col: '#9fd8ff', full: 7, more: 10, speed: 32, reach: 30 },
  { id: 'star', name: 'Starfire', say: 'Hold to fly. Burn what is below', col: '#ffb13c', full: 6, more: 8, top: 8, back: 2.8, front: 1.5, deep: 14 },
  { id: 'bell', name: 'Thunderbell', say: 'Tap again in the air to slam', col: '#d9a6ff', full: 7, more: 10, speed: 30, reach: 13, wide: 3.2 }];
// r: size. hp: hits it takes. hard: arrows glance off it. ahead: it keeps this far in front of you while it lasts.
const FOE = { snuff: { r: 1.05, hp: 1 }, shell: { r: 1.1, hp: 1, hard: 1 }, caster: { r: 1.35, hp: 3, ahead: 13 }, eater: { r: 2.5, hp: 4, ahead: 13 } };
// The Lampeater: three goes of LEG units each, one for each weapon. hp for each go. Every go you win frees one of the lights it swallowed.
const LEG = 104, EATER = [5, 8, 3], BALL = { from: 8.4, tell: 15, pace: .5, r: .75 };
THINGS.arm = { make: it => ({ k: it[3] }), touch(S, C, o, i, dx, dy) { if (Math.abs(dx) < 1.9 && Math.abs(dy) < 2.7) { S.got[i] = 1; grant(S, o.k); S.ev.push(['arm', i]); } } };
THINGS.foe = { make: (it, x, top) => ({ k: it[3] || 'snuff', y0: top, a: it[3] === 'snuff' || !it[3] ? it[4] == null ? .4 : it[4] : 0, len: it[4] || 70, hp: it[5] || FOE[it[3] || 'snuff'].hp }) };

const ground = (C, x) => { for (const i of near(C, x).pieces) { const p = C.pieces[i]; if (p.main && x >= p.x0 && x <= p.x1) return surf(p, x, x); } return mainY(C, x); };
const solid = (S, C, x) => near(C, x).pieces.some(i => { const p = C.pieces[i]; return x >= p.x0 && x <= p.x1 && !(p.frail && S.broke[i]) && surf(p, x, S.x) > S.y - .5; });
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const val = (S, k, d) => S.foes && k in S.foes ? S.foes[k] : d, put = (S, k, v) => { S.foes = Object.assign({}, S.foes, { [k]: v }); };
// Which go the Lampeater is on, and how far into it.
const leg = (S, o) => { const u = S.x - o.x; return { n: clamp(Math.floor(u / LEG), 0, 2), u: u - clamp(Math.floor(u / LEG), 0, 2) * LEG, all: u }; };
// What it does on this go: 0 hovers, 1 charges, 2 goes to ground. And how many hits that go takes.
const doing = (C, n) => C.goes ? C.goes[n] : n, tough = (C, n) => Math.max(1, Math.round(EATER[doing(C, n)] * (C.hard || 1)));
const beaten = (S, i, n) => val(S, 'e' + i + n, 0) === 1;
// Where a shadow is while you are at S.x. null: not here.
function at(S, C, o, i) {
  const u = S.x - o.x;
  if (o.k === 'snuff') return u < -34 || u > 9 ? null : { x: o.x - u * .2, y: o.y + Math.sin(S.x * .32 + o.x) * o.a };
  if (o.k === 'shell') { if (u < -34 || u > 9) return null; const x = o.x - u * .1; return { x, y: ground(C, x) - .85 }; }
  if (o.k === 'juggler') return root.Arms.Glass.at(S, C, o);
  if (o.st != null) return root.Arms.King.at(S, C, o);
  if (o.k === 'caster') { if (u < 0 || u > o.len + 12) return null; const x = S.x + 13 + (1 - ease(u / 11)) * 16 + ease((u - o.len) / 12) * 18; return { x, y: ground(C, x) - 3.1 - 1.5 * Math.sin(u * .11) - (1 - ease(u / 11)) * 5 - ease((u - o.len) / 12) * 6, out: u > o.len }; }
  if (u < -2 || u > LEG * 3 + 10) return null; const q = leg(S, o), v = q.u, hurt = beaten(S, i, q.n) ? ease((S.x - val(S, 'x' + i + q.n, S.x)) / 9) : 0, gone = q.all > LEG * 3 - 8 ? ease((q.all - LEG * 3 + 8) / 14) : 0;
  // It backs off between goes, and when a go is won.
  const away = Math.max(hurt, gone, 1 - ease(v / 14), ease((v - LEG + 8) / 8)); let d = 13, h = 3.2;
  const m = doing(C, q.n); if (m === 0) h = 3.3 + 1.6 * Math.sin(v * .11);
  else if (m === 1) { const c = (1 - Math.cos((v - 14) * .26)) / 2; d = v < 14 ? 13 : 13 - 13.4 * c * c; h = 2.2; }
  else { d = 7.5 + 2.2 * Math.sin(v * .14); h = 2; }
  const x = S.x + d + away * 17; return { x, y: ground(C, x) - h - away * 5, out: away > .55, n: q.n, m };
}
// Balls of dark, rolled at you along the road. Where each meets you is fixed.
function balls(S, C, o, i, far = 0) {
  const out = [], u = S.x - o.x, add = (X, key) => { const d = X - S.x; if (d < (far ? -4 : -1) || d > BALL.tell || val(S, key, 0)) return; out.push({ X, key, d, live: d <= BALL.from }); };
  if (o.k === 'caster') { for (let n = 0, X = 24; X < o.len; n++, X += 19 / Math.max(1, C.hard || 1)) if (u > X - BALL.tell - 1 && u < X + 5) add(o.x + X, 'b' + i + n); }
  else if (o.k === 'eater') { const q = leg(S, o), m = doing(C, q.n), far = 1 / Math.max(1, C.hard || 1); if (m !== 1 && !beaten(S, i, q.n)) for (let n = 0, X = m ? 34 : 30; X < LEG - 12; n++, X += (m ? 21 : 19) * far) add(o.x + q.n * LEG + X, 'b' + i + q.n + n); }
  for (const b of out) { const x = S.x + b.d * (1 + BALL.pace), p = at(S, C, o, i), k = clamp(b.d / BALL.from, 0, 1); b.x = x; const g = ground(C, x) - .9; b.y = p ? g + (p.y - g) * k * k * k : g; } return out;
}
const grown = (S, k) => S.grow ? S.grow[k] || 0 : 0, full = (S, k) => { const n = grown(S, k) ? KIND[k].more : KIND[k].full; return !S.hard || S.hard === 1 ? n : Math.max(3, Math.round(n / S.hard)); }, ROLL = { speed: 24, reach: 20 };
function drop(S) { S.arm = 0; S.amt = 0; S.slam = 0; }
function grant(S, k) { S.arm = k; S.amt = full(S, k); S.slam = 0; S.hot = 0; S.armT = S.t; S.used = Object.assign({}, S.used, { [k]: 1 }); }
function spend(S, n) { S.amt -= n; if (S.amt <= .001) { const k = S.arm; drop(S); S.ev.push(['armout', k]); } }
// Before a knock counts: a weapon is lost instead of a light.
function spared(S, what) { if (!S.arm) return false; const k = S.arm; drop(S); S.hot = 0; S.inv = 1.3; S.ev.push(['armlost', k, what]); return true; }

function free(S, C, i, how) { const o = C.items[i], p = at(S, C, o, i) || o; S.got[i] = 1; S.run = S.t - (S.runT == null ? -9 : S.runT) < 1.3 ? (S.run || 0) + 1 : 1; S.runT = S.t; S.best = Math.max(S.best || 0, S.run); S.motes += 2; addFlow(S, 1); S.ev.push(['freed', i, { x: p.x, y: p.y, how, run: S.run }]); }
function strike(S, C, i, how, n = 1) {
  const o = C.items[i], p = at(S, C, o, i); if (!p || p.out) return false;
  if (o.st != null) return root.Arms.King.strike(S, C, i, how, n, p);
  if (o.k === 'juggler' && how !== 'glass' && how !== 'arrow') return false;
  if (FOE[o.k].hard && how === 'arrow') { S.ev.push(['glance', i, p]); return true; }
  if (o.k === 'eater') {
    if (beaten(S, i, p.n)) return false; const key = 'h' + i + p.n, hp = val(S, key, tough(C, p.n)) - n; put(S, key, hp); addFlow(S, .5); if (hp > 0) { S.ev.push(['struck', i, p]); return true; }
    put(S, 'e' + i + p.n, 1); put(S, 'x' + i + p.n, S.x); S.eaten = (S.eaten || 0) + 1; const full = S.lights >= S.G.cap; if (!full) S.lights++; S.motes += 10; addFlow(S, 2); S.ev.push(['lamp', i, { x: p.x, y: p.y, n: S.eaten, full }]); if (S.eaten === 3) S.ev.push(['eaterdone', i, p]); return true;
  }
  const hp = val(S, 'h' + i, o.hp) - n; if (hp <= 0) free(S, C, i, how); else { put(S, 'h' + i, hp); S.ev.push(['struck', i, p]); } return true;
}
function thunder(S, C) { S.slam = 0; S.shots = (S.shots || []).concat({ t: 'wave', x: S.x, y: S.y, x0: S.x }); S.ev.push(['thunder']); for (const i of C.foes) { if (S.got[i]) continue; const p = at(S, C, C.items[i], i); if (p && Math.abs(p.x - S.x) < KIND[3].wide + FOE[C.items[i].k].r && p.y > S.y - 5) strike(S, C, i, 'bell'); } burn(S, C, S.x - 3, S.x + 3.5); if (S.arm === 3) spend(S, 1); }
// Thorns on the ground go up in sparks.
function burn(S, C, a, b) { for (const j of [a, b]) for (const i of near(C, j).items) { const o = C.items[i]; if (!S.got[i] && o.t === 'bramble' && o.x > a && o.x < b && o.y > S.y - 1) { S.got[i] = 1; S.motes++; S.ev.push(['burnt', i]); } } }

// Once a step, before the courier moves.
function tick(S, C) {
  S.hard = C.hard; const down = S.down, press = down && !S.adown, let_go = !down && S.adown; S.adown = down;
  if (S.mode !== 'run') { if (S.arm) drop(S); S.shots = null; S.hot = 0; return; }
  const air = S.on < 0 && !S.ride && !S.carry && !S.swing && S.rope < 0;
  if (S.arm === 1 && let_go && !S.ride && S.amt >= 1 && S.t - (S.shotT || -9) > .3 /* a moment to draw again, so drumming the screen is no use */) { S.shots = (S.shots || []).concat({ t: 'arrow', x: S.x + 1, y: S.y - 1.3, x0: S.x, h: ground(C, S.x) - S.y + 1.3 }); S.ev.push(['shoot']); S.amt--; S.shotT = S.t; }
  S.fire = 0;
  if (S.arm === 2 && down && air && S.airT > .1) {
    const h = ground(C, S.x) - S.y, want = clamp((KIND[2].top - h) * 5, -4, 9.5); S.vy += clamp(-want - S.vy, -62 * DT, 62 * DT) - 21 * DT; S.launched = true; S.jumped = false; S.vx += clamp(S.G.base + 2 - S.vx, -4 * DT, 9 * DT); S.fire = 1; S.hot = (S.hot || 0) + DT;
    if (Math.round(S.t * 60) % 6 === 0) { for (const i of C.foes) { if (S.got[i]) continue; const p = at(S, C, C.items[i], i), r = p && FOE[C.items[i].k].r; if (p && p.x > S.x - KIND[2].back - r + 1 && p.x < S.x + KIND[2].front + r - 1 && p.y > S.y && p.y < S.y + KIND[2].deep) strike(S, C, i, 'star'); } burn(S, C, S.x - KIND[2].back, S.x + KIND[2].front); }
    spend(S, DT);
  }
  // Grown Starfire: let go after a proper burn and an ember drops and rolls on along the road.
  if (!S.fire && S.hot) { if (S.hot > .35 && grown(S, 2) > 1 && solid(S, C, S.x)) { S.shots = (S.shots || []).concat({ t: 'ember', x: S.x, y: ground(C, S.x), x0: S.x }); S.ev.push(['ember']); } S.hot = 0; }
  // The bell: a press in the air drops you like a stone. Never over a gap.
  if (S.slam) {
    if (S.on >= 0 || S.jumped && S.airT < .03) { const h = S.t - S.slam; S.s = Math.max(S.s, S.G.base); S.x = S.x; if (h >= 0) thunder(S, C); /* grown: still holding, so up again */ if (down && S.on >= 0 && grown(S, 3) > 1) { S.on = -1; S.vy = -15; S.vx = Math.max(S.vx, S.G.base); S.airT = .01; S.coy = S.buf = 0; S.launched = true; S.jumped = false; S.ev.push(['spring']); } }
    else if (!air) S.slam = 0; else { S.vy = 26; S.buf = 0; }
  } else if (S.arm === 3 && press && air && S.airT > .12 && S.coy <= 0 && solid(S, C, S.x + 1) && solid(S, C, S.x + S.vx * .3)) { S.slam = S.t; S.vy = 26; S.launched = true; S.jumped = false; S.ev.push(['slam']); }
  if (S.shots && S.shots.length) fly(S, C);
  if (S.arm === 1 && S.amt < 1 && !(S.shots || []).some(s => s.t === 'arrow')) spend(S, 1);
  meet(S, C);
}
// Arrows skim at the height they were loosed; the bell's wave runs along the road.
function fly(S, C) {
  const keep = []; for (const s0 of S.shots) {
    const s = Object.assign({}, s0), arrow = s.t === 'arrow', ember = s.t === 'ember', K = ember ? ROLL : KIND[arrow ? 1 : 3], was = s.x; s.x += s.back ? -14 * DT : (K.speed + (arrow ? 8 : ember ? 0 : 6)) * DT; const a = Math.min(was, s.x), z = Math.max(was, s.x); const g = ground(C, s.x); if (arrow) s.y += clamp(g - s.h - s.y, -9 * DT, 9 * DT); else s.y = g; let spent = s.back ? s.x < S.x - 2 : s.x - s.x0 > K.reach;
    // Grown Moonbow: an arrow on its way home, caught, is an arrow kept.
    if (s.back && S.arm === 1 && Math.abs(s.x - S.x) < 1.2 && Math.abs(s.y - (S.y - 1.3)) < 2) { S.amt = Math.min(full(S, 1), S.amt + 1); S.ev.push(['caught']); continue; }
    if (ember) burn(S, C, a - .5, z + .5);
    for (const i of C.foes) { if (S.got[i] || s.hit && s.hit.includes(i)) continue; const o = C.items[i], p = at(S, C, o, i); if (!p) continue; const r = FOE[o.k].r; if (ember && FOE[o.k].hp > 1) continue;
      if (p.x + r > a && p.x - r < z && (arrow ? Math.abs(p.y - s.y) < r + .55 : p.y > s.y - r - 2.2)) { if (strike(S, C, i, arrow ? 'arrow' : ember ? 'star' : 'bell')) { /* an arrow that finds its mark comes back to you */ if (arrow && !s.hit && S.arm === 1 && !FOE[o.k].hard) S.amt = Math.min(full(S, 1), S.amt + 1); s.hit = (s.hit || []).concat(i); if (arrow && (FOE[o.k].hard || FOE[o.k].hp > 1)) spent = true; } }
      if ((o.k === 'caster' || o.k === 'eater') && !p.out) for (const b of balls(S, C, o, i)) if (b.live && b.x > a - .8 && b.x < z + .8 && (arrow ? Math.abs(b.y - s.y) < 1.3 : 1)) { put(S, b.key, 1); addFlow(S, 1); S.ev.push(['ballpop', null, { x: b.x, y: b.y }]); } }
    if (spent && arrow && !s.back && !s.hit && grown(S, 1) > 1) { s.back = 1; spent = false; }
    if (!spent) keep.push(s);
  } S.shots = keep;
}
// Bumping into them. Landing on a small one sends you up again, with or without a weapon.
function meet(S, C) {
  if (S.ride) return; const cx = S.x, cy = S.y - 1.1;
  for (const i of C.foes) { if (S.got[i]) continue; const o = C.items[i], p = at(S, C, o, i); if (!p) continue; const r = FOE[o.k].r, dx = cx - p.x, d = Math.hypot(dx, cy - p.y);
    if (o.k === 'caster' || o.k === 'eater') for (const b of balls(S, C, o, i)) if (b.live && (S.arm === 4 ? b.d < -.4 : b.d < .35 && b.d > -.5)) { put(S, b.key, 1); if (S.y > b.y - .55) root.Core.hurt(S, 'dark'); else { addFlow(S, 1, 'skim'); } }
    if (o.k !== 'eater' && o.k !== 'caster' && o.k !== 'palm' && dx > 6 && !S.got[i]) { S.got[i] = 3; continue; }
    if (p.out || o.k === 'palm') continue;
    if (S.slam && d < r + 1.7 && S.y < p.y + r) { S.vy = -14; S.on = -1; S.airT = .13; S.slam = 0; S.launched = true; strike(S, C, i, 'bell'); S.shots = (S.shots || []).concat({ t: 'wave', x: S.x, y: S.y, x0: S.x }); S.ev.push(['thunder']); if (S.arm === 3) spend(S, 1); continue; }
    if (o.k === 'snuff' && S.vy > 0 && S.on < 0 && d < r + .95 && S.y < p.y + .9) { S.vy = -13.5; S.jumped = false; S.launched = true; S.airT = .01; free(S, C, i, 'stomp'); continue; }
    if (S.inv <= 0 && d < r * .82 + .45) { if (o.k === 'snuff' || o.k === 'shell') S.got[i] = 3; root.Core.hurt(S, 'dark'); } }
}
// Makes a finished course into one with weapons and shadows.
function finish(C) { C.foes = C.items.map((o, i) => o.t === 'foe' ? i : -1).filter(i => i >= 0); C.rockets = C.rockets || []; C.arms = 1; C.tick = tick; return C; }
const tally = (S, C) => { const n = C.foes.filter(i => C.items[i].k !== 'eater'); return { freed: n.filter(i => S.got[i] === 1).length, all: n.length, eater: C.foes.some(i => C.items[i].k === 'eater'), lamps: S.eaten || 0 }; };
root.Arms = { put, strike, spend, KIND, FOE, LEG, EATER, BALL, at, balls, ground, leg, beaten, val, spared, tick, finish, tally, clamp, tough, doing, full, grown };
})(globalThis);
