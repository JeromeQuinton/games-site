// How ranks look: the little hexagonal tag a mate wears, the line on the results, the rows on the Team page, and the names of the levels. The rules are in ranks.js.
(function (root) {
const K = root.Ranks, R = root.Rules, TIN = ['#dfe8ec', '#7f939e'], COPPER = ['#ffb98a', '#a4532c'], GOLD = ['#ffe58a', '#b57a12'], metal = n => n >= K.TOP ? GOLD : n > 4 ? COPPER : TIN;   // ranks 5 and up need a storm level, so they look different
const level = K.level, mark = n => n > K.HERO ? String(n - K.HERO) : '★'.repeat(n);
// Dark, with the metal in its rim and number: twenty bright yellow tags drowned the coins, health bars and warnings.
function tag(q, X, Y, n, z = 1) {
  const [hi, lo] = metal(n), hex = r => { q.beginPath(); for (let i = 0; i < 6; i++) q.lineTo(X + Math.cos(i * Math.PI / 3) * r * z, Y + Math.sin(i * Math.PI / 3) * r * z * .94); q.closePath(); };
  q.save(); q.fillStyle = '#17242b'; hex(12.5); q.fill(); q.fillStyle = lo; hex(10.9); q.fill(); q.fillStyle = '#17242b'; hex(9.3); q.fill(); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = hi; q.font = `800 ${(n > 9 ? 11.5 : 14) * z}px Grandstander, "Trebuchet MS", sans-serif`; q.fillText(n, X, Y + 1.2 * z); q.restore();
}
const chip = n => `<i class="tag${n >= K.TOP ? ' gold' : n > 4 ? ' copper' : ''}">${n}</i>`, name = k => R.MATES[k].name, list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
const gate = save => { const n = K.cap(save), s = (n - K.FREE) / K.STEP + 1; return `${s === 1 && !Object.values(save.hero || {}).some(h => +h >= K.HERO) ? `Rank ${n} is the top for now. Win Heroic 3 on a tower to open its Storm levels. Storm 1 opens` : `Win Storm ${s} to open`} ranks ${n + 1} and ${n + K.STEP}.`; };
// The one line on the results: who went up, or whoever is nearest to it. "up" is true when a rank was gained.
function line(save, changed) {
  if (!changed.length) return null; const now = changed.map(o => ({ ...o, ...K.toNext(save, o.k) })), up = now.filter(o => o.n > o.was), say = (text, part, n) => ({ up: up.length > 0, html: `${n ? chip(n) : ''}<span>${text}${part === null ? '' : `<b><i style="width:${Math.round(part * 100)}%"></i></b>`}</span>` });   // no bar with news: it would look full while the Team page shows the way still to go
  if (changed.won) { const w = changed.won, c = K.cap(save), next = w.n < K.most ? level(w.n + 1) : ''; return { ...say(`${level(w.n)} won! ${c > w.cap ? `Ranks ${w.cap + 1} and ${c} are open${next ? `, and so is ${next} here` : ''}.` : next ? `${next} is open here now.` : 'Nothing on this tower is harder.'}${up.length ? ` ${up.length} mate${up.length > 1 ? 's' : ''} went up a rank.` : ''}`, null, 0), up: true }; }
  if (changed.first) return say(changed.first > 1 ? 'Your mates have ranks now, and your past wins gave them a head start. Every run makes them stronger, and a win counts double.' : 'Your mates have ranks now. Every run you finish makes them stronger for good, and a win counts double.', now[0].part, Math.max(1, ...now.map(o => o.n)));   // the first time, whatever changed
  if (up.length) { const best = Math.max(...up.map(o => o.n)), same = up.filter(o => o.n === best), rest = up.length - same.length; return say(`${same.length > 3 ? `${same.length} mates` : list(same.map(o => name(o.k)))} reached rank ${best}${rest ? `, and ${rest} more went up` : ''}. ${up.length > 1 ? 'They’re' : 'It’s'} stronger for good.`, null, best); }
  const open = now.filter(o => !o.top && !o.held).sort((a, b) => b.part - a.part || a.n - b.n); if (open.length) { const o = open[0], tie = open.filter(q => q.part === o.part && q.n === o.n); return say(tie.length > 2 ? `Rank ${o.n + 1} is next for ${tie.length} mates.` : `${tie.length > 1 ? `${list(tie.map(q => name(q.k)))} are` : `${name(o.k)} is`} nearest to rank ${o.n + 1}.`, o.part, o.n); }
  return now.every(o => o.top) ? null : say(gate(save), null, K.cap(save));
}
// What a mate's rank gives, and how many wins to the next one. A win is two points, or four for someone catching up.
const worth = (k, n) => `Rank ${n}: ${Math.round(K.strength(n) * 100 - 100)}% ${R.MATES[k].fights ? 'stronger' : 'more health'}.`;
function about(save, k) { const o = K.toNext(save, k), slow = o.n <= Math.max(...(save.team || []).map(t => K.of(save, t))) - 2 ? ' It learns twice as fast until it catches up.' : ''; const left = Math.ceil((K.need(o.n + 1) - K.points(save, k)) / (slow ? 4 : 2)); return o.top ? `${worth(k, o.n)} That’s the highest there is.` : o.held ? `${worth(k, o.n)} ${gate(save)}` : `${o.n ? worth(k, o.n) + ' ' : ''}${left} more win${left === 1 ? '' : 's'} to rank ${o.n + 1}.${slow}`; }
const bar = (save, k) => { const o = K.toNext(save, k); return `${o.n ? chip(o.n) : ''}<b class="grow"><i style="width:${Math.round(o.part * 100)}%"></i></b>`; };
const pays = k => k === 3 ? 'More health' : 'Hits harder, with more health';
root.Tags = { level, mark, tag, chip, line, about, bar, gate, pays };
})(globalThis);
