// What each level 3 choice looks like when it acts, so the two choices can be told apart by their attack as well as their outfit. Drawing only: game.js passes on what happened.
(function (root) {
const TAU = Math.PI * 2, INK = '#14202a', MOST = 26; let list = [], calm = false;
const GOLD = '#ffd23f', RED = '#ff4f5e', VIOLET = '#a98bff', TEAL = '#59d9c4', AMBER = '#ffb03b', BLUE = '#3f8cff', ORANGE = '#ff7a4a', STEEL = '#c3cede', ROSE = '#e0435f', LEAF = '#8fe05a';
const at = (X, Y, a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r];
// Every line has a dark edge, so it reads on pale snow as well as on dark rock.
function line(x, pts, c, w, shut) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (shut) x.closePath(); edge(x, c, w); }
function edge(x, c, w) { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = w + 3.5; x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }
function solid(x, pts, c) { x.beginPath(); for (const p of pts) x.lineTo(p[0], p[1]); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 3.5; x.stroke(); x.fillStyle = c; x.fill(); }
function blob(x, X, Y, a, b, turn, c) { x.beginPath(); x.ellipse(X, Y, a, b, turn, 0, TAU); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.fillStyle = c; x.fill(); }
function arc(x, X, Y, r, a, b, c, w) { x.beginPath(); x.arc(X, Y, Math.max(0, r), a, b); edge(x, c, w); }
function flame(x, X, Y, w, h, c, d) { for (const [k, q] of [[1, c], [.55, d]]) { const W = w * k, U = h * k; x.beginPath(); x.moveTo(X, Y - U); x.bezierCurveTo(X + W * 1.1, Y - U * .45, X + W, Y, X, Y); x.bezierCurveTo(X - W, Y, X - W * 1.1, Y - U * .45, X, Y - U); if (k === 1) { x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); } x.fillStyle = q; x.fill(); } }
const spikes = (X, Y, n, r, R, turn) => [...Array(n * 2)].map((_, i) => at(X, Y, turn + i * Math.PI / n, i % 2 ? r : R));
// One drawing for each choice. u runs from 0 to 1, and o holds where the mate and its target are.
const DRAW = {
  wide(x, o, u) { for (const s of [-1, 1]) { const f = Math.min(1, u * 2.2), pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6 * f; pts.push([o.X + s * 72 * q, o.Y - 26 - Math.sin(q * Math.PI) * 26]); } line(x, pts, GOLD, 6 * (1 - u) + 1); } },
  big(x, o, u) { for (let i = 0; i < 3; i++) { const Y = o.Y - 6 + i * 17, w = 34 - i * 7; line(x, [[o.X - w, Y - 9], [o.X, Y + 5], [o.X + w, Y - 9]], VIOLET, 6 * (1 - u) + 1); } },
  bloom(x, o, u) { for (let i = 0; i < 7; i++) { const [X, Y] = at(o.X, o.Y - 26, i * TAU / 7 + u * 1.6, 24 + u * 20); blob(x, X, Y, 8 * (1 - u * .5), 4.5 * (1 - u * .5), i * TAU / 7 + u * 1.6, i % 2 ? '#ffd1e3' : LEAF); } },
  thorn(x, o, u) { const g = Math.min(1, u * 5) * (1 - Math.max(0, u - .6)); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8, [X, Y] = at(o.X, o.Y - 20, a, 17), [P, Q] = at(o.X, o.Y - 20, a, 17 + 28 * g), n = a + 1.571, d = 6; solid(x, [[X + Math.cos(n) * d, Y + Math.sin(n) * d], [P, Q], [X - Math.cos(n) * d, Y - Math.sin(n) * d]], ROSE); } },
  triple(x, o, u) { const a = Math.atan2(o.b - o.Y + 34, o.a - o.X); for (const s of [-.55, 0, .55]) line(x, [at(o.X, o.Y - 34, a + s, 20 + u * 12), at(o.X, o.Y - 34, a + s, 31 + u * 14)], AMBER, 5 * (1 - u) + 1); },
  far(x, o, u) { const a = Math.atan2(o.b - o.Y + 30, o.a - o.X), [X, Y] = at(o.X, o.Y - 30, a, 34); solid(x, spikes(X, Y, 4, 5, 20 * (1 - u) + 4, a), '#9fd0ff'); },
  harvest(x, o, u) { const Y = o.Y - 54 - u * 12, z = Math.sin(Math.min(1, u * 2.4) * 1.571); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + u, [X, V] = at(o.X, Y, a, 19 * z); blob(x, X, V, 10 * z, 5.5 * z, a, GOLD); } blob(x, o.X, Y, 9 * z, 9 * z, 0, '#8a5a24'); },
  spark(x, o, u) { const f = Math.min(1, u * 1.5), X = o.X + (o.a - o.X) * f * f, Y = o.Y - 46 + (o.b - o.Y + 46) * f * f; line(x, [[X + (o.X - X) * .16, Y - 30], [X - 7, Y - 14], [X + 7, Y - 12], [X, Y + 4]], '#ffe45c', 4); solid(x, spikes(X, Y, 5, 6, 14, u * 9), VIOLET); },
  shove(x, o, u) { for (let i = 0; i < 3; i++) { const v = u * 1.5 - i * .16; if (v < 0) continue; const Y = o.Y - 2 + v * 80, w = 40 + v * 34; x.globalAlpha *= .95; line(x, [[o.X - w, Y - 15], [o.X, Y + 9], [o.X + w, Y - 15]], '#c79be0', 9 * Math.max(.15, 1 - v)); } },
  wide4(x, o, u) { for (let i = 0; i < 3; i++) { const v = u * 1.35 - i * .17; if (v > 0 && v < 1) arc(x, o.X, o.Y - 25, v * o.r, 0, TAU, TEAL, 3.5); } },
  bonfire(x, o, u) { const h = Math.sin(Math.min(1, u * 1.5) * Math.PI); for (const d of [-29, 29]) flame(x, o.X + d, o.Y + 2, 11, 20 + 40 * h, '#ff4f2e', AMBER); },
  lick(x, o, u) { const h = Math.sin(Math.min(1, u * 1.3) * Math.PI); for (const d of [-13, 13]) flame(x, o.a + d, o.b + 20, 9, 16 + 30 * h, '#ff4f2e', AMBER); },
  slow(x, o, u) { for (let i = 0; i < 3; i++) { const f = Math.min(1, u * 1.4 + i * .13); if (f < 1) { const X = o.X + (o.a - o.X) * f, Y = o.Y - 34 + (o.b - o.Y + 34) * f; flame(x, X, Y + 9, 7, 20, BLUE, '#d6f4ff'); } } },
  drum(x, o, u) { for (const s of [0, Math.PI]) for (let i = 0; i < 3; i++) { const v = u * 1.3 - i * .15; if (v > 0 && v < 1) arc(x, o.X, o.Y - 28, 22 + v * o.r, s - .5, s + .5, GOLD, 6 * (1 - v) + 1.5); } },
  beat(x, o, u) { const r = 20 + u * o.r; line(x, spikes(o.X, o.Y - 28, 9, r * .78, r, .17), '#ff6b5e', 5 * (1 - u) + 1.5, true); },
  boots(x, o, u) { const s = o.a < o.X ? -1 : 1; for (const d of [-9, 9]) { x.beginPath(); x.arc(o.a - s * 26, o.b + d + 6, 27, s > 0 ? -1.15 + u * .5 : 2 + u * .5, s > 0 ? .9 + u * .5 : 4.3 + u * .5); edge(x, RED, 6 * (1 - u) + 1); } },
  wreck(x, o, u) { solid(x, spikes(o.a, o.b, 7, 14 + u * 12, 29 + u * 20, .3), u < .25 ? '#fff' : STEEL); blob(x, o.a, o.b, 13 * (1 - u * .5), 13 * (1 - u * .5), 0, '#4a5468'); },
  lamps(x, o, u) { for (const [X, Y] of [[o.X, o.Y - 40], [o.k ? o.k[0] : o.a, o.k ? o.k[1] : o.b]]) solid(x, spikes(X, Y, 4, 5, 24 * (1 - u) + 5, u), '#ffe45c'); },
  bounty(x, o, u) { const X = o.a, Y = o.b - 30 - Math.sin(u * Math.PI) * 26, w = Math.abs(Math.cos(u * 9)) * 10 + 2; blob(x, X, Y, w, 12, 0, GOLD); if (w > 6) blob(x, X, Y, w * .5, 6, 0, '#fff3a0'); },
  twin(x, o, u) { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const X = o.X + s * (30 + u * 26 + i * 13); line(x, [[X, o.Y - 28], [X + s * 9, o.Y - 19], [X, o.Y - 10]], '#7df0dc', 5 * (1 - u) + 1); } },
  plough(x, o, u) { const s = Math.sign(o.a - o.X) || 1; for (let i = 0; i < 3; i++) { const X = o.X + s * (u * 84 + i * 20 - 10); line(x, [[X - s * 13, o.Y - 56], [X + s * 13, o.Y - 28], [X - s * 13, o.Y]], '#ffb3d0', 9 * (1 - u) + 1.5); } }
};
const LONG = { wide: .4, big: .4, bloom: .7, thorn: .35, triple: .2, far: .2, harvest: .8, spark: .6, shove: .55, wide4: .7, bonfire: .5, lick: .45, slow: .4, drum: .55, beat: .45, boots: .28, wreck: .3, lamps: .4, bounty: .8, twin: .35, plough: .4 };
// For each mate, what its first and second choice draw. Tuff, Fern, Pebble and Marl's shove send their own words from the rules.
const PICK = { grow: ['harvest', 'spark'], ring: ['shove', 'wide4'], burn: ['bonfire', 'slow'], thrum: ['drum', 'beat'], kick: ['boots', 'wreck'], beam: ['lamps', 'bounty'], roll: ['twin', null] }, KIND = { grow: 3, ring: 4, burn: 5, thrum: 7, kick: 8, beam: 10, roll: 9 };
root.Flair = {
  LONG, PICK, KIND, set calm(v) { calm = v; }, get count() { return list.length; }, clear() { list = []; },
  // Which drawing an event calls for, or null.
  of(e, m) { if (e.t === 'show3') return e.look; if (e.t === 'shove') return e.strong ? 'plough' : null; return PICK[e.t] && !e.stone && m && m.kind === KIND[e.t] && m.level === 3 ? PICK[e.t][m.path ? 1 : 0] : null; },
  // X and Y are the mate's feet; a and b its target. One mate shows the same drawing once at a time, unless each target needs its own.
  add(look, X, Y, a = X, b = Y, r = 60) { if (!LONG[look] || list.length >= MOST) return false; if (look === 'bonfire') list.push({ look: 'lick', X, Y, a, b, r, t: 0 }); if (['bonfire', 'triple'].includes(look) && list.some(o => o.look === look && o.X === X && o.Y === Y && o.t < .12)) return false; list.push({ look, X, Y, a, b, r, t: 0 }); return true; },
  step(dt) { for (const o of list) o.t += dt; list = list.filter(o => o.t < LONG[o.look]); },
  draw(x) { for (const o of list) { const u = o.t / LONG[o.look]; x.save(); x.globalAlpha = Math.min(1, (1 - u) * 2.5) * (calm ? .55 : 1); DRAW[o.look](x, o, calm ? .3 + u * .25 : u); x.restore(); } },
  // The tail behind a level 3 boulder or pebble: X and Y now, and how far it has come.
  tail(x, look, X, Y, z, dx, dy) { if (calm) return; if (look === 'big') { for (const d of [-.72, 0, .72]) line(x, [[X + z * d, Y - z * .7], [X + z * d, Y - z * .7 - Math.min(70, dy * 1.2) * (d ? .7 : 1)]], VIOLET, 5); } else if (look === 'wide') line(x, [[X, Y - z * .6], [X, Y - z * .6 - Math.min(44, dy)]], GOLD, 4); else if (look === 'twin') { for (const d of [-7, 3]) line(x, [[X - dx * (z + 4), Y + d], [X - dx * (z + 22), Y + d]], '#7df0dc', 3.5); } },
  shot(x, look, px, py, X, Y) { const a = Math.atan2(Y - py, X - px); if (look === 'far') { line(x, [at(X, Y, a + Math.PI, calm ? 16 : 42), [X, Y]], '#9fd0ff', 5); solid(x, [at(X, Y, a, 13), at(X, Y, a + 2.3, 9), at(X, Y, a - 2.3, 9)], GOLD); } else { if (!calm) line(x, [at(X, Y, a + Math.PI, 17), [X, Y]], AMBER, 5); blob(x, X, Y, 6.5, 6.5, 0, '#ffd9a0'); } },
  // On a critter: Twine's tight knots, and the blue fire from Slow burn.
  knot(x) { for (const y of [-7, 4]) { x.beginPath(); x.moveTo(-18, y - 3); x.quadraticCurveTo(0, y + 6, 18, y - 3); edge(x, ORANGE, 4); } for (const d of [-1, 1]) blob(x, d * 9, -15, 8.5, 5, d * -.4, ORANGE); blob(x, 0, -14, 4, 4, 0, '#ffc0a0'); },
  blue(x, now) { for (const d of [-9, 0, 9]) flame(x, d, -8, 5.5, 15 + (d ? 0 : 7) + (calm ? 0 : Math.sin(now / 80 + d) * 3), BLUE, '#d6f4ff'); },
  rope: path => path === 1 ? ORANGE : path === 0 ? GOLD : null
};
})(globalThis);
