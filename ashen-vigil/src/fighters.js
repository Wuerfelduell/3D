// A Fighter is a model plus named animation clips. It is either a .glb from the
// art folder or, when that is missing, an articulated stand-in built here with
// the same clip names, so combat code never needs to know which one it has.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const D = Math.PI / 180;
const LOOPS = new Set(['idle', 'walk', 'run', 'strafe_left', 'strafe_right', 'walk_back', 'block', 'strafe']);
const ALIASES = {
  run: ['walk'], walk_back: ['walk'], strafe_left: ['strafe', 'walk'], strafe_right: ['strafe', 'walk'], strafe: ['walk'],
  attack_2: ['attack_1'], attack_heavy: ['attack_1'], attack_combo: ['attack_slash'], attack_thrust: ['attack_slash'],
  attack_leap: ['attack_slam'], attack_slam: ['attack_slash'], phase2: ['intro'], stagger: ['hit'], intro: ['idle'],
};

export class Fighter {
  constructor(model, clips, { placeholder = false } = {}) {
    this.root = new THREE.Group();
    this.model = model;
    this.placeholder = placeholder;
    this.root.add(model);
    this.mixer = new THREE.AnimationMixer(model);
    this.clips = new Map(clips.map((c) => [c.name, c]));
    this.current = null;
    this.glow = [];
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      for (const m of [].concat(o.material)) if (/boss_glow/.test(m.name) && !this.glow.includes(m)) this.glow.push(m);
    });
    // A soft edge light keeps the fighters readable from every camera angle.
    model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [].concat(o.material)) {
        if (!m.isMeshStandardMaterial || m.userData.rim) continue;
        m.userData.rim = true; m.envMapIntensity = 0.95;
        m.onBeforeCompile = (s) => {
          s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
            vec3 rn=inverseTransformDirection(normal,viewMatrix);
            float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
            float sunny=clamp(dot(rn,vec3(-.64,.3,-.71))*.6+.5,0.,1.);
            outgoingLight+=edge*mix(vec3(.10,.15,.22),vec3(.85,.52,.24),sunny)*(.35+.65*clamp(rn.y+.6,0.,1.))*(diffuseColor.rgb*.5+.08);
            #include <opaque_fragment>`);
        };
        m.customProgramCacheKey = () => 'fighter';
        m.needsUpdate = true;
      }
    });
    this.base = model.getObjectByName('weapon_base');
    this.tip = model.getObjectByName('weapon_tip');
    this._baseGlow = this.glow.map((m) => m.emissiveIntensity);
  }

  resolve(name) {
    if (this.clips.has(name)) return this.clips.get(name);
    for (const a of ALIASES[name] || []) if (this.clips.has(a)) return this.clips.get(a);
    return this.clips.get('idle') || [...this.clips.values()][0];
  }

  duration(name) { return this.resolve(name).duration; }

  play(name, { fade = 0.15, speed = 1, restart = false } = {}) {
    if (this.current?.name === name && !restart) { this.current.action.timeScale = speed; return; }
    const clip = this.resolve(name);
    const action = this.mixer.clipAction(clip);
    const previous = this.current?.action;
    if (previous === action) { action.reset(); action.timeScale = speed; this.current = { name, action }; return; }
    action.reset();
    action.enabled = true;
    action.timeScale = speed;
    action.setEffectiveWeight(1);
    const loop = LOOPS.has(name);
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = !loop;
    action.play();
    if (previous) previous.crossFadeTo(action, fade, false);
    this.current = { name, action };
  }

  setGlow(k) { this.glow.forEach((m, i) => { m.emissiveIntensity = this._baseGlow[i] * k; }); }

  weapon(outBase, outTip) {
    if (!this.base || !this.tip) return false;
    this.base.getWorldPosition(outBase);
    this.tip.getWorldPosition(outTip);
    return true;
  }

  update(dt) { this.mixer.update(dt); }
}

export async function loadFighter(url, kind) {
  try {
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok) throw new Error('missing');
    const gltf = await new GLTFLoader().loadAsync(url);
    if (!gltf.animations.length) throw new Error('no animations');
    return new Fighter(gltf.scene, gltf.animations);
  } catch (e) {
    if (e.message !== 'missing') console.warn(`${url}: ${e.message}. Using the stand-in.`);
    return buildStandIn(kind);
  }
}

