# Sound

Nobody has checked this by ear while building it. It was recorded from the running page and measured. What needs ears is at the end.

## How it works

- `src/sounds.js` (made by `tools/sound.py`) lists every recording with its measured loudness. The code asks for a loudness in LUFS, never for a volume: `audio.sample('tuer_auf',-27)`. A replaced recording keeps its place in the mix.
- `src/audio.js`: `places` says what each world id sounds like (music, what never stops, what is near something, what is heard now and then), `cues` holds the short sounds of page and story, `steps` the grounds.
- `src/voices.js`: singers and foes, made from a throat pulse behind the filters of a mouth. `foes(audio)` has the zealots and Rook; every announcement ends at the blow, and `hush()` cuts it off.
- `src/samples.js`: sounds of the fights.
- Music: the original's own recordings where the original plays them (title Foggy Midnight, station The Typewriter's Rhythm, Ashgrove Lane, St. Ebba, canal docks), cut to loops of about a minute. The crypt and the two endings have score pieces of the original, the fights the two boss pieces of Ashen Vigil. A place plays for about two minutes, rests for half a minute, then goes on where it stopped.
- Settings: music and effects each have loud, medium, quiet and off.

## Targets

Walking about -27 LUFS, title -23, fights -20 to -22, nothing above -3 dB. Before, walking was at -33 and fights at -16 to -19, with Holt above 0 dB. Blows were lifted above 260 Hz, because a laptop can't play what is below.

## Measuring

`node qa/listen.mjs <folder> [page] [scenes] [music|world]` records the page on a rendered clock (about 5 to 30 s per scene), `python3 qa/listen.py <folder>` measures it (needs numpy and scipy). Scenes `voices` and `single` hold every voice and short sound by itself. `node --test qa/sound.test.mjs` checks that nothing is missing.

`python3 tools/sound.py <Nebelakten> <ashen-vigil> <scores>` rebuilds `sound/`. The three score pieces come from the original's `tools/audio/sfx/render_klaenge.mjs <scores> geistsicht.json:geistsicht fall_geloest.json:fall_geloest ende_dunkel.json:ende_dunkel`.

## Needs ears

Are the sung voices eerie or silly (Ash Warden, zealots, Rook's humming)? Do the music loops close without a stumble? Is the music too loud under the reading? Do the steps fit the ground?

## Case 4

- Places and cues are in `src/sound4.js`: `nordtor`, `theater`, `uhrturm`, `gaskanaele`, `sternwarte`. New in a place: `floor` is what fighters walk on, `clock:[seconds between ticks, loudness, x, z, reach]` ticks from one spot, `record:[x,z,reach]` lets the diva sing from the gramophone, `slow` plays the piece slower, and names with `@` in `far` are made in code (`coo` pigeons, `ratchet` brass works).
- `audio.still('bed_hiss')` stops a lasting sound for good, `audio.still('bed_hiss',false)` gives it back. Use it when the gas is shut off. `audio.still('bed_record')` also ends the diva's song.
- Cues for `audio.play`: `trapdoor`, `valve`, `phial_open`, `phials_smashed`, `three` (the three notes of 3:33), `stroke` (one bell stroke in the tower).
- Voices in `foes(audio)`: `felix()` with `aria choir high whisper open`; `gasghost()` with `breath flicker burst`; `clockguard()` with `tick quarter hour stuck`; `masked()` with `thrust feint finale`. All have `hurt(heavy) stagger phase beaten hush`. Attacks take the seconds until the blow, one number or a list.
- Measured: `node qa/listen.mjs <folder> <page> nordtor,theater,uhrturm,gaskanaele,sternwarte` walks through the places even before they are built; `ONLY='felix|ghost'` limits `voices` to some of them.

## Case 5

- Places and cues: `src/sound5.js`. `air` holds what a place sings by itself: functions that play a piece and say after how many seconds they go on (the hum under the foundry, the lullaby in House Vey, the seven voices and the bell in the chamber).
- Cues: `songhold` (seconds as second argument) and `songbreak`, which cuts it off, `ringwave bronzeclang whisper swallow silence fork lullaby mask bellcrack sevenfree`. `audio.silence(seconds)` turns everything of the place and the music off for that long.
- Voices in `foes(audio)`: `warder()` with `baton note forte`; `eater()` with `whisper swallow silence`; `angel()` with `bell echo fall skin`; `miriam()` with `baton voices lullaby toll mask`. All have `hurt(heavy) stagger phase beaten hush`.
- `bank.music(true,'angel')` plays the original's score "Der Engelswächter" (choir, bell and anvil), used for the clockwork guard, the angel and Miriam. The names in `src/samples.js` say who gets which piece.

## Case 6

- Places and cues: `src/sound6.js`. The ballroom plays the original's own recording. While that rests, a slow waltz goes on by itself. In the cabinet the barrel organ is in the south, the ringing glass and the whispering in the north.
- Cues: `flashpowder mirror_smash silver_pour shadow_free shutter`. `flashpowder` and `shutter` take the seconds until they happen.
- Voices in `foes(audio)`: `abzug()` with `grip flicker floor`; `negativ()` with `flash turnabout over`; `slime()` with `splash acid wave`; `guest()` with `twelve cane powder borrow fall`. The voices play the flash powder themselves.
- Music: `guest` has its own piece, a score of the original.

## Case 7

- Places and cues: `src/sound7.js`. The office and St. Brigid play the original's own recordings; the cellar has no music, only the loom that beats like a heart and somebody humming. In the dormitory nine children breathe as one.
- Cues: `flute threadcut loomfire marble wake`; `splash` is the common one.
- Voices in `foes(audio)`: `drowned()` with `surge gurgle drag`; `weave()` with `spin lullaby tear nightmare`; `wren()` with `shears threads lullaby canal shield`. All have `hurt(heavy) stagger phase beaten hush`.

## Case 9

- Places and cues: `src/sound9.js`. The star rings like a bell the wrong way round: it swells and breaks off. In the dome it carries five stolen voices.
- Cues: `starname mirror starbreak starfade transform trainwhistle trainin cellgate`. `trainin` lasts about eight seconds, the brakes come after 4.6.
- Voices in `foes(audio)`: `starlight()` with `sparks voice whip glare`; `starling()` with `lens rain voice harvest shadow star`; `halbgott()` with `hand rain burn star`. All have `hurt(heavy) stagger phase beaten hush`.
- Music: `halbgott` has its own piece, a score of the original.

## Fight music

- `src/score.js` holds one entry for every opponent. Five recordings are shared, so each opponent gets its own tempo and key (`semis`), colour (`low`, `high`, `back`) and a part of its own, played live in time with the recording (`part`). `hot` is the second half of the fight.
- `live` is the level of that part, `gain` that of the whole version. The hound, Rook, the angel, Lucan and the demigod have the plain recordings.
- `fight.js` asks for the music by the opponent's kind. A new opponent needs an entry, the sound test checks that.
- `node qa/listen.mjs <folder> <page> scores music` records all versions in a row, 16 seconds each.
