# Case 4 in 3D: The Stolen Voices

Case 4 of Nebelakten follows case 3 in the same page. Texts and story come from the original (`src/data/case_04.json`, `dialogues/nordtor.json`, maps `nordtor`, `theater`, `uhrturm`, `gaskanaele`, `sternwarte`). This file says who builds what and how the parts fit. LOOK.md holds for look and limits, CASE2.md for how a place, a clue file and a figure are built, CASE3.md as an example.

The story in six lines: the diva of the Lumen theatre has lost her voice in the middle of the second act, and the clock of the north gate stopped at 3:33 and strikes three notes. The police suspect Pell, the silent mask maker. In truth Felix Dunmore, the prompter, once a boy of Vey's choir, catches voices in phials of star glass and carries them through an old gas main into the clock tower. Mott's plan, a trapdoor under the stage and a ghost made of gas lie on the way. In the tower Felix sings with a dozen stolen voices. If the hero understood the glass and the clock, every voice finds its way home.

## Who does what

| Part | Files | Thread |
| --- | --- | --- |
| Five places | `src/nordtor.js theater.js clocktower.js gasworks.js observatory.js`, own new `src/*-craft.js` | places |
| People and foes | `src/cast-*.js`, new `src/cast-north.js`, `src/gasghost.js`, `src/clockwork.js` | figures |
| Clue models, close-ups, notebook pictures | `src/evidence4.js`, own new `src/clue-*4.js`, `src/clue-pictures.js` | clues |
| Sound of the five places, voices of the foes | `src/audio.js voices.js sounds.js`, `sound/` | sound |
| Story, notebook, map, saves, fights, tests, everything else | the rest | lead of case 4 |

Two waves. **First wave**: everything without a mark. **Second wave**, marked (2): the two side stories of these places, the masked player and the clockwork guard. Please push the first wave as soon as it stands, piece by piece, and send the commit to the lead of case 4. The goal is a complete playable case at 19:30 Vienna, so first wave by about 18:00, second by about 18:45. Rough but complete beats perfect but missing.

`src/plans4.js` holds every position. Everything named here is a free way of at least 1.6 m around it. If a position doesn't work, tell the lead of case 4.

Limits for the Intel UHD 620: `nordtor` at most 420,000 triangles and 130 draw calls in the worst view, `theater` 200,000 and 90, `uhrturm` 200,000 and 90, `gaskanaele` 130,000 and 60, `sternwarte` 110,000 and 60. No light objects, no new full-screen passes, at most two new 1024 textures for all five. Entering a place already takes seconds on that laptop: a place should build in under 1.5 s here, so repeat finished pieces instead of carving each one. The page is at 5.4 MB and should stay near 6.

## The places

x is east, z is south, y is up, in metres. World interface as in CASE2.md (`root blocks shades lamps grounds span mood weather fumes update`), plus the functions named here. Builders: `buildNordtor(material)`, `buildTheater`, `buildClocktower`, `buildGasworks`, `buildObservatory`. World ids are `nordtor theater uhrturm gaskanaele sternwarte`. Order of importance: theater, uhrturm, nordtor, gaskanaele, sternwarte.

**Lumen theatre** (`theater`, room). Reference: `public/sprites/battle/bg_theater.png`, taken literally: you stand on the stage and look out into the dark house. The whole walkable part is the stage and its wings, all at height 0, x 2.8..33, z 3.4..14.5.
- Footlights (shells with a warm flame) along z 14.7, x 11..25, the prompter's box as a low hood at (18, 14.5) opening to the stage. South of it, only to look at, the house 1.1 m lower, z 15.5..29: rows of worn red seats, two tiers of boxes left and right, a dark chandelier, everything fading into teal dusk. Cobwebs, torn red and gold curtain gathered at both sides, a wide gilded arch above.
- North, z 3..3.6: painted backdrop of the city at night with moon and dome (as in the picture), flats in front of it, a gilded stage throne at about (13, 4.2). Rigging, ropes and sandbags above 4 m.
- **The fight needs x 11..25, z 4.8..13.6 empty and flat**, and free air for the camera up to y 3.3 from x 9.4 to 26.6, z 4 to 17 (over the footlights into the house is fine).
- Trapdoor in the boards at (18, 9.2), about 1.4 m square, flush. `trap(k)`, 0 shut to 1 open: lid up, steps going down, a faint yellow light from below.
- West wing: stage door at (3, 12.4) in the west wall, where the hero comes in, looking east. Pell's corner: bench x 4.1..5.5, z 5.4..7.8 with plaster faces, white half masks on the wall, slate board; he stands at (6.3, 6.6). Costume rack at (9.6, 3.9), clothes on a rail (2: one coat hangs apart).
- East wing: the diva's dressing room, half open: folding screen, chaise longue, gramophone, fan mail, roses. Dressing table against the east wall at (32.1, 6.4): the clue thread makes table and mirror, please keep x 31.5..33, z 5.4..7.4 empty and add the block. The diva sits on a stool (seat .5 m) at (29.7, 9.3), looking west.

