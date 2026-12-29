// Celebrity thief: after an exceptional heist, admirers call at the hideout and leave a little present. Rules and words only; fans-art.js draws them.
// Nothing here changes a run, the money or the daily heist. One saved key, `fans`: { in: who is here now, got: presents by admirer, last: the run of the last visit, prev: who came last, fresh: for the New mark }.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), num = v => Number.isFinite(v) && v > 0 ? v : 0, whole = (v, top) => Math.min(top, Math.floor(num(v))), plain = o => !!o && typeof o === 'object' && !Array.isArray(o);
  // first: the earliest run after which anybody calls. gap: runs between two visits. The rest is what makes a run exceptional.
  const RULE = { first: 6, gap: 4, chase: 6, crowd: 3, haul: 5000, quiet: 4, pair: 2, back: 0.2 }, MOST = { others: 10, size: 200, line: 12 };
  const say = v => Math.round(v).toLocaleString('en-GB'), low = s => s[0].toLowerCase() + s.slice(1), cap = s => s[0].toUpperCase() + s.slice(1);
  const place = loc => Object.hasOwn(C.LOCATIONS, loc) ? low(C.LOCATIONS[loc].name) : 'a building far away', thing = k => Object.hasOwn(C.NAMED, k) ? C.NAMED[k] : Object.hasOwn(C.THING, k) ? 'the ' + C.THING[k].toLowerCase() : 'the best thing there', thief = id => (C.THIEVES.find(t => t.id === id) || { name: 'somebody else' }).name;

  // ---- what a run did. Only what the run itself has written down. Null: not out, nothing stolen, or a daily heist.
  function facts(run, how, total, more = {}) {
    if (how !== 'banked' || run.daily) return null; const goods = run.load.filter(i => i.kind !== 'coins'), k = run.stats; if (!goods.length) return null;
    const best = goods.filter(i => i.prize).sort((a, b) => b.v - a.v)[0];
    return { loc: run.loc, f: run.f, sum: Math.round(total), top: C.isTop(run.f), prize: best ? best.kind : '', chase: Math.floor(num(k.chase)), crowd: num(k.crowd), quiet: !k.chased && !k.woken && !k.stirred && !k.crowd && !C.isTop(run.f) /* somebody always wakes up there, and it isn’t counted */, floors: num(k.raided), star: more.star || '', crew: num(more.crew), who: more.who || 'magpie' };
  }
  // Each feat: is it true of these facts, the figure and the thing to remember, and how it is told on the shelf. Rarest first.
  const FEATS = {
    crew: { is: d => d.crew > 0, v: d => d.crew, why: e => `All ${e.v} thieves had joined you.` },
    star: { is: d => !!d.star, v: d => d.floors, k: d => d.star, why: e => `You earned the star for ‘${rule(e.k)}’ in ${place(e.loc)}.` },
    top: { is: d => d.top, v: d => d.f, why: e => `You reached the top of ${place(e.loc)} and got out.` },
    crowd: { is: d => d.crowd >= RULE.crowd, v: d => d.crowd, why: e => `You had ${e.v} after you at once in ${place(e.loc)}, and got out.` },
    prize: { is: d => !!d.prize, v: d => d.sum, k: d => d.prize, why: e => `You stole ${thing(e.k)} from ${place(e.loc)}.` },
    chase: { is: d => d.chase >= RULE.chase, v: d => d.chase, why: e => `You were chased for ${e.v} seconds in ${place(e.loc)}, and got out.` },
    quiet: { is: d => d.quiet && d.floors >= RULE.quiet, v: d => d.floors, why: e => `You robbed ${e.v} floors of ${place(e.loc)}. Nobody chased you and nobody woke.` },
    haul: { is: d => d.sum >= RULE.haul, v: d => d.sum, why: e => `You got out of ${place(e.loc)} with ${say(e.v)}.` }
  }, rule = k => Object.hasOwn(C.HARD, k) ? C.HARD[k].name : 'a hard rule', feats = d => d ? Object.keys(FEATS).filter(k => FEATS[k].is(d)) : [];

  // ---- the admirers. say: for each feat a line about it, made from what was remembered. again: added when they come back, because there is no second present.
  const FANS = [
    { id: 'purl', name: 'Purl Loosely', look: 'somebody wound up in a very long scarf', gift: 'A badly knitted hat', note: 'Three ear holes. One is a spare.', again: 'No hat this time. I ran out of wool and patience.', say: {
      top: e => `The very top of ${place(e.loc)}! I knitted you a hat on the bus. It was a bumpy bus.`, chase: e => `Chased for ${e.v} seconds, and you got out! I bit clean through a needle.`, haul: e => `${say(e.v)} out of ${place(e.loc)}! You’ll want a hat for all that. Or a very big sock.`, quiet: e => `${e.v} floors and nobody woke. I can’t even knit that quietly.`, prize: e => `You carried off ${thing(e.k)}! I’d have knitted it a little coat first.` } },
    { id: 'twins', name: 'Pip and Squeak', look: 'two small children in one jumper and home-made masks', gift: 'Your portrait in macaroni', note: 'A very good likeness, until somebody boils it.', again: 'No portrait today. We ate the macaroni.', say: {
      prize: e => `${cap(thing(e.k))} is gone and it was you! We cheered! Then it was bedtime.`, crowd: e => `${e.v} of them chased you at once! Nobody chases us. We’re too sticky.`, top: e => `You went to the very top of ${place(e.loc)}! We’re not allowed on the top bunk.`, haul: e => `${say(e.v)}! We counted it twice. Once each.`, crew: e => `You know all ${e.v} thieves! We know two. It’s us.` } },
    { id: 'gerald', name: 'Gerald', look: 'a pigeon in a waistcoat', gift: 'The last chip', note: 'He looked at it for a week and never pecked it once.', again: 'No chip today. It was a hard choice, and I ate it.', say: {
      top: e => `Coo. You got to the top of ${place(e.loc)}! I live up there. Nobody ever visits.`, haul: e => `Coo. ${say(e.v)} in one night. I once carried a whole bap.`, quiet: e => `Coo. ${e.v} floors and nobody woke. I can’t land on a shed without a fuss.`, chase: e => `Coo! They chased you for ${e.v} seconds. With me it’s usually a toddler.`, prize: e => `Coo. You flew off with ${thing(e.k)}. Very pigeon. Well done.` } },
    { id: 'nibs', name: 'Nibs', look: 'a rival burglar taking notes', gift: 'A rival’s notebook', note: 'Page one says ‘Be more like them’. It’s underlined.', again: 'This is a new notebook. Somebody stole the old one. I was so proud.', say: {
      chase: e => `Chased for ${e.v} seconds and still got out. My record is four, and that was a goose.`, prize: e => `So you just took ${thing(e.k)}. I’d been asking for it in writing.`, star: e => `A star, with ‘${rule(e.k)}’ on! I’ve written ‘how’ eleven times.`, quiet: e => `${e.v} floors, no chases, nobody woken. Is it the socks? I’ll put socks.`, haul: e => `${say(e.v)} in one bag. Do you lift with your knees? I’ll put knees.`, crew: e => `All ${e.v} thieves work with you now. I did ask. I’ve got my own pencil.` } },
    { id: 'mittens', name: 'Mittens', look: 'a cat burglar who is a cat', gift: 'A clockwork mouse, slightly chewed', note: 'The highest honour a cat can give.', again: 'I was only passing. Twice. Don’t make a fuss.', say: {
      quiet: e => `You robbed ${e.v} floors and woke nobody. For a person, that’s almost graceful.`, prize: e => `You took ${thing(e.k)}. I’d only have pushed it off a shelf.`, top: e => `The top of ${place(e.loc)}, and you got out by yourself. For me they send a ladder.`, crowd: e => `${e.v} of them after you at once. I’d have sat on a wall and stared.`, chase: e => `You ran for ${e.v} whole seconds. I do that at three in the morning, for no reason.` } },
    { id: 'smirke', name: 'Ottoline Smirke', look: 'an art critic in an enormous hat', gift: 'An empty picture frame', note: 'It’s called ‘Thief, Having Left’. The critics love it.', again: 'I have reviewed your hideout. Four stars. The rug is trying too hard.', say: {
      prize: e => `The gap where ${thing(e.k)} used to be is now the finest thing in ${place(e.loc)}.`, quiet: e => `${e.v} floors, and nobody woke. A study in silence. I wept on a stranger.`, top: e => `The top of ${place(e.loc)}! It has everything. Danger, beauty, and mostly stairs.`, haul: e => `${say(e.v)}. Some call it theft. I call it an exhibition that moves about.`, star: e => `‘${rule(e.k)}’, and a star! Great artists make it harder than it needs to be.` } },
    { id: 'frankie', name: 'Frankie Stamp', look: 'a postal worker under a huge sack of letters', gift: 'A bundle of fan mail', note: 'Forty-one love letters and a gas bill.', again: 'Only one letter this time. It says ‘Please stop, our post is late’.', say: {
      haul: e => `Everybody’s writing about the ${say(e.v)} you got out with. My back would like a word.`, top: e => `You got to the top of ${place(e.loc)}! Floor ten has written to you. They used glitter.`, prize: e => `Sixty letters about ${thing(e.k)}. One of them just says ‘Ooh’.`, crowd: e => `${e.v} of them chasing you at once? I only get the one dog.`, crew: e => `All ${e.v} thieves at one address! That’s a lot of slippers to deliver.` } },
    { id: 'colin', name: 'Big Colin', look: 'a guard, off duty, with a foam hand', gift: 'A guard’s whistle', note: 'It still works. Please don’t.', again: 'I’m not here. If I am here, I’m on my break.', say: {
      prize: e => `You took ${thing(e.k)}! I’ve told everybody it’s being cleaned.`, chase: e => `${e.v} seconds of chasing, and away you went! At work I boo. Tonight I’ve got the foam hand.`, crowd: e => `${e.v} after you at once, and you got out! I was ever so proud. Don’t tell the lads.`, quiet: e => `${e.v} floors robbed, no chases, nobody woken. Quietest shift the lads have had. Ta.`, haul: e => `${say(e.v)}! I typed up the missing list. I put a little heart at the bottom.` } },
    { id: 'joan', name: 'Oompah Joan', look: 'a brass band of one', gift: 'A jam jar of applause', note: 'Open on a bad day. Close before the encore.', again: 'Parp! Sorry. That was meant to be ‘well done again’.', say: {
      top: e => `The top of ${place(e.loc)}! That calls for a fanfare. I only know the low bits.`, crew: e => `All ${e.v} thieves together! I’ve been a band of one since the van left.`, chase: e => `Chased for ${e.v} seconds! That’s nearly a whole polka.`, haul: e => `${say(e.v)}! I played all the way here to tell you. Nobody has thanked me yet.`, star: e => `You got the star for ‘${rule(e.k)}’! I’d play you a tune, but the floor is only wood.` } },
    { id: 'shammy', name: 'Shammy', look: 'a window cleaner with a ladder', gift: 'A trophy cut from a sponge', note: 'World’s Best Thief. Do not put in the bath.', again: 'I’m only here for the window. You’ve got one. That’s me done.', say: {
      top: e => `You got to the top of ${place(e.loc)} without a ladder! I need two, and a sit down.`, prize: e => `I used to wave at ${thing(e.k)} through the window. Now I wave at a clean shelf. Lovely.`, quiet: e => `${e.v} floors and nobody stirred! I squeak on every pane.`, haul: e => `${say(e.v)}! I get four pounds a window, and a biscuit if they’re in.`, crowd: e => `${e.v} after you at once! I’d have gone up the ladder and pulled it up behind me.` } }
  ], byId = id => FANS.find(o => o.id === id), keys = o => Object.keys(o.say);

  const empty = () => ({ in: [], got: {}, last: 0, prev: '', fresh: false }), size = o => JSON.stringify(o).length;
  // Who comes, for which feat, and what they say. Two at once each talk about something different. An admirer not met before is likelier. Never the one who came last, and never a line already used while there is another.
  function pick(st, d, r, not = [], told = []) {
    const list = feats(d).filter(k => !told.includes(k)), able = FANS.filter(o => !not.includes(o.id) && o.id !== st.prev && list.some(k => o.say[k])), newer = able.filter(o => !st.got[o.id]), old = able.filter(o => st.got[o.id]), from = !newer.length || old.length > 1 && r() < RULE.back ? old : newer; if (!from.length) return null;
    const rare = list.find(k => from.some(o => o.say[k])), who = from.filter(o => o.say[rare]), o = who[Math.floor(r() * who.length)], had = st.got[o.id], can = list.filter(k => o.say[k]), feat = can.find(k => !had || !(had.said || []).includes(k)) || can[0], F = FEATS[feat];
    return { id: o.id, feat, loc: d.loc, f: d.f, v: F.v(d), ...(F.k ? { k: F.k(d) } : {}), who: d.who, left: 1 + Math.floor(r() * 2) };
  }
  // The present goes on the shelf. A second visit only remembers what was said. True if there was a present.
  function meet(st, id) {
    const e = st.in.find(o => o.id === id); if (!e || e.met) return false; e.met = true; const had = st.got[id];
    if (had) { had.n = whole(had.n + 1, 999); had.said = [...new Set([...had.said, e.feat])].slice(0, 8); return false; }
    const { left, met, ...rest } = e; delete rest.id; st.got[id] = { ...rest, n: 1, said: [e.feat] }; return e.gave = true;
  }
  // The end of every run except a daily one. runs: how many there have been, with this one. Whoever leaves without being spoken to puts the present on the shelf on the way out.
  function after(st, runs, d, r) {
    for (const e of st.in) if (--e.left < 1) meet(st, e.id); st.in = st.in.filter(e => e.left > 0); if (!st.in.length) st.fresh = false; if (st.last > runs) st.last = 0;
    const list = feats(d); if (runs < RULE.first || st.last && runs - st.last < RULE.gap || !list.length || st.in.length > 1) return [];
    const news = []; for (let i = st.in.length; i < (list.length >= RULE.pair ? 2 : 1); i++) { const e = pick(st, d, r, st.in.map(o => o.id), news.map(o => o.feat)); if (!e) break; st.in.push(e); news.push(e); }
    if (news.length) { st.last = runs; st.prev = news.at(-1).id; st.fresh = true; } return news;
  }
  const line = e => byId(e.id).say[e.feat](e), told = (st, e) => line(e) + (e.gave || !e.met && !st.got[e.id] ? '' : ' ' + byId(e.id).again), why = e => `${FEATS[e.feat].why(e)} You were ${thief(e.who)} that night.`;

  // ---- the saved record. Anything missing or damaged is dropped. A present from an admirer this version has never heard of is kept, up to a limit, and nothing shows it.
  const word = k => typeof k === 'string' && /^[a-z][a-z0-9]{1,23}$/i.test(k) && !(k in {});
  function entry(id, e) { const o = byId(id); return plain(e) && Object.hasOwn(o.say, e.feat) && word(e.loc) && num(e.v) && num(e.f) && word(e.who) && (!FEATS[e.feat].k || word(e.k)) ? { feat: e.feat, loc: e.loc, f: whole(e.f, C.T.top) || 1, v: whole(e.v, 1e12) || 1, ...(FEATS[e.feat].k ? { k: e.k } : {}), who: e.who } : null; }
  function load(old) {
    const o = plain(old) && plain(old.fans) ? old.fans : {}, st = empty(), got = plain(o.got) ? o.got : {}, small = v => { try { return size(v) <= MOST.size; } catch { return false; } };
    for (const f of FANS) { const e = entry(f.id, got[f.id]); if (e) st.got[f.id] = { ...e, n: whole(got[f.id].n, 999) || 1, said: [...new Set((Array.isArray(got[f.id].said) ? got[f.id].said : [e.feat]).filter(k => typeof k === 'string' && Object.hasOwn(f.say, k)))] }; }
    for (const [id, e] of Object.entries(got).filter(([id, e]) => word(id) && !byId(id) && plain(e) && small(e)).slice(0, MOST.others)) st.got[id] = e;
    for (const e of Array.isArray(o.in) ? o.in.slice(0, 6) : []) { if (st.in.length > 1 || !plain(e) || !byId(e.id) || st.in.some(q => q.id === e.id)) continue; const q = entry(e.id, e); if (!q) continue; const met = e.met === true && !!st.got[e.id]; st.in.push({ id: e.id, ...q, left: Math.max(1, whole(e.left, 2)), ...(met ? { met } : {}), ...(met && e.gave === true ? { gave: true } : {}) }); }
    st.last = whole(o.last, 1e9); if (byId(o.prev)) st.prev = o.prev; st.fresh = o.fresh === true && st.in.length > 0; return { fans: st };
  }
  const shelf = st => FANS.filter(o => st.got[o.id]).map(o => o.id), known = st => st.in.length > 0 || shelf(st).length > 0;
  const api = { RULE, FEATS, FANS, MOST, byId, facts, feats, pick, meet, after, line, told, why, load, empty, shelf, known, place, thing, thief }; if (typeof module !== 'undefined') module.exports = api; root.Fans = api;
})(globalThis);
