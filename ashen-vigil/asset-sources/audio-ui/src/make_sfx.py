"""Combat, movement and menu sounds. Usage: python make_sfx.py [name-prefix]"""
import sys
from concurrent.futures import ProcessPoolExecutor
from dsp import *


def whoosh(r, d, lo, hi, peak=.45, body=0):
    """Air noise whose band rises then falls with blade speed."""
    x = t(d); u = x / d
    s = np.exp(-((u - peak) / .17) ** 2)
    n = noise(r, d); y = np.zeros(len(x)); edges = np.geomspace(lo, hi, 8)
    for k in range(7):
        w = np.exp(-((s * 6 - k) / 1.5) ** 2)
        y += band(n, edges[k], edges[k + 1], 2) * w
    y = y * s
    if body: y += body * np.sin(sweep(70 + 90 * s)) * s * np.std(y) * 2
    return fades(norm(y), .004, .03)


def flesh(r, d=.45, heavy=0):
    y = thump(d, 170 - 50 * heavy, 55 - 12 * heavy, .07 + .05 * heavy) * .9
    y += band(noise(r, d), 200, 1500) * env(len(y), .001, .035) * .5
    for _ in range(9):  # wet tearing grains
        add(y, band(noise(r, .03), 700, 4200) * env(int(.03 * SR), .002, .008), r.uniform(.01, .13), r.uniform(.1, .4))
    return sat(y, 1.8)


def debris(r, d, count, lo=500, hi=5000, g=.3):
    y = np.zeros(int(d * SR))
    for _ in range(count):
        a = min(r.exponential(d * .22), d * .85); f = r.uniform(lo, hi)
        g1 = band(noise(r, .05), f * .7, f * 1.4, 2) * env(int(.05 * SR), .0005, r.uniform(.004, .014))
        add(y, g1, a, g * r.uniform(.2, 1) * np.exp(-a / (d * .4)) / (np.max(np.abs(g1)) + 1e-9))
    return y


def rattle(r, d, count, g=.12):
    y = np.zeros(int(d * SR))
    for _ in range(count):
        add(y, metal(r, .12, r.uniform(1400, 3800), 7, .025), r.uniform(0, d * .7), g * r.uniform(.3, 1))
    return y


def voice(r, d, f0, f1, rough=.5, formants=((420, 90), (900, 140), (2300, 260)), bend=None):
    """Throat model: jittered pulse source with subharmonics through formants."""
    x = t(d); u = x / d
    f = np.interp(u, [0, .15, .6, 1], bend) if bend else f0 + (f1 - f0) * u
    jit = band(noise(r, d), 0, 22, 1); jit /= np.std(jit)
    ph = sweep(f * (1 + .035 * rough * jit))
    src = sum(np.sin(k * ph) / k ** .75 for k in range(1, 34)) + rough * sum(np.sin((k + .5) * ph) / k for k in range(1, 14))
    src *= 1 + rough * .5 * np.sin(ph / 3)
    src += band(noise(r, d), 200, 5000) * rough * .9
    out = .25 * band(src, 40, 400)
    for fc, bw in formants: out += band(src, fc - bw, fc + bw, 2)
    return out / np.max(np.abs(out))


def swing(r): return whoosh(r, .34, 350, 5200, .42)
def swing_heavy(r): return whoosh(r, .58, 160, 3600, .52, .35)
def boss_swing(r): return reverb(whoosh(r, .85, 70, 2300, .5, .9), r, .12, 1.0)


def hit_flesh(r):
    y = flesh(r); return add(y, metal(r, .25, r.uniform(1500, 2100), 12, .05), 0, .18)


def hit_heavy(r):
    y = flesh(r, .7, 1); add(y, metal(r, .5, 900, 14, .1), 0, .22); return reverb(y, r, .1, .8)


def hit_boss_armor(r):
    y = metal(r, .8, r.uniform(420, 560), 24, .16) * .55
    add(y, flesh(r), 0, .8); add(y, debris(r, .5, 18), .02, .5); return reverb(y, r, .1, .9)


def player_hurt(r):
    y = flesh(r, .6, .6); add(y, rattle(r, .5, 10), .02)
    d = .32; v = voice(r, d, 0, 0, .55, ((620, 120), (1150, 160), (2500, 300)), [165, 190, 140, 100])
    return add(y, v * env(len(v), .02, .11), .04, .55)


def block(r):
    y = metal(r, .8, r.uniform(330, 420), 26, .17) * .6
    add(y, thump(.4, 150, 65, .08), 0, .8); add(y, band(noise(r, .06), 1500, 9000) * env(int(.06 * SR), .0005, .012), 0, .25)
    return reverb(sat(y, 1.4), r, .1, .9)


