# Case 9 in 3D: The Star Collector

Case 9 of Nebelakten, “Der Sternsammler”, the last case of chapter 1. Our case 7 already holds the original's cases 7 and 8, so this follows it directly. It keeps the original's number: files end in 9, flags are `briefed_09`, `chapter_09`, and the player reads “Fall IX”. Texts and story come from the original through `tools/import9.mjs`. This file says who owns what and how the parts fit. LOOK.md holds for look, limits and loading, CASE2.md for how a place is built, CASE7.md as the nearest example.

The story in seven lines: at noon a star stands over Kettlegate that was not there yesterday, and it comes closer. Professor Starling, the friendly astronomer of case 4, has vanished from his observatory. Somebody writes letters that blame the investigator for every case. In truth Starling set all of them going: each solved case was a harvest (light, voices, bell sound, shadows, dreams), and what you freed did not go home but flew to his star. On the night of the new moon he brings it down. You go up to the dome alone. The light that drips from the telescope is the first opponent, Starling with his burning glass the second, Starling as a demigod the third, who nearly always wins. Whoever turns the mirror so that the star sees itself, and calls every light by name, sends them home. In the morning you are the wanted one, and Kit hides you at the goods yard until the night train leaves.

## Who does what

| Part | Files |
| --- | --- |
| Crater hill, goods yard | `src/crater.js`, `src/goodsyard.js`, own craft files |
| Bram, Starling's fight moves, the demigod, poses of the prisoners | own `src/cast-star.js`, rows in `cast-outfit.js` / `cast-heads.js` / `cast.js` |
| Creature “Fallen Starlight”, the star itself | `src/starlight.js` |
| Clue models, close-ups, notebook pictures | `src/evidence9.js`, own `src/clue-*9.js`, rows in `src/clue-pictures.js` |
| Music, ambience, voices, blows | `src/sound9.js`, own rows in `src/sounds.js`, `src/voices.js` |
| Dome at night, observatory after Starling, cells, story, fights' rules, scene, tests, everything else | `src/dome.js`, `src/cells.js`, `case9.js`, `scene9.js`, `fight9.js` … |

Everyone works on their own branch, starts from the commit that carries this file, and pushes early. **First a rough version that is complete, then the final one.** Never commit the built HTML. New files only, plus your own rows at the end of shared lists. `src/plans9.js` holds every position; everything named there needs a free way of at least 1.4 m around it. The whole case may add 900 KB to the page: code hardly counts, sounds and pictures do.

x is east, z is south, y is up, in metres. World interface as in CASE2.md and `kontor.js`: return `{root, room, blocks, lamps, span, grounds, mood, update}` plus the functions named here (`room:false` or left out for the open air, see `nordtor.js`, `docks.js`). Every function must work from the first picture on without a new material. Limits per place: 170,000 triangles, 80 draw calls, build under 1.5 s here, no new 1024 texture, no light objects.

## The places

References in Nebelakten, all under `public/sprites/`: `battle/bg_sternwarte.png` (the hill), `battle/bg_sternwarte2.png` (inside), `ui/scenes/kernszenen/ow_f9_stern_*` (the star over the city, the open door with the empty lens cases), `ui/scenes/kernszenen/oy_e9_ernte_*` (ledger, five lights on their way, the eyepiece), `battle/bg_kraterwald_nacht.png`, `battle/bg_ds_endbahnhof_nacht.png`, `battle/bg_ds_nachtzug.png`, `ui/scenes/ds_nachtzug.png`.

**The crater hill** (`krater`, `buildCrater(material)`), open air, x 3..41, z 3..36. This is the first look at the finale, so it should be the most beautiful outdoor place of the game.
- Gate and gas lamp in the south-west at (6.5, 34), where the coach stops; the hero arrives at (7.6, 31.4) looking north-east. A worn path of slabs and earth curves up to the observatory: round building, centre (22, 7), radius 6, dome with a slit, brass telescope looking out, three broad flat steps, door in the south at (22, 13) with a brass star chart on it. The door stands ajar by day of the visit.
- Crater in the east, about x 28..41, z 16..30: broken rim, teal glowing crystals, mist low inside, one burnt tree. The hero can walk up to the rim at (29.2, 23.4), not into it.
- Dead pines in the west and behind the house, a fence along the cliff in the south, beyond it far below the city in teal fog with its lights, clock tower and St. Ebba.
- Above the dome hangs **the star** (from `starlight.js`, `createStar()`), and it must be in the picture when you arrive.
- `night(k)`: 0 grey evening of the first visit, star small and high; 1 night of the new moon, star huge right above the dome, a column of pale light into the slit, everything on the hill throws a shadow away from it. `dawn(k)`: 0..1 first light in the east, star gone. `burst(k)`: 0..1 the star breaks and splinters of light rain on the wood.
- Keep free for the last pictures: x 18..26, z 14..22.

