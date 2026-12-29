// The Wedding Breakfast: one hotel floor where whatever is knocked sets something else off. Rules only, no drawing. Loaded after core.js.
// Nothing here asks the player to work anything out. Every link shows itself for half a second or more before it happens.
// Off unless a run says so (run.riot, set in game.js and kept in the save): Chaos.at(run) names the floor, and without it every floor is made exactly as before. Chaos.off, set by index.html when a file it needs didn't load, turns it off for the visit.
(function (root) {
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core, K = C.kit, { W, H, R, XS, YS, dist, push, foes, rng, clear } = C, { angDiff, knock, noise2, lost, tip, upright, hits, corners, makeGuard, makeOwner, place, money } = K;
  const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), to = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  // r: how near is touching. tell: the warning, in seconds. go: how long it takes to happen.
  const KIND = { chandelier: { r: 11, tell: 0.8, go: 0.28 }, trolley: { r: 21, tell: 0.5, go: 2.6 }, cake: { r: 23, tell: 0.85, go: 0.35 }, champagne: { r: 23, tell: 0.55, go: 0.9 }, screens: { r: 12, tell: 0.5, go: 2 }, piano: { r: 27, tell: 0.6, go: 3 }, jelly: { r: 24, tell: 0, go: 0 }, waiter: { r: 15, tell: 0.7, go: 0.45 } };
  const T = { fast: 0.72, trolley: 235, piano: [90, 215], topple: 110, drop: 38, grand: 72, hush: 2, beat: 0.3 /* seconds between two things landing, so each is seen and heard */, fly: 0.55, ting: 0.9, mutter: 1.7, coda: 3.1, long: 10, calm: 0.65, me: 0.2, skate: 300, skid: 0.55, hat: 3, mine: 2.6, slips: 4, domino: 0.14, tire: [0.26, 0.85] /* the longer the chain, the less often it finds another thing to hit, so one accident rarely clears the room */ };
  const COST = { chandelier: 4200, grand: 25000, trolley: 380, cake: 950, champagne: 640, screens: 420, piano: 12000, jelly: 45, waiter: 290 };
  const at = (col, row) => ({ x: (XS[col] + XS[col + 1]) / 2, y: (YS[row] + YS[row + 1]) / 2 });
  const steer = (F, p, r) => { const q = { x: p.x, y: p.y }; push(F, q, r); return dist(p, q) > 0.6; };

  function make(seed, f = 3, alert = 0, bags = []) {
    const q = rng(seed * 2203 + f * 59), pick = a => a.splice(Math.floor(q() * a.length), 1)[0], base = C.base(f);
    const F = { loc: 'hotel', f, kind: 'chaos', show: 'chaos', plan: 'grid', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: false, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 };
    const a = Math.floor(q() * 4), b = (a + 1 + Math.floor(q() * 3)) % 4; F.start = { x: XS[a], y: YS[0] }; F.stairs = { x: XS[b], y: YS[5] };
    const things = [], thing = (kind, p, more) => { const o = { kind, x: p.x, y: p.y, mode: 'idle', t: 0, secs: 0, dir: 0, k: things.length, wob: 0, ...more }; things.push(o); return o; };
    const loot = (p, kind, v, more) => F.loot.push({ x: p.x, y: p.y, kind, w: C.ITEMS.find(i => i.kind === kind)?.w || 6, v: money(base * v * (0.9 + q() * 0.2)), ...more }), holds = (kind, v) => ({ loot: { kind, w: C.ITEMS.find(i => i.kind === kind).w, v: money(base * v) } });
    // The cake stands in the middle under the grand chandelier, and the screens run down one side. Everything else changes places.
    thing('cake', at(1, 2)); const side = q() < 0.5 ? 0 : 2, low = 1 + Math.floor(q() * 2), s0 = at(side, low), s1 = at(side, low + 1);
    thing('screens', { x: s0.x, y: (s0.y + s1.y) / 2 }, { pts: [s1, s0].flatMap(c => [-23, 0, 23].map(d => ({ x: c.x, y: c.y + d, fall: 0 }))) });
    const mid = [], ends = []; for (let col = 0; col < 3; col++) for (let row = 0; row < 5; row++) { if ((col === 1 && row === 2) || (col === side && (row === low || row === low + 1))) continue; (row % 4 ? mid : ends).push({ col, row }); }
    thing('piano', at(...cell(pick(mid)))); thing('champagne', at(...cell(pick(mid)))); thing('jelly', at(...cell(pick(mid))), { hits: 3, boing: 0 });
    const one = at(...cell(pick(mid))); thing('trolley', one, holds('gold', 3.4));
    const nook = at(...cell(pick(mid))); F.loot.push({ x: nook.x, y: nook.y + 14, kind: 'cheese', w: 6, v: money(base * 6.5), treasure: true }); F.owner = makeOwner('chef', 'cheese', nook.x, nook.y - 14, f);
    thing('trolley', at(...cell(pick(ends))), holds('vase', 2.4)); const free = []; for (let c = 0; c < 3; c++) for (let k = 1; k < 5; k++) { const p = { x: at(c, 0).x, y: YS[k], k }; if (dist(p, nook) > 60 && dist(p, things[0]) > 60 && things[1].pts.every(s => dist(s, p) > 34)) free.push(p); } const aisle = free[Math.floor(q() * free.length)], k = aisle.k; thing('trolley', aisle, holds('laptop', 1.7));
    const block = ({ col, row }) => F.blocks.push({ x: XS[col] + 20, y: YS[row + 1] + 22, w: XS[col + 1] - XS[col] - 40, h: 56, row, col, look: 20 + F.blocks.length % 3 }); while (ends.length) block(pick(ends)); while (mid.length) block(pick(mid));
    // Two ordinary chandeliers. The first hangs over a trolley. Each rope is tied to a side wall, where a hurrying thief may brush it.
    const nodes = []; for (const x of [1, 2]) for (const y of [1, 2, 3]) nodes.push({ x: XS[x], y: YS[y] }); const over = pick(nodes.filter(n => dist(n, one) > 90)), ropes = [370, 300, 230, 170]; for (const p of [one, over]) thing('chandelier', p, { rope: { x: p.x < 180 ? 4 : W - 4, y: pick(ropes) } });
    thing('chandelier', at(1, 2), { big: true }); const rows = [1, 2, 3, 4].filter(r => r !== k); for (let i = 0; i < 2; i++) { const y = YS[pick(rows)]; thing('waiter', { x: i ? 300 : 60, y }, { a: { x: 40, y }, b: { x: 320, y }, way: i ? -1 : 1, m: 1, face: i ? PI : 0, rest: 0 }); }
    for (const [i, b] of F.blocks.entries()) if (i < 4) loot({ x: b.x + (i % 2 ? b.w - 6 : 6), y: b.y + b.h / 2 }, ['watch', 'phone', 'gold', 'painting'][i], [1.2, 0.9, 3.4, 2.4][i], { on: true });
    for (const [c0, c1, lo, hi] of [[0, 3, 2, 4], [0, 2, 1, 3], [1, 3, 1, 3]]) { const rt = corners(c0, c1, lo, hi), i = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const far = [0, 1, 2, 3].map(j => (i + j) % 4).find(j => dist(rt[j], F.start) > 190) ?? i, g = makeGuard(f, rt, far, false, rt[far].x, rt[far].y); g.run *= 0.86; g.see *= 0.88; place(g); F.guards.push(g); }
    // Lost bags wait on the open carpet, away from the door and from anything that could hide them. Nothing else moves for them. In a building on its guard the guards are brisk from the start.
    if (bags.some(b => b.loc === 'hotel' && b.floor === f)) { const open = C.NODES.filter(p => p.y > 90 && p.y < 500 && dist(p, F.start) > 120 && dist(p, F.stairs) > 60).map(p => ({ x: p.x, y: p.y, room: Math.min(70, ...F.loot.map(l => dist(l, p)), ...things.flatMap(o => o.kind === 'waiter' ? [] : o.pts || [o]).map(o => dist(o, p)), dist(F.owner, p)) })).sort((x, y) => y.room - x.room || dist(y, F.start) - dist(x, F.start)); for (const b of bags.filter(b => b.loc === 'hotel' && b.floor === f)) { const p = open.shift(); if (p) F.loot.push({ x: p.x, y: p.y, kind: 'bag', w: 5, v: b.value, bag: b }); } }
    if (alert) { F.mood = alert; F.stage = 1; }
    F.chaos = { t: 0, q, things, bits: [], mess: [], hush: 0, beat: -9, coda: 0, spoon: null, chain: { n: 0, live: false, links: [], quiet: 0 }, best: 0, chains: 0, bill: {}, people: 0, damage: 0, by: {} };
    return F;
  }
  const cell = ({ col, row }) => [col, row];

  // ---- one thing sets off another
  const people = F => foes(F).filter(g => !(g.dizzy > 0) && !(g.tough > 0));
  function link(run, kind) { const c = run.floor.chaos.chain; c.n++; c.quiet = 0; c.live = true; c.links.push(kind); return c.n; }
  function charge(S, kind) { S.bill[kind] = (S.bill[kind] || 0) + 1; S.damage += COST[kind]; }
  // Things and people within reach, best first: near, and roughly the way it was pushed. Now and then it is you.
  function aim(run, from, dir, spread, far, near = 0) {
    const F = run.floor, S = F.chaos, fits = p => { const d = dist(from, p); return d > near && d < far && Math.abs(angDiff(to(from, p), dir)) < spread; };
    if (upright(run) && fits(run) && S.q() < T.me) return run;
    const tired = S.q() < (S.grand ? 1 : 0) + Math.min(T.tire[1], Math.max(0, S.chain.n - 1) * T.tire[0]); const list = [...(tired ? [] : S.things).filter(o => o.mode === 'idle' && o.kind !== 'chandelier' && o !== from), ...people(F)].filter(p => fits(p) && !p.marked).map(p => ({ p, s: dist(from, p) + Math.abs(angDiff(to(from, p), dir)) * 45 + S.q() * 45 + (p.kind === 'jelly' ? 60 : 0) })).sort((a, b) => a.s - b.s);
    return list.length ? list[0].p : null;
  }
  function setOff(run, o, dir, by, ev) {
    const S = run.floor.chaos; if (o.mode !== 'idle') return false; if (o.kind === 'jelly') return false;
    const n = link(run, o.kind), X = KIND[o.kind]; if (n === 1) S.by[by] = (S.by[by] || 0) + 1;
    const wait = Math.max(X.tell, Math.min(X.tell + 0.9, S.beat + T.beat - S.t)); S.beat = S.t + wait; Object.assign(o, { mode: 'tell', t: wait, secs: wait, dir, n, wob: 0 }); if (o.kind === 'screens') o.dir = Math.abs(Math.sin(dir)) > 0.35 ? Math.sign(Math.sin(dir)) * PI / 2 : S.q() < 0.5 ? PI / 2 : -PI / 2;
    const p = o.kind === 'cake' ? aim(run, o, dir, 1.9, 135) : o.kind === 'trolley' || o.kind === 'piano' ? aim(run, o, dir, o.kind === 'trolley' ? 0.9 : 0.6, 300, 10) : null; if (p) o.dir = to(o, p); /* it turns to face its way first, so you can see where it will go */ ev.push({ type: 'chaosTell', kind: o.kind, n, x: o.x, y: o.y, by }); return true;
  }
  function bowl(run, g, ev, by, dir = null, v = 210) {
    if (g.ghost || g.dizzy > 0 || g.tough > 0) return false; const S = run.floor.chaos, n = link(run, 'person'); if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; }
    g.dizzy = 2.6; g.tough = 4.6; g.clap = false; g.pose = { up: 1, spin: 0, flat: false }; g.fly = T.fly; g.sent = dir === null ? null : { dir, v }; lost(g); S.people++; ev.push({ type: 'chaosBowl', g, n, x: g.x, y: g.y, by }); return true;
  }
  function crown(run, g, dir, ev) { // a cake tier over the head
    if (g === run) { if (!upright(run)) return false; run.hat = T.mine; run.lit = 0; ev.push({ type: 'chaosHat', x: run.x, y: run.y }); return true; }
    if (g.ghost || g.dizzy > 0 || g.tough > 0) return false; const n = link(run, 'person'); if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; }
    Object.assign(g, { hat: T.hat, dizzy: T.hat + 0.3, tough: T.hat + 2, clap: false, sent: null, walk0: dir }); lost(g); run.floor.chaos.people++; ev.push({ type: 'chaosHat', g, n, x: g.x, y: g.y }); return true;
  }
  function ouch(run, at, by, ev) { if (!upright(run) || run.hat > 0) return false; const i = ev.length; knock(run, ev, 'chaosOuch', at); for (const e of ev.slice(i)) if (e.type === 'chaosOuch') e.by = by; run.skate = null; return true; }
  function spill(run, o) { const F = run.floor, l = o.loot; if (!l) return; o.loot = null; const a = F.chaos.q() * 6.28, p = { x: o.x + Math.cos(a) * 26, y: clamp(o.y + Math.sin(a) * 26, 60, H - 24) }; push(F, p, 12); F.loot.push({ ...l, x: p.x, y: p.y, on: false, from: { x: o.x, y: o.y - 20 }, cool: 0.9 }); }
  function toss(run, kind, from, p, ev, n) { const S = run.floor.chaos, d = dist(from, p), secs = Math.max(0.5, d / { cork: 330, plate: 270, tier: 210, hoop: 190 }[kind]); if (p !== run) p.marked = true; S.bits.push({ kind, x: from.x, y: from.y, z: 0, from: { x: from.x, y: from.y }, to: { x: p.x, y: p.y }, who: p, dir: to(from, p), t: 0, secs, spin: 0, n }); if (kind === 'hoop') ev.push({ type: 'chaosRoll', kind, x: from.x, y: from.y }); }
  const puddle = (S, kind, x, y, r) => { S.mess.push({ kind, x: clamp(x, 14, W - 14), y: clamp(y, 40, H - 14), r, k: S.mess.length, uses: T.slips }); };
  function landed(run, o, ev, kind = o.kind) { const S = run.floor.chaos; charge(S, o.big ? 'grand' : kind); ev.push({ type: o.big ? 'chaosBig' : 'chaosHit', kind, n: o.n, x: o.x, y: o.y }); noise2(run, o, o.big ? 600 : 150, ev, 'crash'); spill(run, o); }
  const near = (run, p, r, f) => { for (const g of people(run.floor)) if (dist(g, p) < r) f(g); };

  // ---- what each one does
  const GO = {
    chandelier(run, o, dt, ev) {
      const F = run.floor, S = F.chaos; if (o.t > 0) return; o.mode = 'done'; const r = o.big ? T.grand : T.drop; landed(run, o, ev);
      near(run, o, r, g => bowl(run, g, ev, 'chandelier', to(o, g), 160)); if (dist(run, o) < r - 6) ouch(run, o, 'chandelier', ev);
      for (const x of S.things) if (x.mode === 'idle' && x.kind !== 'chandelier' && dist(x, o) < r + (o.big ? 0 : 14)) { const p = aim(run, o, S.q() * 6.28, 3.2, 230, 30); setOff(run, x, o.big ? to(o, x) : p ? to(o, p) : S.q() * 6.28, 'chandelier', ev); }
      puddle(S, 'glass', o.x, o.y, r * 0.8); for (let i = 0; i < (o.big ? 2 : 1); i++) { const p = aim(run, o, i * 2.1, 3.2, 250, 40); if (p) toss(run, 'hoop', o, p, ev, o.n); }
    },
    trolley(run, o, dt, ev) { roll(run, o, dt, ev, T.trolley, true); }, piano(run, o, dt, ev) { const [a, b] = T.piano; roll(run, o, dt, ev, Math.min(b, a + (o.secs - o.t) * 180), false); },
    cake(run, o, dt, ev) {
      if (o.t > 0) return; const F = run.floor, S = F.chaos; o.mode = 'done'; landed(run, o, ev); const c = Math.cos(o.dir), s = Math.sin(o.dir), off = p => { const u = clamp((p.x - o.x) * c + (p.y - o.y) * s, 0, T.topple); return dist(p, { x: o.x + c * u, y: o.y + s * u }); };
      let hat = false; for (const g of people(F)) if (off(g) < 24) { if (!hat) hat = crown(run, g, o.dir, ev); else bowl(run, g, ev, 'cake', o.dir); } if (off(run) < 20) crown(run, run, 0, ev);
      for (const x of S.things) if (x.mode === 'idle' && x.kind !== 'chandelier' && off(x) < 30) setOff(run, x, o.dir, 'cake', ev); for (const u of [30, 68, 104]) puddle(S, 'icing', o.x + c * u, o.y + s * u, 19);
      const p = { x: o.x + c * T.topple, y: o.y + s * T.topple }, q = aim(run, p, o.dir, 2.4, 260, 30); if (q) toss(run, 'tier', p, q, ev, o.n);
    },
    champagne(run, o, dt, ev) {
      const u = o.secs - o.t; for (const [i, x] of [0.15, 0.42, 0.7].entries()) if (u >= x && u - dt < x) { const p = aim(run, o, o.dir + (i - 1) * 1.6, 2, 300, 20); ev.push({ type: 'chaosPop', x: o.x, y: o.y }); if (p) toss(run, 'cork', o, p, ev, o.n); }
      if (o.t <= 0) { o.mode = 'done'; landed(run, o, ev); puddle(run.floor.chaos, 'fizz', o.x, o.y + 6, 34); }
    },
    screens(run, o, dt, ev) {
      const F = run.floor, S = F.chaos, down = o.dir > 0, list = down ? o.pts : [...o.pts].reverse(), u = o.secs - o.t, d = down ? 1 : -1;
      list.forEach((p, i) => { if (p.fall >= 1) return; p.fall = clamp((u - i * T.domino) / 0.26, 0, 1) ** 2; if (p.fall < 1) return; p.fall = 1; ev.push({ type: 'chaosFall', x: p.x, y: p.y, k: i }); const tip = { x: p.x, y: p.y + d * 18 }; near(run, tip, 21, g => bowl(run, g, ev, 'screens')); if (dist(run, tip) < 17) ouch(run, tip, 'screens', ev); for (const x of S.things) if (x.mode === 'idle' && x.kind !== 'chandelier' && dist(x, tip) < KIND[x.kind].r + 10) setOff(run, x, o.dir, 'screens', ev); });
      if (list.every(p => p.fall === 1)) { o.mode = 'done'; const p = list.at(-1); ev.push({ type: 'chaosHit', kind: 'screens', n: o.n, x: p.x, y: p.y + d * 20 }); charge(S, 'screens'); noise2(run, p, 150, ev, 'crash'); const x = S.things.find(x => x.mode === 'idle' && x.kind !== 'chandelier' && dist(x, { x: p.x, y: p.y + d * 50 }) < 52); if (x) setOff(run, x, o.dir, 'screens', ev); }
    },
    waiter(run, o, dt, ev) { const u = o.secs - o.t; for (const [i, x] of [0.02, 0.17, 0.32].entries()) if (u >= x && u - dt < x) { const p = aim(run, o, o.dir + (i - 1) * 1.9, 2.1, 240, 20); if (p) toss(run, 'plate', o, p, ev, o.n); } if (o.t <= 0) { o.mode = 'done'; landed(run, o, ev); puddle(run.floor.chaos, 'glass', o.x, o.y + 8, 20); } }
  };
  function roll(run, o, dt, ev, v, light) {
    const F = run.floor, S = F.chaos; if (o.t === o.secs - dt || !o.off) { o.off = true; ev.push({ type: 'chaosRoll', kind: o.kind, x: o.x, y: o.y }); }
    o.x += Math.cos(o.dir) * v * dt; o.y += Math.sin(o.dir) * v * dt; const r = light ? 12 : 17, wide = light ? 24 : 32;
    near(run, o, wide, g => bowl(run, g, ev, o.kind, o.dir + (S.q() - 0.5) * 0.8, 230)); o.fair = (o.fair || 0) - dt; if (o.fair <= 0 && dist(run, o) < wide - 5) ouch(run, o, o.kind, ev); // after a bounce it can't hurt you for half a second
    let stop = o.t <= 0 || steer(F, o, r) || o.y < 44; for (const x of S.things) if (x !== o && x.kind !== 'chandelier' && x.mode === 'idle' && touches(x, o, r)) { if (x.kind === 'jelly') { bounce(run, x, o, ev); const p = aim(run, o, to(x, o), 1.4, 260, 20); o.dir = p ? to(o, p) : to(x, o) + (S.q() - 0.5); o.fair = 0.5; o.t = Math.max(o.t, 1); } else { if (setOff(run, x, o.dir, o.kind, ev)) x.by = o; if (light) stop = true; } }
    if (stop && light && o.t > 0 && !(o.bumps > 1) && !S.things.some(x => x.by === o)) { // off the wall and away again, until it finds something
      o.bumps = (o.bumps || 0) + 1; push(F, o, r); o.y = Math.max(46, o.y); const p = aim(run, o, o.dir + PI, 2.6, 300, 10); o.dir = p ? to(o, p) : o.dir + PI + (S.q() - 0.5) * 1.4; o.fair = 0.5; ev.push({ type: 'chaosFall', kind: 'trolley', x: o.x, y: o.y, k: o.bumps }); return;
    }
    if (!stop) return; push(F, o, r); o.y = Math.max(46, o.y); o.mode = 'done'; landed(run, o, ev); if (light) puddle(S, o.k % 2 ? 'icing' : 'crumbs', o.x, o.y + 6, 21);
    else { const c = S.things.filter(x => x.kind === 'chandelier' && !x.big && x.mode === 'idle').sort((a, b) => dist(a, o) - dist(b, o))[0]; if (c && dist(c, o) < 210) setOff(run, c, 0, 'piano', ev); } // the whole room shakes
  }
  const touches = (o, p, r = 0) => o.kind === 'screens' ? o.pts.some(q => q.fall === 0 && dist(q, p) < KIND.screens.r + r) : dist(o, p) < KIND[o.kind].r + r;
  function bounce(run, o, who, ev) { // off the jelly. It gives up after three.
    o.boing = 1; const n = link(run, 'jelly'); ev.push({ type: 'chaosBoing', x: o.x, y: o.y, n, ...(who === run ? {} : { g: who }) }); if (--o.hits > 0) return; o.mode = 'done'; o.n = n; landed(run, o, ev); puddle(run.floor.chaos, 'fizz', o.x, o.y, 22);
  }

  // ---- before anybody moves: the thief on icing
  function early(run, input, dt) {
    const F = run.floor, S = F.chaos; if (!S) return; S.held = S.hush > 0 ? foes(F).filter(g => g.mode !== 'sleep' && !(g.dizzy > 0)).map(g => ({ g, x: g.x, y: g.y })) : null; if (S.held) run.grace = Math.max(run.grace, 0.6); run.hat = Math.max(0, (run.hat || 0) - dt); if (run.hat > 0) run.grace = Math.max(run.grace, 0.12); run.slick = (run.slick || 0) - dt; const K = run.skate; if (!K) return;
    K.t -= dt; const p = { x: run.x + Math.cos(K.dir) * T.skate * dt, y: run.y + Math.sin(K.dir) * T.skate * dt }, wall = steer(F, p, R); push(F, p, R); run.x = p.x; run.y = p.y; if (Math.hypot(input.x, input.y) > 0.3) K.dir += angDiff(Math.atan2(input.y, input.x), K.dir) * Math.min(1, dt * 2.2); run.dir = K.dir; run.stun = Math.max(run.stun, 0.03); run.stride = 0.7; if (wall || K.t <= 0) { run.skate = null; run.stun = 0; }
  }
  // ---- after everybody has moved
  const gliding = run => !!run.power && run.power.id === 'glide'; // over the top of everything
  function after(run, dt, ev) {
    const F = run.floor, S = F.chaos; if (!S) return; S.t += dt; if (S.spoon) S.spoon.t += dt; const quick = (run.moving > T.fast || run.skate) && !run.leap && !gliding(run) && run.grace <= 0.9 && !(run.stun > 0.1), first = ev.length;
    // who touches what: you at a run, anybody chasing, and whatever is thrown
    for (const o of S.things) {
      o.wob = Math.max(0, o.wob - dt * 1.4); if (o.boing) o.boing = Math.max(0, o.boing - dt * 1.6); if (o.mode !== 'idle') continue;
      const hung = o.kind === 'chandelier'; if (hung && !o.rope) continue; const spot = hung ? { ...o, ...o.rope } : o, r = hung ? 0 : 2;
      if (o.kind === 'waiter' && !(S.hush > 0)) stroll(F, o, run, dt);
      if (touches(spot, run, r)) {
        if (o.kind === 'jelly' && quick) { const a = Math.abs(angDiff(to(o, run), run.dir)) < 1.2 ? run.dir : to(o, run), b = { x: clamp(run.x + Math.cos(a) * 105, 16, W - 16), y: clamp(run.y + Math.sin(a) * 105, 50, H - 16) }; for (let i = 0; i < 3; i++) push(F, b, R); run.skate = null; run.stun = 0; run.dir = run.head = run.face = to(run, b); run.leap = { t: 0, a: { x: run.x, y: run.y }, b, secs: 0.5, high: 52 }; if (S.chain.n === 0) S.by.you = (S.by.you || 0) + 1; bounce(run, o, run, ev); }
        else if (quick) setOff(run, o, run.dir, 'you', ev); else if (run.moving > 0.1) o.wob = 1;
      }
      if (o.mode === 'idle' && o.kind !== 'jelly') for (const g of people(F)) if ((g.mode === 'chase' || g.mode === 'fetch' || (g.mode === 'look' && g.moving && g.path.length)) && touches(spot, g, r)) { setOff(run, o, g.dir, g.thing ? 'owner' : 'guard', ev); break; }
    }
    for (const e of ev.slice(0, first)) {
      if (e.type === 'throw') { const p = S.things.filter(o => o.mode === 'idle').map(o => ({ o, d: Math.min(...(o.kind === 'screens' ? o.pts : o.kind === 'chandelier' ? o.big ? [{ x: 1e4, y: 0 }] : [o.rope, { x: o.x, y: o.y }] : [o]).map(q => { const n = dist(run, e) || 1, u = clamp(((q.x - run.x) * (e.x - run.x) + (q.y - run.y) * (e.y - run.y)) / n / n, 0, 1); return dist(q, { x: run.x + (e.x - run.x) * u, y: run.y + (e.y - run.y) * u }); })) - KIND[o.kind].r })).filter(x => x.d < 12).sort((a, b) => a.d - b.d)[0]; if (p) { if (p.o.kind === 'jelly') bounce(run, p.o, e, ev); else setOff(run, p.o, to(run, e), 'throw', ev); } }
      if (e.type === 'land') for (const o of S.things) if (o.kind === 'chandelier' && !o.big && o.mode === 'idle' && dist(o, run) < 34) { setOff(run, o, 0, 'you', ev); break; }
    }
    for (const o of S.things) {
      if (o.mode === 'tell') { o.t -= dt; if (o.kind === 'waiter') { o.x = clamp(o.x + Math.cos(o.dir) * 34 * dt, 20, W - 20); o.y = clamp(o.y + Math.sin(o.dir) * 34 * dt, 50, H - 20); push(F, o, 9); } if (o.t <= 0) { o.mode = 'go'; o.t = o.secs = KIND[o.kind].go; } }
      else if (o.mode === 'go') { o.t -= dt; GO[o.kind](run, o, dt, ev); }
    }
    if (S.held) { const c = S.things.find(o => o.big); for (const h of S.held) Object.assign(h.g, { x: h.x, y: h.y, moving: 0, dir: to(h, c) }); } // everybody stops and looks up
    bits(run, dt, ev); crowd(run, dt, ev); slick(run, dt, ev); reckon(run, dt, ev);
  }
  function stroll(F, o, run, dt) { o.rest -= dt; o.m = 0; if (o.rest > 0) return; const p = o.way > 0 ? o.b : o.a; if (foes(F).some(g => g.mode === 'patrol' && dist(g, o) < 30 && Math.abs(angDiff(to(o, g), o.way > 0 ? 0 : PI)) < 1)) return; o.m = 1; o.face = o.way > 0 ? 0 : PI; o.x += o.way * 30 * dt; if (Math.abs(o.x - p.x) < 3) { o.way *= -1; o.rest = 1.4; } }
  function bits(run, dt, ev) {
    const F = run.floor, S = F.chaos; for (let i = S.bits.length - 1; i >= 0; i--) {
      const b = S.bits[i], u = Math.min(1, (b.t += dt) / b.secs); if (b.who.path && b.kind !== 'hoop') { b.to.x = b.who.x; b.to.y = b.who.y; } /* it finds a guard who has walked on, but never follows you */ b.x = b.from.x + (b.to.x - b.from.x) * u; b.y = b.from.y + (b.to.y - b.from.y) * u; b.z = b.kind === 'hoop' ? 0 : (b.kind === 'tier' ? 45 - 31 * u : 14) + Math.sin(u * PI) * (b.kind === 'tier' ? 62 : 34); b.spin += dt * (b.kind === 'tier' ? 7 : 13);
      if (b.kind === 'hoop') { near(run, b, 21, g => bowl(run, g, ev, 'hoop', b.dir)); if (b.t > 0.5 && dist(run, b) < 16) ouch(run, b, 'hoop', ev); } if (u < 1) continue;
      S.bits.splice(i, 1); const p = b.who; p.marked = false; let hit = false;
      if (p === run) { if (dist(run, b) < 22) hit = b.kind === 'tier' ? crown(run, run, 0, ev) : ouch(run, b, b.kind, ev); } else if (p.kind === 'jelly') { if (p.mode === 'idle') { bounce(run, p, b, ev); hit = true; const q = p.mode === 'idle' && aim(run, p, b.dir + PI, 1.6, 240, 30); if (q) toss(run, b.kind, p, q, ev, b.n); } }
      else if (p.kind) hit = touches(p, b, 14) && setOff(run, p, b.dir, b.kind, ev); else if (dist(p, b) < 30) hit = b.kind === 'tier' ? crown(run, p, b.dir, ev) : bowl(run, p, ev, b.kind, b.kind === 'hoop' ? b.dir : null);
      if (!hit && b.kind !== 'hoop') near(run, b, 20, g => { if (!hit) hit = b.kind === 'tier' ? crown(run, g, b.dir, ev) : bowl(run, g, ev, b.kind); }); if (b.kind === 'plate') puddle(S, 'glass', b.x, b.y, 10); if (b.kind === 'tier' && !hit) puddle(S, 'icing', b.x, b.y, 17);
    }
  }
  // People sliding along on their backs, and people with cake on their heads. Both walk into things.
  function crowd(run, dt, ev) {
    const F = run.floor, S = F.chaos; for (const g of foes(F)) {
      if (g.pose && !(g.dizzy > 0)) g.pose = null; if (g.fly > 0) { g.fly -= dt; const u = clamp(1 - g.fly / T.fly, 0, 1); if (g.pose) Object.assign(g.pose, u < 1 ? { up: 1 + Math.sin(u * PI) * 52, spin: u * 2 * PI * (Math.cos(g.sent ? g.sent.dir : g.dir) < 0 ? -1 : 1) } : { up: 0, spin: 0, flat: true }); if (u >= 1) { g.fly = 0; ev.push({ type: 'chaosThud', g, x: g.x, y: g.y }); } } g.slick = (g.slick || 0) - dt; let v = 0, dir = 0;
      if (g.hat > 0) { g.hat -= dt; g.walk0 += Math.sin(S.t * 2.1 + (g.walk || 1)) * dt * 1.3; dir = g.walk0; v = 82; g.dir = dir; g.moving = 1; if (g.hat <= 0) g.path = []; } else if (g.sent) { dir = g.sent.dir; v = g.sent.v *= Math.max(0, 1 - dt * 1.25); if (v < 45 || !(g.dizzy > 0)) { g.sent = null; v = 0; } }
      if (!v) continue; const p = { x: g.x + Math.cos(dir) * v * dt, y: g.y + Math.sin(dir) * v * dt }, wall = steer(F, p, R) || p.y < 50; push(F, p, R); p.y = Math.max(50, p.y); g.x = p.x; g.y = p.y; if (wall) { if (g.hat > 0) g.walk0 += 2.2; else g.sent = null; }
      const by = g.thing ? 'owner' : 'guard'; for (const o of S.things) if (o.mode === 'idle' && o.kind !== 'chandelier' && touches(o, g, 3)) { if (o.kind === 'jelly') { bounce(run, o, g, ev); const a = to(o, g); if (g.hat > 0) { g.walk0 = a; g.x += Math.cos(a) * 14; g.y += Math.sin(a) * 14; } else g.sent = { dir: a, v: 260 }; g.x += Math.cos(a) * 8; g.y += Math.sin(a) * 8; push(F, g, R); } else setOff(run, o, dir, by, ev); }
      near(run, g, 21, h => { if (h !== g) bowl(run, h, ev, by, dir, 170); });
    }
  }
  function slick(run, dt, ev) {
    const F = run.floor, S = F.chaos; for (let i = S.mess.length - 1; i >= 0; i--) {
      const m = S.mess[i]; if (m.kind !== 'icing' && m.kind !== 'fizz') continue;
      if (run.slick <= 0 && run.moving > T.fast && upright(run) && !run.skate && dist(run, m) < m.r) { run.skate = { dir: run.dir, t: T.skid }; run.slick = 1.6; m.uses--; ev.push({ type: 'chaosSlip', x: run.x, y: run.y }); }
      near(run, m, m.r, g => { if (g.slick > 0 || g.hat > 0 || !(g.mode === 'chase' || g.mode === 'fetch' || (g.mode === 'look' && g.moving))) return; g.slick = 3; m.uses--; ev.push({ type: 'chaosSlip', g, x: g.x, y: g.y }); bowl(run, g, ev, m.kind, g.dir, 230); });
      if (m.uses <= 0) S.mess.splice(i, 1);
    }
  }
  // Is anything still going? When a long chain runs out, there is one more thing over the middle of the room.
  function reckon(run, dt, ev) {
    const F = run.floor, S = F.chaos, c = S.chain; if (!c.n) return; c.live = S.bits.length > 0 || S.things.some(o => o.mode === 'tell' || o.mode === 'go') || foes(F).some(g => g.hat > 0 || g.sent); const grand = S.things.find(o => o.big);
    if (grand.mode === 'tell') S.hush = clamp(grand.t / T.hush, 0, 1); else S.hush = 0; if (c.live) { c.quiet = 0; return; } c.quiet += dt; const over = grand.mode === 'done' && !S.ended;
    if (over && S.coda < 1 && c.quiet >= T.ting) { S.coda = 1; S.spoon = { x: grand.x + 46, y: grand.y + 34, t: 0 }; ev.push({ type: 'chaosTing', x: S.spoon.x, y: S.spoon.y }); }
    if (over && S.coda < 2 && c.quiet >= T.mutter) { S.coda = 2; if (F.owner && F.owner.mode === 'sleep') ev.push({ type: 'chaosMutter', g: F.owner, x: F.owner.x, y: F.owner.y }); }
    if (c.quiet < (over ? T.coda : T.calm)) return; if (over) S.ended = true;
    if (c.n >= T.long && grand.mode === 'idle') { const n = link(run, 'grand'); Object.assign(grand, { mode: 'tell', t: T.hush, secs: T.hush, n }); S.hush = S.grand = 1; ev.push({ type: 'chaosHush', n, x: grand.x, y: grand.y }); return; }
    settle(run, ev);
  }
  // The tip for a chain, once: when the room goes quiet, or on the way out of the door if you leave before it does.
  function settle(run, ev) {
    const S = run.floor.chaos, c = S.chain; S.before = { best: S.best, chains: S.chains, chain: c }; S.best = Math.max(S.best, c.n); if (c.n > 1) { S.chains++; ev.push({ type: 'chaosEnd', n: c.n, damage: S.damage, links: c.links }); tip(run, 0.16 * Math.min(12, c.n), 'chaos', ev); } S.chain = { n: 0, live: false, links: [], quiet: 0 };
  }
  // Which floor of a run is this one, if any: floor 3 of the hotel, in about one run in three. Never in the daily or under a harder rule. No lift stops there and no second staircase passes it. run.riotAt names a floor outright, for tests.
  const which = run => root.Chaos.off ? 0 : run.riotAt || (run.riot === true && run.loc === 'hotel' && !run.daily && !run.rule && rng(run.seed * 1123 + 17)() < SHARE ? 3 : 0), SHARE = 0.34;
  const wants = (run, f, show) => !show && which(run) === f, floor = (run, f) => make(run.seed, f, run.alert, run.bags.filter(b => !run.load.some(l => l.bag === b)));
  const { step, peek, enter, back } = C, clean = run => { run.hat = 0; run.skate = null; run.slick = 0; };
  C.step = (run, input, dt) => { if (!run.floor.chaos || run.over || run.atStairs) return step(run, input, dt); const ev = []; early(run, input, dt); ev.push(...step(run, input, dt)); if (!run.over) run.atStairs ? settle(run, ev) : after(run, dt, ev); return ev; };
  // A tougher heist changes this floor as it does any other, the loot on the trolleys included.
  const made = (run, f) => { const F = floor(run, f); if (!C.HOOK || !C.HOOK.floor) return F; const was = F.worth || 1; C.HOOK.floor(F, run); const k = (F.worth || 1) / was; if (k !== 1) for (const o of F.chaos.things) if (o.loot && !F.loot.includes(o.loot) && o.loot.kind !== 'bag') o.loot.v = C.kit.money(o.loot.v * k); return F; };
  C.peek = (run, f, show) => wants(run, f, show) ? made(run, f) : peek(run, f, show);
  C.enter = (run, f, show) => { if (run.floor && run.floor.chaos) clean(run); enter(run, f, show); if (!wants(run, f, show)) return; const F = run.floor = made(run, f); clean(run); if (run.kit.includes('lockpick')) F.open = true; run.x = F.start.x; run.y = F.start.y; };
  // Going back down: the chain is still running, the door is still up, and the bill comes again only if more has been broken since.
  C.back = run => { if (!back(run)) return false; const S = run.floor.chaos; if (S) { Object.assign(S, S.before); S.before = S.door = null; if (S.left && S.billed !== S.damage) S.left = false; } return true; };
  C.LOCATIONS.hotel.names.chaos = 'The Wedding Breakfast';
  const api = { make, at: which, KIND, T, COST, SHARE }; if (inNode) module.exports = api; root.Chaos = api;
})(globalThis);
