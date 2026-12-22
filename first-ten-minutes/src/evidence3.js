import * as T from 'three';
import {Trace} from './clue-craft3.js';
import {Contact} from './clue-craft2.js';
import {lights} from './evidence2.js';
import {bootRack,roster,drawer,drawerSize,lockers,lockerDoor,robe,rookAt,hinge,lockPlate,eyeLines,bellFrame,notice,drownedCap,musicStand,bell,cradle,shroud,bellY} from './clue-models3.js';
import {has} from './case.js';
// Physical traces of the third case and the close-ups that show them. The
// positions belong to plans.js and nav.js.
// The text covers the right half of the picture, so the camera looks past the thing.
function shot(eye,at,fov,side=.42){
 const d=at.map((v,i)=>v-eye[i]),flat=Math.hypot(d[0],d[2]),off=Math.hypot(...d)*Math.tan(fov*Math.PI/360)*16/9*side;
 return [eye,[at[0]-d[2]/flat*off,at[1],at[2]+d[0]/flat*off],fov];
}
export const views={
 boots:shot([30.15,1.5,16.1],[30.47,.63,17.95],21),roster:shot([17.05,2.0,10.24],[16.93,.84,9.21],25),holt_desk:shot([27.42,1.98,11.15],[27.3,.78,12.24],25),locker:shot([25.15,1.6,16.05],[24.82,1.06,17.8],21),
 cell_sigil:shot([10.55,1.62,14.75],[9.2,1.45,14.4],17),bell:shot([34.75,1.75,15.5],[37.2,1.33,16.6],44),crane_note:shot([46.05,1.35,15.5],[46.3,.72,16.83],17),
 hymns:shot([6.5,1.75,14.1],[5.3,.86,15.4],36),ghost:shot([21.7,1.5,24.1],[21,.1,25.9],32)
};
const teal='vec3(.30,1.,.90)';
// Small things are only drawn near the camera. Each clue is one mesh.
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Trace(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
const step=(from,to,rate)=>from<to?Math.min(to,from+rate):Math.max(to,from-rate),smooth=k=>k*k*(3-2*k);
function station(world){
 const root=new T.Group(),PI=Math.PI;world.root.add(root);
 put(root,'boots',[30.45,0,18.07],PI,26,bootRack);
 put(root,'lockers',[25.1,0,18.04],PI,30,lockers);
 const bay=new T.Group();bay.position.set(25.1,0,18.04);bay.rotation.y=PI;root.add(bay);
 const door=put(bay,'locker_door',hinge,0,30,lockerDoor),linen=put(bay,'robe',[rookAt,1.011,0],0,20,robe,false);
 const book=put(root,'roster',[16.93,.849,9.21],-.05,14,g=>{roster(g);g.wear('leather',3,()=>g.beam(.075,-.0155,0,.37,.031,.3,0x4a2620,.4,{b:.004,edge:1.5}))},false),box=put(root,'drawer',[27.3,.71,12.47],PI,14,drawer,false);
 const plain=put(root,'lock',[9.143,1.45,14.4],PI/2,18,g=>lockPlate(g,false),false),cut=put(root,'cell_sigil',[9.143,1.45,14.4],PI/2,18,g=>lockPlate(g,true),false);
 const glow=new T.LineSegments(eyeLines(),new T.LineBasicMaterial({color:new T.Color(.5,2.2,1.9),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.position.z=.0135;glow.scale.setScalar(2);cut.add(glow);
 const m=new Contact();m.add(30.45,.012,18.05,1.75,.95,0,.9);m.add(25.1,.012,18,2.4,1.1,0,.95);m.build(root);
 const page=new Contact();page.add(16.93,.8185,9.21,.66,.47,-.05,.85);page.add(17.255,.8185,9.09,.12,.12,0,.8);const page_=page.build(root);
 let open=null,out=0;
 return (state,vision,time,dt=0,reading=null)=>{
  const now=state.flags.includes('briefed_03'),want=has(state,'rook_locker')||reading==='locker'?1:0;
  open=open===null?want:step(open,want,dt/.8);door.rotation.y=1.95*smooth(open);linen.visible=open>0;
  out=step(out,reading==='holt_desk'?1:0,dt/.55);box.position.z=12.475-drawerSize[2]*(.03-.95*(1-smooth(out)));
  book.visible=page_.visible=now;const seen=now&&(vision>.3||has(state,'cell_sigil')||reading==='cell_sigil');cut.visible=seen;plain.visible=!seen;glow.material.opacity=vision*(.7+.3*Math.sin(time*2.1));
 };
}
function chapel(world){
 const root=new T.Group(),at=[37.2,0,16.6];world.root.add(root);
 const old=put(root,'bell_empty',at,-Math.PI/2,40,g=>bellFrame(g,false)),sawn=put(root,'bell',at,-Math.PI/2,40,g=>bellFrame(g,true));
 const m=new Contact();m.add(37.2,.012,16.6,1.3,2.5,0,.75);m.build(root);
 return state=>{const cut=state.flags.includes('briefed_03');old.visible=!cut;sawn.visible=cut};
}
function harbour(world){
 const root=new T.Group();world.root.add(root);
 put(root,'crane_note',[46.3,.88,16.825],Math.PI,16,notice,false);
 const cold=new T.Group();cold.position.set(21,.012,25.9);root.add(cold);put(cold,'ghost',[0,0,0],2.6,16,drownedCap,false);
 const rime=new Contact();rime.add(0,-.004,0,1.5,1.3,.4,-.5);rime.add(.02,.0005,0,.36,.36,0,.7);rime.build(cold);
 const breath=lights(cold,16,520,`float t=fract(position.z+time*(.06+.05*position.y)),b=position.x*6.283+t*1.6;
   p=vec3(sin(b)*(.1+.34*t),.03+t*(.5+.9*position.y),cos(b)*(.1+.3*t));a=sin(t*3.14159)*(.55+.45*sin(time*.9+position.y*40.));`,
  `gl_FragColor=vec4(${teal},max(0.,a)*force*.11*pow(max(0.,1.-d*2.),1.6));`,260);
 return (state,vision,time,dt=0,reading=null)=>{
  cold.visible=state.quests.drowned==='active';breath.u.time.value=time;breath.u.force.value=.22+.78*Math.max(vision,reading==='ghost'?1:0);
 };
}
function hall(world){
 const root=new T.Group();world.root.add(root);
 put(root,'hymns',[5.3,0,15.4],2.35,24,musicStand);
 const at=[19.4,0,4.9],frame=put(root,'cradle',at,-.12,40,cradle),bronze=put(root,'bell',[19.4,bellY,4.9],-.12,40,bell),over=put(root,'cloth',[19.4,bellY,4.9],-.12,40,g=>shroud(g,false)),down=put(root,'cloth_down',[19.4,.012,5.0],.3,30,g=>shroud(g,true));
 const m=new Contact();m.add(5.3,.012,15.4,.85,.85,0,.7);m.add(19.4,.012,4.9,1.75,1.35,-.12,.85);m.build(root);
 return state=>{const gone=!!world.gone||state.flags.includes('case_03_closed');bronze.visible=over.visible=!gone;down.visible=gone;frame.visible=true};
}
export function buildTraces(world,material){
 const make={revier:station,ebba:chapel,docks:harbour,warehouse:hall}[world.id];return make?make(world):()=>{};
}
