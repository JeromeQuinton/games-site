// Full screen. The first tap on the start screen asks for it, because browsers only allow it from a tap.
// Where a phone can't do it, no button is shown and the game plays as before. Full.button() makes a switch for a menu.
(function () {
'use strict';
const D = document, R = D.documentElement, KEY = 'moss-ember-full', ask = R.requestFullscreen || R.webkitRequestFullscreen, quit = D.exitFullscreen || D.webkitExitFullscreen;
const can = !!(ask && quit && (D.fullscreenEnabled || D.webkitFullscreenEnabled)), on = () => !!(D.fullscreenElement || D.webkitFullscreenElement), watch = new Set();
let was = false, asked = false, busy = false; const keep = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } }, wants = () => { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } };
const sideways = async () => { try { await screen.orientation.lock('landscape'); } catch (e) { } };
async function enter() { if (!can || busy) return can; busy = true; try { await ask.call(R, { navigationUI: 'hide' }); asked = true; return true; } catch (e) { return false; } finally { busy = false; } }
async function leave() { try { await quit.call(D); } catch (e) { } }
async function toggle() { if (on()) { keep(false); return leave(); } keep(true); if (!await enter()) Game.toast('Full screen isn’t allowed here. Try the link in your phone’s browser.', 4); }
function changed() { const now = on(); if (now === was) return; was = now; if (now) sideways(); watch.forEach(f => f()); dispatchEvent(new Event('resize')); if (!now) dispatchEvent(new Event('fullscreen-left')); }
D.addEventListener('fullscreenchange', changed); D.addEventListener('webkitfullscreenchange', changed);
// Any touch on the start screen will do, even one that slides a little and so never counts as a click.
const first = e => { if (asked || !can || on() || !wants() || D.getElementById('title').hidden || e.target.closest?.('.full')) return; enter(); };
D.addEventListener('pointerup', first, true); D.addEventListener('click', first, true);
function button(icon) {
  const b = D.createElement('button'), word = () => { if (!b.isConnected && b.dataset.up) return watch.delete(word); b.dataset.up = '1'; const t = on() ? 'Leave full screen' : 'Full screen'; if (icon) { b.setAttribute('aria-label', t); b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${on() ? 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' : 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6'}"/></svg>`; } else b.textContent = t; };
  b.type = 'button'; b.className = icon ? 'full full-icon' : 'full'; b.onclick = e => { e.stopPropagation(); toggle(); }; watch.forEach(f => f()); word(); watch.add(word); return b; // the menu makes a new one each time, so the ones that have gone are let go of here
}
window.Full = { can, get on() { return on(); }, button, toggle };
})();
