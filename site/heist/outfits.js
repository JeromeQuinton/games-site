// Outfits: looks only. No rule may read what a thief is wearing. The drawings are in costumes-a.js to costumes-d.js.
((root) => {
  // An outfit: { who, dye, under, over }. dye swaps the thief's own paint, '#rrggbb' to another colour or to 'none' (left out).
  // under(g, q) paints behind the thief and over(g, q) in front, both moving with the body: 0,0 is the feet, facing right.
  // q: s side, u from behind, d from the front, a step, m moving, f flutter, c where the face looks, hold a full sack, t time, ph step angle.
  const LOOKS = {}, add = more => Object.assign(LOOKS, more), CLEAR = 'rgba(0,0,0,0)';
  const mix = (map, c) => { if (typeof c !== 'string' || c[0] !== '#') return c; const k = map[c.slice(0, 7).toLowerCase()]; return k === undefined ? c : k === 'none' ? CLEAR : k + c.slice(7); };
  // Repaints whatever is drawn on this canvas until the returned function is called.
  function dye(g, map) {
    if (!map) return () => {};
    for (const k of ['fillStyle', 'strokeStyle']) { let at = Object.getPrototypeOf(g); while (at && !Object.getOwnPropertyDescriptor(at, k)) at = Object.getPrototypeOf(at); const own = Object.getOwnPropertyDescriptor(at, k); Object.defineProperty(g, k, { configurable: true, get() { return own.get.call(g); }, set(c) { own.set.call(g, mix(map, c)); } }); }
    for (const k of ['createLinearGradient', 'createRadialGradient']) { const make = g[k]; Object.defineProperty(g, k, { configurable: true, value: (...z) => { const q = make.apply(g, z), stop = q.addColorStop; q.addColorStop = (p, c) => stop.call(q, p, mix(map, c)); return q; } }); }
    return () => { for (const k of ['fillStyle', 'strokeStyle', 'createLinearGradient', 'createRadialGradient']) delete g[k]; };
  }
  // Called round the body by cast.js and deco.js. The sack stays outside, so it always looks the same.
  function on(g, id, q) { const L = LOOKS[id]; if (!L) return null; if (L.under) { g.save(); L.under(g, q); g.restore(); } const bare = dye(g, L.dye); return () => { bare(); if (L.over) { g.save(); L.over(g, q); g.restore(); } }; }
  const worn = {}; // who: outfit
  // ---- the wardrobe: three for each thief, easy first, and a fourth for some. won: asked once, when a run that isn't a daily one is banked. A thief with none here has no clothes row.
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), has = (r, ...kinds) => r.load.some(i => kinds.includes(i.kind)), floors = r => r.took ? r.took.length : C.robbed(r), at = (r, loc, k) => r.loc === loc && floors(r) >= k; // a floor counts once something was taken there, the same as on the street
  const WARDROBE = [
    { id: 'seagull', who: 'magpie', name: 'Seagull', goal: 'Pick two pockets in one run', won: r => r.stats.pockets >= 2, note: 'Mine. Mine. Mine.' },
    { id: 'flamingo', who: 'magpie', name: 'Flamingo', goal: 'Fool a guard by posing', won: r => r.stats.posed >= 1, note: 'Stands on one leg. Nobody dares ask why.' },
    { id: 'goose', who: 'magpie', name: 'Golden Goose', goal: 'Bring home five gold bars', won: r => r.load.filter(i => i.kind === 'gold').length >= 5, note: 'The egg isn’t for sharing.' },
    { id: 'pyjamas', who: 'velvet', name: 'Cat’s Pyjamas', goal: 'Rob two floors. Nobody chases you, nobody wakes', won: r => floors(r) >= 2 && !r.stats.chased && !r.stats.woken, note: 'Dressed for work and for bed.' },
    { id: 'filmstar', who: 'velvet', name: 'Film Star', goal: 'Escape two people chasing you at once', won: r => r.stats.crowd >= 2, note: 'Fans. They follow one everywhere.' },
    { id: 'opera', who: 'velvet', name: 'Opera Night', goal: 'Leave the Royal Theatre with 10,000', won: r => r.loc === 'theatre' && C.value(r.load) >= 10000, note: 'Leaving early is terribly rude. Leaving rich is not.' },
    { id: 'dino', who: 'pocket', name: 'Small Dinosaur', goal: 'Rob three floors of the Night Museum', won: r => at(r, 'museum', 3), note: 'The label says ‘Do not touch’. Quite right.' },
    { id: 'bee', who: 'pocket', name: 'Bumblebee', goal: 'Leap over furniture six times in one run', won: r => r.stats.leaps >= 6, note: 'Too heavy to fly. Nobody has mentioned it.' },
    { id: 'astronaut', who: 'pocket', name: 'Astronaut', goal: 'Reach the top floor and get out', won: r => C.isTop(r.f), note: 'One small step. They’re all small steps.' },
    { id: 'holiday', who: 'dapper', name: 'On Holiday', goal: 'Rob three floors of the Grand Hotel', won: r => at(r, 'hotel', 3), note: 'Socks and sandals. The real crime.' },
    { id: 'jester', who: 'dapper', name: 'Court Jester', goal: 'Fool or flatten people five times in one run', won: r => r.stats.fooled + r.stats.posed + r.stats.swept >= 5, note: 'The bells are not ideal for burglary.' },
    { id: 'pirate', who: 'dapper', name: 'Pirate', goal: 'Steal the ghost pirate’s goblet, no guard chasing you', won: r => has(r, 'goblet') && !r.stats.chased, note: 'The parrot is wooden. So is the acting.' },
    { id: 'hotdog', who: 'biscuit', name: 'Hot Dog', goal: 'Bring home something to eat', won: r => has(r, 'cheese', 'honey', 'jelly', 'sandwich', 'cake', 'gateau', 'crisps'), note: 'Has been trying to eat it all evening.' },
    { id: 'sheep', who: 'biscuit', name: 'Sheep', goal: 'Rob four floors without waking anybody', won: r => floors(r) >= 4 && !r.stats.woken, note: 'Baa. Sorry. Woof.' },
    { id: 'constable', who: 'biscuit', name: 'Constable Biscuit', goal: 'Be chased four times and still get out', won: r => r.stats.chased >= 4, note: 'Investigating himself. No leads. Hates leads.' },
    { id: 'rock', who: 'nan', name: 'Rock and Roll Nan', goal: 'Wake two people up and still get out', won: r => r.stats.woken >= 2, note: 'Turn it down? She can’t hear you, dear.' },
    { id: 'scuba', who: 'nan', name: 'Scuba Nan', goal: 'Get knocked over on the Moonlight Liner, then get out', won: r => r.loc === 'ship' && r.stats.splash > 0, note: 'Never go below deck without a snorkel, dear.' },
    { id: 'super', who: 'nan', name: 'Super Nan', goal: 'Rob eight floors in one run', won: r => floors(r) >= 8, note: 'Knitted the cape herself. Mind the draught.' },
    { id: 'rabbit', who: 'flourish', name: 'The Rabbit', goal: 'Slip out of three floors unseen', won: r => r.stats.unseen >= 3, note: 'Pulled themself out of the hat. Took a bow.' },
    { id: 'genie', who: 'flourish', name: 'Genie', goal: 'Ride a trolley and still get out', won: r => r.stats.rides >= 1, note: 'The flying carpet is at the cleaner’s.' },
    { id: 'disco', who: 'flourish', name: 'Mirror Ball', goal: 'Get out with 9,000. Nobody chases you', won: r => C.value(r.load) >= 9000 && !r.stats.chased, note: 'Dressed to avoid attention. Has misunderstood.' },
    // One building's own: at says which, and the wardrobe keeps it back until somebody has been inside.
    { id: 'king', at: 'palace', who: 'dapper', name: 'King of Hearts', goal: 'Get announced by trumpet at the Royal Palace', won: r => r.loc === 'palace' && r.stats.announced >= 1, note: 'Never bluffs. It’s written all over him.' },
    { id: 'flowers', at: 'wedding', who: 'biscuit', name: 'Flower Dog', goal: 'Get two people to pose for a photo at the Grand Wedding', won: r => r.loc === 'wedding' && r.stats.smiled >= 2, note: 'Asked to throw petals. Has eaten the petals.' },
    { id: 'owl', at: 'library', who: 'magpie', name: 'Wise Owl', goal: 'Shut a chaser in a sliding shelf at the Grand Library', won: r => r.loc === 'library' && r.stats.filed >= 1, note: 'Too-whit. To who? To me.' },
    { id: 'box', at: 'studio', who: 'pocket', name: 'Television', goal: 'Set off the clapperboard at the Television Studio', won: r => r.loc === 'studio' && r.stats.cues >= 1, note: 'Used to be a box. The remote is also a box.' }
  ], byId = id => WARDROBE.find(o => o.id === id);
  // Only what has been drawn is ever offered, so a missing picture is a missing row and not an empty box.
  const drawn = o => !!LOOKS[o.id] && LOOKS[o.id].who === o.who, of = who => WARDROBE.filter(o => o.who === who && drawn(o));
  // A run was banked: adds what it earned to robes and returns it.
  const earn = (robes, run, who) => { const got = of(who).filter(o => !robes.includes(o.id) && o.won(run)); robes.push(...got.map(o => o.id)); return got; };
  // Saved progress: robes [earned], wear { thief: outfit }. Anything missing, unknown, not earned or not theirs is dropped, and plain clothes go back on.
  function load(old) { const robes = old && Array.isArray(old.robes) ? WARDROBE.map(o => o.id).filter(id => old.robes.includes(id)) : [], W = old && old.wear && typeof old.wear === 'object' ? old.wear : {}, wear = {}; for (const id of robes) { const o = byId(id); if (Object.hasOwn(W, o.who) && W[o.who] === id) wear[o.who] = id; } return { robes, wear }; }
  const put = wear => { for (const k in worn) delete worn[k]; Object.assign(worn, wear); };
  let home = false;
  const dressed = (id, o) => { const k = o.wear === undefined ? home ? '' : worn[id] : o.wear, L = LOOKS[k]; if (L && L.who === id) return o.wear === k ? o : { ...o, wear: k }; if (o.wear === undefined) return o; const q = { ...o }; delete q.wear; return q; };
  function dress(Sprites, Deco) { const thief = Sprites.thief, stand = Deco.stand; Sprites.thief = (g, id, o) => thief(g, id, dressed(id, o)); Deco.stand = (g, key, o) => stand(g, key, dressed(o.who, o));
    const H = root.Den;
    // In the parlour they're off duty: sitting and lying bodies are drawn there in their own clothes, so everybody wears theirs.
    if (H) { const parlour = H.parlour; H.parlour = (...q) => { home = true; try { parlour(...q); } finally { home = false; } }; }
  }
  // What an outfit makes of one of a thief's own colours, for the wings and sleeves that are drawn outside the body.
  const tint = (who, c, plain = c) => { const L = LOOKS[worn[who]], k = L && L.who === who && L.dye && L.dye[c]; return k && k !== 'none' ? k : plain; };
  const api = { LOOKS, add, on, dress, tint, worn, WARDROBE, byId, of, earn, load, put }; if (typeof module !== 'undefined') module.exports = api; root.Outfits = api;
})(globalThis);
