"""Boss music (two phases, same length), title theme, arena ambience. All loop seamlessly:
everything is mixed on a circular timeline, so tails wrap from the end into the start."""
import sys
from concurrent.futures import ProcessPoolExecutor
from dsp import *

BPM = 92; BEAT = 60 / BPM
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


class Loop:
    def __init__(s, d): s.n = int(round(d * SR)); s.dry = np.zeros((s.n, 2)); s.wet = np.zeros((s.n, 2))

    def put(s, x, at, g=1., pan=0., send=.3):
        """Constant-power pan, wrapped around the loop point."""
        i = int(round(at * SR)) % s.n; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        p = 0
        while p < len(x):
            m = min(len(x) - p, s.n - i); seg = x[p:p + m, None] * np.array([l, r]) * g
            s.dry[i:i + m] += seg; s.wet[i:i + m] += seg * send; p += m; i = 0

    def mix(s, r, d=3.2, bright=5000, drive=1.3):
        out = s.dry.copy()
        for c in range(2):  # circular convolution keeps the reverb seamless
            ir = np.zeros(s.n); h = hall(r, d, bright); ir[:len(h)] = h
            out[:, c] += np.fft.irfft(np.fft.rfft(s.wet[:, c]) * np.fft.rfft(ir), s.n)
        # circular low cut
        f = np.fft.rfftfreq(s.n, 1 / SR); g = 1 / np.sqrt(1 + (28 / np.maximum(f, 1e-3)) ** 6)
        for c in range(2): out[:, c] = np.fft.irfft(np.fft.rfft(out[:, c]) * g, s.n)
        return np.tanh(out / np.percentile(np.abs(out), 99.7) * drive * .75)


def saws(r, f, d, voices=5, det=.09, vib=.0035, roll=1.15, hmax=5500):
    """Detuned bowed-string section."""
    x = t(d); y = np.zeros(len(x))
    for _ in range(voices):
        fv = f * 2 ** (r.normal(0, det) / 12); rate = r.uniform(4.6, 5.8)
        ph = 2 * np.pi * fv * x + vib * fv / rate * np.sin(2 * np.pi * rate * x + r.uniform(0, 6)) * np.minimum(1, x / .4) + r.uniform(0, 6)
        for k in range(1, min(22, int(hmax / fv) + 1)): y += np.sin(k * ph) / k ** roll
    return y / voices


def sus(r, m, d, a=.25, rel=.6, **k):
    y = saws(r, hz(m), d + rel, **k); x = t(d + rel)[:len(y)]
    return y * np.minimum(1, x / a) * np.clip((d + rel - x) / rel, 0, 1)


def stac(r, m, d=.2, **k):
    y = saws(r, hz(m), d + .12, voices=3, **k); return y * env(len(y), .008, d * .5) * np.linspace(1, 0, len(y)) ** .5


def choir(r, m, d, a=.5, rel=1.0, vowel=((600, 110), (1000, 130), (2700, 250))):
    s = sum(sus(r, m, d, a, rel, voices=1, det=.12, vib=.007, roll=.8) for _ in range(5))
    y = .2 * band(s, 60, 500)
    for fc, bw in vowel: y += band(s, fc - bw, fc + bw, 2)
    y += .015 * band(noise(r, len(s) / SR + .001)[:len(s)], 1500, 6000) * np.abs(np.interp(np.arange(len(s)), [0, a * SR, len(s)], [0, 1, 0]))
    return y / 3


def brass(r, m, d, a=.09, rel=.3):
    n = int((d + rel) * SR); x = np.arange(n) / SR; f = hz(m); y = np.zeros(n)
    e = np.minimum(1, x / a) * np.clip((d + rel - x) / rel, 0, 1)
    for det in (-.06, .05, 0):
        ph = 2 * np.pi * f * 2 ** (det / 12) * x
        for k in range(1, 18): y += np.sin(k * ph) * e ** (1 + k * .22) / k ** .8  # louder = brighter
    return sat(y / 6, 1.4)


def taiko(r, big=1.):
    y = thump(1.3, 125 * (1.2 - .25 * big), 52 - 12 * big, .2 + .16 * big, .03)
    return sat(y + band(noise(r, 1.3), 150, 1800) * env(len(y), .001, .03) * .35, 1.5)


