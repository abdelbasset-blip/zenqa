# زنقة (Zenqa)

An original first-person mobile game that runs in the browser: 4 against 4 with bots, in two imaginary Algerian places: a white hillside quarter above the port, and a mud-brick town in the desert. Plant the bomb or defuse it, first to 5 rounds (or 3 for a quick match). Play alone, or with up to 8 friends in a room with a link or a 5-character code.

Its name, map, weapons and characters are its own.

- `index.html`: Three.js picture, touch controls, screens, sound
- `core.js`: rules, map and bots (no dependencies)
- `guide.js`: training, the arrows to the goal, quick team messages
- `art.js`: the eight original characters' faces and the wall paintings, drawn with canvas
- `net.js`: room rules (code, teams, what the host accepts, snapshots)
- `link.js`: connects the phones, directly (WebRTC) or through Supabase Realtime. Nothing is stored
- Tests: `node --test tests/core.test.mjs tests/net.test.mjs tests/guide.test.mjs tests/maps.test.mjs`, bot matches: `node tests/sim.mjs 25 1` (number of matches, map)

Play: https://abdelbasset-blip.github.io/zenqa/
