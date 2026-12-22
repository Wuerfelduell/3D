# Case 7 in 3D: Drowned on Dry Land

Case 7 of Nebelakten, “Ertrunken im Trockenen”, together with case 8, “Die Schlafwandler von St. Brigid”. In the original neither can be solved without the other: the same person is behind both, and the good endings close both files at once. So they are one chapter here, `briefed_07`. Texts and story come from the original through `tools/import7.mjs`. This file says who owns what and how the parts fit. LOOK.md holds for look, limits and loading, CASE2.md for how a place is built, CASE5.md as the nearest example.

The story in six lines: the banker Josiah Thorne sits drowned at his desk, in a locked room, in dry clothes. Small bare footprints lead from the coal chute to the desk and not back. He wanted to clear the orphanage St. Brigid in Ashgrove by the end of the month. There the children walk in their sleep and dip their hands into the canal. Their head, the gentle Miss Wren, gives them tea with dream thread in the evening and leads them on threads that end at a loom in the cellar. One of them, Benji, brought Thorne the canal in his dream. He lies asleep behind the loom.

## Who does what

| Part | Files | Thread |
| --- | --- | --- |
| Thorne's office and coal cellar | `src/kontor.js`, own craft file | lead of case 7 |
| Orphanage St. Brigid | `src/brigid.js`, `src/brigid-craft.js` | thread of case 4 |
| Dream cellar with the loom | `src/dreamcellar.js`, `src/loom-craft.js` | effects |
| Miss Wren, Molly, Benji | `src/cast-brigid.js`, rows in `cast-outfit.js` / `cast-heads.js` / `cast.js` | figures (after case 6) |
| Finch, Edmund, Hale, Clara, Jasper | `src/cast-kontor.js`, rows as above | Ermittler |
| The drowned man, the weave, all three fights, bots | `src/drowned.js`, `src/weave.js`, `src/fight7.js`, `foes7`/`arenas7`/`rooms7` in `src/plans7.js`, `qa/fight7.test.mjs` | thread of case 5 |
| Clue models, close-ups, notebook pictures | `src/evidence7.js`, own `src/clue-*7.js`, rows in `src/clue-pictures.js` | clues |
| Music, ambience, voices, blows | `src/sound7.js`, own rows in `src/sounds.js`, `src/voices.js` | sound |
| Story, notebook, map, saves, scene, tests, everything else | the rest | lead of case 7 |

Everyone works on their own branch, starts from the commit that carries this file, and pushes early. A first rough version that is complete beats a perfect one that is missing: **first version by about 20:15 Vienna, final one by about 20:45.** Never commit the built HTML. New files only, plus your own rows at the end of shared lists.

`src/plans7.js` holds every position. Everything named here needs a free way of at least 1.4 m around it.

## The places

x is east, z is south, y is up, in metres. World interface as in CASE2.md and `house-vey.js`: return `{root, room:true, blocks, lamps, span, grounds, mood, update}` plus the functions named here. Every function must work from the first picture on without a new material. Limits per place: 170,000 triangles, 80 draw calls, build under 1.5 s here, no new 1024 texture, no light objects.

**Thorne's office** (`kontor_thorne`, `buildKontor(material)`), grey morning. References in Nebelakten: `public/sprites/ui/scenes/kernszenen/ow_f7_kontor_20.png`, `ui/scenes/M_szene_finch.png`, `battle/bg_kontor.png`.
- Office x 3..14, z 3..14, 3.9 m high: dark panelling, red carpet, barred windows. House door in the south wall at x 6 with a broken bolt, the hero arrives at (6, 12.1) looking north. Desk x 6.9..9.5, z 5.2..6.2 with the glass (8.95, .8, 5.75), behind it the dead man's red leather chair. Standing desk x 12.6..13.5, z 7.3..8.9 at the east wall with the letters (13.05, 1.2, 8.1). Edmund sits in an armchair at (4.7, 8.2), seat .47 m, looking east. Finch stands at (11.1, 9.4).
- Wall x 14..14.4 with an open arch z 9.8..11.8. Coal cellar x 14.4..28, z 3..14, brick vaults: iron hatch of the chute in the north wall at (20.4, 1.6, 3.1), coal below it and in two heaps left and right, a floor hatch with dark water x 25.3..27.2, z 8.2..10.6. **Fight ground x 15.2..24.8, z 6.6..13.3, empty and flat.**

