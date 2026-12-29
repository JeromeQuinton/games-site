// Slow painting, done a little at a time so that the page stays free to answer a tap. The painting itself is a generator that yields after each step.
// A browser does part of the work only after the code has finished, so the time a step takes can't be seen while it runs. Each turn is therefore timed to its true end, and the next one does more steps or fewer to fit.
(function (root) {
const MOST = 24, line = [], door = new MessageChannel();
door.port1.onmessage = () => line.shift()();
const later = f => { line.push(f); door.port2.postMessage(0); };   // as soon as the page has had its turn. setTimeout would wait longer
// Something else can come between a turn and its end, such as a picture of the title. Then a turn seems longer than it was, which is what "least" is for.
// "run" does as many steps as should fit in "ms" thousandths of a second, "least" of them at any rate, and answers true once "next" has said it was the last.
function pacer(n = 6) { // "n": how many steps to try first
  return { run(next, ms, least = 1) { const t = performance.now(); let k = 0, done; do { done = next(); k++; } while (!done && k < Math.max(n, least) && performance.now() - t < ms); later(() => { n = Math.max(1, Math.min(MOST, n * 2, Math.round(ms * k / Math.max(.1, performance.now() - t)))); }); return done; } };
}
root.Steps = { later, pacer };
})(globalThis);
