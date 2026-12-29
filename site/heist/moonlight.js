// Moonlight Blackout: one hotel floor with the power out. Lanterns reach right across the room, and the shadows behind the furniture are the only place to hide. Rules only. Loaded after core.js.
// Off unless a run says so (run.moonlit, set in game.js and kept in the save): Moonlight.at(run) names the floor, and without it every floor is made exactly as before. Moonlight.off, set by index.html when a file it needs didn't load, turns it off for the visit.
(function (root) {
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core, K = C.kit, { W, H, R, XS, YS, dist, push, rng, clear } = C, { angDiff, tip, corners, makeGuard, place, money, hear } = K;
  // see: how far a lantern reaches. dim: how much slower a guard is to be sure of what they see. lose: seconds out of the light before a chaser gives up. glow: how near the Moonstone is noticed.
  const T = { see: 215, half: 0.5, dim: 0.6, lose: 0.9, glow: 105, again: 4, slip: 0.35, slips: 4, near: 215, out: 0.55, rise: 5, stone: 11 };
  const PIECE = { pillar: [26, 26, 1], clock: [26, 22, 1], palm: [30, 24, 1], armour: [26, 22, 1], screen: [66, 14, 1], sofa: [66, 34, 0], piano: [66, 48, 0], table: [58, 40, 0] }, BIG = ['sofa', 'piano', 'table', 'screen'], SMALL = ['pillar', 'clock', 'palm', 'armour'];
  const empty = (loc, f) => ({ loc, f, kind: 'moon', show: 'moon', plan: 'grid', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: false, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 });
  const inBeam = (g, p) => { const d = dist(g, p); return d < g.see && Math.abs(angDiff(Math.atan2(p.y - g.y, p.x - g.x), g.dir)) < T.half; };

  function make(seed, f = 6, loc = 'hotel', alert = 0, bags = []) {
    const q = rng(seed * 2657 + f * 83), pick = a => a[Math.floor(q() * a.length)], draw = a => a.splice(Math.floor(q() * a.length), 1)[0], base = C.base(f), F = empty(loc, f);
    const a = Math.floor(q() * 4), b = (a + 1 + Math.floor(q() * 3)) % 4; F.start = { x: XS[a], y: YS[0] }; F.stairs = { x: XS[b], y: YS[5] };
    F.moon = { t: 0, out: T.out, rise: 0, shade: false, glow: false, slips: 0, rest: 0 };
    const put = (row, col, piece, u, v) => { const [w, h, high] = PIECE[piece], x0 = XS[col] + 20, y0 = YS[row + 1] + 22, cw = XS[col + 1] - XS[col] - 40; F.blocks.push({ x: Math.round(x0 + (cw - w) * u), y: Math.round(y0 + (56 - h) * v), w, h, row, col, art: 'moon', look: high ? 'pillar' : 'moon', piece, high: !!high }); };
    // A colonnade above and below the open middle, and in every other bay one broad piece, one slim one, or two slim ones set cornerwise, so that light always gets through somewhere and shadows always swing.
    for (const row of [1, 3]) { const k = q() < 0.5; put(row, 1, 'pillar', 0, k ? 0 : 1); put(row, 1, 'pillar', 1, k ? 1 : 0); }
    const bays = []; for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) if (col !== 1 || row % 4 === 0) bays.push([row, col]); let bigs = [...BIG, pick(BIG), pick(BIG)], slim = [...SMALL, ...SMALL, ...SMALL];
    while (bays.length) { const [row, col] = draw(bays); if (bigs.length) put(row, col, draw(bigs), 0.5, q() < 0.5 ? 0.25 : 0.75); else { const k = q() < 0.5; if (q() < 0.45) { put(row, col, draw(slim), 0, k ? 0 : 1); put(row, col, draw(slim), 1, k ? 1 : 0); } else put(row, col, draw(slim), 0.2 + q() * 0.6, 0.5); } }
    const loot = (p, it, mul, more) => F.loot.push({ x: p.x, y: p.y, kind: it.kind, w: it.w, v: money(base * it.v * mul * (0.85 + q() * 0.3)), ...more });
    F.loot.push({ x: 180, y: 280, kind: 'moonstone', w: 5, v: money(base * T.stone), prize: true });
    const low = F.blocks.filter(b => !b.high && b.row > 0), items = C.ITEMS.slice(); for (let i = 0; i < 4 && low.length; i++) { const b = draw(low), it = draw(items); loot({ x: q() < 0.5 ? b.x + 8 : b.x + b.w - 8, y: b.y + b.h / 2 }, it, 1.3, { on: true }); }
    const floor = []; for (const col of [0, 1, 2]) for (const k of [1, 4]) floor.push({ x: (XS[col] + XS[col + 1]) / 2, y: YS[k] }); for (let i = 0; i < 2; i++) loot(draw(floor), pick(C.ITEMS.slice(0, 4)), 1.3);
    // Lost bags wait on the open floor, not behind anything tall if there is room, and as far from the door as can be. Nothing else moves for them.
    const veiled = p => F.blocks.some(b => b.high && b.y > p.y && b.y - 62 < p.y && p.x > b.x - 16 && p.x < b.x + b.w + 16) ? 400 : 0; floor.sort((a, b) => dist(b, F.start) - veiled(b) - dist(a, F.start) + veiled(a)); bags.filter(b => b.loc === loc && b.floor === f).slice(0, floor.length).forEach((b, i) => F.loot.push({ ...floor[i], kind: 'bag', w: 5, v: b.value, bag: b }));
    // In a building that is on its guard the lanterns are brisk from the start, as on any other floor. There is no alarm box to calm it: the power is out.
    if (alert) { F.mood = alert; F.stage = 1; }
    // Three lanterns. Whatever the dice say, nobody has you in their light while you find your feet.
    for (let go = 0; go < 30; go++) {
      F.guards = []; for (const [c0, c1, lo, hi] of [[0, 1 + Math.floor(q() * 2), 2, 4], [1 + Math.floor(q() * 2), 3, 1, 3], [0, 3, 2, 4]]) { const rt = corners(c0, c1, lo, hi), at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const g = makeGuard(f, rt, at, false, rt[at].x, rt[at].y); place(g); tune(g); F.guards.push(g); }
      if (F.guards.every(g => dist(g, F.start) > 150 && dist(g, { x: 180, y: 280 }) > 60) && calm(F)) break;
    }
    return F;
  }
  const tune = g => { if (g.dog || g.lamp) return; g.lamp = true; g.see = T.see; g.walk *= 0.86; g.run *= 0.95; };
  // Plays the first moments with nobody there and says whether any lantern finds the doorway.
  function calm(F) { const gs = F.guards.map(g => ({ ...g, walk: g.walk * (F.stage ? 1.15 : 1) })); for (let t = 0; t < 4; t += 0.05) for (const g of gs) { const n = g.route[g.leg], d = dist(g, n), a = Math.atan2(n.y - g.y, n.x - g.x); g.dir += angDiff(a, g.dir) * 0.4; if (d < 4) g.leg = (g.leg + 1) % 4; else { g.x += Math.cos(a) * g.walk * 0.05; g.y += Math.sin(a) * g.walk * 0.05; } if (inBeam(g, F.start) && clear(F, g, F.start)) return false; } return true; }

  const holds = run => run.load.some(l => l.kind === 'moonstone');
  function before(run) { const F = run.floor; for (const g of F.guards) { tune(g); if (g.why === 'glow' && g.mode === 'patrol') { g.why = ''; delete g.say; delete g.tip; } g.was = g.alert; if (g.mode === 'chase' && g.lost > T.lose) g.lost = 2.21; } }
  function after(run, dt, ev) {
    const F = run.floor, M = F.moon; M.t += dt; M.rise = Math.max(0, M.rise - dt); M.out += ((M.rise > 0 ? 1 : T.out + 0.12 * Math.sin(M.t * 0.35)) - M.out) * Math.min(1, dt * 1.6);
    if (ev.some(e => e.type === 'take' && e.item.kind === 'moonstone') && !M.lifted) { M.lifted = true; M.rise = T.rise; ev.push({ type: 'moonrise', x: run.x, y: run.y }); }
    for (const g of F.guards) if (g.mode !== 'chase' && g.alert > g.was) g.alert = g.was + (g.alert - g.was) * T.dim;
    M.glow = holds(run); M.rest -= dt;
    if (M.glow && M.rest <= 0 && run.grace <= 0 && !run.over && !run.atStairs) { const g = F.guards.filter(g => !g.dog && g.dizzy <= 0 && ['patrol', 'look'].includes(g.mode) && dist(g, run) < T.glow && clear(F, g, run)).sort((a, b) => dist(a, run) - dist(b, run))[0]; if (g) { M.rest = T.again; if (g.mode === 'look') g.mode = 'patrol'; hear(F, g, run, ev, 'glow'); ev.push({ type: 'glow', g }); } }
    // In somebody's light but for the furniture between: that is what being hidden looks like here.
    let hid = false, lit = false; const lively = run.grace <= 0 && !run.over && !run.atStairs;
    for (const g of F.guards) {
      const on = g.mode !== 'sleep' && g.dizzy <= 0 && inBeam(g, run), dark = on && !clear(F, g, run); if (dark) hid = true; else if (on) lit = true;
      if (dark && g.mode === 'patrol' && dist(g, run) < T.near) g.over = (g.over || 0) + dt;
      else { if (!on && (g.over || 0) > T.slip && g.mode === 'patrol' && g.alert < 0.2 && lively && M.slips < T.slips && !(M.t < (g.paid || 0))) { M.slips++; g.paid = M.t + 5; ev.push({ type: 'slip', g }); tip(run, 0.35, 'slip', ev); } g.over = 0; }
    }
    M.shade = hid && !lit; if (run.over === 'caught') { const by = ev.findLast(e => e.type === 'caught'); if (by && by.g.why === 'glow') run.how = 'Outshone by a stolen moonstone'; else if (by && by.g.mode === 'chase') run.how = 'Caught in the lantern light'; }
  }
  // Which floor of a run is the moonlit one, if any. Never in the daily, under a harder rule or up the other stairs. run.moonAt names a floor outright, for tests.
  const at = run => root.Moonlight.off ? 0 : run.moonAt || (run.moonlit === true && run.loc === 'hotel' && !run.daily && !run.rule && !run.side && rng(run.seed * 1787 + 31)() < 0.3 ? 6 : 0);
  const wants = (run, f, show) => !show && at(run) === f;
  // A tougher heist changes this floor like any other, so it goes through the same hook as core.js.
  const floor = (run, f) => { const F = make(run.seed, f, run.loc, run.alert, run.bags.filter(b => !run.load.some(l => l.bag === b))); return C.HOOK && C.HOOK.floor ? C.HOOK.floor(F, run) : F; };
  const step = C.step, peek = C.peek, enter = C.enter;
  C.step = (run, input, dt) => { if (!run.floor.moon || run.over || run.atStairs) return step(run, input, dt); before(run); const ev = step(run, input, dt); after(run, dt, ev); return ev; };
  C.peek = (run, f, show) => wants(run, f, show) ? floor(run, f) : peek(run, f, show);
  C.enter = (run, f, show) => { enter(run, f, show); if (wants(run, f, show)) { const F = run.floor = floor(run, f); if (run.kit.includes('lockpick')) F.open = true; run.x = F.start.x; run.y = F.start.y; } };
  const ahead = C.ahead; C.ahead = (run, side) => ahead(run, side).map(a => wants({ ...run, side }, a.f, false) ? (F => ({ ...a, kind: 'moon', guards: F.guards.length, dogs: 0, cams: 0, loot: F.loot.reduce((t, l) => t + (l.kind === 'bag' ? 0 : l.v), 0), bag: F.loot.some(l => l.kind === 'bag') }))(floor({ ...run, side }, a.f)) : a);
  C.LOCATIONS.hotel.names.moon = 'Moonlight Blackout'; C.THING.moonstone = 'Moonstone';
  root.Moonlight = { make, at, inBeam, T, PIECE }; if (inNode) module.exports = root.Moonlight;
})(globalThis);
