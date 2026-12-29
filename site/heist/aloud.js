// The newsreader: recorded readings of the game's own words. Each line is in a file of its own, fetched just before it's wanted. With no recordings this file does nothing at all.
((root) => {
  // Filled in by add-lines.js: which lines have a recording, and the file each is in, its name written out in full. Only files that exist.
  const FILES = {"SH01":"voice-SH01-dac608.mp3","SH02":"voice-SH02-d5fe65.mp3","SH03":"voice-SH03-fb9e07.mp3","SH04":"voice-SH04-28c61f.mp3","SH05":"voice-SH05-e387c8.mp3","SH06":"voice-SH06-248ebb.mp3","SH07":"voice-SH07-e712ce.mp3","SH08":"voice-SH08-ca86b7.mp3","SH09":"voice-SH09-df06cb.mp3","SH10":"voice-SH10-00ccdc.mp3","SH11":"voice-SH11-3f2b71.mp3","SH12":"voice-SH12-63c825.mp3","SH13":"voice-SH13-683988.mp3","SH14":"voice-SH14-9d2dba.mp3","SH15":"voice-SH15-f98167.mp3","SH16":"voice-SH16-bae59a.mp3","SH17":"voice-SH17-30f03b.mp3","SH18":"voice-SH18-5e98a6.mp3","SH19":"voice-SH19-3751ac.mp3","SH20":"voice-SH20-52924a.mp3","SH21":"voice-SH21-c17eab.mp3","SH22":"voice-SH22-1a949d.mp3","SH23":"voice-SH23-b40371.mp3","SH24":"voice-SH24-c98c8e.mp3","SH25":"voice-SH25-13fa3c.mp3","SH26":"voice-SH26-650339.mp3","SH27":"voice-SH27-5c7601.mp3","SH28":"voice-SH28-e55bdd.mp3","SH29":"voice-SH29-bb7da2.mp3"};
  // Words that are nowhere else on the screen are shown in a strip over the top bar while they are read, never over the floor, and only once they have a recording.
  const NEW = { SH01: 'Good evening. This is The Morning Swag. A burglar is at large tonight. The public is advised to hide its cheese.', SH07: 'We interrupt this burglary. The lights have gone out at the Grand Hotel. Guests are asked not to panic, and to count their moonstones.', SH29: 'The burglar got away.' };
  const PLACE = { hotel: 'SH08', museum: 'SH09', factory: 'SH10', ship: 'SH11', theatre: 'SH12', palace: 'SH13', wedding: 'SH14', library: 'SH15', studio: 'SH16' };
  // The Finders Club, by piece, counting from none. The first names what you fetched and the tenth has no recording planned.
  const PIECE = { 1: 'SH04', 2: 'SH17', 3: 'SH18', 4: 'SH19', 5: 'SH05', 6: 'SH20', 7: 'SH21', 8: 'SH22', 10: 'SH06', 11: 'SH23', 12: 'SH24', 13: 'SH02', 14: 'SH03' };
  const SHORT = ['SH25', 'SH26', 'SH27', 'SH28', 'SH29'], ALL = Array.from({ length: 29 }, (_, i) => 'SH' + String(i + 1).padStart(2, '0')), LATE = 2500, KEEP = 6;
  // ---- saved: aloud { voice: the switch, heard: lines said once and not again }
  const load = old => { const o = old && old.aloud && typeof old.aloud === 'object' ? old.aloud : {}; return { aloud: { voice: o.voice !== false, heard: [...new Set((Array.isArray(o.heard) ? o.heard : []).filter(k => ALL.includes(k)))] } }; };

  let game = null, turn = 0, now = null, strip = null, bare = 0; const got = new Map();
  const has = id => Object.hasOwn(FILES, id), on = () => !!game && game.save.sound && game.save.aloud.voice, heard = id => game.save.aloud.heard.includes(id);
  const done = id => { if (!heard(id)) { game.save.aloud.heard.push(id); game.keep(); } };
  // Only a few are kept ready.
  function fetchLine(id) {
    if (!got.has(id)) { const p = fetch(FILES[id]).then(r => { if (!r.ok) throw Error('missing'); return r.arrayBuffer(); }); p.catch(() => got.delete(id)); got.set(id, p); while (got.size > KEEP) got.delete(got.keys().next().value); }
    return got.get(id);
  }
  const ready = list => { if (on()) for (const id of list) if (has(id)) fetchLine(id).catch(() => {}); };
  // For the title: nothing is fetched until the game itself has loaded and the title has been up for a moment.
  const soon = list => { const go = () => setTimeout(() => ready(list), 1500); if (document.readyState === 'complete') go(); else root.addEventListener('load', go, { once: true }); };
  function words(text) { if (!strip) { strip = document.createElement('div'); strip.id = 'wire'; strip.setAttribute('role', 'status'); strip.append(document.createElement('span')); document.body.append(strip); } strip.lastChild.textContent = text; strip.classList.add('on'); }
  const unsay = () => { clearTimeout(bare); if (strip) strip.classList.remove('on'); };
  function hush() { turn++; unsay(); if (now) { const n = now; now = null; if (n.sound) n.sound.stop(); if (n.end) n.end(false); } }
  // once: never again once it has been heard to start, so that a line somebody cuts short doesn't come back. end(whole): told when it stops. A short call never talks over a long line; a long line waits for a short call.
  function say(id, { once = false, end = null } = {}) {
    if (!game || !has(id) || once && heard(id)) return false; const short = SHORT.includes(id);
    if (now) { if (short && !now.short) return false; if (!short && now.short && !now.next) { now.next = () => say(id, { once, end }); return true; } }
    hush(); const text = NEW[id]; if (text) words(text);
    if (!on()) { if (!text) return false; if (once) done(id); bare = setTimeout(unsay, 1500 + text.split(' ').length * 420); return true; } // read, not heard
    const me = turn, t0 = Date.now(), mine = now = { id, short, end, sound: null, next: null };
    const over = whole => { if (now !== mine) return; now = null; unsay(); if (end) end(whole); if (mine.next) mine.next(); };
    fetchLine(id).then(b => root.Music.decode(b.slice(0))).then(b => { if (me !== turn) return; if (!on() || Date.now() - t0 > LATE) throw Error('late'); mine.sound = root.Music.speak(b, () => over(true)); if (!mine.sound) throw Error('no sound'); if (once) done(id); })
      .catch(() => { if (me !== turn) return; if (!text) return over(false); now = null; if (end) end(false); bare = setTimeout(unsay, 1500 + text.split(' ').length * 420); }); return true; // the words still get their time
  }
  // A story card with a recording: read when it first comes on the screen at the end of a run, and again from its button.
  function card(d, k) {
    const id = PIECE[k]; if (!has(id)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'hear'; const show = v => { b.textContent = v ? 'Stop' : 'Listen'; b.setAttribute('aria-pressed', !!v); }; show(false); d.append(b);
    const go = () => { if (say(id, { end: () => show(false) })) show(true); }; b.addEventListener('click', () => { if (now && now.id === id) return hush(); if (!game.save.sound || !game.save.aloud.voice) { b.textContent = 'The voice is off in Options'; return; } go(); }); d.read = () => { if (root.Moments && Moments.on) return setTimeout(() => { if (d.offsetParent) d.read(); }, 200); go(); }; // not while a big moment covers its words
  }
  root.Aloud = { FILES, NEW, PIECE, PLACE, ALL, load, has, say, hush, ready, soon, card, start(g) {
    game = g; // A tap on any button ends a long line. Steering doesn't, and a short call is over by itself.
    document.addEventListener('click', e => { const b = now && !now.short && e.target.closest && e.target.closest('button'); if (b && !b.classList.contains('hear')) hush(); }, true);
  }, place: loc => PLACE[loc] && !heard(PLACE[loc]) && say(PLACE[loc], { once: true }), check() { if (!on()) hush(); }, get saying() { return now ? now.id : null; } };
})(globalThis);
