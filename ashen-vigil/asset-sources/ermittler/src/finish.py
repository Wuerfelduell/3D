"""Puts the shapes of the Ermittler on the knight's rig and writes ../ermittler.glb.

    node shape.mjs && python finish.py

Skeleton, clips and solver come from ../../characters/src. The sword arm is never touched:
the script stops if the blade leaves the knight's path in any clip except `block`.
"""
import json, os, struct, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../characters/src'))
from core import A, FPS, Rig
import clips

BLADE, HOLD, WIND = (.1, .98), .15, (0, 0, -.7)   # as in characters/src/build.py
WIND_OF = {'run': (0, 0, -5), 'walk_back': (0, 0, 2), 'walk': (0, 0, -1.8)}


def free_hand(fn):
    """No shield: wherever the knight holds it up in front, the left hand hangs loosely instead."""
    held, loose = A(*clips.K['lh']), A(.3, .94, .17)
    def f(t):
        s = fn(t)
        near = np.exp(-np.sum((s['lh'] - held) ** 2) / .16 ** 2) * (1 - s['gr'][0])
        s['lh'] = s['lh'] + (loose - held) * near
        s['ln'] = s['ln'] * (1 - near) + A(.95, .1, .3) * near
        return s
    return f


# Blade held across the body, left hand flat behind it.
BLOCK = {**clips.K, 'hp': (0, -.09, -.02), 'hr': (5, -14, 0), 'ch': (4, -4, 0), 'hd': (-3, 18, 0),
         'rh': (-.27, 1.2, .4), 'rd': (.95, .3, .08), 'lh': (.2, 1.355, .44), 'ln': (.12, .1, -1)}