def frame(r): return thump(.35, 260, 130, .05) * .6 + band(noise(r, .35), 500, 5000) * env(int(.35 * SR), .001, .03) * .35


def anvil(r): return metal(r, 1.2, 690, 18, .28)


def toll(f, d=7):
    x = t(d); return sum(a * np.exp(-x / c) * np.sin(2 * np.pi * f * m * x) for m, a, c in
                         ((.5, .7, 3), (1, 1, 2.2), (1.19, .7, 1.6), (1.5, .3, 1.2), (2, .5, 1), (2.51, .3, .6), (4.17, .2, .3))) / 2.5


# D minor with Neapolitan and tritone colour. (bass, chord), two bars each, 32 bars in all.
PROG = [(38, (50, 57, 62, 65)), (38, (50, 57, 62, 65)), (34, (50, 58, 62, 65)), (39, (51, 58, 63, 67)),
        (38, (50, 57, 62, 65)), (41, (53, 57, 60, 65)), (43, (50, 58, 62, 67)), (33, (49, 57, 61, 64)),
        (38, (50, 57, 65, 69)), (36, (52, 60, 64, 67)), (34, (53, 58, 65, 70)), (39, (55, 58, 63, 70)),
        (43, (55, 58, 62, 70)), (44, (53, 56, 62, 71)), (33, (52, 57, 62, 69)), (33, (49, 57, 61, 69))]
MEL1 = [(0, 6, 69), (6, 2, 70), (8, 6, 69), (14, 2, 65), (16, 6, 62), (22, 2, 65), (24, 8, 67),
        (32, 4, 65), (36, 4, 69), (40, 6, 72), (46, 2, 69), (48, 4, 70), (52, 4, 67), (56, 8, 64)]
MEL2 = [(64, 3, 74), (67, 1, 76), (68, 4, 77), (72, 3, 76), (75, 1, 74), (76, 4, 72), (80, 3, 74), (83, 1, 70), (84, 4, 77),
        (88, 4, 79), (92, 4, 75), (96, 4, 74), (100, 4, 79), (104, 4, 80), (108, 4, 77), (112, 8, 76), (120, 8, 73)]


def boss(phase):
    r = rng(f'boss{phase}'); L = Loop(128 * BEAT); B = BEAT; two = phase == 2
    for i, (b, ch) in enumerate(PROG):
        at = i * 8 * B; hot = i >= 8 or two
        for p, dt in ((-.25, 0), (.25, 0)): L.put(sus(r, b, 8 * B, .3, .5), at, .20, p, .2)
        L.put(np.sin(2 * np.pi * hz(b) * t(8 * B)) * np.minimum(1, np.minimum(t(8 * B) / .05, (8 * B - t(8 * B)) / .05)), at, .22, 0, 0)
        for j, m in enumerate(ch):
            L.put(sus(r, m, 8 * B, .5, .9), at, .085 if hot else .065, (-.7, -.3, .3, .7)[j], .45)
            if hot: L.put(choir(r, m, 8 * B), at, .20 if two else .14, (.6, -.5, .2, -.2)[j], .7)
        # string ostinato
        pat = (0, 0, 12, 0, 7, 0, 8, 7) if two else (0, 0, 7, 0, 8, 0, 7, 0)
        div = 4 if two else 2
        for s in range(8 * div):
            acc = 1 if s % (div * 2) == 0 else .62
            L.put(stac(r, b + 12 + pat[s % 8], .5 * B / (div / 2)), at + s * B / div, .27 * acc, -.45 if s % 2 else .4, .25)
        # drums
        hits = [(0, 1), (3, .6), (4, .9), (6.5, .5), (7, .7)]
        if hot: hits += [(1.5, .55), (2, .7), (5.5, .55), (7.5, .65)]
        for h, g in hits: L.put(taiko(r, g), at + h * B, .62 * g, r.uniform(-.2, .2), .3)
        if two:
            for h in np.arange(0, 8, .5): L.put(frame(r), at + (h + .25) * B, .16 * r.uniform(.6, 1), .5 if h % 1 else -.5, .25)
            for h in (2, 6): L.put(anvil(r), at + h * B, .13, .3, .5)
        if two or i % 4 == 3:
            for k, h in enumerate((0, 3, 4)): L.put(brass(r, b + 12, (2.5, .8, 3)[k] * B), at + h * B, .19, -.2, .4); L.put(brass(r, b + 19, (2.5, .8, 3)[k] * B), at + h * B, .13, .25, .4)
        if i % 4 == 0: L.put(toll(hz(50)), at, .3, 0, .6)
    mel = MEL1 + MEL2
    for s, d, m in mel:
        L.put(sus(r, m, d * B, .12, .4, vib=.006), s * B, .17, -.15, .5)
        L.put(sus(r, m - 12, d * B, .15, .4), s * B, .12, .2, .4)
        if two: L.put(choir(r, m, d * B, .12, .5), s * B, .3, .1, .6); L.put(brass(r, m - 12, d * B), s * B, .13, 0, .4)
    save(f'audio/music/boss_phase{phase}.ogg', L.mix(r, drive=1.5 if two else 1.2), .85 if two else .75)


