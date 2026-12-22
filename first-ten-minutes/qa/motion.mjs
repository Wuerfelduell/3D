// Films the figures through whole movements with real time steps.
// node qa/motion.mjs walk fight talk hound ... writes qa/motion-<name>.jpg strips.
// With --clip it also writes every frame to qa/motion/<name>-NNN.jpg.
import fs from 'node:fs';
import {build} from 'esbuild';
import {launch} from './browser.mjs';
const clip=process.argv.includes('--clip'),names=process.argv.slice(2).filter(n=>n!=='--clip');
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import * as T from 'three';
import {createActor} from './src/cast.js';
import {createHound} from './src/hound.js';
const W=400,H=400,renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new T.Scene();scene.background=new T.Color(0x59636f);
const key=new T.DirectionalLight(0xffdfb3,2.8);key.position.set(2.4,3,2.6);
const rim=new T.DirectionalLight(0x9fcbff,3.4);rim.position.set(-1.6,2,-2);
scene.add(key,rim,new T.HemisphereLight(0xd0e7ff,0xa89073,1.5),new T.GridHelper(60,120,0x2b2d33,0x3d424b));
const camera=new T.PerspectiveCamera(30,W/H,.05,60);
const ramp=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const swing=(hit,end,t)=>t<hit[0]?.52*t/hit[0]:t<hit[1]?.52+.16*(t-hit[0])/(hit[1]-hit[0]):.68+.32*Math.min(1,(t-hit[1])/(end-hit[1]));
// Each scene: who, seconds, a camera and a function that returns the state at t.
const scenes={
 walk:{id:'player',time:3.2,cam:[3.6,1.1,.6],act(t,s){const v=t<.3?0:t<2.5?1.55:0;s.go(v);return {action:s.v>.1?'walk':'idle'}}},
 run:{id:'player',time:2.6,cam:[4,1.1,.6],act(t,s){const v=t<.2?0:t<1.8?4:0;s.go(v);return {action:s.v>3?'run':s.v>.1?'walk':'idle'}}},
 turn:{id:'player',time:2.4,cam:[1.4,1.2,4],act(t,s){s.go(1.55);s.yaw=1.2*Math.sin(t*2.6);return {action:'walk'}}},
 strafe:{id:'player',time:2.4,cam:[0,1.2,4.4],act(t,s){s.go(1.5,Math.PI/2);return {action:'ready'}}},
 back:{id:'player',time:2,cam:[4,1.2,.4],act(t,s){s.go(1.5,Math.PI);return {action:'ready'}}},
 combo:{id:'player',time:2.4,cam:[2.6,1.3,3],act(t){
  if(t<.3)return {action:'ready'};if(t<.9)return {action:'attack',variant:0,progress:swing([.2,.32],.6,t-.3)};
  if(t<1.5)return {action:'attack',variant:1,progress:swing([.2,.32],.6,t-.9)};
  if(t<2.3)return {action:'heavy',progress:swing([.42,.56],.8,t-1.5)};return {action:'ready'}}},
 defend:{id:'player',time:3,cam:[2.6,1.3,3],act(t){
  if(t<.2)return {action:'ready'};if(t<.7)return {action:'parry',progress:.28+.3*Math.min(1,(t-.2)/.12)};
  if(t<1)return {action:'ready'};if(t<1.46)return {action:'dodge',progress:.2+.6*(t-1)/.46};
  if(t<1.7)return {action:'ready'};if(t<2.4)return {action:'roll',progress:(t-1.7)/.7};return {action:'ready'}}},
 hurt:{id:'player',time:2.4,cam:[2.6,1.3,3],act(t){
  if(t<.2)return {action:'ready'};if(t<.75)return {action:'hurt',progress:(t-.2)/.55};
  if(t<1.2)return {action:'ready'};return {action:'down',progress:Math.min(1,(t-1.2)/.9)}}},
 holt:{id:'holt',time:2.6,cam:[2.6,1.3,3],act(t){
  if(t<.2)return {action:'ready'};if(t<.6)return {action:'hurt',progress:1-Math.exp(-(t-.2)*5)};
  if(t<.8)return {action:'ready'};if(t<2)return {action:'lunge',progress:swing([.6,.74],1.2,t-.8)};return {action:'ready'}}},
 ...Object.fromEntries(['greta','kit','halloway','price','holt','marlowe'].map(id=>['talk-'+id,{id,time:9.6,step:1/30,cam:[.55,1.45,2.05],aim:1.36,act(t){return {action:t<.4||t>9.2?'idle':'talk',talk:t>=.4&&t<=9.2}}}])),
 trot:{id:'hound',time:2,cam:[4.6,1.1,.4],aim:.75,act(t,s){s.go(2.4);return {}}},
 gallop:{id:'hound',time:1.6,cam:[4.9,1.1,.4],aim:.75,act(t,s){s.go(6);return {}}},
 circle:{id:'hound',time:2.4,cam:[1.5,1.6,4.8],aim:.75,act(t,s){s.go(1.8,1.2);return {look:.3}}},
 pounce:{id:'hound',time:2.2,cam:[5.2,1.2,1],aim:.8,act(t,s){const wind=ramp(.2,.8,t)*(1-ramp(1.5,1.9,t)),q=Math.min(1,Math.max(0,(t-1)/.45));s.v=t>1&&t<1.45?6.5:0;s.y=1.1*4*q*(1-q)*.45;return {kind:'pounce',wind,strike:ramp(.95,1.07,t)*(1-ramp(1.4,1.6,t))}}},
 houndhurt:{id:'hound',time:2.4,cam:[4.4,1.3,2.2],aim:.8,act(t){return {hurt:.8*(t>.3?Math.exp(-(t-.3)*6):0)+(t>.9?.7*Math.exp(-(t-.9)*6):0),...(t>1.4?{kind:'down',wind:ramp(1.4,2.1,t)}:{})}}}
};
window.film=(name,clip)=>{
 const S=scenes[name],actor=S.id==='hound'?createHound():createActor(S.id),dt=S.step||1/60,n=Math.round(S.time/dt),cols=8,rows=S.id&&name.startsWith('talk')?3:2,shots=cols*rows;
 const s={v:0,yaw:0,y:0,x:0,z:0,stride:0,dir:0,go(v,dir=0){this.dir=dir;this.v+=(v-this.v)*(1-Math.exp(-dt*9))}};
 scene.add(actor.root);
 const sheet=document.createElement('canvas');sheet.width=cols*W/1.6;sheet.height=rows*H/1.6;const g=sheet.getContext('2d'),frames=[];
 const last=[],feet=[],q=new T.Vector3();let pop=0,popAt=0,slip=0;const bones=[];actor.root.traverse(o=>{if(o.isBone)bones.push(o)});
 let shown=0;
 for(let i=0;i<n;i++){
  const t=i*dt,st=S.act(t,s),h=s.yaw+s.dir,hound=S.id==='hound',along=Math.cos(s.dir)>=-.1?1:-1;
  s.x+=Math.sin(h)*s.v*dt;s.z+=Math.cos(h)*s.v*dt;s.stride+=s.v*dt*along*(hound?(s.v>4?2.5:3.6):s.v>3?3.84:4.5);
  actor.root.position.set(s.x,s.y,s.z);actor.root.rotation.y=s.yaw;
  actor.update(i?dt:0,{time:t+1,speed:hound?s.v:s.v/4.1,stride:s.stride,...st});actor.root.updateMatrixWorld(true);
  bones.forEach((b,k)=>{const l=last[k];if(l&&i>1){const a=2*Math.acos(Math.min(1,Math.abs(l.dot(b.quaternion))));if(a>pop&&!/lamp/.test(b.name)){pop=a;popAt=t.toFixed(2)+' '+b.name}}last[k]=b.quaternion.clone()});
  const due=i>=shown*n/shots;
  if(due||clip&&i%2===0){
   camera.position.set(s.x+S.cam[0],S.cam[1],s.z+S.cam[2]);camera.lookAt(s.x,S.aim||.92,s.z);renderer.render(scene,camera);
   if(due){g.drawImage(renderer.domElement,(shown%cols)*W/1.6,Math.floor(shown/cols)*H/1.6,W/1.6,H/1.6);shown++}
   if(clip&&i%2===0)frames.push(renderer.domElement.toDataURL('image/jpeg',.86));
  }
 }
 scene.remove(actor.root);actor.dispose?.();
 return {sheet:sheet.toDataURL('image/jpeg',.9),frames,note:'largest joint step '+pop.toFixed(2)+' rad at '+popAt};
};window.names=Object.keys(scenes);`,resolveDir:process.cwd()},bundle:true,write:false});
const b=await launch();
try{
 const page=await b.newPage({viewport:{width:420,height:420}});page.on('pageerror',e=>console.error(e));
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-1500))});
 await page.addScriptTag({content:text});
 const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 for(const name of names.length?names:await page.evaluate(()=>window.names)){
  const r=await page.evaluate(([n,c])=>window.film(n,c),[name,clip]);save(`qa/motion-${name}.jpg`,r.sheet);
  if(clip){fs.mkdirSync('qa/motion',{recursive:true});r.frames.forEach((f,i)=>save(`qa/motion/${name}-${String(i).padStart(3,'0')}.jpg`,f))}
  console.log(name,r.note);
 }
}finally{await b.close()}
