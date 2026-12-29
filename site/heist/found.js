// Gadgets found inside a building. Two are on show on one floor, you take one, and it changes how you play every floor left in the run. Never bought, kept, improved or sold. Rules only. Loaded after moonlight.js.
// Off unless a run says so (run.gadgets, or run.findAt), and then nothing already on a floor moves. Never in the daily or under a harder rule. Found.off: the pictures or words didn't load.
(function (root) {
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core, K = C.kit, { W, H, R, XS, YS, dist, push, rng, clear, route, weight } = C, { angDiff, tip, noise2 } = K;
  const FOUND = {
    zip: { name: 'Zip Line', text: 'Stairs open? Stand still where you came in, and ride to them.', but: 'It won’t hold a bag over 14.' },
    sheet: { name: 'Ghost Sheet', text: 'Creep up behind a guard and they faint for 12 seconds.', but: 'The scream brings others.' },
    cat: { name: 'Alley Cat', text: 'Stand still and she fetches the nearest small thing.', but: 'She mews, and guards come to look.' }
  }, IDS = Object.keys(FOUND);
  const T = { take: 0.5, near: 60, zip: { hold: 0.35, most: 14, secs: 1.4, high: 34, far: 90 }, boo: { near: 46, secs: 12, loud: 90 }, cat: { still: 0.6, most: 3, far: 230, v: 165, mew: 70, grab: 30, tag: 34 } }, SMALL = new Set([...C.ITEMS.map(i => i.kind), 'case', 'gems']);
  const at = run => root.Found.off ? 0 : run.findAt || (run.gadgets === true && !run.daily && !run.rule && rng(run.seed * 1459 + 13)() < 0.6 ? rng(run.seed * 1459 + 13)() < 0.3 ? 3 : 5 : 0);
  const pair = run => { if (run.findPair) return run.findPair; const skip = Math.floor(rng(run.seed * 1483 + 7)() * 3); return IDS.filter((_, i) => i !== skip); };
  const plain = F => !F.lift && !F.show, works = F => !F.lift;

  // Two stands in the open, side by side if there is room, clear of everything else on the floor.
  function show(run) {
    const F = run.floor, q = rng(run.seed * 1499 + F.f * 11), things = [...F.loot, ...F.plinths, ...F.vents, F.cart, F.sw && { x: F.sw.at, y: F.sw.y }, F.panel && { x: F.panel.at, y: F.panel.y }, F.safe, F.folk && F.folk.id === 'wrapper' ? F.folk : null, F.owner].filter(Boolean);
    const spots = [1, 2, 3, 4].flatMap(k => [0, 1, 2].map(c => ({ x: (XS[c] + XS[c + 1]) / 2, y: YS[k], k, c }))).filter(p => clear(F, p, p, R + 3) && !things.some(o => dist(o, p) < 46) && !F.belts.some(b => Math.abs(b.y - p.y) < 30) && dist(p, F.start) > 70), two = [];
    for (const a of spots) for (const b of spots) if (a.c < b.c || (a.c === b.c && a.k < b.k)) two.push([a, b, (a.c === b.c ? 200 : 0) + [a, b].reduce((n, p) => n + F.cams.filter(c => dist(c, p) < 150).length * 120, 0) + dist(a, b) + a.k * 14 + b.k * 14 + q() * 40]); two.sort((a, b) => a[2] - b[2]); if (!two.length) return;
    const ids = pair(run).slice(); if (q() < 0.5) ids.reverse(); F.finds = two[0].slice(0, 2).map((p, i) => ({ id: ids[i], x: p.x, y: p.y, left: T.take, near: false }));
  }
  function fit(run) { // whatever the gadget needs on this floor
    const F = run.floor; if (!works(F)) return;
    if (run.found === 'zip' && F.kind !== 'top' && !F.zip) F.zip = { a: { x: F.start.x, y: F.start.y }, b: { x: F.stairs.x, y: 40 }, left: T.zip.hold, armed: false, used: false, ride: null, heavy: false };
    if (run.found === 'cat' && !F.cat) { const p = { x: run.x + (run.x > W / 2 ? -26 : 26), y: run.y }; push(F, p, 6); F.cat = { ...p, dir: -Math.PI / 2, moving: 0, mode: 'follow', path: [], think: 0, still: 0, item: null, want: null, shy: [] }; }
  }
  function arrive(run) { run.aloft = 0; const a = at(run); if (a && !run.found && (run.f === a || run.f === a + 1) && plain(run.floor)) show(run); fit(run); }
  function finds(run, dt, ev) {
    const F = run.floor; if (!F.finds) return;
    for (const p of F.finds) { const d = dist(p, run), was = p.near; p.near = d < T.near && !F.finds.some(o => o !== p && dist(o, run) < d); if (p.near && !was) ev.push({ type: 'findNear', id: p.id }); if (d < 24 && !run.moving && !run.ride && !run.leap && run.stun <= 0) { if ((p.left -= dt) <= 0) { run.found = p.id; F.finds = null; ev.push({ type: 'find', id: p.id, x: p.x, y: p.y }); fit(run); if (F.cat) Object.assign(F.cat, { x: p.x, y: p.y }); return; } } else p.left = Math.min(T.take, p.left + dt * 2); }
  }
  // ---- the zip line
  const riding = run => !!(run.floor.zip && run.floor.zip.ride !== null);
  function zip(run, dt, ev) {
    const F = run.floor, z = F.zip; if (!z || z.used) return;
    if (z.ride !== null) {
      z.ride = Math.min(1, z.ride + dt / T.zip.secs); const u = z.ride * z.ride * (3 - 2 * z.ride); run.x = z.a.x + (z.b.x - z.a.x) * u; run.y = z.a.y + (z.b.y - z.a.y) * u; run.dir = run.face = run.head = Math.atan2(z.b.y - z.a.y, z.b.x - z.a.x); run.aloft = T.zip.high * Math.min(1, z.ride * 7, (1 - z.ride) * 7); run.grace = Math.max(run.grace, 0.25); run.framed = null; run.hold = 0; run.ring = 0; run.stun = 0; run.belt = false;
      if (z.ride >= 1) { z.ride = null; z.used = true; run.aloft = 0; ev.push({ type: 'zipOff', x: run.x, y: run.y }); } return;
    }
    const d = dist(run, z.a), over = weight(run.load) - T.zip.most; if (d > T.zip.far) z.armed = true; const here = z.armed && F.open && d < 20 && !run.moving && !run.ride && !run.leap && !run.power && !(run.wrapped > 0) && run.stun <= 0;
    if (!here) { z.left = Math.min(T.zip.hold, z.left + dt * 2); z.heavy = false; return; }
    if (over > 0) { if (!z.heavy) ev.push({ type: 'zipHeavy', over }); z.heavy = true; return; } z.heavy = false;
    if ((z.left -= dt) <= 0) { z.ride = 0; run.grace = Math.max(run.grace, 0.25); run.posed = false; ev.push({ type: 'zipOn', x: run.x, y: run.y }); }
  }
  // ---- the ghost sheet
  function sheet(run, dt, ev) {
    const F = run.floor; if (F.boo && (F.boo.t -= dt) <= 0) F.boo = null; for (const g of F.guards) if (g.boo > 0) g.boo = Math.max(0, g.dizzy > 0 ? g.boo - dt : 0);
    if (run.found !== 'sheet' || run.grace > 0 || run.framed || run.posed || run.wrapped > 0 || run.ride || run.leap || run.power) return;
    const g = F.guards.find(g => !g.dog && !g.post && !g.hand && !g.odd && !g.ghost && !g.solid && !(g.pose) && g.mode === 'patrol' && g.dizzy <= 0 && dist(g, run) < T.boo.near && Math.abs(angDiff(Math.atan2(run.y - g.y, run.x - g.x), g.dir)) > 1.75 && clear(F, g, run)); if (!g) return;
    g.dizzy = g.boo = T.boo.secs; g.tough = T.boo.secs + 1; g.alert = 0; const paid = g.picked; g.picked = true; g.path = []; run.stats.fooled++; F.boo = { t: 0.7 }; ev.push({ type: 'boo', g, x: g.x, y: g.y }); if (!paid) tip(run, 0.8, 'boo', ev); noise2(run, { x: g.x, y: g.y }, T.boo.loud, ev, 'boo');
  }
  // ---- the alley cat
  const small = (F, l) => SMALL.has(l.kind) && l.w <= T.cat.most && !l.treasure && !l.prize && !l.bag && !l.big && !l.ride && !l.wired && !l.storm && !l.encore && !l.from && l.lot === undefined && !(l.cool > 0); // l.from: somebody threw it there on purpose
  function cat(run, dt, ev) {
    const F = run.floor, c = F.cat; if (!c) return; if (run.atStairs) { c.lent = null; if (c.item) { const got = { ...c.item, used: true }; run.load.push(got); c.lent = { item: c.item, got }; c.item = null; } return; }
    c.still = run.moving || run.ride || run.leap || run.aloft ? 0 : c.still + dt; c.think -= dt; c.moving = 0;
    const walk = (to, near, v) => { if (dist(c, to) < near) { c.path = []; return true; } if (c.think <= 0 || !c.path.length) { c.think = 0.35; const p = { x: to.x, y: to.y }; push(F, p, R); c.path = route(F, c, p); } let left = v * dt; while (left > 0 && c.path.length) { const p = c.path[0], d = dist(c, p); if (d > 0.5) c.dir += angDiff(Math.atan2(p.y - c.y, p.x - c.x), c.dir) * Math.min(1, dt * 14); if (d <= left) { c.x = p.x; c.y = p.y; c.path.shift(); left -= d; } else { c.x += (p.x - c.x) / d * left; c.y += (p.y - c.y) / d * left; left = 0; } c.moving = 1; } if (F.walls.length) push(F, c, 6); return dist(c, to) < near; };
    if (c.mode === 'follow') {
      const far = dist(c, run); walk(run, T.cat.tag, far > 130 ? 260 : T.cat.v);
      if (c.still > T.cat.still && F.t > 3 && far < 110 && !F.finds) { const l = F.loot.filter(l => small(F, l) && !c.shy.includes(l) && dist(l, run) < T.cat.far).sort((a, b) => dist(a, run) - dist(b, run))[0]; if (l) { c.want = l; c.mode = 'go'; c.think = 0; c.path = []; c.time = 0; ev.push({ type: 'catGo', x: c.x, y: c.y }); } }
    } else if (c.mode === 'go') {
      c.time += dt; if (!F.loot.includes(c.want) || c.time > 6) { c.shy.push(c.want); c.want = null; c.mode = 'follow'; c.still = 0; return; }
      if (walk(c.want, T.cat.grab, T.cat.v)) { F.loot.splice(F.loot.indexOf(c.want), 1); c.item = c.want; c.want = null; c.mode = 'back'; c.think = 0; c.path = []; ev.push({ type: 'catGrab', x: c.x, y: c.y }); noise2(run, { x: c.x, y: c.y }, T.cat.mew, ev, 'cat'); }
    } else if (walk(run, 22, T.cat.v)) { const l = c.item; c.item = null; c.mode = 'follow'; c.still = 0; F.loot.push({ ...l, at: { x: l.x, y: l.y }, ...(root.Heat ? { tug: true } : {}), x: run.x, y: run.y, on: false, cool: 0 }); /* at: where it was stolen, for the detective. tug: her find is not an armful */ ev.push({ type: 'catBack', x: c.x, y: c.y, item: l }); }
  }
  const step = C.step, enter = C.enter, back = C.back, newRun = C.newRun, STILL = { x: 0, y: 0, toss: false, trick: false, power: false };
  C.step = (run, input, dt) => {
    const F = run.floor; if (run.over || run.atStairs || !(F.finds || run.found)) return step(run, input, dt); const up = riding(run); if (up) { run.vented = true; for (const l of F.loot) l.cool = Math.max(l.cool || 0, dt * 2); } const x = run.x, firm = !up && !!F.roll && [...(F.finds || []), ...(F.zip && F.zip.armed && !F.zip.used ? [F.zip.a] : [])].some(p => dist(p, run) < 24); const ev = step(run, up ? STILL : input, dt);
    if (firm && !run.moving && !run.over && !run.atStairs && Math.abs(run.x - x) < 2) run.x = x; // a rolling deck doesn't slide you off a stand or the mat
    if (run.over) return ev; if (up && run.atStairs) { F.zip.ride = null; F.zip.used = true; run.aloft = 0; ev.unshift({ type: 'zipOff', x: run.x, y: run.y }); } if (!run.atStairs) { finds(run, dt, ev); zip(run, dt, ev); sheet(run, dt, ev); } cat(run, dt, ev); return ev;
  };
  C.enter = (run, f, show) => { enter(run, f, show); arrive(run); };
  C.back = run => { const c = run.floor.cat, L = c && c.lent, had = L && run.load.includes(L.got); if (!back(run)) return false; if (L) { c.lent = null; if (had) c.item = L.item; else { c.mode = 'follow'; c.still = 0; } } return true; }; // she still has it in her mouth, unless it was left on the stairs
  C.newRun = (...a) => { const run = newRun(...a); run.found = null; run.aloft = 0; return run; };
  const ok = id => typeof id === 'string' && Object.hasOwn(FOUND, id) ? id : null;
  root.Found = { FOUND, IDS, T, at, pair, arrive, riding, ok }; if (inNode) module.exports = root.Found;
})(globalThis);
