// Fixed views of the canal docks, warehouse 7 and the new things of case 3,
// and the load they cause.
// node qa/case3.mjs <folder> [view ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/case3',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const third=['briefed_01','briefed_02','briefed_03','case_02_closed'],raid=[...third,'case_03_raid'];
// place, eye, target, then optional: fov, sight 0..1 (spirit sight), set (flags), clues, items, quests,
// door / eye / candles 0..1. A name instead of eye and target is the close-up of that clue.
const views={
 west:['docks',[5,1.75,13.4],[24,2.4,10]],front:['docks',[33,1.75,16.6],[33,2.8,5]],door:['docks',[33,1.7,11.4],[33,1.7,5],{door:1}],quay:['docks',[18,1.75,10.4],[46,1.6,15]],
 east:['docks',[55.4,1.8,10.4],[30,2,14]],canal:['docks',[33,1.75,9],[33,1.9,40]],pier:['docks',[21,1.75,18],[21,.8,30]],crane:['docks',[43.5,1.75,11.6],[52.5,3.4,15.2]],
 back:['docks',[21,1.75,25.4],[31,3,6]],price:['docks',[25.8,1.7,11.8],[28.2,1.3,10.2],{set:raid}],tobias:['docks',[39.8,1.7,14.2],[41.8,1.3,16.2]],high:['docks',[56,11,38],[27,1,12]],
 hall:['warehouse',[15,1.75,18.4],[15,1.9,4]],ring:['warehouse',[9,2.4,16.8],[16.5,1.2,9.5]],altar:['warehouse',[15,1.7,10],[15,1.2,4]],west_wall:['warehouse',[13,1.75,14],[3,1.8,9]],
 east_wall:['warehouse',[17,1.75,14],[27,1.8,9]],gate:['warehouse',[15,1.75,6.6],[15,2,20]],roof:['warehouse',[22,1.5,17],[10,5.6,5]],bell_saved:['warehouse',[18,1.6,8.4],[19.4,.8,4.9]],end_frame:['warehouse',[20.1,1.5,10.4],[20.35,.98,4.9],{fov:42,set:[...raid,'case_03_closed']}],end_bell:['warehouse',[20.1,1.5,10.4],[20.35,.98,4.9],{fov:42,set:raid}],
 dark:['warehouse',[15,1.75,16],[15,1.6,4],{eye:.1,candles:0}],talk:['warehouse',[14.6,1.7,10.6],[14.6,1.3,6.6],{set:[...raid,'zealots_defeated','rook_defeated']}],
 robes:['warehouse',[6.6,1.6,7],[3.3,1.2,7.8]],hatch:['warehouse',[12.3,2.3,4.4],[15.2,-.6,3.2]],table:['warehouse',[24,1.6,9.6],[26.6,.9,7.8]],
 stall:['docks',[17.6,1.7,11.6],[16.6,1.1,7.5]],barge:['docks',[31,1.7,17],[36,.2,21.7]],
 station:['revier',[27.6,1.8,13.8],[28,1.1,18.4],{set:third}],infirmary:['revier',[29.4,1.7,11.4],[34,1.1,8.4],{set:[...third,'hester_awake']}],
 ...Object.fromEntries([['revier','boots'],['revier','roster'],['revier','holt_desk'],['revier','locker'],['revier','cell_sigil'],['ebba','bell'],['docks','crane_note'],['docks','ghost'],['warehouse','hymns']].flatMap(([m,id])=>
  [[id,[m,id,null,{set:third,sight:id==='cell_sigil'||id==='ghost'?1:0,quests:{drowned:'active'},reading:id,clues:id==='locker'?['rook_locker']:[]}]],[id+'_near',[m,id,null,{set:third,far:1.9,quests:{drowned:'active'}}]]]))
};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {newCase} from './src/case.js';import {views as shots} from './src/evidence3.js';
const view=createView(document.querySelector('canvas')),stage=new Stage(view,{foot(){}});view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{
 if(typeof eye==='string'){if(!shots[eye])return null;[eye,to,o.fov]=shots[eye];if(o.far){eye=eye.map((v,i)=>to[i]+(v-to[i])*o.far);o.fov=50}}
 const w=stage.setup(map),c=view.camera,p=new T.Vector3(to[0],0,to[2]),s=newCase(),t=o.t||3;s.map=map;s.flags.push(...o.set||[]);s.clues.push(...o.clues||[]);Object.assign(s.items,o.items);Object.assign(s.quests,o.quests);
 view.show(w);w.door?.(o.door??0);w.eye?.(o.eye??1);w.candles?.(o.candles??1);stage.cast(s);stage.hero.root.visible=false;c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);
 const draw=(d,t)=>{for(const a of w.npcs)a.actor.update(d,{time:t+a.x,action:'idle',pose:a.id==='hester_awake'?'sit':undefined,speed:0,look:0,stride:0});w.traces?.(s,o.sight||0,t,d,o.reading);view.draw(d,t,p,o.sight||0,null,false,false)};
 w.traces?.(s,o.sight||0,t,2,o.reading);for(let i=0;i<4;i++)draw(.016,t+i/60);
 view.force();view.renderer.info.reset();draw(.016,t+.1);const {triangles,calls}=view.renderer.info.render;return {triangles,calls}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>!only.length||only.includes(n)),b=await launch(),stats={};
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){stats[n]=await p.evaluate(a=>snap(a),views[n]);if(!stats[n]){console.log(n.padEnd(14),'no close-up yet');continue}await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(14),stats[n].triangles,'triangles',stats[n].calls,'calls')}
await b.close();writeFileSync(dir+'/load.json',JSON.stringify(stats,null,1));
