# Case 2 in 3D: The Ashes of St. Ebba

Case 2 of Nebelakten follows case 1 in the same page. The original's texts and story come from `data/case.json`. This file says who owns what and how the parts fit. LOOK.md still holds for look and limits.

## The places

x is east, z is south, y is up, in metres. `src/plans.js` says where people and things stand and how near you have to be. Don't move them without telling the lead of case 2.

**St. Ebba** (`ebba`, outdoors, night): walkable 3..61 by 4.6..39.4.

- Gate with two lamps in the south at x 32, z 39.6. Main path x 29.5..34.5 from the gate to the chapel, cross path about z 27.6..31 from x 5 to 58. Everything else is grass, trodden earth and graves, walkable between the stones.
- Burnt chapel: inside x 24.5..39.5, z 4.5..19.5. No roof. The south front is broken open between x 29.8 and 34.2. Two rows of broken columns at about x 27.6 and 36.4. Altar about x 29.8..34.2, z 5.2..7.2, with the hymn sheet (30.7, 6.4). Cash book on a broken pew or chest at (37.9, 7).
- Ledger stone over the crypt stairs: x 31.1..32.9, z 7.7..9.9. It always blocks. Closed it is a slightly raised slab with an inscription and an eye in a circle. Open it has slid aside and candlelit steps lead down into the dark.
- Children's graves x 5..18, z 21..27: small crooked stones. The robbed grave is a real pit at x 10.7..12.3, z 23.2..25.6 with a yellow clay heap beside it and the print of a small box at the bottom.
- Moll's hut x 49..57.5, z 19..23.5. The jacket hangs outside at (48.6, 25.3), the spade leans at (57.2, 25.2). Moll stands at (53.4, 26.4) with room around them.
- Moon in the north-north-west behind the chapel, pale cream band low in the north.

**The crypt** (`crypt`, room): hall x 4..22, z 2.5..19.5, walkable 4.4..21.6 by 3..19.3.

- Stairs up in the south at x 13 (z 19 is where you use them). Altar in the north, x 11.6..14.4, z 3..4.0, with the music box on top at (13, 1.05, 3.6). Hester stands at (13, 7.3) on an eye in a circle on the floor.
- Pillars at about x 6.2 and 19.8 leave side aisles, wide enough to walk (at least 0.9 m), from the stairs to the altar.
- The fight happens in x 6.7..19.3, z 9..17.9. Nothing may stand in there and the floor is flat. The camera needs free air up to y 3 inside the hall.

## The interfaces

`buildEbba(material)` and `buildCrypt(material)` return a world:

- `root` (THREE.Group), `blocks` `[[x0, z0, x1, z1, height, id?]]` for walls and things you bump into, `shades` (optional, same form: what throws a soft shadow on the floor; default is `blocks`), `lamps` `[[x, y, z, strength, colour?]]`: **every light source must be in there**, the light on walls and floor is baked from it.
- `grounds` `[[kind, [[x0, z0, x1, z1, y]]]]`, kind `stone`, `wood` or `water`: the shiny floors. Everything else of the ground is geometry in the place itself.
- `span` `[x0, z0, x1, z1]` where dust or ash floats, `weather: 'ash'`, `fumes(i, random)` returns `[x, y, z]` of one ground fog bank (32 of them, about 12 by 3 m).
- `mood`: like the entries of `moods` in view.js, plus `axis` (where the pale band is), `moon` (direction), `ember` (colour of the band), `from` (direction the moonlight comes from).
- `update(dt, time)`. St. Ebba also has `door(k)`, k 0 shut to 1 open. The crypt also has `eye(k)`, k 0 dead to 1 glowing, for the circle on the floor.

`src/evidence2.js`: `views` has one close-up per clue `[[eye], [target], field of view]`. `buildTraces(world, material)` is called once for each of the two worlds, adds that world's clue models to `world.root` and returns `(state, vision, time, dt) => {}`, called every frame. `state` is the case; `has(state, id)` and `state.flags` say what was found or done. `vision` is spirit sight, 0..1.

`src/warden.js`: `createWarden()` returns `{root, weapon, weaponTip, eye, update, dispose}`. Feet, or rather the hem, at y 0, facing +z, about 2.3 m tall. `weapon` and `weaponTip` are points at the wrist and claw tip for the trail. `update(dt, {kind, wind, strike, beat, speed, stride, time, look, hurt, rage, ash})`:

- `kind`: `''` (drifts), `claw`, `chorus`, `delay`, `double`, `rise`, `stagger`, `blind` (salt: he shields his eye, the hem burns away), `down`. His brass crown does not burn: it falls into the ash, stays there and is the first thing to rise again.
- `wind` 0..1 how far the wind-up is, `strike` 0..1 the blow itself, `beat` which blow of a series (0, 1, ...).
- `hurt` 0..1 fresh hit, `rage` 0 or 1 after he has formed anew, `ash` 0..1 how far he has crumbled to ash. `look` is the angle of the player.
- `createChoir(parent)` returns `{burst(position, count, spread), wave(position, radius), update(dt, position, rate), dispose()}`: ash and teal sparks around him, and a ring of sound that runs over the floor and stops exactly at `radius`, because that is how far the blow reaches.

## Limits

- St. Ebba at most 420,000 triangles and 130 draw calls in the worst view, the crypt 160,000 and 90. Figures: one draw call and 16,000 triangles each. The warden 14,000 and at most 4 calls.
- No new full-screen passes, no new shadow lights, no light objects at all (add to `lamps`). All new places and figures together at most two new 1024 textures. Everything is made in code, nothing is loaded.
- Material is the shared `material` with vertex colours and finishes, wherever that is possible.
- The page must stay under 6 MB.

## Who does what

| File | What |
| --- | --- |
| `src/ebba.js` | graveyard, chapel, hut, gate, far background |
| `src/crypt.js` | crypt |
| `src/cast-outfit.js`, `src/cast-heads.js`, `src/cast.js`, `src/cast-hidden.js` | only new rows for `ivy`, `anselm`, `moll`, `agnes`, `hester` |
| `src/warden.js` | the Ashen Warden and his effects |
| `src/evidence2.js`, `src/clue-pictures.js` | clue models, close-ups, notebook pictures |
| everything else | the lead of case 2 |

`node qa/case2.mjs <folder> [view ...]` draws fixed views and prints their load. It bundles the sources, so no build is needed.
