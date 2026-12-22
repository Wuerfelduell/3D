// How the hero answers the keys, in numbers: node qa/feel.mjs
// slip is the largest angle between where the hero faces and where they go
// (weighted by speed), stop is how far they glide, jerk the sharpest change of
// speed or of the camera between two frames.
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const b=await launch(),p=await b.newPage({viewport:{width:480,height:270}});p.on('pageerror',e=>console.error(e.message));
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
console.table(await p.evaluate(()=>{
 const g=nebelakten,s=g.stage;g.loop=()=>{};s.setup('revier');s.setup('ashgrove');g.view.draw=()=>{};g.s.map='ashgrove';g.s.stage='free';
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),rows={};
 const plans={start:[[1,'KeyW']],stop:[[1,'KeyW'],[.8]],back:[[1,'KeyW'],[1,'KeyS']],side:[[.8,'KeyW'],[1,'KeyD']],sprint:[[.6,'KeyW'],[.8,'KeyW','ShiftLeft'],[.8]],zigzag:[[.35,'KeyA','KeyW'],[.35,'KeyD','KeyW'],[.35,'KeyA','KeyW'],[.35,'KeyD','KeyW']],turnview:[[.7,'ArrowLeft'],[.5]]};
 for(const [name,plan] of Object.entries(plans)){
  s.set('ashgrove',20,12.2,1.57);g.show('play');let slip=0,jerk=0,cam=0,t90=0,t=0,last=[0,0],prev=null,pv=null,from=null,h=1/60;s.frame(h,t,g.s,'play',null,false);
  for(const [sec,...keys] of plan){
   const set=new Set(keys);from=s.at.clone();
   for(let i=0;i<sec*60;i++){
    const x=s.at.x,z=s.at.z;s.step(h,set);t+=h;s.frame(h,t,g.s,'play',null,false);
    const vx=(s.at.x-x)/h,vz=(s.at.z-z)/h,v=Math.hypot(vx,vz);if(v>.2)slip=Math.max(slip,Math.abs(wrap(Math.atan2(vx,vz)-s.hero.root.rotation.y))*v/2.8);
    if(!t90&&v>2.5)t90=t;jerk=Math.max(jerk,Math.hypot(vx-last[0],vz-last[1]));last=[vx,vz];
    const e=s.camera.position.clone().addScaledVector(s.camera.getWorldDirection(s.camera.position.clone()),4);if(prev){const c=e.clone().sub(prev).divideScalar(h);if(pv)cam=Math.max(cam,c.distanceTo(pv));pv=c}prev=e;
   }
  }
  rows[name]={slip:Math.round(slip*57),jerk:+jerk.toFixed(2),camera:+cam.toFixed(2),full:+t90.toFixed(2),glide:+(plan.at(-1).length===1?s.at.distanceTo(from):0).toFixed(2)};
 }return rows}));
await b.close();
