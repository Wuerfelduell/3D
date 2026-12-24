import * as T from 'three';
import {Carve,PI,TAU,rnd,canvas,clamp} from './carve.js';
import {createActor} from './cast.js';
import {buildStation} from './station.js';
import {buildYard} from './yard.js';
import {buildEbba} from './ebba.js';
import {buildCrypt} from './crypt.js';
import {buildDocks} from './docks.js';
import {buildWarehouse} from './warehouse.js';
import {plans,choirStands,choirKneels,rookSits} from './plans.js';
import {buildTraces,views} from './evidence2.js';
import {buildTraces as buildTraces3,views as views3} from './evidence3.js';
import {createWarden,createChoir} from './warden.js';
import {createHound} from './hound.js';
import {places,solids,Walk,delta,reach,nearby} from './nav.js';
import {lens,own} from './lens.js';
import {has,meets} from './case.js';
import {buildEvidence} from './evidence.js';
import {Mold} from './clue-craft.js';
import {seal} from './clue-models.js';
import * as four from './scene4.js';
import * as five from './scene5.js';
import * as six from './scene6.js';
import * as seven from './scene7.js';
import * as nine from './scene9.js';
import * as side from './scene-side.js';
const {sin,cos,hypot,abs,min,max}=Math;
const smooth=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
const vector=()=>new T.Vector3(),v=vector(),anchor=vector(),probe=vector(),offset=vector(),look=vector();
// Later cases bring their places, close-ups and figures in a file of their own.
const later=[four,five,six,seven,nine,side],every=k=>Object.assign({},...later.map(x=>x[k]));
const closeups={
 lamp_bridge:[[42.1,2.75,12.35],[43.63,3.32,14.43],33],seal:[[39.02,1.18,11.02],[39.64,.33,12.36],44],
 pole:[[49.32,1.26,27.49],[50.85,0.03,25.99],31],scratches:[[33.37,1.4,25.91],[33.97,0.03,24.47],31],
 bottle:[[47.72,1.12,10.58],[47.71,0.05,9.13],23],prints:[[43.9,1.95,26.9],[45.75,.3,31.6],50],
 coat:[[51.5,1.5,30.35],[50.72,1.13,32.42],44],coins:[[27.2,1.11,13.41],[28.32,-0.02,12.10],31],
 ...views,...views3,...every('views')
};
const endings={c1_good:[[47.3,1.55,28.9],[48.2,1.18,32],44],c1_half:[[46.1,1.62,27.6],[48.6,1.45,33],48],c1_drowned:[[38.2,1.7,10.6],[43.4,2.5,16.8],47],
 c2_perfect:[[37.3,1.62,36.2],[34.7,1.36,32.07],40],c2_good:[[37.3,1.62,36.2],[34.7,1.36,32.07],40],c2_runaway:[[33.5,1.5,24.6],[32.75,1.25,18.6],42],c2_anselm:[[31.2,1.75,16.6],[33.9,1.3,6],48],
 c3_perfect:[[20.1,1.5,10.4],[20.2,.98,4.9],42],c3_good:[[20.1,1.5,10.4],[20.2,.98,4.9],42],c3_holt:[[26.3,1.62,13.6],[28.75,1.36,11.5],40],...every('endings')};
// Before and after a fight: the foe waits, or you come to again.
const gates={hound:[[57.9,1.05,12],[62.56,1.02,10.19],44],houndwon:[[53.9,1.72,12.9],[62,1.3,10.2],48],houndlost:[[53.9,1.72,12.9],[62,1.3,10.2],48],warden:[[14.7,1.85,18.6],[12.7,1.35,10.4],50],wardenlost:[[31.1,1.72,14.9],[35.3,1.05,9.9],48],
 zealots:[[17.4,1.75,17.6],[16.7,1.3,11.4],48],zealotswon:[[5,1.5,17.2],[7.76,1.2,13.03],52],rook:[[15.934,1.62,9.525],[13.234,1.36,5.925],42],rookwon:[[11.996,1.62,8.85],[8.996,.86,5.45],44],
 zealotslost:[[30.7,1.3,11.4],[27.7,1.5,9.9],46],rooklost:[[30.7,1.3,11.4],[27.7,1.5,9.9],46],...every('gates')};
// Where the drowned docker rises at the end of the pier, and how you see him.
const den=[60.4,.006,10.2],risen=[21.1,.1,26.7],pier=[[20.1,1.62,22.7],[20.0,1.05,26.9],42];


