# Nebelakten: the first ten minutes in 3D

Open **Nebelakten-3D.html** with a double click in Chrome or Edge. One file holds everything: game, sounds, fonts, both languages. No server, no installation.

It is the opening of *Nebelakten*, case 1 “Die erloschene Laterne”, from the first talk with Inspector Marlowe to the report at the end: Holt’s lesson, Greta, the frozen lamp, Kit, the fog hound, the south bank, Halloway, and the accusation in front of Constable Price with its three endings.

Case 2 “Asche von St. Ebba” follows straight on: Marlowe’s new file, the churchyard and the burnt chapel of St. Ebba, the crypt below, the Ash Warden, and four endings. The title page also offers it directly. A saved game from before case 2 carries on into it.

Case 3 “Der Chor singt woanders” comes next: someone in the station sings with the choir. Dr. Fenwick, Hester awake, lockers and boots, back to the lane and to St. Ebba, a name to give to Marlowe, and then the raid on warehouse 7 at the canal docks: two singers at once, Constable Rook, and Miriam Vey. Three endings, and an older saved game carries on here too. Plan and interfaces: CASE3.md.

Case 4 “Die gestohlenen Stimmen” is the next one: Madame Varenne has lost her voice and the clock at the north gate strikes three wrong notes at 3:33. The square at the north gate, the Lumen Theatre, the old gas main, the clock tower and the observatory; eight people, a masked actor, a ghost of gas, a clockwork guard and the prompter Felix; four endings. Plan, fights and load: CASE4.md.

Case 5 “Der Chor in der Glocke” closes the arc after case 4: Brannock’s bell foundry by the canal, the Veys’ house behind its dust sheets, Lilian’s echo on her bed, and at new moon the resonance chamber under the foundry. Four fights (the warder of the choir with his held note, the Voice Eater who vanishes in his own silence, the Bronze Angel whose blows go on ringing over the floor, Miriam Vey and her bell) and four endings. CASE5.md says how it is built.

Case 6 “Der dreizehnte Gast” comes after that: on every plate from the Ashcombes’ ball stands a stranger, and the twelve people on them no longer cast a shadow. The ballroom four days later, Ada Whitlock’s studio with its dark room, and the cabinet of mirrors at the north gate. Four fights: the shadow of an officer, a person who never got fixed on the plate, silver that stands up, and the thirteenth guest, who walks in and out of twelve mirrors. Four endings.

Case 7 “Ertrunken im Trockenen” holds the original's cases 7 and 8: a clerk drowned at his desk, and nine children who walk in their sleep. Six endings, see CASE7.md.

Case 9 “Der Sternsammler” closes the chapter: a star stands over the city at noon, the friendly astronomer is gone, and somebody writes letters that blame you for everything you solved. The hill by the crater, the observatory without its owner, the cells with everyone you arrested, and the dome on the night of the new moon with three fights in a row. The last one is meant to be lost by most; the story goes on either way. Four endings, then the goods yard and the night train. See CASE9.md.

## Where things come from

- Texts, clues, deductions, endings and maps: `Wuerfelduell/Nebelakten`, read by `tools/import.mjs` and never changed there.
- Street, station, figures and renderer: the Nebelakten-3D playtest at the root of this repository, copied. The root stays untouched.
- Fight rules and most fight sounds: `ashen-vigil/`.
- New here: the second half of the case, Kit, Price, Halloway, Elias, the hound, the evidence on the ground, and all real-time fights.

Sound: see SOUND.md.

Words painted into the world (letters, posters, books) follow the chosen language: draw them on a `painted()` sheet from `src/tongue.js` and add the pair German|English there. Where doors and ways out lie is written once, in `src/ways.js`; a new door needs a line there, or the hint only says that it goes on that way.

## Controls

| Exploring | |
| --- | --- |
| WASD, Shift | Walk, run |
| Mouse drag, arrow keys, wheel | Camera |
| Short click | The same as E when somebody or something is near |
| E | Talk, inspect |
| Q | Spirit Sight |
| J | Notebook, connect two facts |
| G, H | Walk to the next lead, hint |

