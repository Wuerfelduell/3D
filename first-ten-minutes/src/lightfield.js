import * as T from 'three';
// Lamplight for the whole street from one small texture. Every lamp is baked
// into a plan view (strength, direction, warm or cold), so all of them light
// walls, ground and people at the price of a single texture read. The same
// read colours the fog around the lamps.
const W=512,H=192;
const u={field:{value:null},fieldBox:{value:new T.Vector4()},fieldTone:{value:new T.Vector4()},
 airLow:{value:new T.Color()},airEast:{value:new T.Color()},airShape:{value:new T.Vector4()},airAxis:{value:new T.Vector3(1,0,0)}};
// The picture is kept in few bits (see resolve.js). A grain too fine to see
// keeps dark fog and sky from breaking into steps. It lies a little above one,
// because the chip rounds down.
export const speck='vec3 speck(){return vec3(1.006,1.006,1.012)+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*vec3(.015,.015,.03);}\n';
const half=T.DataUtils.toHalfFloat;
function bake(w){
 const room=w.room,yard=w.yard,[x0,z0,x1,z1]=room?[-3,-3,43,23]:yard?[-24,-22,24,22]:[-30,-4,124,44];
 const data=new Uint16Array(W*H*4),lamps=(w.lamps||[]).map(([x,y,z,lum=4,col=0xffac50])=>{const c=new T.Color(col);return {x,y,z,e:lum/8*(c.b>c.r?.6:1),cold:c.b>c.r?1:0}});
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=x0+(i+.5)/W*(x1-x0),z=z0+(j+.5)/H*(z1-z0);let e=0,dx=0,dz=0,cold=0;
  for(const l of lamps){
   const a=l.x-x,b=l.z-z,d2=a*a+b*b;if(d2>(room?90:380))continue;
   const s=l.e*(room?1/(1+d2*.55):1/(1+d2*.13)-.0199),d=Math.sqrt(d2+4);if(s<=0)continue;
   e+=s;dx+=a/d*s;dz+=b/d*s;cold+=l.cold*s;
  }
  const k=(j*W+i)*4;data[k]=half(e);data[k+1]=half(e?dx/e:0);data[k+2]=half(e?dz/e:0);data[k+3]=half(e?cold/e:0);
 }
 const t=new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
 w.field=t;w.fieldBox=new T.Vector4(x0,z0,1/(x1-x0),1/(z1-z0));
}
export function lightfield(){
 // Adds the lamplight and the layered fog to a lit material, once.
 function patch(m){
  if(!m||m.userData.lampfield||!(m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;
  m.userData.lampfield=true;const before=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),name=before?.toString().length||0;
  m.onBeforeCompile=(s,r)=>{
   before?.call(m,s,r);if(s.fragmentShader.includes('sampler2D field'))return;
   Object.assign(s.uniforms,u);
   s.vertexShader='varying vec3 vRay;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n vRay=mvPosition.xyz*mat3(viewMatrix);');
   s.fragmentShader='varying vec3 vRay;uniform sampler2D field;uniform vec4 fieldBox,fieldTone,airShape;uniform vec3 airLow,airEast,airAxis;'+speck+'vec4 lfAt;vec3 lfHue;\n'+(m.isMeshStandardMaterial?'#define FIGURE\n':'')+s.fragmentShader
    .replace('#include <lights_fragment_begin>',`
     vec3 lfSpot=cameraPosition+vRay;
     lfAt=texture2D(field,(lfSpot.xz-fieldBox.xy)*fieldBox.zw);
     lfHue=mix(vec3(1.,.53,.2),vec3(.27,.68,1.),lfAt.a);
     #include <lights_fragment_begin>`)
    .replace('#include <lights_fragment_end>',`
     vec3 lfUp=normal*mat3(viewMatrix);
     float lfHigh=max(0.,abs(lfSpot.y-2.1)-.6)/max(.01,fieldTone.y),lfReach=fieldTone.y>0.?exp(-lfHigh*lfHigh):1.;
     float lfFacing=clamp(.3+.62*dot(lfUp.xz,lfAt.yz)+.3*lfUp.y,0.,1.);
     #ifdef FIGURE
     // Pure amber turns brown wool orange, so people get a paler lamplight.
     lfHue=mix(lfHue,vec3(dot(lfHue,vec3(.4,.4,.2)))*vec3(1.12,1.,.86),.42);
     #endif
     reflectedLight.indirectDiffuse+=lfHue*(lfAt.r*lfFacing*lfReach*lampShade*fieldTone.x)*BRDF_Lambert(diffuseColor.rgb);
     #ifdef FIGURE
      // People stay readable: cold sky light along the edges, a little fill.
      float lfRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
      reflectedLight.indirectDiffuse+=(vec3(.34,.47,.68)*lfRim*(.55+.45*lfUp.y)*fieldTone.w+vec3(.19,.2,.23)*fieldTone.z)*diffuseColor.rgb;
      reflectedLight.indirectSpecular+=(vec3(.2,.3,.46)+lfHue*lfAt.r*max(0.,dot(lfUp.xz,lfAt.yz)))*lfRim*.3*fieldTone.w;
     #endif
     #include <lights_fragment_end>`)
    .replace('#include <fog_fragment>',`
     #ifdef USE_FOG
      float reachFog=length(vRay),mid=cameraPosition.y+vRay.y*.55;
      float east=max(0.,dot(vRay,airAxis)/max(.01,reachFog)),up=max(0.,lfSpot.y-2.6)*.3;
      // One call for all three, products instead of powers.
      vec3 fall=exp(vec3(-max(0.,mid)*airShape.y,-max(0.,lfSpot.y)*.42,-up*up));
      float thick=fogDensity*(airShape.x+(1.-airShape.x)*fall.x)*reachFog;
      vec2 veil=exp(vec2(-thick*thick,-abs(vRay.y/reachFog-.02)*13.));float air=1.-veil.x;
      vec3 mistHue=mix(fogColor,airLow,fall.y);
      mistHue=mix(mistHue,airEast,min(1.,east*east*east*east*east*airShape.z*veil.y));
      mistHue+=lfHue*lfAt.r*airShape.w*fall.z;
      // Deep in the fog a lit window fades together with its wall.
      float lfPeak=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
      gl_FragColor.rgb*=mix(1.,min(1.,.12/max(.001,lfPeak)),smoothstep(.62,.9,air));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,mistHue,air);
     #endif
     // One broken pixel would grow into a pale blot in the glow.
     gl_FragColor.rgb=min(max(gl_FragColor.rgb,vec3(0.)),vec3(60.))*speck();`);
  };
  m.customProgramCacheKey=()=>key()+'|lamps'+name;m.needsUpdate=true;
 }
 return {u,bake,
  adopt(root){root.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())patch(m)})},
  use(w){if(!w.field)bake(w);u.field.value=w.field;u.fieldBox.value.copy(w.fieldBox)}
 };
}
// For things that write their own shaders: the same lamps, read once per corner.
// 'lamplight(p)' is the light that reaches point p from all lamps together.
export const lamplight={uniforms:u,code:`uniform sampler2D field;uniform vec4 fieldBox,fieldTone;
 vec3 lamplight(vec3 p){vec4 f=textureLod(field,(p.xz-fieldBox.xy)*fieldBox.zw,0.);
  float reach=fieldTone.y>0.?exp(-pow(max(0.,abs(p.y-2.1)-.6)/fieldTone.y,2.)):1.;return mix(vec3(1.,.53,.2),vec3(.27,.68,1.),f.a)*(f.r*reach*fieldTone.x);}`};
