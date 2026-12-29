// The Unreliable Museum: rules only, no drawing. A kind of museum floor where the exhibits can't be trusted. Off unless a run has run.unreliable set.
// It never touches how any other floor is made. Loaded after core.js, and wraps its enter, peek, ahead and step.
// Every exhibit does the same thing to guards and to you, and always shows itself first: mode 'warn' for at least half a second, with k running from 0 to 1.
//
// run.floor.fickle = { t, name, things: [thing], tally: { me, them } }. Every thing has { id, x, y, mode, t, k }: t counts down to the next mode, k is how far through this mode it is (0 to 1).
//   statue  x,y the middle of its plinth.          still -> warn (nose twitches, ah... ah...) -> go (the sneeze, blows everybody within SNEEZE.r off their feet) -> rest
//   case    x,y the middle of the case, moving.    still (parked, loot can be taken) -> warn (wobbles, arrows show where) -> go (rolls from `from` to `to`, way is -1 or 1) -> still
//   armour  x,y its feet, at.x,at.y where the axe lands, way -1 or 1 (which side).   still -> warn (creaks, axe goes up) -> go (axe comes down) -> rest (axe stuck in the floor)
//   bear    x,y its feet, dir, moving 0 or 1, prey (who it follows: the run or a guard), seen true while being looked at.   sit -> creep -> warn (arms go up) -> go (the hug, who is held) -> rest
//   mummy   two of them, n 0 and 1; x,y the foot of the case, at.x,at.y the spot in front.   Both change together: still -> warn (lids rattle) -> go (whoever stands at one comes out of the other) -> rest
(function (root) {
  const SNEEZE = { near: 60, r: 72, warn: 0.9, go: 0.5, rest: 5.5, loud: 120 },
    CASE = { park: [3.2, 5.4], warn: 0.85, v: 165, w: 46, h: 30, hit: 25 },
    AXE = { near: 25, r: 29, warn: 0.7, go: 0.3, rest: 3 },
    BEAR = { see: 230, cone: 0.95, v: 88, grab: 27, hug: 34, warn: 0.6, go: 1.1, rest: 5.5 },
    MUMMY = { near: 22, r: 27, warn: 0.8, go: 0.35, rest: 4.5 };
  // Plans, top row first. S statue, > and < armour with its axe over the corridor on that side, M a mummy's case, B where the bear starts (empty), C the rolling case's road (empty), # furniture, . empty
  const PLANS = [['##M', '>B#', 'CCC', '#S<', 'M##'], ['M##', '#S<', 'CCC', '>B#', '##M'], ['#M#', 'S#<', 'CCC', '>#B', '#M#']];
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core;
  // Museum floor 6, three runs in ten. The Emergency Auction takes the same floor when this same number is under 0.3, so one run never has both.
  const SHARE = [0.3, 0.6], FLOOR = 6;
  function join(K) {
    const { R, XS, YS, ITEMS, rng, base, money, corners, makeGuard, place, dist, clear, push, route, angDiff, noise2, knock, cuts, lost, upright } = K, CX = [75, 180, 285], CY = [80, 180, 280, 380, 480];
    function floor(run, f = run.f) {
      const q = rng(run.seed * 2203 + f * 59), F = { loc: 'museum', f, kind: 'fickle', show: 'fickle', plan: 'grid', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: false, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 };
      const n = Math.floor(q() * PLANS.length), flip = q() < 0.5, turn = { '<': '>', '>': '<' }, plan = PLANS[n].map(r => flip ? [...r].reverse().map(c => turn[c] || c).join('') : r), things = [], shelf = [], a = Math.floor(q() * 4), b = (a + 2 + Math.floor(q() * 2)) % 4;
      const S = F.fickle = { t: 0, things, tally: { me: 0, them: 0 }, plan: n }; F.start = { x: XS[a], y: YS[0] }; F.stairs = { x: XS[b], y: YS[5] };
      const block = (x, y, w, h, more) => { const k = { x: x - w / 2, y: y - h / 2, w, h, ...more }; F.blocks.push(k); return k; }, still = { art: 'fickle' }, thing = o => things.push({ mode: 'still', t: 0, k: 0, ...o });
      const loot = (x, y, kind, mul, more = {}) => { const it = ITEMS.find(i => i.kind === kind) || { w: 5 }, l = { x, y, kind, w: it.w, v: money(base(f) * mul * 0.86 * (0.92 + q() * 0.16)), ...more }; F.loot.push(l); return l; };
      plan.forEach((r, row) => [...r].forEach((c, col) => {
        const x = CX[col], y = CY[row];
        if (c === '#') { block(x, y, 66, 56, { look: [0, 1, 4, 5][Math.floor(q() * 4)], row: 4 - row, col }); shelf.push({ x, y }); }
        else if (c === 'S') { block(x, y, 48, 38, still); thing({ id: 'statue', x, y }); }
        else if (c === '>' || c === '<') { const way = c === '>' ? 1 : -1, X = x + way * 16; block(X, y, 34, 28, still); thing({ id: 'armour', x: X, y: y + 8, way, at: { x: XS[way > 0 ? col + 1 : col], y } }); }
        else if (c === 'M') { block(x, y, 44, 40, still); const k = things.filter(o => o.id === 'mummy').length; thing({ id: 'mummy', n: k, x, y: y + 18, at: { x, y: y + 50 } }); }
        else if (c === 'B') { thing({ id: 'bear', x, y, dir: Math.PI / 2, moving: 0, prey: null, seen: false, path: [], think: 0, mode: 'sit', t: 1.5 }); }
      }));
      { const from = flip ? 285 : 75, way = flip ? -1 : 1, o = { id: 'case', x: from, y: 280, way, stop: flip ? 2 : 0, from, to: 180 }; o.block = block(o.x, o.y, CASE.w, CASE.h, still); thing(o); const c = things.at(-1); c.t = 3; c.loot = loot(o.x, o.y + 6, 'gold', 4.6, { on: true, w: 5, rolls: true }); }
      const mix = shelf.map(p => [q(), p]).sort((x, y) => x[0] - y[0]).map(p => p[1]), kinds = [['vase', 1.6], ['painting', 1.8], ['gold', 2.1], ['watch', 1], ['laptop', 1.2]]; mix.slice(0, 5).forEach((p, i) => loot(p.x, p.y + 20, kinds[i][0], kinds[i][1], { on: true }));
      for (const o of things) if (o.id === 'armour') loot(o.at.x, o.at.y, 'phone', 0.9); const B = things.find(o => o.id === 'bear'); loot(B.x, B.y + 16, 'watch', 1);
      for (const [c0, c1, lo, hi] of [[0, 3, 1, 3], [1, 3, 1, 4]]) { const rt = corners(c0, c1, lo, hi); let at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); for (let i = 0; i < 8 && (dist(rt[at], F.start) < 170 || dist(rt[(at + 1) % 4], F.start) < 150); i++) { at = (at + 1) % 4; if (i === 3) rt.reverse(); } const g = makeGuard(f, rt, at, false, rt[at].x, rt[at].y); place(g); F.guards.push(g); }
      F.cut = cuts(F); if (run.alert) { F.mood = run.alert; F.stage = 1; }
      // Lost bags wait on open floor, away from everything that moves, as far from the door as can be.
      const spare = C.NODES.filter(p => dist(p, F.stairs) > 60 && dist(p, F.start) > 90 && Math.abs(p.y - 280) > 45 && !things.some(o => dist(o.at || o, p) < 45 || dist(o, p) < 45) && !F.loot.some(l => dist(l, p) < 40) && !F.blocks.some(b => p.x > b.x - 14 && p.x < b.x + b.w + 14 && p.y > b.y - 14 && p.y < b.y + b.h + 14)).sort((a, b) => (a.y < 120) - (b.y < 120) || dist(b, F.start) - dist(a, F.start)); // not under the wall, where its label would cover the stairs
      run.bags.filter(b => b.loc === run.loc && b.floor === f && !run.load.some(l => l.bag === b)).slice(0, spare.length).forEach((b, i) => F.loot.push({ x: spare[i].x, y: spare[i].y, kind: 'bag', w: 5, v: b.value, bag: b }));
      if (C.HOOK && C.HOOK.floor) C.HOOK.floor(F, run); return F;
    }
    const people = F => F.guards.filter(g => g.mode !== 'sleep' && g.dizzy <= 0), held = run => run.floor.fickle.things.some(o => o.held === run), solid = run => upright(run) && !run.over && !held(run); // one exhibit at a time
    // Down goes a guard. fly is a push, { x, y } a second.
    function flat(run, g, ev, secs, un, fly = null) {
      if (g.dizzy > 0 || g.tough > 0) return false; if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = secs; g.tough = secs + 2; g.clap = false; g.pose = { up: 0, spin: 0, flat: un !== 'bear' && un !== 'mummy' }; g.fly = fly; lost(g); if (!g.thing) { g.mode = 'patrol'; g.wait = 0.4; } /* they get up, blink, and go back to their round */ run.floor.fickle.tally.them++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, un }); return true;
    }
    const mine = (run, ev, id) => { run.floor.fickle.tally.me++; ev.push({ type: 'un-me', id, x: run.x, y: run.y }); };
    const shift = (o, mode, secs) => { o.mode = mode; o.t = o.secs = secs; o.k = 0; }, warn = (o, secs, ev) => { shift(o, 'warn', secs); ev.push({ type: 'un-warn', id: o.id, x: o.x, y: o.y, n: o.n || 0 }); }, act = (o, secs, ev) => { shift(o, 'go', secs); ev.push({ type: 'un-go', id: o.id, x: o.x, y: o.y, n: o.n || 0 }); };
    const DO = {
      statue(run, F, o, dt, ev) {
        if (o.mode === 'still') { if ((solid(run) && dist(o, run) < SNEEZE.near) || people(F).some(g => dist(o, g) < SNEEZE.near)) warn(o, SNEEZE.warn, ev); }
        else if (o.t > 0) return;
        else if (o.mode === 'warn') {
          act(o, SNEEZE.go, ev); const away = p => { const a = Math.atan2(p.y - o.y, p.x - o.x); return { x: Math.cos(a) * 190, y: Math.sin(a) * 190 }; };
          for (const g of people(F)) if (dist(o, g) < SNEEZE.r) flat(run, g, ev, 2.2, 'statue', away(g));
          if (solid(run) && dist(o, run) < SNEEZE.r) { F.fickle.blow = away(run); run.stun = 0.4; run.grace = Math.max(run.grace, 0.35); mine(run, ev, 'statue'); }
          noise2(run, { x: o.x, y: o.y + 34 }, SNEEZE.loud, ev, 'sneeze');
        } else if (o.mode === 'go') shift(o, 'rest', SNEEZE.rest); else shift(o, 'still', 0);
      },
      case(run, F, o, dt, ev, q) {
        if (o.mode === 'go') {
          const left = Math.abs(o.to - o.x), v = CASE.v * dt; o.x = left <= v ? o.to : o.x + o.way * v; o.k = 1 - Math.abs(o.to - o.x) / Math.abs(o.to - o.from); o.block.x = o.x - CASE.w / 2;
          for (const g of people(F)) if (Math.abs(g.y - o.y) < CASE.hit && Math.abs(g.x - o.x) < CASE.hit + 9) flat(run, g, ev, 2.4, 'case', { x: o.way * 210, y: (g.y < o.y ? -1 : 1) * 90 });
          if (solid(run) && Math.abs(run.y - o.y) < CASE.hit - 1 && Math.abs(run.x - o.x) < CASE.hit + 8) { knock(run, ev, 'un-ouch', { x: run.x, y: run.y }); mine(run, ev, 'case'); F.fickle.blow = { x: o.way * 170, y: (run.y < o.y ? -1 : 1) * 130 }; }
          if (o.x === o.to) { o.stop = CX.indexOf(o.to); const w = o.stop === 0 ? 1 : o.stop === 2 ? -1 : o.way; o.way = w; o.from = o.x; o.to = CX[o.stop + w]; shift(o, 'still', CASE.park[0] + run.floor.fickle.dice() * (CASE.park[1] - CASE.park[0])); ev.push({ type: 'un-stop', id: 'case', x: o.x, y: o.y }); }
        } else if (o.mode === 'still' && o.t <= 0) warn(o, CASE.warn, ev); else if (o.mode === 'warn' && o.t <= 0) act(o, 9, ev);
        if (o.loot) { if (!F.loot.includes(o.loot)) o.loot = null; else { o.loot.x = o.x; o.loot.y = o.y + 6; if (o.mode === 'go') o.loot.cool = 0.15; } }
      },
      armour(run, F, o, dt, ev) {
        const under = (p, r) => dist(o.at, p) < r;
        if (o.mode === 'still') { if ((solid(run) && under(run, AXE.near)) || people(F).some(g => under(g, AXE.near))) warn(o, AXE.warn, ev); }
        else if (o.t > 0) return;
        else if (o.mode === 'warn') {
          act(o, AXE.go, ev); for (const g of people(F)) if (under(g, AXE.r)) flat(run, g, ev, 2.8, 'armour');
          if (solid(run) && under(run, AXE.r)) { knock(run, ev, 'un-ouch', { x: run.x, y: run.y }); mine(run, ev, 'armour'); }
        } else if (o.mode === 'go') shift(o, 'rest', AXE.rest); else shift(o, 'still', 0);
      },
      bear(run, F, o, dt, ev) {
        o.moving = 0; const facing = p => dist(p, o) < BEAR.see && Math.abs(angDiff(Math.atan2(o.y - p.y, o.x - p.x), p.dir)) < BEAR.cone && clear(F, p, o), ok = p => p === run ? solid(run) && !K.doing(run, 'fade') : people(F).includes(p);
        if (o.mode === 'sit') { if (o.t <= 0) { const near = [...(ok(run) ? [run] : []), ...people(F)].filter(p => dist(p, o) < BEAR.see).sort((a, b) => dist(a, o) - dist(b, o))[0]; if (near) { o.prey = near; shift(o, 'creep', 9); o.think = 0; } } return; }
        if (o.mode === 'creep') {
          if (!ok(o.prey) || o.t <= 0) { o.prey = null; shift(o, 'sit', 0.8); o.seen = false; return; }
          o.seen = facing(o.prey) || facing(run); if (o.seen) return; // caught in the act: it stands quite still
          if ((o.think -= dt) <= 0) { o.think = 0.25; o.path = route(F, o, { x: o.prey.x, y: o.prey.y }); }
          let left = BEAR.v * dt; while (left > 0 && o.path.length) { const p = o.path[0], d = dist(o, p); if (d <= left) { o.x = p.x; o.y = p.y; o.path.shift(); left -= d; } else { o.dir = Math.atan2(p.y - o.y, p.x - o.x); o.x += (p.x - o.x) / d * left; o.y += (p.y - o.y) / d * left; left = 0; } o.moving = 1; }
          if (dist(o, o.prey) < BEAR.grab) { o.seen = false; o.dir = Math.atan2(o.prey.y - o.y, o.prey.x - o.x); o.moving = 0; warn(o, BEAR.warn, ev); } return;
        }
        if (o.mode === 'go' && o.held === run && (run.stun <= 0 || dist(o, run) > BEAR.hug + 10)) { o.held = null; run.stun = 0; o.prey = null; shift(o, 'rest', BEAR.rest); return; } // any move of the thief's own breaks the hug
        if (o.t > 0) { if (o.mode === 'go' && o.held === run) { run.stun = Math.max(run.stun, 0.12); run.grace = Math.max(run.grace, 0.12); } return; } // nobody is caught while they can't move
        if (o.mode === 'warn') {
          const got = people(F).filter(g => dist(o, g) < BEAR.hug); act(o, BEAR.go, ev); o.held = null;
          for (const g of got) if (flat(run, g, ev, BEAR.go + 1.6, 'bear')) o.held = o.held || g;
          if (!o.held && solid(run) && dist(o, run) < BEAR.hug) { o.held = run; run.stun = 0.6; mine(run, ev, 'bear'); noise2(run, o, 120, ev, 'growl'); }
        } else if (o.mode === 'go') { if (o.held === run) run.grace = Math.max(run.grace, 0.7); o.held = null; o.prey = null; shift(o, 'rest', BEAR.rest); } else shift(o, 'sit', 0);
      },
      mummy(run, F, o, dt, ev) {
        if (o.n) return; const two = F.fickle.things.filter(k => k.id === 'mummy'), B = two[1], at = (m, p, r) => dist(m.at, p) < r, both = f => two.forEach(f); // the first of the pair speaks for both
        if (o.mode === 'still') { if (two.some(m => (solid(run) && at(m, run, MUMMY.near)) || people(F).some(g => at(m, g, MUMMY.near)))) both(m => warn(m, MUMMY.warn, ev)); }
        else if (o.t > 0) return;
        else if (o.mode === 'warn') {
          const all = [...people(F).filter(g => !(g.tough > 0)), ...(solid(run) ? [run] : [])], from = two.map(m => all.filter(p => at(m, p, MUMMY.r))); both(m => act(m, MUMMY.go, ev));
          from.forEach((list, i) => { const to = two[1 - i].at; for (const p of list) { const was = { x: p.x, y: p.y }; p.x = to.x + (p === run ? 0 : (list.indexOf(p) - 0) * 6); p.y = to.y; if (p === run) { run.dir = Math.PI / 2; run.stun = 0.18; run.grace = Math.max(run.grace, 0.7); run.stride = 0; mine(run, ev, 'mummy'); F.fickle.tally.me--; } else flat(run, p, ev, 1.8, 'mummy'); ev.push({ type: 'un-pop', x: p.x, y: p.y, from: was, me: p === run }); } });
        } else if (o.mode === 'go') both(m => shift(m, 'rest', MUMMY.rest)); else both(m => shift(m, 'still', 0));
      }
    };
    function step(run, dt, ev) {
      const F = run.floor, S = F.fickle; S.t += dt; S.dice = S.dice || rng(run.seed * 911 + 5);
      for (const g of F.guards) if (g.pose) { if (g.fly) { g.x += g.fly.x * dt; g.y += g.fly.y * dt; const k = Math.max(0, 1 - dt * 5); g.fly.x *= k; g.fly.y *= k; push(F, g, R); } if (g.dizzy <= 0) g.pose = g.fly = null; }
      if (S.blow) { run.x += S.blow.x * dt; run.y += S.blow.y * dt; const k = Math.max(0, 1 - dt * 5); S.blow.x *= k; S.blow.y *= k; push(F, run, R); if (Math.hypot(S.blow.x, S.blow.y) < 25) S.blow = null; }
      for (const o of S.things) { o.t -= dt; if (o.secs && o.mode !== 'still' && !(o.id === 'case' && o.mode === 'go')) o.k = Math.max(0, Math.min(1, 1 - o.t / o.secs)); DO[o.id](run, F, o, dt, ev); }
    }
    return { floor, step };
  }
  const { floor, step: move } = join({ ...C, ...C.kit });
  // Which floor of a run has it, if any. Never in the daily, under a harder rule or up the other stairs. run.fickleAt names a floor outright, for tests.
  const roll = run => C.rng(run.seed * 1499 + 17)(), at = run => root.Unreliable.off ? 0 : run.fickleAt || (run.unreliable === true && run.loc === 'museum' && !run.daily && !run.rule && !run.side && roll(run) >= SHARE[0] && roll(run) < SHARE[1] ? FLOOR : 0), wants = (run, f, show) => !show && at(run) === f;
  const HOW = { sneeze: 'Given away by a sneeze', growl: 'Given away by a stuffed bear' };
  const { step, peek, enter, ahead } = C;
  C.step = (run, input, dt) => { const ev = step(run, input, dt); if (run.floor.fickle && !run.over && !run.atStairs) move(run, dt, ev); else if (run.floor.fickle && run.over === 'caught') { const by = ev.findLast(e => e.type === 'caught'), how = by && by.g && by.g.mode === 'look' && HOW[by.g.why]; if (how) run.how = how; } return ev; };
  C.peek = (run, f, show) => wants(run, f, show) ? floor(run, f) : peek(run, f, show);
  C.enter = (run, f, show) => { enter(run, f, show); if (wants(run, f, show)) { const F = run.floor = floor(run, f); if (run.kit.includes('lockpick')) F.open = true; run.x = F.start.x; run.y = F.start.y; } };
  C.ahead = (run, side) => ahead(run, side).map(a => wants({ ...run, side }, a.f, false) ? (F => ({ ...a, kind: 'fickle', guards: F.guards.length, dogs: 0, cams: 0, loot: F.loot.reduce((s, l) => s + (l.kind === 'bag' ? 0 : l.v), 0), bag: F.loot.some(l => l.kind === 'bag') }))(floor({ ...run, side }, a.f)) : a);
  C.LOCATIONS.museum.names.fickle = 'The Unreliable Museum';
  root.Unreliable = { at, roll, floor, SHARE, SNEEZE, CASE, AXE, BEAR, MUMMY, PLANS }; if (inNode) module.exports = root.Unreliable;
})(globalThis);
