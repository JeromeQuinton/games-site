// Tougher heists and better gadgets. Rules only, no drawing. Loaded after core.js.
// Off unless a run says so: run.perk.sec is the building's security level (1 is the game as it was) and run.perk.up says which gadgets are improved. Without either, every floor and every step is exactly as before.
(function (root) {
  const inNode = typeof require === 'function' && typeof module !== 'undefined', C = inNode ? require('./core.js') : root.Core, { XS, YS, W, dist, rng, doing, foes } = C, { angDiff, corners, makeGuard, place, money, hear, noise2, has } = C.kit;

  // What each level does to a floor. keen: how long a guard needs to be sure of you. ears: how far your steps carry. worth: what loot is worth. at: what a building does differently.
  const LEVELS = [null,
    { name: 'Normal watch', line: 'The building as you know it.' },
    { name: 'Double watch', line: 'Guards look out for each other. Knock one down and another comes to check.', see: 1.12, run: 1.04, walk: 1.1, keen: 0.9, ears: 1.1, worth: 1.35, at: { hotel: { worth: 1.6 }, museum: { worth: 1.7 }, ship: { see: 1.25 }, theatre: { worth: 1.75 }, palace: { worth: 1.5 }, library: { see: 1.04, keen: 0.96, ears: 1.04, walk: 1.05, worth: 1.6 }, studio: { see: 1.22, worth: 1.3 } } },
    { name: 'The detective', line: 'A detective walks to wherever you last stole something.', see: 1.12, run: 1.04, walk: 1.1, keen: 0.9, ears: 1.1, worth: 1.95, sleuth: true, at: { ship: { see: 1.25, worth: 1.8 }, theatre: { worth: 2.3 }, wedding: { line: 'A detective walks to wherever you last stole something, and has read the guest list.' }, library: { see: 1, keen: 1, ears: 1, walk: 1, run: 1, worth: 2.4 }, studio: { see: 1.22, worth: 1.7 } } }
  ], OPEN = 5, TOP = LEVELS.length - 1, TUNED = ['hotel', 'museum', 'factory', 'ship', 'theatre', 'palace', 'wedding', 'library', 'studio']; // only these buildings offer level 2 and 3
  // Improving a gadget, and the two specials to choose from. Both can be owned; one is fitted.
  const GEAR = {
    gloves: { price: 3000, better: 'Reach a quarter further.', picks: [{ name: 'Light fingers', text: 'Pick a guard’s pocket from the side as well as from behind.' }, { name: 'Armful', text: 'Grab one thing and everything close to it comes too. It’s noisy.' }] },
    slippers: { price: 4000, better: 'Your steps are nearly half as loud.', picks: [{ name: 'Tiptoe', text: 'Walk slowly and you make no sound at all.' }, { name: 'Vanishing act', text: 'Shake off a chase and your steps are silent for four seconds.' }] },
    lockpick: { price: 5000, better: 'Alarm boxes clear the moment you touch them.', picks: [{ name: 'Lights out', text: 'Clear an alarm box and every torch goes out for five seconds.' }, { name: 'False alarm', text: 'Clear an alarm box and every guard runs to the wrong door.' }] },
    straps: { price: 6000, better: 'Heavy loot hardly slows you at all.', picks: [{ name: 'Battering ram', text: 'Once a floor, run into a guard with a heavy bag and flatten them.' }, { name: 'Big throw', text: 'Loot you throw stuns everyone near where it lands.' }] }
  }, SPECIAL = 15000;
  // Ranks 5 and 6 count only what a thief banks at level 2 or above. 5: the move charges faster. 6: a second way to do the move, to choose between heists.
  const FAME = [30000, 80000], QUICK = 1.4, AHEAD = name => [`${name} charges much faster`, `A second way to do ${name}`];
  const ALT = {
    glide: { name: 'Dive Bomb', secs: 1, text: 'Flatten every guard you fly into. You don’t snatch loot on the way.' },
    fade: { name: 'Long Vanish', secs: 1.8, text: 'It lasts nearly twice as long, but ends the moment you take something.' },
    light: { name: 'Big Scoop', secs: 0.6, text: 'Loot jumps in from almost twice as far, but it’s over much sooner.' },
    bow: { name: 'Grand Finale', secs: 0.5, text: 'The whole floor stops to clap, however far away, for half as long.' },
    zoom: { name: 'Bowling Night', secs: 0.6, text: 'A shorter dash, but everyone you bowl over adds another second.' },
    tea: { name: 'Strong Brew', secs: 0.6, text: 'The pot runs dry sooner, then everyone who came for a cup nods off.' },
    swap: { name: 'Full Deck', secs: 0.6, text: 'Cards hit people from much further away, but your double soon falls apart.' }
  };
  const T = { bowl: 1, nap: 4, cup: 46, tug: 76, grabNoise: 150, tiptoe: 0.62, hush: 4, out: 5, ram: 10, blast: 78, mate: 330, clue: 1.5, search: 2.4, far: 5, eyes: 0.8, stroll: 0.82, jog: 0.88 };


  const up = (run, id) => has(run, id) && (run.perk.up || {})[id] || null, better = (run, id) => !!up(run, id), fitted = (run, id, k) => { const u = up(run, id); return !!u && u.pick === k; };
  const rules = (n, loc) => { const x = LEVELS[n], at = x && x.at && x.at[loc]; return at ? { ...x, ...at } : x || null; }, level = run => run.perk.sec > 1 ? rules(run.perk.sec, run.loc) : null;
  const alt = (run, id) => run.perk.alt === true && run.perk.move === id, secs = run => alt(run, run.perk.move) ? ALT[run.perk.move].secs : 1;
  const harden = (g, x) => { g.see *= x.see; g.run *= x.run; g.walk *= x.walk; };

  // The alarm box that a chase leaves behind is on every ordinary floor from level 2, so the Lockpick always has something to do.
  function box(F, q) {
    if (F.panel) return; const free = [1, 2, 3].flatMap(r => [0, 3].map(c => ({ x: c ? W - 5 : 5, y: (YS[r] + YS[r + 1]) / 2, at: XS[c] }))).filter(p => !F.plinths.some(l => dist(l, p) < 40) && !F.cams.some(c => dist(c, p) < 40) && !(F.sw && dist(F.sw, p) < 40) && !F.vents.some(v => dist(v, p) < 40) && !(F.safe && dist(F.safe, p) < 50));
    if (free.length) F.panel = { ...free[Math.floor(q() * free.length)], left: 1.2, done: false };
  }
  function detective(F, q) {
    const rt = corners(0, 3, 2, 4); if (q() < 0.5) rt.reverse(); const at = [0, 1, 2, 3].sort((a, b) => dist(rt[b], F.start) - dist(rt[a], F.start))[Math.floor(q() * 2)], g = makeGuard(F.f, rt, at, false, rt[at].x, rt[at].y); g.type = 'sleuth'; g.see *= T.eyes; g.walk *= T.stroll; g.run *= T.jog; place(g); F.guards.push(g);
  }
  // Every change to a floor uses chance of its own, so the floor underneath stays the one that number always made.
  function floor(F, run) {
    const x = level(run); if (!x || F.lift) return F; const q = rng(run.seed * 911 + F.f * 53);
    if (F.f > 1 && !F.show && !F.moon) { box(F, q); if (x.sleuth && !F.snug) detective(F, q); }
    for (const g of F.guards) harden(g, x); for (const o of [F.owner, ...F.mob]) if (o) o.run *= x.run;
    F.keen = x.keen; F.creak = (F.creak ?? 1) * x.ears; F.worth = (F.worth || 1) * x.worth; for (const l of F.loot) if (l.kind !== 'bag') l.v = money(l.v * x.worth); for (const g of F.guards) if (g.jewels) g.jewels = money(g.jewels * x.worth); if (F.folk && F.folk.v) F.folk.v = money(F.folk.v * x.worth);
    F.sec = run.perk.sec; return F;
  }
  const late = (run, g) => { const x = level(run); if (x) harden(g, x); };

  // Battering ram: only head first, only with a heavy bag, once a floor.
  function nab(run, ev, by) {
    const F = run.floor; if (!fitted(run, 'straps', 1) || F.rammed || by.soft || by.hand || !F.guards.includes(by) || run.moving < 0.7 || C.weight(run.load) < T.ram || Math.abs(angDiff(Math.atan2(by.y - run.y, by.x - run.x), run.dir)) > 1.25) return false;
    F.rammed = true; by.dizzy = 2.6; by.tough = 5; run.grace = Math.max(run.grace, 0.5); run.stats.fooled++; run.stats.bonks++; ev.push({ type: 'bonk', g: by, x: by.x, y: by.y, ram: true }); return true;
  }
  const loose = (F, l) => !l.treasure && !l.prize && !l.big && !l.ride && !l.wired && !l.storm && !l.encore && l.kind !== 'bag' && l.kind !== 'coins' && !(l.cool > 0);
  function after(run, dt, ev) {
    const F = run.floor, x = level(run), said = ev.slice(); if (F.out > 0) F.out -= dt; if (run.softly > 0) run.softly -= dt;
    if (fitted(run, 'slippers', 2)) { if (F.fled && !run.hunted) { run.softly = T.hush; ev.push({ type: 'softly' }); } F.fled = run.hunted; }
    if (alt(run, 'tea')) { if (F.tea) F.pot = { x: F.tea.x, y: F.tea.y }; else if (F.pot) { for (const g of foes(F)) if (g.dizzy <= 0 && dist(g, F.pot) < T.cup) { g.dizzy = T.nap; g.tough = T.nap + 1; run.stats.fooled++; ev.push({ type: 'nap', g, x: g.x, y: g.y }); } F.pot = null; } }
    if (doing(run, 'zoom') && alt(run, 'zoom')) for (const e of said) if (e.type === 'bonk' && e.bowl) run.power.left = Math.min(run.power.secs * 2, run.power.left + T.bowl);
    if (doing(run, 'fade') && alt(run, 'fade') && said.some(e => e.type === 'take')) run.power.left = 0;
    for (const e of said) {
      if (e.type === 'take') {
        const l = e.item; if (x && x.sleuth) F.clue = { x: (l.at || l).x, y: (l.at || l).y, wait: T.clue, on: true };
        if (fitted(run, 'gloves', 2) && !l.tug && loose(F, l)) { const near = F.loot.filter(o => loose(F, o) && dist(o, l) < T.tug); for (const o of near) o.tug = true; if (near.length) { ev.push({ type: 'armful', k: near.length + 1, x: l.x, y: l.y }); noise2(run, run, T.grabNoise, ev, 'steps'); } } delete l.tug; delete l.at;
      }
      if (e.type === 'throw' && fitted(run, 'straps', 2)) { let k = 0; for (const g of F.guards) if (g.type !== 'chief' && !g.solid && g.mode !== 'sleep' && g.dizzy <= 0 && g.tough <= 0 && dist(g, e) < T.blast) { g.dizzy = 1.8; g.tough = 5; k++; } ev.push({ type: 'blast', x: e.x, y: e.y, r: T.blast, k }); }
      if (e.type === 'panel') {
        if (fitted(run, 'lockpick', 1)) { F.out = T.out; for (const g of F.guards) if (!g.dog && g.mode === 'chase') { g.mode = 'look'; g.busy = 0; g.wait = 1.2; g.alert = 0; } ev.push({ type: 'lightsout' }); }
        if (fitted(run, 'lockpick', 2)) { for (const g of F.guards) if (g.mode !== 'sleep' && g.dizzy <= 0) { if (g.mode === 'chase') { g.mode = 'look'; g.alert = 0; } hear(F, g, F.start, ev, 'decoy'); g.think = 1.2; g.wait = 2; } ev.push({ type: 'falsealarm' }); }
      }
    }
    if (!x || !F.sec) return; // the lift's odd rooms are as they always were
    // Double watch: whoever is nearest leaves their round to look after a guard who has just gone down.
    for (const g of F.guards) {
      if (!(g.dizzy > 1) || g.clap) { if (g.dizzy <= 0) g.down = false; continue; } if (g.down) continue; g.down = true;
      const mate = F.guards.filter(o => o !== g && !o.dog && o.dizzy <= 0 && !(o.type === 'sleuth' && F.clue && F.clue.on) && (o.mode === 'patrol' || o.mode === 'look') && dist(o, g) < T.mate).sort((a, b) => dist(a, g) - dist(b, g))[0]; if (mate) { hear(F, mate, { x: g.x, y: g.y }, ev, 'mate'); ev.push({ type: 'mate', g: mate, of: g }); }
    }
    // The detective gets a moment to notice, then walks to the last place something went. The spot is marked on the floor, so you always know where they are going.
    const c = F.clue; if (c && c.on) { const s = F.guards.find(g => g.type === 'sleuth'); if (!s) c.on = false; else if (c.wait > 0) c.wait -= dt; else if (!c.sent) { if (s.dizzy <= 0 && s.mode !== 'chase') { c.sent = true; const by = { x: c.x, y: c.y }; C.push(F, by, C.R); /* beside the furniture it stood on, not in it */ hear(F, s, by, ev, 'clue'); s.wait = T.search; s.busy = -T.far; if (!c.told) ev.push({ type: 'clue', g: s, x: c.x, y: c.y }); c.told = true; } } else if (s.mode === 'look' && s.why === 'clue' && s.dizzy > 0) c.sent = false; else if (s.mode === 'patrol' || s.mode === 'look' && s.why !== 'clue') c.on = false; }
  }
  // A wedding guest's disguise fools everyone but the detective, who has seen the guest list. Every other way of hiding still works on them.
  const wise = (run, g) => g.type === 'sleuth' && !!(run.floor.guest && run.floor.guest.on) && !(run.posed || run.crowd || run.wrapped > 0 || run.framed);
  Object.assign(C.HOOK, { floor, late, nab, after, better, fitted, alt, secs, tiptoe: (run, m) => m <= T.tiptoe && fitted(run, 'slippers', 1), wise });

  // ---- the save. gear: which gadgets are improved, which specials are owned and which one is fitted. sec: how far each building's security has been opened, and the level chosen.
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, whole = (v, lo, hi) => Number.isInteger(v) && v >= lo ? Math.min(v, hi) : lo;
  // fame: what each thief has banked at level 2 or above. ways: the thieves set to the second way of doing their move.
  function load(old) {
    const g = obj(old && old.gear), s = obj(old && old.sec), gear = {}, sec = {};
    for (const id in GEAR) if (Object.hasOwn(g, id) && obj(g[id]).better === true) { const own = [1, 2].filter(k => Array.isArray(g[id].own) && g[id].own.includes(k)); gear[id] = { better: true, own, pick: own.includes(g[id].pick) ? g[id].pick : 0 }; }
    for (const k of Object.keys(s).slice(0, 40)) if (/^[a-z]{1,31}$/.test(k)) { const top = whole(obj(s[k]).top, 1, TOP); if (top > 1) sec[k] = { top, on: Math.min(top, whole(s[k].on, 1, TOP)) }; }
    const f = obj(old && old.fame), fame = {}, ways = []; for (const t of C.THIEVES) { const v = Object.hasOwn(f, t.id) ? f[t.id] : 0; if (Number.isFinite(v) && v > 0) fame[t.id] = Math.round(v); if (Array.isArray(old && old.ways) && old.ways.includes(t.id)) ways.push(t.id); }
    return { gear, sec, fame, ways };
  }
  const topOf = (save, loc) => TUNED.includes(loc) && save.sec[loc] ? save.sec[loc].top : 1, onOf = (save, loc) => TUNED.includes(loc) && save.sec[loc] ? save.sec[loc].on : 1, set = (save, loc, on) => { if (on >= 1 && on <= topOf(save, loc) && save.sec[loc]) save.sec[loc].on = on; };
  // What a run is given. At level 1 with nothing improved it is handed back untouched.
  function perk(p, save, sec, t, k = 1) { if (k > 4) p = { ...p, quick: QUICK, ...(k > 5 && t && save.ways.includes(t.id) ? { alt: true } : {}) }; const ups = {}; for (const id in save.gear) if (save.gear[id].better) ups[id] = { pick: save.gear[id].pick }; return { ...p, ...(Object.keys(ups).length ? { up: ups } : {}), ...(sec > 1 && LEVELS[sec] ? { sec } : {}) }; }
  const known = save => Object.keys(save.sec).length > 0, fameOf = (save, id) => save.fame[id] || 0, rank = (save, id, k) => k < 4 ? k : 4 + FAME.filter(v => fameOf(save, id) >= v).length;
  const famed = (save, id, run, v) => { if (level(run) && !run.daily && v > 0) save.fame[id] = fameOf(save, id) + Math.round(v); };
  const move = (save, t, m) => rank(save, t.id, C.rankOf(save.rep[t.id])) > 5 && save.ways.includes(t.id) ? { ...m, ...ALT[t.move] } : m, way = (save, id, on) => { save.ways = save.ways.filter(k => k !== id); if (on) save.ways.push(id); };
  // What to save for once every gadget and key is owned: improvements, cheapest first, then specials. Each gadget once.
  const want = (save, tools) => save.runs < 4 || Object.keys(tools).some(k => !save.tools.includes(k)) || Object.keys(C.LOCATIONS).some(k => !save.keys.includes(k)) ? [] : Object.keys(GEAR).flatMap(id => { const g = save.gear[id], name = tools[id].name; return !g ? [{ id, gear: 1, label: `Better ${name}`, name: `better ${name}`, price: GEAR[id].price }] : g.own.length < 2 ? [{ id, gear: 2, label: `${name} special`, name: `a special for the ${name}`, price: SPECIAL }] : []; }).sort((a, b) => a.price - b.price);
  // A getaway from floor 5 or higher, at the highest level open, opens the next one.
  function opened(save, run, how) { const loc = run.loc, top = topOf(save, loc); if (!TUNED.includes(loc) || save.runs < 4 || how !== 'banked' || run.daily || run.f < OPEN || top >= TOP || (run.perk.sec || 1) < top) return 0; save.sec[loc] = { top: top + 1, on: onOf(save, loc) }; return top + 1; }
  function buy(save, id, k) { // k 0: improve it. k 1 or 2: a special, which is fitted at once.
    const G = GEAR[id], g = save.gear[id], price = k ? SPECIAL : G && G.price; if (!G || !save.tools.includes(id) || save.cash < price || (k ? !g || g.own.includes(k) || !G.picks[k - 1] : g)) return false;
    save.cash -= price; if (k) { g.own.push(k); g.own.sort(); g.pick = k; } else save.gear[id] = { better: true, own: [], pick: 0 }; return true;
  }
  const api = { LEVELS, TUNED, rules, GEAR, SPECIAL, T, OPEN, TOP, load, perk, topOf, onOf, set, opened, buy, level, FAME, ALT, AHEAD, known, fameOf, rank, famed, move, way, want };
  if (inNode) module.exports = api; root.Heat = api;
})(globalThis);
