// Look of the arena: two cheap materials that use light worked out in advance by src/light.py.
// Everything that stands still takes its firelight from one small 3D texture, so the fire lights in the scene
// cost the arena nothing. Only lights that move (the first `movingLights` point lights in the scene) are added per pixel.
import * as THREE from 'three';

const SPAN = 54, BOX_MIN = [-28, 0, -28], BOX_SIZE = [56, 14, 56], CELLS = [96, 24, 96];
const TILE = 1024, LAYERS = 4;
// Colours are linear. fire: colour and strength of the lamps, sky: strength of the open sky and its warmer side,
// stone: dark and light floor stone, moss: how much grows in the joints, water: from which value of the wetness map it stands.
const LOOKS = {
  ruins: { fire: [66, 21.8, 4.6], sky: 7.5, side: [2.3, 1.3, 0.5], stone: [[0.088, 0.093, 0.104], [0.160, 0.142, 0.116]], moss: 0.15, water: 0.47 },
  schwellenring: { fire: [70, 36, 11], sky: 6, side: [0.7, 0.8, 0.9], stone: [[0.098, 0.106, 0.110], [0.225, 0.208, 0.160]], moss: 0.95, water: 0.54 },
};
const vec = (c) => `vec3(${c.map((v) => v.toFixed(4)).join(',')})`;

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

const head = (look) => /* glsl */`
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
  return haze*skyLight*(mix(.42,1.,n.y*.5+.5)+${vec(look.side)}*s*s);
}`;

