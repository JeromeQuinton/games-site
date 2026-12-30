# games-site

The K82 Games front page and its four games at https://games.ruzlo.app, for testing. A push to `main` publishes: the Cloudflare Worker `games-site` (`worker/index.js`) serves the `site` folder of the newest commit, which it looks up about once a minute. Search engines are told to stay away.

| Game | Key | Page |
| --- | --- | --- |
| Glidewick | `glidewick` | /glidewick/ |
| Moss & Ember | `moss` | /woodland/ |
| Cragmates Defence | `cragmates` | /cragmates/ |
| Stairway to Heist | `heist` | /heist/ |

## Publishing a new version of a game

    tools/publish.sh <key> <folder with the finished files> "what changed"

It builds that game's page only, checks it in a phone-sized browser, commits and pushes. It is live within about two minutes. Run it from an up-to-date clone.

- Give it the exact files that were just put live, never a working copy.
- Only files that `index.html` loads are taken, plus every `tale-*.js`, `tale*.css`, `book-*.js` and `book.css` in the folder (stories, opened later by the game) and MP3 recordings in the same folder that one of its scripts names in full (`narrator-C1-7d3171.mp3`). End the name with a hash of the sound: phones keep such files for good, so a changed recording needs a new name. It stops if a file holds a private name or an address on claude.ai, or if a game's fonts changed (then run `node tools/get-fonts.mjs <key> <folder>/index.html`).
- The game's files are copied unchanged. `index.html` gains the home screen icon, local fonts and `home-screen.js`.
- Never edit `site` by hand: the next build replaces it.

## The front page

Made from `tools/landing` and `tools/games.json` whenever a game is published, or alone with `node tools/landing/build.mjs`; then `node tools/check.js home`, commit and push.

- A game's name (`short`, or `title` where the front page needs a longer one), line, colour, address, name lettering (`face`, a font in that game's own page) and save name (`save`, only read, for "Carry on") live in `games.json`. To rename a game, change it there.
- The pictures in `art.js` are the games' own title screens without their lettering, held as text because the site serves no webp or jpg files.
- `ride.js` is the company logo. It plays in full on a first visit, briefly on later ones, and once per visit; `?logo=full`, `short` or `off` chooses. After it has played here, a game opened from this page doesn't play its own copy.

## Keep

- This repository is public because the Worker reads it without a password. Put nothing private in files, commit messages or branches.
- A change to `worker/index.js` does nothing by itself: the Worker has to be updated in Cloudflare too.
- Page addresses and each game's save names. Progress lives in the player's browser under this address, and all four games share that store, so save names must stay different between games.
- To move a page, change `slug` in `tools/games.json`, build, and teach `worker/index.js` to send the old address to the new one. Progress survives, because the address before the slash is the same.