def title():
    r = rng('title'); L = Loop(64); T = 8
    for i, ch in enumerate(((38, 57, 62, 65), (34, 53, 62, 65), (31, 55, 58, 62), (33, 52, 57, 61), (38, 57, 62, 69), (41, 57, 60, 65), (39, 55, 58, 63), (33, 52, 57, 64))):
        for j, m in enumerate(ch):
            L.put(sus(r, m, T, 2.2, 2.5, roll=1.5), i * T, .13, (0, -.6, .6, .1)[j], .6)
            if j: L.put(choir(r, m, T, 2.5, 2.5, ((380, 80), (850, 110), (2500, 200))), i * T, .2, (0, .5, -.5, 0)[j], .9)
        if i % 2 == 0: L.put(toll(hz(38 + 12)), i * T, .3, 0, .9)
    for s, d, m in ((8, 3, 74), (11, 1, 72), (12, 4, 70), (24, 3, 69), (27, 1, 70), (28, 4, 73), (40, 3, 77), (43, 1, 76), (44, 4, 72), (56, 4, 71), (60, 4, 69)):
        L.put(sus(r, m, d, .5, 1.6, voices=2, vib=.008, roll=1.6), s, .22, .1, .9)
    save('audio/music/title_theme.ogg', L.mix(r, 5.0, 4000, 1.0), .7)


def ambience():
    r = rng('amb'); n = 60 * SR; f = np.fft.rfftfreq(n, 1 / SR); x = np.arange(n) / SR; L = Loop(60)
    for c in range(2):  # noise shaped in the frequency domain is periodic by construction
        for lo, hi, a, seed in ((60, 260, .55, 3), (300, 900, .22, 5), (1200, 3200, .05, 7)):
            sp = np.fft.rfft(r.standard_normal(n)) * ((f / lo) ** 2 / (1 + (f / lo) ** 2)) / (1 + (f / hi) ** 4)
            y = np.fft.irfft(sp, n); y /= np.std(y)
            gust = 1 + .45 * np.sin(2 * np.pi * seed * x / 60 + r.uniform(0, 6)) + .3 * np.sin(2 * np.pi * (seed * 2 + 1) * x / 60 + r.uniform(0, 6))
            L.dry[:, c] += y * a * gust * .3
    for k, a in ((2200, .10), (3303, .06), (4405, .03)):  # whole cycles in 60 s
        L.dry += (a * np.sin(2 * np.pi * k * x / 60) * (1 + .5 * np.sin(2 * np.pi * 2 * x / 60)))[:, None]
    for _ in range(170):  # torch and ember crackle
        d = r.uniform(.01, .04); L.put(band(noise(r, d), 1200, 9000) * env(int(d * SR), .0005, d / 5), r.uniform(0, 60), r.uniform(.01, .07), r.uniform(-.9, .9), .3)
    for at in (13, 41): L.put(toll(hz(38), 7), at, .07, r.uniform(-.6, .6), 1.5)
    for at, p in ((22, -.7), (50, .6)): L.put(band(metal(r, 3, 180, 14, 1.0), 100, 1500), at, .04, p, 1.5)
    save('audio/ambience/arena_loop.ogg', L.mix(r, 4.5, 3000, .8), .5)


def run(k): {'boss1': lambda: boss(1), 'boss2': lambda: boss(2), 'title': title, 'amb': ambience}[k](); return k


if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(list(ex.map(run, sys.argv[1:] or ['boss2', 'boss1', 'title', 'amb'])))
