// The game is played sideways. When the phone (or the app round it) stays upright, this turns the whole page a quarter
// and makes the page's own measurements agree, so no other file has to know. Load it first. Sideways.flip() turns it the other way up.
(function () {
'use strict';
const D = document.documentElement, desc = (o, k) => { for (; o; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d) return d; } };
const iw = desc(window, 'innerWidth'), ih = desc(window, 'innerHeight'), cx = desc(MouseEvent.prototype, 'clientX'), cy = desc(MouseEvent.prototype, 'clientY'), box = Element.prototype.getBoundingClientRect;
const rw = () => iw.get.call(window), rh = () => ih.get.call(window); let on = false, flip = false; try { flip = localStorage.getItem('moss-ember-flip') === '1'; } catch (e) { }
const put = (o, k, get) => Object.defineProperty(o, k, { configurable: true, enumerable: true, get, set() { } });
put(window, 'innerWidth', () => on ? rh() : rw()); put(window, 'innerHeight', () => on ? rw() : rh());
put(MouseEvent.prototype, 'clientX', function () { return !on ? cx.get.call(this) : flip ? rh() - cy.get.call(this) : cy.get.call(this); });
put(MouseEvent.prototype, 'clientY', function () { return !on ? cy.get.call(this) : flip ? cx.get.call(this) : rw() - cx.get.call(this); });
Element.prototype.getBoundingClientRect = function () { const b = box.call(this); return !on ? b : flip ? new DOMRect(rh() - b.bottom, b.left, b.height, b.width) : new DOMRect(b.top, rw() - b.right, b.height, b.width); };
const css = document.createElement('style'); css.textContent = `:root{--l:env(safe-area-inset-left,0px);--r:env(safe-area-inset-right,0px);--top:env(safe-area-inset-top,0px);--foot:env(safe-area-inset-bottom,0px)}
html.turn{--l:env(safe-area-inset-top,0px);--r:env(safe-area-inset-bottom,0px);--top:env(safe-area-inset-right,0px);--foot:env(safe-area-inset-left,0px)}html.turn.flip{--l:env(safe-area-inset-bottom,0px);--r:env(safe-area-inset-top,0px);--top:env(safe-area-inset-left,0px);--foot:env(safe-area-inset-right,0px)}
html.turn body{position:absolute;left:0;top:0;width:var(--w)!important;height:var(--h)!important;transform-origin:0 0;transform:translateX(var(--h)) rotate(90deg)}html.turn.flip body{transform:translateY(var(--w)) rotate(-90deg)}html.turn section,html.turn section *:not(button){touch-action:auto!important}html.turn canvas#c,html.turn #acts *{touch-action:none!important}`; document.head.append(css);
function fit() { on = rh() > rw() * 1.05; D.classList.toggle('turn', on); D.classList.toggle('flip', on && flip); D.style.setProperty('--w', innerWidth + 'px'); D.style.setProperty('--h', innerHeight + 'px'); }
fit(); addEventListener('resize', fit);
window.Sideways = { get on() { return on; }, flip() { flip = !flip; try { localStorage.setItem('moss-ember-flip', flip ? '1' : '0'); } catch (e) { } fit(); dispatchEvent(new Event('resize')); } };
})();
