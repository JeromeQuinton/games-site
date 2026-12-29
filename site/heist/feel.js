// How a moment feels: loot that flies into the sack, a comic star behind a hit, and the reading of how smoothly the phone draws. Looks only, no rules.
(function (root) {
  const TAU = Math.PI * 2, INK = '#1c1019';
  // Loot leaps from where it lay into the sack, wherever the thief has run to by then.
  function fly(l, run, landed) {
    const x = l.x, y = l.y - (l.on ? 16 : 0), it = { ...l, x: 0, y: 0, on: false, bag: l.bag }, p = { x, y, t: 0, life: 0.34 };
    p.draw = (g, u) => {
      const e = u * u * (3 - 2 * u), tx = run.x - Math.cos(run.dir || 0) * 7, ty = run.y - 26, s = 1.15 - 0.65 * e;
      g.save(); g.translate(x + (tx - x) * e, y + (ty - y) * e - Math.sin(u * Math.PI) * 30); g.rotate((tx < x ? -1 : 1) * u * 2.4); g.scale(s, s); root.Scenery.item(g, it, 0); g.restore();
      if (u > 0.82 && !p.done) { p.done = true; if (landed) landed(); }
    };
    return p;
  }
  // A spiky star that pops up behind the word when something is hit.
  function star(x, y, size, fill = '#fff0b8', rim = '#d8342f') {
    const turn = Math.random() * TAU, long = Array.from({ length: 12 }, () => 0.86 + Math.random() * 0.28);
    const shape = (g, k) => { g.beginPath(); for (let i = 0; i < 24; i++) { const a = turn + i * TAU / 24, r = size * k * (i % 2 ? 0.62 : long[i >> 1]); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } g.closePath(); };
    return { x, y, t: 0, life: 0.42, draw(g, u) {
      const k = u < 0.18 ? 0.5 + u / 0.18 * 0.6 : 1.1 - (u - 0.18) * 0.12; g.save(); g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.translate(x, y); g.lineJoin = 'round';
      shape(g, k); g.fillStyle = rim; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); shape(g, k * 0.72); g.fillStyle = fill; g.fill(); g.restore();
    } };
  }
  // How many pictures a second, on average and in the slowest twentieth. Long gaps (a call, another app) don't count.
  function pace(size = 480) {
    const gaps = []; let at = 0;
    return {
      add(ms) { if (ms > 0 && ms < 250) { gaps[at] = ms; at = (at + 1) % size; return at === 0; } return false; },
      read() { if (gaps.length < 90) return null; const s = [...gaps].sort((a, b) => a - b); const mean = Math.round(1000 / (s.reduce((a, b) => a + b, 0) / s.length)); return [mean, Math.min(mean, Math.round(1000 / s[Math.floor(s.length * 0.95)]))]; },
      clear() { gaps.length = at = 0; }
    };
  }
  // The one signal for a narrow escape, read by anything that wants to show relief. why: 'hand' (a chaser within reach of you falls behind), 'light' (a guard who had
  // half noticed you loses sight of you), 'leap' (you land a leap begun while chased), 'shave' (the rules' own Close shave: a chaser gives up), 'stairs' (you reach the
  // stairs while chased). ago: seconds since. 'hand' and 'light' come at most every two seconds and never beside a tip. Reads the run after each step and never writes to it.
  const narrowEscape = { why: '', ago: 99 };
  const HAND = 26, GONE = 9, LIGHT = 0.45, FELL = 0.12;
  function narrow() {
    const kept = new WeakMap(); let rest = 0, bold = false;
    const tell = s => { narrowEscape.why = s.why; narrowEscape.ago = 0; rest = 2; return s; };
    return (run, dt, evs) => {
      rest -= dt; if (evs.some(e => e.type === 'tip' || e.type === 'caught' || e.type === 'spotted' || e.type === 'bonk')) rest = Math.max(rest, 0.6);
      let out = null, sure = null; const F = run.floor;
      for (const e of evs) { if (e.type === 'leap') bold = !!e.hunted; else if (e.type === 'land') { if (bold) sure = { why: 'leap' }; bold = false; } else if (e.type === 'tip' && (e.why === 'shave' || e.why === 'escape')) sure = { why: e.why === 'shave' ? 'shave' : 'stairs' }; }
      for (const list of [F.guards, F.owner ? [F.owner] : [], F.mob]) for (const g of list) {
        const d = Math.hypot(g.x - run.x, g.y - run.y), a = g.alert || 0; let m = kept.get(g); if (!m) kept.set(g, m = { near: 99, top: 0, was: 0, x: 0, y: 0 });
        if (g.dizzy > 0 || g.ghost || g.mode === 'sleep' || run.leap || run.power || run.stun > 0) { m.near = 99; m.top = 0; m.was = a; continue; }
        if (g.mode === 'chase' && d < HAND && d < m.near) m.near = d; else if (d > 70) m.near = 99;
        if (m.near < 99 && d > m.near + GONE) { m.near = 99; out = out || { why: 'hand', g }; }
        if (g.mode === 'chase' || m.was - a > 0.1) m.top = 0; else if (a > m.top) m.top = a; else if (m.top >= LIGHT && a < m.top - FELL) { m.top = 0; out = out || { why: 'light', g }; }
        m.was = a;
      }
      if (run.over) { bold = false; return null; } return sure ? tell(sure) : out && rest <= 0 ? tell(out) : null;
    };
  }
  // One soft push of the view and back, never a shake. Quick out, slow home.
  function nudge() { let t = 1, x = 0, y = 0; return { go(dx, dy, k) { const d = Math.hypot(dx, dy) || 1; x = dx / d * k; y = dy / d * k; t = 0; }, tick(dt) { t = Math.min(1, t + dt / 0.38); }, get x() { return x * Math.sin(Math.PI * Math.sqrt(t)); }, get y() { return y * Math.sin(Math.PI * Math.sqrt(t)); } }; }
  // A ring of dust puffs rolling out along the floor and thinning away. One entry, however many puffs. gold: a few glints among them.
  const dust = (x, y, n, wide, r = 5, gold = 0) => ({ x, y, t: 0, life: 0.45, draw(g, u) {
    const e = 1 - (1 - u) ** 3, far = 9 + wide * e, dot = (i, m, k, up, size, c) => { const a = i * TAU / m + n; g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(a) * far * k, y + Math.sin(a) * far * k * 0.45 - up, size, 0, TAU); g.fill(); };
    g.save(); g.globalAlpha = 0.8 * (1 - u) ** 1.3; for (let i = 0; i < n; i++) dot(i, n, 0.85 + i * 7 % 4 * 0.1, 3 * e, r * (0.6 + 0.6 * e) * (0.8 + i % 3 * 0.2), '#fff6e2'); for (let i = 0; i < gold; i++) dot(i + 0.4, gold, 1.1, 26 * Math.sin(u * Math.PI), 3 * (1 - u) + 0.6, '#ffd23f'); g.restore();
  } });
  // A throw that hits is seen to hit: the item is at their head within a tenth of a second, while everything holds still for the blow, and drops to where the rules put it.
  const flying = new WeakMap(), SOAR = 0.1;
  function hurl(l, foe) {
    const a = { x: l.from.x, y: l.from.y - 24 }, b = { x: foe.x, y: foe.y - 40 }, it = { ...l, x: 0, y: 0, on: false }, p = { x: l.x, y: l.y, t: 0, life: 0.4 }; flying.set(l, p);
    p.draw = g => { const up = Math.min(1, p.t / SOAR), k = Math.max(0, (p.t - SOAR) / (p.life - SOAR)), x = up < 1 ? a.x + (b.x - a.x) * up : b.x + (l.x - b.x) * k, y = up < 1 ? a.y + (b.y - a.y) * up : b.y + (l.y - b.y) * k * k - Math.sin(k * Math.PI) * 12; g.save(); g.translate(x, y); g.rotate(up < 1 ? up * 2 : 2 - 2 * k); root.Scenery.item(g, it, 0); g.restore(); };
    return p;
  }
  const aloft = l => { const p = flying.get(l); return !!p && p.t < p.life; };
  // Is the phone keeping up? Feel.spare is false while it isn't, and the drawing files then leave out their extras (idle habits, moving rooms, swings, puffs). Slow means under about 40
  // pictures a second for a second and a half; well again means over 52 for six seconds. A phone that has struggled three times keeps to the plain drawing until the page is opened again.
  function sense() {
    let mean = 16, bad = 0, good = 0, times = 0; root.Feel.spare = true;
    return ms => { if (!(ms > 0 && ms < 250)) return root.Feel.spare; mean += (Math.min(ms, 80) - mean) * Math.min(1, ms / 400); const s = ms / 1000; bad = mean > 25 ? bad + s : 0; good = mean < 19.2 ? good + s : 0;
      if (root.Feel.spare && bad > 1.5) { root.Feel.spare = false; times++; good = 0; } else if (!root.Feel.spare && good > 6 && times < 3) { root.Feel.spare = true; bad = 0; } return root.Feel.spare; };
  }
  // Who is about to be after you. It only reads the run, and keeps what it saw in a list of its own. For the drawing and the sound:
  // 'near': somebody close who hasn't noticed yet, and will hear your steps in a moment if you both go on like this. 'up': somebody knocked down who is about to be on their feet.
  const heeded = new WeakMap(), HEED = { ear: 0.45, up: 0.8, by: 90, stay: 0.3, early: 0.5 };
  function heed(run, g) {
    const F = run.floor, now = F.t, x = g.x - run.x, y = g.y - run.y; let m = heeded.get(g); if (m && m.F === F && m.t === now) return m.say;
    if (!m || m.F !== F || !(now > m.t && now - m.t < 0.4)) heeded.set(g, m = { F, x, y, vx: 0, vy: 0, till: -9 });
    else { const dt = now - m.t, k = Math.min(1, dt / 0.07); if (Math.hypot(x - m.x, y - m.y) < 420 * dt + 4) { m.vx += ((x - m.x) / dt - m.vx) * k; m.vy += ((y - m.y) / dt - m.vy) * k; } } // a jump through a hatch isn't a speed
    m.x = x; m.y = y; m.t = now; return m.say = told(run, g, m, now);
  }
  function told(run, g, m, now) {
    const C = root.Core, d = Math.hypot(m.x, m.y); if (d > HEED.by || run.over || run.atStairs || run.gone || run.grace > HEED.early || C.doing(run, 'fade') || (!g.dog && C.hid(run)) || g.tea || g.post || (g.pose && !(g.dizzy > 0 && (run.floor.fickle || run.floor.chaos))) || g.mode === 'sleep') return '';
    if (g.dizzy > 0) return g.dizzy <= HEED.up ? 'up' : ''; if (g.thing || g.mode !== 'patrol' || g.alert > 0 || g.odd || g.duped > 0 || g.admire > 0 || g.peer > 0) return '';
    if (run.ring > 12) { // how long until your ring touches them, as you are both going now
      const ears = run.ring * (g.dog ? (run.perk.pal || 2) * (C.packed(run, 'fish') ? C.GIFTS.fish.dogs : 1) : 1) + C.R, v = m.vx * m.vx + m.vy * m.vy, b = m.x * m.vx + m.y * m.vy, c = d * d - ears * ears, q = b * b - v * c;
      if (b < 0 && v > 400 && (c <= 0 || (q >= 0 && (-b - Math.sqrt(q)) / v < HEED.ear))) m.till = now + HEED.stay;
    }
    return now < m.till ? 'near' : '';
  }
  root.Feel = { heed, HEED, fly, star, pace, narrowEscape, narrow, nudge, dust, hurl, aloft, sense, spare: true };
})(typeof window === 'undefined' ? globalThis : window);
