// Rendering: arena, sky, lights, shadows, planar floor reflections and post effects.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dressArena } from '../assets/arena/arena-look.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// Which arena to load: a folder in assets/arena, chosen with ?arena=schwellenring. Each one has its own light.
export const ARENA = new URLSearchParams(location.search).get('arena') === 'schwellenring' ? 'schwellenring' : 'ruins';
const MOOD = {
  ruins: { light: 0xffd6a0, power: 4.6, fog: 0x252d36, density: 0.03, glow: [2.6, 1.55, 0.55], near: [0.5, 0.34, 0.1], shaft: [1, 0.72, 0.38], mist: [0.4, 0.25, 0.11], hotFog: 0x3a1a10, hotLight: 0xff9a5c, night: 0 },
  schwellenring: { light: 0xd2dff2, power: 2.5, fog: 0x2b353c, density: 0.021, glow: [1.5, 1.75, 1.95], near: [0.25, 0.3, 0.36], shaft: [0.5, 0.62, 0.78], mist: [0.2, 0.25, 0.3], hotFog: 0x173a38, hotLight: 0xa6eadf, night: 1 },
}[ARENA];
const rgb = (c) => `vec3(${c.map((n) => n.toFixed(3)).join(',')})`;
const MOON_DIR = new THREE.Vector3(-12, 18, -14).normalize(); // where the moon is in the sky
// The light falls more steeply than the moon stands, so the walls do not shade the whole arena
// and the fighters throw clear shadows across the open floor.
const LIGHT_DIR = new THREE.Vector3(-9, 21, -8).normalize();
// A huge low sun stands behind the ruins. Air in its direction glows gold, the rest stays cool,
// so walls and fighters read as clear shapes against the haze.
export const SUN = new THREE.Vector3(-12, 4.6, -14).normalize();
const SUN_GLSL = `vec3(${SUN.toArray().map((n) => n.toFixed(4)).join(',')})`;
THREE.ShaderChunk.fog_fragment = /* glsl */`
#ifdef USE_FOG
  float fogFactor = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
  vec3 hazeColor = fogColor;
  #if defined(STANDARD) || defined(LAMBERT) || defined(PHONG)
    vec3 hazeDir = inverseTransformDirection(-normalize(vViewPosition), viewMatrix);
    float towardSun = max(dot(hazeDir, ${SUN_GLSL}), 0.);
    hazeColor = fogColor * (1. + ${rgb(MOOD.glow)} * pow(towardSun, 5.) + ${rgb(MOOD.near)} * towardSun);
    fogFactor *= 1. - .55 * smoothstep(.05, .7, hazeDir.y);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor, fogFactor);
#endif`;
export const ARENA_RADIUS = 17.2;

const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;

// Moon behind torn violet clouds. The buildings on the horizon are part of the arena model.
const NIGHT_SKY = /* glsl */`void main(){
  float ph=(v.x-.5)*6.2831853,th=(v.y-.5)*3.14159265;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
  float m=max(dot(d,sun),0.),up=max(d.y,0.);vec2 q=d.xz/(up+.16);
  float n=fbm(q*1.1+fbm(q*2.3)*.8),n2=fbm(q*2.7+7.),cl=smoothstep(.36,.66,n*.72+n2*.28);
  vec3 c=mix(vec3(.050,.070,.105),vec3(.010,.015,.034),pow(up,.5));
  float disc=smoothstep(.9950,.9957,m),halo=pow(m,8.)*.16+pow(m,50.)*.34+pow(m,300.)*.35;
  c+=vec3(.55,.68,.85)*halo;
  c=mix(c,vec3(1.75,1.72,1.5)*(.45+.9*smoothstep(.3,.62,fbm(d.xy*17.+3.))),disc);
  float edge=smoothstep(.0,.5,cl)*smoothstep(1.,.45,cl);
  vec3 cloud=mix(vec3(.075,.080,.115),vec3(.150,.120,.180),n2)*(.55+.9*(1.-n))+vec3(.75,.80,.92)*halo*(.35+1.5*edge);
  c=mix(c,cloud,cl*.9*mix(1.,.55,disc));
  vec3 low=vec3(.052,.070,.086)*(1.+vec3(1.5,1.75,1.95)*pow(m,5.));
  c=mix(c,low,1.-smoothstep(-.02,.34,d.y));
  gl_FragColor=vec4(c,1.);}`;

/* ---------- textures made in code ---------- */

function noiseField(size, cells, seed) {
  const r = new Float32Array(cells * cells);
  let s = seed * 7919 + 13;
  for (let i = 0; i < r.length; i++) { s = (s * 16807) % 2147483647; r[i] = s / 2147483647; }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = (y / size) * cells, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy), y1 = (y0 + 1) % cells;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * cells, x0 = u | 0, fx = u - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % cells;
      const a = r[y0 * cells + x0], b = r[y0 * cells + x1], c = r[y1 * cells + x0], d = r[y1 * cells + x1];
      out[y * size + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    }
  }
  return out;
}

