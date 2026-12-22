# Case 5 in 3D: The Choir in the Bell

Case 5 of Nebelakten follows case 4 in the same page. Texts and story come from the original through `tools/import5.mjs` into `data/case.json`. This file says who owns what and how the parts fit. LOOK.md holds for look and limits, CASE2.md for how a place is built, CASE3.md for how a figure and a clue file work.

The story in five lines: seven women of the old choir are missing, and at night a bell rings by the canal that does not exist. A veiled lady rented Brannock's foundry for three nights and paid in choir silver. It is Miriam Vey with a borrowed face. She has cast the seven voices into a bell to call back her dead daughter Lilian. At new moon it hangs in the resonance chamber under the foundry, behind an angel of bronze. A tuning fork that is off by a hair breaks it.

## Who does what

| Part | Files | Thread |
| --- | --- | --- |
| Foundry, resonance chamber | `src/foundry.js`, `src/foundry-craft.js`, `src/vault.js` | lead of case 5 |
| House Vey | `src/house-vey.js`, `src/house-craft.js` | places |
| People | rows in `src/cast-outfit.js` / `cast-heads.js` / `cast.js` as for case 3, clothes in `src/cast-foundry.js` | characters |
| Clue models, close-ups, notebook pictures | `src/evidence5.js`, own new `src/clue-*5.js`, `src/clue-pictures.js`, `data/clues/` | clues |
| Music, ambience, voices, blows | `src/sound5.js`, own rows in `src/sounds.js`, `src/voices.js` | sound |
| Angel and Voice Eater (no people, so not in the cast), story, notebook, map, saves, fights, tests | `src/angel.js`, `src/eater.js`, `src/fight5.js`, the rest | lead of case 5 |

`src/plans5.js` holds every position. `node qa/places5.mjs <folder> [view ...]` draws fixed views of the three places and prints their load, no build needed. `node qa/case5-scenes.mjs <folder> [scene ...]` draws every talk, gate, ending and fight moment in the built page.

## The places

x is east, z is south, y is up, in metres. References in Nebelakten: `public/sprites/battle/bg_giesserei.png`, `bg_haus_vey.png`, `bg_resonanzkammer.png`, `bg_resonanzkammer_2.png`.

**Brannock's foundry** (`giesserei`, room): hall x 2..32, z 2..20, about 9 m high, sooty brick, iron trusses, skylights with teal night. Gate in the south at x 15, z 20. Casting pit x 12.4..19.6, z 6.2..10.4 with the broken mould (17.2, 8.6) and a church bell on the chain. Furnaces x 3..11, z 2..5.6 in the north-west, crane in the north-east. Tin barrels with the Rust Brothers' mark (3.2, 10.6). Workbench x 27.2..30.4, z 7.9..8.9 with the ledger (28.7, .95, 8.5). Hatch to the chamber x 23.1..25.3, z 12.6..14.2, open after `case_05_showdown`. **Fight ground x 4.2..19.4, z 11.7..18.5, empty and flat.**

**House Vey** (`haus_vey`, room, night, about 3.7 m high): parlour x 3..13, z 3..15, child's room x 13.3..24.4, z 3..15, a wall between them at x 13..13.3 with an open double door z 8.6..10.8.

- House door in the south wall at x 7.2 (about 1.2 m wide). The hero arrives at (7.2, 13.1) looking north.
- Parlour: everything under dust sheets. Desk x 7.3..9.3, z 5.2..6 with the diary (8.3, .8, 5.6). Music cabinet along the north wall x 3.7..5.7, z 3..3.6 with the choir list between the scores (4.7, 1.05, 3.4). Fireplace with a few embers on the north wall at x 10.7. Grandfather clock (12.4, 3.5). Sofa and armchair under sheets around (6.6, 10.2) and (9.6, 10.6), piano under a sheet (4.6, 12.6), covered mirror on the west wall (3.1, 6.6). Oda stands at (4.9, 8.7). Keep 1.4 m free ways from the door to every thing named here and to the double door.
- Child's room, cold moonlight, faded pretty colours: bed x 19.6..21.6, z 3.1..5.7, head at the wall, seat height .5: Lilian's echo sits on its foot end at (20.6, 6) looking south. Toy shelf on the north wall x 14.4..16.6, z 3..3.5 with a doll without a face, a spinning top and one round spot without dust. Dollhouse, rocking horse, wardrobe, window seat, framed music on the wall, all of it outside the fight ground.
- **Fight ground x 14.2..23.5, z 6.6..14.3, empty and flat.** Windows in the east wall and the south wall of the child's room.
- `eye(k)` is not needed. `lamps` as always. Moon through tall windows with curtains, dust in the beams. Limits: 160,000 triangles, 90 calls.