| Fighting | |
| --- | --- |
| E or left mouse button | Strike |
| R | Heavy blow |
| Space | Dodge, with WASD for the direction |
| F or right mouse button | Block, or parry at the last moment |
| Tab | Face the other one, when there are two |
| I | Bandage, and Fenwick’s tonic once the bandages are gone |
| Q | Against the hound a lantern flash, which blinds it longer if Kit told you about it. Against the Ash Warden warding salt, which breaks up the ash. Against people the lantern dazzles them for a moment. Against Miriam it strikes Hettie’s tuning fork, if you know what it is for |

The Ash Warden pulls himself together again for as long as the music box plays. Smash it first and he crumbles sooner.

The two singers take turns, except in the chorus, where both strike on the same beat and one parry answers both. When one falls, the other sings faster. Rook’s guard stops light blows: beat it down with a heavy one, or wait until he has to breathe after three blows. What Holt says about him beforehand makes that easier to use.

Every enemy blow is announced. The enemy commits before it lands, so dodging late works and mashing does not.

## Building and testing

`npm ci`, then `npm run build`.

- `npm test`: case logic of all cases along the shown guidance to every ending, old saved games, walkable paths, and hundreds of simulated fights with players of different skill (`node qa/bots.mjs hound`, `warden`, `zealots`, `rook`, `masked`, `gasgeist`, `clockguard`, `felix`, `guard`, `eater`, `angel`, `miriam`, `abzug`, `negativ`, `slime`, `guest`, `drowned`, `weave`, `wren`, `sternlicht`, `starling` or `halbgott` prints the win rates).
- `npm run check`: plays the page from start to finish and tries real keys and mouse buttons. `node qa/play.mjs en drowned` and `node qa/play.mjs half` run the other endings, `node qa/play.mjs both` goes through both cases, `node qa/play.mjs second [runaway|anselm|good]` plays case 2 from the title, `node qa/play.mjs third [holt|bell]` case 3, `node qa/play.mjs fourth [mask|early|smash]` case 4, `node qa/play.mjs fifth [rust|veil|shatter]` case 5, `node qa/play.mjs sixth [seer|early|smash]` case 6, `node qa/play.mjs seventh [heir|piper|early|burn]` case 7, `node qa/play.mjs ninth [good|early|vey]` case 9, `node qa/play.mjs fifth to7` goes on from there to the end of case 7, `node qa/play.mjs saga` plays all of them. `quick` leaves out the pictures.
- `node qa/play-side.mjs [two] [en] [quick] [<job>]`: plays the seven side jobs and the three bounties one after the other, `two` with the second answer each time. Plan and rules: [SIDE.md](SIDE.md).
- `node qa/case2.mjs <folder>` (St. Ebba and the crypt, with their load), `node qa/case3.mjs <folder>` (docks, warehouse and their clues), `node qa/case3-scenes.mjs <folder> [scene]` (every talk, fight and ending of case 3), `node qa/case4-scenes.mjs <folder> [scene]` (the same for case 4), `node qa/case4-load.mjs` (what case 4 draws), `node qa/places5.mjs <folder>` and `node qa/case5-scenes.mjs <folder> [scene]` (places, talks, fights and endings of case 5), `node qa/places6.mjs <folder>` and `node qa/case6-scenes.mjs <folder> [scene]` (the same for case 6), `node qa/creatures.mjs <folder> [angel|eater][:movement]` (every movement of the Bronze Angel and the Voice Eater), `node qa/foes.mjs <folder> <fight>[,<fight>] [pics|jumps] [only=stand+down]` (every opponent in its own fight: pictures of each movement, or where a joint jumps; needs `node build.mjs --preview`), `node qa/loads.mjs [names] [1..7]` (what each case builds while it is being played, which should be nothing), `node qa/camera.mjs [fight]` (the camera at every wall), `node qa/fight-look.mjs hound`, `node qa/closeups.mjs`, `node qa/cast-preview.mjs`: pictures to look at.
- `node qa/lens.mjs [<place> ...]`: goes over the floor of every place, looks round everywhere and fails if a wall, a beam or a rock right before the lens hides half the view. After a place has changed, `node qa/lens.mjs write <place>` works out `src/lens.js` anew: boxes only the walking camera minds.
- Set `CHROME_PATH` if Chrome is not installed in the usual place.
