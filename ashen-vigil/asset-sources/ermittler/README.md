# Der Ermittler

The hero from Nebelakten in place of the knight: flat cap, long coat with a shoulder mantle, scarf, satchel, belt lantern and a sword cane. Built from code, so do not edit `ermittler.glb` by hand.

**Try it:** open the game with `?hero=ermittler`, for example http://localhost:5178/?hero=ermittler. Without it the knight plays.

| File | What it is |
|---|---|
| `ermittler.glb` | Finished file, copied to `assets/characters/` |
| `src/shape.mjs` | Colours, and the start of the build |
| `src/outfit.mjs` | Coat, boots, gear and cane |
| `src/face.mjs`, `src/tailor.mjs` | Face, hair, cap and the shape tools, taken over from Nebelakten 3D (`src/cast-faces.js`, `src/cast-mesh.js` in the repository root) |
| `src/finish.py` | Puts the shapes on the knight's skeleton and writes the `.glb` |
| `src/preview.mjs` | Pictures of single poses without starting the game |
| `../../src/ermittler.js` | Loads the file in the game and holds its material |

## Rebuild

Python 3 with `numpy` and Node, no Blender. In `src`:

    node shape.mjs && python finish.py

Then run `node tools/sync-assets.mjs asset-sources` in `ashen-vigil`.

## What is the same as the knight

Bones, clip names, clip lengths, blade reach and `hits.json`. `finish.py` compares the blade with the knight's in every frame of every clip and stops if it differs. Only `block` has its own pose: the blade is held across the body with both hands, because there is no shield. In the other clips the left hand hangs loosely where the knight holds up the shield.

`tools/simulate.js` with the same random numbers gave the same 12 fights for both heroes, blow for blow (80% bot 2 of 6 won, 95% bot 5 of 6).

## Material

One mesh, one material, about 19,700 triangles, no image textures. The vertex attribute `_TAILORING` holds roughness, metal, pattern (none, leather, twill, tweed) and glow. `src/ermittler.js` turns it into the picture with `onBeforeCompile` and brings its own edge light. It sets `userData.rim`, so `Fighter` leaves it alone, and `World.lightByFire` chains onto it.
The back of the coat hangs on the three cape bones and the front on the thighs.
