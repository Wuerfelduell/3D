# Case 3 in 3D: The Choir Sings Elsewhere

Case 3 of Nebelakten follows case 2 in the same page. Texts and story come from the original through `tools/import.mjs` into `data/case.json`. This file says who owns what and how the parts fit. LOOK.md holds for look and limits, CASE2.md for how a place, a clue file and a figure are built.

The story in five lines: a constable carried Hester into the crypt, so there is a mole at the station. The traces lead past an innocent Sergeant Holt to young Constable Thomas Rook, once the choir's soloist. Marlowe orders a raid on warehouse 7 at the canal docks. Inside, two singing zealots guard the gate to the hall, then Rook fights for Miriam Vey, who raised him. She slips away through a trapdoor into the canal. If the hero understood her ritual, the stolen bell of St. Ebba is saved.

## Who does what

| Part | Files | Thread |
| --- | --- | --- |
| Canal docks, warehouse 7 | `src/docks.js`, `src/warehouse.js`, own new `src/docks-*.js` / `src/warehouse-*.js` | places |
| Nine people | `src/cast-outfit.js`, `src/cast-heads.js`, `src/cast-trim.js`, `src/cast.js`, `src/cast-hidden.js`, own new `src/cast-*.js` | figures |
| Clue models, close-ups, notebook pictures | `src/evidence3.js`, own new `src/clue-*3.js`, `src/clue-pictures.js`, `data/clues/` | clues |
| Story, notebook, map, saves, fights, HUD, tests, everything else | the rest | lead of case 3 |

`src/plans.js` and `src/nav.js` hold every position. If one doesn't work for you, tell the lead of case 3 and it is moved there. Work on your own branch from the newest commit and send it to the lead of case 3.

`node qa/case3.mjs <folder> [view ...]` draws fixed views and prints their load. It bundles the sources, no build needed. Add your own views to its list.

## The places

x is east, z is south, y is up, in metres.

**Canal docks** (`docks`, outdoors, late night): walkable 2.2..57 by 6.35..26.9. References: `public/sprites/battle/bg_hafen_nacht.png` in Nebelakten.

- The way in is the west end (2.7, 11.6), with two lamps. A wall, fence or stacked freight closes the map around it.
- Warehouses along the north, fronts at z about 6. **Warehouse 7** is x 25..41, brick and timber, with an arched double door at (33, 6.1), about 3 m wide and 3.2 m high, a big painted 7, a wall lantern, a canopy or hoist beam above. Behind its high windows a weak warm light. `door(k)` opens the double door, k 0 shut to 1 open: warm candlelight falls out over the cobbles.
- Cobbled quay z 6.3..18.4 with rails or cart tracks if you like, stone coping to z 18.9, bollards, rings, crates, barrels, nets, coils of rope. Keep at least 1.6 m free ways between everything.
- Pier A x 19..23, z 18.6..27.4. At its end (21, 25.9) is the cold spot where the drowned Nate waits, so keep 1.5 m free around it. Pier B x 45..49, z 18.6..25.
- A bollard at (46.3, 17) carries the notice (clue thread makes the sheet, you make the bollard, top about y .95, free of rope on its north side).
- Big wooden or iron crane x 50.5..54.5, z 13.5..17. Moored barge x 27..42, z 19.6..23.6 with tarpaulin and a small lit cabin.
- South of it black water with moon and lamp reflections, a bridge with lamps, the city's outline with dome and chimneys, the moon in the south so it glints on the water when you look from the warehouse to the canal.
- People: Price (28.2, 10.2) with a lantern, Tobias (41.8, 16.2) looking out over the water. The hero arrives at (5, 12.4) looking east and comes out of the warehouse at (33, 8.6) looking south.

**Warehouse 7** (`warehouse`, room): hall x 3..27, z 2..20, walkable 3.6..26.4 by 3.2..19.4, about 7 m high with trusses. References: `bg_lagerhaus.png`.