**St. Brigid** (`waisenhaus`, `buildBrigid(material)`), night, moonlight and little lamps, 4.6 m high. References: `battle/bg_waisenhaus.png`, `ui/scenes/M_szene_schlafsaal.png`, `M_szene_molly.png`, `M_szene_morgen.png`. No fight here.
- Common room x 3..13.4, z 3..16. Front door in the south wall at x 6.5, the hero arrives at (6.5, 14.1) looking north. Long table x 5.6..10.6, z 5.7..6.8 with nine empty tea cups in a row and folded linen, benches. Shelf on the north wall x 3.8..6.4, z 3..3.5 with a free spot for the tea tin at (5, 1.35, 3.25), which the clue thread makes. Fireplace on the west wall at z 8.4. Miss Wren stands at (9.6, 8.7). A sampler, a cross, coats and small boots in a row, all of it a little too tidy.
- Cellar door in the west wall at z 12.2: heavy, iron bands, two bolts. `cellar(k)`: 0 shut, 1 open with steps going down and violet light from below.
- Wall x 13.4..13.8 with a tall open arch z 8.2..10.8.
- Dormitory x 13.8..27.4, z 3..16. Tall arched windows in the east and north walls with the moon. Two rows of iron beds, each .95 wide and 2 m long, seat height .5: heads at the north wall at x 15.6, 18, 20.4, 22.8, 25.2 and at the south wall at the same x. In eight of them a child sleeps: only a blanket that rises and falls, a tuft of hair, a hand. The last one in the north (25.2) is **Benji's, made and empty** (soot on it: clue thread). The third in the south (20.4) is Molly's, thrown back and empty. Laundry basket at (26.5, 9.6), clue thread, keep x 26..27.1, z 9..10.2 free and add the block. Runner along z 9.4, dust in the moonbeams, little shoes under each bed.
- `awake(k)`: 0 asleep, 1 the eight sit up in their beds (simple figures of blanket, nightgown and hair are enough), for the good ending. The threads above the beds are the clue thread's.

**The dream cellar** (`traumkeller`, `buildDreamCellar(material)`), x 3..21, z 3..17, vaults up to 5.2 m. References: `battle/bg_traumkeller.png`, `bg_traumkeller_2.png`, `ui/scenes/M_szene_webstuhl.png`.
- The loom x 9..15, z 3.5..5.9, 3.9 m high: dark timber, brass, a half moon and a star on top, hundreds of glowing threads (violet and teal) that come down through the vault, run through the frame and end in a shining cloth. Left of it a stool. A mill wheel with gears x 16.2..19.8, z 3.3..6 drives it.
- Benji sleeps on sacks at (8.1, .25, 4.6), half behind the loom: please make the sacks x 7.2..8.7, z 3.8..5.4.
- Threads hang in curves under the whole vault, crates, bottles, candles, herbs along the walls, stairs up in the south-west at (5.6, 16.7), where the hero arrives at (5.6, 15) looking north-east. **Fight ground x 4.6..19.4, z 7.2..15.6, empty and flat**, camera air up to 3.3 m.
- `glow(k)`: 0 dark to 1 how bright the threads shine, they pulse like one breath. `weave(k)`: loom and wheel move, 0 stands still. `cut(k)`: 0 whole to 1, one thread after the other lets go and sinks. `burn(k)`: 0 to 1, the loom burns, at 1 it is black and glowing. `net(k)`: 0 to 1, a great web of violet light behind the loom, for the second half of the last fight.

**Changes elsewhere** (lead): in Ashgrove Lane the door of St. Brigid on the south bank at x 30.58 with a sign and a small lamp, Clara (33.5, 29.6), Jasper (36.4, 27.4). At the docks Hale (21.2, 9.4) by the hanging net and Nan on her crate (50.2, 12.3).

## The people

Ids as `createActor(id)` knows them. Each one draw call and at most 16,000 triangles. Portraits in Nebelakten `public/sprites/portraits/`, walk sheets in `sprites/characters/`.

