// The Sky That Forgot Its Name. After Maren's last letter: eight old letters for a village nobody remembers, two in each of the four villages, in any order. Then one ride to take them home.
// Words, rules and pages. No course, recorded ride or target time changes. homeward-art.js draws the village. One saved list, save.sky, holds the ids of the letters read and 'home' at the end.
(function (root) {
const NAME = 'HOMEWARD', HOME = 'light', PAY = 40, END = 300;
// part: what the village remembers. at: where its two letters stand in the name. lamp: which lamp by day the letter is caught at (counted from 1, never one of Maren's).
const PLACES = [
  { zone: 0, part: 'people', at: 2, says: 'Its people waited up.', letters: [
    { id: 'dew', lamp: 2, who: 'Old Fennick', find: 'You fed all nine of us and never asked our names.', told: 'There was a village that laid the table before it knew who was coming. I learned it there. I thought I had made it up.' },
    { id: 'moth', lamp: 3, who: 'Nurse Sorrel', find: 'The baby walks now. She still waves up at your lamps.', told: 'I was that baby. They stood along the edge with lamps until the last of us was in. Every night, all of them. How did I forget that?' }] },
  { zone: 1, part: 'place', at: 0, says: 'It is above the old bridge.', letters: [
    { id: 'line', lamp: 2, who: 'Tamsin', find: 'I am coming on the last car. I know the stop. It has no sign.', told: 'There is a bell for one stop past the end of the line. Drivers still ring it. I thought it was only good manners.' },
    { id: 'star', lamp: 2, who: 'The Night Clerk', find: 'You were not on my chart, so I stood on the bridge and looked up.', told: 'I told you that smudge was somewhere else entirely. It is not a smudge. It has windows. It hangs above the old bridge, where your road begins.' }] },
  { zone: 2, part: 'buildings', at: 4, says: 'Every door faces out.', letters: [
    { id: 'belt', lamp: 3, who: 'Gaffer Tull', find: 'Forty door lamps and no locks, as you asked. Are you sure?', told: 'My grandad thought it was a mistake, so he sent the locks anyway. They sent them back with a cake.' },
    { id: 'boom', lamp: 3, who: 'Ottoline', find: 'Every door faces out? Nobody builds a village that way.', told: 'I had the drawing inside out. The houses stand in a ring, backs together, so whichever way you come home you come to a front door.' }] },
  { zone: 3, part: 'song', at: 6, says: 'It sang until all were in.', letters: [
    { id: 'chime', lamp: 5, who: 'Bettan', find: 'You sang until I was over the bridge. Then one last note.', told: 'My smallest bell never fitted any tune I know. It fits this one. It is the last note, for when you are in and the door is shut.' },
    { id: 'drift', lamp: 3, who: 'Miss Amberley', find: 'The children want the last verse. You only taught us the first.', told: 'My pupils hum it to call the fireflies in. I asked who taught them. Nobody, they said. It is just what you do when it gets dark.' }] }
];
const LIST = PLACES.flatMap(p => p.letters.map(l => Object.assign(l, { place: p })));
const START = 'Under Maren’s letter is a bundle of others, all for one village. The name has gone from every envelope. The tag says: <b>Ask around. Somebody always remembers something.</b>';
const WHOLE = ['Nobody had forgotten the word. Couriers still call it down the road when the bag is empty.', 'They had forgotten it was a place. Whenever anybody asked the way there, people said “Homeward”. So everyone went home.', 'It hangs above the old bridge, where your road began. The letters are very late.'];
const LAST = ['One night nobody came up the road. So I let a lamp down on a long rope, every night after, in case you were only late.', 'Everybody is up. Nobody will hear of going to bed. There are nine at my table, and I have not asked their names.', 'Come in, or go on and come back. That is what the lamp is for.', 'The Bridge-Keeper'];
const ASK = 'One of the lost letters is on this road', GO = 'Eight letters to deliver. Nothing is chasing you', LAMPS = ['The first letters are up. A window has lit.', 'Somebody up there is singing the last verse.', 'They are all along the edge, waving.'];

const got = (save, id) => Array.isArray(save.sky) && save.sky.includes(id), open = save => !!((save.trips && save.trips.letter || 0) & 1);
const count = save => LIST.filter(l => got(save, l.id)).length, whole = save => count(save) === LIST.length, home = save => got(save, 'home');
const share = (save, p) => p.letters.filter(l => got(save, l.id)).length / p.letters.length, parts = save => Object.fromEntries(PLACES.map(p => [p.part, share(save, p)]));
const known = save => [...NAME].map((c, i) => PLACES.some(p => share(save, p) === 1 && (i === p.at || i === p.at + 1)) ? c : ''), mask = save => PLACES.reduce((m, p) => m | (share(save, p) ? { song: 1, people: 2, buildings: 4, place: 8 }[p.part] : 0), 0);
// Whatever is found on the phone: known ids only, each once, and home only after all eight.
function mend(save) { const l = Array.isArray(save.sky) ? save.sky : []; save.sky = LIST.map(q => q.id).filter(id => l.includes(id)); if (save.sky.length === LIST.length && l.includes('home')) save.sky.push('home'); return save; }
// The letter that asks to be fetched next, in this village first.
const next = (save, zone) => LIST.filter(l => !got(save, l.id)).sort((a, b) => (b.place.zone === zone) - (a.place.zone === zone))[0];
// What an ordinary ride by day on this course would carry: one letter, the last delivery, or nothing.
const ride = (save, id) => !open(save) || home(save) ? null : whole(save) ? id === HOME ? { end: true, lamps: 0 } : null : (l => l && !got(save, id) ? { letter: l } : null)(LIST.find(l => l.id === id));
// The lamp it waits at, as an item number.
const lampOf = (C, n) => C.items.map((o, i) => [o, i]).filter(q => q[0].t === 'beacon').sort((a, b) => a[0].x - b[0].x)[n - 1];
function begin(q, C) { if (q && q.letter) { const at = lampOf(C, q.letter.lamp); q.i = at ? at[1] : -1; q.x = at ? at[0].x : 1e9; q.y = at ? at[0].y : 0; } return q; }
// A lamp is lit. Gives the words to show, if any.
function lamp(q, i) { if (!q) return ''; if (q.end) return LAMPS[q.lamps++] || ''; if (i !== q.i || q.caught) return ''; q.caught = true; return `“${q.letter.find}”`; }
// The ride is delivered. Returns what is new, for the results card.
function keep(save, q) {
  if (!q || !open(save)) return null; if (!Array.isArray(save.sky)) save.sky = []; const id = q.end ? 'home' : q.letter.id; if (got(save, id)) return null; save.sky.push(id);
  if (q.end) return { end: true, pay: END }; const p = q.letter.place; return { letter: q.letter, place: p, done: share(save, p) === 1, whole: whole(save), pay: PAY };
}

// ---- pictures
const art = () => root.HomewardArt, ALL = { people: 1, buildings: 1, place: 1, song: 1 }, ease = v => Math.max(0, Math.min(1, v));
// Far off in the sky of a story ride, and over First Light and the villages once it is home.
function sky(g, W, H, time, o) { const a = art(); if (!a) return; const s = o.save, up = home(s), w = o.w || Math.min(W * .2, H * .42), n = o.end ? Math.min(1, o.end.lamps / LAMPS.length) : 0; if (o.end) o.end.lit = (o.end.lit || 0) + (n - (o.end.lit || 0)) * .03; g.save(); a.draw(g, o.x, o.y + (o.calm ? 0 : Math.sin(time * .5) * H * .006), w, up ? ALL : o.end ? { people: ease(o.end.lit * 3 - 2), buildings: 1, place: 1, song: ease(o.end.lit * 3 - 1) } : parts(s), o.calm ? 0 : time, { faint: up ? 1 : o.end ? .6 + .4 * o.end.lit : .55, lit: up ? 1 : o.end ? o.end.lit : 0, rope: up || !!o.end }); g.restore(); }
// The envelope goes ahead on the wind and is caught at its lamp.
function road(g, q, S, time) { const a = art(); if (!a || !q || !q.letter || q.caught || S.x > q.x + 4) return; const near = q.x - S.x; if (near > 46) return; const lead = Math.max(0, near) * .62, x = Math.min(S.x + 1 + lead, q.x + .6), k = Math.min(1, near / 12), f = Math.min(1, (46 - near) / 6); g.save(); g.globalAlpha *= f; a.letter(g, x, (o => o + (q.y - 2.6 - o) * (1 - k))(S.y - 3.4) + Math.sin(time * 3.1) * .35 * k, 1.5, time); g.restore(); }

// ---- pages. X: { save, L, card, Sound, open, ride, home, faces, back, calm }
const name = save => `<div class="name" role="img" aria-label="The name so far: ${known(save).map(c => c || 'blank').join(' ')}">${known(save).map(c => `<i class="${c ? 'on' : ''}">${c}</i>`).join('')}</div>`;
function picture(X, all) { const k = document.querySelector('#card canvas.sky'); if (!k || !art()) return; const r = Math.min(3, devicePixelRatio || 1), w = k.clientWidth || 300, h = k.clientHeight || 150; /* not the box on the page: it is on its side when the phone is upright */ k.width = w * r; k.height = h * r; const g = k.getContext('2d'), t0 = performance.now(); (function draw() { if (!k.isConnected || document.getElementById('over').hidden) return; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); art().draw(g, w / 2, h * .64, Math.min(w * .8, h * 1.3), all ? ALL : parts(X.save), X.calm ? 0 : (performance.now() - t0) / 1000, { faint: all ? 1 : .75, lit: all ? 1 : 0, rope: all }); if (!X.calm) requestAnimationFrame(draw); })(); }
const road2 = (X, id) => X.L.findIndex(c => c.id === id), tune = (X, m) => { if (X.Sound.homeward) X.Sound.homeward(m); }, hush = X => { if (X.Sound.homeward) X.Sound.hush(); };
function page(X) {
  const s = X.save, up = home(s), all = whole(s), n = all ? null : next(s, X.zone), go = id => { X.Sound.wake(); X.Sound.play('tap'); hush(X); X.ride(road2(X, id)); };
  const row = p => { const k = p.letters.filter(l => got(s, l.id)).length, l = p.letters.find(l => !got(s, l.id)), i = l && road2(X, l.id), can = !l || X.open(i); return `<button data-p="${p.zone}" class="${k === 2 ? 'on' : ''}" ${can ? '' : 'disabled'}><b>${X.places[p.zone]}</b><span>${k === 2 ? p.says : !can ? 'You have not reached this road yet.' : `${k ? 'One more' : 'A letter'}: ${X.L[i].name}`}</span></button>`; };
  X.card(`<div class="head"><h2>The Sky That Forgot Its Name</h2><button id="a">Back</button></div><div class="forgot"><div><canvas class="sky" aria-hidden="true"></canvas>${name(s)}</div><div><p>${up ? 'Homeward is back in the sky, and every village sends a little of itself down the others’ roads.' : all ? 'Eight letters, one name, and it is straight up from the old bridge.' : count(s) ? `${count(s)} of 8 letters read. Each village remembers something different.` : START}</p><div class="tales">${PLACES.map(row).join('')}</div></div></div>${up ? '<div class="pair two"><button id="w">Watch it come back</button><button id="l">The Bridge-Keeper’s letter</button></div>' : `<button class="go" id="go">${all ? 'Take them home: First Light' : 'Next letter: ' + X.L[road2(X, n.id)].name}</button>`}`, true);
  const $ = q => document.querySelector('#card ' + q); picture(X, up); tune(X, up ? 15 : mask(s)); $('#a').onclick = () => { X.Sound.play('tap'); hush(X); X.back(); };
  document.querySelectorAll('#card [data-p]').forEach(b => b.onclick = () => { const p = PLACES.find(p => p.zone === +b.dataset.p); X.Sound.play('tap'); told(X, p); });
  if (up) { $('#w').onclick = () => { X.Sound.play('tap'); hush(X); X.rise(() => page(X)); }; $('#l').onclick = () => { X.Sound.play('tap'); last(X, () => page(X)); }; } else { const id = all ? HOME : n.id; $('#go').disabled = !X.open(road2(X, id)); $('#go').onclick = () => go(id); }
}
// What one village has remembered so far, to read again.
function told(X, p) {
  const s = X.save, l = p.letters.find(l => !got(s, l.id)); X.card(`<div class="head"><h2>${X.places[p.zone]}</h2><button id="a">Back</button></div><div class="tales one">${p.letters.map(l => `<div class="${got(s, l.id) ? '' : 'yet'}"><canvas width="132" height="132" data-who="${l.who}"></canvas><span><b>${l.who}, ${X.L[road2(X, l.id)].name}</b>${got(s, l.id) ? `“${l.told}”<em>The letter: “${l.find}”</em>` : 'A letter is waiting on this road.'}</span></div>`).join('')}</div>${l ? `<button class="go" id="go">Next letter: ${X.L[road2(X, l.id)].name}</button>` : `<p>${p.says}</p>`}`, true);
  X.faces(document.getElementById('card')); document.querySelector('#card #a').onclick = () => { X.Sound.play('tap'); page(X); }; const b = document.querySelector('#card #go'); if (b) { b.disabled = !X.open(road2(X, l.id)); b.onclick = () => { X.Sound.wake(); X.Sound.play('tap'); hush(X); X.ride(road2(X, l.id)); }; }
}
// All four parts are in: the name, and why it was lost.
function named(X) { X.card(`<div class="named">${name(X.save)}${WHOLE.map(q => `<p>${q}</p>`).join('')}</div><div class="pair two"><button id="b">Read them again</button><button class="go" id="go">Take them home</button></div>`, true); tune(X, 15); document.querySelector('#card #go').onclick = () => { X.Sound.wake(); X.Sound.play('tap'); hush(X); X.ride(road2(X, HOME)); }; document.querySelector('#card #b').onclick = () => { X.Sound.play('tap'); page(X); }; }
// The last letter, after the village has come back.
function last(X, on, pay) { const at = performance.now(); X.card(`<h2>Homeward</h2><div class="letter last home">${LAST.map(q => `<p>${q}</p>`).join('')}</div>${pay ? `<p>+${pay} sparks. Look up from any village and it is there.</p>` : ''}<button class="go" id="go">${pay ? 'Carry on' : 'Back'}</button>`, true); document.querySelector('#card #go').onclick = () => { if (pay && performance.now() - at < 900) return; X.Sound.play('tap'); hush(X); on(); }; }
// Two boxes at most beside the village on the results card.
const news = (r, places) => r.end ? [] : [[r.letter.who, `${r.letter.who} remembers`, `“${r.letter.told}”`]].concat(r.done ? [['', `${places[r.place.zone]} remembers the ${r.place.part}`, `${r.place.says} Two letters of the name are back: ${NAME.slice(r.place.at, r.place.at + 2)}.`]] : []);
// The line on the village screen while there is something to do here.
const aim = (save, zone, L) => { if (!open(save) || home(save)) return null; if (whole(save)) return ['Homeward', 'Take the letters home']; if (!count(save)) return ['New: a bundle of letters', 'There is no name on any of them']; const l = next(save, zone); return ['The forgotten village', `Next letter: ${L.find(c => c.id === l.id).name}`]; };
const label = save => home(save) ? 'Homeward' : `The forgotten village, ${count(save)} of 8`;
root.Forgotten = { mend, NAME, HOME, PAY, END, PLACES, LIST, START, WHOLE, LAST, ASK, GO, LAMPS, open, got, count, whole, home, parts, known, mask, next, ride, begin, lampOf, lamp, keep, sky, road, page, named, last, news, aim, label };
})(typeof window === 'undefined' ? globalThis : window);
