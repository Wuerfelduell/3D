# Knight and boss

Both fighters are generated from code. Do not edit the `.glb` files by hand: the next rebuild overwrites them.

| File | What it is |
|---|---|
| `knight.glb`, `boss.glb`, `hits.json` | Finished files for the game. They belong together as one set. |
| `src/geo2.py` | Shapes and colours of both fighters (`src/geo.py` holds the basic shape tools and the swords) |
| `src/clips.py` | All animations and the damage windows |
| `src/core.py` | Skeleton, arm and leg solver, cape simulation, `.glb` writer |
| `src/bake.py`, `src/bake.sh` | Blender: unwraps the models and bakes the textures |
| `src/build.py` | Puts everything together |
| `src/check.py` | Checks a finished file against the game's limits |
| `src/work/*_{metal,cloth}_{base,orm,normal}.png`, `*_uv.npy` | Baked textures, kept so that most changes need no Blender |

## Setup

- Python 3 with `numpy` and `pillow`
- Blender 5.2, only for new textures. Set `BLENDER` to the program's path if it is not called `blender`.
- Node with `three` 0.188, only for previews. Set `THREE_DIR` to the `three` folder.

## Rebuild

Run everything inside `src`. The example is the knight; the boss works the same way.

**Animation, position or brightness changes** (same number of triangles, no Blender):

    python build.py knight final
    python check.py work/knight.glb knight

**New shapes or colours** (needs Blender):

    python build.py knight export
    bash bake.sh knight cloth
    bash bake.sh knight metal
    python build.py knight final
    python check.py work/knight.glb knight

Wait for `export` to finish before baking. When the check says `all passed`, copy `work/knight.glb` over `knight.glb`.

## Keep as they are

The fight's balance depends on the bone names, clip names, clip lengths and `hits.json`. Limits: knight 15,000 triangles, boss 25,000, three materials each, 1024 textures.

## Previews

    node server.mjs
    bash shot.sh test "m=knight&c=idle,run&k=5&w=210&h=250&a=195&night=1" 1050 500

This writes `work/shot_test.png`. `m` is the model, `c` the clips, `k` the frames per clip, `a` the camera angle (0 is the front) and `night=1` dark lighting. Set `BROWSER` to an Edge or Chrome program. In a cloud container that runs as root, also set `BROWSER_FLAGS=--no-sandbox`.