/* ---------- stand-in fighters ---------- */

const place = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx * D, ry * D, rz * D));
  m.setPosition(x, y, z);
  return (g.index ? g.toNonIndexed() : g).applyMatrix4(m);
};
const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 16, 12).scale(sx, sy, sz);
const cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);

function buildStandIn(kind) {
  const boss = kind === 'boss';
  const steel = new THREE.MeshStandardMaterial({ color: boss ? 0x2a2624 : 0x8d9199, metalness: 0.95, roughness: boss ? 0.42 : 0.3 });
  const cloth = new THREE.MeshStandardMaterial({ color: boss ? 0x1c0f0c : 0x26202c, metalness: 0, roughness: 0.92, side: THREE.DoubleSide });
  const accent = boss
    ? new THREE.MeshStandardMaterial({ color: 0x220800, emissive: 0xff4a10, emissiveIntensity: 2.2, roughness: 0.6, name: 'boss_glow' })
    : new THREE.MeshStandardMaterial({ color: 0xb08a45, metalness: 1, roughness: 0.32 });
  const blade = new THREE.MeshStandardMaterial({ color: boss ? 0x6b625c : 0xc9d2dc, metalness: 1, roughness: 0.16 });

  const J = {};
  const joint = (name, parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.name = name;
    o.position.set(x, y, z);
    if (parent) J[parent].add(o);
    J[name] = o;
    return o;
  };
  const skin = (name, mat, parts) => {
    const mesh = new THREE.Mesh(mergeGeometries(parts), mat);
    J[name].add(mesh);
  };
  const bulk = boss ? 1.22 : 1;

  joint('hips', null, 0, 0.95, 0);
  joint('spine', 'hips', 0, 0.1, 0);
  joint('chest', 'spine', 0, 0.2, 0);
  joint('head', 'chest', 0, 0.36, 0);
  joint('shR', 'chest', -0.23 * bulk, 0.22, 0);
  joint('elR', 'shR', 0, -0.29, 0);
  joint('haR', 'elR', 0, -0.27, 0);
  joint('shL', 'chest', 0.23 * bulk, 0.22, 0);
  joint('elL', 'shL', 0, -0.29, 0);
  joint('haL', 'elL', 0, -0.27, 0);
  joint('hipR', 'hips', -0.11 * bulk, -0.03, 0);
  joint('knR', 'hipR', 0, -0.44, 0);
  joint('ftR', 'knR', 0, -0.42, 0);
  joint('hipL', 'hips', 0.11 * bulk, -0.03, 0);
  joint('knL', 'hipL', 0, -0.44, 0);
  joint('ftL', 'knL', 0, -0.42, 0);
  joint('cape', 'chest', 0, 0.24, -0.15 * bulk);

  skin('hips', steel, [place(box(0.32 * bulk, 0.17, 0.23 * bulk, 0.06)), ...[-1, 1].map((s) => place(box(0.15 * bulk, 0.26, 0.045), s * 0.1 * bulk, -0.17, 0.115, -14, 0, s * 6)), ...[-1, 1].map((s) => place(box(0.05, 0.26, 0.2), s * 0.2 * bulk, -0.15, 0, 0, 0, s * 14))]);
  skin('hips', accent, [place(cyl(0.175 * bulk, 0.175 * bulk, 0.045, 16), 0, 0.08, 0), place(ball(0.035), 0, 0.08, 0.17 * bulk)]);
  skin('spine', cloth, [place(cyl(0.155 * bulk, 0.15 * bulk, 0.26, 14), 0, 0.08, 0)]);
  skin('chest', steel, [place(ball(0.23 * bulk, 1, 0.92, 0.74), 0, 0.12, 0), place(box(0.05, 0.3, 0.05, 0.02), 0, 0.11, 0.16 * bulk, 8), place(cyl(0.1, 0.14 * bulk, 0.09, 14), 0, 0.31, 0)]);
  skin('chest', accent, boss
    ? [-1, 1].flatMap((s) => [place(box(0.014, 0.17, 0.03, 0.005), s * 0.08, 0.13, 0.19, 0, 0, s * 24), place(box(0.014, 0.11, 0.03, 0.005), s * 0.15, 0.08, 0.165, 0, s * 25, s * -28)])
    : [place(cyl(0.106, 0.106, 0.02, 16), 0, 0.345, 0)]);
  const horns = [-1, 1].flatMap((s) => [place(cone(0.045, 0.3), s * 0.17, 0.2, -0.02, -10, 0, s * -58), place(cone(0.03, 0.3), s * 0.31, 0.38, -0.05, -12, 0, s * -12)]);
  skin('head', steel, [place(ball(0.125, 0.92, 1.18, 1.05), 0, 0.12, 0), place(box(0.03, 0.27, 0.03, 0.01), 0, 0.15, 0.115, -12), place(cone(0.13, 0.12, 12), 0, 0.03, 0.02, 180), ...(boss ? horns : [place(cyl(0.015, 0.03, 0.1), 0, 0.28, 0)])]);
  skin('head', accent, [-1, 1].map((s) => place(box(0.06, 0.012, 0.02, 0.004), s * 0.045, 0.135, 0.128, 0, s * 18, boss ? s * 14 : 0)));
  if (!boss) skin('head', cloth, [place(cone(0.05, 0.34, 8), 0, 0.27, -0.17, -118)]);

  for (const [s, k] of [[-1, 'R'], [1, 'L']]) {
    const big = boss ? 1.5 : 1;
    skin('sh' + k, steel, [place(ball(0.115 * big, 1.05, 0.8, 1.05), s * 0.03, 0.03, 0), place(ball(0.1 * big, 1.05, 0.55, 1.05), s * 0.05, -0.05, 0), place(cyl(0.062 * bulk, 0.052 * bulk, 0.22), 0, -0.16, 0), ...(boss ? [place(cone(0.05, 0.26), s * 0.1, 0.19, 0, 0, 0, s * -24), place(cone(0.035, 0.16), s * 0.17, 0.09, 0.03, 0, 0, s * -58)] : [])]);
    skin('el' + k, steel, [place(ball(0.065 * bulk)), place(cyl(0.066 * bulk, 0.048 * bulk, 0.22), 0, -0.14, 0), place(cyl(0.075 * bulk, 0.06 * bulk, 0.05), 0, -0.23, 0)]);
    skin('ha' + k, steel, [place(box(0.075 * bulk, 0.1, 0.09 * bulk), 0, -0.03, 0)]);
    skin('hip' + k, steel, [place(cyl(0.09 * bulk, 0.07 * bulk, 0.4), 0, -0.21, 0)]);
    skin('kn' + k, steel, [place(ball(0.078 * bulk), 0, 0, 0.015), place(cyl(0.074 * bulk, 0.05 * bulk, 0.38), 0, -0.21, 0), ...(boss ? [place(cone(0.035, 0.12), 0, 0.02, 0.1, 80)] : [])]);
    skin('ft' + k, steel, [place(box(0.1 * bulk, 0.08, 0.25 * bulk), 0, -0.03, 0.05)]);
  }

  const w = 0.5 * bulk, h = boss ? 1.12 : 0.98;
  const capeGeo = new THREE.PlaneGeometry(w, h, 12, 10).toNonIndexed();
  const p = capeGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) - h / 2, t = -y / h;
    const torn = boss && t > 0.93 ? Math.sin(x * 60) * 0.06 : 0;
    p.setXYZ(i, x * (0.75 + 0.6 * t), y + torn, -0.03 - 0.13 * t + Math.sin(x * 26) * 0.03 * t - Math.abs(x) * -0.12 * (1 - t));
  }
  capeGeo.computeVertexNormals();
  skin('cape', cloth, [capeGeo]);

  // Weapon: the blade points along the hand's +Z.
  const L = boss ? 1.3 : 1.0, bw = boss ? 0.15 : 0.055;
  const shape = new THREE.Shape([[-bw / 2, 0], [bw / 2, 0], [bw * 0.42, L * 0.86], [0, L], [-bw * 0.42, L * 0.86]].map(([x, y]) => new THREE.Vector2(x, y)));
  const bladeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 1 }).translate(0, 0, -0.003);
  skin('haR', blade, [place(bladeGeo, 0, -0.03, 0.1, 90)]);
  skin('haR', accent, boss
    ? [place(box(0.018, 0.03, L * 0.72, 0.004), 0, -0.03, 0.12 + L * 0.38), place(cyl(0.02, 0.02, 0.3), 0, -0.03, -0.05, 90)]
    : [place(box(0.24, 0.03, 0.035, 0.01), 0, -0.03, 0.08), place(cyl(0.015, 0.015, 0.2), 0, -0.03, -0.02, 90), place(ball(0.026), 0, -0.03, -0.13)]);
  if (boss) skin('haR', steel, [place(box(0.36, 0.05, 0.06, 0.015), 0, -0.03, 0.09)]);
  joint('weapon_base', 'haR', 0, -0.03, 0.15);
  joint('weapon_tip', 'haR', 0, -0.03, 0.1 + L);
  if (!boss) {
    skin('elL', steel, [place(cyl(0.25, 0.27, 0.03, 24), 0.09, -0.14, 0, 0, 0, 90)]);
    skin('elL', accent, [place(new THREE.TorusGeometry(0.25, 0.014, 6, 28), 0.11, -0.14, 0, 0, 90), place(ball(0.06, 0.6), 0.11, -0.14, 0)]);
  }

  const model = new THREE.Group();
  model.add(J.hips);
  if (boss) model.scale.setScalar(1.72);
  return new Fighter(model, boss ? bossClips(J) : knightClips(J), { placeholder: true });
}

