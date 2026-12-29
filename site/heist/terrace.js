// The roof terrace above the parlour: what can be bought for it, who comes with it and what they say, and its part of the page. The pictures are in roof.js.
// Stolen money only, and only for show: no rule of a heist reads any of this.
((root) => {
  const HATCH = 25000, FROM = 12; // the hatch turns up once this many parlour pieces are owned
  // who and does: the thief who comes with it, once they have joined.
  const ITEMS = [
    { id: 'gnomes', name: 'Stolen gnomes', price: 30000, who: 'nan', does: 'Nan waters them.', text: 'One is wearing a mask.' },
    { id: 'grill', name: 'Barbecue', price: 35000, who: 'biscuit', does: 'Biscuit does the cooking.', text: 'Count the sausages.' },
    { id: 'scope', name: 'Telescope', price: 42000, who: 'pocket', does: 'Pocket is choosing who’s next.', text: 'For looking at stars. And skylights.' },
    { id: 'penguins', name: 'Penguin pool', price: 50000, text: 'Nobody remembers stealing the penguins.' },
    { id: 'beam', name: 'Searchlight', price: 58000, who: 'flourish', does: 'Flourish works the light.', text: 'Puts your badge on the clouds. Very secret.' },
    { id: 'tub', name: 'Hot tub', price: 65000, who: 'velvet', does: 'Velvet got in on Tuesday.', text: 'Warm, wet and slightly stolen.' },
    { id: 'sign', name: 'Enormous sign', price: 80000, who: 'magpie', does: 'Magpie keeps it shiny.', text: 'It says NOT US. That should do it.' },
    { id: 'balloon', name: 'Hot-air balloon', price: 90000, who: 'dapper', does: 'Dapper is ready to go.', text: 'The getaway plan. It’s tied to the roof.' }
  ], byId = id => ITEMS.find(i => i.id === id);
  const SAYS = {
    nan: ['That one’s Gerald. He doesn’t like the rain.', 'They were lonely in all those gardens, love.', 'I started with one gnome. Then he wanted friends.', 'The one in the mask was like that when I got him.'],
    biscuit: ['Woof. That means there were nine sausages. Now there are six.', 'Biscuit is guarding the barbecue. Nobody is guarding it from Biscuit.', 'Biscuit likes his sausages rare. And also medium. And also burnt.', 'Biscuit offers you a sausage, thinks about it, and eats it.'],
    pocket: ['I can see everything from up here! Except over the wall.', 'That window’s open. So is that one. Ooh, and that one.', 'I found a new star. I’m calling it Mine.', 'There’s a man with a telescope over there. He’s waving.'],
    flourish: ['Behold! Our secret badge, visible from four counties.', 'Every thief should be seen. From the right side, please.', 'I asked for one small spotlight. This is the smallest they had.', 'The moon has asked me to turn it down. I refused.'],
    velvet: ['I’m not hiding from the police, darling. I’m soaking.', 'One more minute. I said that on Tuesday.', 'The duck stays. The duck and I have an understanding.', 'Do come in, darling. Not in those shoes.'],
    magpie: ['It’s the shiniest lie in town!', 'I polish every bulb. Twice. The third one’s my favourite.', 'Nobody will ever suspect us. It says so right here!', 'It came off a shop called NOT USUAL. The rest is still up there.'],
    dapper: ['Our escape is ready. We need only untie it, and learn to fly it.', 'I’ve packed a hamper. One can’t flee on an empty stomach.', 'It goes up beautifully. Down is still a matter of opinion.', 'In a balloon, one is not running away. One is drifting off.'],
    penguins: ['Honk.', 'They all look at you. Then they all look at the fish.', 'One of them has a tie on. You didn’t give him a tie.', 'You count four penguins. You’re sure it was three yesterday.']
  };
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), owned = save => plain(save.den) && Array.isArray(save.den.own) ? save.den.own.length : 0;
  // A piece this version doesn't know was bought in a newer one: it is kept, and nothing shows it.
  const list = a => [...new Set(Array.isArray(a) ? a : [])].filter(k => typeof k === 'string' && /^[a-z][a-z0-9-]{1,23}$/i.test(k) && !(k in {})).slice(0, 60);
  // seen: the hatch has been noticed, so nothing says New any more. Only there once it is true.
  function load(old) { const r = plain(old) && plain(old.roof) ? old.roof : {}, own = list(r.own), out = list(r.out).filter(k => own.includes(k)); return { roof: { open: r.open === true || own.length > 0, own, out, ...(r.seen === true ? { seen: true } : {}) } }; }
  const shown = save => save.roof.open || owned(save) >= FROM && !(save.runs < 3), news = save => shown(save) && !save.roof.open && !save.roof.seen;
  // Tapped in the shop: buys it, puts it out or puts it away. 'hatch' opens the roof. Changes the save and says what happened.
  function tap(save, id) {
    const r = save.roof, i = id === 'hatch' ? { price: HATCH } : byId(id), pay = () => { if (save.cash < i.price) return { did: 'short', by: i.price - save.cash }; save.cash -= i.price; return { did: 'bought' }; }; if (!i) return { did: 'nothing' };
    if (id === 'hatch') { if (r.open || !shown(save)) return { did: 'nothing' }; const did = pay(); if (did.did === 'bought') r.open = true; return did; }
    if (!r.open) return { did: 'nothing' }; if (!r.own.includes(id)) { const did = pay(); if (did.did === 'bought') { r.own.push(id); r.out.push(id); } return did; }
    if (r.out.includes(id)) { r.out.splice(r.out.indexOf(id), 1); return { did: 'away' }; } r.out.push(id); return { did: 'out' };
  }
  // What to save for once every gadget, key and parlour piece is owned: the hatch, then the cheapest piece left.
  function want(save) {
    if (!shown(save)) return []; if (!save.roof.open) return [{ id: 'hatch', den: true, roof: true, label: 'Roof hatch', name: 'the roof hatch', price: HATCH }];
    const i = ITEMS.filter(i => !save.roof.own.includes(i.id)).sort((a, b) => a.price - b.price)[0]; return i ? [{ id: i.id, den: true, roof: true, label: i.name, name: `the ${i.name[0].toLowerCase()}${i.name.slice(1)}`, price: i.price }] : [];
  }

  // ---- the page. K: { $, el, n, save, thieves, unlocked(thief), keys() -> [ids], calm, keep, bought, tapped, inView, again }. again fills the room anew, with a line to say.
  function page(K) {
    const { $, el, n, save, calm } = K, R = root.Roof, doc = root.document, den = $('parlour').parentNode, sides = el('div'), view = el('div'), cv = el('canvas'), spots = el('div'), hatch = el('button'), pics = {}, turn = {}, todo = [];
    const crew = () => K.thieves.filter(K.unlocked).map(t => t.id), out = () => save.roof.out.filter(byId), thief = id => K.thieves.find(t => t.id === id);
    let up = false, tip = '', poked = null, fresh = null, last = '', warm = false;
    sides.id = 'sides'; sides.setAttribute('role', 'group'); sides.setAttribute('aria-label', 'Parlour or roof'); for (const [k, name] of [[false, 'Parlour'], [true, 'Roof']]) { const b = el('button', '', name); b.dataset.side = k ? 'roof' : 'parlour'; b.addEventListener('click', () => { go(k); K.again(); $('hideout').scrollTop = 0; }); sides.append(b); }
    view.id = 'roof'; cv.id = 'terrace'; cv.width = 1200; cv.height = Math.round(1200 * R.RATIO); cv.style.aspectRatio = `1/${R.RATIO}`; cv.setAttribute('role', 'img'); spots.id = 'spots'; spots.setAttribute('role', 'group'); spots.setAttribute('aria-label', 'On the roof'); view.append(cv, spots);
    hatch.id = 'hatch'; hatch.dataset.buy = 'hatch'; hatch.addEventListener('click', open); den.prepend(sides); $('parlour').after(view); $('denSay').after(hatch); sides.hidden = view.hidden = hatch.hidden = true;
    function go(k) { up = !!k && save.roof.open; }
    function rest() { fresh = poked = null; if (!warm) return; warm = false; if (R.rest) R.rest(); } // off the roof: its pictures are let go
    // A small picture for a shop card, painted once and kept. On the roof they are painted one a frame.
    function pic(id, now) { if (pics[id]) return pics[id]; const c = pics[id] = el('canvas'), paint = () => { if (id === 'hatch') { c.width = 720; c.height = 300; R.hatch(c.getContext('2d'), 720, 300, false); } else R.thumb(c.getContext('2d'), 138, 138, id); }; c.width = c.height = 138; c.setAttribute('aria-hidden', 'true'); if (now) paint(); else todo.push(paint); return c; }
    // The street's picture of the next thing to buy.
    function icon(c, id) { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); if (id === 'hatch') R.hatch(k, c.width, c.height, false); else R.thumb(k, c.width, c.height, id); }
    function open() {
      const r = tap(save, 'hatch'); if (r.did === 'short') return K.again(`You need ${n(r.by)} more to open the hatch.`); if (r.did !== 'bought') return;
      K.keep(); K.bought(); go(true); K.again('Fresh air at last! It’s all yours. Scroll down to buy it a gnome or two.'); reach(true); sides.lastChild.focus({ preventScroll: true }); root.Moments.play('hatch', {});
    }
    // Opening it: a knock, a knock, a bigger knock, the boards are gone, and up through the hole on to the roof itself. At most two seconds, and a tap ends it.
    if (root.Moments && root.Moments.add) root.Moments.add('hatch', { secs: 2, words: () => ['The roof is yours', 'Mind the gnomes. There will be gnomes.'], draw(g, w, h, t, d, o) {
      const k = Math.min(w / 150, h / 100), x = w / 2, y = h / 2 - 11 * k, KNOCK = [0.2, 0.44, 0.68], free = o.still || t >= 0.68, since = Math.min(...KNOCK.map(q => t < q ? 9 : t - q)), jolt = !o.still && since < 0.2 ? (1 - since / 0.2) * (free ? 16 : 8) : 0, up = o.still ? 0 : Math.max(0, Math.min(1, (t - 1) / 0.5)), ease = up * up * (3 - 2 * up);
      const shut = o.sheet('shut', w, h, q => R.hatch(q, w, h, false)), wide = o.sheet('wide', w, h, q => R.hatch(q, w, h, true)); g.fillStyle = '#22122e'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(x + Math.sin(t * 95) * jolt * 0.6, y - jolt); g.scale(1 + ease * 1.4, 1 + ease * 1.4); g.drawImage(free ? wide : shut, -x, -y, w, h); g.restore();
      if (free) { const a = o.still ? 0.3 : Math.max(0.2, 1 - (t - 0.68) * 2.2), q = g.createRadialGradient(x, y, 0, x, y, k * 85); q.addColorStop(0, `rgba(255,232,170,${a})`); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
      if (!ease) return; const W = Math.max(w, Math.min(h * 0.62, w * 1.15)) * (0.8 + ease * 0.2), H = W * R.RATIO, r = 30 * k + ease * Math.hypot(w, h) * 0.7; g.save(); g.beginPath(); g.arc(x, y, r * ease, 0, 7); g.clip(); g.fillStyle = '#0a1c24'; g.fillRect(0, 0, w, h); g.drawImage(cv, x - W / 2, h * 0.42 - H / 2, W, H); g.restore(); g.strokeStyle = '#ffe3a3'; g.lineWidth = 5 * (1 - ease); if (ease < 1) { g.beginPath(); g.arc(x, y, r * ease, 0, 7); g.stroke(); }
    } });
    // The room is being filled. True when the roof is what's on show, and then all of it has been done here.
    function show(said) {
      tip = ''; if (!save.roof.open) up = false; if (!up) rest(); sides.hidden = !save.roof.open; $('parlour').hidden = up; view.hidden = !up; hatch.hidden = up || save.roof.open || !shown(save); for (const b of sides.children) b.setAttribute('aria-pressed', (b.dataset.side === 'roof') === up); poked = null; last = ''; hatch.className = '';
      if (!hatch.hidden) { if (news(save)) { save.roof.seen = true; K.keep(); tip = ' And look: there’s a boarded-up hatch.'; } if (save.cash < HATCH) hatch.className = 'far'; hatch.replaceChildren(pic('hatch', true), el('strong', '', 'A boarded-up hatch'), el('small', '', 'Somebody nailed the way up shut.'), el('em', '', `Open it for ${n(HATCH)}`)); }
      if (!up) return false; const crewNow = crew(), left = ITEMS.filter(i => !save.roof.own.includes(i.id)).length, held = doc.activeElement && doc.activeElement.dataset.buy, on = out();
      $('denPurse').textContent = `${n(save.cash)} to spend`; $('denSay').classList.toggle('say', !!said); $('denSay').textContent = said || (on.length ? 'Tap something to see what happens.' : left < ITEMS.length ? 'Everything is put away.' : 'Your roof. There’s a lot of room.');
      cv.setAttribute('aria-label', `Your roof terrace, at night. ${on.length ? 'On show: ' + on.map(id => byId(id).name).join(', ') : 'Nothing on it yet'}.`);
      $('decor').replaceChildren(...ITEMS.map(i => {
        const mine = save.roof.own.includes(i.id), here = save.roof.out.includes(i.id), t = i.who && thief(i.who), b = el('button', !mine && save.cash < i.price ? 'far' : ''), s = el('span', '', i.name); b.dataset.buy = i.id;
        s.append(el('em', '', here ? 'On show' : mine ? 'Tap to put out' : `Buy for ${n(i.price)}`)); b.append(pic(i.id), s, el('small', '', i.text + (!t ? '' : K.unlocked(t) ? ' ' + i.does : ` ${t.name} comes too, after ${t.need} jobs.`))); if (mine) b.setAttribute('aria-pressed', here);
        b.addEventListener('click', () => {
          const r = tap(save, i.id); if (r.did === 'short') return K.again(`You need ${n(r.by)} more for the ${i.name.toLowerCase()}.`); K.keep();
          fresh = r.did === 'away' ? null : { id: i.id, t: null }; if (r.did === 'bought') K.bought(); K.again(r.did === 'away' ? `${i.name} put away. Tap again to put back.` : `${i.name} ${r.did === 'bought' ? 'delivered' : 'put out'}.${r.did === 'bought' && t && K.unlocked(t) ? ' ' + i.does : ''}`); if (r.did === 'bought') reach(true);
        }); return b;
      }));
      if (held) { const b = $('decor').querySelector(`[data-buy="${held}"]`); if (b) b.focus({ preventScroll: true }); }
      const pct = v => `${v * 100}%`; spots.replaceChildren(...R.hits({ out: on, crew: crewNow }).filter(h => byId(h.id)).map(h => { const i = byId(h.id), t = i.who && crewNow.includes(i.who) && thief(i.who), b = el('button'); b.dataset.spot = i.id; b.setAttribute('aria-label', t ? `${i.name}, with ${t.name}` : i.name); Object.assign(b.style, { left: pct(h.x), top: pct(h.y), width: pct(h.w), height: pct(h.h) }); b.addEventListener('click', () => poke(i, t)); return b; }));
      return true;
    }
    // The words under the picture come out from behind the buttons on a short phone. top: from the top of the room.
    function reach(top) { const H = $('hideout'); if (top) H.scrollTop = 0; const over = $('denSay').getBoundingClientRect().bottom + 14 - H.querySelector('.stick').getBoundingClientRect().top; if (over > 0) H.scrollTop += over; }
    // Tapped in the picture: the piece does something, and whoever is with it speaks.
    function poke(i, t) {
      const who = t ? i.who : SAYS[i.id] ? i.id : '', L = SAYS[who], k = L ? turn[who] = (turn[who] ?? Math.floor(Math.random() * L.length) - 1) + 1 : 0; poked = { id: i.id, t: null }; last = ''; K.tapped();
      const say = $('denSay'); say.classList.remove('say'); say.replaceChildren(...(L ? [el('b', '', `${t ? t.name : 'Penguins'}: `), L[k % L.length]] : [`${i.name}. ${i.text}`])); reach();
    }
    // Called while the parlour room is open. Does nothing at all unless the roof is what's on show, and with reduced motion draws only when something changed.
    function frame(t) {
      if (!up || view.hidden || doc.hidden || root.Moments.on && root.Moments.on !== 'hatch') return; if (todo.length) todo.shift()(); if (!K.inView(cv)) return;
      const still = !!calm.matches; if (poked) { poked.t ??= t; if (t - poked.t > 2.4) { poked = null; last = ''; } } if (fresh) { fresh.t ??= t; if (t - fresh.t > 2) fresh = null; }
      const o = { out: out(), keys: K.keys(), crew: crew(), wear: save.wear, t, still, tap: poked, fresh: still ? null : fresh, keep: true }, now = [o.out, o.keys, o.crew, JSON.stringify(o.wear)].join('/'); if (still && last === now && !R.busy()) return;
      const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); warm = true; R.draw(g, cv.width, o); last = R.busy() ? '' : now;
    }
    return { show, frame, go, rest, icon, hint: () => tip, get up() { return up; } };
  }
  const api = { HATCH, FROM, ITEMS, SAYS, byId, shown, news, load, tap, want, page }; if (typeof module !== 'undefined') module.exports = api; root.Terrace = api;
})(typeof window !== 'undefined' ? window : globalThis);