def guard_break(r):
    y = np.zeros(int(1.6 * SR)); add(y, metal(r, 1.4, 260, 28, .35), 0, .6)
    add(y, thump(.7, 130, 38, .2), 0, 1); add(y, debris(r, 1.0, 30), .02, .8); return reverb(sat(y, 1.6), r, .2, 1.6)


def parry(r):
    y = np.zeros(int(1.7 * SR)); add(y, metal(r, 1.7, 980, 24, .7, .5), 0, .6); add(y, metal(r, .9, 2350, 12, .3), .004, .35)
    add(y, thump(.3, 220, 80, .06), 0, .8); add(y, band(noise(r, .03), 3000, 14000) * env(int(.03 * SR), .0003, .006), 0, .4)
    return reverb(y, r, .28, 2.0, 9000)


def riposte(r):
    y = np.zeros(int(1.4 * SR)); add(y, whoosh(r, .3, 500, 6000, .6), 0, .4); add(y, flesh(r, .8, 1), .2, 1)
    add(y, metal(r, .7, 1300, 14, .15), .2, .3); add(y, thump(1.0, 95, 30, .3), .2, .9); return reverb(sat(y, 1.5), r, .2, 1.5)


def roll(r):
    y = np.zeros(int(.7 * SR)); add(y, whoosh(r, .5, 120, 1300, .4), 0, .5)
    for a, g in ((.1, .7), (.27, .9), (.42, .5)):
        add(y, thump(.2, 120, 60, .04), a, g * .5); add(y, band(noise(r, .14), 200, 2400) * env(int(.14 * SR), .008, .035), a, g * .25)
    return y + rattle(r, .7, 14, .07)


def backstep(r):
    y = np.zeros(int(.4 * SR)); add(y, whoosh(r, .28, 150, 1500), 0, .4); add(y, thump(.2, 130, 65, .04), .2, .6)
    return y + rattle(r, .4, 6, .06)


def footstep(r):
    y = np.zeros(int(.3 * SR)); add(y, thump(.15, r.uniform(120, 160), 70, .025), 0, .8)
    add(y, band(noise(r, .1), 500, r.uniform(2500, 4000)) * env(int(.1 * SR), .003, .018), .004, .22)
    add(y, band(noise(r, .08), 900, 5000) * env(int(.08 * SR), .01, .02), .07, .08)
    return y + rattle(r, .3, 3, .05)


def boss_step(r):
    y = np.zeros(int(1.0 * SR)); add(y, thump(.9, 85, 34, .16), 0, 1)
    add(y, band(noise(r, .25), 80, 900) * env(int(.25 * SR), .002, .05), 0, .35)
    add(y, debris(r, .7, 22), .02, .5); add(y, rattle(r, .5, 6), .05, .8); return reverb(sat(y, 1.5), r, .16, 1.4, 2500)


def slam_impact(r):
    y = np.zeros(int(2.6 * SR)); add(y, thump(2.2, 120, 27, .45, .07), 0, 1.1)
    add(y, band(noise(r, .9), 50, 1600) * env(int(.9 * SR), .001, .13), 0, .5)
    add(y, metal(r, 1.6, 190, 24, .3), 0, .3); add(y, debris(r, 2.0, 75), .03, .9)
    return reverb(sat(y, 2.2), r, .3, 2.6, 3000)


def boss_roar(r):
    d = r.uniform(2.2, 2.7); fm = ((330, 110), (760, 170), (1700, 320), (2900, 400)); b = [48, 88, 72, 40]
    y = voice(r, d, 0, 0, 1, fm, b) + .7 * voice(r, d, 0, 0, .9, fm, [q * 1.49 for q in b]) + .6 * voice(r, d, 0, 0, 1, fm, [q * .5 for q in b])
    u = t(d) / d; y *= np.interp(u, [0, .08, .6, 1], [0, 1, .8, 0]) ** 1.3
    return reverb(sat(norm(y), 2.6), r, .4, 3.0, 3500)


def boss_grunt(r):
    d = r.uniform(.4, .6); p = r.uniform(.85, 1.15)
    y = voice(r, d, 0, 0, .9, ((360, 110), (800, 150), (1900, 300)), [q * p for q in (70, 98, 80, 50)]) * np.sin(np.pi * t(d) / d) ** .6
    return reverb(sat(norm(y), 2), r, .18, 1.3, 3500)


