// The Showstopper: some nights the theatre's floor 4 showpiece follows a tune instead of dropping you through trapdoors. Rules only. Loaded after core.js.
// Off unless a run says so (run.grand, set in game.js and kept in the save): Musical.at(run) names the floor, and without it every floor is made exactly as before. Musical.off, set by index.html when a file it needs didn't load, turns it off for the visit.
// The floor keeps its own count of beats. Everything on the stage is worked out from that count, so it plays the same with no sound.
(function (root) {
  const C = typeof require === 'function' && typeof module !== 'undefined' ? require('./core.js') : root.Core, { R, W, H, dist } = C;
  const M = {
    often: 0.4, bpm: 108, encore: 126, intro: 4, bar: 4, phrase: 16, hush: 0.6,
    lamps: [{ y: 400, on: 0 }, { y: 164, on: 2 }], lamp: { x0: 62, x1: 298, r: 20, beats: 1.5, low: 0.35, warn: 1 },
    line: { y: 218, n: 5, gap: 58, r: 11, hop: 0.4, wing: 12, warn: 2 },
    stairs: { y: 334, h: 24, w: 168, left: 52, right: 140, beats: 1.5, warn: 4 },
    out: 12, lift: { x: 180, y: 284, r: 22, down: 8, take: 0.75, warn: 4 }
  };
  const mod = (a, n) => ((a % n) + n) % n, clamp = v => Math.max(0, Math.min(1, v)), ease = u => u * u * (3 - 2 * u);
  // When lamp i swung last, how many times it has swung, and when it swings next. E is the beat the encore starts on, or null.
  const swings = (i, bar, E) => { const own = bar * 4 + M.lamps[i].on, out = [own]; if (E !== null && bar * 4 >= E && mod(bar, 2) === 0) out.push(bar * 4 + 2 - M.lamps[i].on); return out.sort((a, b) => a - b); };
  const extras = (bar, E) => { if (E === null) return 0; let n = 0; for (let b = Math.floor(E / 4); b < bar; b++) if (b % 2 === 0) n++; return n; };
  function lampAt(F, i, beat = F.musical.beat) {
    const { E } = F.musical, L = M.lamp, bar = Math.floor(beat / 4); let last = null, next = null, n = 0;
    if (beat >= 0) { const here = swings(i, bar, E); n = bar + extras(bar, E); for (const s of here) { if (s <= beat) { last = s; n++; } else if (next === null) next = s; } if (last === null && bar > 0) last = swings(i, bar - 1, E).at(-1); }
    if (next === null) next = swings(i, Math.max(0, beat < 0 ? 0 : bar + 1), E)[0];
    const u = last === null ? 1 : clamp((beat - last) / L.beats), way = n % 2 ? 1 : -1, at = -Math.cos(Math.PI * ease(u)) * way, low = u < 1 ? Math.sin(Math.PI * u) : 0, soon = clamp(1 - (next - beat) / L.warn);
    return { i, x: 180 + at * (L.x1 - L.x0) / 2, y: M.lamps[i].y, low, u, way: u < 1 ? way : -way, soon, hits: low > L.low, next };
  }
  function lineAt(F, beat = F.musical.beat) {
    const L = M.line, P = Math.floor(beat / 16), q = beat - P * 16, k = Math.floor(q), long = (L.n - 1) * L.gap, stride = (W + long + 2 * L.wing) / 15.5, hop = ease(clamp((q - k) / L.hop)), at = p => (mod(p, 2) ? -1 : 1);
    const place = (way, far) => Array.from({ length: L.n }, (_, i) => ({ x: way > 0 ? far - L.wing - i * L.gap : W + L.wing + i * L.gap - far, y: L.y, i }));
    const way = at(P), on = beat >= 0, far = on ? (k + hop) * stride : 0, soon = clamp(1 - (16 - q) / L.warn);
    return { way, on, hop: on ? Math.sin(Math.PI * clamp((q - k) / L.hop)) : 0, step: k, dancers: on ? place(way, far) : [], soon: beat < 0 ? clamp(1 + (beat + 1) / L.warn) : soon, next: beat < 0 ? 1 : -way };
  }
  function stairsAt(F, beat = F.musical.beat) {
    const S = M.stairs, P = Math.max(0, Math.floor(beat / 16)), q = beat - P * 16, x = p => mod(p, 2) ? S.right : S.left, from = P ? x(P - 1) : S.left, u = P ? ease(clamp(q / S.beats)) : 1;
    return { x: from + (x(P) - from) * u, y: S.y, w: S.w, h: S.h, moving: u < 1, soon: clamp(1 - (16 - q) / S.warn), to: x(P + 1), way: x(P + 1) > x(P) ? 1 : -1 };
  }
  function liftAt(F, beat = F.musical.beat) {
    const L = M.lift, q = beat < 0 ? 0 : mod(beat, 16), got = F.musical.got; let down = q >= L.down ? clamp((q - L.down) / L.take) : beat >= 16 ? 1 - clamp(q / L.take) : 0; if (got) down = Math.max(down, got.down);
    const lamps = got ? 4 : beat < 0 ? 0 : q < 4 ? 0 : q < 8 ? Math.floor(q) - 3 : q < 12 ? 4 : 15 - Math.floor(q);
    return { x: L.x, y: L.y, r: L.r, down, lamps, open: down >= 0.9, got: !!got };
  }
  const bpmOf = S => S.E !== null && S.beat >= S.E ? M.encore : M.bpm;
  function view(F) { const S = F.musical; if (!S) return null; const b = S.beat; return { beat: b, bpm: bpmOf(S), bar: Math.floor(b / 4), phrase: Math.floor(b / 16), encore: S.E !== null && b >= S.E, waiting: S.E !== null && b < S.E, lamps: [lampAt(F, 0), lampAt(F, 1)], line: lineAt(F), stairs: stairsAt(F), lift: liftAt(F) }; }

  // Turns the theatre's showpiece into this one. F has its walls, doors and way up already; the guards come after.
  function dress(F, loot) {
    F.show = 'musical'; F.traps = null; const top = F.blocks.filter(b => b.row === 0 || b.row === 4), star = F.loot.find(l => l.prize);
    F.blocks = top; F.loot = F.loot.filter(l => l.bag || l === star); star.encore = false; star.x = M.lift.x; star.y = M.lift.y; star.cool = 9;
    F.musical = { beat: -M.intro, E: null, got: null, wait: 0, dizzy: 0 };
    F.blocks.push({ x: M.stairs.left, y: M.stairs.y, w: M.stairs.w, h: M.stairs.h, look: 'mstairs', high: true }, { x: M.lift.x - M.lift.r, y: M.lift.y - M.lift.r, w: M.lift.r * 2, h: M.lift.r * 2, look: 'mlift', high: true });
    loot({ x: M.stairs.left + M.stairs.w / 2, y: M.stairs.y + M.stairs.h - 6, on: true }, 5); loot({ x: 60, y: 284 }, 2); loot({ x: 300, y: 284 }, 1); ways(F);
  }
  const goldOf = F => F.loot.find(l => l.on && l.y === M.stairs.y + M.stairs.h - 6);
  function set(F) { // puts the solid things where the count says they are
    const s = stairsAt(F), l = liftAt(F), a = F.blocks.find(b => b.look === 'mstairs'), b = F.blocks.find(b => b.look === 'mlift'), g = goldOf(F), up = l.r * (1 - l.down);
    a.x = s.x; if (g) g.x = s.x + s.w / 2; if (up > 0.5) { const q = b || { look: 'mlift', high: true }; Object.assign(q, { x: l.x - up, y: l.y - up, w: up * 2, h: up * 2 }); if (!b) F.blocks.push(q); } else if (b) F.blocks.splice(F.blocks.indexOf(b), 1);
    return l;
  }
  // Guards go round the grand stairs and the star's lift, as you must: which corridors are blocked, wherever the stairs are, and both ends of their slide while they are about to move or moving. Whoever is on their way then thinks again.
  function ways(F) {
    const S = F.musical, P = Math.max(0, Math.floor(S.beat / 16)), q = S.beat - P * 16, x = p => p % 2 ? M.stairs.right : M.stairs.left, at = q > 13 ? [x(P), x(P + 1)] : P && q < M.stairs.beats ? [x(P - 1), x(P)] : [x(P)], id = [...new Set(at)].sort().join(); if (S.ways === id) return; S.ways = id;
    const L = M.lift, box = (x, y, w, h) => ({ x, y, w, h, high: true }); F.cut = C.kit.cuts({ ...F, blocks: [...F.blocks.filter(b => b.look !== 'mstairs' && b.look !== 'mlift'), box(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2), ...at.map(x => box(x, M.stairs.y, M.stairs.w, M.stairs.h))] });
    for (const g of F.guards) if (g.path && g.path.length) g.path = C.route(F, g, g.path.at(-1));
  }
  function early(run, input, dt, ev) {
    const F = run.floor, S = F.musical; if (!S) return; const was = S.beat; if (was === -M.intro && !S.begun) { S.begun = true; ev.push({ type: 'mroll' }); }
    S.beat += dt * bpmOf(S) / 60; S.wait -= dt; const b = S.beat, at = n => was < n && b >= n, bar = Math.floor(b / 4);
    if (Math.floor(was / 4) < bar && bar >= 0) { ev.push({ type: 'mbar', bar, phrase: Math.floor(bar / 4) }); if (bar % 4 === 0) { if (bar) ev.push({ type: 'mstairs' }); ev.push({ type: 'mdance', way: lineAt(F).way }); if (bar && !S.got) ev.push({ type: 'mrise' }); } if (bar % 4 === 2 && !S.got) ev.push({ type: 'mbrass' }); }
    if (S.E !== null && at(S.E)) ev.push({ type: 'mencore' });
    for (const i of [0, 1]) { const now = lampAt(F, i), old = lampAt(F, i, was); if (now.u < 1 && (old.u >= 1 || now.u < old.u)) ev.push({ type: 'mswing', i, x: now.x, y: now.y }); }
    const l = set(F); ways(F); const star = F.loot.find(q => q.prize); if (star && !S.got) star.cool = l.open && !run.aloft ? Math.min(star.cool, 0) : 0.1;
  }
  function took(run, l, ev) {
    const F = run.floor, S = F.musical; if (!S || l.kind !== 'star' || !l.prize || S.got) return; S.got = { down: 1 }; F.alarm = true; S.E = (Math.floor((S.beat + 1) / 4) + 1) * 4; F.called = true; F.open = false; F.ride = (S.E - S.beat) / M.bpm * 60 + M.out / M.encore * 60; ev.push({ type: 'encore', musical: true }, { type: 'called' }); C.PLUG.theatre.shout(run, ev);
    for (const g of F.guards) if (g.mode !== 'chase') g.dizzy = Math.max(g.dizzy, 0.7); // the star dazzles them for a moment: a head start
  }
  function after(run, dt, ev) {
    const F = run.floor, S = F.musical; if (!S || run.over) return; const lamps = [lampAt(F, 0), lampAt(F, 1)], L = M.lamp, line = lineAt(F), D = M.line, safe = run.leap || run.power || run.grace > 0;
    for (const o of lamps) if (o.hits) {
      if (!safe && S.wait <= 0 && dist(o, run) < L.r + R * 0.6) { C.PLUG.theatre.knock(run, ev, 'mlamp', o); return; }
      for (const g of F.guards) if (g.dizzy <= 0 && g.tough <= 0 && dist(o, g) < L.r + R * 0.6) { g.dizzy = 2.6; g.tough = 5; if (g.mode === 'chase') run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, lamp: true }); }
    }
    if (!safe && S.wait <= 0) for (const d of line.dancers) if (dist(d, run) < D.r + R * 0.8) {
      const up = run.y < d.y ? -1 : 1; S.wait = 1.1; run.stun = 0.35; run.x += line.way * 10; run.y = d.y + up * 34; C.push(F, run, R); ev.push({ type: 'mtwirl', x: d.x, y: d.y, i: d.i }); C.PLUG.theatre.fuss(run, ev); break;
    }
  }
  // The kit core.js lends to buildings (knock, noise2) is only handed out in join(), so this floor brings its own two short ones.
  function noise(run, r, ev) { for (const g of run.floor.guards) if (g.dizzy <= 0 && dist(g, run) < r && g.mode !== 'chase') { g.mode = 'look'; g.why = 'thud'; g.busy = 0; g.wait = 1.1; g.path = C.route(run.floor, g, { x: run.x, y: run.y }); ev.push({ type: 'heard', g, why: 'crash' }); } }
  function knock(run, ev, type, at) {
    const F = run.floor; C.kit.crack(run, ev); run.stun = 0.9; run.grace = Math.max(run.grace, 1.2); const pick = () => run.load.findLastIndex(l => l.kind !== 'coins' && !l.prize), lost = []; for (let k = pick(); k >= 0 && lost.length < 2; k = pick()) lost.push(...run.load.splice(k, 1)); if (!lost.length) { const k = run.load.findLastIndex(l => l.prize); if (k >= 0) lost.push(...run.load.splice(k, 1)); } // two things, or the star when there is nothing else
    run.y = at.y + (run.y < at.y ? -1 : 1) * (M.lamp.r + R + 6); C.push(F, run, R);
    for (const [i, l] of lost.entries()) { const q = { x: run.x + (lost.length > 1 ? i * 44 - 22 : 0), y: Math.min(H - 12, run.y + 24) }; C.push(F, q, 10); F.loot.push({ ...l, ...q, on: false, from: { x: run.x, y: run.y }, cool: 0.9 }); } ev.push({ type, x: at.x, y: at.y, lost: lost.length }); noise(run, 220, ev);
  }
  const loud = run => run.floor.musical ? M.hush : 1, hooks = { bare: ['mstairs', 'mlift'], floor(F, seed, loot) { if (armed && F.kind === 'show') dress(F, loot); }, early, took, after, loud, knock, shout: (run, ev) => noise(run, 600, ev), fuss: (run, ev) => noise(run, 120, ev) };
  // Whatever lists the buildings that have files of their own must not find the theatre among them, so the hooks can be looked up but never listed.
  Object.defineProperty(C.PLUG, 'theatre', { value: hooks, enumerable: false, configurable: true, writable: true });
  // Which floor of a run follows the tune, if any. Never in the daily or under a harder rule.
  let armed = false; const at = run => api.off ? 0 : run.grandAt || (run.grand === true && run.loc === 'theatre' && !run.daily && !run.rule && C.rng(run.seed * 2131 + 57)() < M.often ? 4 : 0), wants = (run, f, show) => show === true && run.loc === 'theatre' && at(run) === f;
  const peek = C.peek, enter = C.enter, arm = (on, f) => { armed = on; try { return f(); } finally { armed = false; } };
  C.peek = (run, f, show) => arm(wants(run, f, show), () => peek(run, f, show)); C.enter = (run, f, show) => arm(wants(run, f, show), () => enter(run, f, show));
  C.LOCATIONS.theatre.names.musical = 'The Showstopper';
  const api = { M, at, view, lampAt, lineAt, stairsAt, liftAt, dress, set }; root.Musical = api; if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
