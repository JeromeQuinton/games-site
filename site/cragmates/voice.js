// The storyteller: a recorded voice for the ten stories, the first sight of each land and a few calls. The words are always on the screen too, so nothing is lost with it off.
// Each story's recording is its own file, fetched the first time it's wanted. index.html names them in <link rel="voice"> lines, which browsers ignore, so that the web copy brings them along.
(function (root) {
const CALLS = ['summit', 'kettle', 'wood', 'title', 'won', 'lost', 'last', 'boss'], made = {}, asked = {}; let on = true, want = null, stop = null, until = 0;
const file = id => CALLS.includes(id) ? 'calls' : id;
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
// Fetches a recording and settles when it is here, or gives nothing if it can't be had.
function get(id) { const f = file(id); if (made[id]) return Promise.resolve(made[id]); return asked[f] ||= new Promise((yes, no) => { const e = document.createElement('script'); e.src = `voice-${f}.js`; e.onload = yes; e.onerror = () => { delete asked[f]; e.remove(); no(new Error('no voice')); }; document.head.append(e); }), asked[f].then(() => made[id]); }
const Voice = root.Voice = {
  get on() { return on; }, get saying() { return want && performance.now() < until ? want.id : ''; },
  // For the pictures: how many seconds of "id" have been said, -1 while its recording is on the way or while a short call finishes, or nothing if it isn't being told.
  heard(id) { const now = performance.now(); if (want && want.id !== id && CALLS.indexOf(want.id) > 2 && now < until) return -1; return !want || want.id !== id || now >= until ? null : want.began ? Math.max(0, now - want.began) / 1000 : -1; },
  toggle(v) { on = v !== false; if (!on) this.stop(); },
  take(o) { for (const k in o) made[k] = bytes(o[k]); },
  ready(id) { if (on) get(id).catch(() => {}); },
  stop() { want = null; until = 0; if (stop) stop(); stop = null; },
  // A story or a land takes over from whatever is being said. "still" is asked just before it starts, because the recording may take a moment to arrive.
  say(id, still = () => true) {
    if (!on || !root.Sound) return; const rest = want && CALLS.indexOf(want.id) > 2 ? until - performance.now() : 0; if (rest > 0) { const was = want; setTimeout(() => { if ((want === was || !want) && still()) this.say(id, still); }, rest + 150); return; }   // a call is short, so let it finish
    this.stop(); const me = want = { id }; until = performance.now() + 4000;
    get(id).then(b => b && Sound.decode(b)).then(b => { if (want !== me || !on) return; if (!b || !still()) return this.stop(); stop = Sound.speak(b, CALLS.indexOf(id) > 2); me.began = performance.now() + 20; until = me.began + b.duration * 1000; }).catch(() => { if (want === me) this.stop(); });
  },
  // A short call never cuts anyone off. If someone is talking it waits a moment, then gives up.
  call(id, still = () => true, waited = -1) { if (!on) return; if (waited < 0) { setTimeout(() => this.call(id, still, 0), 60); return; } if (this.saying) { if (waited < 5) setTimeout(() => this.call(id, still, waited + 1), 400); return; } if (still()) this.say(id, still); }
};
})(globalThis);
