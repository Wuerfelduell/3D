# Arena

One look, several arenas. All arenas share `tiles.jpg` and `arena-look.js`; each has its own folder.

| File | Content |
| --- | --- |
| `<name>/arena.glb` | Shapes only, no pictures. Colour, sky visibility (colour alpha) and a surface type (`_LOOK`: tile layer, gloss, metal, glow) are stored per vertex |
| `<name>/floor-map.jpg` | Floor seen from above, 54 m wide. Red: contact shadows. Green: firelight. Blue: wetness |
| `<name>/fire-light.bin` | Firelight with shadows as a 96 x 24 x 96 volume, so the fires cost the arena nothing per pixel |
| `<name>/arena.json` | Sizes, fires and camera obstacles, same format as before |
| `tiles.jpg` | Four tiling surfaces under each other: wall, carved stone, floor, grain. Red and green are the slope, blue the brightness, so one read per pixel is enough |
| `arena-look.js` | The two materials (stone and floor) for three.js. `dressArena()` puts them on the loaded model |
| `game.patch` | What has to change in the game to use this. From the repository root: `git apply ashen-vigil/asset-sources/arena/game.patch` |
| `arena.glb`, `arena.json`, `sky.jpg` | The arena of 2026-12-21, used by the game until the patch is in. Its scripts are in commit 0aeb998 |

Rebuild: `python src/textures.py tiles`, then `python src/build.py ruins` (about 35 s, `--draft` is faster). Needs numpy and pillow. Only the statue is made in Blender: `blender --background --factory-startup -t 4 --python src/statue_blender.py` writes `src/statue.npz`.

- `src/build.py` bakes and exports, `src/light.py` works out the fixed light, `src/geo.py` has the shapes, and each arena is one file (`src/ruins.py`) with `scene()`.
- Faces that no camera inside the ring can see are removed, so views from outside show gaps.
- `build.py` stops above 190,000 triangles, and nothing may stand inside the 18 m circle.
- `arena-look.js` only adds the first two point lights of the scene per pixel. These must be the ones that move (`bossLight`, `flash`), so create them before the fire lights.