**Clock room of the tower** (`uhrturm`, room), x 2..28, z 2..22, about 8 m high. References: `bg_uhrturm.png`, `ui/scenes/kernszenen/ov_f4_turmuhr_20.png`, `ox_e4_phiolen_26.png`.
- North wall: the big dial seen from inside, about 5.6 m across, centre (15, 5.1, 2.2), warm milky glass lit from behind, the hands at 3:33. It is the light of the room. `dial(k)`, 1 normal, up to 2 for the flash of a stroke. Around it gears of iron and brass, some turning slowly, x 4.5..12 and 18..25, z 2.4..3.6, hammers and a chime of bells at the upper right. A heavy pendulum with a brass ball swings at (15, 3..0.9, 3.1).
- Between the gears at (9.3, 3.9) a gap where the cracked phial is stuck (clue thread). At (20.6, 3.7) the shelf with dozens of phials, clue thread too: keep x 19.2..22, z 3.2..4.1 empty and add the block.
- **Two fights need x 6.2..23.8, z 7..16.8 empty and flat**, camera air up to y 3.3 from x 4.4 to 25.6, z 4.6 to 19. Posts and stairs outside of that.
- South-west: Hettie's workshop, bench x 3..5.2, z 17.6..19.8, gears, clocks, a lamp, she stands at (6.4, 18.7). West wall at (3, 7.6) a tool shelf (2: shards on it). South: the stairs down at (15, 21.6), where the hero arrives looking north, and a cellar hatch or heavy door at (24.4, 21).
- Behind the dial and through arched windows the blue night. Ropes, a cot and a candle in the north-west: Felix hides here. A wall of old choir pictures at (25.8, 4..7).

**The square at the north gate** (`nordtor`, outdoors, night, light rain), walkable 2.2..55 by 6.35..25.6. References: `bg_nordtor_nacht.png`, `E_szene_turmuhr.png`, `ov_f4_turmuhr_08.png`.
- North side from west to east: a shop front, the **Lumen theatre** x 8..22 with columns, canopy with bulbs or gas jets, lettering LUMEN, double door at (15, 6.1), a poster column at (9.4, 7.8); the **clock tower** x 29.5..38.5, slender, at least 20 m high, gothic, the lit dial at 3:33 high above, arched door at (34, 6.1); a low brick front with hooks and an awning as the slaughterhouse x 42..49, shut.
- East end: the old north gate, two crenellated towers and an arch with a portcullis, x 52..57, z 9..17, fog and lamps behind it.
- Centre: open cobbles, a carriage without a horse at about (22, 13), a bench, a chestnut stove glowing at (26, 17), lamps. South-east at (41, 19.6) an open manhole with a low rail, trestles, a gas lamp and pipes: Mott sits beside it. South side z 25.6..27: low wall and a row of house fronts with a few lit windows, no doors needed.
- West end (2.7, 12): the way in with two lamps. The hero arrives at (5, 12.6) looking east. From there you should see theatre, tower and gate in one picture.