// Three's own light loop, but only over the point lights that move.
const lights = (n) => THREE.ShaderChunk.lights_fragment_begin.replace('i < NUM_POINT_LIGHTS', `i < ${n}`);
// The haze in world.js names the materials it is for. It is for these too.
const haze = () => THREE.ShaderChunk.fog_fragment.replace(/#(ifdef STANDARD|if defined\( ?STANDARD.*)/, '#if 1');

function patch(mat, key, look, uniforms, n, edit) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorld;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    // Uniforms that the header reads are declared by the fog chunk, so the header goes after it.
    s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\n${head(look)}`)
      .replace('#include <lights_fragment_begin>', lights(n)).replace('#include <fog_fragment>', haze());
    edit(s);
  };
  mat.customProgramCacheKey = () => `${key}${n}`;
  return mat;
}

// Rails and inlays lie in the floor and are thinner than a pixel from far away, which breaks them into dots.
// Here such a line never gets thinner than `THIN` pixels. Instead it fades from its average colour into the stone.
const THIN = 2;
const inlayVertex = (look) => /* glsl */`
  if(_side.z>0.){
    vec2 side=_side.xy,dir=length(side)>1e-5?normalize(side):vec2(1.,0.);
    vec3 mid=vec3(position.x-side.x,.007,position.z-side.y);mat4 toScreen=projectionMatrix*modelViewMatrix;
    vec4 c=toScreen*vec4(mid,1.),e=toScreen*vec4(mid+vec3(dir.x,0.,dir.y)*_side.z,1.),l=toScreen*vec4(mid+vec3(-dir.y,0.,dir.x)*.1,1.);
    if(min(c.w,min(e.w,l.w))>.3){
      vec2 a=(e.xy/e.w-c.xy/c.w)*screen,b=normalize((l.xy/l.w-c.xy/c.w)*screen+1e-6);
      float wide=2.*abs(a.x*b.y-a.y*b.x),cover=min(wide/${THIN.toFixed(2)},1.),far=1.-smoothstep(${(THIN * 2.5).toFixed(2)},${(THIN * 5.5).toFixed(2)},wide); // the dark grooves are only a quarter of the width
      transformed=mix(transformed,mid+vec3(side.x,0.,side.y)/max(cover,.06),far);
      vec3 flatColor=mix(${vec(look.stone[0].map((v, i) => (v + look.stone[1][i]) * 0.45))},_mean,cover);
      vColor.rgb=mix(vColor.rgb,sqrt(flatColor),far);vLook.xy*=mix(1.,cover,far);
      vNormal=mix(vNormal,normalMatrix*vec3(0.,1.,0.),far);
    }
  }`;

function stoneMaterial(look, uniforms, n, inlay = false) {
  const mat = new THREE.MeshPhongMaterial({ specular: 0xffffff, shininess: 30, vertexColors: true });
  return patch(mat, inlay ? 'arena-inlay' : 'arena-stone', look, uniforms, n, (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _look;varying vec3 vTile;varying vec3 vLook;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTile=vec3(uv,floor(_look.x*255.+.5));vLook=_look.yzw;');
    if (inlay) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _side,_mean;uniform vec2 screen;').replace('vLook=_look.yzw;', `vLook=_look.yzw;${inlayVertex(look)}`);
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

function floorMaterial(look, uniforms, n) {
  const mat = new THREE.MeshPhongMaterial({ specular: 0xffffff, shininess: 46 });
  return patch(mat, 'arena-floor', look, uniforms, n, (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mirrorMatrix;varying vec4 vMirror;varying vec2 vTile;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTile=uv;vMirror=mirrorMatrix*modelMatrix*vec4(transformed,1.);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tMirror,tGround;uniform float uTime;uniform vec3 feet[2];varying vec4 vMirror;varying vec2 vTile;')
      .replace('#include <color_fragment>', `
        vec3 tile=texture(tTiles,vec3(vTile,2.)).rgb;
        vec3 ground=texture2D(tGround,vWorld.xz/${SPAN.toFixed(1)}+.5).rgb;
        float ao=ground.r;
        // A soft spot under each fighter: x, z, radius.
        for(int i=0;i<2;i++){vec2 d=vWorld.xz-feet[i].xy;ao*=1.-.55*exp(-dot(d,d)/(feet[i].z*feet[i].z));}
        // Water lies in the joints and on the lower, darker slabs first.
        float wet=smoothstep(${look.water.toFixed(3)},${(look.water + 0.13).toFixed(3)},ground.b+(.5-tile.b)*.34);
        float damp=smoothstep(.34,.56,ground.b);
        float tone=tile.b*tile.b*4.;
        diffuseColor.rgb=mix(${vec(look.stone[0])},${vec(look.stone[1])},clamp(tile.b*1.5-.25+(ground.b-.5),0.,1.))*tone*mix(1.12,.74,damp)*mix(1.,.62,wet);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.074,.030),smoothstep(.40,.24,tile.b)*smoothstep(.40,.56,ground.b)*(1.-wet)*${look.moss.toFixed(2)});`)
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
 * name: folder of the arena inside base, mirror: texture of the mirrored picture, mirrorMatrix: world to mirror picture, time: { value: seconds },
 * feet: { value: [Vector3(x, z, radius) for each of the two fighters] }.
 */
export async function dressArena(model, { name = 'ruins', base = './assets/arena/', mirror, mirrorMatrix, time, sun, feet, movingLights = 2 }) {
  const [tTiles, tFire, ground] = await Promise.all([loadTiles(`${base}tiles.jpg`), loadFire(`${base}${name}/fire-light.bin`), new THREE.TextureLoader().loadAsync(`${base}${name}/floor-map.jpg`)]);
  ground.flipY = false; ground.anisotropy = 2;
  const look = LOOKS[name], fireColor = { value: new THREE.Color() };
  const shared = { tTiles, tFire, tGround: ground };
  const uniforms = { ...Object.fromEntries(Object.entries(shared).map(([k, value]) => [k, { value }])), fireColor, skyLight: { value: look.sky }, feet: feet || { value: [new THREE.Vector3(99, 99, 1), new THREE.Vector3(99, 99, 1)] }, sunDir: { value: sun }, tMirror: { value: mirror }, mirrorMatrix: { value: mirrorMatrix }, uTime: time };
  const stone = stoneMaterial(look, uniforms, movingLights), floorMat = floorMaterial(look, uniforms, movingLights);
  let floor = null;
  model.traverse((o) => {
    if (!o.isMesh) return;
    if (/^floor/i.test(o.name)) { floor = o; o.material = floorMat; } else o.material = stone;
    if (/^inlay/i.test(o.name) && o.geometry.attributes._side) {
      const screen = { value: new THREE.Vector2(1, 1) }, view = new THREE.Vector4();
      o.material = stoneMaterial(look, { ...uniforms, screen }, movingLights, true);
      o.onBeforeRender = (r) => { r.getCurrentViewport(view); screen.value.set(view.z / 2, view.w / 2); };
    }
    o.receiveShadow = true; o.castShadow = !/^(floor|background|inlay)/i.test(o.name);
  });
  // The fires flicker together: strength 1 is the average.
  const flicker = (strength) => fireColor.value.setRGB(...look.fire).multiplyScalar(strength);
  flicker(1);
  return { floor, uniforms, flicker };
}
