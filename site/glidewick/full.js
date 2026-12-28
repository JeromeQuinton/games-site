// Full screen. Browsers allow it only from a tap, so the first tap in the game asks. Where a phone can't do it, no button is shown and nothing else changes.
(function (root) {
const D = document, R = D.documentElement, KEY = 'rift-freight-full', ask = R.requestFullscreen || R.webkitRequestFullscreen, quit = D.exitFullscreen || D.webkitExitFullscreen;
const can = !root.GlidewickApp && !!(ask && quit && (D.fullscreenEnabled || D.webkitFullscreenEnabled)), on = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
let was = false, asked = false, at = -9e9; const keep = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } }, wants = () => { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } };
async function enter() { asked = true; at = performance.now(); if (!can) return false; try { await ask.call(R, { navigationUI: 'hide' }); return true; } catch (e) { return false; } }
async function toggle() { asked = true; if (on()) { keep(false); at = performance.now(); try { await quit.call(D); } catch (e) { } return true; } keep(true); return enter(); }
async function changed() { const now = on(); if (now === was) return; was = now; at = performance.now(); if (now) try { await screen.orientation.lock('landscape'); } catch (e) { } dispatchEvent(new Event('resize')); dispatchEvent(new CustomEvent('fullscreen', { detail: now })); }
D.addEventListener('fullscreenchange', changed); D.addEventListener('webkitfullscreenchange', changed);
// Once a visit, on the first touch anywhere, unless it was switched off before. A locked button never sends a click, so it is caught as the finger lifts.
const first = e => { if (!asked && can && !on() && wants() && !e.target.closest('.full')) enter(); };
D.addEventListener('click', first, true); D.addEventListener('pointerup', e => { if (e.target.closest(':disabled')) first(e); }, true);
root.Full = { can, get on() { return on(); }, toggle, get fresh() { return performance.now() - at < 1500; } };
})(window);
// Phones from before 2022 cannot draw a rounded box, so here is one.
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) { if (Array.isArray(r)) r = r[0]; r = Math.min(Math.abs(r), Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value(i) { return this[i < 0 ? this.length + i : i]; } });
