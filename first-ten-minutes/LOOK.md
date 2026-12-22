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

Since the evening of 22 December. Everyone starts from bb6a0ef or later, works on their own branch and may read everything.

| Owner | Files |
| --- | --- |
| **Light, loading and integration** (`claude/project-thread-sf8u9q`) | `view.js prepare.js pace.js thrift.js resolve.js sky.js lightfield.js`, fade, start and `foresee` in `main.js`, `index.html build.mjs`, the shared scripts in `qa/`, this file |
| **Ermittler** | `cast-hero.js cast-coat.js`, the hero in `cast.js`, `cast-mesh.js cast-outfit.js cast-heads.js cast-trim.js footing.js`, the hero's part of `fight.js` |
| **Enemies** | `hound.js` without `createMist`, `hound-body.js`, `cast-foes.js` (how the bodies of people work in a fight, their recoil and reeling, candlelight and the flash of a hit), `warden.js cast-hidden.js cast-harbour.js`, the poses of Holt, the zealots and Rook in `cast.js`, the enemies' part of `fight.js` |
| **Water, fog, cloth and effects** | `surface.js fight-fx.js life.js dawn.js frost.js`, `createMist` in `hound.js`, moving parts of places (cloth, flames, smoke, leaves), `atmosphere()` in `view.js` |
| **Case 4** (`claude/project-thread-yli8e9`) | new files ending in 4 |
| **Case 5** (`claude/project-thread-1hmtfp`) | new files ending in 5, and the lists that let every case bring its own places, fights and texts (05a522a) |

- `cast.js` and `fight.js` have two owners: change only your own figure's lines, keep every action name and all timings, and tell the other owner about a change to something shared.
- Something you need in someone else's file: write to its owner. New files are always fine.
- Never commit `Nebelakten-3D.html` on the other branches. It is built at integration.
- Push early and often. The branches are merged here: Ermittler, enemies and effects first, then case 4, then case 5.

## Loading

A new shader costs the laptop about half a second, and before `prepare.js` each one was built when it was first seen.

- Everything a place or a fight will ever show must be in the scene, hidden if need be, when it opens. Then it is built behind the veil. `node qa/loads.mjs` must show 0 shaders under "first look round" and "in the fight".
- Reuse `view.material` and existing materials. Don't create materials during play. A copy of a material takes over its `userData`, `onBeforeCompile` and `customProgramCacheKey`.
- `Stage.make()` builds a place in pieces, so the next one gets ready while someone reads. Its `yield`s may stand anywhere nothing is half done.
- "Automatic" follows the steps in `pace.js`: simpler above 20.5 ms a picture, richer again below 17.9.
- The whole page may be up to 8 MB.

## Interfaces that must not change

- `buildStreet(material)`, `buildStation()`, `buildYard(material)` return `{id, root, blocks, lamps, blots, shades, update}`. `lamps` are `[x, y, z, brightness, colour]`. I light from that list, so every lamp that should glow must be in it, and nothing else may add real lights.
- Every place, person, wall and barrier keeps its position (`nav.js`). New solid things need a block and may not narrow a path. The quay beyond the barrier (x 61.7 to 82.2, z 7.4 to 15.1) stays empty for the fight.
- `masonry()` finish values: below -0.5 brick, 0 to 1 gloss, above 1.1 glowing by itself. New ones are welcome. Say which.
- `createActor(id)` returns `{root, update, lantern, weapon, weaponTip}` and keeps every action name and the timing. The swing must land at 58% of its progress and keep its reach, or the fights become unfair.
- `createHound()` keeps `update`, `weapon`, `weaponTip`, `muzzle`, its size (radius .85) and readable wind-ups. The eyes must show in fog.

## Limits for the Intel UHD 620

Measured at 9c6d0f3, averaged per frame with shadows and reflections: street 698k triangles in 172 draw calls, hound fight 327k in 84, Holt 152k in 31. On the chip itself, e6a01b1 in full HD on Low: street 57 pictures a second, St. Ebba 56, hound 55, warden 54. On Automatic it was 40 to 47, on High about 20. The main picture costs most, reflections 2 to 5 ms, shadows up to 4, the final pass about 5.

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
