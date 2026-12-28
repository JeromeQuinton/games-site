// Full screen. Browsers only allow it from a tap, so the first touch anywhere asks for it, and so does Play after leaving it. Where a phone refuses, the game carries on in the page.
{
const root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen, buttons = [...document.querySelectorAll('.whole')], isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement), KEY = 'cragmates-window';
let can = !!ask && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false, off = false; try { off = localStorage.getItem(KEY) === '1'; } catch { }
const remember = v => { off = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { } };
function show() { for (const b of buttons) { b.hidden = !can; b.setAttribute('aria-pressed', isFull()); const t = b.querySelector('span'); if (t) t.textContent = isFull() ? 'Leave full screen' : 'Full screen'; else b.setAttribute('aria-label', isFull() ? 'Leave full screen' : 'Full screen'); } }
let busy = false, first = true;
async function enter() { if (!can || busy || isFull()) return; busy = true; const real = navigator.userActivation?.isActive !== false; try { await ask.call(root, { navigationUI: 'hide' }); first = false; try { await screen.orientation.lock('portrait'); } catch { } } catch { if (real) can = false; } busy = false; show(); }   // refused: hide the buttons and play on
async function leave() { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } show(); }
for (const n of ['pointerup', 'click']) document.addEventListener(n, e => { if (!off && !e.target.closest('.whole') && (first || e.target.closest('#play,#second'))) enter(); }, true);
for (const b of buttons) b.addEventListener('click', () => { if (isFull()) { remember(true); leave(); } else { remember(false); enter(); } });
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { show(); if (!isFull()) game.pause(); setTimeout(() => dispatchEvent(new Event('resize')), 250); });
show();
}
