// What the hideout remembers: thieves who keep losing their bags, and the player's own worst moments. Rules only, no drawing and no storage.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), num = v => Number.isFinite(v) && v > 0 ? v : 0;

  // ---- five computer-made thieves who come back. Bring out a bag that one of them lost and they write to you. The fourth letter comes with a present.
  const FULL = 4, PALS = [
    { id: 'vicar', name: 'The Vicar', line: 'Stealing for the church roof', gift: 'bell', thing: 'the cracked church bell',
      how: { hotel: 'Blessed the minibar', museum: 'Preached to a mummy', factory: 'Christened a teddy', ship: 'Blessed the lifeboats', theatre: 'Joined the choir' },
      notes: ['Bless you for the bag. It was for the church roof. The roof doesn’t know where the money comes from.', 'You again! And my bag again! The roof now has eleven tiles. It needs four hundred.', 'I told everyone I’d been fundraising. They clapped. I have never felt so guilty, or so warm.', 'The roof is finished! Please take the old bell. It’s cracked, but then so am I.'],
      more: 'Thank you. The roof is lovely, but now the organ looks tired.' },
    { id: 'luck', name: 'Lady Luck', line: 'Has never had any', gift: 'dice', thing: 'a pair of unlucky dice',
      how: { hotel: 'Took the unlucky lift', museum: 'Tossed a coin. Lost it', factory: 'Walked under a crane', ship: 'Bet the bag on a wave', theatre: 'Whistled backstage' },
      notes: ['I knew that bag would come back, darling. I bet against it, so now I owe my sister ten.', 'Thank you, darling. I’ve bought a lucky rabbit. It bit me.', 'Third time lucky, they say. Nobody ever says what happens the fourth time.', 'You’re the only bet I ever won. Have my dice. They only roll ones, but they do it beautifully.'],
      more: 'Kisses, darling. Could you lend me a fiver?' },
    { id: 'wellies', name: 'Wellies', line: 'Leaves muddy footprints', gift: 'marrow', thing: 'a prize marrow',
      how: { hotel: 'Left mud on the stairs', museum: 'Fed the dinosaur hay', factory: 'Tried to milk a toy', ship: 'Asked where the field is', theatre: 'Offered a horse a carrot' },
      notes: ['Ta for the bag. Didn’t expect that. Folk are all right, aren’t they?', 'Got the bag. The cow says thanks. Well, she looked at it.', 'Daft of me, losing it again. I keep thinking the guards are waving hello.', 'Grew this for you. Best marrow in the county. Don’t eat it. It has a rosette.'],
      more: 'Ta again. Sorry about the mud on the envelope.' },
    { id: 'crumpet', name: 'Crumpet', line: 'Frightened of nearly everything', gift: 'cake', thing: 'the last crumpet, on a stand',
      how: { hotel: 'Stopped to make toast', museum: 'Screamed at a statue', factory: 'Hid in a toy oven', ship: 'Baked for the captain', theatre: 'Fainted. Stage fright' },
      notes: ['Oh! My bag! Thank you! Sorry! I was only looking for the kitchen!', 'It happened again. I saw a guard, and then I saw the floor. Thank you. Sorry.', 'I did a whole corridor without screaming! Then I screamed. But a whole corridor!', 'I’ve opened a tea shop! I saved you the last crumpet. It’s on a stand and everything.'],
      more: 'Thank you! Sorry! I only went back for a teaspoon!' },
    { id: 'tom', name: 'Old Tom', line: 'Sixty-one years a burglar', gift: 'bottle', thing: 'a ship in a bottle',
      how: { hotel: 'Dozed off in the lobby', museum: 'Mistaken for an exhibit', factory: 'Napped on a conveyor', ship: 'Told the crew a story', theatre: 'Snored through Act Two' },
      notes: ['Much obliged for the bag. I only shut my eyes for a minute. That was on Tuesday.', 'In my day we broke out of buildings. Or was it in? Thank you, either way.', 'Sixty-one years, and nobody ever brought my bag back before. Something in my eye. Wool, I expect.', 'I’m retiring. Have my ship in a bottle. Stealing the ship was easy. The bottle was the hard part.'],
      more: 'Retirement lasted until Thursday. Much obliged.' }
  ], byName = n => PALS.find(p => p.name === n), byId = id => PALS.find(p => p.id === id);
  // A building in files of its own brings, in the same hideout as its journal pages (see journal.js): how: { vicar: its excuse there, 25 letters at most, ... }, more: { vicar: thanks for a bag from there, once the present has been given }, shelf: [more loot for the glass cabinet].
  // join: how and more into PALS. What is there already stays. shelf: every new building's treasures and prizes, from core.js, and then its shelf.
  const PLUG = C.PLUG || {}, houses = () => [...Object.keys(PLUG).map(id => ({ ...PLUG[id].hideout, id })), ...(root.Hideouts || []).filter(h => h && typeof h.id === 'string' && Object.hasOwn(C.LOCATIONS, h.id))];
  function join() { for (const h of houses()) for (const p of PALS) for (const [k, most] of [['how', 25], ['more', 90]]) { const v = (h[k] || {})[p.id], to = k === 'how' ? p.how : p.there = p.there || {}; if (typeof v === 'string' && v && v.length <= most && !to[h.id]) to[h.id] = v; } }
  const shelf = () => [...new Set(houses().flatMap(h => [...(PLUG[h.id] ? [...C.OWNERS[h.id].map(o => o[1]), C.LOCATIONS[h.id].prize, (C.LOCATIONS[h.id].top || {}).prize] : []), ...(Array.isArray(h.shelf) ? h.shelf : [])]))].filter(k => typeof k === 'string' && k);
  // What an old save has of loot this version doesn't know: a building that isn't here today. It is kept, and nothing shows it.
  const others = T => Object.keys(T && typeof T === 'object' && !Array.isArray(T) ? T : {}).filter(k => /^[a-z][a-z0-9]{1,23}$/i.test(k) && num(T[k])).slice(0, 200);
  join();
  // A bag belongs to the last computer-made thief who lost it, even if the player has lost it since.
  const ownerOf = b => { const c = b && b.chain.filter(c => c.cpu).at(-1); return c && byName(c.name) || null; };
  // Who lost the next new bag in this building? At most two of them in one building, and never the one just helped. Null: somebody ordinary.
  function next(loc, bags, r, last) {
    const here = bags.filter(b => b.loc === loc).map(ownerOf).filter(Boolean), list = PALS.filter(p => p.id !== last && !here.includes(p)); if (here.length > 1 || !list.length) return null;
    const p = list[Math.floor(r() * list.length)]; return { name: p.name, how: p.how[loc] || C.ending(r, loc) };
  }
  // Bags carried out: one letter for each owner. Changes the count and returns the letters.
  function thank(pals, bags) {
    const who = [...new Set(bags.map(ownerOf).filter(Boolean))]; return who.map(p => { const k = pals[p.id] = (pals[p.id] || 0) + 1; pals.last = p.id; return { id: p.id, name: p.name, n: k, text: k > FULL ? (p.there || {})[(bags.find(b => ownerOf(b) === p) || {}).loc] || p.more : p.notes[k - 1], gift: k === FULL ? p.thing : null }; });
  }
  const gifts = pals => PALS.filter(p => pals[p.id] >= FULL).map(p => p.gift);

  // ---- the Museum of Mistakes. of: the figure from a run that has just ended, or 0 if it doesn't count. from: what it takes to get in. low: smaller is worse.
  // Giving up doesn't count as being caught.
  const nabbed = (r, how) => how === 'caught' && r.over === 'caught', goods = r => r.load.filter(i => i.kind !== 'coins'), secs = v => v < 60 ? `${v} second${v === 1 ? '' : 's'}` : `${Math.floor(v / 60)} min ${v % 60} s`, figure = v => Math.round(v).toLocaleString('en-GB');
  const OOPS = [
    { id: 'heavy', name: 'Heaviest bag lost', get: 'Get caught with a bag weighing 10 or more.', from: 10, of: (r, h) => nabbed(r, h) ? C.weight(r.load) : 0, say: v => `Weight ${v}`, note: 'The knees never forgave you.' },
    { id: 'dear', name: 'Dearest bag lost', get: 'Get caught with 1,000 or more in the bag.', from: 1000, of: (r, h) => nabbed(r, h) ? C.value(goods(r)) : 0, say: figure, note: 'It was all yours for a moment.' },
    { id: 'fast', name: 'Fastest disaster', get: 'Get caught within 30 seconds of breaking in.', from: 30, low: true, of: (r, h) => nabbed(r, h) ? Math.max(1, Math.round(r.time)) : 0, say: secs, note: 'The skylight took longer to mend.' },
    { id: 'near', name: 'So close to the top', get: 'Get caught on floor 5 or higher.', from: 5, of: (r, h) => nabbed(r, h) ? r.f : 0, say: v => `Floor ${v}`, note: 'You could smell the roof.' },
    { id: 'chase', name: 'Longest chase', get: 'Be chased for 10 seconds without a break.', from: 10, of: r => Math.floor(num(r.stats.chase)), say: secs, note: 'Good for the heart, they say.' },
    { id: 'crowd', name: 'Biggest following', get: 'Have three people chase you at once.', from: 3, of: r => num(r.stats.crowd), say: v => `${v} at once`, note: 'Everybody wanted to meet you.' },
    { id: 'rude', name: 'Rudest guest', get: 'Wake two sleeping owners in one run.', from: 2, of: r => num(r.stats.woken), say: v => `${v} woken`, note: 'Nobody got back to sleep.' },
    { id: 'tiny', name: 'Smallest haul', get: 'Get out with 300 or less, but not nothing.', from: 300, low: true, of: (r, h) => h === 'banked' && goods(r).length ? C.value(r.load) : 0, say: figure, note: 'It barely covered the bus.' }
  ];
  // Hangs whatever the run deserves. Returns what is new, with first: true for a frame that was empty.
  function hang(oops, run, how, who) {
    const news = []; for (const o of OOPS) { const v = o.of(run, how), was = oops[o.id]; if (!v || (o.low ? v > o.from : v < o.from) || (was && (o.low ? v >= was.n : v <= was.n))) continue; oops[o.id] = { n: v, who, loc: run.loc, f: run.f }; news.push({ ...o, n: v, first: !was }); } return news;
  }
  // ---- saved progress. Anything missing or damaged starts empty.
  function load(old) {
    const pals = {}, oops = {}, P = old && typeof old.pals === 'object' && old.pals || {}, O = old && typeof old.oops === 'object' && old.oops || {};
    for (const p of PALS) if (num(P[p.id])) pals[p.id] = Math.floor(P[p.id]) || 1; if (byId(P.last)) pals.last = P.last;
    for (const o of OOPS) { const e = O[o.id]; if (e && num(e.n) && num(e.f) && typeof e.loc === 'string' && /^[a-z]{2,16}$/.test(e.loc) && C.THIEVES.some(t => t.id === e.who) && (o.low ? e.n <= o.from : e.n >= o.from)) oops[o.id] = { n: e.n, who: e.who, loc: e.loc, f: e.f }; }
    const W = old && old.wait && typeof old.wait === 'object' ? old.wait : {}, H = old && old.hung && typeof old.hung === 'object' ? old.hung : {}; // hung: frames nobody has been told about, 1 for one that was empty. rail: outfits and vehicles earned in the first three runs, not yet announced
    return { pals, oops, rail: (old && Array.isArray(old.rail) ? old.rail : []).filter(k => typeof k === 'string' && /^[a-z][a-z0-9-]{1,31}$/i.test(k)).slice(0, 40), wait: Object.fromEntries(QUEUE.filter(k => num(W[k]) >= 1).map(k => [k, Math.min(99, Math.floor(W[k]))])), hung: Object.fromEntries(OOPS.filter(o => oops[o.id] && [0, 1].includes(H[o.id])).map(o => [o.id, H[o.id]])) };
  }
  // ---- one thing at a time at the end of a run. ready: who has something to say, most important first. busy: the run already brought something of its own. Gives back the one whose turn it is, or ''.
  // The rest keep their news and wait, and anybody who has waited PATIENCE runs goes first, busy or not: so nothing is lost, and nothing waits for ever. wait { name: runs waited so far } is saved.
  const PATIENCE = 3, QUEUE = ['rail', 'wish', 'oops', 'jot', 'vane', 'post', 'tale'];
  function turn(wait, ready, busy) {
    const late = ready.filter(k => wait[k] >= PATIENCE).sort((a, b) => wait[b] - wait[a])[0], now = late || !busy && ready[0] || '';
    for (const k of ready) if (k === now) delete wait[k]; else wait[k] = Math.min(99, (wait[k] || 0) + 1); return now;
  }
  const api = { PATIENCE, QUEUE, turn, join, shelf, others, FULL, PALS, OOPS, byName, byId, ownerOf, next, thank, gifts, hang, load }; if (typeof module !== 'undefined') module.exports = api; root.Home = api;
})(globalThis);
