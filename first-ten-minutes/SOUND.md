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
