import * as T from 'three';
import {rnd} from './carve.js';
import {Prop} from './clue-craft4.js';
import {Contact} from './clue-craft2.js';
import {lights} from './evidence2.js';
import {shot} from './evidence3.js';
import {dressingTable,mirrorAt,mirrorR,prompterDesk,scrapes,phial,phialCap,rack,voiceShelf,shatter,crackedPhial,wedge,playbill,signedBrick,coat,chinaDust,splinters} from './clue-models4.js';
import {has} from './case.js';
// Physical traces of the fourth case and the close-ups that show them. The
// positions belong to plans4.js and CASE4.md.
const PI=Math.PI;
export const places={mirror_table:[32.56,0,6.4],prompter:[18,.12,14.3],trapdoor:[18.7,0,9.2],rack:[9.6,1.84,4.0],vial:[9.3,1.18,3.95],shards:[3,1.1,7.6],vials:[20.6,0,3.62],playbill:[9.4,2.05,8.35],wall:[31.29,.838,5.16]};
export const views={
 mirror_table:shot([30.3,1.5,6.3],[32.6,1.27,6.4],37),prompter:shot([18.05,1.72,13.0],[18,.13,14.28],24,.36),trapdoor:shot([21.2,2,10],[19.0,0,9.2],30),rack:shot([9.9,1.6,6.6],[9.6,1.24,4],33),
 vial:shot([9.5,1.5,6.0],[9.3,1.3,3.95],19),shards:shot([4.6,2.1,7.7],[3,1.12,7.6],14),vials:shot([20.4,1.6,8.3],[20.6,1.1,3.62],36),
 playbill:shot([9.5,1.62,11],[9.4,1.6,8.35],25),wall:shot([31.6,1.4,6.9],[31.3,.87,5.16],15)
};
// Things are only drawn near the camera. Each clue is one mesh.
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Prop(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
const teal=[.30,1,.90],amber=[1,.70,.30],clamp=k=>Math.max(0,Math.min(1,k));
function theater(world){
 const root=new T.Group(),p=places;world.root.add(root);
 const table=put(root,'mirror_table',p.mirror_table,-PI/2,30,dressingTable);
 // In spirit sight the eye in the frost burns, traced by the hand behind the glass.
 const eye=new T.Mesh(new T.PlaneGeometry(mirrorR*2,mirrorR*2),new T.ShaderMaterial({uniforms:{force:{value:0},time:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 v;void main(){v=(uv-.5)*3.34;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float force,time;varying vec2 v;void main(){float l=length(v),lid=abs(v.x)<.76?abs(abs(v.y)-.37*max(0.,1.-v.x*v.x/.54)):1.;
   float d=min(min(abs(l-1.),lid),abs(l-.2)),a=exp(-d*d*900.)+.35*exp(-d*9.);a*=smoothstep(1.67,1.4,l)*(.8+.2*sin(time*1.7+l*5.));gl_FragColor=vec4(vec3(.30,1.,.90)*a*force,1.);}`}));
 eye.position.set(mirrorAt[0],mirrorAt[1],mirrorAt[2]+.012);table.add(eye);
 // The desk is tilted towards the stage, on a wedge of its own.
 const desk=put(root,'prompter',p.prompter,PI,16,g=>{prompterDesk(g);g.wear('wood',1.6,()=>{for(const s of [-1,1])g.rotate(s*.33,-.03,-.1,-.17,0,0,()=>g.beam(0,-.03,0,.03,.12,.2,0x43261a,.4,{b:.003}))})},false);desk.rotation.set(.36,PI,0,'YXZ');
 put(root,'trapdoor',p.trapdoor,0,22,scrapes,false);
 put(root,'rack',p.rack,0,26,coat);put(root,'china',[p.rack[0],.004,p.rack[2]+.12],0,14,chinaDust,false);
 const m=new Contact();m.add(p.mirror_table[0],.012,6.4,.95,2.1,0,.9);m.add(18.35,.006,9.2,1.7,1.9,0,-.28);m.add(9.6,.012,4.05,1,.8,0,.5);m.build(root);
 return (state,vision,time,dt=0,reading=null)=>{eye.material.uniforms.time.value=time;eye.material.uniforms.force.value=.05+.95*Math.max(vision,reading==='mirror_table'?.35:0);eye.visible=true};
}
// The lights of the voices. Each phial holds a handful that drift inside it. When
// it opens, they leave one behind the other, swing up to the dial and are gone.
const dial=[15,5.1,2.2],AIR=7;
function voices(root,list,at){
 const r=rnd(77),n=list.length*(AIR+1),base=new Float32Array(n*3),seed=new Float32Array(n*4),tone=new Float32Array(n*3),g=new T.BufferGeometry();
 list.forEach((p,i)=>{for(let j=0;j<=AIR;j++){const k=i*(AIR+1)+j;base.set([p.x,p.y+p.h*.36,p.z],k*3);seed.set([r(),j===AIR?-1:r(),p.order,p.q],k*4);tone.set(p.amber?amber:teal,k*3)}});
 g.setAttribute('position',new T.BufferAttribute(base,3));g.setAttribute('seed',new T.BufferAttribute(seed,4));g.setAttribute('tone',new T.BufferAttribute(tone,3));
 const u={time:{value:0},force:{value:0},freed:{value:0},goal:{value:new T.Vector3(dial[0]-at[0],dial[1]-at[1],dial[2]-at[2])}};
 const points=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time,freed,force;uniform vec3 goal;attribute vec4 seed;attribute vec3 tone;varying vec4 c;varying float soft;
  void main(){
   float big=step(seed.y,-.5),s=big>.5?.5:seed.y,q=seed.w,t=time*(.35+.5*seed.x)+seed.x*50.;
   vec3 p=position+vec3(sin(t+s*6.)*q*.6,(s-.45)*q*3.1+sin(t*.7)*.018,cos(t*.8)*q*.3)*(1.-big);
   // Leaving takes a third of the whole ending, each light a little after the last.
   float k=clamp((freed*1.02-seed.z*.62-(big>.5?0.:s*.05))/.33,0.,1.),up=k*k*(3.-2.*k),swing=sin(k*3.14159);
   vec3 way=mix(p,goal+vec3((seed.x-.5)*2.6,(s-.5)*2.6,-.2),up);
   way+=vec3(cos(seed.x*6.283+k*9.)*.42,.55+.5*seed.x,.95+sin(seed.x*6.283+k*9.)*.42)*swing;
   vec4 m=modelViewMatrix*vec4(way,1.);m.xyz*=1.-(q*1.25+.02)/max(.3,length(m.xyz));gl_Position=projectionMatrix*m;
   float flick=.72+.28*sin(time*(1.3+seed.x*2.)+seed.x*40.),out_=1.-smoothstep(.86,1.,k);
   soft=big;c=vec4(tone,(big>.5?.34:1.)*flick*out_*mix(force,1.5,smoothstep(0.,.08,k)));
   gl_PointSize=clamp((big>.5?170.:34.)*(1.+swing*.7)/max(.3,-m.z)*projectionMatrix[1][1]*.6,2.,big>.5?150.:44.);
  }`,
  fragmentShader:`varying vec4 c;varying float soft;void main(){float d=length(gl_PointCoord-.5)*2.,g=max(0.,1.-d);gl_FragColor=vec4(c.rgb*g*g+(1.-soft)*vec3(.9)*pow(g,7.),1.)*c.a;}`}));
 points.frustumCulled=false;points.name='voices';root.add(points);return u;
}
function tower(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'works',p.vial,0,26,wedge);
 const hold=put(root,'vial',p.vial,.1,20,g=>g.rotate(0,-.12,.01,0,.2,.3,()=>crackedPhial(g))),stir=lights(hold,14,24,`float t=time*(.3+.5*position.y)+position.x*40.;p=vec3(.012,.02,.055)+vec3(sin(t)*.032-position.y*.05,position.y*.15-.09,0.);a=.55+.45*sin(time*1.7+position.z*40.);`,
  `float s=max(0.,1.-d*2.);gl_FragColor=vec4(mix(vec3(.30,1.,.90),vec3(1.),pow(s,5.)),max(0.,a)*s*s*force);`,26);
 // The shelf: boards, phials, caps and glass on the floor, the last three never at once.
 const at=p.vials,list=rack(),shelf=new T.Group();shelf.position.set(...at);root.add(shelf);
 put(shelf,'shelf',[0,0,0],0,44,voiceShelf);
 const full=put(shelf,'phials',[0,0,0],0,44,g=>{for(const v of list)g.at(v.x,v.y,v.z,v.a,()=>phial(g,v.h,v.q,v.label))},false);
 const broken=put(shelf,'splinters',[0,0,0],0,30,g=>shatter(g,list),false);
 const one=new Prop();phialCap(one,1,1);const caps=new T.InstancedMesh(one.build('cap',null,false).geometry,one.material,list.length);caps.frustumCulled=false;caps.name='caps';shelf.add(caps);
 const spots=voices(shelf,list,at),glint=lights(shelf,26,30,'p=vec3((position.x-.5)*2.7,.03,.3+position.y*1.5);a=pow(max(0.,sin(time*(.5+position.z)+position.z*60.)),22.);',
  'float s=max(0.,1.-d*2.),x=max(0.,1.-abs(q.x*q.y)*300.);gl_FragColor=vec4(.55,1.,.95,a*(s*s*x+pow(s,6.))*force);',30);
 const m=new Contact();m.add(at[0],.012,at[2],2.75,.8,0,.9);m.build(root);
 const bench=put(root,'shards',p.shards,PI/2,12,splinters,false),hum=lights(bench,5,22,'p=vec3(-.09+(position.x-.5)*.05,.045,-.01+(position.y-.5)*.1);a=.5+.5*sin(time*2.3+position.z*30.);',`float s=max(0.,1.-d*2.);gl_FragColor=vec4(.3,1.,.9,a*s*s*force);`,24);
 const mat=new T.Matrix4(),quat=new T.Quaternion(),spin=new T.Euler(),pos=new T.Vector3(),size=new T.Vector3();let last=-1;
 const open=freed=>{
  // A cap jumps off, turns over once and falls behind its phial.
  if(freed===last)return;last=freed;list.forEach((v,i)=>{const k=clamp((freed*1.02-v.order*.62+.02)/.07),up=Math.sin(k*PI);pos.set(v.x+.045*k*(i%2?1:-1),v.y+.07*up-v.h*.82*k*k,v.z-v.q*1.3*k);
   spin.set(-k*2.4,v.a,k*1.1);mat.compose(pos,quat.setFromEuler(spin),size.set(v.q,v.h,v.q));caps.setMatrixAt(i,mat)});caps.instanceMatrix.needsUpdate=true;
 };
 let force=null;
 return (state,vision,time,dt=0,reading=null)=>{
  const flag=f=>state.flags.includes(f),closed=flag('case_04_closed'),back=flag('voices_returned'),smashed=world.smashed??(closed&&!back&&flag('felix_arrested')),freed=clamp(world.freed??(closed&&back?1:0));
  // Taking a thing comes before its text: it stays until the text is closed.
  hold.visible=reading==='vial'||reading==='phiole'||!has(state,'tower_vial');stir.u.time.value=time;stir.u.force.value=.75+.25*Math.max(vision,reading==='vial'?1:0);
  full.visible=caps.visible=!smashed;broken.visible=glint.p.visible=!!smashed;glint.u.time.value=time;glint.u.force.value=1;
  const want=(flag('case_04_showdown')?1:.3)+.35*vision;force=force===null?want:force+(want-force)*Math.min(1,dt*1.5);
  spots.time.value=time;spots.freed.value=freed;spots.force.value=smashed||freed>=1?0:force;shelf.getObjectByName('voices').visible=!smashed&&freed<1;open(freed);
  bench.visible=reading==='shards'||!flag('shards_found');hum.u.time.value=time;hum.u.force.value=.5+.5*vision;
 };
}
function square(world){const root=new T.Group();world.root.add(root);put(root,'playbill',places.playbill,0,30,g=>playbill(g),false);return()=>{}}
function main(world){const root=new T.Group();world.root.add(root);put(root,'wall',places.wall,0,16,signedBrick,false);return()=>{}}
export function buildTraces(world,material){
 const make={theater,uhrturm:tower,nordtor:square,gaskanaele:main}[world.id];return make?make(world):()=>{};
}
