// The Royal Palace: rules only, no drawing. core.js calls join once with its own tables and tools, and gets back the building's rules.
(function (root) {
  const data = {
    place: {
      name: 'The Royal Palace', rule: 'Never run on a guard’s carpet. Walk.', quiet: 1, tiles: 0, spots: 0, posts: true, rich: 1.27, extra: 1.2, risky: 1.45, fewer: -1, from: 5, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.18], ['vault', 0.2], ['dark', 0.2]],
      names: { plain: 'State rooms', dog: 'Royal corgis', vault: 'The treasury', dark: 'Candles out', show: 'The Changing of the Guard' }, show: 'parade', prize: 'carriage', top: { name: 'Long Live You', prize: 'regalia' }
    },
    key: 20000, ride: 11, folk: 'herald', stunt: 'carpet', at: 'Palace',
    owners: [['queen', 'teddy'], ['taster', 'spoon'], ['ambassador', 'treaty']],
    named: { teddy: 'the royal teddy', spoon: 'the golden spoon', treaty: 'the peace treaty', carriage: 'the golden carriage', regalia: 'the Crown', queen: 'The Queen', taster: 'The Royal Taster', ambassador: 'The Ambassador' },
    ways: { queen: { scoots: true, shout: 0, run: 0.9 }, taster: { tastes: true, run: 1 }, ambassador: { polite: true, shout: 210, run: 0.98 } },
    ends: ['Ran on the carpet', 'Curtsied too long', 'Outrun by corgis', 'Announced by trumpet', 'Tried on the slippers'],
    things: { teddy: 'Royal Teddy', spoon: 'Golden Spoon', treaty: 'Slightly Signed Treaty', carriage: 'Golden Carriage', regalia: 'Actual Crown' }, seen: { queen: 'Queen', taster: 'Royal Taster', ambassador: 'Ambassador' },
    // Three things Lord Vane wants from here, one after another. The pictures are in house-palace.js.
    vane: { pay: 1750, asks: [
      { id: 'parper', name: 'Cushion of State', at: 3, w: 2, loud: 1.35, tip: 'It’s very noisy', ask: 'Every throne has a cushion. This one answers back. It ended two state visits and began a third. I must have it.', thanks: 'I have put it on my best chair. My aunt comes on Sunday.' },
      { id: 'waver', name: 'Royal Waving Hand', at: 4, w: 3, ask: 'Nobody can wave for nine hours. The palace has a wooden hand on a stick for it. Bring it to me before the next parade.', thanks: 'I waved at the whole street. Two people waved back, and one curtsied.' },
      { id: 'minithrone', name: 'Very Small Throne', at: 5, w: 7, tip: 'It’s very heavy', ask: 'It was made for a corgi, who turned it down. I should like to sit on it. Nobody needs to know that part.', thanks: 'It fits the cat. The cat has begun giving orders.' }] },
    walks: { herald: 'a herald' }, who: F => { const n = F.guards.filter(g => g.post).length; return n > 1 ? `${n} guards of honour` : n ? 'a guard of honour' : ''; }, // what the stairwell says is upstairs
    tales: { carpet: 'Palace Rolls Out Red Carpet for Burglar' }, unfit: ['crowd', 'dogs'], bare: ['throne'],
    stats: { trod: 0, excuses: 0, saluted: 0, toppled: 0, announced: 0, stuffed: 0, ranks: 0, snatched: 0, recrowned: 0 }
  };
  const homed = (r, how) => how === 'banked', crown = r => r.load.some(i => i.kind === 'regalia');
  const barnaby = [
    [(r, h) => homed(r, h) && crown(r), 'Inspector Barnaby bowed. He says it was his back.'], [r => r.stats.toppled, 'Two guards of honour are helping Inspector Barnaby. Slowly.'],
    [r => r.stats.announced, '‘We heard a trumpet,’ says Inspector Barnaby. ‘We assumed it was for me.’'], [r => r.stats.saluted, 'Inspector Barnaby asks guards to stop saluting suspects.']];
  const talk = [
    ['any', 1, r => r.stats.excuses, 'I ran on the carpet. One step. That guard had waited years for it.'], ['nan', 0, r => r.stats.excuses, 'No running on the good carpet, R. I’ve told you.'], ['dapper', 1, r => r.stats.saluted, 'They saluted me. I’ve never felt so correctly dressed.'],
    ['any', 1, r => r.stats.announced, 'I was announced. By name, almost. With a trumpet.'], ['velvet', 0, r => r.stats.announced, 'They played a fanfare for you, R. How discreet.'],
    ['biscuit', 1, r => r.stats.snatched, 'Woof. (Those were not dogs. Those were professionals.)'], ['any', 1, r => r.stats.snatched, 'Robbed by a corgi. We don’t need to tell anyone.'],
    ['any', 1, (r, h) => homed(r, h) && crown(r), 'You may all sit. No? Fine.'], ['nan', 0, (r, h) => homed(r, h) && crown(r), 'Crown off at the table, R.']];
  // What the papers make of it. k: the run's numbers.
  const lines = (run, k) => [[k.toppled, 'Guard of Honour Flattens Colleague, ‘Felt Lovely’'], [k.saluted, 'Palace Guard Salutes Burglar, ‘Force of Habit’'], [k.announced, 'Burglar Announced by Trumpet, Still Not Caught'], [k.stuffed, 'Herald’s Trumpet ‘Tastes of Loot’'], [k.ranks, 'Royal Band Gains Extra Member'], [k.recrowned, 'Burglar Chases Corgi Round Throne Room'], [run.load.some(i => i.kind === 'regalia'), 'Burglar Briefly in Charge of Country']].filter(([on]) => on).map(([, s]) => s);
  function join(K) {
    const { W, H, R, YS, XS, ITEMS, NODES, dist, clear, push, route, go, money, base, knock, noise2, foes, loopAt, flatten, tip, rng, hits, angDiff, lost, cuts, doing, corners, makeGuard, nab, dizzy, sip, mark, hid, rate, held, stuck } = K, got = (r, k) => r.load.some(i => i.kind === k);
    const jobs = [
      { id: 'p1', text: 'Get out with 10,000 or more', done: r => K.value(r.load) >= 10000 }, { id: 'p2', text: 'Walk over four guards’ carpets without giving an excuse', done: r => r.stats.trod >= 4 },
      { id: 'p3', text: 'Make a guard of honour flatten somebody else', done: r => r.stats.toppled >= 1 }, { id: 'p4', text: 'Get away from the Queen with the Royal Teddy', done: r => got(r, 'teddy') },
      { id: 'p5', text: 'Steal the golden carriage', done: r => got(r, 'carriage') }, { id: 'p6', text: 'Leave the top floor with the Crown on your head', done: r => got(r, 'regalia') }];

    // ---- the palace. Guards of honour stand on a square of red carpet and may not move. Their eyes follow you. Walk across gently and nothing happens.
    // Run across it, lift something on it or drop something on it, and that is the excuse they have waited for: they shake, turn red, and bolt at you,
    // but only as far as the dotted line. Stand still on the carpet for a moment and they salute, and while they salute nothing is an excuse.
    // post: x, y, r the carpet; at where they stand; far how far they may go; rest until they can salute again.
    const POST = { r: 30, lane: 24, far: 150, itch: 1.4, hold: 0.1, still: 0.65, salute: 3.4, again: 8, v: 236, last: 1.5, skid: 0.8, pick: 0.8 }, DUTY = { post: 'post', itch: 'itch', march: 'march', bolt: 'chase' };
    const box = (d, p) => Math.max(Math.abs(p.x - d.x), Math.abs(p.y - d.y));
    const onRug = (d, p) => box(d, p) < d.r;
    function posts(F, q, rich) {
      const holes = [1, 2, 3].flatMap(row => [0, 1, 2].map(col => ({ x: XS[col] + 20, y: YS[row + 1] + 22, w: XS[col + 1] - XS[col] - 40, h: 56 }))), f = F.f, mid = c => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 }), free = (p, r) => dist(p, F.start) > 105 && dist(p, F.stairs) > 85 && !F.vents.some(v => dist(v, p) < r + 24) && !(F.safe && dist(F.safe, p) < r + 34) && !(F.cart && dist(F.cart, p) < r + 24) && !(F.folk && F.folk.id !== 'herald' && dist(F.folk, p) < 60) && !F.plinths.some(l => dist(l, p) < r + 18) && !(F.sw && dist({ x: F.sw.at, y: F.sw.y }, p) < r + 24) && !F.guards.some(g => g.post && dist(g.post, p) < 100);
      const n = f < 4 ? 1 : f < 7 && q() < 0.4 ? 1 : 2, any = a => a.splice(Math.floor(q() * a.length), 1)[0];
      for (let i = 0; i < n; i++) {
        const nooks = holes.map(mid).filter(p => free(p, POST.r) && clear(F, p, p, 24) && !F.loot.some(l => dist(l, p) < 52)), lanes = [0, 1, 2, 3].flatMap(c => [1, 2, 3].map(k => ({ x: XS[c], y: (YS[k] + YS[k + 1]) / 2, lane: c }))).filter(p => free(p, POST.lane) && clear(F, p, p, R) && !F.loot.some(l => dist(l, p) < 46));
        // The first one always has something worth taking. If no gap in the furniture is free, a piece of furniture makes room and what stood on it goes on the carpet.
        let p = null, thing = null; if (i === 0 || q() < 0.55 || !lanes.length) {
          if (nooks.length) p = any(nooks);
          else { const seats = F.blocks.filter(b => b.row > 0 && b.row < 4 && !b.long && typeof b.look === 'number' && free(mid(b), POST.r)); if (seats.length) { const b = any(seats); F.blocks.splice(F.blocks.indexOf(b), 1); if (F.cut) F.cut = cuts(F); p = mid(b); thing = F.loot.find(l => l.on && hits(l, l, b, 2)); for (const l of F.loot) if (l !== thing && l.on && hits(l, l, b, 2)) l.on = false; } }
        }
        if (!p && lanes.length) p = any(lanes); if (!p) continue;
        const lane = p.lane !== undefined, side = lane ? (p.lane === 0 ? -1 : p.lane === 3 ? 1 : q() < 0.5 ? -1 : 1) : 0, at = lane ? { x: p.x + side * 10, y: p.y - 3 } : { x: p.x, y: p.y - 12 };
        const rest = F.guards.filter(g => !g.dog && !g.type && !g.post && !g.jewels), all = F.guards.filter(g => !g.post && !g.jewels); if (f > 1 && all.length > 1 && rest.length) { F.guards.splice(F.guards.indexOf(rest.at(-1)), 1); } // they stand in for a patrol
        const g = makeGuard(f, corners(0, 3, 1, 4), 0, false, at.x, at.y); Object.assign(g, { see: 0, mode: 'post', duty: 'post', run: POST.v + Math.min(20, f * 2), walk: 78, salute: 0, prey: null, u: 0, eyes: Math.PI / 2, post: { x: p.x, y: p.y, r: lane ? POST.lane : POST.r, far: POST.far, at, rest: 0, ran: 0, still: 0, trod: 0 } }); const jewel = F.guards.findIndex(k => k.jewels); F.guards.splice(jewel < 0 ? F.guards.length : jewel, 0, g);
        if (!lane) { const it = ITEMS[[5, 6, 3, 4][Math.floor(q() * 4)]], l = thing || {}; if (!thing) F.loot.push(l); Object.assign(l, { x: p.x, y: p.y + 13, kind: it.kind, w: it.w, v: money(base(f) * it.v * 1.15 * rich * (0.9 + q() * 0.2)), on: false }); }
      }
    }
    function excuse(run, g, why, ev) { if (g.duty !== 'post' || g.salute > 0 || g.dizzy > 0) return; g.duty = 'itch'; g.t = POST.itch; g.u = 0; g.post.ran = 0; g.post.why = why; run.stats.excuses++; ev.push({ type: 'itch', g, why }); }
    const stand = g => { const m = g.duty === 'bolt' && g.prey ? 'bolt' : DUTY[g.duty]; if (g.mode !== m) { g.mode = m; g.path = []; if (g.duty === 'march' && g.wait > POST.skid) g.wait = 0; } }; // a noise also sets wait, which here is how long they still skid // noises send ordinary guards looking. These aren't allowed to
    const SORRY = { ran: 'You ran on a guard of honour’s carpet. That was the excuse they had waited for.', took: 'You took something off a guard of honour’s carpet and were still inside the dotted line.', toy: 'Something of yours landed on a guard of honour’s carpet.' };
    const TIP = { ran: 'Walk on a red carpet, don’t run. Once a boot goes up, run past the dotted line.', took: 'Stand still on a corner of the carpet until they salute. Then help yourself.', toy: 'Throw things well away from red carpets. Once a boot goes up, run past the dotted line.' };
    function sentry(run, g, dt, ev) {
      const F = run.floor, d = g.post, gone = doing(run, 'fade'), air = run.leap || run.ride || doing(run, 'glide') || stuck(F.stunt), on = !air && onRug(d, run);
      if (dizzy(g, dt) || sip(F, g, dt)) { if (g.duty !== 'post' || dist(g, d.at) > 4) { g.duty = 'march'; g.prey = null; g.path = []; g.wait = 0; } return; }
      stand(g); g.moving = 0; d.rest -= dt; g.skid = 0; g.hat = Math.max(0, (g.hat || 0) - dt); g.salute = Math.max(0, g.salute - dt); g.eyes = Math.atan2(run.y - g.y, run.x - g.x);
      if (g.duty === 'post') {
        g.dir += angDiff(Math.PI / 2, g.dir) * Math.min(1, dt * 8); if (gone) return;
        if (on) { d.trod += dt; if (!g.picked && run.grace <= 0 && !run.framed) { g.picked = true; run.stats.pockets++; tip(run, POST.pick, 'medal', ev); } } else { if (d.trod > 0.2 && !d.done) { d.done = true; run.stats.trod++; ev.push({ type: 'trod', g }); } d.trod = 0; }
        d.still = (on && !run.moving) || ((run.posed || run.framed) && dist(run, g) < 95) ? d.still + dt : 0;
        if (d.still >= POST.still && d.rest <= 0 && !g.salute) { g.salute = POST.salute; d.rest = POST.salute + POST.again; run.stats.saluted++; ev.push({ type: 'salute', g }); }
        d.ran = on && run.grace <= 0 && !g.salute && run.moving >= 0.6 ? d.ran + dt : 0; if (d.ran >= POST.hold) excuse(run, g, 'ran', ev); return;
      }
      if (g.duty === 'itch') {
        g.t -= dt; g.u = Math.min(1, 1 - g.t / POST.itch); g.dir += angDiff(g.eyes, g.dir) * Math.min(1, dt * 6); if (g.t > 0) return;
        // Whoever else is on the carpet by now gets it instead of you. A guard who was right behind you, for instance.
        g.prey = foes(F).filter(k => k !== g && !k.post && !k.ghost && k.dizzy <= 0 && onRug(d, k)).sort((a, b) => dist(a, g) - dist(b, g))[0] || null; g.duty = 'bolt'; g.t = POST.last; g.think = 0; g.path = []; d.done = true; if (!g.prey) run.stats.chased++; ev.push({ type: 'bolt', g, prey: g.prey }); return;
      }
      if (g.duty === 'bolt') {
        const to = g.prey || (gone ? null : mark(run, g, ev)); g.t -= dt; g.think -= dt; g.moving = 1; if (g.think <= 0 && to) { g.think = 0.08; g.path = route(F, g, to); }
        const still = go(F, g, g.run, dt); let end = g.t <= 0 || dist(g, d) > d.far - 14 || (still && !to);
        for (const k of foes(F)) if (k !== g && !k.ghost && k.dizzy <= 0 && dist(k, g) < 19) { if (k.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } k.dizzy = 2.8; k.tough = 5; run.stats.toppled++; ev.push({ type: 'bonk', g: k, x: k.x, y: k.y, honour: true }); if (k.post) { g.dizzy = 2.8; g.tough = 5; } if (k === g.prey) end = true; }
        if (!g.prey && !gone && dist(g, run) < R * 2 - 1 && run.grace <= 0) { nab(run, ev, g); if (run.over) { run.how = 'Gave a guard an excuse'; g.say = SORRY[d.why] || SORRY.ran; g.tip = TIP[d.why] || TIP.ran; } return; }
        if (end) { if (!g.prey && dist(g, run) < 75) { run.stats.shaves++; if (F.shaves++ < 2) tip(run, 0.6, 'shave', ev); } g.duty = 'march'; g.prey = null; g.wait = POST.skid; g.path = []; ev.push({ type: 'skid', g }); } return;
      }
      if (g.wait > 0) { if (g.wait > POST.skid - 0.35) g.skid = g.wait; else g.hat = 0.1; const v = Math.max(0, g.wait - POST.skid + 0.35) * 200 * dt; g.wait -= dt; const p = { x: g.x + Math.cos(g.dir) * v, y: g.y + Math.sin(g.dir) * v }; push(F, p, R); g.x = p.x; g.y = p.y; return; }
      if (!g.path.length) g.path = route(F, g, d.at); g.moving = 1; if (!g.path.length) g.path = [{ ...d.at }]; if (go(F, g, g.walk, dt)) { g.duty = 'post'; g.moving = 0; d.ran = d.still = d.trod = 0; ev.push({ type: 'attention', g }); }
    }
    // Something has just gone into the bag, or landed on the floor.
    function lifting(run, l, ev) {
      const F = run.floor; if (l.march) { l.march = false; F.alarm = true; F.parade.quick = true; ev.push({ type: 'double' }); noise2(run, run, 600, ev, 'crash'); }
      if (l.kind === 'regalia') { if (l.worn) { F.boss.safe = CORGI.safe; run.stats.recrowned++; ev.push({ type: 'recrown', x: run.x, y: run.y }); } l.worn = true; run.load.splice(run.load.indexOf(l), 1); run.load.splice(run.load[0] && run.load[0].kind === 'coins' ? 1 : 0, 0, l); } // on your head, so it's the last thing to go
      if (!doing(run, 'fade')) for (const g of F.guards) if (g.post && onRug(g.post, run)) excuse(run, g, 'took', ev);
    }
    function landed(run, p, ev) {
      const F = run.floor, o = F.folk; for (const g of F.guards) if (g.post && onRug(g.post, p)) excuse(run, g, 'toy', ev);
      if (o && o.id === 'herald' && o.mode !== 'stuffed' && dist(o, p) < HERALD.stuff) { o.mode = 'stuffed'; o.t = HERALD.cough; run.stats.stuffed++; ev.push({ type: 'stuffed', o }); }
      if (F.corgis && F.called) { let n = 0; for (const c of F.corgis) if (c.mode !== 'sleep' && dist(c, p) < CORGI.smell) { n++; if (c.has) drop(F, c); c.mode = 'play'; c.t = CORGI.play; c.path = []; c.toy = { x: p.x, y: p.y }; } if (n) ev.push({ type: 'fetch', x: p.x, y: p.y, n }); }
    }
    // The herald. Come close and they draw a breath, for a whole second. Then the whole floor knows who you are. Get away, or throw something down the trumpet.
    const HERALD = { near: 48, breath: 1.1, warn: 1.1, far: 92, r: 270, calm: 6, stuff: 46, cough: 16 };
    function herald(run, o, dt, ev) {
      o.plug = false; blowing(run, o, dt, ev); o.plug = o.mode === 'stuffed';
    }
    function blowing(run, o, dt, ev) {
      const F = run.floor; o.t = (o.t || 0) - dt; o.calm = (o.calm || 0) - dt; o.dir0 = Math.atan2(run.y - o.y, run.x - o.x);
      if (o.mode === 'breath') { o.u = 1 - o.t / HERALD.breath; o.dir = o.dir0; if (o.t > 0) return; const d = dist(o, run); if (d < HERALD.far && !doing(run, 'fade') && !hid(run)) { o.mode = 'blow'; o.t = 1.1; run.stats.announced++; ev.push({ type: 'announce', o }); noise2(run, run, HERALD.r, ev, 'trumpet'); } else { o.mode = 'walk'; o.calm = 2; ev.push({ type: 'phew', o }); } return; }
      if (o.mode === 'blow') { if (o.t <= 0) { o.mode = 'walk'; o.calm = HERALD.calm; } return; }
      if (o.mode === 'stuffed' && o.t <= 0) { o.mode = 'walk'; o.calm = 2; }
      o.s += (o.mode === 'stuffed' ? 16 : 30) * dt; Object.assign(o, loopAt(o)); if (o.mode === 'stuffed' || o.calm > 0 || run.grace > 0 || run.leap || hid(run) || doing(run, 'fade') || dist(o, run) > HERALD.near || !clear(F, o, run)) return;
      o.mode = 'breath'; o.t = HERALD.breath; o.u = 0; ev.push({ type: 'breath', o });
    }
    // The live surprise: a long carpet, rolled up at the end of a corridor. Walk into the roll and it shoots down the corridor with you on it, tipping up whoever is in the way.
    const CARPET = { v: 400, near: 19 }, BAND = 19;
    function carpet(run, S, dt, ev) {
      const F = run.floor, K = CARPET;
      if (S.mode === 'wait') { if (Math.abs(run.y - S.y) < BAND && Math.abs(run.x - S.x) < K.near && run.moving >= 0.3 && Math.cos(run.dir) * S.way > 0.55 && run.stun <= 0 && !run.leap && !run.ride && !run.power) { S.mode = 'go'; S.got = { me: true }; S.tale = true; if (run.hunted) run.stats.dares++; ev.push({ type: 'unroll', x: S.x, y: S.y }); } return; }
      if (S.mode !== 'go') return; S.x += S.way * K.v * dt; const over = (S.end - S.x) * S.way <= 0; if (over) S.x = S.end; if (S.got) held(run, S.x - S.way * 12, S.y);
      for (const g of foes(F)) if (Math.abs(g.y - S.y) < BAND && (g.x - S.x) * S.way > -10 && (S.x + S.way * 16 - g.x) * S.way > 0) flatten(run, g, ev, 2.6, S.way * -60, 'carpet');
      if (over) { S.mode = 'done'; S.got = null; run.stun = 0.1; run.grace = 0.7; run.dir = run.head = S.way > 0 ? 0 : Math.PI; ev.push({ type: 'ta', x: S.x, y: S.y }); }
    }
    // Floors 4 and 8: the Changing of the Guard. Squads of the band march round the hall with a space after each. A man you walk into knocks you aside and something falls out of your bag.
    // In a space you are one of the band: stop and you march along with them, and nobody sees you. Lift the carriage and it goes at double time, and the spaces close a little.
    const PARADE = { x: 62, y: 166, w: 236, h: 228, n: 5, each: 5, step: 23, v: 50, fast: 96, tight: 27, hit: 15, side: 20 };
    function lineAt(P, s) { const L = P.line, len = 2 * (L.w + L.h); s = ((s * P.way) % len + len) % len; let a = 0, p; if (s < L.w) p = { x: L.x + s, y: L.y }; else if ((s -= L.w) < L.h) { p = { x: L.x + L.w, y: L.y + s }; a = 1; } else if ((s -= L.h) < L.w) { p = { x: L.x + L.w - s, y: L.y + L.h }; a = 2; } else { s -= L.w; p = { x: L.x, y: L.y + L.h - s }; a = 3; } return { ...p, dir: (a + (P.way < 0 ? 2 : 0)) * Math.PI / 2 }; }
    function form(F) { const P = F.parade, each = 2 * (P.line.w + P.line.h) / PARADE.n; P.gap = each - (PARADE.each - 1) * P.step; for (let i = 0; i < PARADE.n * PARADE.each; i++) P.men[i] = Object.assign(P.men[i] || { k: i % PARADE.each }, lineAt(P, P.s - Math.floor(i / PARADE.each) * each - (i % PARADE.each) * P.step)); P.gaps = gaps(F); }
    // The middle of each space, and how far from it still counts.
    const gaps = F => { const P = F.parade, each = 2 * (P.line.w + P.line.h) / PARADE.n; return Array.from({ length: PARADE.n }, (_, i) => lineAt(P, P.s - i * each - (PARADE.each - 1) * P.step - P.gap / 2)); };
    function parade(run, dt, ev) {
      const F = run.floor, P = F.parade, was = run.ranks; run.ranks = false; if (!P) return; const k = Math.min(1, dt * 0.8); P.v += ((P.quick ? PARADE.fast : PARADE.v) - P.v) * k; P.step += ((P.quick ? PARADE.tight : PARADE.step) - P.step) * k; P.s += P.v * dt; form(F); if (!F.roll) run.bump -= dt; // on a rough night deck() already counts it down
      const room = Math.max(16, P.gap / 2 - PARADE.hit), slot = P.gaps.slice().sort((a, b) => dist(a, run) - dist(b, run))[0], across = Math.abs(Math.cos(slot.dir)) > 0.5 ? Math.abs(run.y - slot.y) : Math.abs(run.x - slot.x);
      const air = run.leap || doing(run, 'glide'); if (!air && dist(slot, run) < room && across < PARADE.side) {
        run.ranks = true; if (!was) { if (!P.joined) { P.joined = true; run.stats.ranks++; ev.push({ type: 'ranks' }); } for (const g of F.guards) if (g.mode === 'chase' && !g.dog && !g.post) { lost(g); run.stats.fooled++; } }
        if (!run.moving && !(run.stun > 0)) { run.x += Math.cos(slot.dir) * P.v * dt + (slot.x - run.x) * dt * 3; run.y += Math.sin(slot.dir) * P.v * dt + (slot.y - run.y) * dt * 3; run.dir = run.head = slot.dir; } return;
      }
      for (const m of P.men) {
        if (!air && run.bump <= 0 && run.grace <= 0 && !run.power && dist(m, run) < PARADE.hit) { run.bump = 1.4; const c = { x: 180, y: 280 }, a = Math.atan2(m.y - c.y, m.x - c.x), out = dist(run, c) > dist(m, c) ? 1 : -1, to = { x: m.x + Math.cos(a) * 34 * out, y: m.y + Math.sin(a) * 34 * out }; push(F, to, R); knock(run, ev, 'trodden', m, to); }
        for (const g of foes(F)) if (g.mode !== 'patrol' && !g.post && !g.ghost && g.dizzy <= 0 && g.tough <= 0 && dist(m, g) < PARADE.hit) { g.dizzy = 2.4; g.tough = 6; run.stats.swept++; if (g.mode === 'chase') run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, parade: true }); }
      }
    }
    // The top floor: Long Live You. The Crown goes on your head, and everybody who sees it has to bow. But the Queen's seven corgis want it back.
    // One that reaches you snatches it and runs, and then nobody bows. Catch that corgi, or throw something for it to fetch. A catch up here costs one item, never the run.
    const CORGI = { n: 7, v: 104, lag: 0.55, near: 18, slow: 0.8, catch: 25, flop: 2.4, safe: 3.2, play: 3.6, smell: 135, slip: 0.7, off: 165, puff: 3.5, chew: 3 };
    function court(F, prize) {
      F.blocks.push({ x: 150, y: 150, w: 60, h: 44, look: 'throne', high: true }); for (const [x, y] of [[75, 214], [285, 214], [75, 366], [285, 366]]) F.blocks.push({ x: x - 15, y: y - 15, w: 30, h: 30, look: 'pillar' }); F.cut = cuts(F); prize(180, 224);
      F.boss = { id: 'crown', x: 180, y: 224, mode: 'sleep', t: 0, safe: 0, since: 0, on: false }; F.corgis = [[118, 158], [242, 158], [104, 262], [256, 262], [140, 318], [220, 318], [180, 344]].map(([x, y], i) => ({ i, x, y, dir: i % 2 ? Math.PI : 0, mode: 'sleep', path: [], think: 0, moving: 0, t: 0, has: null }));
    }
    const crowned = run => run.load.some(l => l.worn), drop = (F, c) => { F.loot.push({ ...c.has, x: c.x, y: c.y, on: false, cool: 0.2, from: { x: c.x, y: c.y } }); c.has = null; };
    function wear(run, l) { run.load.splice(run.load[0] && run.load[0].kind === 'coins' ? 1 : 0, 0, { ...l, used: true, worn: true }); }
    function reign(run, o, dt, ev) {
      const F = run.floor; if (o.mode === 'wake') { run.grace = Math.max(run.grace, 0.1); if (o.t <= 0) { o.mode = 'fight'; for (const [x, y] of [[22, 130], [338, 130], [22, 430], [338, 430]].filter(([x, y]) => dist(run, { x, y }) > 110).slice(0, 3)) F.guards.push(makeGuard(F.f, corners(0, 3, 1, 4), 0, false, x, y)); } return; }
      o.since += dt; o.safe -= dt; o.on = crowned(run); const gone = doing(run, 'fade'), lying = F.loot.find(l => l.worn), left = lying && (lying.chew = (lying.chew || 0) - dt), who = F.corgis.find(c => c.has);
      for (const c of F.corgis) {
        c.moving = 0; c.t -= dt; c.think -= dt; if (c.mode === 'sleep') { if (o.since > c.i * CORGI.lag) { c.mode = 'chase'; ev.push({ type: 'yap', c }); } continue; }
        if (c.mode === 'sit') { if (c.t <= 0) c.mode = 'chase'; continue; }
        if (c.mode === 'play') { if (c.t <= 0) c.mode = 'chase'; else if (dist(c, c.toy) > 16) { if (!c.path.length) c.path = route(F, c, c.toy); c.moving = 1; go(F, c, 170, dt); } continue; }
        if (c.has) {
          c.legs -= dt; if (c.legs <= 0) { c.mode = 'sit'; c.t = CORGI.chew; c.has.chew = CORGI.chew; drop(F, c); ev.push({ type: 'chew', c }); continue; } // short legs: it lies down for a good chew
          c.slip -= dt; const v = c.slip > 0 ? CORGI.off : Math.max(78, Math.min(150, rate(run, 1) * CORGI.slow)); c.moving = 1; if (c.think <= 0 || !c.path.length) { c.think = 0.7; const n = NODES.filter(n => n.r > 0 && n.r < 5 && dist(n, c) > 40).sort((a, b) => (dist(b, run) - dist(b, c) * 0.45) - (dist(a, run) - dist(a, c) * 0.45))[0]; c.path = route(F, c, n); } go(F, c, v, dt);
          if (c.slip <= 0 && dist(c, run) < CORGI.catch && !gone) { wear(run, c.has); c.has = null; c.mode = 'sit'; c.t = CORGI.flop; o.safe = CORGI.safe; run.stats.recrowned++; ev.push({ type: 'recrown', x: c.x, y: c.y }); } continue;
        }
        const to = o.on ? (gone ? null : run) : who || (left > 0 ? null : lying); if (!to) continue; const far = dist(c, to); if (to === who && far < 34) continue;
        c.moving = 1; if (c.think <= 0) { c.think = 0.2; c.path = route(F, c, to); } go(F, c, (CORGI.v + c.i * 3) * Math.min(1, 0.6 + o.since * 0.05), dt);
        if (to === run && o.safe <= 0 && run.grace <= 0 && !run.leap && !run.power && far < CORGI.near) { const i = run.load.findIndex(l => l.worn); c.has = run.load.splice(i, 1)[0]; c.slip = CORGI.slip; c.legs = CORGI.puff; c.think = 0; c.path = []; o.on = false; run.stats.snatched++; ev.push({ type: 'snatch', c }); break; }
        if (to === lying && far < 15 && !(lying.cool > 0) && F.loot.includes(lying)) { F.loot.splice(F.loot.indexOf(lying), 1); c.has = { ...lying }; c.slip = CORGI.slip; c.legs = CORGI.puff; c.think = 0; c.path = []; ev.push({ type: 'snatch', c, floor: true }); break; }
      }
    }
    // What the guards up there do once the Crown has been lifted: bow to it, or run after whoever has lost it.
    function attend(run, g, dt, ev) {
      const F = run.floor; if (dizzy(g, dt) || sip(F, g, dt)) { g.bow = false; return; } g.think -= dt; g.moving = 0; g.alert = 0; const d = dist(g, run), gone = doing(run, 'fade') || hid(run), on = crowned(run) || F.boss.mode === 'wake', was = g.bow; g.bow = on && !gone && d < 170 && clear(F, g, run);
      if (on) { g.mode = 'patrol'; if (g.bow) { g.dir = Math.atan2(run.y - g.y, run.x - g.x); g.path = []; if (!was) ev.push({ type: 'bow', g }); return; } } else { if (!gone && g.mode !== 'chase') run.stats.chased++; g.mode = gone ? 'look' : 'chase'; }
      if (g.think <= 0 && !gone) { g.think = 0.25; g.path = route(F, g, run); } g.moving = 1; go(F, g, on ? 72 : 112, dt);
      if (!on && !gone && d < R * 2 - 1 && run.grace <= 0) { knock(run, ev, 'cuffed', g); run.grace = Math.max(run.grace, 1.3); }
    }
    // The Queen's slippers slide: a shuffle, then a glide in a straight line past the corner. The Ambassador must bow if you turn to face them. The Taster has to try whatever is lying about.
    function straight(F, o) { // slippers can't take a corner: on past it, until something is in the way
      while (o.path.length > 1 && dist(o, o.path[0]) < 4) o.path.shift(); if (o.path.length < 2) return; const a = Math.atan2(o.path[0].y - o.y, o.path[0].x - o.x), at = k => ({ x: o.x + Math.cos(a) * k, y: o.y + Math.sin(a) * k }); let k = dist(o, o.path[0]);
      for (let p = at(k + 6); k < 150 && p.x > R && p.x < W - R && p.y > R && p.y < H - R && clear(F, p, p, R - 1); p = at(k + 6)) k += 6; o.path = [at(k)];
    }
    function manners(run, o, dt, ev) {
      if (o.mode !== 'chase' || o.pause > 0) return false;
      if (o.scoots) { o.glide = (o.glide ?? 1.4) - dt; if (o.glide <= 0) { o.gliding = !o.gliding; o.glide = o.gliding ? 0.55 : 2.1; if (o.gliding) { ev.push({ type: 'slippers', o }); straight(run.floor, o); } else o.think = 0; } if (o.gliding) { o.think = 1; go(run.floor, o, o.run * 0.75, dt); } }
      if (o.polite && (o.bowed = (o.bowed || 0) - dt) <= 0 && run.moving && dist(o, run) < 125 && Math.abs(angDiff(Math.atan2(o.y - run.y, o.x - run.x), run.dir)) < 0.7) { o.bowed = 4.5; o.pause = 1.3; ev.push({ type: 'protocol', o }); }
      if (o.tastes) { const l = run.floor.loot.find(l => !l.treasure && !l.on && !l.tasted && !(l.cool > 0) && dist(l, o) < 30); if (l) { l.tasted = true; o.pause = 1.5; ev.push({ type: 'taste', o, item: l }); } }
      return false;
    }

    // ---- the journal's pages. Each needs a drawing with the same id (royals.js).
    const journal = ({ near, dog, owner, folk, boss }) => {
      const at = 'palace', sentryBy = (r, F) => F.guards.some(g => g.duty && near(r, g, 110));
      return [
        { id: 'guard-palace', group: 'guards', at, from: 'floor 1 and up', name: 'Footman', line: 'Bows to everyone, just in case.', know: 'Lead one across a red carpet when a guard of honour has had an excuse: whoever is on the carpet gets flattened.', see: (r, F) => r.loc === at && F.guards.some(g => !g.dog && !g.post && !g.type && !g.jewels && near(r, g)) },
        { id: 'sentry', group: 'guards', at, from: 'floor 1 and up', name: 'Guard of honour', line: 'Isn’t allowed to move. Is allowed to hope.', know: 'Walk on the carpet, never run. Stand still on it and you get a salute: for a few seconds nothing you do is an excuse.', see: sentryBy },
        { id: 'dog-palace', group: 'guards', at, from: 'floor 3 and up', name: 'Royal corgi', line: 'Low to the ground. High in the government.', know: 'Its ears are most of the dog. Tiptoe: it hears twice as far as a guard, but it can’t see you at all.', see: (r, F) => dog(at)(r, F) || !!(F.corgis && F.called) },
        { id: 'queen', group: 'owners', at, from: 'floor 1 and up', name: 'The Queen', line: 'One is not amused. One is in slippers.', know: 'Turn a corner when she starts to slide: her slippers only go in a straight line.', see: owner('queen') },
        { id: 'taster', group: 'owners', at, from: 'floor 1 and up', name: 'Royal Taster', line: 'Checks everything for poison. Twice, if it’s cake.', know: 'If you can throw, drop something in the way: the Royal Taster has to stop and try whatever is lying about.', see: owner('taster') },
        { id: 'ambassador', group: 'owners', at, from: 'floor 3 and up', name: 'The Ambassador', line: 'Came for one dinner in 1974.', know: 'Turn round and face them: an ambassador has to bow, and that takes more than a second.', see: owner('ambassador') },
        { id: 'herald', group: 'folk', at, from: 'floor 3 and up', name: 'Herald', line: 'Announces everybody. Has never been asked to.', know: 'Get away while they breathe in. Or, if you can throw something, put it down the trumpet: that’s blocked for sixteen seconds.', see: folk('herald') },
        { id: 'parade', group: 'traps', at, from: 'floors 4 and 8', name: 'Changing of the Guard', line: 'Nobody remembers what they were changed from.', know: 'Step into a space in the band and stop: you march along with them, and nobody sees you.', see: (r, F) => !!F.parade },
        { id: 'crown', group: 'top', at, from: 'floor 10', name: 'The Crown', line: 'One size fits nobody.', know: 'Keep it on your head and every guard has to bow. If a corgi takes it, run the corgi down to get it back.', see: boss('crown', true) },
        { id: 'carpet', group: 'live', at, from: 'floor 2 and up', name: 'Long red carpet', line: 'Rolled out for anyone important. Or anyone.', know: 'Run into the rolled-up end when you’re chased: it carries you down the corridor and tips up everybody on the way.', see: (r, F) => !!F.stunt && F.stunt.id === 'carpet' && Math.abs(r.y - F.stunt.y) < 110 }];
    };
    const hideout = {
      journal, called: 'at the palace', parts: { parade: ['parade'], corgis: ['crown'] },
      how: { vicar: 'Curtsied to a coat stand', luck: 'Bet against a corgi', wellies: 'Asked the way to the pigs', crumpet: 'Fainted near a duchess', tom: 'Fell asleep on the throne' },
      more: { vicar: 'Bless you. I knelt in there, and somebody made me a knight.', luck: 'A palace, darling! I curtsied, and my purse fell out. Then my other purse.', wellies: 'Ta. Nice place, that palace. No idea where they keep the pigs.', crumpet: 'Thank you! A duchess said good evening! I said sorry! Then I said it again!', tom: 'Best chair I ever slept in. Much obliged. Did I leave my slippers?' }
    };
    // ---- what core.js calls
    function floor(F, seed, loot, prize, r) {
      if (F.show !== 'parade') return; // a band marching round and round the golden carriage, with a space between one squad and the next
      F.parade = { line: { x: PARADE.x, y: PARADE.y, w: PARADE.w, h: PARADE.h }, v: PARADE.v, step: PARADE.step, gap: 0, s: r() * 900, way: r() < 0.5 ? 1 : -1, men: [], quick: false }; form(F);
      F.loot.push({ x: 180, y: 280, kind: data.place.prize, w: 7, v: money(base(F.f) * 7.5), prize: true, march: true }); loot({ x: 180, y: 226 }, 5); loot({ x: 180, y: 338 }, 2);
    }
    const late = (F, seed) => { if (!F.show) posts(F, rng(seed * 1409 + F.f * 67), (F.kind === 'dark' ? 1.5 : 1) * data.place.rich); };
    function early(run, input, dt, ev) { if (run.load.length && run.load.at(-1).worn) input.toss = false; parade(run, dt, ev); } // nobody throws a crown
    function after(run, dt, ev) { run.crown = crowned(run); if (run.floor.corgis) for (const c of run.floor.corgis) c.crown = !!c.has; for (const g of run.floor.guards) if (g.post && g.dizzy <= 0 && !g.tea) stand(g); for (const e of ev) if (e.type === 'throw' && !e.cake) landed(run, e, ev); }
    function guard(run, g, dt, ev) { if (g.post) { sentry(run, g, dt, ev); return true; } if (run.floor.corgis && run.floor.called) { attend(run, g, dt, ev); return true; } return false; }
    function stuntAt(F, spots, at, q) {
      const way = q() < 0.5 ? 1 : -1, x = way > 0 ? 30 : W - 30, rows = [1, 2, 3, 4].map(k => YS[k]).filter(y => clear(F, { x: 12, y }, { x: W - 12, y }, 15) && !F.cams.some(c => Math.abs(c.y - y) < 30) && !(F.cart && Math.abs(F.cart.y - y) < 24)); if (!rows.length) return null;
      return { id: 'carpet', y: rows[Math.floor(q() * rows.length)], way, x, from: x, end: W - x, mode: 'wait', got: null, ready: true };
    }
    return { easy: 'p5 p1 p4 p2 p3 p6'.split(' '), ...data, jobs, lines, floor, late, top: court, took: lifting, early, after, guard, owner: manners, hid: run => !!run.ranks, busy: (F, is) => F.guards.some(g => g.post) && is('sentry'), stuntAt, stunts: { carpet }, folks: { herald }, bosses: { crown: reign }, hideout, onRug, gaps, POST, PARADE, CORGI, HERALD, CARPET, barnaby, talk };
  }
  const api = { id: 'palace', join }; if (typeof module !== 'undefined') module.exports = api; (root.Buildings = root.Buildings || []).push(api);
})(globalThis);
