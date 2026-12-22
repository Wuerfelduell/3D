# Arena

One look, two arenas: `ruins` (the cathedral court, golden evening) and `schwellenring` (limestone court near Dunscar from Nebelakten, moonlit night with gas lamps). All arenas share `tiles.jpg` and `arena-look.js`; each has its own folder.

| File | Content |
| --- | --- |
| `<name>/arena.glb` | Shapes only, no pictures. Colour, sky visibility (colour alpha) and a surface type (`_LOOK`: tile layer, gloss, metal, glow) are stored per vertex |
| `<name>/floor-map.jpg` | Floor seen from above, 54 m wide. Red: contact shadows. Green: firelight. Blue: wetness |
| `<name>/fire-light.bin` | Firelight with shadows as a 96 x 24 x 96 volume, so the fires cost the arena nothing per pixel |
| `<name>/arena.json` | Sizes, fires and camera obstacles, same format as before |
| `tiles.jpg` | Four tiling surfaces under each other: wall, carved stone, floor, grain. Red and green are the slope, blue the brightness, so one read per pixel is enough |
| `arena-look.js` | The two materials (stone and floor) for three.js. `dressArena()` puts them on the loaded model |
| `preview/` | Pictures. `schwellenring-*` and `ruins-low.jpg` are from the game, `arena-*` show the arena of 2026-12-21 |
| `arena.glb`, `arena.json`, `sky.jpg` | The arena of 2026-12-21, no longer used by the game, except `sky.jpg`. Its scripts are in commit 0aeb998 |

Rebuild: `python src/textures.py tiles`, then `python src/build.py ruins` or `schwellenring` (about 35 s, `--draft` is faster). Needs numpy and pillow. Only the statue is made in Blender: `blender --background --factory-startup -t 4 --python src/statue_blender.py` writes `src/statue.npz`.

- `src/build.py` bakes and exports, `src/light.py` works out the fixed light, `src/geo.py` has the shapes, and each arena is one file (`src/ruins.py`, `src/schwellenring.py`) with `scene()`.
- Faces that no camera inside the ring can see are removed, so views from outside show gaps.
- `build.py` stops above 190,000 triangles, and nothing may stand inside the 18 m circle.
- Rails and inlays (`band()` in `src/ruins.py`) store their middle line, width and average colour in `_SIDE` and `_MEAN`. `arena-look.js` uses that to keep them at least 2 pixels wide and in one colour from far away, or they break into dots.
- `arena-look.js` only adds the first two point lights of the scene per pixel. These must be the ones that move (`bossLight`, `flash`).

## How the game uses it

In `src/world.js`, since 2026-12-22.

- `ARENA` at the top of `world.js` picks the arena. `MOOD` holds its light, haze and second phase. It is `ruins` unless the address has `?arena=schwellenring`.
- `dressArena()` replaces the Lambert switch, the floor material and `#contactPrint` for the arena. The fighters keep `lightByFire`.
- `LIGHT_gas_*` empties mark the middle of the lamp glass, 2.94 m up. They get a soft amber glow instead of an open flame.
- The Schwellenring sky has a moon behind violet clouds. Winding tower, chimneys, station and viaduct are in the model, so the painted towers are left out.

## Cost

Drawn without a graphics chip (SwiftShader, 4 cores), so only the comparison counts. Milliseconds per million pixels of the main picture, median of 12, old and new in turns, commit ae69808 with the old arena against the new version with the Schwellenring:

| View | Before | After |
| --- | --- | --- |
| Duel | 228 | 211 |
| West | 159 | 131 |
| South | 172 | 127 |
| Low over the floor | 237 | 183 |

Triangles for a whole frame with shadow and mirror rose from about 340,000 to about 410,000. Timing on the Intel UHD 620 is in `COMPARISON.md`.
