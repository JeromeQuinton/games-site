// The Grand Library: its rules and its words. core.js hands over its tools in join() and looks the tables and rules up again as it needs them: see BUILDINGS.md.
// Everything about the building is here, so adding it changes no other building. No drawing, no storage.
(function (root) {
  const SHELF = { w: 40, h: 18, see: 46, touch: 13, open: 7, shut: 3.4, hold: 0.1, dizzy: 2.4 };
  const STACK = { len: 96, th: 34, x0: 44, x1: 316, gap: 80, rows: [180, 280, 380], calm: { beat: 2.2, warn: 0.7, move: 0.9 }, wild: { beat: 1.5, warn: 0.5, move: 0.7 } };
  const WORM = { v: 158, hear: 26, near: 74, lead: 0.42, aim: 0.75, lock: 0.5, r: 28, bite: 0.4, chew: 1.3, burp: 0.5, bored: 2.2, top: 96 };
  const HUSH = { breath: 0.8, shh: 0.6, rest: 5, r: 150, secs: 2.4, you: 0.35, pace: 34 };
  const BOOK = { w: 50, h: 42, curl: 0.45, turn: 0.5, rest: 0.7, pages: 5, high: 74, secs: 0.75 };

  const join = K => {
    const { XS, YS, W, H, R, NODES, rng, base, money, dist, clear, push, route, go, cuts, foes, upright, knock, noise2, flatten, loopAt, doing } = K;
    const more = (run, k, n = 1) => { run.stats[k] = (run.stats[k] || 0) + n; };

    // ---- words and numbers
    const got = (r, k) => r.load.some(i => i.kind === k);
    const place = {
      name: 'The Grand Library', rule: 'Noise counts double. Shelves with lamps slide.', quiet: 1, tiles: 0, spots: 0, echo: 2, rich: 1.6, fewer: 1, from: 2, staff: 3,
      floors: [['plain', 0.42], ['dog', 0.18], ['vault', 0.2], ['dark', 0.2]],
      names: { plain: 'Reading rooms', dog: 'Dog-eared pages', vault: 'Rare books', dark: 'Lamps out', show: 'The Moving Stacks' }, show: 'stacks', prize: 'dictionary', top: { name: 'The Restricted Section', prize: 'lastpage' }
    };
    const owners = [['novelist', 'quill'], ['cat', 'mouse'], ['professor', 'globe']];
    const named = { novelist: 'The novelist', cat: 'The library cat', professor: 'The professor', quill: 'the golden quill', mouse: 'the golden mouse', globe: 'the antique globe', dictionary: 'the Golden Dictionary', lastpage: 'the Last Page' };
    // The novelist stops to write things down. The cat jumps over everything but can't resist a thrown toy. The professor is slow and very loud.
    const ways = { novelist: { whim: 'write', shout: 90, run: 1.04 }, cat: { whim: 'play', hops: true, shout: 0, run: 0.94 }, professor: { shout: 130, run: 0.82 } };
    const ends = ['Asked for true crime', 'Shushed. Then arrested', 'Whispered too loudly', 'Read one more chapter', 'Overdue since 1953', 'Sneezed in the quiet bit'];
    const jobs = [
      { id: 'l1', text: 'Get out with 10,000 or more', done: r => K.value(r.load) >= 10000 }, { id: 'l2', text: 'Shut two chasers in a sliding shelf', done: r => r.stats.filed >= 2 },
      { id: 'l3', text: 'Rob four floors without your steps being heard', done: r => K.robbed(r) >= 4 && !r.stats.heard }, { id: 'l4', text: 'Get away from the cat with the golden mouse', done: r => got(r, 'mouse') },
      { id: 'l5', text: 'Steal the Golden Dictionary', done: r => got(r, 'dictionary') }, { id: 'l6', text: 'Steal the Last Page from the top floor', done: r => got(r, 'lastpage') }];
    const things = { quill: 'Golden Quill', mouse: 'Golden Mouse', globe: 'Antique Globe', dictionary: 'Golden Dictionary', lastpage: 'Last Page of Famous Mystery', overdue: 'Most Overdue Book', crisps: 'Crispest Crisps', dotladder: 'Dot’s Ladder' };
    const seen = { novelist: 'Novelist', cat: 'Very Large Cat', professor: 'Professor' };
    const tales = { shelf: 'Night Guards Found Filed under G', stacks: 'Library Shelves ‘Had a Life of Their Own’', shush: 'Guards Too Polite to Shout ‘Stop, Thief’', worm: 'Bookworm Eats Evidence', book: 'Guards Pressed between Pages of Large Book' };
    const homed = (r, h) => h === 'banked';
    const barnaby = [[r => r.loc === 'library' && r.stats.filed, 'Inspector Barnaby found the missing guards under G.'], [r => r.loc === 'library' && r.stats.shushed, 'Inspector Barnaby shouted ‘Aha!’ and was asked to leave the library.'], [(r, h) => homed(r, h) && got(r, 'lastpage'), 'Inspector Barnaby has read all but the last page. He is furious.']];
    const talk = [
      ['velvet', 0, r => r.stats.filed, 'You shut a guard in a bookcase, R? Neatly, I hope.'], ['any', 1, r => r.stats.filed, 'He’s between F and H now. It’s where guards go.'], ['nan', 0, r => r.stats.shushed, 'She shushed you, R? She shushed me in 1962.'], ['any', 1, r => r.stats.slid > 3, 'The bookcases move. I have looked at ours differently ever since.'],
      ['any', 1, (r, h) => homed(r, h) && got(r, 'lastpage'), 'I know who did it now. I’m not telling.'], ['nan', 0, (r, h) => homed(r, h) && got(r, 'lastpage'), 'Don’t tell me the ending, R. I’m on page nine.'], ['biscuit', 1, r => r.loc === 'library' && r.stats.woken, 'Woof. (There was a cat. A very, very big cat.)']];
    // A building where noise is the whole point: no silent carpet, no extra creaks, no floor full of dogs that hear for miles.
    const unfit = ['hush', 'creak', 'dogs'];

    // ---- sliding shelves. Each closes an upright corridor for everybody but the thief, and hides behind the bookcase next to it when it opens.
    const near = F => [...F.plinths, ...F.cams, ...F.vents, ...F.loot], wall = F => [F.panel, F.sw].filter(Boolean).map(s => ({ x: s.at, y: s.y })), walks = F => F.folk && F.folk.way ? Array.from({ length: 60 }, (_, i) => loopAt({ ...F.folk, s: i * 18 })) : [];
    const whole = (F, cut) => { const from = NODES[0]; return NODES.every(n => n === from || route({ ...F, cut }, from, n).length); };
    function shelves(F, q) {
      const steer = near(F), sides = wall(F), path = walks(F);
      const n = F.f < 2 ? 1 : F.f < 6 ? 2 : 3, all = [];
      for (let c = 0; c < 4; c++) for (let row = 0; row < 5; row++) for (const way of [1, -1]) {
        const x0 = XS[c] - SHELF.w / 2, y = YS[row + 1] + 50 - SHELF.h / 2, to = x0 + way * SHELF.w, mid = { x: XS[c], y: YS[row + 1] + 50 };
        if (!F.blocks.some(b => b.w >= 40 && b.x <= to + 1 && b.x + b.w >= to + SHELF.w - 1 && b.y <= y && b.y + b.h >= y + SHELF.h && !['pillar', 'safe'].includes(b.look))) continue; // somewhere to go
        if (steer.some(p => dist(p, mid) < 34) || sides.some(p => dist(p, mid) < 40) || path.some(p => dist(p, mid) < 26) || (F.cart && dist(F.cart, mid) < 40) || !clear(F, mid, mid, R)) continue;
        all.push({ c, row, way, x: x0, y });
      }
      F.cut = cuts(F);
      for (let i = 0, made = []; i < n && all.length;) {
        const s = all.splice(Math.floor(q() * all.length), 1)[0], was = F.blocks; if (made.some(m => m.c === s.c || (m.row === s.row && Math.abs(m.c - s.c) < 2))) continue;
        F.blocks = was.concat({ x: s.x, y: s.y, w: SHELF.w, h: SHELF.h, look: 'slide', high: true, slide: { x0: s.x, way: s.way, open: 0, near: 0, hold: 0 } }); const cut = cuts(F);
        if (!whole(F, cut)) { F.blocks = was; continue; } F.cut = cut; made.push(s); i++;
      }
    }
    // Once everything else is in place: the showpiece's own rounds, or shelves wherever there is still room for one.
    const late = (F, seed) => { if (F.stacks) patrol(F); else if (F.kind !== 'top' && !F.lift) { const q = rng(seed * 1429 + F.f * 59), under = S => S && F.blocks.some(b => b.slide && Math.abs(S.y - b.y - 9) < 45 && Math.abs(S.x - b.slide.x0 - 20) < 80); shelves(F, q); if (under(F.stunt)) { F.stunt = lay(F, [], 0, q); if (under(F.stunt)) F.stunt = null; } } };
    function slide(run, dt, ev) {
      const F = run.floor; for (const b of F.blocks) {
        const s = b.slide; if (!s) continue; const cx = s.x0 + SHELF.w / 2, cy = b.y + b.h / 2, dx = Math.abs(run.x - cx), dy = run.y - cy, gap = Math.abs(dy) - b.h / 2, inside = dx < 26 && gap < R + 3, air = run.leap && !inside;
        const heading = dx < 24 && run.moving > 0 && gap < SHELF.see && Math.sin(run.dir) * -Math.sign(dy) > 0.5, want = !air && (inside || heading);
        s.near = Math.max(0, Math.min(1, 1 - (Math.hypot(dx, dy) - 24) / 70));
        if (want) { if (s.open < 0.05 && !s.busy) { s.busy = true; ev.push({ type: 'slide', x: cx, y: cy, way: s.way }); } s.hold = SHELF.hold; s.open = Math.min(1, s.open + SHELF.open * dt); if (Math.abs(dy) < 6) s.in = true; s.from = s.from || Math.sign(dy) || 1; }
        else if (s.hold > 0) s.hold -= dt;
        else if (s.open > 0) {
          s.open = Math.max(0, s.open - SHELF.shut * dt);
          if (s.open < 0.75) for (const g of foes(F)) if (!g.ghost && !g.high && g.mode !== 'patrol' && g.dizzy <= 0 && g.tough <= 0 && Math.abs(g.x - cx) < 19 && Math.abs(g.y - cy) < b.h / 2 + 11) {
            g.dizzy = SHELF.dizzy; g.tough = 5; g.clap = false; g.y = cy + (Math.sign(g.y - run.y) || 1) * (b.h / 2 + R + 1); g.path = []; more(run, 'filed'); run.stats.bonks++; run.stats.fooled++; run.tale = 'shelf'; if (!g.thing) { g.mode = 'look'; g.busy = 0; g.wait = 1; g.alert = 0; } ev.push({ type: 'bonk', g, x: g.x, y: g.y, filed: true });
          }
          if (s.open === 0) { for (const g of foes(F)) if (!g.ghost && !g.high && Math.abs(g.x - cx) < SHELF.w / 2 && Math.abs(g.y - cy) < b.h / 2) { g.y = cy + (g.y < cy ? -1 : 1) * (b.h / 2 + R + 1); g.path = []; } const me = s.in; if (me) more(run, 'slid'); s.in = s.busy = false; s.from = 0; ev.push({ type: 'shelfshut', x: cx, y: cy, me: !!me }); }
        }
        b.x = s.x0 + s.way * SHELF.w * s.open;
        if (s.open < 0.6) for (const g of [...foes(F), ...(F.rival ? [F.rival] : [])]) if (!g.ghost && !g.hops && g.path && g.path.length && K.hits(g, g.path[0], b, R - 3)) { const to = g.path.at(-1); g.path = route(F, g, to); } // shut in their face, so they go round
      }
    }

    // ---- floors
    function floor(F, seed, loot) { // called while a floor is being made, before its guards
      F.echo = place.echo; if (F.show !== 'stacks') return; const q = rng(seed * 733 + F.f * 19), f = F.f;
      F.stacks = { rows: STACK.rows.map((y, i) => ({ y, p: Math.floor(q() * 3), i, way: 1, warn: 0, k: 0 })), len: STACK.len, th: STACK.th, x0: STACK.x0, x1: STACK.x1, gap: STACK.gap, fast: false, t: 0.8, at: null, last: -1, q };
      F.walls = F.stacks.rows.flatMap((r, row) => [0, 1].map(k => ({ x: 0, y: r.y, len: STACK.len, th: STACK.th, ang: 0, stack: { row, k } }))); F.stacks.rows.forEach(r => { r.x = rest(r.p); }); line(F);
      F.loot.push({ x: 0, y: 0, kind: place.prize, w: 7, v: money(base(f) * 8), prize: true, on: true, shelved: true }); shelve(F); loot({ x: 180, y: 230 }, 5); loot({ x: 180, y: 330 }, 2);
    }
    const rest = p => [0, 1].map(k => STACK.x0 + STACK.len / 2 + k * STACK.len + (k === 0 ? (p === 0 ? STACK.gap : 0) : (p === 2 ? 0 : STACK.gap))); // p: the gap is at the left, in the middle or at the right
    const line = F => { for (const w of F.walls) if (w.stack) w.x = F.stacks.rows[w.stack.row].x[w.stack.k]; };
    const shelve = F => { const l = F.loot.find(l => l.shelved); if (l) { l.x = F.stacks.rows[1].x[0]; l.y = STACK.rows[1] + 9; } };
    // On the showpiece one guard walks the lower aisles, one the upper ones and one goes round the outside.
    function patrol(F) {
      const rt = (c0, c1, lo, hi) => [[c0, lo], [c1, lo], [c1, hi], [c0, hi]].map(([c, r]) => ({ x: XS[c], y: YS[r] })), set = (g, route, at) => { Object.assign(g, { route, leg: (at + 1) % 4 }, route[at]); const n = route[g.leg]; g.dir = Math.atan2(n.y - g.y, n.x - g.x); return g; }, [a, b, c] = F.guards; if (!c) return;
      set(a, rt(0, 3, 1, 2), 2); set(b, rt(0, 3, 3, 4).reverse(), 3); set(c, rt(0, 3, 1, 4), 2);
    }
    // One shelf moves at a time. Its lamp warns first. Two shelves that close on you take something, and let you go.
    function stacks(run, dt, ev) {
      const F = run.floor, S = F.stacks; if (!S) return; const held = run.load.find(l => l.shelved);
      if (held) { delete held.shelved; S.fast = F.alarm = true; S.t = Math.min(S.t, 0.3); ev.push({ type: 'stacks', x: run.x, y: run.y }); noise2(run, run, 600, ev, 'crash'); }
      const Z = S.fast ? STACK.wild : STACK.calm; S.t -= dt;
      if (!S.at) { if (S.t > 0) return; let i = Math.floor(S.q() * 3); if (i === S.last) i = (i + 1) % 3; S.last = i; const r = S.rows[i], to = r.p === 1 ? (S.q() < 0.5 ? 0 : 2) : 1; S.at = { r, a: rest(r.p), b: rest(to), to, u: -Z.warn / Z.move, Z }; r.k = to === 0 || r.p === 0 ? 0 : 1; r.way = Math.sign(S.at.b[r.k] - S.at.a[r.k]); ev.push({ type: 'stackwarn', x: r.x[r.k], y: r.y }); }
      const A = S.at, r = A.r, was = A.u; A.u = Math.min(1, A.u + dt / A.Z.move); r.warn = A.u < 0 ? 1 + A.u * A.Z.move / A.Z.warn : 0; if (A.u < 0) return; if (was < 0) ev.push({ type: 'stackmove', x: r.x[r.k], y: r.y });
      const e = A.u * A.u * (3 - 2 * A.u); r.x = A.a.map((a, k) => a + (A.b[k] - a) * e); line(F); shelve(F);
      const left = r.x[0] + STACK.len / 2, right = r.x[1] - STACK.len / 2, tight = p => Math.abs(p.y - r.y) < STACK.th / 2 + R - 3 && p.x > left - 14 && p.x < right + 14 && right - left < R * 2 + 4;
      if (A.to !== 1) {
        const out = p => { p.y = r.y + (p.y < r.y ? -1 : 1) * (STACK.th / 2 + R + 2); };
        if (tight(run) && !run.leap) { const hurt = upright(run); out(run); if (hurt) { run.tale = 'stacks'; knock(run, ev, 'squeezed', run); } }
        if (F.twin && tight(F.twin)) out(F.twin); // the magician's double pops out too, or nobody could swap with it
        for (const g of F.guards) if (tight(g)) { out(g); if (g.dizzy <= 0 && g.tough <= 0) { g.dizzy = SHELF.dizzy; g.tough = 6; if (g.mode !== 'patrol') more(run, 'filed'); run.stats.swept++; if (g.mode === 'chase') run.stats.fooled++; run.tale = 'shelf'; ev.push({ type: 'bonk', g, x: g.x, y: g.y, filed: true }); } }
      }
      for (const g of F.guards) if (!g.moving) push(F, g, R - 2); // having tea, dizzy or looking about: a shelf moves them along, not over them
      if (A.u >= 1) { r.p = A.to; S.at = null; S.t = A.Z.beat - A.Z.warn - A.Z.move; }
    }
    // Four bookcases to dodge behind, and the longest mystery ever written with something asleep round it.
    function top(F, prize) {
      F.echo = place.echo; for (const [x, y] of [[75, 180], [285, 180], [75, 380], [285, 380]]) F.blocks.push({ x: x - 30, y: y - 17, w: 60, h: 34, look: 'case', high: true });
      prize(180, 280); F.boss = { id: 'worm', x: 180, y: 262, dir: Math.PI / 2, mode: 'sleep', t: 0, u: 0, trail: [], full: false, quiet: 0, to: { x: 180, y: 280 } };
    }
    // The Bookworm can't see. It goes to the last thing it heard, rises where you are heading, and bites. A bite costs one thing and never the run.
    function worm(run, o, dt, ev) {
      const F = run.floor, in1 = p => ({ x: Math.max(24, Math.min(W - 24, p.x)), y: Math.max(WORM.top, Math.min(H - 22, p.y)) }), thrown = ev.find(e => e.type === 'throw' && !e.cake);
      if (thrown) { o.to = in1(thrown); o.prey = F.loot.find(l => l.cool > 0.6 && dist(l, thrown) < 2) || null; o.quiet = 0; o.lured = o.fresh = true; ev.push({ type: 'wormhear', x: o.x, y: o.y, thrown: true }); }
      if (o.prey && !F.loot.includes(o.prey)) o.prey = null; const loudly = run.ring > WORM.hear; if (loudly) o.quiet = o.guess = 0; else o.quiet += dt;
      if (o.mode === 'wake') { if (o.t <= 0) { o.mode = 'dig'; ev.push({ type: 'dive', x: o.x, y: o.y }); } return; }
      if (o.mode === 'dig') {
        o.moving = 1; if (!o.lured && loudly) { o.to = in1(run); o.fresh = true; } else if (!o.lured && o.quiet > WORM.bored) { o.quiet = 0.6; o.fresh = true; const a = F.t * 2.3, k = [70, 24][o.guess || 0] || 0; o.guess = (o.guess || 0) + 1; o.to = in1({ x: run.x + Math.cos(a) * k, y: run.y + Math.sin(a) * k }); } // it gets bored of waiting and has a guess, better each time, so keep moving
        if (!o.fresh) { o.moving = 0; return; } const d = dist(o, o.to), v = Math.min(d, WORM.v * (o.lured ? 1.35 : 1) * dt); if (d > 0.5) { o.dir = Math.atan2(o.to.y - o.y, o.to.x - o.x); o.x += Math.cos(o.dir) * v; o.y += Math.sin(o.dir) * v; }
        if (!o.trail.length || dist(o.trail[0], o) > 9) { o.trail.unshift({ x: o.x, y: o.y }); o.trail.length = Math.min(14, o.trail.length); }
        const chasing = !o.lured && loudly; if (chasing ? d < WORM.near : d < 6) { const k = chasing ? WORM.lead * 180 * run.moving : 0; o.spot = in1(chasing ? { x: run.x + Math.cos(run.dir) * k, y: run.y + Math.sin(run.dir) * k } : o.to); o.fresh = o.lured = false; o.mode = 'aim'; o.t = WORM.aim; o.u = 0; o.moving = 0; ev.push({ type: 'aim', o }); }
        return;
      }
      if (o.mode === 'aim') { o.u = 1 - Math.max(0, o.t) / WORM.aim; const k = Math.min(1, dt * 14); o.x += (o.spot.x - o.x) * k; o.y += (o.spot.y - o.y) * k; if (o.t > 0) return; Object.assign(o, o.spot, { mode: 'bite', t: WORM.bite, u: 1, full: false }); bite(run, o, ev); return; }
      if (o.t > 0) return;
      if (o.mode === 'bite') { o.mode = o.full ? 'chew' : 'burp'; o.t = o.full ? WORM.chew : 0.25; }
      else if (o.mode === 'chew') { o.mode = 'burp'; o.t = WORM.burp; o.full = false; ev.push({ type: 'burp', x: o.x, y: o.y }); if (o.belly) { const a = Math.atan2(run.y - o.y, run.x - o.x), q = { x: o.x + Math.cos(a) * 52, y: o.y + Math.sin(a) * 52 }; push(F, q, 10); F.loot.push({ ...o.belly, ...q, on: false, from: { x: o.x, y: o.y - 20 }, cool: 0.5 }); o.belly = null; } }
      else if (o.mode === 'burp') { o.mode = 'dig'; o.trail = []; }
    }
    function bite(run, o, ev) {
      const F = run.floor; ev.push({ type: 'chomp', x: o.x, y: o.y }); run.tale = run.tale || 'worm';
      if (dist(run, o) < WORM.r && upright(run)) { knock(run, ev, 'bitten', o); o.full = true; }
      for (const g of F.guards) if (dist(g, o) < WORM.r + 6 && g.dizzy <= 0 && g.tough <= 0) { g.dizzy = 2.8; g.tough = 6; o.full = true; run.stats.swept++; if (g.mode === 'chase') run.stats.fooled++; run.tale = 'worm'; ev.push({ type: 'bonk', g, x: g.x, y: g.y, worm: true }); }
      const l = o.prey && dist(o.prey, o) < WORM.r + 8 ? o.prey : null; if (l) { F.loot.splice(F.loot.indexOf(l), 1); o.belly = l; o.full = true; run.stats.toys++; run.tale = 'worm'; ev.push({ type: 'gulp', x: o.x, y: o.y, item: l }); o.prey = null; }
      const b = F.blocks.find(b => b.look === 'case' && K.hits(o, o, b, 14)); if (b) { F.blocks.splice(F.blocks.indexOf(b), 1); o.full = true; ev.push({ type: 'smash', x: b.x + 30, y: b.y + 17, books: true }); }
    }

    // ---- the Head Librarian walks her round. A noise nearby, or a chase, and she draws breath.
    function shush(run, o, dt, ev) {
      const F = run.floor; o.n = 1; o.mode = o.mode || 'walk'; o.u = o.u || 0; o.rest = (o.rest || 0) - dt;
      if (o.mode === 'walk') {
        o.s += HUSH.pace * dt; Object.assign(o, loopAt(o)); const d = dist(o, run), close = o.rest <= 0 && run.grace <= 0 && ((run.ring > 30 && d < run.ring + R) || foes(F).some(g => g.mode === 'chase' && g.dizzy <= 0 && dist(g, o) < 118));
        if (close) { o.mode = 'breath'; o.t = HUSH.breath; o.u = 0; ev.push({ type: 'breath', x: o.x, y: o.y }); } return;
      }
      o.t -= dt; o.dir = Math.atan2(run.y - o.y, run.x - o.x);
      if (o.mode === 'breath') { o.u = 1 - Math.max(0, o.t) / HUSH.breath; if (o.t > 0) return; o.mode = 'shh'; o.t = HUSH.shh; o.u = 0; let n = 0;
        for (const g of foes(F)) if (!g.ghost && g.dizzy <= 0 && dist(g, o) < HUSH.r) { n++; if (g.mode !== 'patrol') { more(run, 'shushed'); run.stats.fooled++; run.tale = 'shush'; } g.dizzy = HUSH.secs; g.tough = Math.max(g.tough, HUSH.secs + 1); g.shush = true; }
        const me = dist(run, o) < HUSH.r && upright(run); if (me) { run.stun = Math.max(run.stun, HUSH.you); run.ring = 0; } ev.push({ type: 'shh', x: o.x, y: o.y, n, me }); return; }
      o.u = 1 - Math.max(0, o.t) / HUSH.shh; if (o.t <= 0) { o.mode = 'walk'; o.rest = HUSH.rest; o.u = 0; }
    }

    // ---- the giant pop-up book. Whoever is on the lifting page is thrown right over the furniture. Whoever is under it is pressed.
    function lay(F, open, at, q) {
      const flat = [1, 2, 3].flatMap(k => [0, 1, 2].map(c => ({ x: (XS[c] + XS[c + 1]) / 2, y: YS[k] }))).filter(p => clear(F, { x: p.x - 40, y: p.y }, { x: p.x + 40, y: p.y }, 14) && !F.loot.some(l => dist(l, p) < 55) && !F.plinths.some(l => dist(l, p) < 60) && !(F.cart && dist(F.cart, p) < 80)), list = open.length ? open : flat; if (!list.length) return null;
      const p = list[Math.floor(q() * list.length)]; return { id: 'book', x: p.x, y: p.y, mode: 'lie', side: 1, u: 0, t: 0, left: BOOK.pages };
    }
    const onPage = (S, p, side) => Math.abs(p.y - S.y) < BOOK.h / 2 + 3 && (p.x - S.x) * side > 0 && (p.x - S.x) * side < BOOK.w + 2;
    function book(run, S, dt, ev) {
      const F = run.floor; if (S.mode === 'shut') return; S.t -= dt;
      if (S.mode === 'lie') { const p = upright(run) && run.moving ? run : null, on = [...(p ? [p] : []), ...foes(F).filter(g => !g.ghost && g.mode !== 'patrol' && g.dizzy <= 0 && g.tough <= 0)].find(p => onPage(S, p, 1) || onPage(S, p, -1)); if (on) { S.side = onPage(S, on, 1) ? 1 : -1; S.mode = 'curl'; S.t = BOOK.curl; S.u = 0; ev.push({ type: 'curl', x: S.x + S.side * 40, y: S.y }); } return; }
      if (S.mode === 'curl') {
        S.u = 1 - Math.max(0, S.t) / BOOK.curl; if (S.t > 0) return; S.mode = 'turn'; S.t = BOOK.turn; S.u = 0; S.left--; ev.push({ type: 'pageturn', x: S.x, y: S.y });
        if (onPage(S, run, S.side) && upright(run)) {
          const side = XS.some(x => (x - S.x) * -S.side > 0) ? -S.side : S.side /* a book in the outermost aisle has nothing behind it: back into the room */, cols = XS.filter(x => (x - S.x) * side > 0).sort((a, b) => Math.abs(a - S.x) - Math.abs(b - S.x)), x = cols[1] ?? cols[0], b = { x, y: S.y }; push(F, b, R);
          run.leap = { t: 0, a: { x: run.x, y: run.y }, b, secs: BOOK.secs, high: BOOK.high }; run.dir = run.head = side < 0 ? Math.PI : 0; S.tale = true; if (run.hunted) run.stats.dares++; ev.push({ type: 'flung', x: run.x, y: run.y });
        }
        for (const g of foes(F)) if (onPage(S, g, S.side)) flatten(run, g, ev, 2.6, -S.side * 300, 'book'); return;
      }
      if (S.mode === 'turn') { S.u = 1 - Math.max(0, S.t) / BOOK.turn; if (S.t > 0) return; const under = p => onPage(S, p, -S.side); for (const g of foes(F)) if (under(g)) flatten(run, g, ev, 2.4, 0, 'pressed'); if (under(run) && upright(run)) { S.tale = true; knock(run, ev, 'pressed', run); } S.mode = S.left > 0 ? 'rest' : 'shut'; S.t = BOOK.rest; S.u = 0; ev.push({ type: S.left > 0 ? 'pagedown' : 'theend', x: S.x, y: S.y }); return; }
      if (S.t <= 0) S.mode = 'lie';
    }

    // ---- owners with something else on their mind. True when that is all they do this time.
    function whim(run, o, dt, ev) {
      const F = run.floor;
      if (o.whim === 'write') { o.idea = (o.idea ?? 2.6) - dt; if (o.idea <= 0) { o.idea = 3.6; o.pause = 1; o.warm = 0.4; ev.push({ type: 'idea', o }); return true; } return false; }
      const t = ev.find(e => e.type === 'throw'), l = t && F.loot.find(l => l.cool > 0.6 && dist(l, t) < 2); if (l && !(o.play > 0) && dist(l, o) < 230) { o.play = 2.2; o.toy = l; ev.push({ type: 'pounce', o }); }
      if (!(o.play > 0)) return false; o.play -= dt; if (!F.loot.includes(o.toy)) { o.play = 0; return false; } o.high = F.blocks.some(b => K.hits(o, o, b, 4)); o.moving = 1; if (dist(o, o.toy) > 14) { o.path = [{ x: o.toy.x, y: o.toy.y }]; go(F, o, o.run * 1.25, dt); } else { o.moving = 0; o.dir += Math.sin(F.t * 9) * dt * 3; } if (o.play <= 0) { o.warm = 0.2; o.think = 0; } return true;
    }

    // Once a step, for floors of this building only.
    function after(run, dt, ev) {
      const F = run.floor; if (F.lift) return; if (ev.some(e => e.type === 'heard' && e.why === 'steps')) more(run, 'heard');
      slide(run, dt, ev); stacks(run, dt, ev); for (const g of foes(F)) if (g.shush && g.dizzy <= 0) g.shush = false;
    }
    return {
      easy: 'l3 l5 l4 l1 l2 l6'.split(' '), hideout: {
        called: 'in the library', parts: { echo: ['echo'], stacks: ['stacks'] },
        how: { vicar: 'Read the lesson aloud', luck: 'Walked under a ladder', wellies: 'Asked for tractor books', crumpet: 'Startled by a page', tom: 'Nodded off at page two' },
        journal: ({ near, level, boss, stunt }) => [
          { id: 'guard-library', name: 'Night librarian', line: 'Paid to be quiet. Furious about it.', know: 'If you can throw, do it early: they hear it from twice as far as anywhere else, and go to look.', was: ['@library'] },
          { id: 'dog-library', name: 'Sausage dog', line: 'Mostly dog. Partly bookmark.', know: 'Keep a shelf between you: it hears better than anybody, but it has to go the long way round.' },
          { id: 'novelist', name: 'Novelist', line: 'Thirty years on chapter one. Then you came along.', know: 'Run when they stop: every few seconds they have an idea, and stand still for a second to write it down.', was: ['$quill'] },
          { id: 'cat', name: 'Library cat', line: 'Weighs the same as an encyclopaedia. The whole set.', know: 'If you can throw, do: it can’t resist, and plays for two seconds. It jumps over furniture without a sound.', was: ['$mouse', '#l4'] },
          { id: 'professor', name: 'Professor', line: 'Awake at last, and has some questions about your footnotes.', know: 'Walk away from the noise: the professor is slow, but every lecture brings guards from half the floor.', was: ['$globe'] },
          { id: 'librarian', name: 'Head Librarian', line: 'Has never raised her voice. Has never needed to.', know: 'Lead a chase past her: one SHHH and the guards freeze for over two seconds. You only stop for a third of one.', was: ['librarian'] },
          { id: 'echo', group: 'traps', from: 1, name: 'Library hush', line: 'So quiet you can hear a guard think. Briefly.', know: 'Tiptoe near guards: every noise counts double here, and so does anything you throw to send them away.', see: (r, F) => r.loc === 'library' && !!F.echo && r.ring > 60 && F.guards.some(g => near(r, g)), was: ['echo', '#l3'] },
          { id: 'slide', group: 'handy', from: 1, name: 'Sliding shelf', line: 'Pull the third book from the left. Or just run at it.', know: 'Run at the one with the lamp when you’re chased: it opens only for you, and shuts on whoever is right behind.', see: (r, F) => F.blocks.some(b => b.slide && b.slide.open > 0.5), was: ['slide', '#l2'] },
          { id: 'stacks', group: 'traps', from: 'floors 4 and 8', name: 'Moving stacks', line: 'The books are alphabetical. The shelves are not.', know: 'Wait for the lamp to stop, then go: a shelf warns you for most of a second, and only one moves at a time.', see: (r, F) => !!F.stacks && level(r, 280, 150), was: ['stacks', '$dictionary', '#l5'] },
          { id: 'worm', group: 'top', from: 10, name: 'Bookworm', line: 'Devours a book a night. Not a figure of speech.', know: 'Stop or tiptoe and it loses you. If you can throw, it goes there instead. When the floor cracks, step away.', see: boss('worm'), was: ['topLibrary', '$lastpage', '#l6'] },
          { id: 'book', group: 'live', from: 2, name: 'Pop-up book', line: 'A real page-turner. Mind your head.', know: 'Step on a page and wait: it throws you over the furniture, and flattens anybody on the other side.', see: stunt('book', (r, S) => near(r, S)) }
        ]
      },
      vane: { pay: 2250, asks: [
        { id: 'overdue', name: 'Most Overdue Book', at: 3, w: 2, ask: 'I borrowed a book from them in 1961, and posted it back last week. If it were to vanish again, so would the fine.', thanks: 'The fine is gone. I’ve finally read it. It’s about being on time.' },
        { id: 'crisps', name: 'Crispest Crisps', at: 4, w: 1, loud: 1.35, tip: 'Your steps are louder while you carry them', ask: 'Somebody once opened a bag of crisps in the reading room. They’re still under guard. They crunch at every step.', thanks: 'Still crisp! I ate one. A window fell out across the road.' },
        { id: 'dotladder', name: 'Dot’s Ladder', at: 5, w: 7, tip: 'It’s very heavy', ask: 'They’ve a ladder that isn’t theirs. It’s Dot’s. She left it there in a hurry, forty years ago. I was at the top of it.', thanks: 'Dot counted the rungs, twice. She says one of them is new, and that it wasn’t me.' }] },
      walks: { librarian: 'the Head Librarian' },
      place, key: 40000, ride: 10, folk: 'librarian', stunt: 'book', at: 'Library', owners, named, ways, ends, jobs, things, seen, tales, barnaby, talk, unfit, stats: { filed: 0, slid: 0, shushed: 0, heard: 0 }, bare: ['slide', 'case'],
      echo: place.echo, floor, late, top, after, stuntAt: lay, stunts: { book }, folks: { librarian: shush }, bosses: { worm }, owner: (run, o, dt, ev) => !!o.whim && o.mode === 'chase' && !(o.pause > 0) && !doing(run, 'fade') && whim(run, o, dt, ev),
      loud: run => run.floor.echo || 1, busy: (F, is) => is('slide') && F.blocks.some(b => b.slide), SHELF, STACK, WORM, HUSH, BOOK
    };
  };
  const B = { id: 'library', join }; if (typeof module !== 'undefined') module.exports = B; (root.Buildings = root.Buildings || []).push(B);
})(globalThis);
