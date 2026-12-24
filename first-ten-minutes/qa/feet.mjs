// Do the feet stand? node qa/feet.mjs [scene ...] [--all] moves the figures as
// the game does and measures the sole that touches the ground.
// slide: longest way a standing sole slips in one go, in cm. fast: its highest
// speed in m/s. pop: sharpest change of a joint's turning between two pictures.
// deep: how far a sole sinks into the ground, in cm. bend: straightest knee.
import * as T from 'three';
import './takes.mjs';
import {createActor} from '../src/cast.js';
import {Bout} from '../src/fight-rules.js';
const {PI,sin,cos,abs,min,max,hypot,exp}=Math,wrap=a=>Math.atan2(sin(a),cos(a)),clamp=(v,a=0,b=1)=>min(b,max(a,v)),ramp=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const H=1/60;
const turn=(a,b)=>wrap(b-a);
// Walks a body like step() in investigation.js.
function stroll(s,want,to,dt=H){
 if(want)s.want=to;s.want??=s.yaw;s.spin??=0;
 for(let left=dt;left>1e-5;left-=.0125){const h=min(left,.0125);s.spin+=(turn(s.yaw,s.want)*330-s.spin*33)*h;s.yaw+=s.spin*h}
 const grip=clamp(.12+.95*(cos(turn(s.yaw,s.want))+.12),.12,1),k=1-exp(-(want?10:13)*dt);
 s.vx+=(want*sin(to)*grip-s.vx)*k;s.vz+=(want*cos(to)*grip-s.vz)*k;s.v=hypot(s.vx,s.vz);
 s.x+=s.vx*dt;s.z+=s.vz*dt;s.stride+=s.v*dt*(s.v>3?3.84:4.5);
 return {speed:min(1,s.v/4.64),stride:s.stride,action:s.v>3.4?'run':s.v>.1?'walk':'idle'};
}
const plain=(time,act)=>({time,act}),turning=(to,k=4.25)=>(t,s)=>{if(t>.6)s.yaw+=wrap(to-s.yaw)*(1-exp(-H*k));return {action:'idle'}};
// The hero of a real fight, played by a list of keys: [from, to, [left, ahead], command, run].
function duel(plan){
 return {time:plan.at(-1)[1],begin(s){s.bout=new Bout({kind:'holt',arena:{x:0,z:0,r:1e4},start:[0,0,0,40],items:{verband:9}})},act(t,s){
  const b=s.bout,p=b.p,f=b.f,k=plan.find(q=>t>=q[0]&&t<q[1])||[],[,,[left,ahead]=[0,0],cmd,run]=k;if(cmd&&cmd!=='block'&&s.last!==k)b.press(cmd);s.last=k;
  f.state='stalk';f.wait=99;f.hp=f.max;p.hp=min(p.hp,60);p.stamina=100;const near=s.near??40;f.x=p.x;f.z=p.z+near;
  b.tick(H,{x:left,z:ahead,run:!!run,block:cmd==='block'});s.x=p.x;s.z=p.z;s.yaw=p.yaw;const v=p.speed;s.stride+=v*H*(v>4?3.84:4.5);
  let action='ready',progress=0,speed=clamp(v/4.2);
  if(p.state==='roll'){action='roll';progress=p.t/.7;speed=0}else if(p.state==='step'){action='dodge';progress=.2+.6*p.t/.46;speed=.2}
  else if(p.state==='block'){action='parry';progress=.28+.3*clamp(p.t/.12)}else if(p.state==='heal'){action='heal';progress=clamp(p.t/1.25)}
  else if(p.run&&v>3.8)action='run';
  return {action,progress,variant:0,speed,stride:s.stride*((p.vx*sin(p.yaw)+p.vz*cos(p.yaw))>=-.2?1:-1)};
 }};
}
const scenes={
 start:plain(2,(t,s)=>stroll(s,t<.3?0:2.8,0)),
 stop:plain(2.4,(t,s)=>stroll(s,t<1.2?2.8:0,0)),
 stoprun:plain(2.6,(t,s)=>stroll(s,t<1.2?4.64:0,0)),
 back:plain(2.6,(t,s)=>stroll(s,2.8,t<1.2?0:PI)),
 corner:plain(2.6,(t,s)=>stroll(s,2.8,t<1.2?0:PI/2)),
 zigzag:plain(2.6,(t,s)=>stroll(s,2.8,.7*Math.sign(sin(t*5)))),
 tap:plain(2.4,(t,s)=>stroll(s,t%.8>.4&&t%.8<.55?2.8:0,0)),
 creep:plain(3,(t,s)=>stroll(s,t<2?1.1:0,0)),
 uptempo:plain(3,(t,s)=>stroll(s,t<1?2.8:t<2?4.64:2.8,0)),
 idle:plain(14,()=>({action:'idle'})),
 turn90:plain(3,turning(PI/2)),
 turn180:plain(3,turning(PI*.99)),
 talk:plain(12,t=>({action:t<.5||t>11?'idle':'talk',talk:t>=.5&&t<=11})),
 circle:duel([[0,.3],[.3,1.8,[1,0]],[1.8,2.4]]),
 circleback:duel([[0,.3],[.3,1.4,[1,0]],[1.4,2.4,[-1,0]],[2.4,3]]),
 retreat:duel([[0,.3],[.3,1.5,[0,-1]],[1.5,2.2]]),
 advance:duel([[0,.3],[.3,1.5,[0,1]],[1.5,2.2]]),
 sideroll:duel([[0,.4],[.4,.45,[1,0],'dodge'],[.45,2]]),
 siderollon:duel([[0,.4],[.4,.45,[1,0],'dodge'],[.45,2,[1,0]]]),
 leapback:duel([[0,.4],[.4,.45,[0,0],'dodge'],[.45,2]]),
 roll:duel([[0,.4],[.4,.45,[0,1],'dodge'],[.45,2]]),
 rollon:duel([[0,.4],[.4,.45,[0,1],'dodge'],[.45,2,[0,1]]]),
 roll2:duel([[0,.4],[.4,.45,[1,0],'dodge'],[.45,1.0],[1.0,1.05,[-1,0],'dodge'],[1.05,2.6]]),
 block:duel([[0,.4],[.4,1.4,[1,0],'block'],[1.4,2.2]]),
 heal:duel([[0,.4],[.4,.45,[0,0],'heal'],[.45,2.4]]),
};
export function measure(id,name){
 const S=scenes[name],a=createActor(id),mesh=a.root.children.find(o=>o.isSkinnedMesh),bones=mesh.skeleton.bones,s={x:0,z:0,yaw:0,vx:0,vz:0,v:0,stride:0};S.begin?.(s);
 const feet=[-1,1].map((side,i)=>{const n=bones.map((b,k)=>b.name==='ankle'?k:-1).filter(k=>k>=0)[i];return {bone:bones[n],pts:[[side*.096,0,-.085],[side*.096,0,.03],[side*.096,0,.14]].map(v=>new T.Vector3(...v).applyMatrix4(mesh.skeleton.boneInverses[n])),was:null,slip:0,contact:false}});
 const joints=bones.filter(b=>/pelvis|spine|neck|thigh|shin|ankle|arm|fist/.test(b.name)),old=joints.map(()=>({q:new T.Quaternion(),w:new T.Vector3(),n:0}));
 const out={slide:0,slideAt:0,fast:0,fastAt:0,pop:0,popAt:'',deep:0,bend:9},v=new T.Vector3(),dq=new T.Quaternion();
 for(let i=0,n=Math.round(S.time/H);i<n;i++){
  const t=i*H,st=S.act(t,s);a.root.position.set(s.x,0,s.z);a.root.rotation.y=s.yaw;a.update(i?H:0,{time:t+1,look:0,...st});a.root.updateMatrixWorld(true);
  if(i<12){feet.forEach(f=>f.was=null);joints.forEach((b,k)=>old[k].q.copy(b.quaternion));continue}
  const flying=st.action==='roll';
  for(const f of feet){
   const now=f.pts.map(p=>v.copy(p).applyMatrix4(f.bone.matrixWorld).clone()),low=now.reduce((m,p,k)=>p.y<now[m].y?k:m,0);out.deep=max(out.deep,flying?0:-now[low].y*100);
   if(f.was&&!flying){const p=now[low],q=f.was[low];if(p.y<.012&&q.y<.012){const d=hypot(p.x-q.x,p.z-q.z);f.slip+=d;if(d/H>out.fast){out.fast=d/H;out.fastAt=t}if(f.slip*100>out.slide){out.slide=f.slip*100;out.slideAt=t}if(d/H<.05)f.slip=0}else f.slip=0}else f.slip=0;
   f.was=now;
  }
  joints.forEach((b,k)=>{const o=old[k];dq.copy(o.q).invert().multiply(b.quaternion);if(dq.w<0)dq.set(-dq.x,-dq.y,-dq.z,-dq.w);const w=v.set(dq.x,dq.y,dq.z).multiplyScalar(2/H);if(o.n++&&!flying){const d=w.distanceTo(o.w);if(d>out.pop){out.pop=d;out.popAt=t.toFixed(2)+' '+b.name}}o.w.copy(w);o.q.copy(b.quaternion)});
 }
 a.dispose();
 return {who:id,scene:name,slide:+out.slide.toFixed(1),at:+out.slideAt.toFixed(2),fast:+out.fast.toFixed(2),fastAt:+out.fastAt.toFixed(2),pop:+out.pop.toFixed(1),popAt:out.popAt,deep:+out.deep.toFixed(1)};
}
if(process.argv[1]?.endsWith('feet.mjs')){
 const names=process.argv.slice(2).filter(n=>scenes[n]),who=process.argv.slice(2).filter(n=>!scenes[n]&&n[0]!=='-');
 const rows=[];for(const id of who.length?who:['player'])for(const n of names.length?names:Object.keys(scenes))rows.push(measure(id,n));
 console.table(rows);
}
