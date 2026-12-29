// Keeps a crowded tower readable. From three climbers on, effects are painted behind them. While many climb, big words find an empty row and small ones wait. Boss marks are always painted over effects (game.js), and big words keep off them. A quiet tower looks as it always has. Drawing only: nothing here touches the rules.
(function (root) {
const { H } = root.Scene, CROWD = 6, CALM = 4, FEW = 3, HIGH = 4, SMALL = 22, MOST = 3; let on = false, front = false, folk = [], alarm = [], marks = null, keep = [], rims = {};
const clash = (words, y, size, sub) => words.some(w => w.size > SMALL && top(y, size) < foot(w.y, w.size, w.sub) && foot(y, size, sub) > top(w.y, w.size));
const ROOF = -6 * H, top = (y, s) => y - s * .95, foot = (y, s, two) => y + s * (two ? .75 : .2), warned = (y, sub) => alarm.some(r => { const d = r + .5 + y / H + .15; return d < .8 && d > (sub ? -1.05 : -.8); });   // ROOF is the foot of the lanterns
// A soft light behind a climber, painted once for each colour and then stamped.
if (root.document) document.addEventListener('repaint', () => { for (const k in rims) delete rims[k]; });
function rim(c) { let s = rims[c]; if (!s) { s = rims[c] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, c + 'ff'); G.addColorStop(.62, c + 'd0'); G.addColorStop(1, c + '00'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); } return s; }
root.Clear = {
  get on() { return on; }, SMALL, reset() { on = front = false; folk = []; alarm = []; marks = null; keep = []; },
  // Called once a picture. A boss counts for three. "at" is the height of the red marks over open columns, if there are any.
  look(g, at = null, going = [], off = []) {
    marks = at; keep = g.over ? [] : off; folk = g.over ? [] : g.critters.filter(k => !k.fall && !k.rush && k.y > -.4); const n = folk.reduce((t, k) => t + (k.boss ? 3 : 1), 0); on = n >= (on ? CALM + 1 : CROWD); front = n >= (front ? FEW - 1 : FEW);
    alarm = [...going.map(o => o.q.r), ...(g.wind.dir ? [...Array(g.wind.rows)].map((_, i) => g.wind.row + i) : [])]; for (const k of folk) if (typeof k.aim === 'number' && root.Rules.CRITTERS[k.type].frost) alarm.push(k.aim, ...(k.also == null ? [] : [k.also]));
    if (!g.over) for (const k of folk) if (k.boss) { const K = root.Rules.CRITTERS[k.type], at = root.Rules.foretell(g, k); if (at == null || K.frost) continue; if (K.weave) alarm.push(at.r - .5); else for (const { q, safe } of root.Rules.marked(g, k)) if (!safe) alarm.push(q.r + (q.stone ? .3 : -.1)); }
  },
  // Dark waves hide the wall, so effects stay in front there: they are part of the light.
  under: g => front && !g.dark && !g.over,
  // Falling critters go behind the ones still climbing.
  order: list => on ? [...list.filter(k => k.fall), ...list.filter(k => !k.fall)] : list,
  // The light behind a climber lifts it off whoever is behind it. A boss's face must never be washed out that way, so the boss's own light and that of anyone close to a boss are painted before all the climbers ("first"). There the red one, near the top, is wider, to show round the boss.
  halo(x, k, X, Y, first = false) { if (!on || k.fall || k.rush || first !== !!(k.boss || folk.some(o => o.boss && Math.abs(o.x - k.x) < 1.1 && Math.abs(o.y - k.y) < 1))) return; const high = k.y > HIGH, z = k.boss ? 56 : k.giant ? 48 : first && high ? 38 : 29; x.globalAlpha = high ? .9 : .75; root.Crowd.put(x, rim(high ? '#ff5a3c' : '#fff1c4'), X - z, Y - z, z * 2, z * 2); x.globalAlpha = 1; },
  // Small words: a few at a time, and never on top of one another. A loss is always shown. The same banner isn't said twice at once, and a small tumble stays quiet under two bigger banners.
  fits(words, X, Y, t, size) { if (!on || t[0] === '−') return true; if (size > SMALL) return !words.some(w => w.t === t && w.life > w.full * .4) && !(/×/.test(t) && words.filter(w => w.size > size && w.life > .2).length > 1); const small = words.filter(w => w.size <= SMALL); return small.length < MOST && !words.some(w => Math.abs(w.y - Y) < (w.size + size) * .6 && Math.abs(w.x - X) < (w.size > SMALL ? 150 : 74)); },
  // A small word beside the others: in its own place if that is free, else in the nearest free spot. It also keeps off a boss, its health bar and a stone about to break. With nowhere to go it isn't said in a crowd, unless it is a loss.
  beside(words, X, Y, t, size) {
    const half = s => s.t.length * s.size * .29 + 3, me = { t, size }, w = half(me); let best = null, low = Infinity;
    for (const dy of [0, -18, 18, -34, 34, -50]) for (const dx of [0, -34, 34, -62, 62, -86, 86]) { const x = Math.max(w, Math.min(400 - w, X + dx)), y = Math.max(ROOF + size, Y + dy), cost = Math.abs(dy) + Math.abs(x - X) * .8; if (cost >= low || y > 4) continue; if (words.some(o => o.life > .12 && Math.abs(o.x - x) < half(o) + w && y - size * .85 < o.y + (o.sub ? o.size * .7 : 3) && y + 3 > o.y - o.size * .85) || keep.some(([a, b, hw, hh]) => Math.abs(a - x) < hw + w && Math.abs(b - y + size * .35) < hh + size * .5)) continue; low = cost; best = { x, y }; }
    return best || (on && t[0] !== '−' ? null : { x: X, y: Y });
  },
  // "sub" says a second line hangs below the banner.
  // A banner takes the row nearest to where it wanted to be that has no other banner, no warning, no boss and the fewest climbers. Small words under it go.
  seat(words, Y, size, sub) {
    if (size <= SMALL) return Y; const high = Math.max(38, size * .9), taken = y => clash(words, y, size, sub), near = y => folk.filter(k => Math.abs(k.y + y / H + .15) < .62), boss = y => keep.some(([, b, hw, hh]) => hw > 40 && top(y, size) < b + hh && foot(y, size, sub) > b - hh); let best = Y;
    if (on || taken(Y) || warned(Y, sub) || boss(Y)) { let low = Infinity; for (let i = 0; i <= 18; i++) { const y = -(.9 + i * .25) * H, cost = Math.abs(y - Y) / H * (on ? 1.1 : 1) + (taken(y) ? 20 : 0) + (on ? near(y).length * 1.6 : 0) + (boss(y) ? 4 : 0) + (warned(y, sub) ? 6 : 0) + (marks !== null && y > marks - 24 && y < marks + high ? 2.5 : 0); if (cost < low - 1e-9) { low = cost; best = y; } } }
    for (const w of words) if (w.size <= SMALL && w.y > top(best, size) - 4 && w.y - w.size < foot(best, size, sub)) w.life = Math.min(w.life, .12); return best;
  },
  // Every word rises a little, but never over the lanterns. A big one slides to a clear row when a warning lights up under it, or when it grows into another. With no row free, the smaller of the two goes.
  drift(words, dt) {
    words.forEach((w, i) => {
      w.life -= dt;
      if (w.to === undefined && w.size > SMALL && w.life > .4) {
        const others = words.map((o, n) => ({ n, y: o.to === undefined ? o.y : o.to, size: o.size, sub: o.sub, life: o.life })).filter(o => o.n !== i && o.size > SMALL && o.life > .15), lit = warned(w.y, w.sub), over = clash(others.filter(o => o.n < i), w.y, w.size, w.sub);
        if (lit || over) { const y = this.seat(others, w.y, w.size, w.sub), free = !clash(others, y, w.size, w.sub); if (free && (over || !warned(y, w.sub))) w.to = y; else if (over) [w, ...others.filter(o => clash([o], w.y, w.size, w.sub)).map(o => words[o.n])].sort((a, b) => a.size - b.size)[0].life = .15; }
      }
      if (w.to !== undefined) { w.y += (w.to - w.y) * Math.min(1, dt * 11); if (Math.abs(w.to - w.y) < 2) delete w.to; } else w.y = w.y < ROOF + w.size ? w.y : Math.max(ROOF + w.size, w.y - 26 * dt);
    });
  }
};
})(globalThis);