def main():
    rig, knight = Rig(BLADE, HOLD, False), Rig(BLADE, HOLD, False)
    out = {}
    for name, (fn, length, loop) in clips.KN.items():
        wind = WIND_OF.get(name, WIND)
        own = clips.breathe(BLOCK, 2.0, .7) if name == 'block' else free_hand(fn)
        out[name] = rig.clip(own, length, bool(loop), wind)
        if name != 'block':
            for i in range(round(length * FPS) + 1):
                a, b = rig.solve(own(i / FPS))[1], knight.solve(fn(i / FPS))[1]
                for end in ('weapon_base', 'weapon_tip'):
                    assert np.abs(a[end] - b[end]).max() < 1e-9, f'blade path changed in {name}'
    s = json.load(open(os.path.join(HERE, 'work/shape.json')))
    P, N, C, T, U = (np.array(s[k], 'f4').reshape(-1, n) for k, n in (('position', 3), ('normal', 3), ('color', 3), ('trim', 4), ('uv', 2)))
    F = np.array(s['index']).reshape(-1, 3)
    F = F[np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1) > 1e-9]
    used, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3)
    P, N, C, T, U = (x[used] for x in (P, N, C, T, U))
    J, W = np.zeros((len(P), 4), 'u1'), np.zeros((len(P), 4), 'f4')
    for row, k in enumerate(used):
        top = sorted(((v, rig.ix[b]) for b, v in s['weights'][k].items() if v > .002), reverse=True)[:4]
        total = sum(v for v, _ in top)
        for i, (v, b) in enumerate(top): J[row, i], W[row, i] = b, v / total
    n = np.linalg.norm(N, axis=1); N = np.where(n[:, None] > .5, N / np.maximum(n, 1e-9)[:, None], A(0, 1, 0)).astype('f4')
    path = os.path.join(HERE, '../ermittler.glb')
    write(path, rig, out, F, P, N, C, T, U, J, W)
    print('triangles', len(F), 'KB', os.path.getsize(path) // 1024, 'lowest point per clip', lowest(rig, out, P, J, W))


def lowest(rig, out, P, J, W):
    low = {}
    for name, c in out.items():
        y = [sum(W[:, k] * (np.einsum('ij,ij->i', M[J[:, k], 1, :3], P - rig.rest[J[:, k]]) + M[J[:, k], 1, 3]) for k in range(4)).min() for M in c['W'][::3]]
        low[name] = round(float(min(y)), 2)
    return low


def write(path, rig, out, F, P, N, C, T, U, J, W):
    buf, views, acc = bytearray(), [], []
    kind = {'f4': 5126, 'u2': 5123, 'u1': 5121}
    def add(a, typ, target=None, limits=False, norm=False):
        a = np.ascontiguousarray(a)
        v = dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes)
        if target: v['target'] = target
        buf.extend(a.tobytes()); buf.extend(b'\0' * (-len(buf) % 4)); views.append(v)
        d = dict(bufferView=len(views) - 1, componentType=kind[a.dtype.str[1:]], count=len(a), type=typ)
        if limits: d['min'], d['max'] = np.atleast_1d(a.min(0)).tolist(), np.atleast_1d(a.max(0)).tolist()
        if norm: d['normalized'] = True
        acc.append(d); return len(acc) - 1
    byte = lambda a: (np.clip(a, 0, 1) * 255).round().astype('u1')
    # _TAILORING: roughness, metal, pattern / 4 (1 leather, 2 twill, 3 tweed), glow / 8. Read by src/ermittler.js.
    prim = dict(material=0, indices=add(F.ravel().astype('u2'), 'SCALAR', 34963), attributes=dict(
        POSITION=add(P, 'VEC3', 34962, True), NORMAL=add(N, 'VEC3', 34962), TEXCOORD_0=add(U, 'VEC2', 34962),
        COLOR_0=add((np.clip(np.c_[C, np.ones(len(C))], 0, 1) * 65535).round().astype('u2'), 'VEC4', 34962, norm=True),
        _TAILORING=add(byte(T / A(1, 1, 4, 8)), 'VEC4', 34962, norm=True),
        JOINTS_0=add(J, 'VEC4', 34962), WEIGHTS_0=add(W, 'VEC4', 34962)))
    nb, nodes = len(rig.B), []
    for j, (name, parent, _) in enumerate(rig.B):
        d = dict(name=name, translation=(rig.rest[j] - (rig.rest[rig.par[j]] if parent else 0)).tolist())
        kids = [k for k in range(nb) if rig.par[k] == j]
        if kids: d['children'] = kids
        if name == 'flask': d['scale'] = [.001] * 3
        nodes.append(d)
    inv = np.zeros((nb, 16), 'f4')
    for j in range(nb): M = np.eye(4); M[:3, 3] = -rig.rest[j]; inv[j] = M.T.ravel()
    nodes += [dict(name='ermittler_mesh', mesh=0, skin=0), dict(name='ermittler', children=[0, nb])]
    animations = []
    for name, c in out.items():
        t = add((np.arange(len(c['Q'])) / FPS).astype('f4'), 'SCALAR', limits=True); samplers, channels = [], []
        def track(j, what, a, typ):
            samplers.append(dict(input=t, output=add(a.astype('f4'), typ), interpolation='LINEAR'))
            channels.append(dict(sampler=len(samplers) - 1, target=dict(node=j, path=what)))
        for j in range(nb):
            if np.abs(np.abs(c['Q'][:, j, 3]) - 1).max() > 1e-6: track(j, 'rotation', c['Q'][:, j], 'VEC4')
        track(rig.ix['hips'], 'translation', c['H'], 'VEC3')
        if c['fl'].max() > .01: track(rig.ix['flask'], 'scale', np.repeat(c['fl'][:, None], 3, 1), 'VEC3')
        animations.append(dict(name=name, samplers=samplers, channels=channels))
    g = dict(asset=dict(version='2.0', generator='ermittler'), scene=0, scenes=[dict(nodes=[nb + 1])], nodes=nodes,
             meshes=[dict(name='ermittler', primitives=[prim])], skins=[dict(joints=list(range(nb)), skeleton=0, inverseBindMatrices=add(inv, 'MAT4'))],
             materials=[dict(name='ermittler', pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.8))],
             animations=animations, accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(buf))])
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    with open(path + '.tmp', 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(buf)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(buf), b'BIN\0') + bytes(buf))
    os.replace(path + '.tmp', path)


if __name__ == '__main__':
    main()
