# Ashen Vigil

A third-person boss duel in the browser (three.js, WebGL 2): two arenas, one enemy. It is separate from the Nebelakten playtest in the root of this repository and shares no code with it yet.

## Run

You need Node.js. There is nothing to install, three.js is in `vendor/`.

- Windows: double-click `Play Ashen Vigil.cmd`. It starts a local server and opens Chrome or Edge in full screen.
- Anywhere else: `node server.mjs`, then open http://localhost:5178. `PORT=5179 node server.mjs` picks another port.

Controls: WASD move, mouse camera, wheel zoom, Shift run, Space roll, left click attack, right click heavy, F block (just before a hit: parry), Q lock on, R flask, Esc pause. German and English, settings are kept in the browser profile.

Double-click `Play as Ermittler.cmd`, or add `?hero=ermittler` to the address, to play the detective from Nebelakten instead of the knight. The fight is the same, see `asset-sources/ermittler/README.md`.

Double-click `Play in the Schwellenring.cmd`, or add `?hero=ermittler&arena=schwellenring` to the address, for the moonlit railway court from Nebelakten. Without `arena` you get the cathedral ruins. See `asset-sources/arena/README.md`.

## Folders

| Path | Content |
| --- | --- |
| `src/` | Game code. `world.js` picture, light and mirror; `combat.js` player, boss and move timings; `fighters.js` models and animation; `effects.js` sparks and trails; `main.js` camera, flow and settings |
| `assets/` | Files the game loads |
| `asset-sources/` | Scripts and source files the assets are made from. Each folder has its own README |
| `tools/` | Checks and helpers, see below |
| `ASSET-CONTRACT.md` | File names, clip names and sizes the game expects from the assets |

After rebuilding an asset, run `node tools/sync-assets.mjs asset-sources` in this folder to copy it into `assets/`.

The baked character textures are included, so most changes to the fighters need no Blender. New shapes or colours need Blender 5.2, see `asset-sources/characters/README.md`.

## Check

There is no build step. Open the game with `?bot=0.95` to let a bot play, `?fps` to show the frame rate and `?scale=0.7` to hold the picture size. Then paste a file from `tools/` into the page console:

- `simulate.js` plays 24 fights without drawing them. Set `window.SKILLS=[0.8]` first to run fewer. In 6 fights per level, the 95% bot won 4 or 5 and the 80% bot 0 or 1. Keep results near that: the fair fight is what the owner prefers over the Nebelakten duel.
- `pose.js` freezes a boss move for a picture, for example `window.POSE=['attack_slam',1.3,2]` (move, seconds, phase).
- `bench.js` gives the median frame time at one picture size, `profile.js` splits it by pass and `ab.js` compares single settings.

Frame times only mean something on the target laptop (Intel UHD 620). See `COMPARISON.md` for measurements and for what to take over from Nebelakten 3D.