const facings={down:0,up:PI,left:-PI/2,right:PI/2};
const builders={ebba:buildEbba,crypt:buildCrypt,docks:buildDocks,warehouse:buildWarehouse,...every('builders')};
// People who don't stand.
const poses={hester_awake:'sit',...every('poses')};
function contact(){
 const map=canvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'rgba(9,6,9,.78)');g.addColorStop(.37,'rgba(8,6,8,.50)');g.addColorStop(1,'rgba(8,6,8,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const shadow=new T.Mesh(new T.PlaneGeometry(1.46,1.08),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shadow.rotation.x=-PI/2;shadow.position.y=.018;return shadow;
}
function sigil(street,mat){
 const mark=new T.Group();street.root.add(mark);
 const ink=0x5effe0;
 const g=new Mold();g.at(0,.028,0,-.72,seal);
 const stone=g.build('seal',mark,false);
 const eye=new T.Group();mark.add(eye);
 const a=new Carve();
 a.ring(0,0,0,.287,.007,ink,2.4,48);a.ring(0,0,0,.263,.004,ink,2.92,44);
 for(let i=0;i<32;i++){
  const t=i*TAU/32,r=i%4?.319:.374;
  a.rod([.29*sin(t),.29*cos(t),0],[r*sin(t),r*cos(t),0],.004,ink,2.68,5,.002);
 }
 a.ring(0,0,0,.216,.008,ink,3.54,39,0,TAU,.111);
 a.ring(0,0,0,.075,.009,ink,3.14,25);
 a.ball(0,0,0,.038,0xd3fff5,4.56,10);
 for(let d of [-1,1])a.line([[0,.097*d,0],[.025,.185*d,0],[0,.277*d,0],[-.025,.185*d,0],[0,.097*d,0]],.006,ink,3);
 a.make(mat,eye,false);
 const t=new Carve();
 for(let k=0;k<3;k++)t.ring(0,0,.012,.159+.038*k,.004,ink,2.86,32);
 const circle=t.make(mat,mark,false);circle.rotation.x=-PI*.5;circle.position.y=.021;
 const flecks=new Float32Array(126*3),random=rnd(4771);
 for(let i=0;i<flecks.length;i++)flecks[i]=random();
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(flecks,3));
 const u={time:{value:0},sight:{value:0}};
 const sparks=new T.Points(geo,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time,sight;varying float a;void main(){
    float t=position.x*42.+time*.69,phase=fract(position.z+time*.24);
    vec3 loc=vec3(sin(t),0.,cos(t))*(.29+position.y*.29*(1.-phase));loc.y=.051+phase*1.13;
    if(position.y<.53){loc=vec3(4.,0.,2.)+vec3(sin(t),0.,cos(t))*(.35+position.y*.92);loc.y=.08+(1.-phase)*3.95;}
    vec4 p=modelViewMatrix*vec4(loc,1.);gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(13./max(.7,-p.z),1.,4.);
    a=sin(phase*3.141593)*(position.y<.53?.75:sight);
  }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.49,1.,1.,a*(1.-smoothstep(.0,.5,distance(gl_PointCoord,vec2(.5)))));}`
 }));
 sparks.frustumCulled=false;mark.add(sparks);mark.position.set(40,.032,12);
 const wash=new T.Mesh(new T.PlaneGeometry(2.42,2.42),new T.MeshBasicMaterial({map:canvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#a5fff0');g.addColorStop(.42,'#146e72');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,128,128);
 }),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 wash.rotation.x=-PI/2;wash.position.y=.034;mark.add(wash);
 return (time,vision,found,camera)=>{
  u.time.value=time;u.sight.value=vision;
  stone.visible=found||vision>.045;eye.visible=vision>.024;wash.visible=circle.visible=eye.visible;
  eye.position.y=.634+.049*sin(time*2.7);eye.scale.setScalar(vision*(1+.049*Math.sin(time*2.46)));
  eye.quaternion.copy(camera.quaternion);wash.material.opacity=vision*(.42+.091*sin(time*6));
 };
}
export class Stage{
 constructor(view,sound){
  this.view=view;this.sound=sound;
  this.hero=createActor('player');this.hero.root.add(contact());view.setHero(this.hero);
  // Opponents of later cases: rivals[kind] is the list of figures for that fight.
  this.rivals={};
  this.at=this.hero.root.position;this.actors={};this.works={};this.yaw=PI/2;this.pitch=.189;this.zoom=1;
  this.stride=0;this.speed=0;this.walkStride=0;this.vision=0;this.clock=0;
  this.eye=vector();this.aim=vector();this.camGoal=vector();this.gazeGoal=vector();this.shot='';
  this.camera=view.camera;this.pace=vector();this.range=3.68;this.route=null;this.lastInteraction=0;
  this.hero.root.rotation.y=this.yaw;this.settle();
 }
 // The soft shadow under everyone's feet, for figures that later cases add.
 shade(root){root.add(contact());return root}
 // Forget every motion that is still running.
 settle(){this.pace.set(0,0,0);this.speed=this.cruise=this.spin=this.turning=this.tilting=0;this.want=this.hero.root.rotation.y;this.looked=-9;this.walkStride=Math.floor(this.hero.step/PI)}
 get active(){return this.view.world}
 // Builds a place, or finishes one that prepare() has begun.
 setup(id){
  const w=this.view.worlds[id];if(w?.ready)return w;
  const work=this.works[id]??=this.make(id);let r;do r=work.next();while(!r.done);
  return this.view.worlds[id];
 }
 knows(id){return !!builders[id]||['ashgrove','revier','yard'].includes(id)}
 // One more piece of a place that is needed soon. True once it stands.
 prepare(id){return !!this.view.worlds[id]?.ready||(this.works[id]??=this.make(id)).next().done}
 *make(id){
  const view=this.view;
  let w=view.worlds[id];
  if(id==='ashgrove'){
   w=view.street();this.glyph=sigil(w,view.material);this.traces=null;
  }else if(id==='revier'){
   w=buildStation.steps?yield*buildStation.steps():buildStation();yield;w.id=id;w.room=true;w.shades=w.blocks.slice();view.add(w);
  }else if(plans[id]){
   const {steps}=builders[id];w=steps?yield*steps(view.material):builders[id](view.material);yield;w.id=id;w.shades??=w.blocks.slice();view.add(w);
  }else{
   w=buildYard(view.material);yield;view.add(w);w.ready=true;return;
  }
  w.blocks=solids(id,w.blocks);w.walk=new Walk(w.blocks,!!w.room,plans[id]?.bounds,[...own[id]||[],...lens[id]||[]]);w.step=plans[id]?.step;
  w.places=places(id);w.npcs=[];
  for(const a of w.places)if(a.npc){
   const actor=this.actors[a.id]=createActor(a.figure||a.id);a.actor=actor;
   actor.root.position.set(a.x,0,a.z);
   actor.root.rotation.y=facings[a.facing]||0;a.home=actor.root.rotation.y;
   a.pose=poses[a.id];
   actor.root.add(contact());w.root.add(actor.root);w.npcs.push(a);
   actor.update(0,{time:0,action:'idle',speed:0,look:0,stride:0});yield;
  }
  if(id==='ashgrove'){
   this.traces=buildEvidence(w,view.material);
   this.elias=createActor('elias');this.elias.root.add(contact());this.elias.root.visible=false;w.root.add(this.elias.root);
  }
  yield;const traces=[];if(id==='ebba'||id==='crypt')traces.push(buildTraces(w,view.material));
  if(id==='revier'||id==='ebba'||id==='docks'||id==='warehouse')traces.push(buildTraces3(w,view.material));
  for(const x of later){const f=x.traces(id,w,view.material);if(f){traces.push(f);yield}}
  if(traces.length)w.traces=(...a)=>{for(const f of traces)f(...a)};
  yield;
  if(id==='crypt'){
   const [x,z]=plans.crypt.at.warden,h=this.warden=createWarden();h.root.position.set(x,.006,z);w.root.add(h.root);this.choir=createChoir(w.root);view.adopt(w.root);
  }
  if(id==='ebba'){
   // Hester as she wakes again, for the good endings.
   const h=this.awake=createActor('hester_awake');h.root.add(contact());h.root.position.set(33.4,0,32.5);h.root.visible=false;w.root.add(h.root);view.adopt(h.root);
  }
  if(id==='warehouse'){
   // The two of the choir, and Price as he comes in with the light.
   const add=k=>{const a=createActor(k);a.root.add(contact());w.root.add(a.root);a.update(0,{time:0,action:'idle',speed:0,look:0,stride:0});return a};
   this.pair=['zealot_a','zealot_b'].map(add);this.late=add('price_lamp');this.late.root.visible=false;this.flame=1;
  }
  if(id==='docks'){
   const n=this.nate=createActor('nate');n.root.position.set(...risen);n.root.rotation.y=PI;n.root.visible=false;this.misty=0;w.root.add(n.root);
  }
  yield;for(const x of later){x.setup(this,id,w);yield}
  w.ready=true;
 }
 // Who is in the street right now. Nobody vanishes in the middle of a talk.
 cast(s,keep=null){
  for(const w of Object.values(this.view.worlds))if(w.npcs)for(const a of w.npcs){
   const here=a.id===keep||meets(s,a.visible_if);a.actor.root.visible=here;
   if(here)w.walk.away.delete(a.id);else w.walk.away.add(a.id);
  }
  this.lair(s);
  const hall=this.view.worlds.warehouse;
  if(hall?.ready){
   const [down,beaten,over]=['zealots_defeated','rook_defeated','case_03_closed'].map(f=>s.flags.includes(f)),{away}=hall.walk,rook=this.actors.rook_final,a=hall.places.find(p=>p.id==='rook_final');
   this.pair.forEach(({root},i)=>{const [x,z]=(down?choirKneels:choirStands)[i];root.position.set(x,0,z);root.rotation.y=down?(i?-1:1)*1.25:0;root.visible=!over});
   away[down?'add':'delete']('choir');away[down&&!over?'delete':'add']('kneeling');
   [a.x,a.z]=beaten?rookSits:plans.warehouse.at.rook_final;a.pose=beaten?'sit':undefined;rook.root.position.set(a.x,0,a.z);rook.cap?.(0);if(beaten)away.add('rook_final');
   this.out=over?-9:keep==='vey'?this.out??null:null;hall.gone=over;this.late.root.visible=false;
  }
  const crypt=this.view.worlds.crypt;if(crypt?.ready)crypt.walk.away[s.flags.includes('warden_defeated')?'add':'delete']('warden');
  for(const x of later)x.cast(this,s,keep);
 }
 hide(id){this.actors[id].root.visible=false}
 // Once Greta has spoken of the howling, the hound waits beyond the barrier.
 lair(s){
  const lane=this.view.worlds.ashgrove,out=s.quests.fog_hound==='active'&&!s.flags.includes('hound_defeated');
  if(out&&lane?.places&&!this.beast){
   const h=this.beast=createHound();h.root.position.set(...den);h.root.rotation.y=-1.42;h.root.visible=false;h.veil=1.2;lane.root.add(h.root);this.view.ahead(h.root);
  }else if(!out&&this.beast){this.beast.root.removeFromParent();this.beast.dispose();this.beast=null}
  // The fight brings its own.
  if(this.beast)this.beast.root.visible=false;
 }
 // From afar only his eyes, and he peels out of the fog when you face him.
 prowl(dt,t,mode,p){
  const h=this.beast,met=mode==='hound',d=hypot(p.x-den[0],p.z-den[2]);h.root.visible=met||mode==='play'&&d<17;if(!h.root.visible){h.veil=1.2;return}
  h.veil=this.snap&&!met?.86:smooth(h.veil,met?0:.86,met?1.5:3,dt);
  h.update(this.snap?0:dt,{kind:met?'snap':'',wind:met?.42+.16*sin(t*.8):0,strike:0,speed:0,stride:0,time:t,look:clamp(delta(h.root.rotation.y,Math.atan2(p.x-den[0],p.z-den[2])),-.6,.6),hidden:h.veil,rage:0,hurt:0});
 }
 // Miriam lifts her hand: every candle goes out, and in the dark she is gone.
 snuff(){this.out??=this.clock+1.4}
 // What Price finds when he comes in: Rook in irons, and the frame of the bell.
 arrest(bell){
  const w=this.view.worlds.warehouse,rook=this.actors.rook_final,{late}=this;
  w.gone=!bell;this.out=-9;for(const a of this.pair)a.root.visible=false;
  rook.root.visible=late.root.visible=true;rook.root.position.set(18.15,0,6);rook.root.rotation.y=.35;late.root.position.set(17.35,0,5.7);late.root.rotation.y=.7;
  w.places.find(p=>p.id==='rook_final').pose=undefined;
 }
 // Hester on the steps of the ruin, as Ivy finds her.
 lost(here){
  const w=this.view.worlds.ebba;if(!w)return;
  if(here&&!this.found){const h=this.found=createActor('hester');h.root.add(contact());h.root.position.set(32.1,0,20.4);h.root.rotation.y=.18;w.root.add(h.root);this.view.adopt(h.root)}
  if(this.found)this.found.root.visible=here;
 }
 set(id,x,z,yaw,snap=true){
  this.lost(false);
  const w=this.setup(id);
  this.view.show(w);this.view.scene.add(this.hero.root);this.hero.root.visible=true;
  this.at.set(x,0,z);this.yaw=yaw;this.pitch=w.room?.18:.139;this.hero.root.rotation.y=yaw;
  this.snap=snap;this.settle();this.route=this.peek=this.peeked=this.near=null;this.shot='';this.vision=0;
  if(!w.walk.valid(x,z)){
   for(let r=.08;r<2;r+=.12)for(let k=0;k<16;k++){
    const u=x+r*sin(k*PI/8),v=z+r*cos(k*PI/8);if(w.walk.valid(u,v)){this.at.set(u,0,v);return}
   }
  }
 }
 point(id){return this.active?.places?.find(p=>p.id===id)}
 prompt(s,seer,target){return this.near=nearby(s,this.active,this.at,seer,this.yaw,target)}
 assist(id){
  const a=this.point(id);if(!a)return false;
  const pts=this.active.walk.route(this.at,a);if(!pts)return false;
  this.route={a,pts};return true;
 }
 // Standing before someone, the view swings a little aside, so that he is not hidden behind the hero's back.
 aside(a,ease=3.6){
  const p=this.at,to=Math.atan2(a.x-p.x,a.z-p.z),range=this.active.room?3.364:3.766;let best=-9,free=0;
  const look=turn=>{
   const b=to+turn;free=this.active.walk.ray(p.x,1.22,p.z,-sin(b)*.985*range-.415*cos(b),.17*range,-cos(b)*.985*range+.415*sin(b),null,.165);const score=min(free,.85)-(turn<0?.12:0)-.06*max(0,abs(turn)-.66);
   if(score>best){best=score;this.peek=b}
  };
  (a.pose==='cell'?[.8,-.8]:[.46,-.66]).forEach(look);
  // With a wall behind him on both sides, he is seen more from the side instead of from inside his hat.
  if(best<.55)for(const k of [.9,1.3,1.7,2.1])[k,-k].forEach(look);
  this.peeked=a.id;this.ease=ease;
 }
 rotate(dx,dy){
  this.route=this.peek=null;this.looked=this.clock;this.yaw-=dx*.0046;this.pitch=clamp(this.pitch+dy*.004,-.51,1.006);
 }
 step(dt,keys){
  const p=this.at,walk=this.active.walk,room=this.active.room;
  let f=+keys.has('KeyW')-keys.has('KeyS'),s=+keys.has('KeyD')-keys.has('KeyA');
  const turn=+keys.has('ArrowLeft')-keys.has('ArrowRight'),tilt=+keys.has('ArrowDown')-keys.has('ArrowUp');
  if(f||s||turn||tilt)this.route=this.peek=null;
  if(f||s||this.route)this.halt=this.clock;
  if(this.near?.id!==this.peeked&&!this.route&&this.peek==null)this.peeked=null;
  if(this.near?.npc&&!this.peeked&&this.peek==null&&this.clock-(this.halt||0)>.45&&this.clock-this.looked>1.1&&abs(delta(this.yaw,Math.atan2(this.near.x-p.x,this.near.z-p.z)))<.32)this.aside(this.near,2);
  if(this.peek!=null)this.yaw+=delta(this.yaw,this.peek)*(1-Math.exp(-this.ease*dt));
  this.turning=smooth(this.turning,turn*2.54,13,dt);this.tilting=smooth(this.tilting,tilt*1.21,13,dt);
  // Walking sideways, the view swings round by itself unless the player is looking about.
  const swing=s&&f>=0&&!turn&&this.clock-this.looked>1.1?-s*.62:0;this.swing=smooth(this.swing||0,swing,3,dt);
  this.yaw+=(this.turning+this.swing)*dt;this.pitch=clamp(this.pitch+this.tilting*dt,-.51,1.006);
  const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');
  let dx=f*sin(this.yaw)-s*cos(this.yaw),dz=f*cos(this.yaw)+s*sin(this.yaw);
  const pace=(sprint?1.66:1)*(room?2.206:2.796);
  let speed=hypot(dx,dz)>.01?pace:0,arrival;
  if(this.route){
   const {pts,a}=this.route;
   while(pts.length&&reach(p,pts[0])<.122)pts.shift();
   if(pts.length){
    dx=pts[0].x-p.x;dz=pts[0].z-p.z;
    const left=hypot(dx,dz);speed=min(room?2.944:4.021,pts.length>1?9:1.3+left*3.6);
    this.yaw+=delta(this.yaw,Math.atan2(dx,dz))*(1-Math.exp(-5.4*dt));
    this.pitch=smooth(this.pitch,.169,5,dt);
   }else{
    arrival=a;this.route=null;speed=0;
    this.pace.set(0,0,0);this.want=Math.atan2(a.x-p.x,a.z-p.z);this.spin=this.cruise=0;this.aside(a);
   }
  }
  const len=hypot(dx,dz)||1,ox=p.x,oz=p.z,rot=this.hero.root.rotation;
  // The body turns with weight, and only strides out once it faces the way.
  if(speed>.019)this.want=Math.atan2(dx,dz);
  for(let left=min(dt,.1);left>1e-5;left-=.0125){const h=min(left,.0125);this.spin+=(delta(rot.y,this.want)*330-this.spin*33)*h;rot.y+=this.spin*h}
  const grip=clamp(.12+.95*(cos(delta(rot.y,this.want))+.12),.12,1);
  if(this.route){
   this.cruise=smooth(this.cruise,speed*grip,9,dt);const go=min(this.cruise,len/dt);this.pace.set(dx/len*go,0,dz/len*go);
  }else{
   this.pace.lerp(v.set(dx/len*speed*grip,0,dz/len*speed*grip),1-Math.exp(-dt*(speed?18-8*grip:12)));
   if(!speed&&this.pace.lengthSq()<.0009)this.pace.set(0,0,0);this.cruise=this.pace.length();
  }
  walk.move(p,this.pace.x*dt,this.pace.z*dt);
  const moved=hypot(p.x-ox,p.z-oz);
  this.speed=smooth(this.speed,min(1,moved/dt/4.008),18,dt);
  this.stride+=moved*(this.speed>.74?3.84:4.559);
  // The figure counts its own steps, also the last one of a stop or a turn.
  const foot=Math.floor(this.hero.step/PI);
  if(foot!==this.walkStride&&(moved>.001||this.speed>.01||abs(this.spin)>.3)){
   this.sound.foot(this.active.step?.(p.x,p.z)||(room?'wood':'stone'),this.speed);this.walkStride=foot;
   this.view.ground.step(p.x,p.z,this.clock);
  }
  return arrival;
 }
 // What someone says now, as phrases with their length in seconds, so that
 // mouth, hands and pauses keep to the words. Told parts in between don't count.
 speak(id,text){
  const quotes=text.match(/[„»“"][^„»“”«"]+[“”«"]/g),words=quotes?quotes.join(' '):text,phrases=[];
  for(const part of words.split(/(?<=[.!?…][“”«"]?)\s+/)){
   const time=max(.5,part.length/15)+.5,last=phrases.at(-1),asks=/\?[“”«"]?$/.test(part);
   if(last&&last.time<2.1){last.time+=time;last.asks=asks}
   else for(let n=Math.ceil(time/5.6),i=n;i--;)phrases.push({time:time/n,asks:asks&&!i});
  }
  this.line={id,age:0,phrases,lasts:phrases.reduce((n,q)=>n+q.time,0)};
 }
 // Select a clear side of the speaker before cutting in, then hold the axis.
 dialogueShot(id){
  const a=this.point(id);if(!a)return;
  const hero=this.at,ob=a.actor.root,eye=this.camGoal;
  let az=Math.atan2(hero.x-a.x,hero.z-a.z);
  if(id==='marlowe'||id==='holt'||id==='pimm')az=clamp(az,-1.05,1.05);
  if(id==='barnaby')az=PI*.5;
  const seated=a.pose==='sit'||a.pose==='bound'||a.pose==='cell'&&id!=='zelle_vey';
  if(seated)az=a.home+clamp(delta(a.home,az),-.85,.85);
  // Through the arch of a cell there is only the way straight in. The bars are left out of the picture.
  const cell=a.pose==='cell';if(cell)az=clamp(az,-.12,.12);
  let best=-1e9,bestView,choice=az;
  for(let offset of cell?[-.3,.3]:[-.42,.42,-.22,.22,0,-.96,.96,-1.34,1.34]){
   const b=az+offset,d=cell?2.6:2.44;
   const ex=sin(b)*d,ez=cos(b)*d;
   let t=cell?1:this.active.walk.ray(a.x,1.48,a.z,ex,.07,ez,id);
   const dot=sin(b)*(hero.x-a.x)+cos(b)*(hero.z-a.z);
   const h=Math.abs(cos(b)*(hero.x-a.x)-sin(b)*(hero.z-a.z));
   // A lamp on a desk is no wall, but it would fill the picture.
   const glare=this.active.lamps.some(([x,y,z])=>{const f=clamp((x-a.x)*sin(b)+(z-a.z)*cos(b),0,t*d);return y<1.75&&f>.9&&hypot(x-a.x-sin(b)*f,z-a.z-cos(b)*f)<.62});
   const score=3.014*t-.75*abs(offset+.22)-(dot>0&&dot<t*d+.2&&h<.513?4:0)-(glare?1.6:0);
   if(score>best){best=score;bestView=[a.x+ex*t,1.585,a.z+ez*t];choice=b}
  }
  // Interview composition reserves the right side for the text column.
  const wide=innerWidth/innerHeight>1.16,small=(a.figure||id)==='kit',low=seated;this.talkFov=wide?31:53;
  eye.set(...bestView);if(wide)eye.y=low?1.34:small?1.42:1.56;if(low)eye.y=min(eye.y,1.4);const side=wide?id==='price_docks'?.4:.262:0;
  this.gazeGoal.set(a.x+cos(choice)*side,!wide?(low?.86:1.021):low?1:small?1.16:1.38,a.z-sin(choice)*side);
  a.interview=choice;
 }
 // Before the fight he is only half a shape in a whirl of ash. He draws himself
 // up when someone comes near, and a heap is all that stays of him.
 haunt(s,dt,t,roused=false){
  const h=this.warden,p=this.at,o=h.root.position,down=s.flags.includes('warden_defeated'),box=s.flags.includes('box_destroyed');
  const d=hypot(p.x-o.x,p.z-o.z),near=clamp((6.5-d)/3,0,1),to=Math.atan2(p.x-o.x,p.z-o.z);dt=this.snap?0:dt;
  this.risen=down?0:smooth(this.risen??.3,roused?.93:.3+.3*near,roused?1.6:2.4,dt);
  if(!down)h.root.rotation.y+=delta(h.root.rotation.y,near>.05?to:0)*(1-Math.exp(-dt*2));
  h.update(dt,down?{kind:'down',wind:1,ash:1,time:t}:{kind:'rise',wind:this.risen+.03*sin(t*.9),time:t,look:clamp(delta(h.root.rotation.y,to),-.8,.8)});
  this.choir.update(dt,o,down?0:9+9*near);
  this.glow=smooth(this.glow??1,box?.12:down?.6:.85+.15*sin(t*1.7),1.6,dt);this.active.eye?.(this.glow);
 }
 // The hall by candlelight: the choir sings, kneels, or is gone, and the flames with them.
 hush(s,dt,t,mode){
  const w=this.active,step=this.snap?0:dt,down=s.flags.includes('zealots_defeated');
  this.pair.forEach((a,i)=>{if(a.root.visible)a.update(step,{time:t+i*1.7,speed:0,stride:0,vision:0,look:0,talk:false,action:mode==='hound'?'ready':'idle',pose:down?'kneel':mode==='hound'?undefined:'sing',progress:.5,variant:0})});
  if(this.late.root.visible)this.late.update(step,{time:t,speed:0,stride:0,vision:0,look:-.3,talk:false,action:'idle',progress:.5,variant:0});
  const out=this.out!=null&&this.clock>=this.out;
  this.flame=this.snap?+!out:smooth(this.flame,+!out,out?16:3,dt);w.candles?.(this.flame);this.view.dim=.1+.9*this.flame;
  this.glow=smooth(this.glow??1,out?0:down?.55:.85+.15*sin(t*1.3),1.4,dt);w.eye?.(this.glow);
  if(out&&this.out>0&&this.clock>this.out+.7){this.actors.vey.root.visible=false;w.gone=true}
 }
 // During the fight against Rook the beaten two still kneel by the walls.
 watch(kind,dt,t){
  const {away}=this.active.walk;away.add('choir');away.add('rook_final');this.view.dim=1;
  if(kind==='rook')this.pair.forEach((a,i)=>a.update(dt,{time:t+i*1.7,speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',pose:'kneel',progress:.5,variant:0}));
 }
 // What else moves around a fight of a later case.
 around(kind,dt,t,s){for(const x of later)x.around?.(this,kind,dt,t,s)}
 // The drowned docker, as long as someone listens to him.
 rise(dt,t,here){
  const n=this.nate;this.misty=this.snap&&!here?0:smooth(this.misty,here&&!this.fading?1:0,here?1.5:3,dt);
  n.root.visible=this.misty>.02;n.fade?.(this.misty);
  if(n.root.visible){n.root.position.y=risen[1]-.5*(1-this.misty)+.03*sin(t*.9);n.update(this.snap?0:dt,{time:t,speed:0,stride:0,vision:0,look:.05*sin(t*.4),talk:here,action:here?'talk':'idle',progress:.5,variant:0})}
 }
 frame(dt,t,s,mode,focusId,vision,calm=false){
  const w=this.active,h=this.hero,p=this.at,isTitle=mode==='title'||mode==='confirm';
  const talking=mode==='talk'&&this.actors[focusId],spoken=mode==='talk'&&focusId==='ghost';
  const inspect=(mode==='read'||mode==='open'||mode==='talk'&&!talking)&&(spoken||!!closeups[focusId]),gate=mode==='hound'||mode==='lost'||mode==='won',ending=mode==='ending';
  const walk=mode==='play';this.clock=t;
  this.vision=smooth(this.vision,vision?1:0,8.5,dt);
  if(!walk){this.speed=smooth(this.speed,0,26,dt);this.pace.set(0,0,0)}
  this.view.dim=1;
  let pose={time:t,speed:this.speed,stride:this.stride,vision:this.vision,action:inspect?'inspect':this.speed>.77?'run':this.speed>.019?'walk':'idle',look:0,talk:false,progress:inspect?.64:0,variant:0};
  h.update(this.snap?0:dt,pose);
  const cam=this.camera,eye=this.camGoal,aim=this.gazeGoal;
  const key=isTitle?'title':ending?'ending':gate?'gate'+mode:talking?'talk'+focusId:mode==='intro'?'intro':inspect?'clue'+focusId:'walk';
  const change=this.shot!==key;this.shot=key;
  let fov=50,hideHero=false;
  if(isTitle){
   const shift=calm?0:.176*sin(t*.126);
   eye.set(30.56+shift,1.61,14.515+shift*.42);aim.set(53,2.64,12.506);fov=50.4;
  }else if(mode==='intro'){
   const shift=calm?0:sin(t*.19)*.452;
   eye.set(16.196+shift,1.67,9.808);aim.set(26.76,1.653,4.732);fov=49;
  }else if(talking){
   if(change||this.snap)this.dialogueShot(focusId);
   fov=this.talkFov;hideHero=true;
  }else if(ending){
   const drift=calm?0:.13*sin(t*.21);hideHero=true;
   const [e,a,f]=endings[focusId]||endings.c1_half;eye.set(e[0]+drift,e[1],e[2]);aim.set(...a);fov=f;
  }else if(gate){
   const drift=calm?0:.12*sin(t*.3);
   const [e,a,f]=gates[focusId+(mode==='lost'||w.id==='ebba'?'lost':mode==='won'?'won':'')]||gates[focusId]||gates.hound;eye.set(e[0]+drift,e[1],e[2]);aim.set(...a);fov=f;hideHero=w.id!=='ashgrove'&&w.id!=='ebba'&&w.id!=='crypt';
   if(w.id==='crypt'){
    // Over the shoulder, from whichever side of the grave the hero came.
    const o=this.warden.root.position,d=hypot(o.x-p.x,o.z-p.z)||1,x=(o.x-p.x)/d,z=(o.z-p.z)/d;
    eye.set(clamp(p.x-x*2.1-z*1.05+drift,5,21),1.95,clamp(p.z-z*2.1+x*1.05,3.8,18.5));aim.set(o.x-z*.55,1.3,o.z+x*.55);
   }
  }else if(inspect){
   hideHero=true;
   const [e,a,f]=spoken?pier:closeups[focusId];eye.set(...e);aim.set(...a);fov=f;
  }else{
   const a=this.yaw,b=this.pitch+this.vision*.154,sz=sin(a),cz=cos(a);
   const range=(w.room?3.364:3.766)*this.zoom;
   const bounce=calm?0:Math.min(1,this.speed)*.024*Math.sin(this.stride*2);
   anchor.set(p.x,1.22+bounce,p.z);
   const shoulder=.415+.947*this.vision;
   offset.set(-sz*cos(b)*range-shoulder*cz,Math.max(-1.025,sin(b)*range),-cz*cos(b)*range+shoulder*sz);
   let dist=w.walk.ray(anchor.x,anchor.y,anchor.z,offset.x,offset.y,offset.z,null,.165);
   this.range=this.snap?dist:min(dist,smooth(this.range,dist,5.08,dt));
   eye.copy(anchor).addScaledVector(offset,Math.max(.018,this.range));
   const blend=clamp((this.range-.29)*2.8,0,1);
   const lateral=shoulder*blend-.36*this.vision*blend;
   aim.copy(anchor).add(v.set(sz*.458-lateral*cz,-sin(b)*.458,cz*.458+lateral*sz));
   if(this.range<.325){hideHero=true;eye.y+=.331;aim.y+=.291}
   fov=50+2.69*this.speed+6*(1-blend);
  }
  h.root.visible=!hideHero;
  for(const a of w.npcs){
   const actor=a.actor,rot=actor.root.rotation;
   const speaking=talking&&a.id===focusId,cut=this.snap||!!(speaking&&change),far=reach(p,a),to=Math.atan2(p.x-a.x,p.z-a.z);
   // Eyes and head follow the detective first. The body turns when the neck no
   // longer reaches, and goes back to its work once he has left.
   const near=far<3.15&&a.id!=='barnaby',seen=far<(a.seen?5.2:4.4),greet=near&&!(a.greeted>t-45)&&!a.pose&&!cut&&!speaking;a.seen=seen;
   if(near||speaking)a.greeted=t;
   if(near)a.left=t;
   const dy=a.pose?a.home:speaking?a.interview:near?to:seen||t-(a.left??-9)<1.6?rot.y:a.home,d=delta(rot.y,dy);
   if(cut){rot.y+=d;a.spin=0;a.turns=false}
   else{
    if(abs(d)>(near&&!speaking?.62:.05))a.turns=true;else if(abs(d)<.03)a.turns=false;
    a.spin=smooth(a.spin||0,a.turns?clamp(d*3,-2.5,2.5):0,10,dt);rot.y+=a.spin*dt;
   }
   const line=speaking&&this.line?.id===a.id?this.line:null;if(line)line.age=this.snap?line.lasts:line.age+dt;
   actor.update(this.snap?0:dt,{time:t+a.x*.73,speed:0,stride:0,vision:0,look:speaking||!seen||abs(delta(rot.y,to))>1.9?.02*Math.sin(t):(a.pose?.6:1)*clamp(delta(rot.y,to),-.9,.9),talk:speaking,said:line,greet,cut,action:speaking?'talk':mode==='hound'&&(a.id==='rook_final'||a.id===focusId)?'ready':'idle',pose:a.pose,progress:.5,variant:0});
  }
  if(this.awake&&w.id==='ebba'){
   const h=this.awake,ivy=this.actors.ivy.root,here=h.root.visible=ending&&(focusId==='c2_good'||focusId==='c2_perfect');
   if(here){h.root.rotation.y=.9;ivy.rotation.y=-.55;h.update(this.snap?0:dt,{time:t,speed:0,stride:0,vision:0,look:.25+.1*sin(t*.5),talk:false,action:'idle',progress:.5,variant:0})}
  }
  if(w.id==='crypt')this.haunt(s,dt,t,mode==='hound');
  if(w.id==='warehouse')this.hush(s,dt,t,mode);
  if(w.id==='docks')this.rise(dt,t,spoken);
  if(this.found?.root.visible)this.found.update(this.snap?0:dt,{time:t,speed:0,stride:0,vision:0,look:.04*sin(t*.5),talk:true,action:'talk',progress:.5,variant:0});
  for(const x of later)x.frame(this,dt,t,s,mode,focusId,vision);
  const saved=ending&&focusId==='c1_good';
  w.traces?.(s,this.vision,t,this.snap?0:dt,mode==='read'||mode==='talk'?focusId:null);
  if(w.id==='ashgrove'){
   if(this.beast)this.prowl(dt,t,mode,p);
   this.traces(s,this.vision,t);this.elias.root.visible=saved;
   if(saved){this.elias.root.position.set(49.2,0,31.4);this.elias.root.rotation.y=-2.7;this.elias.update(this.snap?0:dt,{time:t,speed:0,stride:0,vision:0,look:.1*sin(t*.4),talk:false,action:'idle',progress:.5,variant:0})}
  }
  const snap=this.snap||change&&key!=='walk'||change&&abs(this.eye.distanceTo(eye))>4;
  const damping=snap?1:1-Math.exp(-dt*(walk?20.5:9.6));
  this.eye.lerp(eye,damping);this.aim.lerp(aim,damping);
  if(walk){
   probe.subVectors(this.eye,anchor);
   const cap=w.walk.ray(anchor.x,anchor.y,anchor.z,probe.x,probe.y,probe.z,null,.1);
   if(cap<1)this.eye.copy(anchor).addScaledVector(probe,Math.max(cap,.013));
  }
  cam.position.copy(this.eye);cam.lookAt(this.aim);
  cam.fov=snap?fov:smooth(cam.fov,fov,11.56,dt);cam.updateProjectionMatrix();
  if(change||this.snap)this.view.force();
  this.snap=false;
  if(w.id==='ashgrove')this.glyph(t,this.vision,has(s,'wax_seal'),cam);
  this.view.draw(dt,t,ending?v.set(this.aim.x,0,this.aim.z):talking||inspect?v.set(this.point(focusId).x,0,this.point(focusId).z):p,this.vision,this.hero,!!talking||ending&&!['c2_runaway','c2_anselm'].includes(focusId)||inspect&&!['lamp_bridge','seal','door7'].includes(focusId),walk);
 }
}