function fractal(size, first, octaves, seed) {
  const out = new Float32Array(size * size);
  let amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = noiseField(size, first << o, seed + o);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function stoneTextures(size, rows, cols, seed) {
  const fine = fractal(size, 8, 6, seed), broad = fractal(size, 3, 4, seed + 20), crack = fractal(size, 5, 4, seed + 40);
  const H = new Float32Array(size * size), tone = new Float32Array(size * size);
  const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    const wx = x + (broad[i] - 0.5) * size * 0.03, wy = y + (crack[i] - 0.5) * size * 0.03;
    const ry = ((wy / size) * rows + rows) % rows, r = Math.floor(ry), fy = ry - r;
    const cx = ((wx / size) * cols + (r % 2) * 0.5 + rnd(r, 9) * 0.25 + cols) % cols, c = Math.floor(cx), fx = cx - c;
    const edge = Math.min(fy, 1 - fy, (Math.min(fx, 1 - fx) * rows) / cols) * 2;
    const slab = Math.min(1, edge * 9), line = Math.abs(crack[i] - 0.5) < 0.006 && rnd(r, c + 3) > 0.45 ? 0.35 : 0;
    H[i] = slab * slab * (3 - 2 * slab) * (0.62 + rnd(r, c) * 0.22) + fine[i] * 0.24 - line;
    tone[i] = (0.55 + rnd(c, r) * 0.3) * (0.6 + 0.8 * fine[i]) * (0.35 + 0.65 * slab) * (0.75 + 0.5 * broad[i]) - line * 0.3;
  }
  const make = (fill, srgb) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const g = cv.getContext('2d'), im = g.createImageData(size, size);
    for (let i = 0; i < size * size; i++) { fill(i, im.data, i * 4); im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return {
    map: make((i, d, o) => { const t = Math.max(0, tone[i]) * 200; d[o] = t; d[o + 1] = t * 0.98; d[o + 2] = t * 1.0; }, true),
    normalMap: make((i, d, o) => {
      const x = i % size, y = (i / size) | 0;
      const dx = (H[y * size + ((x + 1) % size)] - H[y * size + ((x + size - 1) % size)]) * 5;
      const dy = (H[((y + 1) % size) * size + x] - H[((y + size - 1) % size) * size + x]) * 5;
      const l = Math.hypot(dx, dy, 1);
      d[o] = (-dx / l * 0.5 + 0.5) * 255; d[o + 1] = (dy / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255;
    }),
    roughnessMap: make((i, d, o) => { d[o] = H[i] * 255; d[o + 1] = 255 * Math.min(1, 0.62 + fine[i] * 0.4); d[o + 2] = 0; }),
  };
}

/* ---------- world ---------- */

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.setPixelRatio(1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    r.info.autoReset = false;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(MOOD.fog, MOOD.density);
    this.camera = new THREE.PerspectiveCamera(52, 1, 0.1, 160);
    this.mirrorCamera = new THREE.PerspectiveCamera();
    this.time = { value: 0 }; this.skyLevel = { value: 1 };
    this.scale = 0.7;
    this.samples = 0;
    this.fires = [];
    this.hurt = 0; this.fade = 0; this.desat = 0;
    this.focus = new THREE.Vector3();
    this.mood = 0; this.hotFog = new THREE.Color(MOOD.hotFog); this.hotMoon = new THREE.Color(MOOD.hotLight); this.frame = 0;
  }

  // Every fire lights every surface, but the sum is worked out once per corner of a
  // triangle instead of once per pixel and lamp. Call after all models are in the scene.
  lightByFire(root) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.isSkinnedMesh) o.renderOrder = -5; // fighters cover the most, so they come first
      for (const m of [].concat(o.material)) {
        if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial) || m.userData.fire) continue;
        m.userData.fire = true;
        const before = m.onBeforeCompile, key = m.customProgramCacheKey();
        m.onBeforeCompile = (s, r) => {
          before.call(m, s, r);
          s.uniforms.fires = this.fireGlow;
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 fires[8];varying vec3 vFire;')
            .replace('#include <fog_vertex>', `#include <fog_vertex>
              vec3 firePos=(modelMatrix*vec4(transformed,1.)).xyz,fireN=inverseTransformDirection(transformedNormal,viewMatrix);
              #ifdef FLIP_SIDED
                fireN=-fireN;
              #endif
              float fireSum=0.;
              for(int i=0;i<8;i++){vec3 d=fires[i].xyz-firePos;float r=max(length(d),.7),c=clamp(1.-pow(r/21.,4.),0.,1.);
                fireSum+=fires[i].w*max(dot(fireN,d)/r*.85+.15,0.)*c*c/pow(r,1.7);}
              vFire=${this.gas ? 'vec3(1.,.50,.15)' : 'vec3(1.,.195,.026)'}*fireSum;`);
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFire;')
            .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse+=vFire*diffuseColor.rgb;');
        };
        m.customProgramCacheKey = () => key + '|fire';
        m.needsUpdate = true;
      }
    });
  }

  async init() {
    await this.#sky();
    this.#lights();
    await this.#arena();
    this.#fires();
    this.#atmosphere();
    this.#post();
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  async #sky() {
    let photo = null;
    try { if ((await fetch('./assets/arena/sky.jpg', { method: 'HEAD' })).ok) photo = await new THREE.TextureLoader().loadAsync('./assets/arena/sky.jpg'); } catch (e) { console.warn('sky.jpg:', e.message); }
    if (photo) photo.colorSpace = THREE.SRGBColorSpace;
    const target = new THREE.WebGLRenderTarget(4096, 2048, { type: THREE.HalfFloatType, depthBuffer: false });
    const quad = new FullScreenQuad(photo ? new THREE.ShaderMaterial({
      // The picture is low range, so its brightest parts are lifted to let the moon glow.
      uniforms: { t: { value: photo }, sun: { value: SUN } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D t;uniform vec3 sun;${NOISE}
      // Height of a row of distant towers and broken walls at angle a. n is how many fit around the horizon.
      float towers(float a,float n,float seed,float tall){
        float x=a/6.2831853*n,top=(.05+.05*fbm(vec2(x*1.7,seed)))*tall;
        top+=.012*tall*step(.5,fract(x*9.))*step(.45,vn(vec2(floor(x*2.),seed+4.)));
        for(int i=-1;i<=1;i++){
          float k=mod(floor(x)+float(i),n),q=h21(vec2(k+.7,seed)),g=h21(vec2(k+3.1,seed+9.)),w=.09+.13*g;
          float u=abs(x-floor(x)-float(i)-.5-(q-.5)*.5),h=(.13+.2*q*q)*tall;
          if(u<w)top=max(top,h);
          if(u<w*1.14)top=max(top,h*.62);
          top=max(top,step(u,w*.86)*(h+(1.-u/(w*.86))*h*(.45+.5*g)));
          float s=abs(u-w);top=max(top,step(s,.022)*(h+(1.-s/.022)*h*.28));
        }
        return top;
      }
      void main(){
        float ph=(v.x-.5)*6.2831853,th=(v.y-.5)*3.14159265;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
        vec3 c=texture2D(t,v).rgb;float lum=dot(c,vec3(.3,.6,.1));
        float m=max(dot(d,sun),0.),low=1.-smoothstep(-.02,.55,d.y);
        // Keep the painted clouds as texture and light them from behind.
        vec3 cloud=mix(c*1.6,vec3(lum)*vec3(1.5,1.1,.8)*1.5,.3+.4*m);
        vec3 haze=mix(vec3(.105,.14,.19),vec3(.72,.40,.15),pow(m,3.));
        c=mix(cloud+vec3(.03,.045,.07),haze,low*.78);
        c+=vec3(1.4,.74,.26)*pow(m,14.)*.42+vec3(1.9,1.2,.5)*pow(m,90.)*.8;
        float disc=smoothstep(.9885,.9900,m);
        c=mix(c,vec3(6.5,4.3,1.9)*(.86+.14*fbm(d.xy*22.)),disc);
        // Three rows of ruins, each paler than the one in front of it.
        float az=atan(d.z,d.x)+3.14159265,el=asin(d.y),px=.0016;
        vec3 air=mix(vec3(.13,.17,.225),vec3(1.15,.66,.27),pow(m,3.));
        c=mix(c,air*.92,(1.-smoothstep(-px,px,el-towers(az,46.,3.,.8)))*.6);
        c=mix(c,air*.66,(1.-smoothstep(-px,px,el-towers(az,31.,11.,.95)))*.8);
        c=mix(c,air*.42,(1.-smoothstep(-px,px,el-towers(az,19.,27.,1.05)))*.88);
        c=mix(c,air*.8,(1.-smoothstep(-.03,.13,el))*.6);
        gl_FragColor=vec4(c,1.);}`.replace(/void main\(\)\{[^]*$/, (day) => (MOOD.night ? NIGHT_SKY : day)) }) : new THREE.ShaderMaterial({
      uniforms: { moon: { value: MOON_DIR } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform vec3 moon;${NOISE}
      void main(){
        float ph=(v.x-.5)*6.2831853,th=(v.y-.5)*3.14159265;
        vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
        float m=dot(d,moon),up=max(d.y,0.);
        vec3 c=mix(vec3(.030,.042,.066),vec3(.004,.007,.018),pow(up,.45));
        vec2 q=d.xz/(up+.22)*1.5;
        float cl=smoothstep(.42,.78,fbm(q+fbm(q*1.7)*.9));
        float star=pow(vn(d.xy*260.+d.z*190.),42.)*(1.-cl)*step(.05,d.y);
        c+=star*1.6;
        float halo=pow(max(m,0.),18.)*.16+pow(max(m,0.),220.)*.7;
        c+=vec3(.52,.66,.95)*halo;
        c=mix(c,vec3(.028,.038,.058)+vec3(.42,.52,.72)*halo*1.2,cl*.8);
        float disc=smoothstep(.9988,.9991,m);
        c+=vec3(.85,.93,1.)*disc*9.*(.72+.28*fbm(d.xy*60.))*(1.-cl*.55);
        c=mix(c,vec3(.022,.03,.045),smoothstep(.02,-.12,d.y));
        gl_FragColor=vec4(c,1.);
      }` }));
    this.renderer.setRenderTarget(target);
    quad.render(this.renderer);
    this.renderer.setRenderTarget(null);
    target.texture.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(target.texture).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose(); quad.dispose();
    // Drawn after everything solid, so only the sky that is really visible costs time.
    const cube = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType }).fromEquirectangularTexture(this.renderer, target.texture);
    target.dispose();
    const dome = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({
      uniforms: { sky: { value: cube.texture }, level: this.skyLevel }, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
      fragmentShader: 'varying vec3 d;uniform samplerCube sky;uniform float level;void main(){gl_FragColor=vec4(textureCube(sky,d).rgb*level,1.);}' }));
    dome.name = 'Sky'; dome.frustumCulled = false; dome.renderOrder = 50;
    this.scene.add(dome);
  }

  #lights() {
    const moon = this.moon = new THREE.DirectionalLight(MOOD.light, MOOD.power);
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    const s = moon.shadow.camera;
    s.left = s.bottom = -15; s.right = s.top = 15; s.near = 1; s.far = 70;
    moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; moon.shadow.radius = 2.2;
    this.scene.add(moon, moon.target);
    this.scene.add(new THREE.HemisphereLight(0x8fabcf, 0x4a3626, 0.6));
    // One warm light that follows the boss, so its glow falls on the floor and the knight.
    this.bossLight = new THREE.PointLight(0xff5a1c, 0, 11, 1.8);
    this.flash = new THREE.PointLight(0xffc27a, 0, 9, 2);
    this.scene.add(this.bossLight, this.flash);
  }

  async #arena() {
    let model = null;
    try {
      const url = `./assets/arena/${ARENA}/arena.glb`;
      if ((await fetch(url, { method: 'HEAD' })).ok) model = (await new GLTFLoader().loadAsync(url)).scene;
    } catch (e) { console.warn('arena.glb:', e.message); }
    const macro = this.#macroTexture();
    let floor = null;
    if (model) {
      model.updateMatrixWorld(true);
      model.traverse((o) => {
        if (/^LIGHT_/i.test(o.name)) { this.fires.push(o.getWorldPosition(new THREE.Vector3())); this.gas = /gas/i.test(o.name); }
      });
      this.feet = { value: [new THREE.Vector3(99, 99, 1), new THREE.Vector3(99, 99, 1)] };
      this.#mirrorTarget();
      this.look = await dressArena(model, { name: ARENA, mirror: this.mirror.texture, mirrorMatrix: this.mirrorMatrix, time: this.time, sun: SUN, feet: this.feet });
      this.floor = this.look.floor;
      // Near things first, so the stone behind them is not worked out for nothing.
      this.flat = [];
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.renderOrder = /^inlay/i.test(o.name) ? -3 : /^floor/i.test(o.name) ? -2 : /^background/i.test(o.name) ? -1 : -4;
        if (/^inlay/i.test(o.name)) this.flat.push(o); // lies in the floor, so the mirror never shows it
      });
      this.scene.add(model);
      return;
    } else floor = this.#standInArena();
    if (!floor) {
      floor = new THREE.Mesh(new THREE.CircleGeometry(24, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x333333 }));
      this.scene.add(floor);
    }
    this.floor = floor;
    this.feet = { value: [new THREE.Vector3(99, 99, 1), new THREE.Vector3(99, 99, 1)] };
    this.#mirrorTarget();
    this.#wetFloor(floor.material, macro, null);
  }

  #macroTexture() {
    const n = 256, a = fractal(n, 5, 4, 77), b = fractal(n, 14, 3, 99), d = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(d, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  }

  #mirrorTarget() {
    this.mirror = new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.mirrorMatrix = new THREE.Matrix4();
  }

  #wetFloor(mat, macro, print) {
    mat.envMapIntensity = 0.35;
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tMirror: { value: this.mirror.texture }, mirrorMatrix: { value: this.mirrorMatrix }, tMacro: { value: macro }, uTime: this.time, tPrint: { value: print }, feet: this.feet });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform mat4 mirrorMatrix;varying vec4 vMirror;varying vec2 vGround;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 gw=modelMatrix*vec4(transformed,1.);vMirror=mirrorMatrix*gw;vGround=gw.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tMirror,tMacro,tPrint;uniform vec3 feet[2];uniform float uTime;varying vec4 vMirror;varying vec2 vGround;float gWet;float gDry;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec4 mc=texture2D(tMacro,vGround*.031);
          float gm=mc.r*.8+texture2D(tMacro,vGround*.12).g*.2;
          gWet=smoothstep(.50,.565,gm);
          float damp=smoothstep(.36,.52,gm);
          diffuseColor.rgb*=mix(1.15,.82,damp)*mix(1.,.72,gWet);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          gDry=roughnessFactor;
          roughnessFactor=mix(mix(roughnessFactor,roughnessFactor*.58,damp),.07,gWet);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec2 rp=vec2(texture2D(tMacro,vGround*.55+uTime*.018).g-texture2D(tMacro,vGround*.55-uTime*.021+.37).g,texture2D(tMacro,vGround*.5-uTime*.016+.71).g-texture2D(tMacro,vGround*.5+uTime*.02+.13).g);
          vec3 flatN=normalize((viewMatrix*vec4(rp.x*.06,1.,rp.y*.06,0.)).xyz);
          normal=normalize(mix(normal,flatN,gWet*.96));`)
        .replace('#include <opaque_fragment>', `
          vec3 wn=inverseTransformDirection(normal,viewMatrix);
          float fr=.035+.965*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
          vec2 mu=vMirror.xy/vMirror.w+wn.xz*mix(.05,.03,gWet);
          vec3 mir=textureLod(tMirror,mu,mix(1.5+roughnessFactor*5.,.35,gWet)).rgb;
          float k=mix(clamp(fr*1.1+.03,0.,1.)*(1.-roughnessFactor)*.9,clamp(fr*1.5+.16,0.,.92),gWet);
          outgoingLight=outgoingLight*(1.-k*.8)+mir*k;
          float shade=1.-.62*texture2D(tPrint,vec2(.5+vGround.x/56.,.5-vGround.y/56.)).r;
          for(int i=0;i<2;i++)shade*=1.-.5*exp(-dot(vGround-feet[i].xy,vGround-feet[i].xy)/(feet[i].z*feet[i].z));
          outgoingLight*=shade;
          #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'wetfloor';
    mat.needsUpdate = true;
  }

  // Stand-in arena, used until arena.glb arrives.
  #standInArena() {
    const slab = stoneTextures(1024, 6, 5, 3), wall = stoneTextures(512, 8, 4, 11);
    const floorGeo = new THREE.CircleGeometry(30, 72).rotateX(-Math.PI / 2);
    const fp = floorGeo.attributes.position, fu = floorGeo.attributes.uv;
    for (let i = 0; i < fp.count; i++) fu.setXY(i, fp.getX(i) / 6, fp.getZ(i) / 6);
    const floor = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ ...slab, color: 0xb9bcc4, normalScale: new THREE.Vector2(1.1, 1.1) }));
    floor.name = 'Floor'; floor.receiveShadow = true;
    this.scene.add(floor);

    const stone = new THREE.MeshStandardMaterial({ ...wall, color: 0xa7a9b2, normalScale: new THREE.Vector2(1.3, 1.3) });
    const parts = [], rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    // Box or cylinder with world-scaled texture coordinates.
    const add = (g, x, y, z, ry = 0, rx = 0, rz = 0, k = 0.33, w = 1, h = 1) => {
      g = g.index ? g.toNonIndexed() : g;
      const u = g.attributes.uv; const o = rnd();
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * k + o, u.getY(i) * h * k + o);
      parts.push(g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))));
    };
    const block = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => add(new THREE.BoxGeometry(w, h, d), x, y, z, ry, rx, rz, 0.33, Math.max(w, d), h);
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, x = Math.sin(a) * 20, z = Math.cos(a) * 20;
      const broken = [2, 5, 11, 14].includes(i), h = broken ? 2.2 + rnd() * 3 : 8.5;
      block(2.1, 0.5, 2.1, x, 0.25, z, a); block(1.75, 0.4, 1.75, x, 0.7, z, a);
      add(new THREE.CylinderGeometry(0.62, 0.72, h, 14), x, 0.9 + h / 2, z, a, 0, 0, 0.33, 4.4, h);
      if (!broken) { block(1.7, 0.5, 1.7, x, h + 1.1, z, a); block(2.05, 0.45, 2.05, x, h + 1.55, z, a); } else {
        add(new THREE.CylinderGeometry(0.62, 0.64, 2.6, 12), x * 0.98 + 2 * rnd(), 0.62, z * 1.06, a + 1.1, Math.PI / 2, 0, 0.33, 4, 2.6);
        for (let k = 0; k < 5; k++) block(0.3 + rnd() * 0.7, 0.25 + rnd() * 0.5, 0.3 + rnd() * 0.6, x * 0.98 + rnd() * 3 - 1.5, 0.2, z * 0.98 + rnd() * 3 - 1.5, rnd() * 6, rnd(), rnd());
      }
      // Pointed arches between standing pillars.
      const next = (i + 1) % N;
      if (!broken && ![2, 5, 11, 14].includes(next)) {
        const b = ((i + 1) / N) * Math.PI * 2, mx = (x + Math.sin(b) * 20) / 2, mz = (z + Math.cos(b) * 20) / 2, mid = (a + b) / 2, span = 7.8;
        for (let k = 0; k < 14; k++) {
          const t = (k + 0.5) / 14, sx = (t - 0.5) * span, rise = 2.6 * (1 - Math.pow(Math.abs(t - 0.5) * 2, 1.7));
          const slope = Math.atan2(-Math.sign(t - 0.5) * 1.7 * 2.6 * Math.pow(Math.abs(t - 0.5) * 2, 0.7) * 2, span);
          block(0.95, 0.75, 1, mx + Math.cos(mid) * sx, 10.2 + rise, mz - Math.sin(mid) * sx, mid, 0, slope);
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, h = 5 + Math.sin(i * 2.4) * 1.6 + rnd() * 2.2;
      block(4.4, h, 1.3, Math.sin(a) * 27, h / 2, Math.cos(a) * 27, a);
      if (i % 5 === 2) { const t = 15 + rnd() * 10; block(4.4, t, 4.4, Math.sin(a) * 38, t / 2 - 1, Math.cos(a) * 38, a); add(new THREE.ConeGeometry(3.4, 7, 4), Math.sin(a) * 38, t + 2.5, Math.cos(a) * 38, a + Math.PI / 4, 0, 0, 0.33, 8, 7); }
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2, x = Math.sin(a) * 18.2, z = Math.cos(a) * 18.2;
      add(new THREE.CylinderGeometry(0.28, 0.5, 1.1, 8), x, 0.55, z, a, 0, 0, 0.33, 2, 1);
      add(new THREE.CylinderGeometry(0.62, 0.32, 0.4, 10), x, 1.25, z, a, 0, 0, 0.33, 3, 0.5);
      if (i % 2 === 0) this.fires.push(new THREE.Vector3(x, 1.45, z));
    }
    const ruins = new THREE.Mesh(mergeGeometries(parts), stone);
    ruins.castShadow = ruins.receiveShadow = true;
    this.scene.add(ruins);
    return floor;
  }

  #fires() {
    if (!this.fires.length) for (const a of [0.8, 2.4, 3.9, 5.5]) this.fires.push(new THREE.Vector3(Math.sin(a) * 18, 1.4, Math.cos(a) * 18));
    this.fires.length = Math.min(this.fires.length, 8);
    this.fireGlow = { value: Array.from({ length: 8 }, (_, i) => { const p = this.fires[i]; return p ? new THREE.Vector4(p.x * 0.95, p.y + (this.gas ? 0 : 0.8), p.z * 0.95, 0) : new THREE.Vector4(0, -99, 0, 0); }) };
    const g = new THREE.InstancedBufferGeometry();
    const q = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(this.fires.flatMap((p) => p.toArray())), 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { t: this.time }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 at;varying vec2 v;varying float s;void main(){v=uv;s=at.x*3.1+at.z;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=at+${this.gas ? 'r*position.x*2.6+vec3(0.,position.y*2.6-1.3,0.)' : 'vec3(0.,-.15,0.)+r*position.x*1.5+vec3(0.,position.y*2.3,0.)'};gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: this.gas ? `varying vec2 v;varying float s;uniform float t;void main(){vec2 p=v*2.-1.;float r=length(p),f=.94+.06*sin(t*9.+s*7.);gl_FragColor=vec4((vec3(1.,.55,.18)*(pow(max(1.-r,0.),3.)*.55)+vec3(1.,.80,.46)*3.2*exp(-dot(p*vec2(15.,8.),p*vec2(15.,8.))))*f,1.);}` : `varying vec2 v;varying float s;uniform float t;${NOISE}
      void main(){vec2 p=vec2(v.x*2.-1.,v.y);float n=fbm(vec2(p.x*2.2+s,p.y*2.6-t*2.3+s)),n2=vn(vec2(p.x*5.+s,p.y*6.-t*4.6));
        p.x+=(n-.5)*.75*p.y;float w=.62*(1.-p.y)*(.55+p.y*.5+.35);
        float f=smoothstep(w,w*.12,abs(p.x))*smoothstep(1.,.18,p.y+n*.62-.2)*smoothstep(0.,.08,p.y);f*=.65+.6*n2;
        vec3 c=mix(vec3(1.,.13,.015),vec3(1.,.62,.18),smoothstep(.2,.95,f))*f*3.4;gl_FragColor=vec4(c,1.);}` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  #atmosphere() {
    // Embers drifting up from the braziers and floor.
    const n = 260, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const r = Math.sqrt(Math.random()) * 20, t = Math.random() * 6.283; a.set([Math.cos(t) * r, Math.random() * 9, Math.sin(t) * r, Math.random()], i * 4); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('a', new THREE.BufferAttribute(a, 4));
    this.emberHeat = { value: 0 }; this.pixel = { value: 700 };
    const embers = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { t: this.time, heat: this.emberHeat, px: this.pixel }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 a;uniform float t,heat,px;varying float b;void main(){float s=a.w;vec3 p=a.xyz;p.y=mod(p.y+t*(.25+s*.7)*(1.+heat),9.);p.x+=sin(t*.7+s*40.)*.7;p.z+=cos(t*.55+s*70.)*.7;
        b=(.35+.65*sin(t*5.*(.5+s)+s*90.))*smoothstep(9.,5.,p.y)*step(s,.45+heat*.6);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*.028*(.5+s)/-v.z,1.,9.);}`,
      fragmentShader: `varying float b;uniform float heat;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.66,.24)*2.2,vec3(1.,.34,.07)*3.2,min(heat,1.))*b*smoothstep(.5,.05,d),1.);}` }));
    embers.frustumCulled = false;

    // Moonlight shafts and low mist.
    const shaft = new THREE.ShaderMaterial({
      uniforms: { t: this.time }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 v;varying float s;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);s=modelMatrix[3].x;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec2 v;varying float s;uniform float t;${NOISE}void main(){float e=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*smoothstep(0.,.3,v.y)*smoothstep(1.,.5,v.y);float n=vn(vec2(v.x*7.+s+t*.05,v.y*.6));gl_FragColor=vec4(mix(${rgb(MOOD.shaft)},${rgb(MOOD.shaft)}*.8,v.y)*e*n*.15,1.);}` });
    const shafts = new THREE.Group();
    for (const [x, z, w] of [[-7, -9, 5], [1, -12, 6.5], [-13, 1, 5], [7, -7, 4]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 26), shaft);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LIGHT_DIR);
      m.position.set(x, 0, z).addScaledVector(LIGHT_DIR, 9);
      shafts.add(m);
    }
    const mistMat = new THREE.ShaderMaterial({
      uniforms: { t: this.time }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 v;varying vec2 w;varying float d;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xz;vec4 e=viewMatrix*p;d=-e.z;gl_Position=projectionMatrix*e;}',
      fragmentShader: `varying vec2 v;varying vec2 w;varying float d;uniform float t;${NOISE}void main(){float r=length(w)/27.;float n=fbm(w*.16+vec2(t*.05,t*.03));float a=smoothstep(.42,.8,n)*smoothstep(1.,.7,r)*.34*smoothstep(1.5,7.,d);gl_FragColor=vec4(mix(vec3(.10,.125,.155),${rgb(MOOD.mist)},clamp(.5-dot(normalize(w+.001),vec2(.65,.76))*.6,0.,1.)*r),a*1.25);}` });
    const mist = new THREE.Mesh(new THREE.CircleGeometry(27, 40).rotateX(-Math.PI / 2), mistMat);
    mist.position.y = 0.42;
    mist.renderOrder = 1;
    this.scene.add(embers, shafts, mist);
    this.noMirror = [mist, shafts, ...(this.flat || [])];
  }

  #post() {
    const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.main = rt({ depthBuffer: true, samples: this.samples });
    this.bloom = [rt(), rt(), rt(), rt()]; this.shafts = rt();
    this.rays = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, s: { value: new THREE.Vector3() } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false,
      // Light streaming past whatever stands in front of the sun.
      fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec3 s;void main(){vec2 d=(s.xy-v)/20.;vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){c+=min(texture2D(t,p).rgb,vec3(5.))*w;w*=.93;p+=d;}gl_FragColor=vec4(c/11.*s.z,1.);}' });
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.down = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, cut: { value: 0 } }, vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float cut;void main(){vec3 c=texture2D(t,v+px*vec2(1,1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v-px).rgb;c=min(c*.25,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=max(l-cut,0.)/max(l,1e-4);gl_FragColor=vec4(c,1.);}' });
    this.blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}' });
    this.final = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, px: { value: new THREE.Vector2() }, time: this.time, hurt: { value: 0 }, fade: { value: 0 }, desat: { value: 0 } },
      vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: `varying vec2 v;uniform sampler2D t,b1,b2,b3;uniform vec2 px;uniform float time,hurt,fade,desat;
      vec3 tone(vec3 x){x*=1.25;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 at(vec2 p){return tone(texture2D(t,p).rgb);}
      float lu(vec3 c){return sqrt(dot(c,vec3(.299,.587,.114)));}
      void main(){
        // Edge smoothing (FXAA style), after tone mapping so bright edges resolve.
        vec3 m=at(v),ca=at(v+px*vec2(-1,-1)),cb=at(v+px*vec2(1,-1)),cc=at(v+px*vec2(-1,1)),cd=at(v+px*vec2(1,1));float lm=lu(m),a=lu(ca),b=lu(cb),c=lu(cc),d=lu(cd);
        float lo=min(lm,min(min(a,b),min(c,d))),hi=max(lm,max(max(a,b),max(c,d)));vec3 col=m;
        if(hi-lo>max(.03,hi*.1)){vec2 dir=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+r),-6.,6.)*px;
          vec3 A=.5*(at(v+dir*(-1./6.))+at(v+dir*(1./6.)));vec3 B=A*.5+.25*(at(v-dir*.5)+at(v+dir*.5));float lb=lu(B);col=(lb<lo||lb>hi)?A:B;}
        // Sharpen what the lower drawing size softened.
        col=clamp(col+(m-(ca+cb+cc+cd)*.25)*.32,0.,1.);
        vec3 bl=texture2D(b1,v).rgb*.42+texture2D(b2,v).rgb*.5+texture2D(b3,v).rgb*vec3(.30,.205,.115);
        col=1.-(1.-col)*(1.-tone(bl*.62));
        vec2 q=v-.5;float vig=1.-dot(q,q)*1.15;col*=vig;
        float g=dot(col,vec3(.299,.587,.114));
        col=mix(col*vec3(.94,1.,1.04)+vec3(.0,.003,.006),col*vec3(1.09,1.02,.86),smoothstep(.08,.6,g));col=mix(vec3(g),col,1.08-desat*.9);
        col=mix(col,vec3(.42,.01,.005)*(g+.25),hurt*.75*smoothstep(.3,.72,length(q)));
        col=pow(max(col,0.),vec3(1./2.2));
        float n=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);
        col+=(n-.5)*.022;
        gl_FragColor=vec4(col*(1.-fade),1.);}` });
    this.quad = new FullScreenQuad(this.final);
  }

  resize() {
    const W = Math.max(2, innerWidth), H = Math.max(2, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2);
    const full = Math.min(1, 1920 / (W * dpr));
    const cw = Math.round(W * dpr * full), ch = Math.round(H * dpr * full);
    this.renderer.setSize(cw, ch, false);
    const w = Math.max(2, Math.round(cw * this.scale)), h = Math.max(2, Math.round(ch * this.scale));
    this.size = [w, h];
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.main.setSize(w, h);
    this.mirror.setSize(Math.max(2, Math.round(w * 0.42)), Math.max(2, Math.round(h * 0.42)));
    this.bloom.forEach((b, i) => b.setSize(Math.max(2, w >> (i < 2 ? 2 : 4)), Math.max(2, h >> (i < 2 ? 2 : 4))));
    this.shafts.setSize(Math.max(2, w >> 3), Math.max(2, h >> 3));
    this.pixel.value = h;
  }

  setScale(s) { this.scale = s; this.resize(); }

  #updateMirror() {
    const c = this.camera, m = this.mirrorCamera;
    c.updateMatrixWorld();
    const e = c.matrixWorld.elements;
    m.position.set(c.position.x, -c.position.y, c.position.z);
    m.up.set(e[4], -e[5], e[6]);
    m.lookAt(c.position.x - e[8], -(c.position.y - e[9]), c.position.z - e[10]);
    m.updateMatrixWorld();
    m.projectionMatrix.copy(c.projectionMatrix);
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // Slanted near plane: nothing below the floor may show in the mirror.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02).applyMatrix4(m.matrixWorldInverse);
    const clip = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), p = m.projectionMatrix.elements;
    const q = new THREE.Vector4((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    p[2] = clip.x; p[6] = clip.y; p[10] = clip.z + 1; p[14] = clip.w;
    m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
  }

  render(dt) {
    const r = this.renderer, t = (this.time.value += dt);
    r.info.reset();
    this.fireGlow.value.forEach((l, i) => { if (i < this.fires.length) l.w = 17 * (0.8 + 0.13 * Math.sin(t * 11 + i * 5) + 0.12 * Math.sin(t * 17.3 + i * 9) + 0.08 * Math.sin(t * 5.1 + i)); });
    this.look?.flicker(this.gas ? 1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23) : 0.94 + 0.07 * Math.sin(t * 11) + 0.06 * Math.sin(t * 17.3 + 2) + 0.05 * Math.sin(t * 5.1));
    // Phase two turns the air from cold mist to burning haze.
    this.mood += (this.emberHeat.value - this.mood) * Math.min(1, dt * 0.7);
    this.scene.fog.color.setHex(MOOD.fog).lerp(this.hotFog, this.mood);
    this.moon.color.setHex(MOOD.light).lerp(this.hotMoon, this.mood);
    this.skyLevel.value = 1 - this.mood * 0.35;
    // The shadow area follows the fight. Whole-texel steps keep the edges from shimmering.
    const step = 30 / 2048, f = this.focus;
    this.moon.target.position.set(Math.round(f.x / step) * step, 0, Math.round(f.z / step) * step);
    this.moon.position.copy(this.moon.target.position).addScaledVector(LIGHT_DIR, 38);
    // Shadows and the mirror image take turns, one per frame. The floor looks the mirror up by
    // position in the world, so a picture that is one frame old still lands in the right place.
    const turn = this.frame++ % 2, first = this.frame < 3 || dt === 0;
    r.shadowMap.needsUpdate = first || turn === 0;
    if (first || turn === 1) this.#drawMirror(r);

    r.setRenderTarget(this.main); r.clear();
    r.render(this.scene, this.camera);
    this.#post2(r);
  }

  #drawMirror(r) {
    this.#updateMirror();
    this.floor.visible = false; this.noMirror.forEach((o) => { o.visible = false; });
    r.setRenderTarget(this.mirror); r.clear();
    r.render(this.scene, this.mirrorCamera);
    this.floor.visible = true; this.noMirror.forEach((o) => { o.visible = true; });
  }

  #post2(r) {
    const pass = (mat, src, dst, u) => { mat.uniforms.t.value = src.texture; u?.(mat.uniforms); this.quad.material = mat; r.setRenderTarget(dst); this.quad.render(r); };
    const [a, b, c, d] = this.bloom, M = this.main;
    const sun = this.camera.position.clone().addScaledVector(SUN, 100).project(this.camera), ahead = this.camera.getWorldDirection(new THREE.Vector3()).dot(SUN);
    sun.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5, THREE.MathUtils.smoothstep(ahead, 0.3, 0.8));
    pass(this.down, M, a, (u) => { u.px.value.set(1 / M.width, 1 / M.height); u.cut.value = 0.85; });
    pass(this.blur, a, b, (u) => u.d.value.set(1 / a.width, 0));
    pass(this.blur, b, a, (u) => u.d.value.set(0, 1 / a.height));
    pass(this.down, a, c, (u) => { u.px.value.set(1 / a.width, 1 / a.height); u.cut.value = 0; });
    pass(this.blur, c, d, (u) => u.d.value.set(1.6 / c.width, 0));
    pass(this.blur, d, c, (u) => u.d.value.set(0, 1.6 / c.height));
    pass(this.rays, a, this.shafts, (u) => u.s.value.copy(sun));
    pass(this.final, M, null, (u) => { u.b3.value = this.shafts.texture; u.b1.value = a.texture; u.b2.value = c.texture; u.px.value.set(1 / M.width, 1 / M.height); u.hurt.value = this.hurt; u.fade.value = this.fade; u.desat.value = this.desat; });
  }
}
