// Finishing blows for the Shadows. Free the last shadow of a ride, or the Lampeater's third light, and the weapon that did it ends the ride with its own great picture in the sky.
// It begins at the finish line, where nobody can fall, and lands with the music, in the time the landing always took. It changes no rule, count, time or press. The pictures are in finisher-moon.js (Moonbow, Moonglass) and finisher-fire.js (Starfire, Thunderbell).
(function (root) {
const R = root.Arms, LOOK = {}, HOW = { arrow: 1, star: 2, bell: 3, glass: 4 }, NAME = [null, 'moonbow', 'starfire', 'thunderbell', 'moonglass'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), AFTER = 2.3;
let st = null;
// The shadow that leaves the road last. Two may leave together; either will do.
const leaves = o => o.x + (o.k === 'snuff' || o.k === 'shell' ? 0 : o.len || 0), last = C => { if (!C.foes || !C.foes.length) return []; const m = Math.max(...C.foes.map(i => leaves(C.items[i]))); return C.foes.filter(i => leaves(C.items[i]) >= m - .5); };
const fresh = (S, C) => st = { S, k: 0, grade: 0, boss: false, on: false, t: 0, struck: false, used: 0, n: 0, freedT: -9, small: null };
// Listens to what the rules say has happened, and only listens.
function on(e, S, C, time) {
  if (!C.arms) return; if (!st || st.S !== S) fresh(S, C); const [what, i, p] = e; if (S.arm) st.used = S.arm;
  if (what === 'freed') { st.n++; if (!C.goes && last(C).includes(i)) win(S, HOW[p.how] || S.arm || st.used, false, time); }
  if (what === 'kingdown') { win(S, C.w, false, time, true); st.freedT = time + 3.6; }
  if (what === 'eaterdone') win(S, p.m == null ? S.arm || st.used : p.m + 1, true, time);
}
function win(S, k, boss, time, quiet) { if (!k || !LOOK[k]) return; st.k = k; st.boss = boss; st.grade = R.grown(S, k); st.freedT = time; if (root.Sound && !quiet) root.Sound.play('blow-ready'); }
// Over the line. True if there is a finishing blow to see.
function begin(S, C, play) { if (!C.arms || !st || st.S !== S || !st.k) return false; st.on = true; st.t = 0; st.hit = 1.3; st.over = false; st.struck = false; play(`blow-${NAME[st.k]}`, st.grade); return true; }
const live = S => !!st && st.on && st.S === S;
// hit: the second the music lands. q is all a picture may know, so the same moment always looks the same.
// A tap that cuts the blow short fades its sound, once.
function cut(still) { if (!st || !st.on || st.over) return; st.over = true; if (st.t < st.hit + AFTER - .1) still(); }
function step(t, hit, play) { if (!st || !st.on) return; st.t = t; st.hit = hit; if (!st.struck && t >= hit) { st.struck = true; play(`blow-${NAME[st.k]}-strike`, st.grade); if (st.boss) play('blow-lampeater', st.grade); } }
const about = o => ({ grade: clamp(st.grade, 0, 2), boss: st.boss, n: st.n, t: st.t, after: AFTER, ...o, u: clamp(st.t / o.hit, 0, 1), v: clamp((st.t - o.hit) / AFTER, 0, 1), fade: clamp(st.t / .35, 0, 1) });
// Behind the road, in screen points; and over everything, light only.
function sky(g, o) { const q = about(o); g.save(); LOOK[st.k].sky(g, q); g.restore(); }
function front(g, o) { const q = about(o); g.save(); LOOK[st.k].front(g, q); g.restore(); if (st.boss) { g.save(); lamps(g, q); g.restore(); } }
// The light of the last shadow keeps you company to the line. In road units, behind the courier.
function company(g, S, x, y, time) {
  if (!st || st.S !== S || !st.k || st.on) return; const A = root.Art, a = clamp((time - st.freedT) / .8, 0, 1), calm = root.Feel && root.Feel.calm, X = x - 3.1 + (calm ? 0 : Math.sin(time * 2.1) * .35), Y = y - 4.1 + (calm ? 0 : Math.sin(time * 3.3) * .3);
  g.save(); g.globalAlpha = a; A.halo(g, X, Y, 2.6, R.KIND[st.k].col, .8); A.pod(g, X, Y, .62, time); g.restore();
}
// The Lampeater's three lights go home, and what is left of it, no bigger than a cat, comes along to look.
function lamps(g, q) {
  const A = root.Art, e = x => x * x * (3 - 2 * x), s = q.s; for (let i = 0; i < 3; i++) { const a = e(clamp((q.v - i * .1) / .45, 0, 1)); if (!a) continue; const x = q.x + (q.W * (.16 + i * .1) + q.x * .1) * a, y = q.y - 1.5 * s - (q.y - q.H * (.26 - (i % 2) * .08)) * a; A.halo(g, x, y, 3.4 * s, A.LIGHT, .75); A.pod(g, x, y, .95 * s, q.time + i); }
  const a = e(clamp(q.v / .3, 0, 1)); if (!a || !R.LOOK) return; g.translate(q.x + 5.2 * s, q.y - 1 * s - (q.calm ? 0 : Math.abs(Math.sin(q.time * 5)) * .35 * s)); g.scale(.36 * s * a, .36 * s * a); R.LOOK.eater(g, 2.5, q.time, { x: 1 }, { eaten: 3 }, 0, { n: 0, m: 0 });
}
root.Finisher = { LOOK, NAME, AFTER, on, begin, live, step, cut, sky, front, company, last, get state() { return st; }, set state(v) { st = v; } };
})(typeof window === 'undefined' ? globalThis : window);
