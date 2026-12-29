// A tap that began before a story opened, or just as it opened, was meant for what was there before. It mustn't close the story, and it mustn't press anything on it or under it.
// "shield" is called when a story opens and "clear" when it closes. In between, a click whose press began too early goes nowhere. Presses are timed by when the finger went down, not by when a busy phone got round to them.
(function (root) {
const JUST = 350, SOON = 400;   // thousandths of a second: how long after a story shows a press still counts as too early, and how soon after a finger lifts its click comes
let until = 0, down = -1e9, up = -1e9, held = false, go = 0;
const when = e => e.timeStamp || performance.now();
addEventListener('pointerdown', e => { if (e.isPrimary === false) return; down = when(e); held = true; }, true);
addEventListener('keydown', e => { if (e.repeat) return; down = when(e); held = true; }, true);
for (const n of ['pointerup', 'pointercancel', 'keyup']) addEventListener(n, e => { if (e.isPrimary === false) return; held = false; up = when(e); }, true);
const stray = e => e.isTrusted && down < until && (held || when(e) - up < SOON);   // a screen reader may click without a press, so a click with no press near it is let through
for (const n of ['click', 'keydown']) addEventListener(n, e => { if (n === 'keydown' && e.key !== 'Escape' || !stray(e)) return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
root.Press = {
  shield() { const n = ++go; until = Infinity; return new Promise(done => requestAnimationFrame(() => setTimeout(() => { if (n === go) until = performance.now() + JUST; setTimeout(done, JUST + 1); }))); },   // counted from when the story can be seen. The promise is kept once it is over
  clear() { go++; until = 0; }
};
})(globalThis);
