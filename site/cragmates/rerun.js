// "Heroic 2 again": the last challenge started on each tower, offered on the map beside Play.
// The save keeps one short line of text for each tower, in "rerun": 'heroic2 one fast' (the level, then any dares), 'trial', 'endless', 'special', 'special2' or 'special4'. It is text so that carry.js never mixes two of them.
(function (root) {
const R = root.Rules || require('./core.js'), Ranks = root.Ranks || require('./ranks.js'), Thirds = root.Thirds || require('./thirds.js');
const named = o => Ranks.level(o.rank);
// What a run, or the challenges chosen on the map, would be kept as. An empty string for an ordinary run, with or without dares, and for the Boss Climb (3), which has its own sign on the map. A score run also counts as Heroic, so it is looked at first.
function write({ trial, endless, special, rank, dares = [] }) { return trial ? 'trial' : endless ? 'endless' : special ? special === 3 ? '' : special === 2 || special === Thirds.ID ? 'special' + special : 'special' : rank ? ['heroic' + rank, ...R.DARES.map(d => d.id).filter(id => dares.includes(id))].join(' ') : ''; }
// The same the other way round, or null for anything damaged. A dare that has since gone from the game is left out.
function read(v) {
  if (typeof v !== 'string' || v.length > 200) return null; const [kind, ...rest] = v.split(' '), o = { trial: false, endless: false, special: false, rank: 0, dares: [] };
  if (/^heroic\d$/.test(kind) && +kind[6] > 0 && +kind[6] <= Ranks.most) return { ...o, rank: +kind[6], dares: R.DARES.map(d => d.id).filter(id => rest.includes(id)) };
  return rest.length ? null : kind === 'trial' ? { ...o, trial: true } : kind === 'endless' ? { ...o, endless: true } : kind === 'special' ? { ...o, special: true } : kind === 'special2' ? { ...o, special: 2 } : kind === 'special' + Thirds.ID ? { ...o, special: Thirds.ID } : null;
}
// Takes damaged entries out of a save.
function mend(all) { for (const i in all) if (!/^\d$/.test(i) || !read(all[i])) delete all[i]; return all; }
// The challenge to offer on a tower, or null if it isn't open to this player now. "hero" is the highest level won here, and "lit" is truthy once its special battle is won.
function offer(v, i, { won, hero, lit }) { const o = read(v); return !o || !won || o.rank > hero + 1 || o.endless && i % 3 || o.special === 2 && !(lit && R.ENCORES[i]) || o.special === Thirds.ID && !(lit && R.THIRDS[i]) ? null : o; }
// The two lines on the button. "wave" is where an Endless run waits, if one does.
function words(o, i, wave) {
  if (o.endless && wave !== undefined) return ['Carry on', `Endless, wave ${wave}`]; const n = o.dares.length;
  return [`${o.trial ? 'Score run' : o.endless ? 'Endless' : o.special ? R.plan({ special: o.special, stage: i }).name : named(o)} again`, n ? `with ${n} dare${n > 1 ? 's' : ''}` : ''];
}
root.Rerun = { write, read, mend, offer, words };
if (typeof module !== 'undefined') module.exports = root.Rerun;
})(globalThis);