def boss_death(r):
    d = 3.6; fm = ((300, 100), (680, 160), (1500, 300))
    y = voice(r, d, 0, 0, 1, fm, [80, 92, 55, 24]) + .6 * voice(r, d, 0, 0, 1, fm, [40, 46, 28, 14])
    y *= np.interp(t(d) / d, [0, .05, .5, 1], [0, 1, .7, 0]); z = np.zeros(int(5 * SR)); add(z, sat(norm(y), 2.2))
    add(z, thump(1.5, 90, 26, .35), 3.1, .9); add(z, debris(r, 1.4, 50), 3.12, .7); add(z, metal(r, 1.4, 240, 20, .3), 3.1, .3)
    return reverb(z, r, .4, 3.0, 3500)


def boss_windup(r):
    d = 1.4; x = t(d); u = x / d
    y = np.sin(sweep(45 + 130 * u ** 2)) * .6 + sum(np.sin(sweep((110 + 330 * u ** 2) * k)) / k for k in (1, 1.51, 2.02, 2.98)) * .25
    y += band(noise(r, d), 700, 6000) * u ** 2 * .3
    return reverb(y * u ** 1.4 * np.minimum(1, (d - x) / .03), r, .3, 1.8)


def ember_burst(r):
    d = 1.5; y = band(noise(r, d), 60, 2600) * env(int(d * SR), .02, .28) * .6 + thump(d, 110, 32, .3)
    add(y, debris(r, 1.3, 70, 1500, 8000), .05, .5); return reverb(sat(y, 1.7), r, .25, 1.8)


def estus_drink(r):
    y = np.zeros(int(1.7 * SR))
    for i in range(4):  # gulps
        g = .12; x = t(g); add(y, np.sin(sweep(260 + 260 * x / g)) * np.sin(np.pi * x / g) ** 2, .1 + i * .17, .35)
        add(y, band(noise(r, .07), 300, 1500) * env(int(.07 * SR), .01, .02), .08 + i * .17, .12)
    for i, f in enumerate((440, 554.4, 659.3, 880, 1318.5)):
        x = t(1.1); add(y, np.sin(2 * np.pi * f * x + .8 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x / .2)) * np.minimum(1, x / .08) * np.exp(-x / .35), .6 + i * .05, .13)
    return reverb(y, r, .35, 2.0, 8000)


def lock_on(r):
    y = metal(r, .2, 1900, 6, .03) * .4; return add(y, np.sin(2 * np.pi * 760 * t(.12)) * env(int(.12 * SR), .002, .03), 0, .5)


def no_stamina(r):
    d = .7; y = band(noise(r, d), 500, 2600, 2); f = np.sin(np.pi * np.minimum(1, t(d) / .3)) ** 2 + .7 * np.sin(np.pi * np.clip((t(d) - .36) / .32, 0, 1)) ** 2
    return y * f


def sword_draw(r):
    d = .9; x = t(d); y = band(noise(r, d), 2500, 9000) * np.sin(np.pi * np.minimum(1, x / .45)) * .25
    add(y, metal(r, .7, 1450, 18, .35, .5), .3, .5); return reverb(y, r, .2, 1.4, 9000)


def ui_move(r):
    return fades(metal(r, .12, 1250, 5, .02) * .4 + thump(.12, 300, 180, .02) * .6)


def ui_confirm(r):
    y = np.zeros(int(1.6 * SR)); add(y, thump(1.2, 110, 48, .22), 0, .9); add(y, metal(r, 1.5, 311, 14, .5, .3), 0, .35)
    return reverb(y, r, .35, 2.2)


def ui_back(r):
    y = thump(.5, 160, 60, .09) * .8; return reverb(y + metal(r, .5, 420, 8, .08) * .25, r, .2, 1.0)


def bell(r, f, d=6):
    x = t(d); y = np.zeros(len(x))
    for m, a, dc in ((.5, .7, 2.6), (1, 1, 1.9), (1.19, .7, 1.4), (1.5, .35, 1.1), (2, .6, .9), (2.51, .3, .6), (3.01, .25, .45), (4.17, .2, .25), (5.43, .12, .15)):
        y += a * np.exp(-x / dc) * (np.sin(2 * np.pi * f * m * x) + .5 * np.sin(2 * np.pi * (f * m + .7) * x))
    return y / 3


def pad(f, d, a, rel, bright=1.0):
    x = t(d); y = np.zeros(len(x))
    for det in (-.4, 0, .37):
        ph = 2 * np.pi * f * 2 ** (det / 60) * x + .02 * np.sin(2 * np.pi * 4.7 * x + det * 9)
        y += sum(np.sin(k * ph) / k ** (2.2 - .6 * bright) for k in range(1, 12))
    return y * np.minimum(1, x / a) * np.minimum(1, (d - x) / rel)


def you_died(r):
    y = np.zeros(int(7 * SR)); add(y, thump(4, 75, 27, 1.1, .1), 0, 1.0); add(y, bell(r, 73.4), .02, .8)
    for f in (73.4, 87.3, 110, 146.8, 155.6): add(y, pad(f, 5.5, 1.0, 3.2, .4), .1, .09)
    n = band(noise(r, 1.4), 200, 3000); add(y, n * (t(1.4) / 1.4) ** 3, 0, .05); return reverb(y, r, .5, 3.5, 3000)