**Resonance chamber** (`resonanzkammer`, room): a round vault, middle (13, 11), radius 9.6, about 8 m high in the middle. Stairs up in the south at x 13. Twelve pillars with teal glass tubes along the wall, seven niches with empty white robes, circles like sound rings cut into the floor. The bell hangs in the north at (13, 4.9), rim at y .75, about 2.3 m wide and 2.5 m high, seven faces with open mouths in the bronze. **Fight ground: circle around (13, 12.4), radius 6.1.** `eye(k)`: the rings on the floor glow. `ring(k)`: the bell swings and glows. `crack(k)`: 0 whole to 1 broken open.

**Changes elsewhere**: Ashgrove Lane gets the Veys' door (north side, x 33.42, the shop sign there now reads VEY), Martha with a wash tub and white sheets (36.6, 29.2), Emil with his easel (33.9, 12.7). At the docks Ben (14.4, 14.4) and Nan on a crate (50.2, 12.3).

## The people

Ids as `createActor(id)` knows them. Each one draw call and at most 16,000 triangles. Portraits in Nebelakten `public/sprites/portraits/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `miriam` | Miriam Vey with half a borrowed face (`C_miriam_emotions`) | chamber, boss | exists from case 3. New: fight actions below. `face(k)`, if you can: 0 her own, 1 the borrowed younger one slipping like wet paper |
| `miriam_bell` | her second form (`enemy_miriam_glocke`, `J_miriam_glocke_emotions`) | chamber, boss | hair loose, the skirt has become a bronze bell with cracks of teal light, wide hem at the floor, so no legs. Same actions |
| `brannock` | Master Hugh Brannock (`J_brannock_emotions`) | foundry (24.2, 8.6) | broad, bald, big grey-brown beard, leather apron, singed eyebrows |
| `oda_vey` | Oda, Miriam's sister (`J_oda_vey_emotions`) | house (4.9, 8.7) | greying dark hair up, mourning dress, brown shawl |
| `lilian_echo` | Lilian's echo, seven years old (`J_lilian_echo_emotions`) | house (20.6, 6) | translucent teal like `nate`, long wavy hair, white collar, a music box in her hands. `pose: 'sit'`, `fade(k)` |
| `nachtwaechter` | Tam Pruett, night watch (`E_nachtwaechter`) | foundry (22.6, 17.3) | domed helmet, white moustache, scarf, cape, lantern |
| `waescherin` | Martha Doyle, laundress | lane (36.6, 29.2) | red hands, rolled sleeves, apron, headscarf |
| `kaminkehrer` | Ben Sotheby, sweep (`E_kaminkehrer`) | docks (14.4, 14.4) | top hat, black with soot, white teeth, brush |
| `kind_streuner` | Nan Kettle, street child (`E_kind_streuner`) | docks (50.2, 12.3) | messy dark hair, much too big green coat. `pose: 'sit'` |
| `kuenstler` | Emil Szabo, painter (`E_kuenstler`) | lane (33.9, 12.7) | blue beret, beard, beige jacket with paint, brush in the hand |
| `chorwaechter` | warder of the choir (`enemy_chorwaechter`) | foundry, fight | older man in a grey-white robe, hand bell on a long stick as weapon |

**Fight actions**, given as `action`, `progress`, `variant` as for case 3 (the blow lands from progress .52 to .68).

| who | action | what |
| --- | --- | --- |
| warder | `attack` 0, 1 | "Taktstock": two blows with the bell stick, left and right |
| warder | `song` | "Gehaltener Ton": arms open, head back, sings one long note. progress is time, he stands still |
| warder | `delay` | "Fortissimo": lifts the bell high, holds it long, then down |
| Miriam | `attack` 0, 1 | "Taktstock": two thrusts with the baton like a conductor's beat |
| Miriam | `voices` 0..3 | "Sieben Stimmen": four fast beats, open hand and baton in turn |
| Miriam | `song` | "Wiegenlied": eyes closed, rocks an invisible child |
| Miriam | `toll` | "Der erste Schlag": raises both arms to the bell very slowly, then lets them fall |
| Miriam | `mask` | "Ein fremdes Gesicht": passes a hand over her face |
| both | `ready`, `hurt`, `down`, `idle`, `talk` | as with Rook |

## The clues

`src/evidence5.js` like `evidence3.js`: `views` has one close-up per id, `buildTraces(world, material)` is called once for `giesserei`, `haus_vey`, `resonanzkammer`, `ashgrove`, `docks` and returns `(state, vision, time, dt, reading) => {}`.

| id | where | what |
| --- | --- | --- |
| `mould` | foundry, in the pit (17.2, 0, 8.6), pit floor at y -1.1 | broken clay mould as tall as a man, inside smooth and cut with staves of music |
| `ledger` | foundry, workbench (28.7, .95, 8.5) | order book, last entry "M. V.", ink pot, a stamped silver coin |
| `tin` | foundry (3.2, 0, 10.6) | full tin barrels, an anchor in a ring of chain burnt into the lids |
| `diary` | house, desk (8.3, .8, 5.6) | diary open on the last page, a child's drawing |
| `choir_list` | house, music cabinet (4.7, 1.05, 3.4) | list of seven names crossed out, a note behind each |
| `toys` | house, shelf (15.5, 1.1, 3.25) | doll without a face, spinning top, the round spot without dust |
| `glocke5` | chamber (13, 0, 4.9) | the lead builds the bell, please only the close-up if you see a better one |
| no id | lane | Martha's tub, washboard, white sheets on a line (z about 31), Emil's easel (33.9, 13.7) with the wet picture of seven white shapes |

Notebook pictures, ids as in `src/clue-pictures.js`: `giessform_seen`, `ledger_mv`, `chorliste_seen`, `diary_lilian`, `ben_slag` (greenish lump of bell metal), `martha_robes` (folded white robes), `emil_fog` (the painting), `hettie_flaw` (silver tuning fork), `police_rost` (Price's report). Texts are in `data/case.json`. Limits: 12,000 triangles per place.

## The fights

Rules in `src/fight-rules.js` and `src/plans5.js`. New: a **song** drains composure while you are near, and only a heavy blow breaks it. A **ring** of sound runs outwards over the floor and hits when it passes you, so roll through it. A **skin** of bronze turns light blows aside until a heavy one cracks it. Miriam **heals** unless she is hit.

| kind | who | blows |
| --- | --- | --- |
| `guard` | Warder, people | baton (2), song, fortissimo (late) |
| `eater` | Voice Eater | whisper (4 fast), swallow (lunges), silence (vanishes, all sound goes away) |
| `angel` | Bronze Angel | bell blow, echo (rings), bronze skin, fall (very late) |
| `miriam` | Miriam, then with the bell | baton (2), seven voices (4), lullaby (song), first stroke (ring through the whole room), a stranger's face (heals) |

Hettie's fork (clues `hettie_flaw` and an hour, link `break_bell` certain): Q strikes the fork instead of the lantern and breaks her song.

Simulated players win this often with everything people told them (masher, beginner, normal, good, in per cent of 100 fights): warder 27, 71, 94, 98. Voice Eater 24, 72, 94, 99. Angel 36, 68, 91, 98. Miriam 16, 69, 88, 99. `qa/fight5.test.mjs` keeps it that way.

The Bronze Angel (`src/angel.js`) and the Voice Eater (`src/eater.js`) are no people. `src/puppet.js` moves them: poses are written down by name (where the body leans, where each hand is and points), a move has a gathering and a landing pose per beat, two arms reach by themselves, cloth and bells swing behind. Both are one mesh with the figures' existing material. `skin` hardens the angel, `hide` makes the Eater a stain on the floor. Beaten, she breaks where the bell begins, and stays beside the ring for the rest of the case.

## Load

Most triangles and draw calls while turning on the spot, medium quality: foundry 194,000 and 72, house 215,000 and 55, chamber 160,000 and 66, the fights up to 219,000 and 79. Ashgrove Lane, measured the same way, needs 952,000 and 235. No shader is built in the open or during a fight (`node qa/loads.mjs 5`). Not timed on the Intel UHD 620.