- The double door you come through is in the south wall at x 15, z 20, arched, about 3 m wide. The hero arrives at (15, 17.6) looking north.
- In the north an altar of freight crates under an eye cloth with many candles, x 13.3..16.7, z 4.5..5.5, about 1.05 m high. Behind it an open trapdoor or loading hatch in the floor with black canal water and fog, x 13.6..16.4, z 2.6..4, with a low rail or edge. That is how Miriam leaves.
- The bell of St. Ebba stands in a low timber frame at (19.4, 4.9), about 1.1 m wide and 1.5 m high. The clue thread makes bell and frame, please keep x 18.4..20.4, z 4.1..5.7 empty. Add its walls `[18.7, 4.4, 20.1, 5.4, 1.5]` to `blocks`.
- A circle with an eye on the floorboards, centre (15, 11.4), radius 2.4, teal. `eye(k)`, k 0 dead to 1 glowing. It must be flat, both fights happen on it.
- **The fights need x 6.2..23.8, z 8..17.8 empty and flat**, and the camera needs free air up to y 3.3 from x 4.4 to 25.6 and z 4 to 19. Posts only outside of that.
- West and east walls: racks of crates, barrels, rows of hooks with grey robes, a chain hoist. Tall arched lattice windows in the north with moonlight and teal fog. Big worn floorboards (`grounds` wood).
- A music stand with the hymn sheets at (5.3, 15.4) (clue thread). Crates to sit on at (8.1, 5.6), about .46 m high, their front edge at z 6: Rook sits there after the fight, at (8.1, 6.1) facing south. The two beaten zealots kneel at (4.9, 11.2) and (25.1, 11.2): keep 0.8 m free around them.
- `candles(k)`: all candle flames of the hall, 1 burning to 0 out. When Miriam leaves they all go out at once. The lead dims the baked lamplight at the same time.

A world has the interface described in CASE2.md (`root`, `blocks`, `shades`, `lamps`, `grounds`, `span`, `mood`, `weather`, `fumes(i, random)`, `update(dt, time)`) plus the functions named here. Limits: docks at most 420,000 triangles and 130 draw calls in the worst view, warehouse 160,000 and 90. No light objects, no new full-screen passes, at most one new 1024 texture for both.

## The people

