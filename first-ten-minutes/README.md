# Nebelakten: the first ten minutes in 3D

Open **Nebelakten-3D.html** with a double click in Chrome or Edge. One file holds everything: game, sounds, fonts, both languages. No server, no installation.

It is the opening of *Nebelakten*, case 1 “Die erloschene Laterne”, from the first talk with Inspector Marlowe to the report at the end: Holt’s lesson, Greta, the frozen lamp, Kit, the fog hound, the south bank, Halloway, and the accusation in front of Constable Price with its three endings.

Case 2 “Asche von St. Ebba” follows straight on: Marlowe’s new file, the churchyard and the burnt chapel of St. Ebba, the crypt below, the Ash Warden, and four endings. The title page also offers it directly. A saved game from before case 2 carries on into it.

## Where things come from

- Texts, clues, deductions, endings and maps: `Wuerfelduell/Nebelakten`, read by `tools/import.mjs` and never changed there.
- Street, station, figures and renderer: the Nebelakten-3D playtest at the root of this repository, copied. The root stays untouched.
- Fight rules and most fight sounds: `ashen-vigil/`.
- New here: the second half of the case, Kit, Price, Halloway, Elias, the hound, the evidence on the ground, and both real-time fights.

Sound: see SOUND.md.

## Controls

| Exploring | |
| --- | --- |
| WASD, Shift | Walk, run |
| Mouse drag, arrow keys, wheel | Camera |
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
| I | Bandage |
| Q | Against the hound a lantern flash, which blinds it longer if Kit told you about it. Against the Ash Warden warding salt, which breaks up the ash |

The Ash Warden pulls himself together again for as long as the music box plays. Smash it first and he crumbles sooner.

Every enemy blow is announced. The enemy commits before it lands, so dodging late works and mashing does not.

## Building and testing

`npm ci`, then `npm run build`.

- `npm test`: case logic of both cases along the shown guidance to every ending, old saved games, walkable paths, and hundreds of simulated fights with players of different skill (`node qa/bots.mjs hound` or `warden` prints the win rates).
- `npm run check`: plays the page from start to finish and tries real keys and mouse buttons. `node qa/play.mjs en drowned` and `node qa/play.mjs half` run the other endings, `node qa/play.mjs both` goes through both cases, `node qa/play.mjs second [runaway|anselm|good]` plays case 2 from the title. `quick` leaves out the pictures.
- `node qa/case2.mjs <folder>` (St. Ebba and the crypt, with their load), `node qa/fight-look.mjs hound`, `node qa/closeups.mjs`, `node qa/cast-preview.mjs`: pictures to look at.
- Set `CHROME_PATH` if Chrome is not installed in the usual place.