**The old gas main** (`gaskanaele`, room), x 2..42, z 2.6..13.8, vaulted, about 4.4 m high. Reference: `bg_gaskanaele.png`, `ox_e4_phiolen_04.png`.
- West part x 2..14.4 and east part x 29.8..42: tunnel with a walkway z 4.6..9 and a channel of green water z 9.2..11.6 behind a low edge. Middle: a vaulted chamber x 14.4..29.8, z 3..13.4, where the channel runs under iron grating, so **x 15.2..29, z 4..12.4 is empty and flat** for the fight.
- Fat riveted pipes along the walls, valves, gauges, yellow gas lamps, luminous moss. A leaking pipe with a big valve wheel on the north wall at (22, 1.3, 3.2). `gas(k)`: 1 yellow haze and hissing leak, 0 clean air. `valve(k)`: wheel turned 0 to 1.
- Ladder up to the square at (2.8, 7), stairs or ladder up to the trapdoor at (9, 4.7) in the north wall, iron door to the tower at (41.5, 7). At x 30.4..31 the bricked-up wall that somebody opened: a rough hole z 5.6..8.6, the bricks neatly stacked at (31.2, 5.2), "Für M." in chalk on one.

**The observatory** (`sternwarte`, room), round, centre (11, 11), radius 8.2, dome about 7 m high with an open slit to the stars in the north. References: `bg_sternwarte.png`, `bg_sternwarte2.png`.
- Big brass telescope on an iron pier in the middle (block about 1.2 m around (11, 10.4)), eyepiece at (9.6, 1.45, 11.7). It points down through the slit at the city. Shelves, orrery, star maps on a desk at (5.2, 5.6), lens cases, teal glimmer from a crystal in a glass dome. Door in the south at (11, 19), the hero arrives at (11, 16.6) looking north.

## The people and foes

