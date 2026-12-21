"""Small numpy synthesis toolkit. All audio in this folder is generated from it."""
import os, subprocess, zlib
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rng(name):
    return np.random.default_rng(zlib.crc32(name.encode()))


def t(d):
    return np.arange(int(d * SR)) / SR


def noise(r, d):
    return r.standard_normal(int(d * SR))


def band(x, lo=0, hi=SR / 2, order=3):
    """Zero-phase band-pass with Butterworth-shaped magnitude."""
    n = len(x) + SR // 10
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if lo > 0:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi < SR / 2:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x, n) * g, n)[:len(x)]


def env(n, a, d, curve=5.0):
    """Attack a seconds, then exponential decay with time constant d."""
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) / d)


def fades(x, i=0.002, o=0.02):
    x = x.copy()
    a, b = int(i * SR), int(o * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def sweep(f):
    """Phase for a per-sample frequency array."""
    return 2 * np.pi * np.cumsum(f) / SR


def add(dst, src, at=0.0, g=1.0):
    i = int(at * SR)
    n = min(len(src), len(dst) - i)
    if n > 0: dst[i:i + n] += src[:n] * g
    return dst


def conv(x, ir):
    n = len(x) + len(ir) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]


def hall(r, d=1.8, bright=5000):
    x = noise(r, d) * np.exp(-t(d) / (d / 5))
    x = band(x, 150, bright, 1)
    x[:int(.012 * SR)] *= .2
    return x / np.sqrt(np.sum(x ** 2))


def reverb(x, r, wet=.25, d=1.8, bright=5000, tail=True):
    y = conv(x, hall(r, d, bright)) * wet
    y[:len(x)] += x
    return y if tail else y[:len(x)]


def metal(r, d, base, n=22, decay=.5, spread=1.0):
    """Inharmonic struck-metal partials; higher modes die sooner."""
    x = t(d); y = np.zeros(len(x))
    for k in range(n):
        f = base * (1 + k * .78 + spread * r.uniform(-.3, .3) + .05 * k * k)
        if f > 17000: break
        dc = decay / (1 + k * .28) * r.uniform(.6, 1.4)
        det = r.uniform(.5, 5)
        a = r.uniform(.4, 1) / (1 + k * .09)
        ph = r.uniform(0, 6.28)
        y += a * np.exp(-x / dc) * (np.sin(2 * np.pi * f * x + ph) + .6 * np.sin(2 * np.pi * (f + det) * x))
    return y / np.max(np.abs(y))


def thump(d, f0, f1, decay, bend=.04):
    x = t(d)
    return np.sin(sweep(f1 + (f0 - f1) * np.exp(-x / bend))) * np.exp(-x / decay) * np.minimum(1, x / .001)


def sat(x, k=1.5):
    return np.tanh(x * k) / np.tanh(k)


def norm(x, peak=.89):
    return x / np.max(np.abs(x)) * peak


def save(rel, x, peak=.89, q=6):
    """x is mono (n,) or stereo (n, 2). Encoded to OGG Vorbis by ffmpeg."""
    path = os.path.join(ROOT, rel)
    x = norm(x, peak).astype('<f4')
    ch = 1 if x.ndim == 1 else 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-',
                    '-c:a', 'libvorbis', '-q:a', str(q), '-f', 'ogg', path + '.tmp'], input=x.tobytes(), check=True)
    os.replace(path + '.tmp', path)  # never expose a half-written file