def victory(r):
    y = np.zeros(int(9 * SR)); add(y, thump(3, 90, 36, .8), 0, .7); add(y, bell(r, 146.8, 7), 0, .6); add(y, bell(r, 220, 6), 1.5, .35)
    for at, ch in ((0, (73.4, 146.8, 220, 293.7)), (1.5, (58.3, 116.5, 233.1, 293.7, 349.2)), (3.0, (73.4, 146.8, 220, 293.7, 370, 440))):
        for f in ch: add(y, pad(f, 2.6 if at < 3 else 5.8, .5, 1.1 if at < 3 else 3.6, .8), at, .08)
    return reverb(y, r, .5, 3.5, 6000)


def phase2_roar(r):
    y = np.zeros(int(5 * SR)); add(y, band(noise(r, .6), 300, 7000) * t(.6) ** 3, 0, 1.0)
    add(y, norm(boss_roar(r)), .5, .8); add(y, thump(3, 100, 25, .8, .1), .6, .9); add(y, bell(r, 55, 3), .6, .5)
    return reverb(sat(y, 1.5), r, .2, 3.0, 4000)


def stagger(r):
    y = np.zeros(int(2.4 * SR)); add(y, norm(guard_break(r)), 0, .8); add(y, norm(boss_grunt(r)), .12, .6)
    add(y, thump(.9, 80, 32, .2), .75, .9); add(y, debris(r, .8, 25), .77, .5); add(y, rattle(r, .5, 8), .75, .8); return y


def fire_loop(r):
    n = 8 * SR; f = np.fft.rfftfreq(n, 1 / SR); x = np.arange(n) / SR  # periodic noise, so it loops
    sh = lambda lo, hi: np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * ((f / lo) ** 2 / (1 + (f / lo) ** 2)) / (1 + (f / hi) ** 4), n)
    fl = sh(1, 7); y = norm(sh(50, 350)) * (1 + .35 * fl / np.std(fl)) + .3 * norm(sh(600, 4000))
    for _ in range(90):
        d = r.uniform(.008, .03); g = norm(band(noise(r, d), 1200, 9000) * env(int(d * SR), .0005, d / 5)) * r.uniform(.1, .7) ** 2
        k = (r.integers(n) + np.arange(len(g))) % n; y[k] += g
    return y


def fog_gate(r):
    d = 2.6; x = t(d); y = band(noise(r, d), 250, 2200, 2) * np.sin(np.pi * x / d) ** 1.5
    y += .5 * sum(np.sin(2 * np.pi * f * x + r.uniform(0, 6)) for f in (110, 164.8, 220.7, 331)) * np.sin(np.pi * x / d) ** 2; return reverb(y, r, .5, 2.8)


# function, variants, peak level
SFX = [(swing, 4, .7), (swing_heavy, 3, .8), (boss_swing, 3, .85), (hit_flesh, 4, .85), (hit_heavy, 2, .89), (hit_boss_armor, 4, .85),
       (player_hurt, 3, .85), (block, 3, .85), (guard_break, 1, .89), (parry, 2, .89), (riposte, 1, .89), (roll, 3, .6), (backstep, 2, .55),
       (footstep, 6, .4), (boss_step, 4, .75), (slam_impact, 2, .92), (boss_roar, 2, .9), (boss_grunt, 4, .75), (boss_death, 1, .9),
       (boss_windup, 1, .8), (ember_burst, 2, .85), (estus_drink, 1, .65), (lock_on, 1, .4), (no_stamina, 1, .45), (sword_draw, 1, .6),
       (ui_move, 1, .35), (ui_confirm, 1, .7), (ui_back, 1, .5), (you_died, 1, .9), (victory, 1, .9), (phase2_roar, 1, .9), (fog_gate, 1, .7),
       (stagger, 1, .9), (fire_loop, 1, .5)]


def job(a):
    i, v = a; fn, n, pk = SFX[i]; name = fn.__name__ + (f'_{v + 1}' if n > 1 else '')
    y = fn(rng(name)); save(f'audio/sfx/{name}.ogg', y if 'loop' in name else fades(y, .0005, .03), pk); return name


if __name__ == '__main__':
    pre = sys.argv[1] if len(sys.argv) > 1 else ''
    jobs = [(i, v) for i, (f, n, _) in enumerate(SFX) for v in range(n) if f.__name__.startswith(pre)]
    with ProcessPoolExecutor(5) as ex: print(len(list(ex.map(job, jobs))), 'sounds written')
