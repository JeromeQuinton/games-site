// The change halfway on a long road: past the gate the sky, the colours and the ground are new. A flash covers the change. Only the look; nothing here touches the ride.
(function (root) {
if (!root.Art) return; const A = root.Art, F = root.Feel, clamp = root.Core.clamp;
const LOOKS = {
  light: { name: 'morning', sky: ['#1f7ad0', '#6cc0f0', '#ffe2a8', '#fff6d8'], sun: [.62, .24, 92, '#fffbe0'], far: ['#f0c8a0', '#d89a98', '#9a6a98'], mist: '#fff0c8', grass: '#4cc060', lip: '#d8ff9a', soil: '#5a4a90', deep: '#352c68', leaf: ['#ff9a5a', '#ffd05a', '#2f9e6a'], bloom: '#ff5d7e', style: 'isles', late: ['#1860c8', '#8ad0f0', '#fff0b0'], flash: '#fff6d0' },
  dew: { name: 'stream', sky: ['#123a8a', '#3a8ad0', '#ffb8a0', '#ffe8b8'], sun: [.7, .4, 78, '#fff0c8'], far: ['#8fb8e8', '#5a8ad0', '#3a60a8'], mist: '#ffe0d0', grass: '#18b8a0', lip: '#c8fff0', soil: '#28407a', deep: '#182852', leaf: ['#ff8a6a', '#ffc85a', '#1a90a0'], bloom: '#ff6fae', style: 'falls', late: ['#1c2a7a', '#8a6ac0', '#ff9a8a'], flash: '#eefcff' },
  fork: { name: 'crown', sky: ['#3a1450', '#a03a68', '#ff8a4a', '#ffe08a'], sun: [.32, .34, 86, '#fff0b0'], far: ['#c8584a', '#8a3458', '#4c1c4c'], mist: '#ffc890', grass: '#e8543a', lip: '#ffd07a', soil: '#4a2448', deep: '#2c1430', leaf: ['#ffb03a', '#ff7a3a', '#a82a4a'], bloom: '#5ff0d8', style: 'trunks', late: ['#24104a', '#a0305a', '#ff9a3a'], flash: '#fff0c0' },
  moth: { name: 'moonlit garden', sky: ['#050a30', '#14307a', '#2f6ab0', '#8fd0d8'], sun: [.3, .2, 44, '#f4fbff'], far: ['#3a62a8', '#223f80', '#142758'], mist: '#a8e0ff', grass: '#7a5cf0', lip: '#d8c8ff', soil: '#221a60', deep: '#120e3c', leaf: ['#2fe0c0', '#5a8aff', '#ff8ad0'], bloom: '#fff08a', style: 'bulbs', stars: 1, late: ['#080830', '#3a2a90', '#c05ab0'], flash: '#d8e8ff' },
  bough: { name: 'far side', sky: ['#33187a', '#8a3fb8', '#ff7f96', '#ffd98a'], sun: [.7, .42, 80, '#fff0c0'], far: ['#c56fc0', '#8a45a8', '#54297f'], mist: '#ffb8c4', grass: '#19b89a', lip: '#b8ffd8', soil: '#4a2a86', deep: '#2b1760', leaf: ['#ff6fa0', '#ffb04a', '#1a8fa8'], bloom: '#ffe14f', style: 'falls', late: ['#2a1470', '#c04fa8', '#ffc070'], flash: '#eefcff' },
  fall: { name: 'last leaves', sky: ['#0c1a4a', '#2a5a90', '#70b8b0', '#ffe8a0'], sun: [.66, .5, 84, '#fff4c0'], far: ['#5a90a0', '#34607c', '#1e3c5a'], mist: '#c8f0d8', grass: '#f08a3a', lip: '#ffe08a', soil: '#2c2a5c', deep: '#18183c', leaf: ['#ffc23a', '#ff6a4a', '#2a8a80'], bloom: '#ff5d8f', style: 'ruins', late: ['#3a2070', '#e06a70', '#ffe090'], flash: '#ffffff' }
};
const light = () => root.Shine || {}; let C = null, warm = [], swapT = 9, done = false, was = null;
// Called for every ride. A road that was left on its far side is put back first.
function start(course, x) {
  if (was) { was.theme = was.base; was = null; } C = null; if (!course.long || !A.T[course.look]) return; C = course; swapT = 9; done = x > C.gate; C.theme = done ? C.look : C.base; was = C;
  warm = done ? [] : [0, 1, 2].map(k => () => light().soon ? light().soon(() => A.layer(C.look, k)) : A.layer(C.look, k)).concat([() => light().ready && light().ready(C.look)]).concat([0, 1, 2, 3, 4].map(k => () => A.plant(C.look, k)));
}
// Once a frame, after the far scenery and before the road. The new pictures are made ready one at a time on the way there.
function step(g, W, H, dt, S) {
  if (!C) return; if (light().work) light().work(); if (dt && S.mode === 'run') {
    if (warm.length && S.x > C.gate - 170 && Math.floor(S.x / 12) !== Math.floor((S.x - S.vx * dt) / 12)) warm.shift()();
    if (!done && S.x > C.gate) { done = true; swapT = 0; while (warm.length) warm.shift()(); if (light().finish) light().finish(); C.theme = C.look; F.start(C); }
  }
  if (swapT < .9) { swapT += dt; const a = clamp(1 - swapT / .9, 0, 1); g.save(); g.globalAlpha = a * a; g.fillStyle = A.T[C.look].flash; g.fillRect(0, 0, W, H); g.restore(); }
}
root.Courses.list.forEach((c, i) => { const t = LOOKS[c.id] || (root.Long.ROADS[c.id] || {}).look; if (t) { t.home = root.Courses.regions.findIndex(r => i >= r.from && i < r.from + r.n); A.T[root.Long.LOOK + i] = t; } });
root.LongShow = { start, step, LOOKS };
})(globalThis);