/* ---------- stand-in animation ---------- */

const GUARD = {
  spine: [6, 0, 0], chest: [2, -12, 0], head: [-4, 12, 0],
  shR: [-18, 0, -14], elR: [-58, 0, 0], haR: [34, 0, 0], shL: [-26, 0, 12], elL: [-72, 0, 0], haL: [0, 0, 0],
  hipR: [6, 0, -4], knR: [14, 0, 0], ftR: [-20, 0, 0], hipL: [-20, 0, 4], knL: [22, 0, 0], ftL: [-2, 0, 0], cape: [6, 0, 0], hips: [0, 0, 0], y: 0, z: 0,
};

function clip(J, name, base, dur, keys) {
  const joints = Object.keys(GUARD).filter((k) => k !== 'y' && k !== 'z');
  const pose = (k) => ({ ...base, ...k });
  const frames = keys.map(([t, k]) => [t * dur, pose(k)]);
  const n = Math.max(2, Math.round(dur * 24));
  const times = new Float32Array(n + 1);
  const tracks = [];
  const at = (t) => {
    let i = 0;
    while (i < frames.length - 2 && t > frames[i + 1][0]) i++;
    const [ta, a] = frames[i], [tb, b] = frames[i + 1];
    const u = THREE.MathUtils.clamp((t - ta) / Math.max(tb - ta, 1e-5), 0, 1);
    return [a, b, u * u * (3 - 2 * u)];
  };
  for (let i = 0; i <= n; i++) times[i] = (i / n) * dur;
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), e = new THREE.Euler();
  for (const j of joints) {
    const v = new Float32Array((n + 1) * 4);
    times.forEach((t, i) => {
      const [a, b, u] = at(t);
      // Interpolate angles, so that full turns such as the roll keep spinning.
      e.set(...a[j].map((x, c) => (x + (b[j][c] - x) * u) * D));
      qb.setFromEuler(e);
      if (i && qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w);
      qa.copy(qb).toArray(v, i * 4);
    });
    tracks.push(new THREE.QuaternionKeyframeTrack(`${j}.quaternion`, times, v));
  }
  const pos = new Float32Array((n + 1) * 3);
  times.forEach((t, i) => {
    const [a, b, u] = at(t);
    pos.set([0, 0.95 + a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u], i * 3);
  });
  tracks.push(new THREE.VectorKeyframeTrack('hips.position', times, pos));
  return new THREE.AnimationClip(name, dur, tracks);
}

