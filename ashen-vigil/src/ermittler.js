// The Ermittler as the hero: same bones, clips and blade as the knight, drawn in one call.
// Roughness, metal, cloth pattern and glow are stored per vertex; one small generated
// pattern gives leather, twill and tweed. The method comes from Nebelakten 3D (src/cast-mesh.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Fighter, loadFighter } from './fighters.js';

// Red: worn leather, green: twill, blue: herringbone tweed.
function pattern() {
  const N = 256, bytes = new Uint8Array(N * N * 4), noise = new Float32Array(N * N), tau = Math.PI * 2;
  let seed = 762374;
  for (let i = 0; i < noise.length; i++) noise[i] = (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, { sin, abs, max, floor } = Math;
  // `n` cells across the picture, so that the pattern repeats without a seam.
  const smooth = (x, y, n) => {
    x *= n / N; y *= n / N;
    const a = floor(x), b = floor(y), u = x - a, v = y - b, at = (i, j) => noise[(i % n) + N * (j % n)];
    return mix(mix(at(a, b), at(a + 1, b), u), mix(at(a, b + 1), at(a + 1, b + 1), u), v);
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = 4 * (y * N + x), r = noise[x + N * y], p = smooth(x, y, 64), stain = smooth(x, y, 16);
    const zig = abs((x % 32) - 16), dent = max(0, 1 - abs(p - 0.38) * 12) ** 0.9;
    bytes[k] = 255 * clamp(0.24 + r * 0.28 + p * 0.26 + stain * 0.14 - dent * 0.29, 0, 1);
    bytes[k + 1] = 255 * clamp(0.28 + r * 0.39 + 0.15 * sin(tau * (x - y) / 4) + 0.09 * sin(tau * y / 4) + 0.04 * p, 0, 1);
    bytes[k + 2] = 255 * clamp(0.23 + r * 0.31 + 0.16 * sin(tau * (zig + y) / 8) + 0.19 * (x % 32 < 16 ? 1 : 0) + 0.09 * p, 0, 1);
    bytes[k + 3] = 255;
  }
  const t = new THREE.DataTexture(bytes, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function costume() {
  const m = new THREE.MeshStandardMaterial({ name: 'ermittler', vertexColors: true, metalness: 0, roughness: 0.8, envMapIntensity: 0.95 });
  const fibre = { value: pattern() };
  m.userData.rim = true; // It has its own edge light, so Fighter leaves it alone.
  m.onBeforeCompile = (s) => {
    s.uniforms.fibre = fibre;
    s.vertexShader = 'attribute vec4 _tailoring;varying vec4 vTrim;varying vec2 vWeave;\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrim=_tailoring*vec4(1.,1.,4.,8.);vWeave=uv;');
    s.fragmentShader = 'uniform sampler2D fibre;varying vec4 vTrim;varying vec2 vWeave;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 texel=texture2D(fibre,vWeave).rgb;
        float wear=vTrim.z<.5?0.:vTrim.z<1.5?(texel.r-.54)*.59:vTrim.z<2.5?(texel.g-.5)*.49:(texel.b-.52)*.91;
        diffuseColor.rgb*=1.+wear;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vTrim.x-.21*wear,.17,.98);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vTrim.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vTrim.w;')
      .replace('#include <opaque_fragment>', `
        vec3 rn=inverseTransformDirection(normal,viewMatrix);
        float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
        float sunny=clamp(dot(rn,vec3(-.64,.3,-.71))*.6+.5,0.,1.);
        float nap=.6+.6*smoothstep(1.3,1.8,vTrim.z);
        outgoingLight+=edge*nap*mix(vec3(.10,.15,.22),vec3(.85,.52,.24),sunny)*(.35+.65*clamp(rn.y+.6,0.,1.))*(diffuseColor.rgb*.8+.06);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'ermittler';
  return m;
}

// Returns a Fighter, exactly like loadFighter(). Falls back to the knight if the file is missing.
export async function loadErmittler(url = './assets/characters/ermittler.glb') {
  try {
    const gltf = await new GLTFLoader().loadAsync(url), m = costume();
    gltf.scene.traverse((o) => { if (o.isMesh) o.material = m; });
    return new Fighter(gltf.scene, gltf.animations);
  } catch (e) {
    console.warn(`${url}: ${e.message}. Using the knight.`);
    return loadFighter('./assets/characters/knight.glb', 'knight');
  }
}
