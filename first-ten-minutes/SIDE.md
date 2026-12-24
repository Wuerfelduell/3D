# Side jobs in 3D

Seven side jobs (Nebenaufträge) and three bounties of the original, played in places that were already there. The texts, the answers and what they lead to come from Nebelakten through `tools/import-side.mjs`; the notes on the board and a few lines that explain where something lies are ours.

| Job | Who asks | From | Where it leads |
| --- | --- | --- | --- |
| `lost_watch`, The Watch Without an Owner | Halloway | case 1 closed | Ashgrove, station |
| `kg_nachtschicht`, The Window Without a Room | Tam Pruett | case 5 closed | foundry, Ashgrove. A bench or a painted window stays behind |
| `kg_schornstein`, Knocking-Off Time in the Chimney | Ben Sotheby | case 5 closed | docks, foundry. Quietly with candles, or a fight: `schlotgeist` |
| `kg_totenbild`, The Open Eyes | Ada Whitlock | case 6 closed | studio, villa, station. One deduction |
| `kg_letzte_fahrt`, The Last Ride | Abel Crouch | case 6 closed | North Gate, St. Ebba |
| `kg_landgang`, Shore Leave Without Return | Tobias Hale | case 8 closed | docks, gas main. A fight: `kanalgeist` |
| `kg_kodizill`, A Light for a Debtor | Edmund Thorne | case 8 closed | counting house, orphanage, Miss Wren. One deduction |

## The three bounties

Posters on the board with the wanted men (`kopfgeldbrett`), beside the notice board. Whoever takes one down has to find the person, win the fight and collect the pay at the board, where the poster then carries a band that says CAUGHT. All three end alive.

| Job | Who | From | Where | Pay |
| --- | --- | --- | --- | --- |
| `kopfgeld_laternendieb` | Moe Harker, `harker` | case 1 closed | Ashgrove, beyond the barrier at the east end | 25 shillings |
| `kopfgeld_nachtkraemer` | Dr. Quincy Vale, `vale` | case 3 closed | North Gate, at the stall | 45 shillings |
| `kopfgeld_koenigin` | Mag Ashdown, `ashdown` | case 4 closed | docks, in front of the barge | 120 shillings |

- Harker fights with a lamplighter's pole. When he reaches for the glowing mantle at his belt, a bright ring shows round him: step out of it. Afterwards he stands in the dark himself and is open for a moment.
- Vale throws bottles that leave bad air behind, and drinks to heal: a blow knocks the bottle out of his hand.
- Ashdown has the cutlass, and a whistle that makes the crew on the barge throw crates. The tied-up smuggler at the docks tells of the rowing boat; whoever casts it off (`kahn_los`) is spared the crates, because the crew no longer answers. Both steps can be left out.
- The people are in `src/cast-bounty.js`. The man on the bow of the barge and the tied-up smuggler share one figure (`crew()` in `src/scene-side.js` moves it for the fight).
- What an arm throws leaves the hand at the time given in `act` of the move (`src/fight-side.js`), which has to fit the movement in `src/cast-bounty.js`.
- Not taken over: the fourth poster of the original (Silas Penn, who belongs to the old market, a place we do not have), and the sheet with weapon and armour values; the trophies are things in the notebook only.

## How a player finds them

- The notice board at the station (`aushang`) lists every job whose time has come. Taking a note follows it. The people offer their job themselves, too, and a job that has begun is followed at once.
- A job runs beside the case. `s.side` holds what the player follows; `tracked(s)` is that, or null once it is done. N and the tabs in the notebook switch between the case and the jobs. The end of a case always comes first.
- New notes are mentioned once, in the station after a case. When every case is closed, the guidance leads to the board. The jobs can be done before, during and after case 9.
- `side` on the title screen (the button with the note) starts the evening after case 7 with all seven notes on the board: `sideStart()` in `src/side.js`. The guidance leads to the board first (`leisure`), and to Marlowe's next file when the jobs are done. It reads `lastCase`; whoever adds a case checks the flags there.
- Money (`s.money`) comes from the jobs. Dr. Fenwick sells bandages, tonic and warding salt for it.

## Files

- `src/side.js`: rules, guidance, notes. `src/plans-side.js`: positions, blocks, all fights. `src/scene-side.js`: who stands where. `src/evidence-side.js`: things and close-ups. `src/clue-models-side.js`, `src/clue-craft-side.js`: models and their paper sheet. `src/bounty-models.js`: posters, stall, bottles, crates, boat. `src/cast-side.js`: Orrin and Enoch Bell. `src/fight-side.js`: how the fights look and sound.
- The soot ghost and the second gas ghost share their movement in `src/gasghost.js`; each has its own body (`src/sootghost-body.js`, `src/gasghost-body.js`). In the gas main the second one is the first one, moved: only one of the two is ever in the picture.
- Things of a job stand in the scene from the start and only show or hide. The seven notes are one mesh; which of them hang there is a choice of its triangles.
- Miss Wren is asked in the cells of case 9 (`zelle_wren`), which are open for this job before that case, too. What the prisoners know about the star is only said once case 9 has begun. `tools/import-side.mjs` changes both.
- After a merge that touches the importer: `node tools/import.mjs <Nebelakten>` writes `data/case.json` and `data/en.json` again. Never merge those two by hand.

## Checks

- `node --test qa/side.test.mjs`: every branch of every job, following only what the player is shown; saves; all five fights.
- `node qa/play-side.mjs [two] [en] [quick] [<job>]`: the same through the real page, all ten or one. Without `quick` it takes pictures.
- `node qa/loads.mjs 0`, `node qa/camera.mjs schlotgeist kanalgeist harker vale ashdown`, `STARTS=side node qa/starts.mjs`.
- Win rates of the simulated players (masher, beginner, normal, good), 300 fights each: `schlotgeist` 25/62/94/99 %, `kanalgeist` 29/75/92/98 %. Without salt the soot ghost is a little harder: 26/58/80/94 %.
- The bounties: `harker` 28/63/99/100 %, `vale` 25/68/91/99 %, `ashdown` with the boat cast off 18/68/91/99 %, without 2/29/64/97 %.

Decided here, not by Seb: which seven, the board, the order, Orrin's and Enoch's looks (the original has no portraits), and that the jobs pay money. For the bounties: the woodcut portraits on the posters, the rules of the three fights, that the boat silences the whistle, and the new lines in both languages.
