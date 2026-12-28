// Runs first on every game page. Opened from the home screen the game already fills the screen, so the page never asks for full screen again and hides its buttons.
if (matchMedia('(display-mode: fullscreen)').matches) for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(document, k, { configurable: true, get: () => false });