**The goods yard** (`gueterbahnhof`, `buildGoodsYard(material)`), open air, dusk with rain in the air, x 3..35, z 1..21. Epilogue of every ending, no fight.
- Two tracks from west to east in the north (z 6.6 and z 3.4), low platform edge at z 8.4, signals, a water crane, telegraph poles, on the far track coal wagons, behind them sheds and chimneys. The night train comes on the near track.
- `train(k)`: 0 not there, signal red; to 1 it rolls in from the east (engine with lamp and steam, tender, four carriages with warm lit windows) and stands with the first carriage door at (15, 7.6). `steam(k)` 0..1.
- A siding at z 12 with two coal wagons, x 5..12.4 and x 17.6..25, between them a gap. Kit waits at (15, 12.6). The hero arrives at (15.2, 16.8) looking north, or by the city map at (8, 17). Coal heaps, a shed with a lamp, crates, a fence with a gate at (5.2, 19) in the south. On the fence at (22, 1.6, 19.4) hang wanted posters: leave 2 m of plain boards there.

**The dome at night** (`kuppel`, lead). The observatory of case 4 with the telescope moved north and aimed through the slit, a mirror as large as a cart wheel in a brass ring at (11, 1.7, 5.6) facing south, a circle of dried blood with star signs, twelve barrels, five small lights. **Fight ground: circle around (11, 11.9), radius 5.3, empty and flat.** Functions: `star(k)`, `lights(n)`, `mirror(k)` turn, `shatter(k)`, `empty(k)` (telescope gone, day).

**The cells** (`zellen`, lead): corridor x 3..21, z 6..9.2, four cells on its north side behind bars at z 6, each 4.1 m wide and 3 m deep, centres x 5.4, 9.8, 14.2, 18.6. The only lamp hangs over Lucan's cell, a glowing stove stands beside Miriam's and does not help. Way in: the double door in the north wall of the station.

**The observatory after Starling** (`sternwarte`, lead): telescope points up, desk and cases as below.

## The people

