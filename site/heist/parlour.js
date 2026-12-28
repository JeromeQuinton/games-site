// The parlour: what can be bought for the hideout, who comes with it, and what they say. Rules only, no drawing. Nothing here changes a run.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null);
  // The seventh thief. Their piece is for sale only once core.js has them.
  const LATE = { id: 'flourish', name: 'Flourish' };
  // kind: only one of each kind can be out at a time. who and does: the thief who comes with it, once they have joined.
  const ITEMS = [
    { id: 'palm', name: 'Potted palm', price: 400, who: 'pocket', does: 'Pocket hides behind it.', text: 'Slightly stolen.' },
    { id: 'basket', name: 'Velvet basket', price: 600, who: 'biscuit', does: 'Biscuit sleeps in it.', text: 'Dog hair included.' },
    { id: 'lamp', name: 'Fringed lamp', price: 900, kind: 'light', text: 'Warm, flattering, easily knocked over.' },
    { id: 'sunburst', name: 'Sunburst rug', price: 1200, kind: 'rug', text: 'Hides the stain. Don’t ask.' },
    { id: 'armchair', name: 'Wing armchair', price: 1500, who: 'nan', does: 'Nan has claimed it.', text: 'Nobody else may sit here.' },
    { id: 'fans', name: 'Peacock walls', price: 2000, kind: 'walls', text: 'Goodbye, bare bricks.' },
    { id: 'gramophone', name: 'Gramophone', price: 2500, who: 'magpie', does: 'Magpie dances to it.', text: 'Owns one record.' },
    { id: 'window', name: 'Round window', price: 3000, text: 'See everything worth robbing.' },
    { id: 'chaise', name: 'Chaise longue', price: 3500, who: 'velvet', does: 'Velvet lounges on it.', text: 'For lying down dramatically.' },
    { id: 'stars', name: 'Midnight walls', price: 4500, kind: 'walls', text: 'Gold stars, no telescope needed.' },
    { id: 'fire', name: 'Marble fireplace', price: 5000, text: 'It took four people and a wheelbarrow.' },
    { id: 'tank', name: 'Fish tank', price: 6000, text: 'The fish are not talking.' },
    { id: 'redcarpet', name: 'Red carpet', price: 7500, kind: 'rug', text: 'Make an entrance. Then an exit.' },
    { id: 'bar', name: 'Cocktail bar', price: 9000, who: 'dapper', does: 'Dapper mixes the drinks.', text: 'Mostly orange squash.' },
    { id: 'palms', name: 'Gilded palm walls', price: 12000, kind: 'walls', text: 'The grandest walls in town.' },
    { id: 'chandelier', name: 'Crystal chandelier', price: 15000, kind: 'light', text: 'A little too big for the room.' },
    { id: 'cabinet', name: 'Vanishing cabinet', price: 20000, who: LATE.id, does: `${LATE.name} is in it. Mostly.`, text: 'Comes with a rabbit. It has seen the trick.' },
    { id: 'bath', name: 'Bath of coins', price: 25000, text: 'Cold, lumpy, wonderful.' }
  ].filter(i => i.who !== LATE.id || C.THIEVES.some(t => t.id === LATE.id)), byId = id => ITEMS.find(i => i.id === id);
  const SAYS = {
    pocket: ['You can’t see me. I’m a plant.', 'I’ve been watering it. With tea.', 'This is the best hiding place I’ve ever had. Don’t tell anyone it’s me.', 'Somebody left a sandwich in the soil. It was me.'],
    biscuit: ['Woof. That means five more minutes.', 'Biscuit is dreaming about a guard’s trouser leg.', 'Biscuit opens one eye, counts the silver and goes back to sleep.', 'Biscuit has buried something in here. Probably a phone.'],
    nan: ['Wipe your feet, love. We’re criminals, not animals.', 'I’m knitting you a new balaclava. It has ears.', 'I’ve had my eye on this chair since 1962.', 'There’s soup if you want it. Don’t ask whose soup.'],
    magpie: ['It’s shiny AND it sings!', 'We only have one record. I stole it nine times.', 'Dance with me! No? More floor for me, then.', 'I put all the spoons inside it. Now it rattles in tune.'],
    velvet: ['I’m not resting. I’m being admired.', 'Darling, do bring me a grape. A valuable one.', 'I once lay this still for six hours. The museum still has the label.', 'One never runs in the parlour. One arrives.'],
    dapper: ['Shaken, stirred and stolen. What’ll it be?', 'The house special is orange squash with a very tall umbrella.', 'I polish the glasses. The fingerprints, you understand.', 'Drinks are free. The glasses were freer.'],
    [LATE.id]: ['My legs are over there. Applause is welcome at either end.', 'Pick a card. Any card. Now check your wallet.', 'I have vanished from nine police stations. Not one asked for an encore.', 'The rabbit is not sulking. The rabbit is considering its contract.']
  };
  const load = old => { const d = old && typeof old.den === 'object' && old.den || {}, list = a => Array.isArray(a) ? [...new Set(a)].filter(byId) : [], own = list(d.own), out = []; for (const id of list(d.out)) if (own.includes(id)) put(out, id); return { den: { own, out } }; };
  // Puts something out, in place of anything of the same kind. Returns what it replaced.
  function put(out, id) { const k = byId(id).kind, was = k ? out.findIndex(x => byId(x).kind === k) : -1, old = was < 0 ? null : out.splice(was, 1)[0]; out.push(id); return old; }
  // Tapped in the shop: buys it, puts it out or puts it away. Changes the save and says what happened.
  function tap(save, id) {
    const i = byId(id), d = save.den; if (!i) return { did: 'nothing' };
    if (!d.own.includes(id)) { if (save.cash < i.price) return { did: 'short', by: i.price - save.cash }; save.cash -= i.price; d.own.push(id); return { did: 'bought', instead: put(d.out, id) }; }
    if (d.out.includes(id)) { d.out.splice(d.out.indexOf(id), 1); return { did: 'away' }; }
    return { did: 'out', instead: put(d.out, id) };
  }
  // The cheapest thing not bought yet, for when there are no gadgets or keys left to save for.
  const want = save => { const i = ITEMS.filter(i => !save.den.own.includes(i.id)).sort((a, b) => a.price - b.price)[0]; return i ? [{ id: i.id, den: true, label: i.name, name: `the ${i.name[0].toLowerCase()}${i.name.slice(1)}`, price: i.price }] : []; };
  const api = { LATE, ITEMS, SAYS, byId, load, put, tap, want }; if (typeof module !== 'undefined') module.exports = api; root.Parlour = api;
})(globalThis);
