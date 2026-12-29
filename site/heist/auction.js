// The Emergency Auction: a museum floor sold off lot by lot while you rob it. Rules only, no drawing. Loaded after core.js.
// Off unless a run says so (run.auction, set in game.js and kept in the save): Auction.at(run) names the floor, and without it every floor is made, and every step taken, exactly as before. Auction.off, set by index.html when a file it needs didn't load, turns it off for the visit.
//
// One lot is for sale at a time. Its glass opens, bidders push the price up, the hammer falls and it is carried off. Take it before then, for whatever the price has reached.
// run.floor.sale = {
//   t       seconds since the doors
//   phase   'doors' -> 'call' (the lamp swings to the lot, its glass still shut) -> 'bid' -> 'once' -> 'twice' -> 'sold' or 'snatched' -> 'call' of the next ... -> 'over' (three seconds' warning) -> 'lights' (guards come to where you are)
//   k       how far through this phase, 0 to 1.   left: seconds until the hammer (call to twice only)
//   lots    in the order they are sold: { n (from 1), x, y (middle of the plinth), kind, w, star, state 'shut' | 'live' | 'sold' | 'taken', price, first (opening price), bids, block, loot }
//   i       which lot is being sold.   next: the lot after it, or null
//   rows    bidders, front row first: { n, x, y, mode 'down' | 'warn' (paddles twitch) | 'up', k, block }.  Up, nobody sees past them; down, guards see right over their heads.
//   boss    the auctioneer: { x, y }
// }
// Events: au-call {lot} · au-open {lot} · au-twitch {row} · au-bid {row, lot, price} · au-once {lot} · au-twice {lot} · au-sold {lot} · au-snatch {lot, late, price} · au-over · au-lights. All have x and y.
(function (root) {
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core, K = C.kit, { W, XS, YS, dist, rng, clear } = C, { corners, makeGuard, place, money, hear, noise2, tip } = K;
  const T = { doors: 1.4, call: 1.3, bids: 5, beat: 0.9, once: 0.85, twice: 0.85, sold: 0.9, snatched: 1.3, over: 3, again: 4, share: 0.3, rise: [1, 1.6, 2.4, 3.3, 4.3, 5.5], twitch: 0.5, up: 2.3, arm: 33, gasp: 120, lots: 7, open: 0.75, star: 2.6 };
  const CX = [75, 180, 285], CY = [80, 180, 280, 380, 480], PLINTH = [32, 26], BENCH = [70, 26], STAGE = [66, 36];
  const ROUNDS = [[0, 3, 1, 3], [0, 3, 2, 4]];
  const GOODS = [['vase', 3], ['painting', 3], ['gold', 4], ['statue', 5], ['watch', 1], ['laptop', 2], ['vase', 3], ['painting', 3]];
  const empty = (loc, f) => ({ loc, f, kind: 'sale', show: 'sale', plan: 'grid', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: false, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 });

  function make(seed, f = 6, loc = 'museum', alert = 0, bags = []) {
    const q = rng(seed * 3301 + f * 71), F = empty(loc, f), a = Math.floor(q() * 4), b = (a + 1 + Math.floor(q() * 3)) % 4, draw = l => l.splice(Math.floor(q() * l.length), 1)[0];
    F.start = { x: XS[a], y: YS[0] }; F.stairs = { x: XS[b], y: YS[5] };
    const block = (x, y, [w, h], more) => { const o = { x: x - w / 2, y: y - h / 2, w, h, ...more }; F.blocks.push(o); return o; };
    const lots = [], rows = [], S = F.sale = { t: 0, phase: 'doors', k: 0, clock: 0, i: -1, next: null, lots, rows, boss: { x: 180, y: 74 }, left: 0, bid: 0, warned: false, turn: 0, chase: 0, dice: rng(seed * 733 + 9) };
    // The stage at the top with the star lot on it, four benches down the middle, plinths and furniture down both sides.
    const stage = block(180, 74, STAGE, { art: 'sale', look: 'pillar', high: true, piece: 'stage' });
    CY.slice(1).forEach((y, n) => rows.push({ n, x: 180, y, mode: 'down', k: 0, t: 0, block: block(180, y, BENCH, { art: 'sale', piece: 'bench', row: n, over: true }) }));
    const sides = [0, 1].map(s => { const ys = CY.slice(); const solid = [draw(ys), draw(ys)]; solid.forEach(y => block(CX[s * 2], y, [66, 56], { look: [0, 1, 4, 5][Math.floor(q() * 4)], row: 4 - CY.indexOf(y), col: s * 2 })); return ys.map(y => ({ x: CX[s * 2], y })); });
    // Mostly one side then the other, so there is somewhere to run to.
    let side = q() < 0.5 ? 0 : 1; const at = []; while (sides[0].length || sides[1].length) { if (!sides[side].length) side = 1 - side; at.push(draw(sides[side])); if (q() < 0.8) side = 1 - side; }
    const goods = GOODS.slice(); at.forEach((p, i) => { const [kind, w] = draw(goods), first = money(C.base(f) * T.open * (0.7 + w * 0.12) * (0.9 + q() * 0.2)); lots.push({ n: i + 1, ...p, kind, w, star: false, state: 'shut', price: first, first, bids: 0, loot: null, block: block(p.x, p.y, PLINTH, { art: 'sale', look: 'pillar', high: true, piece: 'plinth', lot: i }) }); });
    const first = money(C.base(f) * T.open * T.star); stage.lot = lots.length; lots.push({ n: lots.length + 1, x: 180, y: 86, kind: 'salestar', w: 5, star: true, state: 'shut', price: first, first, bids: 0, loot: null, block: stage }); S.next = lots[0];
    for (const [c0, c1, lo, hi] of ROUNDS) { const rt = corners(c0, c1, lo, hi); let n = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const bad = () => dist(rt[n], F.start) < 170 || dist(rt[(n + 1) % 4], F.start) < 150 || F.guards.some(g => dist(g, rt[n]) < 150); for (let i = 0; i < 8 && bad(); i++) { n = (n + 1) % 4; if (i === 3) rt.reverse(); } const g = makeGuard(f, rt, n, false, rt[n].x, rt[n].y); place(g); F.guards.push(g); }
    S.worth = lots.reduce((t, l) => t + l.first, 0);
    // In a building that is on its guard they are brisk from the start, as on any other floor.
    if (alert) { F.mood = alert; F.stage = 1; }
    // Lost bags wait on open floor, away from the lots and the stage, as far from the door as can be. Nothing else moves for them.
    const hides = p => p.y < 120 || lots.some(l => Math.abs(l.x - p.x) < 80 && p.y > l.y && p.y - l.y < 120) ? 1 : 0; // its label would cover a lot or the auctioneer
    const spare = C.NODES.filter(p => dist(p, F.stairs) > 60 && dist(p, F.start) > 90 && !lots.some(l => dist(l, p) < T.arm + 20) && !F.blocks.some(b => p.x > b.x - 14 && p.x < b.x + b.w + 14 && p.y > b.y - 14 && p.y < b.y + b.h + 14)).sort((a, b) => hides(a) - hides(b) || dist(b, F.start) - dist(a, F.start));
    bags.filter(b => b.loc === loc && b.floor === f).slice(0, spare.length).forEach((b, i) => F.loot.push({ x: spare[i].x, y: spare[i].y, kind: 'bag', w: 5, v: b.value, bag: b }));
    return F;
  }

  const lotOf = S => S.lots[S.i], end = S => T[S.phase] === undefined || S.phase === 'bid' ? T.bids * T.beat : T[S.phase], to = (S, phase) => { S.phase = phase; S.clock = 0; S.k = 0; };
  const say = (ev, type, p, more) => ev.push({ type, x: p.x, y: p.y, ...more });
  const put = (r, mode) => { r.mode = mode; r.t = 0; r.k = 0; r.block.over = mode !== 'up'; };
  function call(run, S, ev) { S.i++; const l = lotOf(S); S.next = S.lots[S.i + 1] || null; S.bid = 0; S.warned = false; to(S, 'call'); say(ev, 'au-call', l, { lot: l }); }
  function shut(F, l) { const n = F.loot.indexOf(l.loot); if (n >= 0) F.loot.splice(n, 1); l.loot = null; }
  // The live lot may be taken from anywhere beside its plinth.
  function before(run) { const S = run.floor.sale, l = lotOf(S); if (l && l.state === 'live' && l.loot) { const near = !run.leap && dist(run, l) < T.arm; l.loot.x = near ? run.x : l.x; l.loot.y = near ? run.y : l.y; } }
  function after(run, dt, ev) {
    const F = run.floor, S = F.sale; S.t += dt; S.clock += dt; const l = lotOf(S);
    for (const r of S.rows) { if (r.mode === 'down') continue; r.t += dt; r.k = Math.min(1, r.t / (r.mode === 'warn' ? T.twitch : T.up)); if (r.k < 1) continue; if (r.mode === 'up') { put(r, 'down'); continue; } put(r, 'up'); if (S.phase === 'bid' && l.state === 'live') { l.bids++; l.price = money(l.first * T.rise[Math.min(l.bids, T.rise.length - 1)]); if (l.loot) l.loot.v = l.price; say(ev, 'au-bid', r, { row: r, lot: l, price: l.price }); } }
    if (l && l.state === 'live' && l.loot && !F.loot.includes(l.loot)) {
      const late = S.phase === 'twice'; l.state = 'taken'; if (late) tip(run, 0.6, 'gavel', ev); say(ev, 'au-snatch', l, { lot: l, late, price: l.price }); l.loot = null; to(S, 'snatched'); noise2(run, { x: run.x, y: run.y }, T.gasp, ev, 'gasp'); return;
    }
    if (S.phase === 'lights') { if ((S.chase -= dt) <= 0) { S.chase = T.again; for (const g of F.guards) if (g.dizzy <= 0) hear(F, g, run, ev, 'stock'); } return; }
    const secs = end(S); S.k = Math.min(1, S.clock / secs); S.left = S.phase === 'call' ? T.call - S.clock + T.bids * T.beat + T.once + T.twice : S.phase === 'bid' ? secs - S.clock + T.once + T.twice : S.phase === 'once' ? secs - S.clock + T.twice : S.phase === 'twice' ? secs - S.clock : 0;
    // A row twitches half a second before each bid, and never the row that has just been up.
    if (S.phase === 'bid' && S.bid < T.bids && S.clock >= S.bid * T.beat + 0.1) { S.bid++; const free = S.rows.filter(r => r.mode === 'down'), r = free[Math.floor(S.dice() * free.length)]; if (r) { put(r, 'warn'); say(ev, 'au-twitch', r, { row: r }); } }
    if (S.k < 1) return;
    if (S.phase === 'doors') call(run, S, ev);
    else if (S.phase === 'call') { l.state = 'live'; l.loot = { x: l.x, y: l.y, kind: l.kind, w: l.w, v: l.price, on: true, lot: S.i }; F.loot.push(l.loot); to(S, 'bid'); say(ev, 'au-open', l, { lot: l }); }
    else if (S.phase === 'bid') { to(S, 'once'); say(ev, 'au-once', l, { lot: l }); }
    else if (S.phase === 'once') { to(S, 'twice'); say(ev, 'au-twice', l, { lot: l }); }
    else if (S.phase === 'twice') { shut(F, l); l.state = 'sold'; to(S, 'sold'); say(ev, 'au-sold', l, { lot: l }); }
    else if (S.phase === 'over') { to(S, 'lights'); S.k = 1; S.chase = 0; F.alarm = true; say(ev, 'au-lights', S.boss); }
    else if (S.next) call(run, S, ev);
    else { F.open = true; to(S, 'over'); S.left = 0; say(ev, 'au-over', S.boss); }
  }

  // Which floor of a run is the sale, if any. Never in the daily, under a harder rule or up the other stairs. run.saleAt names a floor outright, for tests. roll: other museum floors that may take floor 6 read the same number, so one run never has two.
  const roll = run => rng(run.seed * 1499 + 17)(), at = run => root.Auction.off ? 0 : run.saleAt || (run.auction === true && run.loc === 'museum' && !run.daily && !run.rule && !run.side && roll(run) < T.share ? 6 : 0), wants = (run, f, show) => !show && at(run) === f;
  // Where a building has security levels, they reach the guards and the prices here as well.
  function floor(run, f) {
    const F = make(run.seed, f, run.loc, run.alert, run.bags.filter(b => !run.load.some(l => l.bag === b))), was = F.worth || 1; if (C.HOOK && C.HOOK.floor) C.HOOK.floor(F, run);
    const k = (F.worth || 1) / was; if (k !== 1) { for (const l of F.sale.lots) l.price = l.first = money(l.first * k); F.sale.worth = F.sale.lots.reduce((t, l) => t + l.first, 0); } return F;
  }
  const { step, peek, enter, ahead } = C;
  C.step = (run, input, dt) => { if (!run.floor.sale || run.over || run.atStairs) return step(run, input, dt); before(run); const ev = step(run, input, dt); if (!run.over && !run.atStairs) after(run, dt, ev); else if (run.over === 'caught') { const by = ev.findLast(e => e.type === 'caught'); if (by && by.g && by.g.why === 'stock' && by.g.mode === 'look') run.how = 'Caught at the stock count'; } return ev; };
  C.peek = (run, f, show) => wants(run, f, show) ? floor(run, f) : peek(run, f, show);
  C.enter = (run, f, show) => { enter(run, f, show); if (wants(run, f, show)) { const F = run.floor = floor(run, f); if (run.kit.includes('lockpick')) F.open = true; run.x = F.start.x; run.y = F.start.y; } };
  C.ahead = (run, side) => ahead(run, side).map(a => wants({ ...run, side }, a.f, false) ? (F => ({ ...a, kind: 'sale', guards: F.guards.length, dogs: 0, cams: 0, loot: F.sale.worth, bag: F.loot.some(l => l.kind === 'bag') }))(floor({ ...run, side }, a.f)) : a);
  C.LOCATIONS.museum.names.sale = 'The Emergency Auction'; C.THING.salestar = 'Star of the Sale';
  root.Auction = { make, at, roll, T, ROUNDS, CX, CY, PLINTH, BENCH, STAGE }; if (inNode) module.exports = root.Auction;
})(globalThis);
