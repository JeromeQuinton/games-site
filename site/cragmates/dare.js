// "Beat my score": a short code a player sends to a friend after a score run, so the friend plays the same run with that score as the target.
// A code reads DARE-XXXX-XXXX-XXXX: the rules' number (2 letters), the tower (1), the score (5) and a check (4) that catches typing mistakes. A score run needs no more, because each tower always brings the same one (TRIAL in core.js).
// The check is for mistakes only. Anyone who reads this file can make up a code, so a score in one proves nothing.
// Later versions must keep this shape, so that an old game can say a code is newer than it is.
(function (root) {
const T = root.Rules.TRIAL, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', MOST = 32 ** 5 - 1, P = 1048573;   // no I, L, O or U. P is the largest prime below 32 to the 4th, so one wrong letter or two swapped ones always change the check
const put = (n, size) => { let s = ''; for (; size; size--) { s = ABC[n % 32] + s; n = Math.floor(n / 32); } return s; }, take = s => [...s].reduce((n, c) => n * 32 + ABC.indexOf(c), 0);
const check = s => put([...s].reduce((h, c) => (h * 37 + ABC.indexOf(c) + 1) % P, 7043), 4);
// An empty string if there is nothing to send.
function make(stage, score, rules = T.rules) { if (!Number.isInteger(stage) || stage < 0 || stage > 31 || !Number.isInteger(score) || score < 1 || score > MOST) return ''; const s = put(rules, 2) + put(stage, 1) + put(score, 5), all = s + check(s); return `DARE-${all.slice(0, 4)}-${all.slice(4, 8)}-${all.slice(8)}`; }
// What some pasted text holds: { kind: 'ok', stage, score }, or only a kind. 'empty', 'progress' (the long code from "Move my progress"), 'old' and 'new' (a code from other rules) or 'bad'. Other words around the code don't matter, nor do small letters, spaces or lost dashes.
function read(text) {
  text = typeof text === 'string' ? text.slice(0, 2e5) : ''; if (!text.trim()) return { kind: 'empty' };
  const up = text.toUpperCase(), whole = up.replace(/[^0-9A-Z]/g, ''), tries = [...up.matchAll(/(?:^|[^0-9A-Z_])DARE(?=((?:[^0-9A-Z]{0,3}[0-9A-Z]){12})(?![0-9A-Z]))/g)].map(m => m[1]); if (whole.length === 12) tries.push(whole);
  for (const t of tries) {
    const s = t.replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); if (s.includes('U') || check(s.slice(0, 8)) !== s.slice(8)) continue;
    const rules = take(s.slice(0, 2)), stage = take(s[2]), score = take(s.slice(3, 8)); if (rules !== T.rules) return { kind: rules < T.rules ? 'old' : 'new' }; if (root.Rules.STAGES[stage] && score) return { kind: 'ok', stage, score };
  }
  return { kind: /CRAG1\s*\./.test(up) ? 'progress' : 'bad' };
}
// True for a friend's code, even a mistyped one, so the "Move my progress" box can say what it is.
const like = text => ['ok', 'old', 'new'].includes(read(text).kind) || typeof text === 'string' && /(^|[^0-9a-z])dare-/i.test(text) && !/crag1\s*\./i.test(text);
const num = n => n.toLocaleString('en-GB'), pts = n => `${num(n)} point${n === 1 ? '' : 's'}`;
const SAY = {
  empty: 'Paste your friend’s code in the box first.', bad: 'That code isn’t quite right. Check each letter, or ask your friend to copy it again.',
  progress: 'That is a “Move my progress” code, not a friend’s score. To bring progress in, open the Book and tap “Move my progress”.',
  old: 'This code is from before the score runs changed, so the two scores wouldn’t compare. Ask your friend to play again and send a new one.', new: 'Your friend has a newer version of the game. Close this page and open it again, then try the code once more.'
};
const words = (name, score, code) => `I scored ${num(score)} on ${name} in Cragmates Defence. Can you beat it?\n${code}`;
// Who won, for the results: [title, line].
const verdict = (mine, theirs) => { const by = Math.abs(mine - theirs); return mine > theirs ? [`You won by ${num(by)}!`, `You scored ${num(mine)}. Your friend scored ${num(theirs)}.`] : mine === theirs ? ['It’s a draw!', `You and your friend both scored ${num(mine)}.`] : ['Your friend won', `You scored ${num(mine)}, and your friend scored ${num(theirs)}. You were ${pts(by)} short.`]; };
// A friend's run leaves the save as it was, whatever happens in it. Only the player's own sound and screen settings carry over, and "settle" adds the run's score to the best ones.
const OWN = ['sound', 'voice', 'calm'], copy = o => JSON.parse(JSON.stringify(o));
const still = (before, now) => { const o = copy(before); for (const k of OWN) if (k in now) o[k] = now[k]; else delete o[k]; return o; };
const settle = (save, stage, score) => { if (score > Math.max((save.score || {})[stage] || 0, (save.dared || {})[stage] || 0)) save.dared = { ...save.dared, [stage]: score }; return save; };
root.Dare = { make, read, like, SAY, words, verdict, copy, still, settle, num };
if (typeof module !== 'undefined') module.exports = root.Dare;
})(globalThis);
