// Look of the arena: two cheap materials that use light worked out in advance by src/light.py.
// Everything that stands still takes its firelight from one small 3D texture, so the fire lights in the scene
// cost the arena nothing. Only lights that move (the first `movingLights` point lights in the scene) are added per pixel.
import * as THREE from 'three';

const SPAN = 54, BOX_MIN = [-28, 0, -28], BOX_SIZE = [56, 14, 56], CELLS = [96, 24, 96];
const TILE = 1024, LAYERS = 4;

async function loadTiles(url) {
  const image = await new THREE.ImageLoader().loadAsync(url);
  const cv = document.createElement('canvas'); cv.width = TILE; cv.height = TILE * LAYERS;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0);
  const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, TILE, TILE * LAYERS).data.buffer), TILE, TILE, LAYERS);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

async function loadFire(url) {
  const res = await fetch(url); if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const t = new THREE.Data3DTexture(new Uint8Array(await res.arrayBuffer()), ...CELLS);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}

const HEAD = /* glsl */`
precision highp sampler2DArray; precision highp sampler3D;
uniform sampler2DArray tTiles; uniform vec3 fireColor, sunDir; uniform float skyLight;
varying vec3 vWorld;
// Light from the open sky. It takes its colour from the haze, so it changes with it.
vec3 skyAt(vec3 n){
  vec3 haze=vec3(.022,.028,.036);
  #ifdef USE_FOG
    haze=fogColor;
  #endif
  float s=max(dot(n,sunDir)*.6+.4,0.);
  return haze*skyLight*(mix(.42,1.,n.y*.5+.5)+vec3(2.3,1.3,.5)*s*s);
}`;

// Three's own light loop, but only over the point lights that move.
const lights = (n) => THREE.ShaderChunk.lights_fragment_begin.replace('i < NUM_POINT_LIGHTS', `i < ${n}`);
// The haze in world.js is written for the standard material only. Use it here too.
const haze = () => THREE.ShaderChunk.fog_fragment.replace('#ifdef STANDARD', '#if 1');

function patch(mat, key, uniforms, n, edit) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorld;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    // Uniforms that the header reads are declared by the fog chunk, so the header goes after it.
    s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\n${HEAD}`)
      .replace('#include <lights_fragment_begin>', lights(n)).replace('#include <fog_fragment>', haze());
    edit(s);
  };
  mat.customProgramCacheKey = () => `${key}${n}`;
  return mat;
}

function stoneMaterial(uniforms, n) {
  const mat = new THREE.MeshPhongMaterial({ specular: 0xffffff, shininess: 30, vertexColors: true });
  return patch(mat, 'arena-stone', uniforms, n, (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _look;varying vec3 vTile;varying vec3 vLook;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTile=vec3(uv,floor(_look.x*255.+.5));vLook=_look.yzw;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform mediump sampler3D tFire;varying vec3 vTile;varying vec3 vLook;')
      .replace('#include <color_fragment>', `
        vec3 tile=texture(tTiles,vTile).rgb;
        float tone=tile.b*tile.b*4.;
        diffuseColor.rgb=vColor.rgb*vColor.rgb*tone*mix(vec3(.88,.96,1.10),vec3(1.10,1.,.88),clamp(tile.b*1.6-.3,0.,1.));`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=vLook.x*tile.b*vColor.a;')
      .replace('#include <normal_fragment_maps>', `
        vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vTile.xy),s1=dFdy(vTile.xy);
        vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);
        vec3 tu=q1p*s0.x+q0p*s1.x,tv=q1p*s0.y+q0p*s1.y;float big=max(dot(tu,tu),dot(tv,tv));
        vec2 slope=(tile.rg-.5)*2.4*(big>0.?inversesqrt(big):0.);
        normal=normalize(normal+tu*slope.x+tv*slope.y);`)
      .replace('#include <lights_fragment_end>', `
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        vec4 f=texture(tFire,(vWorld-vec3(${BOX_MIN.map((v) => v.toFixed(1))}))/vec3(${BOX_SIZE.map((v) => v.toFixed(1))}));
        vec3 fd=f.xyz*2.-1.;fd*=abs(fd);
        float fire=max(dot(wn,fd),0.)*.85+f.a*f.a*.15;
        // Occlusion dims the sky fully and direct light a little, where dust gathers in the corners.
        reflectedLight.directDiffuse*=.45+.55*vColor.a;reflectedLight.directSpecular*=vColor.a;
        reflectedLight.indirectDiffuse+=(skyAt(wn)*vColor.a+fireColor*fire*(.4+.6*vColor.a))*BRDF_Lambert(diffuseColor.rgb);
        #include <lights_fragment_end>`)
      .replace('#include <opaque_fragment>', `
        vec3 eye=normalize(vViewPosition);vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        // Metal mirrors a rough picture of the sky and the fires.
        outgoingLight=mix(outgoingLight,outgoingLight*.35+diffuseColor.rgb*(skyAt(ray)*1.1+fireColor*(max(dot(ray,fd),0.)*1.4+f.a*f.a*.2))*vColor.a,vLook.y);
        outgoingLight+=vColor.rgb*vColor.rgb*vLook.z*2.2;
        #include <opaque_fragment>`);
  });
}

