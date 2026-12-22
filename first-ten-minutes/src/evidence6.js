import * as T from 'three';
import {Plate,glassware,guest} from './clue-craft6.js';
import {Contact} from './clue-craft2.js';
import {canvas,rnd} from './carve.js';
import {shot} from './evidence3.js';
import {guests,goblets,plates,ballPlate,bath,flakes,bathLevel,mirror,shavings,jar} from './clue-models6.js';
// Physical traces of the sixth case and the close-ups that show them. The
// positions belong to plans6.js and CASE6.md.
const PI=Math.PI,TAU=PI*2;
export const places={guests:[29.2,.95,4.6],lamp:[17,0,10.8],plates:[3.6,1,3.3],inspect_platte:[11.8,.95,3.3],bath:[20.6,.92,2.95],scraped:[2.12,0,9.2]};
export const views={
 guests:shot([29.24,2.3,5.75],[29.22,.93,4.6],34,.33),lamp:shot([17.3,5,17.6],[17,0,10.9],47,.3),plates:shot([3.6,1.72,5.2],[3.6,1.06,3.28],35,.33),
 inspect_platte:shot([11.82,1.95,4.35],[11.82,.95,3.34],27),bath:shot([20.72,2,3.95],[20.66,.93,2.97],32),scraped:shot([6.6,1.62,9.75],[2.2,1.36,9.2],38)
};
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Plate(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
const clear=(lod,fn)=>glassware(lod.levels[0].object,fn);
// Twelve places in two rings below the chandelier. The spots point away from the light,
// where the shadow of a dancer would fall.
export const missing=(()=>{const r=rnd(612),out=[];for(let i=0;i<12;i++){const far=i%2,a=i*TAU/12+(r()-.5)*.2+.13;out.push({a,d:far?2.55+r()*.3:1.15+r()*.25,kind:[0,1,2,3,1,0,3,2,1,0,3,2][i],s:1.45+(far?.35:0)+r()*.15,seed:r()})}return out})();
export function coldSpots(root,[x,y,z]){
 const map=canvas(512,160,c=>{c.filter='blur(3px)';for(let i=0;i<4;i++){c.save();c.translate(64+i*128,150);c.scale(124,132);guest(c,i,'#fff');c.restore()}}),pos=[],at=[],index=[];
 missing.forEach((m,i)=>{const s=Math.sin(m.a),c=Math.cos(m.a),w=m.s*.485,b=i*4;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const q=(u-.5)*2*w,d=m.d+(v-.06)*m.s*1.2;pos.push(x+s*d+c*q,y+.014,z+c*d-s*q);at.push((m.kind+u)/4,v,m.seed)}index.push(b,b+1,b+2,b,b+2,b+3)});
 const g=new T.BufferGeometry(),u={force:{value:0},time:{value:0},map:{value:map}};g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('at',new T.Float32BufferAttribute(at,3));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:'attribute vec3 at;varying vec3 v;void main(){v=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float force,time;varying vec3 v;void main(){float a=texture2D(map,v.xy).a,s=v.z*40.;
   // Cold light that breathes, whiter in the middle, thinning towards the head.
   float k=.8+.2*sin(time*.9+s),up=1.-.35*v.y,grow=smoothstep(0.,.25,force*1.25-v.z*.25);
   gl_FragColor=vec4(mix(vec3(.30,.62,.72),vec3(.86,.98,1.),a*a)*a*k*up*force*grow*.85,1.);}`}));
 m.name='cold';m.visible=false;root.add(m);return {mesh:m,u};
}
function ballroom(world){
 const root=new T.Group(),p=places;world.root.add(root);
 clear(put(root,'guests',p.guests,0,18,guests),goblets);const cold=coldSpots(root,p.lamp),m=new Contact();
 m.add(p.guests[0]+.4,p.guests[1]+.0012,p.guests[2]-.01,.72,.46,0,.7);m.add(p.guests[0]-.24,p.guests[1]+.0014,p.guests[2]+.01,.62,.53,0,.6);m.build(root);
 return (state,vision,time,dt=0,reading=null)=>{const k=Math.max(vision,reading==='lamp'?1:0);cold.mesh.visible=k>.01;cold.u.force.value=k;cold.u.time.value=time};
}
export function floating(root){
 const {pos,mid,index}=flakes(),g=new T.BufferGeometry(),u={time:{value:0},away:{value:0}};g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('mid',new T.Float32BufferAttribute(mid,3));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:`uniform float time,away;attribute vec3 mid;varying float h,s;void main(){s=mid.z;h=length(position.xz)/.02;
   // They drift, and turn their backs on whoever holds the light.
   float a=time*(.12+.2*s)*(s>.5?1.:-1.)*(1.-away)+s*30.+away*2.6*(.4+s);vec2 q=mid.xy+.012*vec2(sin(time*.31+s*40.),cos(time*.27+s*31.));q.y-=away*(.05+.09*s)*(1.-smoothstep(-.02,-.15,q.y));q.x+=away*.05*(s-.5);
   vec3 p=vec3(position.x*cos(a)-position.z*sin(a),position.y,position.x*sin(a)+position.z*cos(a));p.y+=.002*away*s*step(.01,h)*sin(a*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(q.x,0.,q.y),1.);}`,
  fragmentShader:'varying float h,s;void main(){vec3 c=mix(vec3(.004,.004,.008),vec3(.03,.034,.045),s);gl_FragColor=vec4(c+vec3(.10,.13,.15)*smoothstep(.45,.8,h),1.);\n#include <colorspace_fragment>\n}'}));
 m.position.y=bathLevel+.0026;m.name='flakes';root.add(m);return u;
}
function studio(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'plates',p.plates,0,24,plates);const ball=put(root,'inspect_platte',p.inspect_platte,0,24,ballPlate),tray=put(root,'bath',p.bath,0,24,bath),u=floating(tray.levels[0].object),m=new Contact();
 m.add(p.plates[0],p.plates[1]+.0012,p.plates[2]+.01,1.5,.42,0,.75);m.add(p.bath[0],p.bath[1]+.0012,p.bath[2],.8,.62,0,.75);m.build(root);
 return (state,vision,time,dt=0,reading=null)=>{ball.visible=state.flags.includes('plate_given')||reading==='inspect_platte';u.time.value=time;const k=Math.max(vision,reading==='bath'?1:0);u.away.value+=(k-u.away.value)*(1-Math.exp(-(dt||.016)*.9))};
}
function cabinet(world){
 const root=new T.Group(),p=places;world.root.add(root);
 const glass=put(root,'scraped',p.scraped,PI/2,60,mirror),low=put(root,'shavings',p.scraped,PI/2,24,shavings,false);clear(low,jar);
 const m=new Contact();m.add(p.scraped[0]+.02,.012,p.scraped[2],1.75,.5,PI/2,.8);m.build(root);return ()=>{};
}
export function buildTraces(world,material){
 const make={ballsaal:ballroom,atelier:studio,spiegelkabinett:cabinet}[world.id];return make?make(world):()=>{};
}
