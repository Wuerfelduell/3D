import * as T from 'three';
import {Find} from './clue-craft-side.js';
import {glassware} from './clue-craft6.js';
import {Contact} from './clue-craft2.js';
import {shot} from './evidence3.js';
import {listed} from './side.js';
import {pinned,deposit,sootDoor,sootHeap,vigil,crate,bundle,bundleAt,niche,bench,painted,keepsake,lens,estate,fare,registerCase,pane,orrin,sideTable,tableTop,addendum,nightlight,lectern} from './clue-models-side.js';
import {seatSide} from './plans-side.js';
import {Bill,poster3,band,stall,bottle,box,mooring} from './bounty-models.js';
// The things of the side jobs in their places, and the close-ups that show them.
// The positions belong to plans-side.js.
const PI=Math.PI;
export const places={board:[11.7,1.51,2.373],deposit:[14.3,1.06,2.85],door:[2.1,0,14.45],crate:[2.43,0,13.07],niche:[24.5,0,19.88],keepsake:[11.3,.95,3.42],estate:[31.62,1.036,10.2],fare:[16.35,.511,21.52],register:[29.48,1.62,39.29],orrin:[13.3,.9,4.2],table:[4.35,0,9.5],lectern:[11.9,0,3.78],wanted:[20.8,1.53,2.482],stall:[11,0,8.1],line:[49.14,0,21.14],seat:[53.5,.235,6.86]};
export const views={
 kopfgeldbrett:shot([20.8,1.62,5.5],[20.8,1.52,2.44],44,.36),kg_ruderboot:shot([47.2,2.5,18.6],[50.2,-.6,21.2],50),
 aushang:shot([12.1,1.62,4.2],[12.27,1.5,2.45],44,.36),kg_tern_wunsch:shot([14.28,2.02,3.95],[14.3,1.34,3.06],27),
 kg_schlot:shot([4.75,1.55,15.15],[2.3,.72,14.4],45),kg_kehrbuch:shot([3.42,1.42,13.2],[2.43,.52,13.05],33),kg_pausennische:shot([24.9,1.6,16.5],[24.5,1.15,19.85],42),
 kg_abzug:shot([11.28,1.72,4.1],[11.3,.96,3.42],25),kg_retuschauftrag:shot([31.05,1.8,10.2],[31.6,1.04,10.2],25),kg_fahrschein:shot([16.35,1.3,20.72],[16.38,.52,21.52],28),
 kg_bell_register:shot([29.5,1.66,37.95],[29.48,1.6,39.25],31),kg_orrin_auftrag:shot([13.32,1.68,5.05],[13.3,.94,4.2],30),
 kg_kodizill_original:shot([4.95,1.42,10.2],[4.35,.7,9.5],31),kg_kodizill_kopie:shot([11.9,1.85,4.8],[11.9,1.07,3.78],30)
};
function put(root,id,[x,y,z],angle,far,fn,shadow=true,Kind=Find){
 const g=new Kind(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
// Everything here stands in the scene from the start and only shows or hides.
const boatAt=[51.2,21.8],bow=[50.82,-.54,20.08];
const active=(s,k)=>s.quests[k]==='active',seen=(s,k)=>s.quests[k]==='active'||s.quests[k]==='done',done=(s,k)=>s.flags.includes(k);
// All notes are one mesh. What hangs on the board is a choice of its triangles.
const spots=[[.17,.33,.02],[.44,.31,-.01],[.72,.34,.015],[.99,.3,-.02],[.3,-.09,.01],[.58,-.12,-.015],[.87,-.08,.02]];
const jobsOnBoard=['lost_watch','kg_nachtschicht','kg_schornstein','kg_totenbild','kg_letzte_fahrt','kg_landgang','kg_kodizill'];
const wanted=[['kopfgeld_laternendieb','case_01_closed',-.685,.01],['kopfgeld_nachtkraemer','case_03_closed',0,.02],['kopfgeld_koenigin','case_04_closed',.685,.0]];
// The whole board first. Whoever reads one poster looks at that one.
const board=structuredClone(views.kopfgeldbrett);
export function readPoster(node){
 const i=wanted.findIndex(([id])=>node.startsWith(id)),x=20.8+(wanted[i]?.[2]||0);views.kopfgeldbrett.splice(0,3,...structuredClone(i<0?board:shot([x,1.64,4.3],[x,1.52,2.44],38,.36)));
}
function station(world){
 const root=new T.Group(),p=places;world.root.add(root);
 const parts=[],notes=put(root,'side_notes',p.board,0,24,g=>spots.forEach(([x,y,a],i)=>{const from=g.indices.length;g.rotate(x,y,.1+.004*i,0,0,a,()=>pinned(g,i));parts.push([from,g.indices.length])})),geometry=notes.levels[0].object.geometry,all=geometry.index.array.slice();
 let shown='';
 const drawer=put(root,'deposit',p.deposit,0,14,deposit);
 // On the other board: a poster for each bounty, and a band across it once he or she has been caught.
 const [wx,wy,wz]=p.wanted,bills=wanted.map(([id,after,x,y],i)=>[id,after,put(root,'poster_'+i,[wx+x,wy+y,wz],0,24,g=>poster3(g,i),false,Bill),put(root,'band_'+i,[wx+x,wy+y,wz],0,24,g=>band(g,i),false,Bill)]);
 return s=>{
  for(const [id,after,bill,strip] of bills){bill.visible=s.flags.includes(after)&&s.quests[id]!=='active';strip.visible=s.flags.includes(id+'_paid')}
  const open=s.flags.includes('case_01_closed')?listed(s).filter(k=>jobsOnBoard.includes(k)):[],key=open.join();notes.visible=open.length>0;drawer.visible=active(s,'kg_totenbild');
  if(key!==shown){shown=key;let n=0;for(const k of open){const [a,b]=parts[jobsOnBoard.indexOf(k)];geometry.index.array.set(all.subarray(a,b),n);n+=b-a}geometry.index.needsUpdate=true;geometry.setDrawRange(0,n)}
 };
}
function foundry(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'soot_door',p.door,PI/2,30,sootDoor);const box=put(root,'sweep_crate',p.crate,PI/2-.12,22,crate),light=put(root,'vigil',p.door,PI/2,30,vigil,false),candles=new T.Group();box.add(candles);
 {const g=new Find();g.at(...bundleAt,.15,()=>bundle(g));candles.add(g.build('bundle',null,false))}
 put(root,'niche',p.niche,PI,34,niche);const seat=put(root,'niche_bench',[p.niche[0],0,p.niche[2]-.4],PI,30,bench),paint=put(root,'niche_paint',p.niche,PI,34,painted);
 const m=new Contact();m.add(p.crate[0],.012,p.crate[2],.78,.82,0,.85);m.add(p.door[0]+.45,.012,p.door[2],.9,1.5,0,.7);m.build(root);const b=new Contact();b.add(p.niche[0],.012,p.niche[2]-.4,1.9,.5,0,.7);const shade=b.build(root);
 // The heap waits for whoever fights the shift. scene-side.js and fight-side.js move it.
 const heap=world.heap=new T.Group(),floor=new Contact();put(heap,'soot_heap',[0,0,0],0,30,sootHeap,false);floor.add(0,.011,0,2.7,2.5,0,.8);floor.build(heap);root.add(heap);heap.visible=false;
 return (s,vision,time,dt,reading)=>{candles.visible=!done(s,'kg_kehrbuch_gelesen')||reading==='kg_kehrbuch';light.visible=done(s,'kg_schornstein_friedlich');seat.visible=shade.visible=done(s,'kg_nachtschicht_bank');paint.visible=done(s,'kg_nachtschicht_farbe')};
}
function studio(world){
 const root=new T.Group(),p=places;world.root.add(root);const a=put(root,'keepsake',p.keepsake,0,14,keepsake,false),g=glassware(a,lens,Find),m=new Contact();m.add(p.keepsake[0],p.keepsake[1]+.0012,p.keepsake[2],.5,.36,0,.4);const c=m.build(root);
 return s=>{a.visible=c.visible=g.visible=seen(s,'kg_totenbild')};
}
function hall(world){
 const root=new T.Group(),p=places;world.root.add(root);const a=put(root,'estate',p.estate,-PI/2,16,estate,false),m=new Contact();m.add(p.estate[0],p.estate[1]+.0012,p.estate[2],.5,.62,0,.5);const c=m.build(root);
 return s=>{a.visible=c.visible=seen(s,'kg_totenbild')};
}
function square(world){
 const root=new T.Group(),p=places;world.root.add(root);const a=put(root,'fare',p.fare,PI,16,fare,false);
 const b=put(root,'stall',p.stall,.12,34,stall,true,Bill),m=new Contact();m.add(p.stall[0],.012,p.stall[2],1.2,.8,.12,.75);m.add(seatSide[0],.012,seatSide[1],.68,.68,.25,.75);const c=m.build(root);thrown(world,root,bottle,1);
 return s=>{a.visible=active(s,'kg_letzte_fahrt');b.visible=c.visible=active(s,'kopfgeld_nachtkraemer')};
}
// What flies in a fight hangs unseen in the scene from the start. fight-side.js moves it.
function thrown(world,root,fn,n){
 const g=new Bill();fn(g);const first=g.build('thrown',null,true),all=[first,...Array.from({length:n},()=>first.clone())];for(const m of all){m.visible=false;m.frustumCulled=false;root.add(m)}
 world.thrown=all;
}
function quay(world){
 const root=new T.Group(),p=places;world.root.add(root);const [x,y,z]=p.line,a=put(root,'mooring',p.line,0,40,g=>mooring(g,[bow[0]-x,bow[1],bow[2]-z]),false,Bill);thrown(world,root,box,1);
 // What the smuggler has been put down on.
 const seat=put(root,'seat',p.seat,.12,34,box,true,Bill),m=new Contact();m.add(p.seat[0],.012,p.seat[2],.75,.72,.12,.7);const c=m.build(root);
 // Her rowing boat is the one that has always been rocking beside the eastern pier.
 const boat=world.root.children.find(o=>Math.hypot(o.position.x-boatAt[0],o.position.z-boatAt[1])<.05);let away=0;
 return (s,vision,time,dt,reading)=>{
  const loose=s.flags.includes('kahn_los')&&!s.flags.includes('kopfgeld_koenigin_paid');const job=active(s,'kopfgeld_koenigin');a.visible=job&&!loose;seat.visible=c.visible=job;
  // Whoever has just cast it off watches it go. Whoever comes back later finds it out there.
  if(!loose)away=0;else if(!away)away=reading==='kg_ruderboot'?.001:1;else away=Math.min(1,away+(dt||0)*.045);if(boat){const k=away*(2-away);boat.position.x=boatAt[0]+4.6*k;boat.position.z=boatAt[1]+5.2*k;boat.rotation.y=1.8+1.1*k}
 };
}
function yard(world){
 const root=new T.Group(),p=places;world.root.add(root);const a=put(root,'register',p.register,PI,40,registerCase);glassware(a,pane,Find);return ()=>{};
}
function main(world){
 const root=new T.Group(),p=places;world.root.add(root);const a=put(root,'orrin_slip',p.orrin,0,18,orrin,false),m=new Contact();m.add(p.orrin[0]-.05,p.orrin[1]+.0012,p.orrin[2],.75,.36,0,.55);
 // Somebody has dragged himself along here, round the corner and towards the hiss.
 const floor=new Contact(),way=[[13.9,5.1],[14.7,5.5],[15.6,5.75],[16.6,5.9],[17.7,6.0],[18.8,6.05]];way.forEach(([x,z],i)=>floor.add(x,.0135,z,1.3,.34+.08*(i%2),-Math.atan2(.35,1),.5-.05*i));const c=m.build(root),d=floor.build(root);
 return s=>{a.visible=c.visible=seen(s,'kg_landgang');d.visible=active(s,'kg_landgang')};
}
function office(world){
 const root=new T.Group(),[x,y,z]=places.table;world.root.add(root);put(root,'side_table',[x,y,z],.2,26,sideTable);const top=[x,tableTop,z],a=put(root,'addendum',top,.75,14,addendum,false),flame=put(root,'nightlight',top,.75,26,nightlight,false);
 const m=new Contact();m.add(x,.012,z,.62,.62,0,.75);m.build(root);
 return s=>{a.visible=seen(s,'kg_kodizill');flame.visible=done(s,'kg_kodizill_done')};
}
function brigid(world){
 const root=new T.Group(),p=places;world.root.add(root);put(root,'lectern',p.lectern,0,28,lectern);const m=new Contact();m.add(p.lectern[0],.012,p.lectern[2],.66,.56,0,.8);m.build(root);return ()=>{};
}
export function buildTraces(world,material){
 const make={revier:station,giesserei:foundry,atelier:studio,ballsaal:hall,nordtor:square,docks:quay,ebba:yard,gaskanaele:main,kontor_thorne:office,waisenhaus:brigid}[world.id];return make?.(world);
}
