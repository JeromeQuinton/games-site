// Decides how sharply the fight is drawn: fewer pixels when pictures keep coming late, and back again when that doesn't help or is no longer needed. Only the numbers are here; game.js does the drawing.
(function (root) {
const FULL = 2, LEAST = 1, STEP = .5;
const LATE = .0215;          // seconds: a picture that took longer than this came late
const PATIENCE = 1;          // seconds of late pictures before anything changes
const SETTLE = .7, WATCH = 1.5;   // after a change, wait, then watch whether it helped
const HELP = .93;            // it helped if pictures now take less than this share of the time
const REST = 12, TRIES = 2;  // how long to leave it after a change that didn't help, and how often to try in one run
let sharp = FULL, late = 0, usual = 0, trial = null, rest = 0, vain = 0, seen = 0, slow = 0;
const change = to => { const was = sharp; sharp = to; late = 0; return was !== to; };
const lower = from => { trial = { ...from, t: 0, time: 0, n: 0 }; return change(Math.max(LEAST, sharp - STEP)); };
// How often the title and the map are drawn. They move slowly, so 30 pictures a second look the same as 60, and 15 are enough once nobody has touched the screen for a while. This saves battery and heat.
let touched = 0; if (root.document) for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) root.document.addEventListener(e, () => { touched = performance.now(); }, { capture: true, passive: true });
root.Smooth = {
  pause(calm) { const quiet = performance.now() - touched; return calm && quiet > 2000 ? 500 : quiet > 20000 ? 62 : 30; },   // thousandths of a second between pictures. On a calm screen nothing on the map moves by itself
  get sharp() { return sharp; },
  // Call once a picture with its length in seconds. True means the sharpness has just changed. Late time is counted, not late pictures, so a very slow phone waits no longer than a fairly slow one.
  step(dt) {
    const behind = dt > LATE; seen += dt; if (behind) slow += dt; usual = usual ? usual + (dt - usual) * Math.min(1, dt * 2) : dt; rest = Math.max(0, rest - dt); late = Math.max(0, Math.min(PATIENCE, late + (behind ? dt : -.6 * dt)));
    if (trial) {
      trial.t += dt; if (trial.t > SETTLE) { trial.time += dt; trial.n++; } if (trial.t < SETTLE + WATCH) return false;
      const now = trial.time / trial.n, was = trial; late = 0;
      if (was.low) { trial = null; if (was.low < now * HELP) { seen = slow = 0; return change(LEAST); } vain++; rest = REST; return false; }
      if (now <= LATE || now < was.usual * HELP) { trial = null; seen = slow = 0; return false; }
      if (sharp > LEAST) return lower(was);   // a screen shows pictures at fixed moments, so one step may not be enough to reach the next one
      // Fewer pixels seem not to have helped, so give the sharpness back and watch again. If pictures then come later still, it was the fight that grew busier, and fewer pixels did help.
      // If not, the phone is held up by something else, such as a screen that shows only 30 a second.
      trial = { low: now, t: 0, time: 0, n: 0 }; return change(was.sharp);
    }
    return late >= PATIENCE && sharp > LEAST && !rest && vain < TRIES && lower({ sharp, usual });
  },
  // A new run. If the last one was drawn with fewer pixels and kept up easily, try one step sharper. A phone that fewer pixels never helped gets one try, not two.
  fresh() { const easy = seen > 20 && slow < seen * .05; trial = null; vain = vain >= TRIES ? TRIES - 1 : 0; late = usual = rest = seen = slow = 0; return easy && sharp < FULL && change(Math.min(FULL, sharp + STEP)); }
};
if (typeof module !== 'undefined') module.exports = root.Smooth;
})(globalThis);