| id | who | where | notes |
| --- | --- | --- | --- |
| `gouvernante` | Miss Imogen Wren (`E_gouvernante_emotions`, `ui/scenes/M_szene_webstuhl.png`, `battle/enemy_miss_wren.png`, `enemy_miss_wren_netz.png`) | St. Brigid (9.6, 8.7), later cellar, boss | dark hair in a bun, high collar, plum dress with full sleeves, keys at the belt, kind face. Fight weapon: long silver shears. `web(k)`: 0 to 1, wings of thin bright threads grow behind her (second half of the fight) |
| `molly` | Molly, about eight (`M_molly_emotions`) | St. Brigid (21.6, 12.4) | red plaits, rings under the eyes, grey-green dress with apron, a rag doll in her arm. Small like `kit` |
| `benji` | Benji, about seven | cellar (8.1, 4.6), end | brown mop of hair, nightshirt, black bare feet. `pose: 'sleep'` curled up on his side, `pose: 'sit'` |
| `finch` | Ambrose Finch, clerk (`M_finch_emotions`) | office (11.1, 9.4) | bald with side hair, moustache, glasses, waistcoat, sleeve guards, papers |
| `erbe` | Edmund Thorne, the heir (`E_erbe_emotions`) | office (4.7, 8.2) | tousled dark blond hair, purple frock coat, silk scarf. `pose: 'sit'`, slouched |
| `matrose` | Tobias Hale, sailor (`E_matrose_emotions`) | docks (21.2, 9.4) | blue woollen cap, grey beard, pea coat, cold pipe |
| `sufragette` | Clara Benning (`E_sufragette_emotions`) | lane (33.5, 29.6) | brown hat with a flower, green sash across the chest, leaflets in her hand |
| `rattenfaenger` | Jasper Reed, rat catcher (`E_rattenfaenger_emotions`) | lane (36.4, 27.4) | gaunt, flat cap, long worn coat, leather sack, wooden flute. No dog |

**Fight actions of Miss Wren**, given as `action`, `progress`, `variant` as for Miriam (the blow lands from progress .52 to .68): `attack` 0, 1 “Silberschere”, two thrusts with the shears; `voices` 0..3 “Fadenhieb”, four fast whips with the threads from her hands; `song` “Schlaflied”, she hums and rocks; `toll` “Kanalwasser”, lifts both arms very slowly and lets them fall; `mask` “Ein Kind als Schild”, draws threads up in front of her; `ready`, `hurt`, `down`, `idle`, `talk`, and `pose: 'weave'` standing at the loom.

## The clues

`src/evidence7.js` like `evidence5.js`: `views` has one close-up per id, `buildTraces(world, material)` is called once for `kontor_thorne`, `waisenhaus`, `ashgrove` and returns `(state, vision, time, dt, reading) => {}`.

| id | where | what |
| --- | --- | --- |
| `thorne_desk` | office, desk top (8.95, .8, 5.75) | glass of water with green threads of duckweed, beside it quill, ink, an open account |
| `thorne_letter` | office, standing desk (13.05, 1.2, 8.1) | letter “Räumung zum Monatsende. J. Thorne.”, below it in another, tidy hand “Du wirst schlafen, wo du uns hinstellst.” |
| `chute` | coal cellar, floor from (20.4, 0, 5.6) | small bare footprints in the coal dust, via (18.6, 8), (15.6, 10.6), (12, 10.4) to (10, 7.2) beside the desk, and none back. Damp shine |
| `marble` | coal cellar (16, .02, 12.8) | green glass marble with a scratched B, glints |
| `tea_tin` | St. Brigid, shelf (5, 1.35, 3.25) | tin with poppy flowers and something silvery, label “Für ruhige Nächte. I. W.” |
| `gowns` | St. Brigid (26.5, 0, 9.6) | laundry basket with little nightgowns, hems wet and green |
| `benji_bed` | St. Brigid, bed (25.2, .5, 4.1) | black prints of small feet on the tidy sheet |
| `dream_threads` | above the beds, from each pillow, x as above, y 2.2..3.6, all together to the cellar door (3, 2, 12.2) | threads of light, only with Spirit Sight, one hangs loose above Benji's bed |
| no id | lane | Clara's sign “BREAD FOR ORPHANS” leaning at the wall (34.4, 31.6), Jasper's rat cage |

