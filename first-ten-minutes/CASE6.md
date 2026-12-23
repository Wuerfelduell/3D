# Case 6 in 3D: The Thirteenth Guest

Case 6 of Nebelakten follows case 5 in the same page. Texts and story come from the original through `tools/import6.mjs` into `data/case.json`. This file says who owns what and how the parts fit. LOOK.md holds for look and limits, CASE5.md for how the last case was built.

The story in five lines: on every plate from the Ashcombes' ball stands a stranger, and nobody on those plates casts a shadow any more. Price blames the fortune teller. Lucan Mews, assistant of the photographer Ada Whitlock, developed the plates in silver he scraped off the mirrors of the cabinet at the north gate. It holds the shadows, and he puts himself together from them. Beaten in the cabinet, he can be undone: pour the silver back over the mirrors, or smash them.

## Who does what

| Part | Files | Thread |
| --- | --- | --- |
| Ballroom, studio, front of the cabinet at the north gate | `src/ballroom.js`, `src/ball-craft.js`, `src/studio.js`, the front in `src/nordtor.js` / `north-craft.js` | places |
| Cabinet of mirrors | `src/mirrors.js` | lead of case 6 |
| People | rows in `src/cast-outfit.js` / `cast-heads.js` / `cast.js` as before, clothes in `src/cast-ball.js` | characters |
| Clue models, close-ups, notebook pictures | `src/evidence6.js`, `src/clue-*6.js`, `src/clue-pictures.js`, `data/clues/` | clues |
| Music, ambience, voices, blows | `src/sound6.js`, own rows in `src/sounds.js`, `src/voices.js` | sound |
| Shadow, negative and silver slime, story, notebook, map, saves, fights, tests | `src/shades.js`, `src/slime.js`, `src/fight6.js`, the rest | lead of case 6 |

`src/plans6.js` holds every position. The Pratt side story of the original stays out: his night market is not built.

## The places

x is east, z is south, y is up, in metres. References in Nebelakten: `public/sprites/battle/bg_ballsaal.png`, `bg_atelier.png`, `bg_spiegelkabinett.png`, `bg_spiegelkabinett_2.png`, and `public/sprites/ui/scenes/K_szene_*.png`.

**Ballroom of the Ashcombe villa** (`ballsaal`, room, night): hall x 2..32, z 2..19.4, about 8 m high. `export function buildBallroom(material)`.

- Double door in the south wall at x 17 (about 1.8 m wide). The hero arrives at (17, 17.4) looking north.
- North wall: three tall gothic windows with the lit night city behind, wine-red drapes with gold fringe, teal panelling, gilded pilasters. In front of it the long table x 7.4..21.4, z 3.5..4.7, white cloth, thirteen red chairs, candelabra, empty glasses and plates of a ball that ended four days ago. The table is the picture everyone sees first.
- Lady Ashcombe sits on a chair pulled away from the table, seat height .46 at (12.6, 6.9), looking south. On her left a small round table with a candle and empty glasses (13.6, 6.7).
- Chandelier over (17, 10.8), rim at about y 4.6, many candles, the main light. The floor below it stays free: there is a clue on it.
- Floor: diamonds of wine red and ochre, waxed, a little reflection. Confetti, streamers and a few dropped masks at the edges.
- Desk (secretaire) with the guest list x 28.4..30, z 4.2..5, top at y .95, beside it a tray with thirteen used glasses. Large gilded mirrors on the west and the east wall.
- **Fight ground x 19.4..31, z 7.8..17.6, empty and flat.** Keep 1.4 m free ways from the door to Owen (7.2, 12.4), Abel (12.6, 16.4), Lady Ashcombe, the desk and the place below the chandelier.

**Studio Whitlock** (`atelier`, room, night): studio x 2..15.6, z 2..15, dark room x 15.9..27, z 2..15, about 4.2 m high. A wall between them at x 15.6..15.9 with an opening z 8.3..10.9 and a heavy curtain drawn aside. `export function buildStudio(material)`.

- Street door in the south wall at x 7.2 (about 1.2 m). The hero arrives at (7.2, 13.1) looking north.
- Studio: slanted glass roof or tall windows in the west with blue night, painted backdrop with a column, a fern and an empty posing chair in the north-west, prints drying on lines, plate boxes on a shelf (3.6, 1, 3.3) reached from (3.6, 4.3), light table with a lamp below the glass (11.8, .95, 3.3) reached from (11.8, 4.3), for the plate from the ball. Large brass bellows camera on a tripod at (8.6, 7), with a dark cloth; Ada stands beside it at (7.4, 6.4). Lucan sits on a stool, seat .46, at (12.4, 10.4) looking west, before him a small table with lenses (11.5, .74, 10.4).
- Dark room: brick, one red lamp (21, 2.9, 2.5) as the main light, table along the north wall x 18.6..22.6, z 2.4..3.5, top at y .92, with three trays; the clue is the right one (20.6, .92, 2.95). Shelves with bottles, a sink, an enlarger, prints on lines along the walls.
- **Fight ground x 16.4..26.2, z 5.4..13.9, empty and flat.**

