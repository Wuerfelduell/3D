"""Writes manifest.json from the files on disk plus the table below. Fails if either side has something the other lacks."""
import glob, json, os, re, subprocess
from dsp import ROOT
T = {  # event: (suggested volume, positional, what it is for)
 'swing': (.5,0,'Player light attack, start of the damaging window'), 'swing_heavy': (.6,0,'Player heavy attack'),
 'hit_boss_armor': (.8,1,'Player light attack lands on the boss'), 'hit_heavy': (.9,1,'Player heavy attack lands on the boss'),
 'hit_flesh': (.7,1,'Alternative unarmoured hit'), 'riposte': (1,1,'Critical hit on a staggered boss. Impact is 0.2 s in'),
 'player_hurt': (.8,0,'Boss attack lands on the player'), 'block': (.8,0,'Player blocks a hit'), 'guard_break': (.9,0,'Player guard broken'),
 'parry': (.9,0,'Perfect block, if the game has one'), 'roll': (.5,0,'Player roll'), 'backstep': (.45,0,'Roll with no direction'),
 'footstep': (.3,0,'Player foot plants. Pick at random'), 'sword_draw': (.6,0,'Player enters the arena'),
 'estus_drink': (.6,0,'Flask. Healing chime is 0.6 s in'), 'no_stamina': (.5,0,'Action refused, stamina empty'), 'lock_on': (.5,0,'Lock on toggled'),
 'boss_swing': (.75,1,'Boss attack, start of each damaging window'), 'boss_windup': (.6,1,'Rising charge before a big attack. Peak is 1.4 s in'),
 'boss_grunt': (.7,1,'Boss effort, with an attack'), 'boss_step': (.7,1,'Boss foot plants. Shake the camera slightly'),
 'slam_impact': (1,1,'attack_slam and attack_leap hit the ground'), 'ember_burst': (.7,1,'Fire burst for phase two attacks'),
 'boss_roar': (.9,1,'Boss intro'), 'phase2_roar': (1,1,'Phase two starts. Roar begins 0.5 s in'), 'stagger': (.9,1,'Boss staggered. Knee lands 0.75 s in'),
 'boss_death': (1,1,'Boss dies. Body falls 3.1 s in'), 'fire_loop': (.35,1,'Loop at each LIGHT_fire empty'), 'fog_gate': (.6,0,'Optional arena entry'),
 'ui_move': (.4,0,'ui-sound event'), 'ui_confirm': (.6,0,'ui-sound event'), 'ui_back': (.5,0,'Close pause with Esc'),
 'you_died': (.9,0,'With showDeath. Fade the music over 0.5 s'), 'victory': (.9,0,'With showVictory. Fade the music over 1 s'),
 'title_theme': (.5,0,'Title screen'), 'boss_phase1': (.5,0,'Fight, phase one'), 'boss_phase2': (.4,0,'Fight, phase two. Same tempo, length and harmony as phase one: start both together and crossfade over 1.5 s'),
 'arena_loop': (.4,0,'Wind, embers and distant bells, under everything')}
E = {}
for p in sorted(glob.glob(ROOT + '/audio/*/*.ogg')):
    rel = os.path.relpath(p, ROOT).replace('\\', '/'); kind = rel.split('/')[1]
    n = re.sub(r'_\d$', '', os.path.basename(p)[:-4]) if kind == 'sfx' else os.path.basename(p)[:-4]
    v, pos, use = T[n]
    d = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True,check=True).stdout)
    e = E.setdefault(n, dict(kind=kind, files=[], volume=v, loop=kind != 'sfx' or 'loop' in n, positional=bool(pos), seconds=round(d, 3), use=use)); e['files'].append(rel)
assert not set(T) - set(E), set(T) - set(E)
f = ROOT + '/manifest.json'
json.dump(dict(musicBpm=92, ui=dict(module='ui/ui.js', css='ui/ui.css'), sounds=E), open(f + '.tmp', 'w'), indent=1); os.replace(f + '.tmp', f)
print(len(E), 'events,', sum(len(e['files']) for e in E.values()), 'files')
