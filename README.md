# Nebelakten · Kettlegate

Open **Nebelakten.html** in a WebGL 2 browser. It includes the game, map, fonts, meshes, sound synthesis and both languages. Chrome and Edge on Windows support the desktop controls. There is no server or account to set up.

## The playtest

This is a short third-person adaptation of the opening of *Die erloschene Laterne*. Meet Inspector Marlowe, take or decline Holt’s practical lesson, travel to Ashgrove Lane, interview Greta and examine the bridge. The playtest ends when six clues and two provisional deductions are on file. You can continue walking around or start again. There is no countdown. The later search for Elias, the final accusation, side quests and later chapters are outside the playtest.

The source for the dialogue, evidence, NPC positions, station and lane layouts, training sequence, map and English translations is the supplied Wuerfelduell/Nebelakten checkout at 3861ca11a73cc734ace467f411e1a02dc3f063a4. Three.js renders the new 3D scenes, characters, lights and actions. The camera, movement, notebook interface, training assistance, scoring presentation and ending screen are specific to this playtest.

| Key or gesture | Action |
| --- | --- |
| WASD, Shift | Walk, hold to run |
| Drag on the world, arrow keys | Turn and tilt the camera |
| Mouse wheel | Change camera distance |
| E, Enter, Space | Speak, inspect, confirm |
| 1 to 5, arrows and E | Select a reply |
| Q | Toggle Spirit Sight. Release it to recover composure |
| J or Tab | Open or close the notebook |
| Arrow keys and E or V | Choose two facts in the notebook. You can also click them |
| G | Walk to the current lead. Press again to cancel or move manually |
| H | Request a hint |
| Esc | Skip the introduction, close a page or pause |

Holt explains the practice controls as you play. Press E to attack and time your strike, Space to dodge and F to parry. R and I trigger the double strike and bandage when available. All practice actions have clickable controls. If you skip the lesson, talk to Holt later to practise.

The start screen switches between Deutsch and English. Open settings with Esc to change graphics quality, language and sound, or switch to full screen. During training, language is fixed until you return to the station. Audio starts after the first input.

The autosave belongs only to this standalone file and browser profile. A new playthrough asks for confirmation before replacing it. The game saves before training, so leaving midway restarts the practice sequence. Keep the HTML at the same path to retain the save. Browser privacy settings can disable local saving.

## Building locally

Use Node.js 22.12 or newer. From this folder, install the pinned packages with `npm ci`, then run `npm run build`. The output is a portable HTML file. The build uses the bundled data in `data/` and needs no access to the original repository.

- `npm test` runs the opening, collision, station, character and practice tests.
- `npm run check` plays through the German route in an isolated Chrome profile and checks the reload.
- `node qa/play.mjs en duel small` runs the English route with Holt on a 1024 × 640 viewport.
- `node qa/perf.mjs local` samples render timing for two scenes on the local GPU.
- `node tools/import.mjs ../PU-main` optionally refreshes the opening data from the supplied source checkout. It writes only here. Review the language gap report in `qa/` and run the tests after a refresh.

Third-party notices for Three.js, EB Garamond and Cinzel are included in the HTML. The original source checkout and the Vesper game stay separate.