Ids as `createActor(id)` knows them. One draw call and at most 16,000 triangles each. Portraits in `public/sprites/portraits/`, sheets in `sprites/characters/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `bram` | Bram Okes, slaughterer (`C_schlachtermeister_emotions`) | North Gate (45.2, 8.4) | a giant with a heavy leather apron, brown stains, slow, says three words a week |
| `astronom` | Starling, as in case 4 | dome, second fight | needs the fight moves below. Weapon: a brass burning glass at a short handle, a piece of star in it |
| `halbgott` | Starling, sequence 4 (`starling2_emotions`, `battle/enemy_starling*`, `ui/scenes/zwischenszenen/k1_starling*`) | dome, third fight | upright all at once, white hair standing, brass half mask with a teal eye, coat turned teal, light running up his arms and in his chest, two thin brass rings turning around him. `lights(n)`: how many of five small lights still orbit him |
| `felix`, `mews`, `gouvernante`, `miriam` | the prisoners | cells | `pose:'cell'`: Felix sits on the bunk and hums; Lucan sits right under the lamp, looks at his own hands; Miss Wren sits upright with folded hands as if at tea; Miriam stands at the back wall with her head turned away and looks round when `look` changes. No weapons, no hats |

**Fight actions of Starling**, `action`, `progress`, `variant` as for Miss Wren (the blow lands from progress .52 to .68), the same names for both figures: `attack` 0, 1 “Brennglas” / “Hand des Halbgotts”; `voices` 0..4 “Sternregen”, five short throws from above; `burn` 0..2 “Brennglas ohne Glas” (only `halbgott`), three straight beams from the palm; `song` “Gestohlene Stimme”, opens a jar at his ear and speaks with somebody else's voice; `harvest` “Ernte”, holds the glass out and draws a thread of light in; `mask` “Geliehener Schatten”, lays somebody else's shadow round himself like a coat; `toll` “Fallender Stern”, very slow, both arms up, then down; `ready`, `hurt`, `down` (falls to one knee), `idle`, `talk`.

**Fallen Starlight** (`createStarlight()` in `src/starlight.js`, creature like `weave.js`, reference `battle/sternlicht_ml*`): 2.1 m, a dripping robe of white light with a crown of rays and no face, sparks run back up. Moves `sparks` (4), `voice` (sings with a stolen voice), `whip`, `glare` (very late and bright). It has to stay readable: dark core lines, wind-ups clearer than the glow.

**The star** (`createStar()` in the same file): four long rays, two short diagonal ones, core and halo that never clip, one or two draw calls, `set({size, glow, close})`, turns to the camera. Used small in the sky of Ashgrove Lane, the North Gate and the docks, large over the crater and in the dome.

## The clues

`src/evidence9.js` like `evidence7.js`: `views` has one close-up per id, `buildTraces(world, material)` is called once for `sternwarte`, `krater`, `gueterbahnhof` and returns `(state, vision, time, dt, reading) => {}`. Visible only from `briefed_09` on (`sternwarte`).

| id | where | what |
| --- | --- | --- |
| `lenses9` | sternwarte, long table I place at (14.2, .78, 4.6), top 1.5 x .6 | two open lens cases, red velvet, every bed empty and tidy; his slippers side by side at (12.2, 0, 17.9) |
| `letters9` | sternwarte, desk top (5.7, .87, 5.2) | drafts in a tiny hand to F. D., L. M., I. W., M. V., star watermark |
| `blotter9` | sternwarte, desk top (4.9, .87, 5.7) | blotter with mirror writing |
| `karte9` | sternwarte, on the wall (3.5, 1.9, 8.6), facing east | newest star chart, the star at the crater's edge, red circle, new moon |
| `ledger9` | sternwarte, shelf in the south-west (5.6, 1.5, 17.0) | hidden, Spirit Sight: a ledger with stars instead of figures glows behind the books |
| `scope9` | sternwarte | picture in the eyepiece: star with five small lights around it |
| `krater_rim` | krater (29.6, 0, 23.4) | splinters of star glass in the grass |
| `steckbrief` | gueterbahnhof, fence (22, 1.6, 19.38), facing north | three wanted posters with the investigator's face, fifty shillings |
| `zettel9` | gueterbahnhof, crate (15.2, .8, 13.2) | ticket to Wexmoor with a slip of paper |

Notebook pictures, ids as in `src/clue-pictures.js`: `packed_lenses`, `letters9`, `blotter9`, `sternkarte9`, `ledger9`, `scope9`, `ada_plate` (glass plate with five bright trails), `marlowe_letters` (anonymous letter with a star watermark), `bram9` (delivery note, twelve barrels), `felix9` (splinter of star glass), `mews9` (piece of silver with a shadow in it), `wren9` (silver yarn), `vey9` (bell mouth with a star), `ezra_lights`. At most 12,000 triangles per place.

## The fights

Rules in `src/fight-rules.js`, numbers in `src/plans9.js`. Goal for simulated players (masher, beginner, normal, good, per cent): starlight about 25, 75, 93, 99; Starling about 20, 65, 90, 98; the demigod about 0, 3, 20, 55. Losing against him is part of the story, and the case goes on. With two sources for the harvest (`d9_ernte` certain) Q calls a name: one of his five lights breaks away and his attack with it.

## Sound

Places: crater hill (wind in dead pines, far dogs, the star hums like Ezra's bells the wrong way round; original music `public/audio/musik/ort_sternwarte.mp3`), dome at night (the star much louder, five stolen voices in it, brass that ticks), cells (Felix hums, water, the stove), goods yard (shunting, a distant whistle, rain on tin; at the end the night train). Voices: `starlight` (Madame Varenne's voice, broken), `starling` and `halbgott` (old man, amused, then very calm; `public/audio/sfx/starling_stern_*`, `starling_verwandlung`, `starling_ende`). Names to `audio.play`: `starname` (a light goes home, like a small bell and one breath), `mirror` (heavy brass turning), `starbreak` (the mirror and the sky break), `starfade`, `transform` (between the second and the third fight), `trainwhistle`, `trainin`, `cellgate`. Fight music for `sternlicht`, `starling`, `halbgott`: the last one should be new, the others may reuse.

Q is called “call by name” in both of Starling's fights once you can prove what he harvested.

## State on 23 December

Finished: playable from the title page and straight on from case 7, also from a save that ended with seven cases, to all four endings, in German and English. 185 tests pass, and `qa/play.mjs saga quick` plays all cases in a row.

| Part | State |
| --- | --- |
| Story, guidance, notebook with its pictures, city map, saves | done, every ending played through, from every ending of case 7 |
| Crater hill `crater.js` | two visits: grey evening with the small star, night of the new moon with the huge one. Coming through the gate the view is tilted up, so the star is in the picture (`cast` in `scene9.js`) |
| Dome `dome.js`, built from `observatory.js` | the sky is made of points, the east and west halves throw no shadow |
| Cells `cells.js` | only whoever is near is drawn, none of the prisoners throws a shadow; in a talk the bars of that cell are left out of the picture |
| Goods yard `goodsyard.js` | the night train rolls in while the last page is read |
| The star over Ashgrove Lane, the North Gate and the docks | `skies` in `scene9.js`, placed so that it is in the picture on arriving |
| The three fights | win rates (masher, beginner, normal, good): starlight 21/59/89/98, Starling 25/68/94/97; the demigod with the names 0/0/20/48, without 0/0/0/21 |
| Loading | no shader is built during play or in a fight (`qa/loads.mjs 9`) |
| Sound | the three fights measured at -19.7 to -23.6 LUFS, peaks below -3.5 dB |

Not done: time on the Intel UHD 620, sound by ear.

Decided along the way: losing against the demigod is no defeat, the case goes on, and winning brings standing. Miriam Vey can only be accused by those who never arrested her. Everybody you arrested sits in the cells, the others are missing there. Marlowe hands out bandages up to five before the last night.
