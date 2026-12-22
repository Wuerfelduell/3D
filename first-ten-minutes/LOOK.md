# Look: direction, ownership and limits

Goal: the opening should look like the original *Nebelakten* key art brought into 3D, not like a clean toy town. Fights, texts, endings, positions and collision stay exactly as they are.

## Direction, from the original

Look at these in `Wuerfelduell/Nebelakten` (read only, never change it):

- `docs/steam/satz2/presse_keyart_3840x2160.png`: the target mood. Blue night, wet cobbles with long orange lamp streaks, one lamp at a time, a dark coat against the fog.
- `public/sprites/battle/bg_ashgrove_nacht.png` and `bg_ashgrove.png`: ivy, bow window, pipes, stone steps, arched bridge, chimneys and dome in layers behind.
- `public/sprites/battle/bg_revier.png`: teal brick over dark wainscot, timber posts, worn boards, one warm lamp.
- `public/sprites/portraits/` `AK_*`, `C_*`, `06_investigator*`, `12_agatha_marlowe*`: the faces and clothes.

In short: blue hour just before dawn, with a thin ember band low in the sky. Shadows blue to teal (`#141a2c`, `#1d3040`, `#2c4a4c`), lamplight amber (`#ffb45a`, `#e08a35`), wood and leather brown (`#4a2f20`, `#6b4428`), and little else. The cold blue lamp at the bridge, Greta's flowers, brass and Spirit Sight are the only strong accents. Everything is old, damp and used.

## Second round

The first round (relight, new lane, station, people and hound) is merged at 9c6d0f3. The old list of weak spots is done. Now:

- **Light and integration**: faces in talks, lit windows behind the hound's fog, cheaper drawing for the Intel UHD 620, the weakest pictures that remain.
- **Places**: more detail and life in the lane, the yard and the station.
- **Figures**: smoother movement when walking, talking and fighting.
- **Clues**: Codex's 17 models from `codex/fall1-beweisstuecke` (`props-codex/`), checked, reworked and placed in the game.

## Who owns which file

| Owner | Files |
| --- | --- |
| **Light and integration** (`claude/project-thread-sf8u9q`) | `sky.js view.js lightfield.js resolve.js surface.js dawn.js fight-fx.js fight*.js main.js menu.js style.css nav.js case.js audio.js samples.js index.html build.mjs`, `createMist` in `hound.js`, all of `qa/` that exists already |
| **Places** (`claude/project-thread-28cejp`) | `carve.js relief.js street.js terrace.js iron.js yard.js frost.js station.js station-craft.js station-etching.js station-light.js` |
| **Figures** (`claude/project-thread-waagin`) | `cast.js cast-mesh.js cast-outfit.js cast-heads.js`, `createHound` in `hound.js` |
| **Clues** (own branch) | `props-codex/ evidence.js`, the close-up views in `investigation.js` |

- Second round merged. Work from the latest commit of the light branch on your own branch, only in your files. New files are fine. Need something in someone else's file? Write it in your report and it gets done at integration.
- `surface.js` moved to Light for this round, because the cobbles are the most expensive surface in the game.
- Never commit `Nebelakten-3D.html` on the other branches. It is built at integration.
- Push early and often. I merge the branches here.

## Interfaces that must not change

- `buildStreet(material)`, `buildStation()`, `buildYard(material)` return `{id, root, blocks, lamps, blots, shades, update}`. `lamps` are `[x, y, z, brightness, colour]`. I light from that list, so every lamp that should glow must be in it, and nothing else may add real lights.
- Every place, person, wall and barrier keeps its position (`nav.js`). New solid things need a block and may not narrow a path. The quay beyond the barrier (x 61.7 to 82.2, z 7.4 to 15.1) stays empty for the fight.
- `masonry()` finish values: below -0.5 brick, 0 to 1 gloss, above 1.1 glowing by itself. New ones are welcome. Say which.
- `createActor(id)` returns `{root, update, lantern, weapon, weaponTip}` and keeps every action name and the timing. The swing must land at 58% of its progress and keep its reach, or the fights become unfair.
- `createHound()` keeps `update`, `weapon`, `weaponTip`, `muzzle`, its size (radius .85) and readable wind-ups. The eyes must show in fog.

## Limits for the Intel UHD 620

Measured at 9c6d0f3, averaged per frame with shadows and reflections: street 698k triangles in 172 draw calls, hound fight 327k in 84, Holt 152k in 31. Speed on the chip itself has not been measured.

- Street with everything merged: at most 750k and 180 calls. Places may add 30k triangles and 3 calls, clues 15k and 3 calls. Station: at most 160k triangles.
- One draw call per figure. At most 16k triangles for a talking figure, 14k for the hound.
- At most 6 more textures of 1024 in all of the places. None larger. Figures: one shared 1024 atlas at most.
- No new full-screen passes, no transparent layers that cover much of the screen, no new shadow lights. Detail belongs in vertex colours, in textures and in the existing shaders.
- Everything stays generated in code or small files. The finished HTML stays under 6 MB.

## Before you say it is ready

1. `npm test`, then `npm run build`.
2. `node qa/shots.mjs before` on 9c6d0f3, `node qa/shots.mjs after` on yours, then `node qa/shots.mjs compare before after`. Look at the pairs at full size.
3. `node qa/controls.mjs` prints triangles and draw calls.
4. Report the commit, what changed, the numbers, and what you need from the other files.

Without a GPU everything is drawn in software: export `CHROME_PATH=/opt/pw-browsers/chromium`, pass only the views you need (`node qa/shots.mjs after kit,greta`), and do not judge speed there.
