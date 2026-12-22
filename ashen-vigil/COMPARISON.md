# Ashen Vigil and Nebelakten 3D compared

Written 2026-12-22 from the code on `main` (Nebelakten 3D, repository root) and this folder. The owner's verdict: Nebelakten 3D is far ahead in assets and performance, Ashen Vigil has the better fight because the enemy is fair.

## Why Nebelakten 3D is cheap to draw

Read from the code, not yet timed one by one.

| Topic | Nebelakten 3D | Ashen Vigil |
| --- | --- | --- |
| Buildings | Merged into a few buffers with vertex colours and one shared brick texture (`src/carve.js`) | 13.5 MB model with colour, normal and roughness textures |
| Lighting model | `MeshPhongMaterial` for walls and floor (`carve.js`, `surface.js`) | `MeshStandardMaterial` everywhere, which costs more per pixel |
| Lamps | 3 point lights moved to the nearest lamps plus the hero's lantern (`view.js`). All other lamps are glow sprites | 4 fire lights, a boss light and a flash light, all always on |
| Characters | One draw call each: metal, roughness, cloth type and glow are stored per vertex, one small generated pattern gives wool, twill and leather (`cast-mesh.js`) | Several materials with baked textures |
| Contact shadows | Painted once into a map of the floor (`aoMap` in `surface.js`), plus a soft spot under the hero | Shadow map only |
| Shadow and mirror | Take turns, one per frame. Every 6th frame in menus | Take turns since 2026-12-22 |
| Shadow map | 1536 | 2048 |
| Mirror size | 0.35 to 0.6 of the picture height | 0.42 |
| Picture height | Adapts between 540 and 937, or fixed at 570, 810 or 1080 | Adapts between 0.45 and 1 of the window |

## Why its assets look better

- Every figure is made of closed shapes with cuffs, seams, lapels and creases, instead of smooth tubes and spheres.
- Colour separates the parts: brass, iron, leather, twill and tweed each have their own roughness and pattern, and cloth has a soft light edge.
- Faces are modelled (`cast-faces.js`) and clothes differ per person (`cast-outfit.js`).
- Pale fog and strong silhouettes give depth without extra geometry.

## What to take over, in this order

Done on 2026-12-22 in `src/world.js`: 1 (walls, trim and cloth; the floor still uses the full material), 2 (all fires, summed per vertex) and 3.

1. Arena walls and floor to Phong or a similarly cheap material, merged by material.
2. Fire lights: keep the two nearest as real lights, show the rest as glow sprites.
3. Painted contact shadows on the floor.
4. Knight and boss with per-vertex material values and generated cloth, leather and metal patterns, in one draw call each. Keep bone names, clip names, clip lengths and `hits.json`, or the fight changes.
5. Shadow map 1536.

Leave `src/combat.js` timings and damage alone.

## Measurements so far

All on the target laptop, Intel UHD 620.

- Ashen Vigil, version of 2026-12-21, real full-screen window: 50 fps at 1037x583, 52 fps at 883x497. This was before the final models.
- Ashen Vigil at 896x504 while other programs used the laptop: about 24 ms per frame for the version of 2026-12-21, 23 to 35 ms for the version of 2026-12-22. Too noisy to say which is faster.
- Nebelakten 3D, from its own performance file: 60 fps at 570 lines, about 39 fps at 810 lines.

### Both games one after the other

2026-12-22, 00:50, same browser tab, Intel UHD 620. Other programs were loading the laptop heavily, so compare the rows with each other and do not read them as playing speed. Median of 60 frames, each one waited for on the graphics chip.

| Game and scene | Picture | Median | Triangles per frame | Draw calls |
| --- | --- | --- | --- | --- |
| Nebelakten 3D, Ashgrove Lane, low | 1013x570 | 33 ms | 590,000 | 127 |
| Nebelakten 3D, Ashgrove Lane, medium | 1280x720 | 37 ms | 650,000 | 174 |
| Ashen Vigil, boss fight with the new fighters | 896x504 | 32 ms | 113,000 | 34 |
| Ashen Vigil, boss fight with the new fighters | 1152x648 | 38 ms | 113,000 | 34 |

Nebelakten 3D draws about 23% more pixels and almost six times the triangles in the same time. Triangles and draw calls are therefore not our limit, the cost per pixel is. That points to the materials and the number of lights, points 1 and 2 above. It also means the arena can have far more modelled detail than it has now.

This was one run per setting.

### After the first steps

2026-12-22, about 01:05, laptop quieter, the versions timed in turn at 1152x648 with the same frozen pose:

| Change | Before | After |
| --- | --- | --- |
| All fires summed per vertex instead of 4 pixel lights, plain stone on Lambert, painted contact shadows | 23.3 ms | 18.1 ms |
| Sky drawn last from a cube map instead of first from a panorama | 23.6 and 24.1 ms | 22.2 and 21.8 ms |

The second pair was taken a few minutes later under more load, so compare only within a row. Nebelakten 3D took 24 to 25 ms at 1280x720 (medium) between the two. Per pixel both games are now roughly level on this laptop.

### The Ermittler as hero

2026-12-22, about 01:10, three runs each in turn at 1152x648 with the same frozen pose: the knight took 22.1 to 22.2 ms, the Ermittler 21.6 to 21.8 ms. Twelve simulated fights with fixed random numbers ended the same for both heroes.

### The new arenas

2026-12-22, about 01:20, three runs each in turn at 1152x648, same frozen pose, Ermittler as hero:

| Version | Median |
| --- | --- |
| Arena of 2026-12-21 | 17.5 to 17.6 ms |
| New ruins | 17.3 to 17.8 ms |
| Schwellenring | 17.5 to 17.7 ms |

As delivered, the new arenas were about 2 ms slower than the old one. Drawing the fighters first, then the arena, the inlays, the floor and the background, and leaving the flat inlays out of the mirror saved that again. Six simulated fights with fixed random numbers ended the same in both arenas, and one full fight in each was played by the bot with every picture drawn, without graphics errors.

Keeping thin rails and inlays at least two pixels wide (commit 26e16ef), about 01:40, three runs each in turn at 1152x648: Schwellenring 26.0 to 26.6 ms before and 26.6 to 27.1 ms after, ruins 22.3 to 23.4 ms before and 22.7 to 23.3 ms after. At 640x360 the Schwellenring went from 17.4 to 17.8 ms to 17.8 to 18.1 ms. The laptop was busier than in the table above.