**Front of the cabinet** on the square at the north gate: a small fairground front, like a gilded wagon, on the south side: x 20.6..27.4, z 24.9..28, about 5 m high, striped canopy, bent mirrors in brass frames left and right, gas globes, a painted board `SPIEGELKABINETT · HALL OF MIRRORS`, door at (24, 24.9) about 1.2 m wide. The ground before it stays free. The low wall there ends left and right of it.

**Cabinet of mirrors** (`spiegelkabinett`, room): x 2..28, z 2..24.4. South part (z > 14.2) the show: sand, striped canopy, bent mirrors, Orsolya's booth with a bead curtain at (5, 19.6). North part (z < 14.2): violet gloom, broken and scraped mirrors, a camera as large as a wagon at (15, 3). Fight grounds x 16.2..27.2, z 15.4..23 (slime) and x 6.4..23.6, z 5..13.4 (Lucan). `glass(k)`: the shadows in the mirrors move. `smash(i)`: mirror i breaks. `pour(k)`: the silver runs back, 0..1. `wreck(k)`: all of them broken.

Limits per room: 160,000 triangles, 90 calls. Reuse `carve.js`, `crypt-craft.js`, `warehouse-craft.js`, `house-craft.js`, `lumen-craft.js`. The page has 7.4 MB and this case should add less than 0.6.

## The people

