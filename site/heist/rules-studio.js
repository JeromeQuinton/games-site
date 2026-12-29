// The television studio's rules and words. core.js picks this file up through join(): see "The way in" in BUILDINGS.md. No drawing here.
(function (root) {
  const ID = 'studio', KEY = 60000;
  function join({ W, H, R, XS, YS, T, dist, clear, push, route, go, money, base, knock, noise2, hear, foes, loopAt, flatten, upright, tip, rng, angDiff, cuts, doing, value, robbed, corners, place }) {
  const BAND = 19, BELT = 17, got = (r, k) => r.load.some(l => l.kind === k), more = (run, k) => { run.stats[k] = (run.stats[k] || 0) + 1; };
  const jobs = [
    { id: 'tv1', text: 'Get out with 10,000 or more', done: r => value(r.load) >= 10000 }, { id: 'tv2', text: 'Pick two pockets while the guards watch the show', done: r => r.stats.fans >= 2 },
    { id: 'tv3', text: 'Rob four floors without being on television', done: r => robbed(r) >= 4 && !r.stats.lit }, { id: 'tv4', text: 'Get away from the weather presenter with the Golden Sun', done: r => got(r, 'sun') },
    { id: 'tv5', text: 'Steal the golden telly', done: r => got(r, 'telly') }, { id: 'tv6', text: 'Steal the Golden Microphone from the top floor', done: r => got(r, 'mic') }];
  const words = {
    place: {
      name: 'The Television Studio', rule: 'Rob while they’re on air. Just stay off the set.', quiet: 0.85, tiles: 0, spots: 0, rich: 0.72, fewer: 0, from: 5, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.18], ['vault', 0.2], ['dark', 0.2]],
      names: { plain: 'Studio floor', dog: 'Sausage dogs', vault: 'The period drama', dark: 'Technical fault', show: 'Prize Night' }, show: 'prize', prize: 'telly', top: { name: 'The Grand Final', prize: 'mic' }
    },
    key: KEY, ride: 11, folk: 'manager', stunt: 'monster', at: 'TV Studio', jobs, unfit: ['dogs'], stats: { fans: 0, cues: 0 },
    owners: [['quizzer', 'buzzer'], ['soapstar', 'hanky'], ['weatherman', 'sun']],
    named: { buzzer: 'the Golden Buzzer', hanky: 'the Diamond Hankie', sun: 'the Golden Sun', mic: 'the Golden Microphone', quizzer: 'The quiz host', soapstar: 'The soap star', weatherman: 'The weather presenter' },
    ways: { quizzer: { shout: 270, run: 0.92 }, soapstar: { swoons: true, run: 1.16 }, weatherman: { hops: true, run: 0.84 } },
    hideout: typeof module !== 'undefined' ? require('./hideout-studio.js') : undefined, // the browser loads that file itself
    vane: { pay: 2500, asks: [
      { id: 'bossyhorn', name: 'Bossiest Megaphone', at: 3, w: 2, talk: 12, tip: 'It gives advice every twelve seconds', ask: 'A director shouted into this megaphone for thirty years. It hasn’t all come out yet. Expect advice every twelve seconds. Don’t take it.', thanks: 'It says my last letter was flat, and to do it again with feeling. This is the fourth go.' },
      { id: 'clapsign', name: 'Stuck Applause Sign', at: 4, w: 4, glow: 1.6, tip: 'Guards spot you sooner while you carry it', ask: 'It lights up to tell people when to clap. It’s been stuck on since 1974. Guards will see you coming, and may applaud.', thanks: 'I’ve hung it in the dining room. Soup has never gone down so well.' },
      { id: 'getaway', name: 'Worst Getaway on Film', at: 5, w: 6, tip: 'It’s heavy', ask: 'Dot and I were on television once, for nine seconds, running away. They still have the film. I’d like it before they repeat it.', thanks: 'We’ve watched it eleven times. Dot says I ran like somebody carrying a wardrobe. I was.' }] },
    ends: ['Waved at the camera', 'Stood on the wrong mark', 'Pressed the buzzer', 'Hugged the monster', 'Asked for a retake'],
    things: { buzzer: 'Golden Buzzer', hanky: 'Diamond Hankie', sun: 'Golden Sun', telly: 'Golden Telly', mic: 'Golden Microphone' },
    seen: { quizzer: 'Quiz Host', soapstar: 'Soap Star', weatherman: 'Weather Presenter' }, tales: { monster: 'Monster Hugs Burglar on Live Television' },
    talk: [['magpie', 1, r => r.stats.fans, 'They were watching the telly. I was watching their pockets.'], ['nan', 0, r => r.stats.cues, 'You stopped the show, R. I was watching that.']]
  };

  // ---- on air. In the middle of every ordinary floor is a set, and a broadcast that comes round like a clock: off air, stand by, on air. While a show is on, guards stand
  // at marks round the set with their backs to everything else. Whoever is on the set is on television. From floor 3 each show leaves something behind.
  const AIR = { off: 5.5, ready: 1.5, live: 6, box: { x: 108, y: 210, w: 144, h: 140 }, shows: ['cook', 'quiz', 'weather', 'soap'], hush: 0.05, hurry: 95, linger: 1.8, called: 9, slow: 2.2, smoke: 3, weep: 3, tears: 0.45, gust: 130, wobble: 1, wet: 4, r: 27, again: 9, stare: 0.7, fans: 0.2, loot: 2.5, known: 0.5, watch: 5 }, ROUND = AIR.off + AIR.ready + AIR.live;
  // Where the broadcast has got to: the phase, the seconds left in it, and how far through it is from 0 to 1.
  const airAt = (F, t = F.t) => { if (!F.air) return null; const k = ((t + F.air.t0) % ROUND + ROUND) % ROUND + 1e-7, [phase, from, len] = k < AIR.off ? ['off', 0, AIR.off] : k < AIR.off + AIR.ready ? ['ready', AIR.off, AIR.ready] : ['live', AIR.off + AIR.ready, AIR.live], u = Math.min(1, (k - from) / len); return { phase, left: len * (1 - u), u }; };
  const inBox = (s, p) => p.x > s.x && p.x < s.x + s.w && p.y > s.y && p.y < s.y + s.h, onSet = (F, p) => !!F.air && inBox(F.air.set, p), onAir = F => !!F.air && airAt(F).phase === 'live';
  const showOn = (seed, f) => { if (f < 3) return AIR.shows[f - 1] || AIR.shows[0]; const last = showOn(seed, f - 1), l = AIR.shows.filter(s => s !== last); return l[Math.floor(rng(seed * 1747 + f * 59)() * l.length)]; }; // never the same one twice running
  // No furniture in the middle, and an owner who would have slept there moves up a room.
  function space(F) {
    const cell = (row, col) => ({ x: XS[col] + 20, y: YS[row + 1] + 22, w: 66, h: 56, row, col, look: (row * 2 + col) % 6 }), has = (b, c) => b.x < c.x + c.w && b.x + b.w > c.x && b.y < c.y + c.h && b.y + b.h > c.y;
    // Clears one place. If a long piece stood across it, the other half stays as an ordinary piece.
    const gone = (row, col) => { const c = cell(row, col), b = F.blocks.find(b => has(b, c)); if (!b) return false; F.blocks.splice(F.blocks.indexOf(b), 1); if (b.long) F.blocks.push([[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]].map(q => cell(...q)).find(q => has(b, q))); return true; };
    const o = F.owner; gone(2, 1); if (o && inBox(AIR.box, o)) { const y = gone(3, 1) || !gone(1, 1) ? -114 : 108; o.y += y; for (const l of F.loot) if (l.treasure) l.y += y; }
    if (F.cut) F.cut = cuts(F);
  }
  const PROPS = [['painting', 3, 2.6], ['vase', 3, 2.2], ['statue', 6, 5.5]]; // too big to snatch in passing: robbing the set is a decision
  function makeSet(F, seed, rich) {
    const f = F.f, q = rng(seed * 1861 + f * 47), pick = a => a[Math.floor(q() * a.length)], s = { ...AIR.box }, x1 = s.x + s.w, y1 = s.y + s.h, down = Math.PI / 2;
    const A = F.air = { set: s, show: showOn(seed, f), extra: f > 2, t0: AIR.off - (f === 1 ? 2.5 : 1.5 + q() * 2.5), phase: 'off', marks: [], smoke: 0, weep: 0, gunge: null, gust: null, cue: null, mine: [], shown: [] };
    for (const x of [128, 232]) A.marks.push({ x, y: s.y - 9, dir: down }, { x, y: y1 + 9, dir: -down }); for (const y of [230, 330]) A.marks.push({ x: s.x - 9, y, dir: 0 }, { x: x1 + 9, y, dir: Math.PI }); A.marks = A.marks.filter(p => clear(F, p, p, R));
    if (A.extra && A.show === 'quiz') { const l = [[66, 230], [294, 230], [66, 330], [294, 330], [128, 176], [232, 176], [128, 384], [232, 384]].map(([x, y]) => ({ x, y })).filter(p => clear(F, p, p, 15)); if (l.length) A.gunge = { ...pick(l), r: AIR.r, u: 0, t: 0, mode: 'wait' }; }
    if (A.extra && A.show === 'weather') { const l = [1, 4, 2, 3].map(k => YS[k]).filter(y => clear(F, { x: 12, y }, { x: W - 12, y }, R)); if (l.length) A.gust = { y: l[Math.floor(q() * Math.min(2, l.length))], way: q() < 0.5 ? 1 : -1 }; }
    const l = PROPS.slice(); for (const [x, y] of [[156, 256], [206, 304]]) { const [kind, w, v] = l.splice(Math.floor(q() * l.length), 1)[0]; F.loot.push({ x: x + (q() - 0.5) * 16, y: y + (q() - 0.5) * 16, kind, w, v: money(base(f) * v * AIR.loot * rich * (0.9 + q() * 0.2)), set: true }); }
  }
  // Nothing else belongs on the set. In the Grand Final the guards' round stays clear of the host and the wheel.
  function sweep(F) { if (F.kind === 'top') for (const g of F.guards) { g.route = corners(0, 3, 1, 3); Object.assign(g, g.route[2], { leg: 3 }); place(g); } if (!F.air) return; for (const g of F.guards) if (g.mode === 'sleep' && onSet(F, g)) { const m = [...F.air.marks].sort((a, b) => dist(a, g) - dist(b, g)).sort((a, b) => (dist(a, F.start) < 200) - (dist(b, F.start) < 200))[0]; g.x = m.x; g.y = m.y; } /* nobody dozes on the set */ F.plinths = F.plinths.filter(p => !onSet(F, p)); if (F.cart && onSet(F, F.cart)) F.cart = null; if (F.vents.some(p => onSet(F, p))) F.vents = []; if (F.safe && onSet(F, F.safe)) { F.safe = null; F.blocks = F.blocks.filter(b => b.look !== 'safe'); } }
  const cue = (F, to) => { F.air.t0 = (to === 'ready' ? AIR.off : 0) - F.t; F.air.cue = { to, t: F.t }; };
  // Gunge, a pie or a foam boulder in the face: staff sit down for a moment.
  const drench = (run, g, ev, secs, why) => { if (g.ghost || g.dizzy > 0 || g.tough > 0) return; if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = secs; g.tough = secs + 2.5; run.stats.swept++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, telly: why }); };
  // Once a step, before anything moves.
  function step(run, dt, ev) { if (run.floor.air) broadcast(run, dt, ev); if (run.floor.crane) crane(run, dt, ev); }
  function broadcast(run, dt, ev) {
    const F = run.floor, A = F.air, was = A.phase, now = airAt(F), G = A.gunge; A.smoke = Math.max(0, A.smoke - dt); A.weep = Math.max(0, A.weep - dt); A.phase = now.phase;
    if ((now.phase !== 'off' || (A.aired && AIR.off - now.left < AIR.linger)) && !run.ride) run.ring = Math.min(run.ring, 12); /* nobody hears a step from STAND BY until just after the show */ if (now.phase === 'ready') { const n = Math.ceil(now.left * 2); if (was !== 'ready') ev.push({ type: 'standby', show: A.show }); if (n !== A.n) { A.n = n; ev.push({ type: 'count', n }); } } else A.n = 0;
    if (now.phase === 'live' && was !== 'live') ev.push({ type: 'onair', show: A.show });
    if (now.phase !== 'live' && was === 'live') {
      A.aired = true; ev.push({ type: 'offair', show: A.show }); if (A.extra && A.show === 'cook') { A.smoke = AIR.smoke; ev.push({ type: 'burnt' }); } if (A.extra && A.show === 'soap') { A.weep = AIR.weep; ev.push({ type: 'weepie' }); }
      if (G) { G.mode = 'warn'; G.t = AIR.wobble; ev.push({ type: 'wobbly', x: G.x, y: G.y }); }
    }
    if (!G || G.mode === 'wait') return; G.t -= dt; const len = { warn: AIR.wobble, fall: 0.3, wet: AIR.wet }[G.mode]; G.u = Math.max(0, Math.min(1, 1 - G.t / len)); if (G.t > 0) return;
    if (G.mode === 'warn') { G.mode = 'fall'; G.t = 0.3; G.u = 0; ev.push({ type: 'gunge', x: G.x, y: G.y }); for (const g of foes(F)) if (dist(g, G) < G.r + 4) drench(run, g, ev, 2.6, 'gunge'); if (dist(run, G) < G.r && upright(run)) { run.stun = 0.5; run.grace = Math.max(run.grace, 0.7); ev.push({ type: 'gunged', x: run.x, y: run.y }); } }
    else if (G.mode === 'fall') { G.mode = 'wet'; G.t = AIR.wet; G.u = 0; } else { G.mode = 'wait'; G.u = 0; }
  }
  // The wind machine carries you along its corridor without a sound, and slows you the other way.
  const windy = (F, p) => !!F.air && !!F.air.gust && onAir(F) && Math.abs(p.y - F.air.gust.y) < BELT, blow = (run, dt) => { const F = run.floor, o = F.boss; run.blown = windy(F, run) || !!o && o.mode === 'do' && o.act === 'wind'; if (windy(F, run)) run.x += F.air.gust.way * AIR.gust * dt; }; // blown: nobody holds a picture up in this
  // STAND BY sends every guard on patrol hurrying to a mark round the set, torch off, and there they stay until the show is over. All that time they've no eyes for you: bump into one and you get a “Shh!”.
  // A guard who is already after you, or who hears you, is another matter. core.js does the walking and looking as always: only the round is swapped.
  function guard(run, g, dt, ev) {
    const F = run.floor, A = F.air; if (!A) return false; const p = airAt(F).phase, calm = g.mode === 'patrol' && !g.tea; if (g.mark && g.route !== g.stance) Object.assign(g.was, { route: g.route, leg: g.leg }); /* a new round given out during the show is kept for afterwards */ g.eye = g.eye ?? g.see; g.rub = Math.max(0, (g.rub || 0) - dt);
    if (p === 'off') { if (g.mark) { Object.assign(g, g.was, { mark: null, tv: false }); if (calm) { g.path = route(F, g, g.route[g.leg]); g.wait = g.rub = AIR.linger; } } }
    else if (calm || g.mark) {
      if (!g.mark) { const free = A.marks.filter(m => !F.guards.some(o => o !== g && o.mark === m)).sort((a, b) => dist(a, g) - dist(b, g)); g.was = { route: g.route, leg: g.leg, walk: g.walk }; g.stance = g.route; g.mark = free[0] || { x: g.x, y: g.y, dir: Math.atan2(280 - g.y, 180 - g.x) }; g.path = []; }
      const m = g.mark, there = dist(g, m) < 2; g.leg = 0; g.tv = there && calm; g.walk = there || !calm ? g.was.walk : Math.max(AIR.hurry, g.was.walk * 1.25); g.route = g.stance = [there ? { x: m.x + Math.cos(m.dir) * 30, y: m.y + Math.sin(m.dir) * 30 } : m];
      if (calm && there) { g.wait = 1; g.path = []; } else if (calm) { const end = g.path.at(-1); g.wait = 0; if (!end || dist(end, m) > 1) g.path = route(F, g, m); }
    }
    const busy = calm && (g.mark || g.rub > 0); g.see = busy ? 0 : g.eye * (A.weep > 0 ? AIR.tears : 1); // nobody sees well through tears
    if (!busy || g.dizzy > 0 || run.grace > 0 || dist(g, run) >= R * 2) return false;
    if (!g.dog && !g.picked) { g.picked = true; run.stats.pockets++; tip(run, 0.8, 'wallet', ev); } else if (!g.shh) ev.push({ type: 'shh', g }); g.shh = true; g.moving = 0; return true;
  }
  const loud = run => run.floor.air && (airAt(run.floor).phase !== 'off' || (run.floor.air.aired && AIR.off - airAt(run.floor).left < AIR.linger)) ? AIR.hush : 1, hid = run => !!run.floor.air && run.floor.air.smoke > 0 && onSet(run.floor, run); // the show covers your steps, and the burnt cake covers you
  // The floor manager walks a round with a clipboard. Touch them and they snap the clapperboard: the show starts early, or stops at once.
  function manager(run, o, dt, ev) {
    const F = run.floor; o.s += 28 * dt; Object.assign(o, loopAt(o)); o.ready = Math.max(0, (o.ready || 0) - dt); o.snap = Math.max(0, (o.snap || 0) - dt * 1.6);
    if (!F.air || o.ready > 0 || run.grace > 0 || run.leap || run.ride || dist(o, run) >= 23) return; const p = airAt(F).phase; if (p === 'ready') return;
    const to = p === 'off' ? 'ready' : 'off'; cue(F, to); o.ready = AIR.again; o.snap = 1; more(run, 'cues'); ev.push({ type: 'cue', to, o });
  }
  // On television: where that is, and what comes of it. Once a floor it brings fan mail.
  const shot = (F, p) => F.air ? onAir(F) && onSet(F, p) : inShot(F, p);
  const FAME = { how: 'Caught live on television', say: 'You were on television, and every guard was watching.', tip: 'Stay off the set while the sign is red. Rob the shelves behind the guards instead.' }; // for whoever comes because of it, until they give up
  function after(run, dt, ev) {
    const F = run.floor; if (!F.air && !F.crane) return; if (F.caught && (F.caught.left -= dt) <= 0) { const p = F.caught; F.caught = null; F.guards.filter(g => g.dizzy <= 0 && g.mode !== 'sleep').sort((a, b) => dist(a, p) - dist(b, p)).slice(0, AIR.called).forEach(g => { hear(F, g, p, ev, 'light'); if (g.mode !== 'patrol') Object.assign(g, FAME); }); } for (const g of F.guards) if (g.how && g.mode === 'patrol') for (const k in FAME) delete g[k]; for (const g of F.guards) if (g.picked && !g.fan) { g.fan = true; if (g.tv) { more(run, 'fans'); if (AIR.watch) F.loot.push({ x: run.x, y: run.y, kind: 'watch', w: 1, v: money(base(F.f) * AIR.watch) }); } }
    if (!shot(F, run) || run.power || run.framed || run.posed || run.wrapped > 0 || hid(run) || run.grace > 0 || run.calm > 0) return; if ((run.lit += dt * (1 / (T.lit * AIR.slow) + 1.5)) < 1) return;
    run.lit = 0; run.calm = 2; run.stats.lit++; const seen = { type: 'televised' }; ev.push(seen); if (!F.famed) { F.famed = true; tip(run, AIR.fans, 'fans', ev); }
    if (F.air) for (const l of [...F.loot.filter(l => l.set), ...F.air.mine.filter(l => run.load.includes(l))]) if (!F.air.shown.includes(l)) { F.air.shown.push(l); l.v = money(l.v * AIR.known); seen.half = AIR.known < 1; } // everyone has now seen it on the telly, so nobody pays full price for it
    F.caught = { x: run.x, y: run.y, left: AIR.stare }; // they gape for a moment, then all come to where you were
  }
  // The soap star runs fast, but every three seconds it is all too much.
  const owner = (run, o, dt, ev) => { if (!o.swoons || o.mode !== 'chase') { o.swoon = false; return false; } if ((o.trick = (o.trick ?? 3) - dt) <= 0) { o.trick = 4; o.pause = 1; ev.push({ type: 'swoon', o }); } o.swoon = o.pause > 0; return false; };

  // ---- a door wobbles, something behind it roars, and the monster from the late film blunders along the corridor. Guards faint. You only get a hug, but everyone hears it.
  const HUG = { warn: 1.2, v: 165, hug: 0.5 };
  function stuntAt(F, spots, at, q) {
    const rows = [1, 2, 3, 4].map(k => YS[k]).filter(y => clear(F, { x: 12, y }, { x: W - 12, y }, 15) && !F.cams.some(c => Math.abs(c.y - y) < 30) && !(F.cart && Math.abs(F.cart.y - y) < 24)), way = q() < 0.5 ? 1 : -1;
    return rows.length ? { id: 'monster', y: rows[Math.floor(q() * rows.length)], way, at: 2.5 + at * 4, mode: 'wait', t: 0, x: way > 0 ? -30 : W + 30, hug: 0 } : null;
  }
  function monster(run, S, dt, ev) {
    const F = run.floor, M = HUG, edge = S.way > 0 ? 0 : W; if (S.mode === 'gone') return;
    if (S.mode === 'wait') { if (F.t > S.at && (Math.abs(run.y - S.y) < 125 || F.t > S.at + 5)) { S.mode = 'warn'; S.t = M.warn; ev.push({ type: 'roar', x: edge, y: S.y }); } return; }
    S.t -= dt; if (S.mode === 'warn') { if (S.t <= 0) { S.mode = 'go'; S.x = edge - S.way * 22; ev.push({ type: 'stomp', x: edge, y: S.y }); } return; }
    if (S.hug > 0) { S.hug -= dt; return; } S.x += S.way * M.v * dt; const by = p => Math.abs(p.y - S.y) < BAND && Math.abs(p.x - S.x) < 23;
    for (const g of foes(F)) if (by(g)) flatten(run, g, ev, 2.6, 0, 'monster');
    if (!S.met && by(run) && upright(run)) { S.met = S.tale = true; S.hug = M.hug; run.stun = M.hug; run.grace = Math.max(run.grace, M.hug); run.stride = 0; if (run.hunted) run.stats.dares++; ev.push({ type: 'hugged', x: run.x, y: run.y }); noise2(run, run, 190, ev, 'roar'); }
    if (S.way > 0 ? S.x > W + 34 : S.x < -34) S.mode = 'gone';
  }

  // ---- Prize Night. One big camera sweeps the hall from the top, and three painted flats slide about on tracks. Stay behind one and you're not in the picture.
  const CRANE = { half: 0.2, far: 330, wide: 0.85, pace: 0.62, chase: 0.5 }, SLIDE = { every: 5, take: 1.5, warn: 1 };
  function prize(F, loot) {
    F.walls = [['jungle', 196, [110, 180, 250, 180]], ['moon', 312, [250, 180, 110, 180]], ['castle', 392, [180, 110, 180, 250]]].map(([flat, y, stops]) => ({ flat, stack: true, x: stops[0], y, len: 84, th: 14, ang: 0, stops, way: 0, to: stops[0] }));
    F.crane = { x: 180, y: 118, dir: Math.PI / 2, half: CRANE.half, far: CRANE.far, mode: 'sweep' }; F.slide = { ...SLIDE, on: false, soon: false }; slide(F);
    F.loot.push({ x: 180, y: 262, kind: 'telly', w: 7, v: money(base(F.f) * 7.5), prize: true, live: true }); loot({ x: 60, y: 250 }, 5); loot({ x: 300, y: 352 }, 2);
  }
  function slide(F) {
    const S = F.slide, k = Math.floor(F.t / S.every), into = F.t - k * S.every, u = Math.min(1, into / S.take), e = u * u * (3 - 2 * u); S.on = k > 0 && u < 1; S.soon = into > S.every - S.warn;
    for (const w of F.walls) { const n = w.stops.length, a = w.stops[(k + n - 1) % n], b = w.stops[k % n], c = w.stops[(k + 1) % n]; w.x = k ? a + (b - a) * e : b; w.to = S.on ? b : c; w.way = Math.sign(S.on ? b - a : c - b); }
  }
  const inShot = (F, p) => { const c = F.crane; return !!c && dist(c, p) < c.far && Math.abs(angDiff(Math.atan2(p.y - c.y, p.x - c.x), c.dir)) < c.half && clear(F, c, p); };
  function crane(run, dt, ev) {
    const F = run.floor, c = F.crane, was = F.slide.on, soon = F.slide.soon; slide(F); if (F.slide.on && !was) ev.push({ type: 'flats' }); if (F.slide.soon && !soon) ev.push({ type: 'flatsoon' });
    if (c.mode === 'sweep') { c.dir = Math.PI / 2 + Math.sin(F.t * CRANE.pace) * CRANE.wide; return; }
    const to = Math.max(0.25, Math.min(Math.PI - 0.25, run.y < c.y ? Math.PI / 2 : Math.atan2(run.y - c.y, run.x - c.x))); c.dir += Math.max(-CRANE.chase * dt, Math.min(CRANE.chase * dt, to - c.dir));
  }
  // Lifting the golden telly: from now on the camera follows you.
  function took(run, l, ev) { if (l.set && run.floor.air) run.floor.air.mine.push(l); delete l.set; if (!l.live) return; l.live = false; const F = run.floor; F.alarm = true; F.crane.mode = 'follow'; ev.push({ type: 'applause' }); noise2(run, run, 600, ev, 'crash'); }

  // ---- the Grand Final. The host spins the wheel, the wheel picks what happens, and it happens to everybody. Nothing here can end the run.
  const WHEEL = { spin: 1, tell: 1.2, go: 2.6, acts: ['gunge', 'wind', 'pies', 'cash'], r: 30, wind: 92, ball: 200, pie: 225, notes: 7, note: 0.12, most: 2 };
  const top = (F, prize, loot, r) => { prize(180, 280); F.boss = { id: 'wheel', x: 180, y: 124, mode: 'sleep', t: 0, len: 1, u: 0, act: null, rich: 0, way: 1, q: rng(F.f * 97 + Math.floor(r() * 1e6)), drops: [], pies: [], balls: [], notes: [] }; };
  function wheel(run, o, dt, ev) {
    const F = run.floor, K = WHEEL, set = (mode, t) => { o.mode = mode; o.t = o.len = t; }, any = (a, b) => a + o.q() * (b - a), lane = y => Math.max(140, Math.min(432, y));
    if (o.t <= 0) {
      if (o.mode === 'wake' || o.mode === 'do') { const l = K.acts.filter(a => a !== o.act && !(a === 'cash' && (o.rich >= K.most || !o.act))); o.act = l[Math.floor(o.q() * l.length)]; if (o.act === 'cash') o.rich++; o.drops = []; o.pies = []; o.balls = []; o.notes = []; set('spin', K.spin); ev.push({ type: 'spin', act: o.act }); }
      else if (o.mode === 'spin') {
        set('tell', K.tell); o.way = o.q() < 0.5 ? 1 : -1; const edge = o.way > 0 ? 0 : W; ev.push({ type: 'act', act: o.act, way: o.way });
        if (o.act === 'gunge') { const spots = [{ x: Math.max(34, Math.min(W - 34, run.x)), y: lane(run.y) }]; for (let i = 0; i < 60 && spots.length < 5; i++) { const p = { x: any(36, W - 36), y: any(150, 430) }; if (spots.every(s => dist(s, p) > 74)) spots.push(p); } o.drops = spots.map((p, i) => ({ ...p, r: K.r, u: 0, t: K.tell + i * 0.38, len: K.tell + i * 0.38 })); }
        if (o.act === 'wind') { const y = lane(run.y), other = y > 285 ? any(150, y - 100) : any(y + 100, 430); o.balls = [y, other].map((y, i) => ({ x: edge - o.way * (24 + i * 90), y, r: 17, turn: 0 })); }
        if (o.act === 'pies') { const l = [150, 206, 262, 318, 374, 430], mine = l.reduce((a, b) => Math.abs(b - run.y) < Math.abs(a - run.y) ? b : a), rows = [mine]; while (rows.length < 3) { const y = l[Math.floor(o.q() * 6)]; if (!rows.includes(y)) rows.push(y); } o.rows = rows; o.pies = rows.flatMap((y, i) => [0, 1].map(k => ({ x: edge - o.way * (20 + i * 34 + k * 170), y, vx: o.way * K.pie, r: 11 }))); }
        if (o.act === 'cash') o.notes = Array.from({ length: K.notes }, (_, i) => ({ x: any(40, W - 40), y: any(150, 430), u: 0, t: K.tell + i * 0.2, len: 0.9 }));
      } else if (o.mode === 'tell') { set('do', K.go); ev.push({ type: 'action', act: o.act, way: o.way }); }
    }
    o.u = 1 - Math.max(0, o.t) / o.len; const ouch = (type, at) => { if (!upright(run)) return false; knock(run, ev, type, at); run.grace = Math.max(run.grace, 1.2); return true; };
    for (const d of o.drops) if (!d.down) { d.t -= dt; d.u = Math.max(0, Math.min(1, 1 - d.t / d.len)); if (d.t <= 0) { d.down = true; ev.push({ type: 'gunge', x: d.x, y: d.y }); for (const g of foes(F)) if (dist(g, d) < d.r + 4) drench(run, g, ev, 2.2, 'gunge'); if (dist(run, d) < d.r) ouch('gunged', d); } }
    for (const m of o.notes) { m.t -= dt; m.u = Math.max(0, Math.min(1, 1 - m.t / m.len)); if (m.t <= 0 && !m.got && dist(run, m) < 24) { m.got = true; tip(run, K.note, 'cash', ev); } }
    if (o.mode !== 'do') return;
    if (o.act === 'wind' && !run.leap && !run.ride && !doing(run, 'glide')) { run.x += o.way * K.wind * dt; push(F, run, R); }
    for (const b of o.balls) { b.x += o.way * K.ball * dt; b.turn += o.way * dt * 9; for (const g of foes(F)) if (dist(g, b) < b.r + 10) drench(run, g, ev, 2.2, 'ball'); if (dist(run, b) < b.r + 7) ouch('bowled', b); }
    for (const p of o.pies) if (!p.hit) { p.x += p.vx * dt; const g = foes(F).find(g => g.dizzy <= 0 && g.tough <= 0 && dist(g, p) < 19); if (g) { p.hit = true; drench(run, g, ev, 2.2, 'pie'); } else if (dist(run, p) < 17 && ouch('pied', p)) p.hit = true; }
  }

  return {
    ...words, airAt, onAir, onSet, showOn, inShot, AIR, SLIDE, WHEEL,
    floor(F, seed, loot) { if (F.show === 'prize') prize(F, loot); else if (!F.show) { space(F); makeSet(F, seed, words.place.rich * (F.kind === 'dark' ? 1.5 : 1)); } }, late: sweep, top,
    early(run, input, dt, ev) { step(run, dt, ev); if (!run.leap && !run.ride) blow(run, dt); }, took, after, guard, owner, loud, hid, stuntAt, stunts: { monster }, folks: { manager }, bosses: { wheel }, busy: (F, is) => !!F.air && is('air')
  };
  }
  const B = { id: ID, join }; if (typeof module !== 'undefined') module.exports = B; (root.Buildings = root.Buildings || []).push(B);
})(globalThis);
