// The fifteen customers, drawn like the villagers but close up, and the small threads that run between their jobs.
(function (root) {
const A = root.Art, { disc, poly, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2;
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const oval = (g, x, y, a, b, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const arc = (g, x, y, r, a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
// Things to wear. The face is centred on 0, 0 with eyes at y -.1; the top of the head is near y -1.25.
const W = {
  cap: (g, c) => { poly(g, [[-1.02, -.72], [1.02, -.72], [.5, -2.05]], c); disc(g, .5, -2.05, .2, CREAM); },
  bob: (g, c) => { oval(g, 0, -.98, 1.02, .55, c); disc(g, 0, -1.6, .27, CREAM); g.fillStyle = CREAM; g.fillRect(-1, -.8, 2, .24); },
  party: (g, c) => { poly(g, [[-.62, -.98], [.62, -.98], [0, -2.25]], c); for (const [x, y] of [[-.2, -1.2], [.18, -1.45], [-.03, -1.8]]) disc(g, x, y, .1, CREAM); disc(g, 0, -2.25, .2, LIGHT); },
  nurse: g => { poly(g, [[-.85, -.85], [.85, -.85], [1, -1.6], [-1, -1.6]], CREAM); g.fillStyle = '#e8433f'; g.fillRect(-.1, -1.5, .2, .56); g.fillRect(-.28, -1.32, .56, .2); },
  top: (g, c) => { g.fillStyle = c; g.fillRect(-.68, -2.1, 1.36, 1.25); g.fillRect(-1.15, -1, 2.3, .24); g.fillStyle = LIGHT; g.fillRect(-.68, -1.25, 1.36, .22); },
  flat: (g, c) => { oval(g, 0, -1.02, 1.12, .44, c); oval(g, .62, -.8, .72, .17, c); disc(g, 0, -1.42, .13, INK); },
  bun: (g, c) => { oval(g, 0, -.95, 1.05, .5, c); disc(g, 0, -1.6, .42, c); line(g, [[-.6, -1.85], [.6, -1.35]], LIGHT, .1); },
  veil: (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-1.25, .7); g.quadraticCurveTo(-1.3, -1.75, 0, -1.75); g.quadraticCurveTo(1.3, -1.75, 1.25, .7); g.lineTo(.86, .1); g.quadraticCurveTo(.8, -.8, 0, -.8); g.quadraticCurveTo(-.8, -.8, -.86, .1); g.fill(); disc(g, 0, -1.2, .16, LIGHT); },
  star: (g, c) => { poly(g, [[-1, -.75], [1, -.75], [-.45, -2.2]], c); disc(g, -.2, -1.1, .1, LIGHT); disc(g, .25, -.95, .08, CREAM); disc(g, -.3, -1.6, .09, CREAM); },
  goggles: g => { line(g, [[-1.05, -.85], [1.05, -.85]], '#6a3f22', .26); for (const x of [-.42, .42]) { disc(g, x, -.92, .4, '#d98a32'); disc(g, x, -.92, .27, '#9ff1ff'); } },
  tufts: (g, c) => { for (const x of [-.7, -.35, 0, .35, .7]) poly(g, [[x - .22, -.95], [x + .22, -.95], [x * 1.5, -1.75 + Math.abs(x) * .4]], c); },
  hood: (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-1.28, .9); g.quadraticCurveTo(-1.35, -1.5, .3, -2.05); g.quadraticCurveTo(1.45, -1, 1.28, .9); g.lineTo(.84, .3); g.quadraticCurveTo(.85, -.78, 0, -.78); g.quadraticCurveTo(-.85, -.78, -.84, .3); g.fill(); },
  bells: (g, c) => { oval(g, 0, -.98, 1.04, .5, c); for (const x of [-1.05, 0, 1.05]) { disc(g, x, x ? -.55 : -1.5, .24, LIGHT); disc(g, x, x ? -.42 : -1.37, .07, INK); } },
  scholar: (g, c) => { poly(g, [[-1.35, -1.25], [0, -1.7], [1.35, -1.25], [0, -.85]], c); line(g, [[.95, -1.3], [1.15, -.55]], LIGHT, .1); disc(g, 1.15, -.5, .14, LIGHT); }
};
const X = {
  specs: g => { for (const x of [-.36, .36]) arc(g, x, -.08, .3, 0, TAU, INK, .09); line(g, [[-.08, -.1], [.08, -.1]], INK, .09); },
  mono: g => { arc(g, .36, -.08, .3, 0, TAU, LIGHT, .1); line(g, [[.6, .1], [.72, .75]], LIGHT, .06); },
  tache: (g, c) => { oval(g, -.26, .3, .36, .14, c, -.25); oval(g, .26, .3, .36, .14, c, .25); },
  beard: (g, c) => { poly(g, [[-.85, .25], [.85, .25], [.45, 1.15], [0, 1.4], [-.45, 1.15]], c); },
  freckles: g => { for (const [x, y] of [[-.62, .22], [-.48, .34], [.62, .22], [.48, .34]]) disc(g, x, y, .055, '#8a3b2a'); },
  scarf: (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-1.02, .72); g.quadraticCurveTo(0, 1.25, 1.02, .72); g.lineTo(.92, 1.2); g.quadraticCurveTo(0, 1.68, -.92, 1.2); g.fill(); },
  fly: g => { A.halo(g, 1.35, -.9, .8, LIGHT, .8); disc(g, 1.35, -.9, .13, CREAM); },
  soot: g => { oval(g, .55, .28, .24, .1, '#00000044', .3); oval(g, -.5, -.42, .2, .08, '#00000044', -.4); }
};
// Body colour, hat, hat colour, then extras with their own colours. Backdrop last.
const WHO = {
  'Marnie': ['#b99af2', 'bob', '#ff5d8f', { fly: 1, freckles: 1 }, '#2b2f6b'], 'Old Fennick': ['#f2a65a', 'flat', '#4c6b3c', { beard: '#fff6de', specs: 1 }, '#2f7d6b'],
  'Ollo': ['#5ad1c0', 'party', '#ff5a4f', { freckles: 1 }, '#ffb52e'], 'Nurse Sorrel': ['#ff9b8a', 'nurse', '', { scarf: '#2fb5a8' }, '#7ed0c0'],
  'The Bell Keeper': ['#8fcf6a', 'cap', '#c0457f', { tache: '#fff6de' }, '#3c8a4e'], 'Tamsin': ['#ffd06b', 'goggles', '', { scarf: '#c23b5e' }, '#ff8a5c'],
  'Doctor Quill': ['#8ab8ff', 'top', '#1c1836', { mono: 1, tache: '#1c1836' }, '#b7d8f2'], 'Ysolde': ['#f7b6d2', 'veil', '#7a2cff', {}, '#cfe9ff'],
  'The Night Clerk': ['#9aa4e8', 'star', '#141b4d', { specs: 1 }, '#3a3f8f'], 'Gaffer Tull': ['#e08d5a', 'flat', '#3b3f55', { tache: '#5b3a22', soot: 1 }, '#b5522f'],
  'Ottoline': ['#ffc78a', 'bun', '#c8ccd8', { mono: 1 }, '#7a3b8c'], 'Pepper': ['#ff7b5a', 'tufts', '#ffe14a', { freckles: 1, soot: 1 }, '#38456e'],
  'Perrin': ['#a8c8c0', 'hood', '#2a2f7a', { fly: 1 }, '#5a3b8c'], 'Bettan': ['#f0a0c0', 'bells', '#1f7f8a', {}, '#8a5bff'], 'Miss Amberley': ['#e8d27a', 'scholar', '#7a1f5c', { specs: 1 }, '#2f5d8c']
};
// Drawn into a square of 4 by 4.
function draw(g, name, happy = true) {
  const [body, hat, tone, extra, bg] = WHO[name]; g.save(); disc(g, 2, 2, 1.96, bg); g.beginPath(); g.arc(2, 2, 1.96, 0, TAU); g.clip(); g.translate(2, 2.62); g.scale(.93, .93);
  oval(g, 0, .55, 1.28, 1.95, CREAM); oval(g, 0, .58, 1.12, 1.78, body); if (extra.scarf) X.scarf(g, extra.scarf); if (extra.beard) X.beard(g, extra.beard);
  W[hat](g, tone); oval(g, -.68, .14, .19, .12, '#ff5d5d55'); oval(g, .68, .14, .19, .12, '#ff5d5d55');
  if (happy) { for (const x of [-.36, .36]) { oval(g, x, -.1, .15, .19, INK); disc(g, x + .05, -.17, .05, '#fff'); } arc(g, 0, .2, .26, .25, 2.9, INK, .1); } else { for (const x of [-.36, .36]) { oval(g, x, -.06, .14, .15, INK); line(g, [[x - .18, -.38 + (x < 0 ? .1 : -.02)], [x + .18, -.38 + (x < 0 ? -.02 : .1)]], INK, .08); } arc(g, 0, .58, .22, 3.7, 5.7, INK, .1); }
  for (const k of ['freckles', 'soot', 'tache', 'specs', 'mono', 'fly']) if (extra[k]) X[k](g, extra[k]); g.restore();
}
// A line added once the earlier job in the thread is done. Reading them is never needed.
const THEN = {
  star: ['dew', 'There is a teacup up here that nobody owns. It says Fennick underneath.'], boom: ['star', 'The Night Clerk sent me a teacup with no handle. I have made it a new one.'], deep: ['boom', 'A mended teacup came with the lamp glass. Maren drank from that one. I will send it home.'], dew: ['deep', 'Twelve! TWELVE. I always said she would bring it back.'],
  fall: ['moth', 'Those three from the Moth Garden have drawn you. You have very long legs.'], storm: ['fall', 'The canopy crew posted me some soup. It was cold. It was wonderful.'], pale: ['storm', 'I slept too. First time since the Moth Garden.'],
  lode: ['light', 'A girl called Marnie wrote to ask how to keep hers lit. I said sparks and jokes.'], drift: ['lode', 'There is a new girl in class. Marnie. She has stopped being brave, and started being good at it.'],
  glass: ['fork', 'A boy named Ollo asked me how one scores a courier. I told him: generously.'], tower: ['glass', 'Ollo came all this way to hold up a ten. He had painted it at home.'],
  serpent: ['wind', 'He only had hiccups because he drank my cold flask.'], plate: ['belt', 'The lads keep stopping it. They want another go of your tricks.'],
  shore: ['thrum', 'My flies know half a tune. I have posted it to a clockmaker in Cinderwick.'], chime: ['shore', 'Perrin keeps asking which bell is the fifth note. I would like to know why.'], hollow: ['chime', 'Ottoline came. We played our tune all the way through. He bowed to her as well.']
};
const also = (id, jobs) => THEN[id] && jobs[THEN[id][0]] ? THEN[id][1] : '';
root.Faces = { WHO, THEN, draw, also };
})(typeof window === 'undefined' ? globalThis : window);