function gait(J, name, base, dur, { stride, lift, side = 0, lean = 4, bob = 0.03, arms = 14 }) {
  const step = (s) => ({
    hipR: [-stride * s, 0, -4 - side * s], hipL: [stride * s, 0, 4 - side * s],
    knR: [s > 0 ? 10 : lift, 0, 0], knL: [s > 0 ? lift : 10, 0, 0], ftR: [-4, 0, 0], ftL: [-4, 0, 0],
    chest: [2, -8 + 6 * s, 0], spine: [lean, 0, 0], y: -0.05, cape: [10 + lean * 1.4, 0, 0],
    shL: [base.shL[0] - arms * s, 0, 12], shR: [base.shR[0] + arms * s, 0, -14],
  });
  const pass = (s) => ({
    hipR: [s > 0 ? 0 : -24, 0, -4], hipL: [s > 0 ? -24 : 0, 0, 4], knR: [s > 0 ? 6 : lift * 1.25, 0, 0], knL: [s > 0 ? lift * 1.25 : 6, 0, 0],
    spine: [lean, 0, 0], y: -0.05 + bob, cape: [14 + lean * 1.8, 0, 0],
  });
  return clip(J, name, base, dur, [[0, step(1)], [0.25, pass(1)], [0.5, step(-1)], [0.75, pass(-1)], [1, step(1)]]);
}