Notebook pictures, ids as in `src/clue-pictures.js`: `finch_found` (quill and dry blotter), `water_glass`, `chute_prints`, `pfaendung_letter`, `tea_tin`, `piper_home` (flute), `clara_protest` (leaflet), `muddy_gowns`, `thread_vision`. Limits: 12,000 triangles per place.

## The fights

Rules in `src/fight-rules.js`, numbers in `src/plans7.js`. No new rules are needed: a ring runs over the floor and is rolled through, a song drains composure until a heavy blow breaks it, a skin turns light blows aside until a heavy one cracks it, a vanishing opponent comes back beside you.

| kind | who | blows |
| --- | --- | --- |
| `drowned` | The Drowned, Thorne's face bloated by water (`battle/enemy_ertrunkener_ml.png`), creature like `eater.js` | `surge` “Schwall” (a wave over the floor), `gurgle` “Gurgeln” (3), `drag` “Nach unten ziehen” (sinks into his own puddle, rises beside you) |
| `weave` | Weave of dream threads (`battle/enemy_traumfaden_ml.png`), creature | `spin` “Umspinnen” (4), `lullaby` “Wiegenlied” (song), `tear` “Reißen”, `nightmare` “Albtraum” (very late) |
| `wren` | Miss Wren, from the half on with the web behind her | `shears` (2), `threads` (4), `lullaby` (song), `canal` (ring), `shield` (skin: a shadow of threads stands in front of her) |

Whoever has two sources for the threads (link `d8_thread` certain) knows what she hangs on: Q holds the lantern to her threads and breaks her song, the way Hettie's fork works on Miriam (`fork:true`). Goal for simulated players (masher, beginner, normal, good, per cent): about 20, 70, 92, 98, the first two a little easier than Miss Wren.

## Sound

Places: office (clock, drops that nobody finds, coal that settles; original music `public/audio/musik/ort_thorne.mp3`), St. Brigid (nine children breathing in one rhythm, wind, `ort_waisenhaus.mp3`), cellar (the loom beats like a slow heart, a woman hums). Voices: drowned man (gurgling), weave (a child's breath, many threads), Wren (soft hum, never loud). Names to `audio.play`: `flute` (Jasper's three notes), `threadcut`, `loomfire`, `splash`, `marble`, `wake` (children waking up). Fight music for `drowned`, `weave`, `wren`: reuse is fine.

## State on 22 December, 21:55

Playable from the title page to all six endings, in one chapter, on the branch of this case. It is not part of the build of that evening. The page has 8.1 MB with the parts of case 6 that were there.

| Part | State |
| --- | --- |
| Story, guidance, notebook, map, saves, German and English | done, every ending tested |
| Office and coal cellar `kontor.js` | complete first version. The carpet's pattern is blurred, the wallpaper blotchy |
| St. Brigid `brigid.js` | complete |
| Dream cellar `dreamcellar.js` | complete rough version, vault still dark |
| Finch, Edmund, Hale, Clara, Jasper `cast-kontor.js` | complete first version. A second one waits to be merged: 6c699b4 on `claude/project-thread-awsqof` |
| **Miss Wren, Molly, Benji** (`cast-brigid.js`) | **missing.** `standIn` in `cast.js` shows Miriam and Kit in their place. Remove that line when they arrive |
| The three fights `fight7.js`, `drowned.js`, `weave.js` | rough version, win rates (masher, beginner, normal, good) 27/80/92/100, 25/71/90/99, 24/68/89/100. Camera and light in the real places not looked at |
| Clue models `evidence7.js` | complete first version, close-ups not yet checked against the furniture |
| **Nine notebook pictures** | **missing** |
| Sound `sound7.js` | done, the three fights not yet recorded and balanced |

Next, in this order: the three missing people, pictures of every talk, fight and ending (`node qa/play.mjs seventh` without `quick`), notebook pictures, `qa/loads.mjs`, balance of the fight sounds, time on the laptop.
