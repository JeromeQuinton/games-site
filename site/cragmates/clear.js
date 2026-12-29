// Keeps a crowded tower readable. From three climbers on, effects are painted behind them. While many climb, big words find an empty row and small ones wait. Boss marks are always painted over effects (game.js), and big words keep off them. A quiet tower looks as it always has. Drawing only: nothing here touches the rules.
(function (root) {
const { H } = root.Scene, CROWD = 6, CALM = 4, FEW = 3, HIGH = 4, SMALL = 22, MOST = 3; let on = false, front = false, folk = [], alarm = [], marks = null, rims = {};
// A soft light behind a climber, painted once for each colour and then stamped.
if (root.document) document.addEventListener('repaint', () => { for (const k in rims) delete rims[k]; });
function rim(c) { let s = rims[c]; if (!s) { s = rims[c] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, c + 'ff'); G.addColorStop(.62, c + 'd0'); G.addColorStop(1, c + '00'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); } return s; }
root.Clear = {
  get on() { return on; }, reset() { on = front = false; folk = []; alarm = []; marks = null; },
  // Called once a picture. A boss counts for three. "at" is the height of the red marks over open columns, if there are any.
  look(g, at = null, going = []) {
    marks = at;    folk = g.over ? [] : g.critters.filter(k => !k.fall && !k.rush && k.y > -.4); const n = folk.reduce((t, k) => t + (k.boss ? 3 : 1), 0); on = n >= (on ? CALM + 1 : CROWD); front = n >= (front ? FEW - 1 : FEW);
    alarm = [...going.map(o => o.q.r), ...(g.wind.dir ? [...Array(g.wind.rows)].map((_, i) => g.wind.row + i) : [])]; for (const k of folk) if (typeof k.aim === 'number' && root.Rules.CRITTERS[k.type].frost) alarm.push(k.aim, ...(k.also == null ? [] : [k.also]));
    if (!g.over) for (const k of folk) if (k.boss) { const K = root.Rules.CRITTERS[k.type], at = root.Rules.foretell(g, k); if (at == null || K.frost) continue; if (K.weave) alarm.push(at.r - .5); else for (const { q, safe } of root.Rules.marked(g, k)) if (!safe) alarm.push(q.r + (q.stone ? .3 : -.1)); }
  },
  // Dark waves hide the wall, so effects stay in front there: they are part of the light.
  under: g => front && !g.dark && !g.over,
  // Falling critters go behind the ones still climbing.
  order: list => on ? [...list.filter(k => k.fall), ...list.filter(k => !k.fall)] : list,
  halo(x, k, X, Y) { if (!on || k.fall || k.rush) return; const z = k.boss ? 56 : k.giant ? 48 : 29, high = k.y > HIGH; x.globalAlpha = high ? .9 : .75; x.drawImage(rim(high ? '#ff5a3c' : '#fff1c4'), X - z, Y - z, z * 2, z * 2); x.globalAlpha = 1; },
  // Small words: a few at a time, and never on top of one another. A loss is always shown. The same banner isn't said twice at once, and a small tumble stays quiet under two bigger banners.
  fits(words, X, Y, t, size) { if (!on || t[0] === '−') return true; if (size > SMALL) return !words.some(w => w.t === t && w.life > w.full * .4) && !(/×/.test(t) && words.filter(w => w.size > size && w.life > .2).length > 1); const small = words.filter(w => w.size <= SMALL); return small.length < MOST && !words.some(w => Math.abs(w.y - Y) < (w.size + size) * .6 && Math.abs(w.x - X) < (w.size > SMALL ? 150 : 74)); },
  // "sub" says a second line hangs below the banner.
  // A banner takes the row nearest to where it wanted to be that has no other banner, no warning and the fewest climbers.
  seat(words, Y, size, sub) {
    if (size <= SMALL) return Y; const high = Math.max(38, size * .9), top = (y, s) => y - s * .95, foot = (y, s, two) => y + s * (two ? .75 : .2), taken = y => words.some(w => w.size > SMALL && top(y, size) < foot(w.y, w.size, w.sub) && foot(y, size, sub) > top(w.y, w.size)); const warned = y => alarm.some(r => Math.abs(r + .5 + y / H + .15) < .8); if (!on && !taken(Y) && !warned(Y)) return Y;
    let best = Y, low = Infinity; for (let i = 0; i <= 18; i++) { const y = -(.9 + i * .25) * H, row = -y / H - .15, near = folk.filter(k => Math.abs(k.y - row) < .62), cost = Math.abs(y - Y) / H * (on ? 1.1 : 1) + (taken(y) ? 20 : 0) + (on ? near.reduce((t, k) => t + (k.boss ? 4 : 1.6), 0) : 0) + (warned(y) ? 5 : 0) + (marks !== null && y > marks - 24 && y < marks + high ? 2.5 : 0); if (cost < low - 1e-9) { low = cost; best = y; } } for (const w of words) if (w.size <= SMALL && Math.abs(w.y - best) < size) w.life = Math.min(w.life, .12); return best;
  }
};
})(globalThis);