const DEAD = { hips: [-84, 0, 0], y: -0.8, spine: [0, 0, 0], head: [-14, 30, 0], shR: [-10, 0, -70], shL: [-20, 0, 62], elR: [-12, 0, 0], elL: [-20, 0, 0], hipR: [-8, 0, -8], hipL: [-26, 0, 8], knL: [44, 0, 0], cape: [0, 0, 0] };

function knightClips(J) {
  const G = GUARD, c = (n, d, k) => clip(J, n, G, d, k);
  const up = { shR: [-150, 0, -24], elR: [-50, 0, 0], haR: [-10, 0, 0], chest: [-8, -34, 0], spine: [-4, -10, 0], y: -0.02 };
  const cut = { shR: [-46, 0, 26], elR: [-14, 0, 0], haR: [66, 0, 0], chest: [14, 40, 0], spine: [16, 14, 0], hipL: [-44, 0, 4], knL: [46, 0, 0], hipR: [24, 0, -4], y: -0.13 };
  return [
    c('idle', 2.6, [[0, {}], [0.5, { chest: [5, -12, 0], shR: [-16, 0, -15], y: -0.012, cape: [9, 0, 0] }], [1, {}]]),
    gait(J, 'walk', G, 0.95, { stride: 24, lift: 36 }),
    gait(J, 'run', G, 0.62, { stride: 44, lift: 74, lean: 17, bob: 0.07, arms: 34 }),
    gait(J, 'walk_back', G, 0.95, { stride: -20, lift: 30, lean: 0 }),
    gait(J, 'strafe_left', G, 0.85, { stride: 8, lift: 30, side: 15 }),
    gait(J, 'strafe_right', G, 0.85, { stride: 8, lift: 30, side: -15 }),
    c('roll', 0.7, [[0, {}],
      [0.16, { hips: [50, 0, 0], y: -0.4, spine: [44, 0, 0], head: [34, 0, 0], hipR: [-92, 0, 0], hipL: [-96, 0, 0], knR: [104, 0, 0], knL: [110, 0, 0], shL: [-60, 0, 10] }],
      [0.62, { hips: [330, 0, 0], y: -0.5, spine: [48, 0, 0], head: [36, 0, 0], hipR: [-100, 0, 0], hipL: [-104, 0, 0], knR: [118, 0, 0], knL: [120, 0, 0], shL: [-60, 0, 10] }],
      [1, { hips: [360, 0, 0], y: -0.06 }]]),
    c('attack_1', 0.8, [[0, {}], [0.32, up], [0.56, cut], [0.72, cut], [1, {}]]),
    c('attack_2', 0.8, [[0, cut], [0.3, { shR: [-60, 0, 58], elR: [-70, 0, 0], haR: [70, 0, 0], chest: [4, 54, 0], spine: [8, 16, 0], y: -0.08 }], [0.56, { shR: [-84, 0, -58], elR: [-8, 0, 0], haR: [74, 0, 0], chest: [6, -52, 0], spine: [10, -16, 0], hipR: [-34, 0, -4], knR: [36, 0, 0], hipL: [18, 0, 4], y: -0.1 }], [0.74, { shR: [-70, 0, -66], elR: [-10, 0, 0], haR: [74, 0, 0], chest: [6, -56, 0], y: -0.08 }], [1, {}]]),
    c('attack_heavy', 1.3, [[0, {}], [0.4, { ...up, shR: [-186, 0, -10], elR: [-64, 0, 0], shL: [-160, 0, 0], elL: [-50, 0, 0], spine: [-18, -8, 0], chest: [-16, -16, 0], y: 0.02 }], [0.58, { ...cut, shL: [-60, 0, -14], elL: [-20, 0, 0], spine: [34, 6, 0], y: -0.24, hipL: [-62, 0, 4], knL: [72, 0, 0] }], [0.78, { ...cut, shL: [-60, 0, -14], spine: [34, 6, 0], y: -0.24, hipL: [-62, 0, 4], knL: [72, 0, 0] }], [1, {}]]),
    c('block', 1.6, [[0, { shL: [-66, 0, -22], elL: [-58, 0, 0], chest: [8, -22, 0], y: -0.07, knL: [34, 0, 0], hipL: [-32, 0, 4] }], [0.5, { shL: [-64, 0, -22], elL: [-60, 0, 0], chest: [9, -22, 0], y: -0.08, knL: [35, 0, 0], hipL: [-32, 0, 4] }], [1, { shL: [-66, 0, -22], elL: [-58, 0, 0], chest: [8, -22, 0], y: -0.07, knL: [34, 0, 0], hipL: [-32, 0, 4] }]]),
    c('drink', 1.4, [[0, {}], [0.3, { shL: [-88, 0, -26], elL: [-116, 0, 0], head: [-26, 0, 0], spine: [-4, 0, 0] }], [0.72, { shL: [-94, 0, -28], elL: [-120, 0, 0], head: [-34, 0, 0], spine: [-8, 0, 0] }], [1, {}]]),
    c('hit', 0.5, [[0, {}], [0.25, { spine: [-24, 18, 0], head: [-18, 0, 0], chest: [-14, 24, 0], y: -0.08, shR: [10, 0, -44], shL: [6, 0, 40] }], [1, {}]]),
    c('death', 2, [[0, {}], [0.18, { spine: [22, 0, 0], head: [28, 0, 0], y: -0.1 }], [0.45, { y: -0.44, hipR: [-10, 0, -4], knR: [104, 0, 0], hipL: [-14, 0, 4], knL: [106, 0, 0], spine: [14, 0, 0], head: [30, 0, 0], shR: [-4, 0, -12], shL: [-4, 0, 12], elR: [-14, 0, 0], elL: [-14, 0, 0] }], [0.78, DEAD], [1, DEAD]]),
  ];
}