function floorMaterial(uniforms, n) {
  const mat = new THREE.MeshPhongMaterial({ specular: 0xffffff, shininess: 46 });
  return patch(mat, 'arena-floor', uniforms, n, (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mirrorMatrix;varying vec4 vMirror;varying vec2 vTile;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTile=uv;vMirror=mirrorMatrix*modelMatrix*vec4(transformed,1.);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tMirror,tGround;uniform float uTime;uniform vec4 feet[2];varying vec4 vMirror;varying vec2 vTile;')
      .replace('#include <color_fragment>', `
        vec3 tile=texture(tTiles,vec3(vTile,2.)).rgb;
        vec3 ground=texture2D(tGround,vWorld.xz/${SPAN.toFixed(1)}+.5).rgb;
        float ao=ground.r;
        // A soft spot under each fighter: x, z, radius, strength.
        for(int i=0;i<2;i++){float d=distance(vWorld.xz,feet[i].xy)/feet[i].z;ao*=1.-feet[i].w*max(1.-d*d,0.);}
        // Water lies in the joints and on the lower, darker slabs first.
        float wet=smoothstep(.47,.60,ground.b+(.5-tile.b)*.34);
        float damp=smoothstep(.34,.56,ground.b);
        float tone=tile.b*tile.b*4.;
        diffuseColor.rgb=mix(vec3(.088,.093,.104),vec3(.160,.142,.116),clamp(tile.b*1.5-.25+(ground.b-.5),0.,1.))*tone*mix(1.12,.74,damp)*mix(1.,.62,wet);`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=mix(.10,.42,damp)*tile.b*ao;')
      .replace('#include <normal_fragment_maps>', `
        // The stones run in rings, so the slope along v points away from the middle.
        float r=length(vWorld.xz);vec2 out2=r>.8?vWorld.xz/r:vec2(0.,1.),along=r>.8?vec2(-out2.y,out2.x):vec2(1.,0.);
        vec2 slope=(tile.rg-.5)*mix(3.2,.16,wet);
        vec3 wn=vec3(along*slope.x+out2*slope.y,1.).xzy;
        wn.xz+=wet*.006*vec2(sin(vWorld.x*5.1+vWorld.z*3.3+uTime*1.7),cos(vWorld.z*6.2-vWorld.x*2.9-uTime*1.4));
        wn=normalize(wn);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
      .replace('#include <lights_fragment_end>', `
        float fire=ground.g*ground.g*1.2;
        reflectedLight.directDiffuse*=.35+.65*ao;reflectedLight.directSpecular*=ao;
        reflectedLight.indirectDiffuse+=(skyAt(wn)*ao+fireColor*fire*(.35+.65*ao))*BRDF_Lambert(diffuseColor.rgb);
        #include <lights_fragment_end>`)
      .replace('#include <opaque_fragment>', `
        float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fr*=fr*fr;
        vec2 mu=vMirror.xy/vMirror.w+wn.xz*mix(.10,.05,wet);
        vec3 mir=min(textureLod(tMirror,mu,mix(3.6-damp,.3,wet)).rgb,vec3(6.));
        float k=mix((.02+.34*fr)*(.35+.65*damp)*tile.b*1.6,.10+.80*fr,wet)*(.25+.75*ao);
        outgoingLight=outgoingLight*(1.-k*.8)+mir*k;
        #include <opaque_fragment>`);
  });
}

/**
 * Gives the loaded arena.glb its materials. Returns the uniforms the game may change each frame.
 * name: folder of the arena inside base, mirror: texture of the mirrored picture, mirrorMatrix: world to mirror picture, time: { value: seconds }.
 */
export async function dressArena(model, { name = 'ruins', base = './assets/arena/', mirror, mirrorMatrix, time, sun, movingLights = 2 }) {
  const [tTiles, tFire, ground] = await Promise.all([loadTiles(`${base}tiles.jpg`), loadFire(`${base}${name}/fire-light.bin`), new THREE.TextureLoader().loadAsync(`${base}${name}/floor-map.jpg`)]);
  ground.flipY = false; ground.anisotropy = 2;
  const fire = new THREE.Color().setRGB(1, 0.33, 0.07), look = {
    fireColor: { value: fire.clone() }, skyLight: { value: 7.5 },
    feet: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] },
  };
  const shared = { tTiles, tFire, tGround: ground };
  const uniforms = { ...Object.fromEntries(Object.entries(shared).map(([k, value]) => [k, { value }])), ...look, sunDir: { value: sun }, tMirror: { value: mirror }, mirrorMatrix: { value: mirrorMatrix }, uTime: time };
  const stone = stoneMaterial(uniforms, movingLights), floorMat = floorMaterial(uniforms, movingLights);
  let floor = null;
  model.traverse((o) => {
    if (!o.isMesh) return;
    if (/^floor/i.test(o.name)) { floor = o; o.material = floorMat; } else o.material = stone;
    o.receiveShadow = true; o.castShadow = !/^(floor|background|inlay)/i.test(o.name);
  });
  // The fires flicker together: strength 1 is the average.
  const flicker = (strength) => look.fireColor.value.copy(fire).multiplyScalar(66 * strength);
  flicker(1);
  return { floor, uniforms: look, flicker, feet(i, x, z, radius, strength = 0.7) { look.feet.value[i].set(x, z, radius, strength); } };
}