Ids as `createActor(id)` knows them. Each one draw call and at most 16,000 triangles. Portraits in Nebelakten `public/sprites/portraits/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `mews` | Lucan Mews (`K_mews_emotions`, `K_mews_enthuellt_emotions`) | studio, sits; cabinet, boss | about 22, thin, pale, black hair, round glasses, shirt sleeves, brass buttons on the waistcoat, stained apron, sleeve garters. `pose: 'sit'` in the studio. Fight actions below |
| `ashcombe` | Lady Cordelia Ashcombe (`K_ashcombe_emotions`) | ballroom, sits | about 60, silver hair put up with a dark comb, grey-blue ball gown with puffed sleeves, lace collar, black fan. `pose: 'sit'` |
| `fotografin` | Ada Whitlock (`E_fotografin_emotions`) | studio | dark hair put up, loose strands, olive jacket, white blouse, straps, small camera on her chest |
| `student` | Owen Pike (`E_student_emotions`) | ballroom | tousled dark hair, round glasses, brown scarf, brown coat, satchel |
| `kutscher` | Abel Crouch (`E_kutscher_emotions`) | ballroom, by the door | bowler hat, sideburns, red nose, olive cape coat, scarf, whip in the hand |
| `wahrsagerin` | Madame Orsolya (`E_wahrsagerin_emotions`) | cabinet, booth | old, dark skin, white braids, one pale blind eye, brown headscarf and shawl with gold coins |
| `offizier` | outline of an officer | ballroom, fight | only his shape counts, I paint him black: peaked cap, epaulettes, long frock coat, sabre as weapon |

**Fight actions**, given as `action`, `progress`, `variant` as before (the blow lands from progress .52 to .68).

| who | action | what |
| --- | --- | --- |
| Lucan, officer | `attack` 0, 1 | two different blows. Lucan: with a camera tripod leg like a cane. Officer: sabre |
| Lucan | `voices` 0..3 | "Zwölf Schatten": four fast throws of the open hands, left and right, as if flinging something |
| Lucan, `fotografin` | `flash` | "Blitzpulver": lifts a tray of flash powder overhead (left hand), it goes off at .52 |
| Lucan | `mask` | "Geborgter Leib": draws something over his shoulders like a coat |
| Lucan, officer | `delay` | "Spiegelsturz": raised high, held long, then down |
| both | `ready`, `hurt`, `down`, `idle`, `talk` | as with Rook. Beaten, Lucan kneels (`pose: 'kneel'`) |

The negative ghost is Ada's or Lucan's figure with a reversed skin, so `flash` and `delay` are wanted for `fotografin` too, if it is cheap.

## The clues

`src/evidence6.js` like `evidence5.js`: `views` has one close-up per id, `buildTraces(world, material)` is called once for `ballsaal`, `atelier`, `spiegelkabinett` and returns `(state, vision, time, dt, reading) => {}`.

| id | where | what |
| --- | --- | --- |
| `guests` | ballroom, desk (29.2, .95, 4.6) | guest list with twelve names and "Miss A. Whitlock, Fotografie", a note in Lady Ashcombe's hand at the side, tray with thirteen used glasses |
| `lamp` | ballroom floor below the chandelier (17, 0, 10.8) | only with Spirit Sight: twelve cold bright spots in the shape of people where shadows should be |
| `ashcombe` | (13.6, .75, 6.7) | candle that casts no shadow of her; only if there is time |
| `plates` | studio, shelf (3.6, 1, 3.3) | boxes of glass plates, some pulled out: a wedding, a dog with a bow |
| `inspect_platte` | studio, light table (11.8, .95, 3.3), only with flag `plate_given` | glass negative of the ball: chandelier, twelve guests, a thirteenth blurred at the back |
| `bath` | dark room, tray (20.6, .92, 2.95) | silver bath with dark flakes that turn away from the light |
| `scraped` | cabinet, west wall (2.5, 1.5, 9.2), seen from the east | tall gilded mirror, its silver scraped off in long clean strips |

Notebook pictures, ids as in `src/clue-pictures.js`: `list_seen`, `no_shadows`, `plate_vision`, `silver_bath`, `mirrors_scraped`, `police_seer` (Price's report), `ashcombe_shadow` (a candle before an empty wall), `orsolya_mews` (tarot card with an empty mirror). Texts are in `data/case.json`. Limits: 12,000 triangles per place, pictures about 6 KB each.

## The sound

Places `ballsaal` (empty hall, candles, a waltz that nobody plays, far away and a little too slow), `atelier` (rain on glass, dripping water, a clock), `spiegelkabinett` (barrel organ from outside, glass that rings by itself, whispering). Voices for `abzug` (cold, breath without a throat), `negativ` (reversed, like a sound played backwards), `slime` (wet glass), `guest` (Lucan, young, twelve others half a beat behind him). Cues: `flashpowder`, `mirror_smash`, `silver_pour`, `shadow_free`, `shutter`. Music: a boss tune for `guest`, the rest may share.

## The fights

Rules in `src/fight-rules.js` and `src/plans6.js`.

| kind | who | blows |
| --- | --- | --- |
| `abzug` | Shadow of an officer | cold grip, flicker (3), under the floor (vanishes, comes back late) |
| `negativ` | Negative ghost | flash (all round, takes composure), turnabout (2), overexposure (very late) |
| `slime` | Silver slime | splashes (4), acid (bleeds), wave (a ring over the floor) |
| `guest` | Lucan Mews | twelve shadows (4), cane, flash powder, borrowed body (heals), fall of mirrors (vanishes into a mirror) |

If the player has proved where the shadows come from (`shadow_bath` certain), Q smashes a mirror: it throws Lucan out of the glass and tears the borrowed shadow off him.

## Where it stands (23 December 2026)

Finished on `claude/project-thread-741gj7`, ready for the lead's build. It starts from e77d2cd (all people and animations, with case 7) and the lead's 32d2b15.

- Story, talks, clues, notebook, map and four endings in German and English; three places and the front at the north gate; seven people; clue models and notebook pictures; four opponents; sound.
- `src/borrowed.js`: the twelve shadows Lucan wears lie like spokes around his feet. Every mirror that breaks sets one free. Beaten, he kneels among them; in the perfect ending they slide off one after the other, in the good one Lady Ashcombe's stays. One mesh, one draw call, 144 triangles.
- The shadow of the officer lies below a chair in the ballroom once it is beaten.

Checked:

- `node qa/play.mjs sixth [seer|early|smash]`: from the title to all four endings, once in English; `fifth to7`: case 5 on through 6 to the end of 7. The guidance leads past the three smaller fights (as in the cases before, they are there for whoever goes near); start, defeat, second try and victory of all four were run separately.
- `qa/starts.mjs` for cases 5, 6 and 7, with "Continue". `npm test`: 161 pass, 13 of them in `qa/fight6.test.mjs` (nerves, burning silver, mirrors, blows announced in time).
- `node qa/case6-scenes.mjs <folder>`: every talk, clue, gate, fight moment and ending, all looked at. `qa/camera.mjs`: the camera is never closer to the hero than 1.6 m in the four fights.
- `node qa/loads.mjs 6`: no shader is built on the first look round or in a fight; each place takes up to 2 s behind the veil in software drawing. Ballroom at most 149,000 triangles and 56 calls, studio 124,000 and 48, cabinet 162,000 and 67.

Win rates of the simulated players (`qa/bots.mjs`: masher, beginner, normal, good, in %): shadow 11, 85, 93, 99; negative ghost 23, 89, 94, 99; slime 12, 81, 96, 99; Lucan 4, 66, 93, 99 (88 instead of 93 for whoever has not found out about the mirrors).

Open: never timed on the Intel UHD 620; sound and voices never judged by ear.