function bossClips(J) {
  const G = { ...GUARD, spine: [10, 0, 0], chest: [6, -14, 0], shR: [-10, 0, -24], elR: [-34, 0, 0], haR: [52, 0, 0], shL: [-12, 0, 26], elL: [-40, 0, 0], hipR: [8, 0, -8], hipL: [-22, 0, 8] };
  const c = (n, d, k) => clip(J, n, G, d, k);
  const windR = { shR: [-72, 0, -84], elR: [-40, 0, 0], haR: [54, 0, 0], chest: [0, -58, 0], spine: [4, -20, 0], y: -0.05 };
  const cutL = { shR: [-78, 0, 42], elR: [-12, 0, 0], haR: [76, 0, 0], chest: [10, 56, 0], spine: [16, 18, 0], hipL: [-42, 0, 6], knL: [44, 0, 0], hipR: [22, 0, -8], y: -0.13 };
  const high = { shR: [-178, 0, -8], elR: [-34, 0, 0], haR: [-6, 0, 0], shL: [-172, 0, 8], elL: [-44, 0, 0], chest: [-14, -8, 0], spine: [-18, 0, 0], head: [6, 8, 0], y: 0.02 };
  const down = { shR: [-58, 0, 10], elR: [-8, 0, 0], haR: [72, 0, 0], shL: [-60, 0, -10], elL: [-12, 0, 0], chest: [18, 0, 0], spine: [38, 0, 0], hipL: [-66, 0, 6], knL: [78, 0, 0], hipR: [18, 0, -8], knR: [38, 0, 0], y: -0.26 };
  const roar = { shR: [-24, 0, -76], shL: [-24, 0, 76], elR: [-34, 0, 0], elL: [-34, 0, 0], chest: [-20, 0, 0], spine: [-18, 0, 0], head: [-26, 0, 0], y: 0.02 };
  const curl = { spine: [38, 0, 0], chest: [22, 0, 0], head: [26, 0, 0], shR: [-40, 0, 14], shL: [-40, 0, -14], elR: [-80, 0, 0], elL: [-80, 0, 0], y: -0.2, hipL: [-52, 0, 6], knL: [64, 0, 0], hipR: [-16, 0, -8], knR: [52, 0, 0] };
  const kneel = { y: -0.42, hipR: [-6, 0, -8], knR: [100, 0, 0], hipL: [-84, 0, 8], knL: [92, 0, 0], spine: [30, 0, 0], head: [24, 0, 0], shR: [-30, 0, -10], elR: [-10, 0, 0], shL: [-46, 0, 6] };
  return [
    c('idle', 3.2, [[0, {}], [0.5, { chest: [11, -14, 0], y: -0.02, shL: [-10, 0, 28], cape: [10, 0, 0] }], [1, {}]]),
    gait(J, 'walk', G, 1.35, { stride: 26, lift: 38, lean: 10, bob: 0.035 }),
    gait(J, 'strafe', G, 1.3, { stride: 9, lift: 30, side: 14, lean: 9 }),
    c('intro', 3, [[0, kneel], [0.2, kneel], [0.5, {}], [0.66, roar], [0.88, roar], [1, {}]]),
    c('attack_slash', 1.8, [[0, {}], [0.36, windR], [0.46, windR], [0.6, cutL], [0.76, cutL], [1, {}]]),
    c('attack_combo', 3, [[0, {}], [0.17, windR], [0.27, cutL], [0.4, { ...cutL, chest: [6, 66, 0] }], [0.5, { ...windR, shR: [-80, 0, -66], y: -0.1 }], [0.56, { ...windR, y: -0.1 }], [0.7, high], [0.83, down], [0.9, down], [1, {}]]),
    c('attack_thrust', 1.8, [[0, {}], [0.4, { shR: [34, 0, -20], elR: [-96, 0, 0], haR: [70, 0, 0], chest: [6, -58, 0], spine: [12, -16, 0], y: -0.16, hipR: [-24, 0, -8], knR: [58, 0, 0] }], [0.48, { shR: [38, 0, -20], elR: [-98, 0, 0], haR: [68, 0, 0], chest: [6, -62, 0], spine: [12, -18, 0], y: -0.18, hipR: [-24, 0, -8], knR: [60, 0, 0] }], [0.57, { shR: [-88, 0, 16], elR: [-4, 0, 0], haR: [88, 0, 0], chest: [8, 34, 0], spine: [24, 10, 0], hipL: [-64, 0, 6], knL: [66, 0, 0], hipR: [34, 0, -8], y: -0.22 }], [0.74, { shR: [-86, 0, 16], elR: [-6, 0, 0], haR: [86, 0, 0], chest: [8, 34, 0], spine: [24, 10, 0], hipL: [-64, 0, 6], knL: [66, 0, 0], hipR: [34, 0, -8], y: -0.22 }], [1, {}]]),
    c('attack_slam', 2.4, [[0, {}], [0.36, high], [0.47, { ...high, spine: [-24, 0, 0] }], [0.56, down], [0.76, down], [1, {}]]),
    c('attack_leap', 2.6, [[0, {}], [0.2, curl], [0.36, { ...high, y: 1.2, hipL: [-60, 0, 6], knL: [80, 0, 0], hipR: [-30, 0, -8], knR: [80, 0, 0] }], [0.46, { ...high, y: 1.05, hipL: [-50, 0, 6], knL: [70, 0, 0], hipR: [-10, 0, -8], knR: [70, 0, 0] }], [0.55, { ...down, y: -0.34 }], [0.78, { ...down, y: -0.34 }], [1, {}]]),
    c('stagger', 2.5, [[0, {}], [0.12, { ...roar, y: -0.1 }], [0.3, kneel], [0.76, { ...kneel, spine: [34, 0, 0] }], [1, {}]]),
    c('phase2', 3, [[0, {}], [0.3, curl], [0.42, curl], [0.54, roar], [0.86, { ...roar, spine: [-22, 0, 0] }], [1, {}]]),
    c('death', 4, [[0, {}], [0.12, { ...roar }], [0.3, kneel], [0.62, { ...kneel, spine: [40, 0, 0], head: [34, 0, 0] }], [0.8, { ...DEAD, hips: [82, 0, 0], y: -0.76, head: [-10, 40, 0], knL: [10, 0, 0], hipL: [6, 0, 8] }], [1, { ...DEAD, hips: [84, 0, 0], y: -0.78, head: [-10, 40, 0], knL: [10, 0, 0], hipL: [6, 0, 8] }]]),
  ];
}
