// Six small friendships, each told in three parts. A part comes only when both are there and it's quiet, on the road or at home, and each is told once.
// The words fit any time and any place. The save keeps save.pairs: a digit for each pair in ORDER (how many parts have been told), then the last digit of the outing the latest was told in, on the road and at home.
// Add a new pair at the END of ORDER, and nothing older moves.
(function (root) {
'use strict';
const C = root.Content;
const PAIRS = C.pairs = {
  // Brass worries about a strap. Sorrel would rather nobody worried.
  'brass+sorrel': [
    [['brass', 'That shield strap’s on its last hole, Sorrel.', 'worried'], ['sorrel', 'It’s got plenty of holes left.', 'calm'], ['brass', 'Those are from moths.', 'worried']],
    [['brass', 'I’ve made you a strap. There’s no hurry about it.', 'calm'], ['sorrel', 'I’ve got a strap.', 'cross'], ['brass', 'I know. This one’s just for your pocket.', 'calm']],
    [['brass', 'You’ve got the new strap on. Did the old one break?', 'surprised'], ['sorrel', 'No.', 'calm'], ['brass', 'Oh.', 'surprised'], ['sorrel', 'It’s a good strap, Brass.', 'happy']]],
  // Moss teaches Nim to sit down. It takes a while.
  'moss+nim': [
    [['nim', 'What do you do, when you sit by the water?', 'calm'], ['moss', 'I sit.', 'calm'], ['nim', 'Yes, but what is it FOR?', 'worried']],
    [['nim', 'I tried sitting. I managed four minutes.', 'proud'], ['moss', 'What happened?', 'calm'], ['nim', 'I made a list of everything I could see.', 'worried'], ['moss', 'Was I on it?', 'happy']],
    [['moss', 'You sat with me for ages yesterday, Nim.', 'happy'], ['nim', 'Did I? How long?', 'surprised'], ['moss', 'Didn’t you write it down?', 'surprised'], ['nim', 'No. I didn’t, did I?', 'happy']]],
  // Nim writes very small. Brass can't quite say so.
  'brass+nim': [
    [['nim', 'Did you read my note, Brass?', 'calm'], ['brass', 'It was a lovely note.', 'worried'], ['nim', 'It said “duck”.', 'cross']],
    [['brass', 'Could you write a bit bigger, Nim?', 'worried'], ['nim', 'That IS big. I could read it from the next hill.', 'surprised'], ['brass', 'You’re an owl, Nim.', 'calm']],
    [['nim', 'I’ve done your notes again. One word to a page.', 'proud'], ['brass', 'That’s all your good paper.', 'worried'], ['nim', 'Yes. Well. It’s got your name on now.', 'calm']]],
  // Purl thinks Sorrel is never frightened.
  'purl+sorrel': [
    [['purl', 'Do you ever get frightened, Sorrel?', 'worried'], ['sorrel', 'Every time.', 'calm'], ['purl', 'You never LOOK it.', 'surprised'], ['sorrel', 'That’s what the shield’s for. I’m behind it.', 'happy']],
    [['purl', 'I tried standing at the front, like you do.', 'worried'], ['sorrel', 'I saw. What was it like?', 'calm'], ['purl', 'Horrible. I’m doing it again tomorrow.', 'proud']],
    [['purl', 'If you’re ever frightened, you can stand behind me.', 'calm'], ['sorrel', 'You’re not very wide, Purl.', 'happy'], ['purl', 'No. But I’d be there.', 'proud']]],
  // Purl has one page left, and won't read it.
  'nim+purl': [
    [['nim', 'You’ve had that library book for weeks, Purl.', 'calm'], ['purl', 'I’ve only got the last page left.', 'worried'], ['nim', 'Then read it.', 'surprised'], ['purl', 'But then it’ll be OVER.', 'sad']],
    [['purl', 'You’ve read my book, Nim. Is the end sad?', 'worried'], ['nim', 'I could tell you.', 'calm'], ['purl', 'DON’T tell me!', 'surprised'], ['nim', 'Then I’ve renewed it. Take as long as you like.', 'calm']],
    [['purl', 'I read the last page. I did it with one eye shut.', 'proud'], ['nim', 'And?', 'calm'], ['purl', 'It says “End of Volume One”.', 'surprised'], ['nim', 'I’ve been carrying the other eleven.', 'happy']]],
  // Something is growing in Brass's spare boot.
  'brass+moss': [
    [['brass', 'There’s something growing in my spare boot.', 'surprised'], ['moss', 'I know. I planted it.', 'proud'], ['brass', 'I need that boot, Moss.', 'worried'], ['moss', 'So does it.', 'calm']],
    [['brass', 'It’s got two leaves now. I turned it round to the sun.', 'proud'], ['moss', 'I thought you wanted your boot back.', 'surprised'], ['brass', 'It’s only a boot.', 'calm']],
    [['moss', 'That plant’s ready to go in the ground, Brass.', 'calm'], ['brass', 'Is it? I’ve got a bigger boot.', 'worried'], ['moss', 'You just like having it about.', 'happy'], ['brass', 'It’s no trouble.', 'calm']]]
};
const ORDER = ['brass+sorrel', 'moss+nim', 'brass+nim', 'purl+sorrel', 'nim+purl', 'brass+moss'], ALL = ORDER.map(() => 3).join('') + '--', WHERE = ['road', 'home'];
// Anything missing or odd counts as not told yet.
function read(save) { const s = save && typeof save.pairs === 'string' ? save.pairs : '', n = Math.max(0, s.length - 2), day = s.length > 2 ? s.slice(-2) : '--'; return { told: ORDER.map((k, i) => i < n && /[0-3]/.test(s[i]) ? +s[i] : 0), day: [...day] }; }
const today = save => String((save.outings || 0) % 10);
// The next part for two of those present, or null. One an outing on the road and one a homecoming. Every pair's first part comes before anybody's second.
function next(save, here, where, rng = Math.random) {
  if (!save) return null; const r = read(save); if (r.day[WHERE.indexOf(where)] === today(save)) return null;
  const l = ORDER.map((pair, i) => ({ pair, step: r.told[i] })).filter(q => q.step < PAIRS[q.pair].length && q.pair.split('+').every(h => here.includes(h))); if (!l.length) return null;
  const low = Math.min(...l.map(q => q.step)), m = l.filter(q => q.step === low), q = m[Math.floor(rng() * m.length)]; return { ...q, lines: PAIRS[q.pair][q.step] };
}
// Kept only once the last line is being said. A part cut short is told again another day.
function tell(save, q, where) { const r = read(save), i = ORDER.indexOf(q.pair); if (i < 0 || r.told[i] !== q.step) return false; r.told[i]++; r.day[WHERE.indexOf(where)] = today(save); save.pairs = r.told.join('') + r.day.join(''); return true; }
root.Pairs = { PAIRS, ORDER, ALL, read, next, tell };
if (typeof module !== 'undefined') module.exports = root.Pairs;
})(typeof window !== 'undefined' ? window : globalThis);