Ids as `createActor(id)` knows them. Each one draw call and at most 16,000 triangles. Portraits in `public/sprites/portraits/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `souffleur` | Felix Dunmore, prompter (`C_souffleur_emotions`, `E_souffleur_enthuellung`, `battle/enemy_felix.png`, `ui/scenes/E_szene_felix.png`) | theatre, then the fight in the tower | small, tousled brown hair, thick round glasses, brown waistcoat, light shirt, scarf, a prompt book under the left arm. In the fight the book is gone, a glowing phial in the left hand, teal light in the glasses: `glow(k)`, 0 to 1 |
| `diva` | Madame Varenne (`C_diva_emotions`) | theatre, `pose: 'sit'` | dark hair piled up with a grey streak, off-shoulder brown-red stage dress, choker. Writes on a pad when she talks |
| `maskenmacher` | Jonas Pell (`C_maskenmacher_emotions`) | theatre | brown hair tied back, white half mask over the left half of the face, leather apron. Never opens his mouth, chalk in the hand |
| `uhrmacherin` | Hettie Brass (`C_uhrmacherin_emotions`) | tower | old, blue-grey hair in a bun, brass goggles on it, green shawl, leather straps |
| `turmwaechter` | Ezra (`C_turmwaechter_emotions`) | square | gaunt, long arms, cotton wool in the ears, waistcoat |
| `gaswerker` | Mott Gale (`C_gaswerker_emotions`) | square | dented helmet with lamp, white moustache, breathing mask at the neck |
| `astronom` | Professor Starling (`starling2_emotions`) | observatory | wild white hair, dark blue coat, lenses on chains. No brass eye yet, that comes much later |
| `gasghost` | the gas ghost (`battle/enemy_gasgeist.png`) | gas main, fight | pale yellow gas in rags, hood with a black hole for a face, brass pipes and a pressure gauge around the neck. `createGasghost()` in `src/gasghost.js`, same interface as `createWarden()` |
| `crabb` (2) | the masked player (`battle/enemy_maskenspieler.png`) | theatre, fight | white half mask, broad hat with a feather, torn cloak, rapier. `mask(k)`: 1 on, 0 off (red, sweaty face) |
| `clockguard` (2) | the clockwork guard (`battle/enemy_uhrwerkwaechter.png`) | tower, fight | brass figure about 2.1 m high, a clock dial as face with an eye scratched in, gears on the back with a big winding key, one arm ends in a pendulum ball, torn uniform cloak. `createClockwork()` in `src/clockwork.js`, same interface as `createWarden()` |
| `lehrling` (2) | Finn (`einwohner` sheets, or free) | square | boy, cap too big, apron, bucket |

**Fight actions of the people.** As before: `action`, `progress`, `variant`, the blow lands from progress .52 to .68, before that is the announcement. Timing is fixed by the rules.

| who | action | what | blow after |
| --- | --- | --- | --- |
| Felix | `aria` variant 0, 1 | "Fremde Arie": throws a note forward, right hand from the chest outward, then the left | .90, 1.50 s |
| Felix | `choir` variant 0 to 3 | "Chor": arms wide, body jerks with every beat, sound bursts out all around | .60, .85, 1.10, 1.35 s |
| Felix | `high` | "Der hohe Ton": lifts the phial, head thrown back, rises on his toes, holds it, then the scream straight ahead | 2.10 s |
| Felix | `whisper` | "Souffliert": ducks, hand beside the mouth, darts forward | .70 s |
| Felix | `open` | the voices tangle: both hands on the ears, bent. progress 0 to 1 over the whole time | |
| Felix | `down` | sinks to his knees, then sits against nothing, phial rolls away | |
| Crabb (2) | `attack` variant 0, 1 | "Degenstoß" and the second thrust of "Finte und Stoß" | .80, .65 and 1.40 s |
| Crabb (2) | `finale` | "Großer Auftritt": deep bow until progress .3, flourish overhead, then a long lunge | 1.80 s |
| both | `ready hurt idle talk` | as with Holt. `down` of Crabb: on one knee, mask off | |

**Kinds of the two creatures**, given like the warden's as `kind`, `wind` (0 to 1 announcement), `strike` (0 to 1), `beat`:

| who | kind | what |
| --- | --- | --- |
| ghost | `breath` beat 0, 1 | draws in air, blows a stream of gas straight ahead, reach 3 m |
| ghost | `flicker` beat 0 to 3 | four quick licks, left and right in turn |
| ghost | `burst` | swells to one and a half times its size, glows brighter, then the blast all around, radius 3.4 m |
| guard (2) | `tick` | one stroke with the pendulum arm from the right |
| guard (2) | `quarter` beat 0 to 3 | four even strokes, left and right |
| guard (2) | `hour` | raises both arms like clock hands to twelve, a teal ring appears, then a sweep all around, radius 3.2 m |
| guard (2) | `stuck` | the works jam after a blow, it trembles, the key in the back stands still |
| both | `rise stagger down` | as with the warden. `ash` 0 to 1 dissolves: the ghost sinks to the ground as dust, the guard only stops and leans |

## The clues

`src/evidence4.js`: `views` and `buildTraces(world, material)` as in `evidence3.js`, for `theater uhrturm nordtor gaskanaele`.

| id | where | what |
| --- | --- | --- |
| `mirror_table` | theatre, against the east wall (32.1, 6.4) | dressing table with a big round mirror, frosted from the inside, an eye in a circle drawn into the frost (reference `kernszenen/ov_f4_turmuhr_01.png` to `_08`, and `ox_e4`), candle, powder. The frost always there, the eye stronger in spirit sight |
| `prompter` | theatre, box at (18, 14.4) | prompt book open, under it an old hymn sheet of St. Ebba with an eye and a list of names, "O. Varenne" crossed out |
| `trapdoor` | theatre, boards at (18, 9.2) | fresh scrape marks beside the trapdoor (the lid belongs to the place) |
| `vial` | tower, between the gears (9.3, 3.9), y 1.3 | cracked phial of dark glass, tiny drifting lights. Gone once found |
| `vials` | tower, (20.6, 3.7) | the shelf: dozens of phials, a small teal or amber light in each, dim before the flag `case_04_showdown`. While `world.freed` runs 0 to 1 they open one after the other and every light rises to the dial and out. While `world.smashed` is true the shelf is empty and the floor before it full of splinters |
| `playbill` | square, poster column (9.4, 7.8) | poster "Die Nachtigall von Kettlegate", a slip pasted across it, three small notes in the corner |
| `wall` | gas main, stacked bricks (31.2, 5.2) | one brick with "Für M." in chalk |
| `rack` (2) | theatre (9.6, 3.9) | the coat apart from the others, white china dust, a ticket "L. Crabb" in the lining |
| `shards` (2) | tower, shelf (3, 7.6), y 1.1 | three splinters of dark glass in oilcloth |

Notebook pictures, same style and size as the others: `police_mask` (report), `fenwick_throat` (nothing or a throat sketch), `diva_singing` and `diva_felix` (her pad with handwriting), `mirror_frost`, `prompter_box`, `trapdoor_marks`, `mott_plan` (oily plan of the pipes from tower to theatre), `hettie_gears` (freshly filed chime hammer), `tower_vial`, `starling_glass` (splinter held to the light), and (2) `rack_coat`, `police_finn`, `finn_mask` (white half mask). What only somebody says needs no picture.

Limits: 12,000 triangles for each place, the shelf 9,000 of them.

## The sound

Music and ambience for the five places, from the original where it has some: rain, clock and distant city on the square; an empty house creaking and the diva's gramophone in the theatre; a huge slow tick, gears, pigeons in the tower, and at every stroke of the fight a bell; dripping, hissing gas, a far ticking in the gas main; wind and a small brass whirr in the observatory. The three notes of 3:33 (Vey's lullaby) as a bell. Voices of the foes with the timings above, as in `foes(audio)`: `felix()` with `aria(times) choir(times) high(time) whisper(time) open() hurt() stagger() phase() beaten() hush()`: a small man through whom a dozen women sing. `gasghost()` with `breath flicker burst` and `clockguard()` (2) with `tick quarter hour stuck`, the rest the same. One sound each: `trapdoor`, `valve`, `phial_open` (a voice rising and leaving), `phials_smashed`.

## The fights

Rules in `src/fight-rules.js`, numbers in `foes4` of `src/plans4.js`, look and words in `src/fight4.js`. What people tell the hero helps in three of them:

- **Masked player** (theatre stage): one actor, three moves. Far thrusts, a feint with a second blow, and the grand finale: a deep bow, then a five metre lunge. No hint.
- **Gas ghost** (gas main): gas burns. While it draws gas in (breath and burst), the lantern (Q) blows it apart. Whoever stands closer than 2.35 m is singed. Without Mott's valve it fills up again once.
- **Clockwork guard** (clock room): turns slowly and jams after every attack, 1.6 s if Hettie told you about the winding key, 1.2 s if not. The key is in its back, blows from behind count more.
- **Felix** (clock room): keeps his distance and sings. Every 9 s the great clock strikes. If you know how the phials work, he loses the beat for 2.2 s.

Song, gas and bell strokes run outwards as thin rings and arrive exactly with the blow. A field on the floor shows the reach of the heavy ones.

| Won out of 100, with the hint / without | Mashing | Beginner | Normal | Good |
| --- | --- | --- | --- | --- |
| Masked player (no hint) | 23 | 77 | 98 | 100 |
| Gas ghost | 14 / 13 | 74 / 51 | 90 / 71 | 98 / 95 |
| Clockwork guard | 23 / 1 | 74 / 34 | 86 / 70 | 95 / 93 |
| Felix | 29 / 7 | 60 / 12 | 88 / 68 | 94 / 91 |

If you lose, you come to at the edge of the place and can try again at once, with everything you carried.

## What it draws

Medium graphics, people, shadows and reflections included, the worst of many views (`node qa/case4-load.mjs`). The street of case 1 draws 1,070,000 triangles in 266 calls by the same count.

| | triangles | calls |
| --- | --- | --- |
| Square | 383,000 | 85 |
| Theatre / fight | 319,000 / 315,000 | 86 / 83 |
| Clock room / guard / Felix | 334,000 / 331,000 / 318,000 | 99 / 101 / 112 |
| Gas main / fight | 185,000 / 183,000 | 67 / 64 |
| Observatory | 198,000 | 57 |

Not timed on the Intel UHD 620.

## State

All parts are in: places, people, clues and sound. The four endings pass in automatic play (`node qa/play.mjs fourth [mask|early|smash]`), all four cases in a row too (`node qa/play.mjs saga`). `node qa/case4-scenes.mjs <folder> [scene ...]` sets up every talk, gate, fight moment and ending in the real page (build first), `node qa/camera.mjs [fight]` measures how the camera copes with walls. The built HTML is committed by the lead thread only.

Decided here, not in the original: the actor's fight takes place on the stage and Felix slips into his box meanwhile; what the opponents leave behind are bandages, because our fights use no herbs; the slaughterhouse with its false trail to Finn is left out, so he is only a witness; the clock tower's guard stays where its spring gave way.
