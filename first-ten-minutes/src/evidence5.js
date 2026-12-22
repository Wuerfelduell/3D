import * as T from 'three';
import {Find} from './clue-craft5.js';
import {Contact} from './clue-craft2.js';
import {lights} from './evidence2.js';
import {shot} from './evidence3.js';
import {mould,ledger,tins,diary,choirList,toys,washing,poles,sheets,lineSize,easel,lapBox,sweepKit} from './clue-models5.js';
// Physical traces of the fifth case and the close-ups that show them. The
// positions belong to plans5.js and CASE5.md.
const PI=Math.PI;
export const places={mould:[17.2,-1.1,8.3],ledger:[28.7,.95,8.4],tin:[3.2,0,10.6],diary:[8.3,.8,5.62],choir_list:[4.7,1.05,3.32],toys:[15.5,1.1,3.24],tub:[35.75,0,29.35],line:[37,0,31],easel:[33.9,0,13.7],lap:[20.44,.6,6.13],sweep:[15.25,0,13.8]};
export const views={
 mould:shot([17.6,2.05,12.6],[17.2,-.2,8.3],40),ledger:shot([28.75,2.3,9.95],[28.7,.96,8.42],21),tin:shot([6.1,1.8,10.8],[3.25,.5,10.5],42),
 diary:shot([8.35,2.05,6.95],[8.34,.81,5.6],20,.5),choir_list:shot([4.75,2.3,4.65],[4.7,1.06,3.33],18),toys:shot([15.55,1.62,5.6],[15.5,1.24,3.24],24),
 glocke5:shot([13.3,1.7,10.4],[13,1.95,4.9],44)
};
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Find(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
const mote=`float s=max(0.,1.-d*2.);gl_FragColor=vec4(vec3(.30,1.,.90)*s*s+vec3(.7)*pow(s,6.),max(0.,a)*force);`;
function foundry(world){
 const root=new T.Group(),p=places;world.root.add(root);
 const form=put(root,'mould',p.mould,0,40,mould);put(root,'ledger',p.ledger,0,16,ledger,false);put(root,'tin',p.tin,PI/2,30,tins);
 const m=new Contact();m.add(17.2,-1.09,8.5,3.3,2.6,0,.7);m.add(28.7,.9515,8.4,.62,.46,0,.75);m.add(3.15,.012,10.65,.95,2.3,0,.9);m.build(root);
 // The clay remembers the notes: they rise from it when you look with the lantern.
 const notes=lights(form,26,40,`float t=fract(position.z+time*(.04+.05*position.y)),b=2.1+position.x*2.1;p=vec3(sin(b)*(.92-.55*t),.25+t*1.9,cos(b)*(.92-.55*t)+.05);p.x+=.03*sin(time+position.y*30.);a=sin(t*3.14159)*(.6+.4*sin(time*1.4+position.y*40.));`,mote,34);
 return (state,vision,time,dt=0,reading=null)=>{notes.u.time.value=time;notes.u.force.value=.12+.88*Math.max(vision,reading==='mould'?.45:0)};
}
function house(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'diary',p.diary,0,14,diary,false);put(root,'choir_list',p.choir_list,0,14,choirList,false);put(root,'toys',p.toys,0,18,toys,false);
 const m=new Contact();m.add(p.diary[0],.8015,p.diary[2],.44,.35,0,.75);m.add(p.choir_list[0],1.0515,p.choir_list[2],.62,.4,0,.6);
 // Grey dust on the shelf, and the round spot where the music box stood.
 m.add(15.55,1.1012,3.25,1.9,.46,0,-.85);m.add(15.55,1.1018,3.25,.26,.26,0,.85);m.add(15.2,1.102,3.25,.2,.26,0,.7);m.build(root);
 // Lilian's echo holds the box that is missing on the shelf. box(k) shows it with her.
 const g=new Find(),ghost=new T.ShaderMaterial({uniforms:{force:{value:0},time:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform float force,time;varying vec3 n,e;void main(){float r=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.36,.95,.92)*(.16+.9*r*r)*(.88+.12*sin(time*2.3))*force,1.);}'});
 lapBox(g);const lap=new T.Mesh(g.build('lap',null,false).geometry,ghost);lap.name='lap';lap.position.set(...p.lap);lap.rotation.y=-.9;lap.visible=false;root.add(lap);world.box=k=>{ghost.uniforms.force.value=k;lap.visible=k>.02};
 return (state,vision,time)=>{ghost.uniforms.time.value=time};
}
function harbour(world){
 const root=new T.Group(),p=places;world.root.add(root);put(root,'sweep',p.sweep,.6,30,sweepKit);
 const m=new Contact();m.add(p.sweep[0],.012,p.sweep[2],1.0,.7,-.6,.75);m.build(root);
 return state=>{root.visible=state.quests.case_05==='active'};
}
function lane(world){
 // Only there while this case runs: Martha's washing and what Emil has painted.
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'washing',p.tub,.5,36,washing);put(root,'poles',p.line,0,46,poles);put(root,'easel',p.easel,PI+.35,36,easel);
 const hang=new T.Group();hang.position.set(p.line[0],lineSize[1],p.line[2]);root.add(hang);put(hang,'sheets',[0,0,0],0,46,sheets);
 const m=new Contact();m.add(...p.tub.map((v,i)=>i===1?.012:v),1,1,0,.8);m.add(p.easel[0],.012,p.easel[2],.8,.7,0,.6);m.build(root);
 return (state,vision,time)=>{root.visible=state.flags.includes('briefed_05')&&!state.flags.includes('case_05_closed');hang.rotation.x=.045*Math.sin(time*.9)+.025*Math.sin(time*2.3+1)};
}
export function buildTraces(world,material){
 const make={giesserei:foundry,haus_vey:house,ashgrove:lane,docks:harbour}[world.id];return make?make(world):()=>{};
}
