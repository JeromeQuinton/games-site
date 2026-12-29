// The Grand Wedding: rules only, no drawing. Loaded before core.js, which calls join once with its own tables and tools, and gets back the building's rules.
// You arrive as a guest. Nobody minds you until somebody sees you take something. Then it is an ordinary chase, until you have lost them for a while.
(function (root) {
  const A = { far: 50, back: 3, shriek: 250, see: 128, turn: 1.05, from: [2, 3, 4, 7] }, // great-aunts, and how long you keep your head down before you pass as a guest again
    WALTZ = { x: 180, y: 280, held: 0.7, far: 122, secs: 0.42, high: 46, touch: 21, keep: 0.4, melt: 0.02, fast: 1.45, rings: [[54, 1.3], [108, -0.82]] },
    BOUQUET = { warn: 1.8, rush: 2.3, reach: 38, most: 2, rest: 8 }, SMILE = { near: 24, r: 175, secs: 3, wind: 8 },
    MUM = { aim: 0.85, lock: 0.3, v: 305, most: 1.5, daze: 1.3, argue: 4, near: 32, hit: 26 };
  const data = {
    place: { name: 'The Grand Wedding', rule: 'You look like a guest. Don’t be seen stealing.', quiet: 1, tiles: 0, spots: 0, guest: true, rich: 1.4, fewer: -1, from: 4, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.16], ['vault', 0.22], ['dark', 0.2]],
      names: { plain: 'Wedding guests', dog: 'Pugs in bow ties', vault: 'The gift room', dark: 'Candles only', show: 'The First Dance' }, show: 'waltz', prize: 'swan', top: { name: 'Speak Now', prize: 'ring' } },
    key: 24000, ride: 10, folk: 'photographer', stunt: 'bouquet', at: 'Wedding',
    owners: [['bestman', 'speech'], ['grandpa', 'teeth'], ['bride', 'locket']],
    named: { swan: 'the ice swan', ring: 'the Ring', speech: 'the best man’s speech', teeth: 'the golden teeth', locket: 'the silver locket', bestman: 'The best man', grandpa: 'Grandpa', bride: 'The bride' },
    ways: { bestman: { run: 0.92 }, grandpa: { gallop: true, shout: 220 }, bride: { shout: 0, run: 1.05 } },
    ends: ['Caught the bouquet', 'Cried at the speeches', 'Asked for more cake', 'Danced with an aunt', 'Signed the guest book'],
    things: { swan: 'Ice Swan', ring: 'Enormous Wedding Ring', speech: 'Best Man’s Speech', teeth: 'Grandpa’s Gold Teeth', locket: 'Bride’s Locket' }, seen: { bestman: 'Best Man', grandpa: 'Grandpa on Scooter', bride: 'Bride' },
    // Three things Lord Vane wants from here, one after another. The pictures are in wedding-vane.js.
    vane: { pay: 2000, asks: [
      { id: 'onefetti', name: 'Last Piece of Confetti', at: 3, w: 1, ask: 'There were a million pieces. The vicar has swept up all but one. It is pink, it is very small, and I want it.', thanks: 'I threw it over myself in the hall. It took a second. I may do it again on Sunday.' },
      { id: 'plusone', name: 'Cardboard Plus One', at: 4, w: 4, ask: 'My invitation says “plus one”. Table nine has a cardboard guest nobody has noticed. We’d get on. Do carry them gently.', thanks: 'A wonderful evening. They laughed at nothing, but they stayed until the end.' },
      { id: 'toaster', name: 'Fourteenth Toaster', at: 5, w: 8, tip: 'It’s very heavy', ask: 'The happy couple have been given fourteen toasters. Nobody has ever given me one. They won’t miss the last one. It takes four slices!', thanks: 'Four slices, all at once. I have had to ring round the neighbours for marmalade.' }] },
    tales: { bouquet: 'Nine Injured in Rush for Bouquet' }, unfit: ['dogs'], bare: ['pew', 'altar'], stats: { blown: 0, smiled: 0, heaped: 0, danced: 0 }
  };
  // ---- what the paper, the inspector and the gang say afterwards, and the thief's journal
  const words = {
    news: r => { const k = r.stats; return [k.danced > 1 && 'Burglar Best Dancer at Wedding, Say Guests', k.smiled > 2 && 'Wedding Album Shows Burglar in Every Photo', k.heaped > 2 && 'Ushers Fight over Bouquet, Lose Burglar', k.blown && 'Uninvited Guest Leaves with the Presents'].filter(Boolean); },
    barnaby: [
      [r => r.stats.blown, 'Inspector Barnaby has read the guest list twice. He’s on it. The thief isn’t.'],
      [r => r.stats.danced, '‘The suspect waltzes beautifully,’ says Inspector Barnaby, who was not asked.'],
      [r => r.stats.smiled, 'Inspector Barnaby has forty photographs of the thief. The thief looks lovely in all of them.'],
      [r => r.stats.heaped > 1, 'Inspector Barnaby caught the bouquet. He would like it known that this means nothing.'],
      [(r, h) => h !== 'caught' && r.load.some(i => i.kind === 'swan'), 'Inspector Barnaby has a puddle in custody and is asking it questions.'],
      [(r, h) => h !== 'caught' && r.load.some(i => i.kind === 'ring'), '‘Speak now,’ said Inspector Barnaby. Nobody did.'],
      [(r, h) => h !== 'caught' && r.load.some(i => i.kind === 'teeth'), 'Inspector Barnaby took a statement from Grandpa. He couldn’t make out a word.']
    ],
    talk: [
      ['any', 1, r => r.stats.blown, 'Everyone was so friendly until I picked something up.'],
      ['nan', 0, r => r.stats.blown, 'You took it in front of an aunt or an usher, didn’t you, R? Manners.'],
      ['dapper', 1, r => r.stats.danced, 'I danced. I was magnificent. I also had a candlestick up my sleeve.'],
      ['nan', 0, r => r.stats.danced, 'I hear you were waltzing, R. Did you lead?'],
      ['pocket', 1, r => r.stats.danced, 'They picked me up and spun me. I’d like to go again.'],
      ['any', 1, r => r.stats.smiled, 'I’m going to be in somebody’s wedding album for ever.'],
      ['velvet', 0, r => r.stats.smiled, 'You had your photograph taken, R. On a job.'],
      ['any', 0, r => r.stats.heaped > 1, 'I saw the pile, R. All that for some flowers.'],
      ['any', 1, (r, h) => h !== 'caught' && r.load.some(i => i.kind === 'swan' && (i.ice ?? 1) <= 0.5), 'It was a swan when I left. Then it was more of a duck.'],
      ['any', 1, (r, h) => h !== 'caught' && r.load.some(i => i.kind === 'swan' && (i.ice ?? 1) > 0.5), 'Quick, put the swan in the freezer. No, move the peas.'],
      ['any', 1, (r, h) => h !== 'caught' && r.load.some(i => i.kind === 'teeth'), 'Yes, they’re Grandpa’s. No, I haven’t tried them.'],
      ['any', 0, (r, h) => h !== 'caught' && r.load.some(i => i.kind === 'ring'), 'It’s a lovely ring, R. This is all very sudden.']
    ],
    hideout: { called: 'at the wedding', parts: { guest: ['guest'], aunts: ['aunt'], waltz: ['waltz'] },
      how: { vicar: 'Read out the wrong names', luck: 'Threw rice. Hit an usher', wellies: 'Put muddy boots on a pew', crumpet: 'Cried on the wedding cake', tom: 'Slept through the vows' },
      journal: ({ guard, dog, owner, folk, boss, stunt, near, level }) => [
        { id: 'guard-wedding', group: 'guards', at: 'wedding', from: 'floor 1 and up', name: 'Wedding usher', line: 'Bride’s side or groom’s side? Whose side are YOU on?', know: 'Walk straight through the torches: only taking something in front of an usher gives you away.', see: guard('wedding'), was: ['@wedding'] },
        { id: 'dog-wedding', group: 'guards', at: 'wedding', from: 'floor 3 and up', name: 'Pug in a bow tie', line: 'Ring bearer. Ate the ring once. They got it back.', know: 'Take small steps: it knows you weren’t invited, and hears twice as well as an usher.', see: dog('wedding') },
        { id: 'bestman', group: 'owners', at: 'wedding', from: 'floor 1 and up', name: 'Best man', line: 'Has one job. Has lost it under a sofa.', know: 'Just keep running: he’s been at the punch, and he’s a little slower than most.', see: owner('bestman'), was: ['$speech'] },
        { id: 'grandpa', group: 'owners', at: 'wedding', from: 'floor 1 and up', name: 'Grandpa', line: 'Took the speed limiter off himself. Keeps it as a souvenir.', know: 'Keep turning corners: the scooter gets faster and faster in a straight line, but it’s dreadful on bends.', see: owner('grandpa'), was: ['$teeth'] },
        { id: 'bride', group: 'owners', at: 'wedding', from: 'floor 3 and up', name: 'Bride', line: 'Has her running shoes on. Planned for every eventuality.', know: 'Plan the way out before you lift the locket: she never shouts, and she’s a little faster than most.', see: owner('bride'), was: ['$locket', '#w4'] },
        { id: 'aunt', group: 'folk', at: 'wedding', from: 'floor 2 and up', name: 'Great-aunt', line: 'Hasn’t seen you since you were this high. Or ever.', know: 'Watch which way she’s facing: she looks slowly from side to side. If she sees you steal, she shrieks for the ushers.', see: (r, F) => !!F.aunts && F.aunts.some(a => near(r, a)), was: ['aunt'] },
        { id: 'photographer', group: 'folk', at: 'wedding', from: 'floor 3 and up', name: 'Photographer', line: 'One more. Just one more. And one with the burglar.', know: 'Bump into them when you’re chased: everybody nearby has to stop and smile for three seconds. Pugs don’t pose.', see: folk('photographer'), was: ['photographer'] },
        { id: 'guest', group: 'handy', at: 'wedding', from: 'floor 1 and up', name: 'Being a guest', line: 'Nobody knows everybody at a wedding.', know: 'Look for the open eye over your head before you take anything. If they do see, lose them for three seconds.', see: (r, F) => !!F.guest && F.guest.on, was: ['guest'] },
        { id: 'waltz', group: 'handy', at: 'wedding', from: 'floors 4 and 8', name: 'First dance', line: 'Nobody leads. Everybody goes round anyway.', know: 'Touch a couple when you’re chased: they whirl you out of reach, then fling you the way you’re pushing.', see: (r, F) => !!F.waltz && level(r, F.waltz.y, 170), was: ['waltz', '$swan', '#w5'] },
        { id: 'mothers', group: 'top', at: 'wedding', from: 'floor 10', name: 'Two mothers', line: 'Agree about nothing, except you.', know: 'Stand between them, then step aside: they charge in straight lines, and if they meet they argue for four seconds.', see: (r, F) => !!F.boss && F.boss.id === 'mothers' && F.boss.two.some(m => near(r, m)), was: ['topWedding', '$ring', '#w6'] },
        { id: 'bouquet', group: 'live', at: 'wedding', from: 'floor 2 and up', name: 'Flying bouquet', line: 'Nobody remembers who threw it. Everybody remembers the elbows.', know: 'Take something while they all run for it: great-aunts and any ushers nearby only have eyes for the flowers.', see: stunt('bouquet', (r, S) => S.mode !== 'wait' && S.mode !== 'gone' && near(r, S)) }
      ]
    }
  };
  function join(K) {
    const { W, H, R, YS, XS, T, dist, clear, push, route, go, sees, money, base, knock, noise2, hear, foes, loopAt, flatten, upright, tip, rng, hits, angDiff, lost } = K;
    const has = (r, k) => r.load.some(i => i.kind === k), flat = (run, g, ev, secs) => { if (g.ghost || g.dizzy > 0 || g.tough > 0) return false; if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = secs; g.tough = secs + 2.5; g.clap = false; if (!g.thing) lost(g); ev.push({ type: 'bonk', g, x: g.x, y: g.y, bowl: true }); return true; };
    const jobs = [
      { id: 'w1', text: 'Get out with 10,000 or more', done: r => K.value(r.load) >= 10000 }, { id: 'w2', text: 'Rob four floors without being seen stealing', done: r => K.robbed(r) >= 4 && !r.stats.blown },
      { id: 'w3', text: 'Get three people into a heap with the bouquet', done: r => r.stats.heaped >= 3 }, { id: 'w4', text: 'Outrun the bride with the silver locket', done: r => has(r, 'locket') },
      { id: 'w5', text: 'Get the ice swan out before half of it melts', done: r => r.load.some(i => i.kind === 'swan' && (i.ice ?? 1) > 0.5) }, { id: 'w6', text: 'Steal the Ring from the top floor', done: r => has(r, 'ring') }];

    // ---- who is looking. The same question decides the eye on the screen and whether a theft was seen, so the eye never lies.
    const busy = F => F.stunt && F.stunt.id === 'bouquet' && F.stunt.mode === 'rush';
    function watching(run) {
      const F = run.floor; if (K.doing(run, 'fade') || run.wrapped > 0 || run.posed || run.framed) return [];
      const can = o => !(o.dizzy > 0) && !(o.duped > 0) && !o.tea && sees(F, o, run);
      return [...F.guards.filter(g => !g.dog && g.mode !== 'sleep' && can(g)), ...(busy(F) ? [] : F.aunts.filter(can)), ...F.cams.filter(c => c.rest <= 0 && !(F.dark > 0) && can(c))];
    }
    function blow(run, by, ev) { // the flower drops, and whoever saw it is after you
      const F = run.floor, G = F.guest; if (by.length && (G.on || !run.stats.blown)) run.stats.blown++; /* seen stealing, not just chased by a pug or an owner */ if (G.on) { G.on = false; G.out = 0; ev.push({ type: 'cover', x: run.x, y: run.y, by: by.length }); } G.back = 0;
      for (const o of by) if (F.guards.includes(o)) { if (o.mode === 'chase') continue; Object.assign(o, { mode: 'chase', alert: 1, lost: 0, think: 0, path: route(F, o, run) }); run.stats.chased++; ev.push({ type: 'spotted', g: o }); }
        else if (F.aunts.includes(o)) { if (o.shriek > 0) continue; o.shriek = 1.6; o.dir = Math.atan2(run.y - o.y, run.x - o.x); ev.push({ type: 'shriek', a: o, x: o.x, y: o.y }); noise2(run, run, A.shriek, ev, 'shriek'); }
        else { o.rest = 3; ev.push({ type: 'camera', c: o }); noise2(run, run, 200, ev, 'camera'); }
    }
    function took(run, l, ev) { const F = run.floor; if (!F.guest) return; const by = watching(run); if (by.length) blow(run, by, ev); }
    function guest(run, dt, ev) {
      const F = run.floor, G = F.guest; if (!G) return; /* the lift's rooms have no guests */ G.eye = watching(run).length > 0;
      if (run.hunted) { if (G.on) blow(run, [], ev); G.back = 0; } if (G.on) return; G.out += dt;
      if (!run.hunted && !G.eye && (G.back += dt / A.back) >= 1) { G.on = true; G.back = 0; ev.push({ type: 'guest', x: run.x, y: run.y }); }
    }
    // Great-aunts take a strip off the side of a piece of furniture for their chair, so no corridor gets narrower.
    // On a floor with a photographer they keep off the corridors the photographer walks: they are tall enough to hide one.
    const round = (o, x, y) => { if (!o) return 1e9; const u = Math.max(XS[o.c0] - x, x - XS[o.c1]), v = Math.max(YS[o.hi] - y, y - YS[o.lo]); return u > 0 && v > 0 ? Math.hypot(u, v) : Math.abs(Math.max(u, v)); };
    function aunts(F, seed) {
      const q = rng(seed * 1361 + F.f * 47), n = A.from.filter(f => F.f >= f).length, low = F.blocks.filter(b => !b.long && typeof b.look === 'number' && b.w > 40 && b.h > 50 && b.y > 120 && b.y + b.h < 450);
      while (F.aunts.length < n && low.length) {
        const b = low.splice(Math.floor(q() * low.length), 1)[0], x = b.x + b.w / 2, at = s => s > 0 ? b.y + b.h - 9 : b.y + 9, bad = y => F.loot.some(l => Math.abs(l.x - x) < b.w / 2 + 4 && Math.abs(l.y - y) < 24) || F.aunts.some(a => dist(a, { x, y }) < 95) || round(F.folk, x, y) < A.far;
        let side = q() < 0.5 ? -1 : 1; if (F.folk && bad(at(side))) side = -side; const y = at(side); if (bad(y)) continue;
        b.h -= 18; if (side < 0) b.y += 18; const dir = side * Math.PI / 2; F.aunts.push({ x, y, dir, base: dir, see: A.see, k: F.aunts.length % 3, ph: q() * 6, shriek: 0, dizzy: 0 });
      }
      if (F.cut) F.cut = K.cuts(F);
    }
    function gaze(run, dt) { for (const a of run.floor.aunts) { a.shriek -= dt; a.dizzy -= dt; if (a.shriek > 0) a.dir += angDiff(Math.atan2(run.y - a.y, run.x - a.x), a.dir) * Math.min(1, dt * 6); else if (!(a.dizzy > 0)) { const to = a.base + Math.sin(run.floor.t * 0.75 + a.ph) * A.turn; a.dir += angDiff(to, a.dir) * Math.min(1, dt * 5); } } }

    // ---- the building's floors
    function floor(F, seed, loot, prize, r) {
      F.aunts = []; F.guest = { on: true, back: 0, out: 0, eye: false };
      if (F.show === 'waltz') {
        F.waltz = { x: WALTZ.x, y: WALTZ.y, fast: false, got: null, rest: 0, couples: [[0, 0], [0, 0.5], [1, 0], [1, 1 / 3], [1, 2 / 3]].map(([ring, at], k) => ({ k, ring, a: at * Math.PI * 2 + (r() < 0.5 ? 0.4 : 0), turn: 0, x: 0, y: 0 })) }; for (const c of F.waltz.couples) step2(c, 0, 1);
        F.loot.push({ x: WALTZ.x, y: WALTZ.y, kind: 'swan', w: 6, v: money(base(F.f) * 8), prize: true, polka: true, ice: 1 }); loot({ x: 180, y: 128 }, 5); loot({ x: 180, y: 432 }, 2);
      }
    }
    function top(F, prize) {
      F.blocks.push({ x: 150, y: 140, w: 60, h: 26, look: 'altar' }); for (const y of [246, 358, 396]) for (const x of [42, 248]) F.blocks.push({ x, y, w: 70, h: 22, look: 'pew' }); F.cut = K.cuts(F);
      prize(180, 186); F.boss = { id: 'mothers', x: 180, y: 200, mode: 'sleep', t: 0, two: [-1, 1].map(side => ({ side, x: 180 + side * 136, y: 196, dir: side < 0 ? 0 : Math.PI, mode: 'sleep', t: 0, moving: 0 })) };
    }
    // ---- the first dance. Touch a couple and they whirl you round, then let go the way you are pushing.
    const step2 = (c, dt, k) => { const [rad, w] = WALTZ.rings[c.ring]; c.a += w * k * dt; c.turn += (c.k % 2 ? -5 : 5) * k * dt; c.x = WALTZ.x + Math.cos(c.a) * rad; c.y = WALTZ.y + Math.sin(c.a) * rad; };
    function waltz(run, S, input, dt, ev) {
      const F = run.floor, sharp = Math.hypot(input.x, input.y) > 0.15; S.rest -= dt; for (const c of S.couples) step2(c, dt, S.fast ? WALTZ.fast : 1);
      const G = S.got; if (G) {
        const c = S.couples[G.k]; if (sharp) G.to = Math.atan2(input.y, input.x); run.x = c.x; run.y = c.y; push(F, run, R); run.stun = Math.max(run.stun, 0.05); run.grace = Math.max(run.grace, 0.3); run.stride = 0;
        if ((G.t -= dt) <= 0) {
          S.got = null; S.rest = 0.9; const a = G.to ?? Math.atan2(c.y - WALTZ.y, c.x - WALTZ.x), b = { x: Math.max(R, Math.min(W - R, run.x + Math.cos(a) * WALTZ.far)), y: Math.max(60, Math.min(H - R, run.y + Math.sin(a) * WALTZ.far)) }; for (let i = 0; i < 3; i++) push(F, b, R);
          run.dir = run.head = run.face = a; run.stun = 0; run.leap = { t: 0, a: { x: run.x, y: run.y }, b, secs: WALTZ.secs, high: WALTZ.high }; S.fly = true; ev.push({ type: 'flung', x: run.x, y: run.y });
        }
      } else if (!S.fly && S.rest <= 0 && upright(run) && !run.power) { const c = S.couples.find(c => dist(c, run) < WALTZ.touch); if (c) { S.got = { k: c.k, t: WALTZ.held, to: null }; run.stats.danced++; if (run.hunted) run.stats.dares++; ev.push({ type: 'whirl', x: c.x, y: c.y }); if (S.fast) knock(run, ev, 'whirled', c); } } // in the polka they are less careful with your bag
      if (S.fly) { for (const g of foes(F)) if (dist(g, run) < 25) flat(run, g, ev, 2.4); if (!run.leap) S.fly = false; }
      for (const g of foes(F)) if (g.mode !== 'patrol' && S.couples.some(c => dist(c, g) < 22)) flat(run, g, ev, 2.2);
      if (run.load.some(l => l.polka)) { for (const l of run.load) l.polka = false; S.fast = F.alarm = true; blow(run, F.guards.filter(g => !g.dog && g.dizzy <= 0), ev); ev.push({ type: 'polka' }); noise2(run, run, 600, ev, 'crash'); }
    }
    // The swan melts while it is in the bag. ice: how much is left, 1 to 0.4.
    function melt(run, dt, ev) { for (const l of run.load) if (l.kind === 'swan' && (l.ice ??= 1) > WALTZ.keep) { l.drip = (l.drip || 0) + dt * WALTZ.melt; if (l.drip >= 0.05) { const was = l.ice; l.drip -= 0.05; l.ice = Math.max(WALTZ.keep, Math.round((was - 0.05) * 100) / 100); l.v = money(l.v * l.ice / was); ev.push({ type: 'melt', v: l.v, ice: l.ice }); } } }

    // ---- the two mothers. They charge in straight lines. If they meet, they stop and argue.
    function mothers(run, o, dt, ev) {
      const F = run.floor; if (o.mode === 'wake') { for (const m of o.two) if (m.mode === 'sleep') { m.mode = 'wake'; m.t = 1 + (m.side > 0 ? 0.35 : 0); } o.mode = 'fight'; F.alarm = true; blow(run, [], ev); }
      for (const m of o.two) {
        const face = Math.atan2(run.y - m.y, run.x - m.x); m.t -= dt; m.moving = 0; const aim = () => { m.mode = 'aim'; m.t = MUM.aim; ev.push({ type: 'stamp', m, x: m.x, y: m.y }); };
        if (m.mode === 'wake') { m.dir += angDiff(face, m.dir) * Math.min(1, dt * 5); if (m.t <= 0) aim(); }
        else if (m.mode === 'aim') { if (m.t > MUM.lock) m.dir += angDiff(face, m.dir) * Math.min(1, dt * 8); if (m.t <= 0) { m.mode = 'charge'; m.t = MUM.most; m.hit = false; ev.push({ type: 'charge', o: m }); } }
        else if (m.mode === 'charge') {
          m.moving = 1; m.x += Math.cos(m.dir) * MUM.v * dt; m.y += Math.sin(m.dir) * MUM.v * dt; if (!m.hit && dist(m, run) < MUM.hit && upright(run)) { m.hit = true; knock(run, ev, 'trampled', m); } for (const g of F.guards) if (dist(g, m) < 24) flat(run, g, ev, 2.4);
          const b = F.blocks.find(b => hits(m, m, b, 12)), wall = m.x < 18 || m.x > W - 18 || m.y < 62 || m.y > H - 18;
          if (b || wall || m.t <= 0) { m.x = Math.max(18, Math.min(W - 18, m.x - Math.cos(m.dir) * 7)); m.y = Math.max(62, Math.min(H - 18, m.y - Math.sin(m.dir) * 7)); if (b && b.look === 'pew') { F.blocks.splice(F.blocks.indexOf(b), 1); if (F.cut) F.cut = K.cuts(F); ev.push({ type: 'smash', x: b.x + b.w / 2, y: b.y + b.h / 2 }); } m.mode = 'dazed'; m.t = MUM.daze; ev.push({ type: 'thud', o: m }); }
        } else if (m.mode === 'dazed' && m.t <= 0) aim(); else if (m.mode === 'argue' && m.t <= 0) { m.mode = 'wake'; m.t = m.side > 0 ? 0.5 : 0.15; }
      }
      const [a, b] = o.two; if (dist(a, b) > MUM.near + 10) o.met = false; /* they have to part before they can meet again, or one meeting would last for ever */ if (!o.met && (a.mode === 'charge' || b.mode === 'charge') && a.mode !== 'argue' && b.mode !== 'argue' && dist(a, b) < MUM.near) { o.met = true; for (const [m, k] of [[a, b], [b, a]]) { m.mode = 'argue'; m.t = MUM.argue; m.dir = Math.atan2(k.y - m.y, k.x - m.x); } run.stats.fooled++; run.stats.dares++; ev.push({ type: 'argue', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
      o.x = (a.x + b.x) / 2; o.y = (a.y + b.y) / 2;
    }

    // ---- the bouquet. Everybody runs for it, and nobody is watching you while they do.
    function toss(F, spots, at, q) { if (!spots.length) return null; const a = spots[Math.floor(q() * spots.length)], far = spots.filter(p => dist(p, a) > 90), b = far.length ? far[Math.floor(q() * far.length)] : a; return { id: 'bouquet', x: a.x, y: a.y, spots: [a, b].map(({ x, y }) => ({ x, y })), at: 3 + at * 4, mode: 'wait', t: 0, n: 0 }; }
    function bouquet(run, S, dt, ev) {
      const F = run.floor, B = BOUQUET; S.t -= dt;
      if (S.mode === 'wait') { if (F.t > S.at && S.n < B.most) { Object.assign(S, S.spots[S.n], { mode: 'warn', t: B.warn }); S.n++; ev.push({ type: 'toss', x: S.x, y: S.y }); } return; }
      if (S.mode === 'warn') { if (S.t <= 0) { S.mode = 'rush'; S.t = B.rush; for (const g of F.guards) g.rush = !g.dog && g.dizzy <= 0 && g.mode !== 'sleep' && dist(g, S) < 330; ev.push({ type: 'catch', x: S.x, y: S.y }); } return; }
      if (S.mode === 'rush') {
        const mob = F.guards.filter(g => g.rush && g.dizzy <= 0); for (const g of mob) { if (g.mode === 'chase') run.stats.fooled++; g.mode = 'look'; g.why = 'bouquet'; g.alert = g.busy = 0; g.wait = 1; g.duped = 0.3; if (dist(g, S) > 13) { g.path = route(F, g, S); go(F, g, 95, dt); } else g.path = []; }
        if (S.t <= 0 || (S.t < B.rush - 0.6 && mob.length && mob.every(g => dist(g, S) < 20))) { S.mode = 'heap'; S.t = 2.6; for (const g of F.guards) { g.rush = false; if (g.duped > 0) g.duped = 0; } let n = 0; for (const g of foes(F)) if (dist(g, S) < B.reach && flatten(run, g, ev, 2.8, 0, 'bouquet')) n++; run.stats.heaped = Math.max(run.stats.heaped, n); /* the job is three in one heap */ if (n && dist(run, S) < 30 && upright(run)) { S.tale = true; knock(run, ev, 'squashed', run); } ev.push({ type: 'heap', x: S.x, y: S.y, n }); } return;
      }
      if (S.mode === 'heap' && S.t <= 0) { S.mode = S.n < B.most ? 'wait' : 'gone'; S.at = F.t + B.rest; }
    }
    // ---- the photographer. Touch them, and everybody nearby has to stop and smile.
    function photographer(run, o, dt, ev) {
      const F = run.floor; o.wait = (o.wait || 0) - dt; for (const g of foes(F)) if (g.smile > 0) g.smile = g.clap ? Math.max(0, g.smile - dt) : 0;
      if (o.mode === 'smile') { if (o.wait > SMILE.wind - 1.4) return; o.mode = 'walk'; } o.mode = 'walk'; o.s += 30 * dt; Object.assign(o, loopAt(o));
      if (o.wait > 0 || run.leap || run.grace > 0 || dist(o, run) > SMILE.near) return; o.mode = 'smile'; o.wait = SMILE.wind; o.dir = Math.atan2(run.y - o.y, run.x - o.x);
      for (const g of foes(F)) if (!g.dog && !g.ghost && g.dizzy <= 0 && dist(g, o) < SMILE.r) { if (g.mode === 'chase') run.stats.fooled++; g.dizzy = g.smile = SMILE.secs; g.tough = SMILE.secs + 1; g.clap = true; g.dir = Math.atan2(o.y - g.y, o.x - g.x); run.stats.smiled++; }
      for (const a of F.aunts || []) if (dist(a, o) < SMILE.r) { a.dizzy = SMILE.secs; a.dir = Math.atan2(o.y - a.y, o.x - a.x); } ev.push({ type: 'smile', o, x: o.x, y: o.y });
    }
    // Every step, before loot is picked up; and again once everybody has moved.
    function early(run, input, dt, ev) { const F = run.floor; if (F.guest) { gaze(run, dt); if (F.waltz) waltz(run, F.waltz, input, dt, ev); } melt(run, dt, ev); }
    return { easy: 'w5 w1 w4 w2 w3 w6'.split(' '), ...data, ...words, jobs, floor, late: (F, seed) => { if (!F.show && F.f > 1) aunts(F, seed); }, top, took, early, after: guest, watching, stuntAt: toss, stunts: { bouquet }, folks: { photographer }, bosses: { mothers }, hid: run => !!(run.floor.guest && run.floor.guest.on),
      busy: (F, is) => !!(F.guest && is('guest')) || !!(F.aunts && F.aunts.length && is('aunt')), first: (F, is) => { if (F.aunts && is('guest')) F.aunts = []; }, guestly: run => !!(run.floor.guest && run.floor.guest.on), WALTZ, BOUQUET, SMILE, MUM, AUNT: A };
  }
  const api = { id: 'wedding', join }; if (typeof module !== 'undefined') module.exports = api; (root.Buildings = root.Buildings || []).push(api);
})(globalThis);
