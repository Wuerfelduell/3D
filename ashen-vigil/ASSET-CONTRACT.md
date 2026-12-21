# Asset contract

Engine: three.js 0.188 (WebGL2, ES modules, no bundler), shown in an Edge/Chrome app window.
Game folder: this folder (only the game thread writes here).
Assets are read from `asset-sources/` and copied into the game.

Target hardware: Intel UHD 620 (integrated), 1920x1080 screen. This is a weak GPU, so budgets are hard limits.

## All models
- `.glb`, metres, +Y up, applied transforms, models face **+Z in glTF** (that is -Y in Blender).
- Metallic-roughness PBR, textures embedded as JPEG/PNG/WebP. No Draco, no KTX2, no transmission, clearcoat or sheen.
- Merge by material. Alpha: use mask, not blend.
- No lights or cameras in the file. Real-time lights belong to the game.

## characters/
| | file | height | triangles | textures | materials |
|---|---|---|---|---|---|
| Knight (player) | `knight.glb` | 1.8 m | 15k max | 1024 max | 3 max |
| Boss | `boss.glb` | about 3.2 m | 25k max | 1024 max | 3 max |

- One skinned armature each, at most 60 bones, 4 influences per vertex. Origin on the ground between the feet.
- Weapons are included and follow the right-hand bone. Add two bones or empties under it: `weapon_base` and `weapon_tip` (blade start and end). The game uses them for hits and trails.
- All clips are **in place** (no root motion), 30 fps, starting and ending near `idle` unless noted.
- Boss glow parts use an emissive material named `boss_glow`, so the game can brighten it in phase two.

Knight clips: `idle` (loop), `walk` (loop), `run` (loop), `strafe_left` (loop), `strafe_right` (loop), `walk_back` (loop), `roll` (0.7 s), `attack_1` (0.8 s), `attack_2` (0.8 s, chains from attack_1), `attack_heavy` (1.3 s), `block` (loop), `drink` (1.4 s), `hit` (0.5 s), `death` (2 s, holds last frame).

Boss clips: `idle` (loop), `walk` (loop), `strafe` (loop), `intro` (3 s), `attack_slash` (1.8 s), `attack_combo` (3 s, three hits), `attack_thrust` (1.8 s), `attack_slam` (2.4 s, overhead, ground shockwave), `attack_leap` (2.6 s, height included, no forward travel), `stagger` (2.5 s), `phase2` (3 s, roar), `death` (4 s, holds last frame).

Attacks need a clear wind-up. Write the damaging windows, in seconds, to `characters/hits.json`:
`{"boss":{"attack_slash":[[0.85,1.1]], "attack_combo":[[0.6,0.8],[1.3,1.5],[2.2,2.5]]}, "knight":{"attack_1":[[0.3,0.5]]}}`

## arena/
- `arena.glb`: centre at 0,0,0, floor top at y = 0. The fighting area is a flat open circle of radius 18 m; walls, pillars and ruins start outside it, and nothing blocks it.
- 80k triangles max in total, 30 meshes max, 8 materials max, at most six 2048 textures (1024 preferred, tiling welcome).
- The floor is its own mesh, `Floor`, with its own material `floor`. The game adds puddles and mirror reflections to it, so give it a roughness map with wet, smooth patches.
- Baked ambient occlusion goes in the material's occlusion texture on the second UV set.
- Empties mark torches and braziers: `LIGHT_fire_01`, `LIGHT_fire_02`, ... (8 max). The game adds the flame and the light.
- Moonlight direction: from the upper left behind the boss, at about (-12, 18, -14) looking at the centre. The player starts at (0, 0, 10), the boss at (0, 0, -8).
- Optional `sky.jpg`: 2048x1024 equirectangular night sky.

## audio-ui/
- `.ogg` as planned is right. `manifest.json` as planned is right.
- Extra sound events: `boss_step` (heavy), `boss_windup`, `slam_impact`, `phase2_roar`, `stagger`, `lock_on`, `estus_drink`, `no_stamina`, `fire_loop`.
- UI: one ES module `ui/ui.js`, with `ui/ui.css` beside it, no libraries:
  `export class GameUI { constructor(rootElement, { assetBase }) }`
  - `showTitle(onStart)`, `hideTitle()`, `showPause(onResume, onRestart)`, `hidePause()`
  - `setPlayerHealth(0..1)`, `setStamina(0..1)`, `setFlasks(count)`
  - `showBoss(name)`, `setBoss(0..1)`, `hideBoss()`
  - `showDeath(onRetry)`, `showVictory(onAgain)`, `toast(text)`
  - `setLockOn(visible, xPixels, yPixels)`
- UI animates with `transform` and `opacity` only. No `backdrop-filter`, no large blurs: they cost frame rate on this GPU.
- Controls to show: WASD move, mouse camera, Shift run, Space roll, left click attack, right click heavy, F block, Q lock on, R flask, Esc pause.
- Audio playback belongs to the game; the audio-ui thread supplies files and the manifest.

## Delivery
Write to a temporary name and rename when complete, so the game never loads a half-written file. An early rough version with final names is worth more than a late perfect one.
