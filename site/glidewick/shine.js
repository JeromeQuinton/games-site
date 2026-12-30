// Richer light: shafts of sun, warm edges on the road, light on water and glass, lanterns that glow, mist with depth. Pictures only: it reads the ride and never changes it.
// Most of it is painted once into pictures the game already keeps (far islands, clouds, plants, sky), so it costs nothing while you ride. The rest is a few shapes a picture,
// and lighter drawing drops those first. Danger stays the brightest and sharpest thing on the screen: no light here is red, hard-edged or in front of a thorn.
// shine-sky.js:  dome, sheet, cloud, far, sea.     shine-road.js:  plant, body, edge, road, front.
(function (root) {
const A = root.Art, clamp = root.Core.clamp, on = {}; const X = root.Shine = { on, begin, sun, warm };
// Everything a part may want to know about this picture. scale: points for one unit of the road. x: the left edge of the screen along the road. calm: motion stands still. wet: a storm or rain is on, so no sunbeams.
function begin(g, C, W, H, cam, scale, prog, time, S, dt, calm) { Object.assign(on, { C, W, H, cam, scale, prog, time, dt, calm: !!calm, lite: !!(root.Feel && root.Feel.lite), theme: C.theme, x: cam.x, speed: S.s || 0, night: C.theme >= 100 && C.theme < 200, wet: !!(root.Weather && root.Weather.on) }); }
// Where the sun or moon stands on the screen, as Feel paints it: x, y, radius, colour.
const TALL = 1.2, RISE = new Set([0, 5, 6, 9, 11, 17]);
function sun(theme, W, H, prog) { const [sx, sy, sr, c] = A.th(theme).sun, y0 = H * -.2 * (RISE.has(theme % 100) ? prog : 1 - prog); return [sx * W, sy * H * TALL + y0, Math.min(sr * W / 390, H * TALL * .14), c]; }
// The colour of the light on this road: the sun's own, warmed by the low sky by day, cool at night.
const kept = {}; function warm(theme) { if (kept[theme]) return kept[theme]; const t = A.th(theme); return kept[theme] = A.mix(t.sun[3], t.night ? '#bcd4ff' : t.sky[3], t.night ? .5 : .35); }
})(typeof window === 'undefined' ? globalThis : window);
