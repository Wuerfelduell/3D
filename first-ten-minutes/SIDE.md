# Side jobs in 3D

Seven side jobs (Nebenaufträge) of the original, played in places that were already there. The texts, the answers and what they lead to come from Nebelakten through `tools/import-side.mjs`; the notes on the board and a few lines that explain where something lies are ours.

| Job | Who asks | From | Where it leads |
| --- | --- | --- | --- |
| `lost_watch`, The Watch Without an Owner | Halloway | case 1 closed | Ashgrove, station |
| `kg_nachtschicht`, The Window Without a Room | Tam Pruett | case 5 closed | foundry, Ashgrove. A bench or a painted window stays behind |
| `kg_schornstein`, Knocking-Off Time in the Chimney | Ben Sotheby | case 5 closed | docks, foundry. Quietly with candles, or a fight: `schlotgeist` |
| `kg_totenbild`, The Open Eyes | Ada Whitlock | case 6 closed | studio, villa, station. One deduction |
| `kg_letzte_fahrt`, The Last Ride | Abel Crouch | case 6 closed | North Gate, St. Ebba |
| `kg_landgang`, Shore Leave Without Return | Tobias Hale | case 8 closed | docks, gas main. A fight: `kanalgeist` |
| `kg_kodizill`, A Light for a Debtor | Edmund Thorne | case 8 closed | counting house, orphanage, Miss Wren. One deduction |

## How a player finds them

- The notice board at the station (`aushang`) lists every job whose time has come. Taking a note follows it. The people offer their job themselves, too, and a job that has begun is followed at once.
- A job runs beside the case. `s.side` holds what the player follows; `tracked(s)` is that, or null once it is done. N and the tabs in the notebook switch between the case and the jobs. The end of a case always comes first.
- New notes are mentioned once, in the station after a case. When every case is closed, the guidance leads to the board. The jobs can be done before, during and after case 9.
- `side` on the title screen (the button with the note) starts the evening after case 7 with all seven notes on the board: `sideStart()` in `src/side.js`. The guidance leads to the board first (`leisure`), and to Marlowe's next file when the jobs are done. It reads `lastCase`; whoever adds a case checks the flags there.
- Money (`s.money`) comes from the jobs. Dr. Fenwick sells bandages, tonic and warding salt for it.

## Files

- `src/side.js`: rules, guidance, notes. `src/plans-side.js`: positions, blocks, both fights. `src/scene-side.js`: who stands where. `src/evidence-side.js`: things and close-ups. `src/clue-models-side.js`, `src/clue-craft-side.js`: models and their paper sheet. `src/cast-side.js`: Orrin and Enoch Bell. `src/fight-side.js`: how the fights look and sound.
- The soot ghost and the second gas ghost share the body in `src/gasghost.js`. In the gas main the second one is the first one, moved: only one of the two is ever in the picture.
- Things of a job stand in the scene from the start and only show or hide. The seven notes are one mesh; which of them hang there is a choice of its triangles.
- Miss Wren is asked in the cells of case 9 (`zelle_wren`), which are open for this job before that case, too. What the prisoners know about the star is only said once case 9 has begun. `tools/import-side.mjs` changes both.
- After a merge that touches the importer: `node tools/import.mjs <Nebelakten>` writes `data/case.json` and `data/en.json` again. Never merge those two by hand.

## Checks

- `node --test qa/side.test.mjs`: every branch of every job, following only what the player is shown; saves; both fights.
- `node qa/play-side.mjs [two] [en] [quick] [<job>]`: the same through the real page. Without `quick` it takes pictures.
- `node qa/loads.mjs 0`, `node qa/camera.mjs schlotgeist kanalgeist`, `STARTS=side node qa/starts.mjs`.
- Win rates of the simulated players (masher, beginner, normal, good), 300 fights each: `schlotgeist` 25/62/94/99 %, `kanalgeist` 29/75/92/98 %. Without salt the soot ghost is a little harder: 26/58/80/94 %.

Decided here, not by Seb: which seven, the board, the order, Orrin's and Enoch's looks (the original has no portraits), and that the jobs pay money. Left for later: the three bounties of the original (Moe Harker, Dr. Vale, Mag Ashdown).
