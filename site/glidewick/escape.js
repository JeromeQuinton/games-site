// Great escapes: after the finish line of a Rush with a giant in it, the giant comes back for one last moment with you. Pictures and sound names only: no rule, time, pay or save is touched.
// It starts once the lights are home, so nothing is ever taken from someone still riding. A tap goes straight to the results, as it always has.
// Each giant adds its own from its own file: Escape.add('name', { len: [bumped, clean], view: E => extra height, hop: E => how far up the courier is, turn: E => 1 or -1, cues: E => [[second, sound name or '', shake, buzz], ...], draw(g, E, layer) })
// layer: 'far' behind the finish and the road, 'mid' in front of the village and behind the courier, 'front' over everything in the world, 'glass' over the whole screen in points.
(function (root) {
const ALL = {}, WAIT = 1.1, REST = .45; let E = null;
const add = (id, q) => { ALL[id] = q; };
// Called at every finish. hit: when the music lands. Sets how much longer the finish lasts than it used to.
function begin(S, C, hit, calm, cols, worn) {
  E = null; Escape.more = 0; const q = C.giant && !C.relay && S.big >= 2 && ALL[C.giant.giant]; if (!q) return;
  const clean = S.big % 2 === 0, len = q.len[+clean];
  E = { q, clean, calm: !!calm, lite: !!(root.Feel && root.Feel.lite), cols: cols || ['#ff5a4f', '#ffb52e'], coat: worn && worn.coat || ['#2b3a8c', '#4558c0'], S, C, X: C.end, t: -9, len, from: hit + WAIT, time: 0, G: null, W: 0, H: 0 }; E.cues = (q.cues ? q.cues(E) : []).slice().sort((a, b) => a[0] - b[0]); E.next = 0;
  Escape.more = Math.max(0, WAIT + len + REST - 2.3);
}
// was, now: seconds since the line. Gives back what the game should do at this moment: { shake, buzz } or null.
function step(now) {
  if (!E) return null; E.t = now - E.from; let out = null;
  while (E.next < E.cues.length && E.t >= E.cues[E.next][0]) { const [, name, shake, buzz] = E.cues[E.next++]; if (name && root.Sound) root.Sound.play(name); out = { shake: E.calm ? 0 : Math.max(shake || 0, out ? out.shake : 0), buzz: Math.max(buzz || 0, out ? out.buzz : 0) }; }
  return out;
}
// Tapped away before its time: whatever it was sounding fades.
const skip = () => { if (live() && root.Sound && root.Sound.stage) root.Sound.stage.still(); };
const live = () => !!E && E.t >= 0, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const view = () => E && E.q.view && E.t > -.6 ? E.q.view(E) || 0 : 0, hop = () => live() && E.q.hop && !E.calm ? E.q.hop(E) || 0 : 0;
// 1 facing on along the road, -1 turned round to face the way you came.
const turn = () => live() && E.q.turn ? E.q.turn(E) : 1;
function draw(g, layer, time, W, H) {
  if (!live()) return; E.time = E.calm ? time * .45 : time; const A = root.Art;
  if (!E.G) { const p = E.C.pieces.filter(p => p.main).pop(); E.G = x => A.yAt(p, E.X + x); }
  g.save(); if (layer === 'glass') { E.W = W; E.H = H; } else { const [l, r, t, b] = root.GiantChase.sight(g); E.L = l - E.X; E.R = r - E.X; E.T = t; E.B = b; g.translate(E.X, 0); }
  g.lineCap = g.lineJoin = 'round'; E.q.draw(g, E, layer); g.restore(); g.globalAlpha = 1;
}
const Escape = root.Escape = { ALL, add, begin, step, draw, view, hop, turn, live, soft, skip, more: 0, WAIT, REST, end() { E = null; Escape.more = 0; }, get now() { return E; } };
})(typeof window === 'undefined' ? globalThis : window);