Ids as `createActor(id)` knows them. All of them exist as stand-ins at the end of `cast-outfit.js`: replace the entries. Each one draw call and at most 16,000 triangles. Portraits are in Nebelakten `public/sprites/portraits/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `fenwick` | Dr. Fenwick, doctor (`C_fenwick_emotions`) | station (32.3, 7.5) | grey curly hair, round glasses, short beard, dark coat, green apron |
| `hester_bed` | Hester, saved, on the cot | station (34.74, 9.55), seat .5 m | sits on the edge of the cot with a blanket, tired but awake. `pose: 'sit'` |
| `miriam` | Miriam Vey, leader of the choir (`C_miriam_emotions`) | warehouse (16.7, 6.7) | about 50, silver hair, eyes like winter water, long grey coat. Calm and warm, never a witch |
| `tobias` | Tobias, docker (`C_tobias_emotions`) | docks (41.8, 16.2) | green knitted cap, brown coat, rope over the shoulder |
| `nate` | Nate Lowe, drowned docker (`C_nate_emotions`) | docks, over the end of pier A | a translucent teal ghost with wet hair, feet fading out. `root` may stand .15 m over the ground. Has `fade(k)`, 0 invisible to 1 |
| `zealot_a`, `zealot_b` | man and woman of the choir (`C_cultist_emotions`) | warehouse, fight | blue-grey hooded robes, eye medallion on the chest, a heavy brass candelabrum as weapon. Easy to tell apart at a glance, for example hood up and hood down |
| `rook_bare` | Rook unmasked | warehouse (12.6, 7.1), fight | like `rook` but without helmet, blond hair visible, coat open, eye medallion, truncheon in the hand. The same actor talks, fights and sits beaten. In the talk he holds his constable's cap in the left hand, in the fight he wears it: `cap(k)`, 0 in the hand, 1 on the head |
| `price_lamp` | Price at the raid | docks (28.2, 10.2) | like `price`, holding up a lantern |

**New lasting poses**, given as `state.pose` next to any `action` (`idle` and `talk` still move head, face and hands):

- `sit`: on a seat .5 m high (Hester) or .46 m (Rook), feet on the floor, `root` stays at the floor under the body.
- `kneel`: on both knees, hands behind the head, looking down. For the beaten zealots.
- `sing`: standing, swaying slowly, mouth open to a slow song. For the zealots before the fight.

**New fight actions**, given like the old ones as `action`, `progress`, `variant` (`fight.js` drives them, see `swingPose` there: the blow lands from progress .52 to .68, before that is the announcement, after it the recovery). The timing is fixed by the rules, so please shape the movement inside it and don't move the blow:

| who | action | what | blow after |
| --- | --- | --- | --- |
| zealots | `attack` variant 0 | "Leuchterhieb": wide side blow with the candelabrum | .95 s |
| zealots | `chorus` variant 0, 1, 2 | "Im Chor": both sing out and strike together, three beats: from the left, from the right, from above | .70, 1.00, 1.45 s |
| zealots | `delay` | "Verzögerter Schlag": lifts the candelabrum high over the head early, holds it still for a long time, then strikes down | 1.70 s |
| Rook | `attack` variant 0, 1, 2 | "Dienstschlag" is variant 0. "Drei Schläge" goes through 0, 1, 2 | .85 s, triple .70, 1.05, 1.40 s |
| Rook | `feint` | "Täuschung": swings early, stops halfway at progress .17 to .24, draws back the other way, then strikes for real at .52 | 1.90 s |
| Rook | `guard` | holds the truncheon crosswise in front of the body, progress is how firmly, 0 to 1. The legs keep walking under it | stance |
| Rook | `open` | after the triple he runs out of breath: truncheon down, bent forward, chest open. progress 0 to 1 over the whole time | |
| all | `ready`, `hurt`, `down`, `idle`, `talk` | as with Holt. `down` ends for Rook on one knee, for the zealots on both | |

`weapon` and `weaponTip` as with Holt, for the trail of the blow.

## The clues

`src/evidence3.js`: `views` holds one close-up per id as `[[eye], [target], field of view]`. `buildTraces(world, material)` is called once for each of the worlds `revier`, `ebba`, `docks`, `warehouse` and returns `(state, vision, time, dt, reading) => {}`, called every frame, as in `evidence2.js`. Things that only belong to case 3 show from the flag `briefed_03` on (`state.flags`).

| id | where | what |
| --- | --- | --- |
| `boots` | station, boot rack along the south wall x 29.75..31.15, z 17.8..18.35, about .7 high | several pairs of constables' boots, one pair with yellow clay and grey ash on the soles. Rack and clean boots are always there |
| `roster` | station, on the report desk, sheet at about (17, .85, 9.1) | duty roster: two nights, one name neatly crossed out |
| `holt_desk` | station, Holt's drawer at the duty counter, about (27.3, .8, 12.9) | drawer, opened while reading, note "Für M. V. Alles bereit. H." in stiff letters |
| `locker` | station, lockers along the south wall x 24.1..26.1, z 17.72..18.35, 1.95 high | four narrow lockers, one of them "T. Rook". It stands open after the flag `rook_locker` clue is found or while reading: folded grey choir robe, delivery slip on top. Lockers are always there |
| `cell_sigil` | station, bars of Barnaby's cell, about (9.1, 1.45, 14.4) | a fresh eye in a circle scratched into the iron, visible in spirit sight or once found |
| `bell` | St. Ebba, chapel, (37.2, 16.6) | charred bell frame, about 2 m high, empty: the mount freshly sawn, pale sawdust in the soot. Always there, sawn from the start of case 3 (before that simply empty). Tell me its footprint for the walls |
| `crane_note` | docks, on the bollard (46.3, 17), top about y .95 | notice for night workers, pencil below |
| `ghost` | docks, end of pier A (21, 25.9) | cold spot: frost on the planks, a wet cap, faint teal breath, seen in spirit sight. Only while `state.quests.drowned === 'active'` |
| `hymns` | warehouse (5.3, 15.4) | music stand and dozens of copied sheets |
| no id | warehouse (19.4, 4.9) | the bell of St. Ebba in a low timber frame with rope, half under a grey cloth. The bell is gone and the cloth lies on the floor once the flag `case_03_closed` is set or while `world.gone` is true |

Notebook pictures, same style and size as the others, ids as in `src/clue-pictures.js`: `cell_sigil`, `ash_boots`, `duty_roster`, `planted_note`, `pimm_ledger` (hospital visitors' book with signatures), `rook_locker` (robe and slip), `fenwick_fibres` (dark blue wool in a glass dish), `bell_missing`, `police_report_barnaby`, `halloway_candles` (two silver candlesticks), `halloway_oil` (stamped silver coins with the choir's arms). What only somebody says needs no picture.

The clue texts are in `data/case.json` under `clues`, in the original's words. Limits: about 25,000 triangles more for the station in all, 12,000 for each other place. The page must stay under 6 MB, and is at 5.7 now.

## The fights

Rules in `src/fight-rules.js`, picture and camera in `src/fight.js`, win rates from `qa/bots.mjs`. `bout.foes` holds everybody, `bout.f` is the one you face (Tab switches). With two of them the camera looks over the shoulder that leaves both in sight.

| Won out of 100, with Holt's hint / without | Mashing | Beginner | Normal | Good |
| --- | --- | --- | --- | --- |
| Two singers | 16 / 6 | 70 / 44 | 94 / 79 | 99 / 95 |
| Rook | 7 / 3 | 73 / 33 | 93 / 70 | 100 / 100 |

If you lose, Price pulls you out onto the quay and you can try again at once.

## State

All parts are in: places, people, clues and sound. `node qa/case3-scenes.mjs <folder> [scene ...]` sets up every talk, gate, fight moment and ending in the real page (build first). The built HTML is committed by the lead thread only.
