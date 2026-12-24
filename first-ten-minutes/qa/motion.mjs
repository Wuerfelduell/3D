// Films the figures through whole movements with real time steps.
// node qa/motion.mjs walk fight talk hound ... writes qa/motion-<name>.jpg strips.
// With --clip it also writes every frame to qa/motion/<name>-NNN.jpg.
import fs from 'node:fs';
import {build} from 'esbuild';
import {launch} from './browser.mjs';
const clip=process.argv.includes('--clip'),names=process.argv.slice(2).filter(n=>n!=='--clip');
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import * as T from 'three';
import './src/takes-page.js';import {createActor} from './src/cast.js';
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
// A chain of blows, timed like poseFoe in fight.js: each one starts where the last hit ended.
const chain=(action,hits,end,t,first=0)=>{if(t<0||t>end)return {action:'ready'};let i=hits.findIndex(h=>t<h[1]);if(i<0)i=hits.length-1;
 const [a,z]=hits[i],from=i?hits[i-1][1]:0,next=hits[i+1]?.[0]??end;return {action,variant:first+i,progress:t<a?.52*(t-from)/(a-from):t<z?.52+.16*(t-a)/(z-a):.68+.32*Math.min(1,(t-z)/(next-z))}};
// Each scene: who, seconds, a camera and a function that returns the state at t.
const scenes={
 idle:{id:'player',time:12,step:1/30,cam:[2,1.3,3.4],act(){return {}}},
 walk:{id:'player',time:3.2,cam:[3.9,1.1,.6],act(t,s){s.go(t<.3?0:t<2.2?2.8:0,0,t<2.2?10:13);return {action:s.v>.1?'walk':'idle'}}},
 run:{id:'player',time:2.8,cam:[4.2,1.1,.6],act(t,s){s.go(t<.2?0:t<1.9?4.64:0,0,t<1.9?10:13);return {action:s.v>3?'run':s.v>.1?'walk':'idle'}}},
 pivot:{id:'player',time:2.6,cam:[4,1.4,1.6],act(t,s){const w=t<1?0:Math.PI;s.yaw+=(w-s.yaw)*(1-Math.exp(-7/60));s.go(t<1||t>1.35?2.8:.4);return {action:'walk'}}},
 spin:{id:'player',time:2.4,cam:[0,1.6,4],act(t,s){s.yaw=2.4*ramp(.3,1.3,t);return {}}},
 turn:{id:'player',time:2.4,cam:[1.4,1.2,4],act(t,s){s.go(2.8);s.yaw=1.2*Math.sin(t*2.6);return {action:'walk'}}},
 strafe:{id:'player',time:2.4,cam:[0,1.2,4.4],act(t,s){s.go(t<1.8?3.1:0,Math.PI/2);return {action:'ready'}}},
 back:{id:'player',time:2.2,cam:[4,1.2,.4],act(t,s){s.go(t<1.6?3.1:0,Math.PI);return {action:'ready'}}},
 sprint:{id:'player',time:2,cam:[4.4,1.2,.4],act(t,s){s.go(6);return {action:'run'}}},
 press:{id:'player',time:2.4,cam:[3.9,1.3,.9],act(t,s){const p=t-.2;s.go(p>.12&&p<.36?3.74:0,0,13);if(p<0||p>.94)return {action:'ready'};return {action:'attack',variant:0,progress:swing([.34,.5],.94,p),speed:s.v/4.2*.4}}},
 leapback:{id:'player',time:1.6,cam:[3.9,1.2,.4],act(t,s){const p=t-.2;if(p<0||p>.46){s.go(0,Math.PI,13);return {action:'ready'}}s.v=7*(1-p/.46);s.dir=Math.PI;return {action:'dodge',progress:.2+.6*p/.46,speed:.2}}},
 pushed:{id:'player',time:1.8,cam:[3.9,1.2,.4],act(t,s){const p=t-.2;if(p<0||p>.55){s.go(0,Math.PI,13);return {action:'ready'}}if(p<.02)s.v=4;s.go(0,Math.PI,5);return {action:'hurt',progress:p/.55}}},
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
 ...Object.fromEntries(['greta','kit','halloway','price','holt','marlowe','fenwick','miriam','tobias','nate','rook_bare','price_lamp','hester_bed','souffleur','diva','maskenmacher','uhrmacherin','turmwaechter','gaswerker','astronom','crabb','lehrling','brannock','oda_vey','lilian_echo','nachtwaechter','waescherin','kaminkehrer','kind_streuner','kuenstler','mews','ashcombe','fotografin','student','kutscher','wahrsagerin','finch','erbe','matrose','sufragette','rattenfaenger','gouvernante','benji','molly'].map(id=>['talk-'+id,{id,time:9.6,step:1/30,cam:[.55,1.45,2.05],aim:1.36,act(t){return {action:t<.4||t>9.2?'idle':'talk',talk:t>=.4&&t<=9.2}}}])),
 // Someone notices the detective, turns to him, says two sentences, listens, and turns back.
 ...Object.fromEntries(['greta','kit','halloway','price','holt','marlowe','pimm','fenwick','tobias','brannock','oda_vey','lehrling','uhrmacherin','kaminkehrer','ivy','anselm','moll','agnes','hester_bed','nate','rook_bare','souffleur','maskenmacher','turmwaechter','gaswerker','astronom','crabb','lilian_echo','nachtwaechter','waescherin','kuenstler','miriam','barnaby','pip','mews','ashcombe','fotografin','student','kutscher','wahrsagerin','gouvernante','benji','molly'].map(id=>['meet-'+id,{id,time:18,step:1/30,rows:4,cam:[0,1.45,3],aim:1.15,act(t,s){
  const near=t>1&&t<13,talk=t>4&&t<11.5,want=near?0:1.9;s.yaw=t<.02?1.9:s.yaw;const d=want-s.yaw;s.spin=(s.spin||0)+((Math.abs(d)>.03?Math.max(-2.5,Math.min(2.5,d*3)):0)-(s.spin||0))*(1-Math.exp(-10/30));if(t>1.35)s.yaw+=s.spin/30;else s.spin=0;
  return {action:talk?'talk':'idle',talk,look:t>1&&t<14.5?Math.max(-.9,Math.min(.9,-s.yaw)):0,greet:Math.abs(t-1.3)<.017,said:talk?{age:t-4,lasts:4.9,phrases:[{time:2.4},{time:2.5,asks:true}]}:null}}}])),
 ...Object.fromEntries(['zealot_a','zealot_b'].flatMap(id=>[
  ['wide-'+id,{id,time:2.1,cam:[2.6,1.4,3.4],aim:1,act:t=>chain('attack',[[.95,1.07]],1.6,t-.2)}],
  ['chorus-'+id,{id,time:2.6,cam:[2.6,1.4,3.4],aim:1,act:t=>chain('chorus',[[.7,.8],[1,1.1],[1.45,1.57]],2.1,t-.2)}],
  ['delay-'+id,{id,time:2.8,cam:[2.6,1.4,3.4],aim:1,act:t=>chain('delay',[[1.7,1.84]],2.4,t-.2)}],
  ['yield-'+id,{id,time:4,cam:[2.6,1.4,3.4],aim:.9,act:t=>t<.3?{pose:'sing'}:t<1.2?{action:'ready'}:t<2.4?{action:'down',progress:Math.min(1,t-1.2)}:{pose:'kneel'}}],
  ['sing-'+id,{id,time:6,step:1/30,cam:[1.2,1.5,2.6],aim:1.25,act:()=>({pose:'sing'})}]])),
 ...Object.fromEntries([['aria',[[.9,1],[1.5,1.62]],2.2],['choir',[[.6,.7],[.85,.95],[1.1,1.2],[1.35,1.47]],2],['high',[[2.1,2.3]],2.9],['whisper',[[.7,.82]],1.4]].map(([a,hits,end])=>['felix-'+a,{id:'souffleur',glow:1,time:end+.6,cam:[2.3,1.3,2.7],aim:.95,act:t=>chain(a,hits,end,t-.2)}])),
 'felix-down':{id:'souffleur',glow:1,time:3.2,cam:[2.3,1.3,2.7],aim:.7,act:t=>t<.3?{action:'ready'}:t<1.5?{action:'open',progress:(t-.3)/1.2}:{action:'down',progress:Math.min(1,(t-1.5)/1)}},
 thrusts:{id:'crabb',time:3.4,cam:[3,1.4,2.6],aim:.95,act:t=>t<1.6?chain('attack',[[.8,.92]],1.4,t-.2):chain('attack',[[.65,.75],[1.0,1.14]],1.7,t-1.6)},
 finale:{id:'crabb',time:3.2,cam:[3,1.4,2.6],aim:.95,act:t=>chain('finale',[[1.8,1.98]],2.7,t-.2)},
 unmasked:{id:'crabb',time:2.6,cam:[1.9,1.4,3],aim:.9,act:t=>t<.3?{action:'ready'}:t<.7?{action:'hurt',progress:(t-.3)/.5}:t<1.4?{action:'open',progress:(t-.7)/.9}:{action:'down',progress:Math.min(1,(t-1.4)/1)}},
 ...Object.fromEntries(['miriam','miriam_bell'].flatMap(id=>[['beats',[[.8,.9],[1.3,1.42]],1.9,'attack'],['voices',[[.6,.7],[.85,.95],[1.1,1.2],[1.35,1.47]],2,'voices'],['toll',[[2.4,2.6]],3.3,'toll']].map(([n,hits,end,a])=>[id+'-'+n,{id,glow:1,time:end+.5,cam:[2.3,1.4,2.9],aim:.95,act:t=>chain(a,hits,end,t-.2)}]).concat([[id+'-song',{id,glow:1,time:3.6,cam:[1.6,1.4,3.2],aim:.95,act:t=>t<.3||t>3.3?{action:'ready'}:{action:'song',progress:(t-.3)/3}}],[id+'-down',{id,glow:1,time:4,cam:[1.9,1.4,3],aim:.9,act:t=>t<.3?{action:'ready'}:t<1.4?{action:'mask',progress:(t-.3)/1.1}:t<1.8?{action:'hurt',progress:(t-1.4)/.5}:t<2.6?{action:'open',progress:(t-1.8)/.9}:{action:'down',progress:Math.min(1,(t-2.6)/1)}}]]))),
 ...Object.fromEntries(['crabb','chorwaechter'].map(id=>['dazed-'+id,{id,time:3.2,cam:[2.4,1.4,3.2],aim:1,act:t=>t<.2?{action:'ready'}:t<1.7?{action:'reel',progress:(t-.2)/1.5}:t<2?{action:'ready'}:{action:'blind',progress:(t-2)/1.2}}])),
 ...Object.fromEntries([['shears',[[.75,.87],[1.25,1.38]],1.9,'attack'],['lashes',[[.6,.7],[.85,.95],[1.1,1.2],[1.35,1.47]],2,'voices'],['water',[[2.4,2.6]],3.3,'toll'],['child',[[1.7,1.8]],2.3,'mask']].map(([n,hits,end,a])=>['wren-'+n,{id:'gouvernante',web:a==='toll'?1:0,time:end+.5,cam:[2.3,1.4,2.9],aim:.95,act:t=>chain(a,hits,end,t-.2)}])),
 'wren-song':{id:'gouvernante',web:1,time:4.6,cam:[1.6,1.4,3.2],aim:.95,act:t=>t<.3?{action:'ready'}:t<3?{action:'song',progress:(t-.3)/2.7}:t<3.4?{action:'ready'}:{action:'down',progress:Math.min(1,t-3.4)}},
 // The bounties: every blow once, then the poses.
 ...Object.fromEntries([['harker','hook',1],['harker','trip',2],['harker','mast',1],['harker','glare',1],['vale','powder',2],['vale','bottle',1],['vale','brew',1],['vale','crate',1],['ashdown','cutlass',2],['ashdown','kicks',4],['ashdown','whistle',1],['ashdown','flask',1],['ashdown','broadside',1],['schmuggler','throw',1]].map(([id,a,n])=>{const hits=Array.from({length:n},(_,i)=>[1.1+.62*i,1.24+.62*i]),end=1.9+.62*(n-1);return [id+'-'+a,{id,time:end+.4,rows:2,cam:[2.4,1.4,3.3],aim:a==='mast'?1.35:1,act:t=>chain(a,hits,end,t-.2)}]})),
 ...Object.fromEntries([['harker','work','caught'],['vale','peddle','caught'],['ashdown','watch','caught'],['schmuggler','bound','']].map(([id,a,z])=>[id+'-pose',{id,time:6,rows:1,step:1/30,cam:[1.9,1.5,3.6],aim:1.05,act:t=>t<.5?{}:t<3?{pose:a}:{pose:z}}])),
 ...Object.fromEntries(['harker','vale','ashdown'].map(id=>[id+'-end',{id,time:3.4,rows:2,cam:[1.9,1.4,3.2],aim:.95,act:t=>t<.3?{action:'ready'}:t<.8?{action:'hurt',progress:(t-.3)/.5}:t<1.6?{action:'reel',progress:(t-.8)/.8}:{action:'down',progress:Math.min(1,(t-1.6)/1.4)}}])),
 // Case 9, with the times of foes9 in src/plans9.js.
 ...Object.fromEntries([['lens','starling',[[.86,1],[1.4,1.56]],2.2,'attack'],['rain','starling',[[.7,.8],[1.02,1.12],[1.34,1.44],[1.66,1.76],[1.98,2.08]],2.9,'voices'],['voice','starling',[[2.8,2.95]],3.7,'song'],['harvest','starling',[[1.5,1.64]],2.4,'harvest'],['shadow','starling',[[1.1,1.2]],1.7,'mask'],['fall','starling',[[2.1,2.24]],3.2,'toll'],
  ['hand','halbgott',[[.9,1.04],[1.5,1.64]],2.3,'attack'],['burn','halbgott',[[.8,.94],[1.36,1.5],[1.92,2.06]],2.8,'burn'],['star','halbgott',[[2.1,2.24]],3.2,'toll']].map(([n,id,hits,end,a])=>['star-'+n,{id,glow:1,time:end+.5,rows:3,cam:[2.4,1.4,3.1],aim:1,act:t=>chain(a,hits,end,t-.2)}])),
 'star-end':{id:'halbgott',glow:1,time:3.6,rows:3,cam:[1.9,1.4,3.2],aim:.95,act:t=>t<.3?{action:'ready'}:t<.8?{action:'hurt',progress:(t-.3)/.5}:t<1.6?{action:'reel',progress:(t-.8)/.8}:{action:'down',progress:Math.min(1,(t-1.6)/1.4)}},
 ...Object.fromEntries(['souffleur','mews','gouvernante_cell','miriam_cell'].map(id=>['cell-'+id,{id,time:9,rows:1,step:1/30,cam:[1.6,1.5,3.6],aim:id==='miriam_cell'?1:.75,act:t=>({pose:'cell',look:t>3&&t<6?.5*Math.sin((t-3)*1.2):0})}])),
 'benji-bed':{id:'benji',time:9,step:1/30,cam:[1.5,1.2,2],aim:.45,act:t=>t<3?{pose:'sleep'}:t<6?{pose:'sit'}:{}},
 'wren-dazed':{id:'gouvernante',time:3.4,cam:[2.4,1.4,3.2],aim:1,act:t=>t<.2?{action:'ready'}:t<1.7?{action:'reel',progress:(t-.2)/1.5}:t<2?{action:'ready'}:{action:'blind',progress:Math.min(1,(t-2)/1.2)}},
 'wren-loom':{id:'gouvernante',time:6,step:1/30,cam:[1.7,1.5,2.4],aim:1.1,act:t=>t<4.6?{pose:'weave'}:{action:'ready'}},
 ...Object.fromEntries([['twelve',[[.72,.82],[1.08,1.18],[1.44,1.54],[1.82,1.94]],2.7,'voices'],['cane',[[.85,.98]],1.6,'attack'],['powder',[[1.3,1.4]],2.35,'flash'],['borrow',[[1.7,1.8]],2.3,'mask'],['fall',[[2.15,2.32]],3.1,'delay']].map(([n,hits,end,a])=>['lucan-'+n,{id:'mews',time:end+.4,cam:[2.3,1.4,2.9],aim:.95,act:t=>chain(a,hits,end,t-.2)}])),
 ...Object.fromEntries([['flash',[[1.35,1.45]],2.4,'flash'],['turnabout',[[.8,.93],[1.35,1.49]],2.15,'attack'],['over',[[2,2.17]],3,'delay']].map(([n,hits,end,a])=>['ada-'+n,{id:'fotografin',time:end+.4,cam:[2.3,1.4,2.9],aim:.95,act:t=>chain(a,hits,end,t-.2)}])),
 'lucan-end':{id:'mews',time:4.4,cam:[1.9,1.4,3],aim:.9,act:t=>t<.3?{action:'ready'}:t<.8?{action:'hurt',progress:(t-.3)/.5}:t<1.2?{action:'ready'}:t<2.6?{action:'down',progress:Math.min(1,t-1.2)}:{pose:'kneel'}},
 glide:{id:'miriam_bell',glow:1,time:2.4,cam:[2.6,1.6,4],act(t,s){s.go(t<.3||t>1.8?0:2.4,t<1?0:1.6);return {action:'ready'}}},
 warder:{id:'chorwaechter',time:4.6,cam:[2.8,1.4,3.2],aim:1,act:t=>t<2.2?chain('attack',[[.8,.9],[1.3,1.42]],1.9,t-.2):t<4.4?{action:'song',progress:(t-2.2)/2.2}:{action:'ready'}},
 fortissimo:{id:'chorwaechter',time:3,cam:[2.8,1.4,3.2],aim:1,act:t=>chain('delay',[[1.9,2.1]],2.7,t-.2)},
 duty:{id:'rook_bare',time:2,cam:[2.6,1.4,3.4],aim:1,act:t=>chain('attack',[[.85,.97]],1.5,t-.2)},
 triple:{id:'rook_bare',time:3.6,cam:[2.6,1.4,3.4],aim:1,act:t=>t<2?chain('attack',[[.7,.8],[1.05,1.15],[1.4,1.52]],1.8,t-.2):{action:'open',progress:Math.min(1,(t-2)/1.5)}},
 feint:{id:'rook_bare',time:3,cam:[2.6,1.4,3.4],aim:1,act:t=>chain('feint',[[1.9,2.04]],2.6,t-.2)},
 ward:{id:'rook_bare',time:2.4,cam:[1.6,1.4,3.9],aim:1,act(t,s){const k=ramp(.2,.5,t)*(1-ramp(1.9,2.2,t));s.go(1.2,t<1.2?0:1.4);return {action:'guard',progress:k,speed:s.v/4.2}}},
 fallen:{id:'rook_bare',time:4,cam:[2.6,1.4,3.4],aim:.8,act:t=>t<.3?{action:'ready'}:t<.8?{action:'hurt',progress:(t-.3)/.5}:t<2.3?{action:'down',progress:Math.min(1,t-.8)}:{pose:'sit'}},
 trot:{id:'hound',time:2,cam:[4.6,1.1,.4],aim:.75,act(t,s){s.go(2.4);return {}}},
 gallop:{id:'hound',time:1.6,cam:[4.9,1.1,.4],aim:.75,act(t,s){s.go(6);return {}}},
 circle:{id:'hound',time:2.4,cam:[1.5,1.6,4.8],aim:.75,act(t,s){s.go(1.8,1.2);return {look:.3}}},
 houndturn:{id:'hound',time:2.4,cam:[2.4,1.9,4.6],aim:.75,act(t,s){s.yaw=2.6*ramp(.3,1.5,t);return {look:.4*Math.sin(t*3)}}},
 snap:{id:'hound',time:2.4,cam:[4.8,1.3,1.4],aim:.8,act(t,s){const T=t-.2,hits=[[.65,.76],[.98,1.09],[1.32,1.45]];let k=hits.findIndex(h=>T<h[1]);if(k<0)k=2;const [a,z]=hits[k],from=k?hits[k-1][1]:0,wind=T>1.45?1-ramp(1.45,2,T):ramp(from,Math.max(from+.12,a-.19),T);let strike=ramp(a-.09,a+.03,T)*(1-ramp(z,z+.2,T));if(k&&T<from+.18)strike=Math.max(strike,1-ramp(from,from+.18,T));s.go(T>a-.1&&T<z?3:0,0,12);return T>0&&T<2.1?{kind:'snap',wind,strike}:{}}},
 pounce:{id:'hound',time:2.2,cam:[5.2,1.2,1],aim:.8,act(t,s){const wind=ramp(.2,.8,t)*(1-ramp(1.5,1.9,t)),q=Math.min(1,Math.max(0,(t-1)/.45));s.v=t>1&&t<1.45?6.5:0;s.y=1.1*4*q*(1-q)*.45;return {kind:'pounce',wind,strike:ramp(.95,1.07,t)*(1-ramp(1.4,1.6,t))}}},
 houndhurt:{id:'hound',time:2.4,cam:[4.4,1.3,2.2],aim:.8,act(t){return {hurt:.8*(t>.3?Math.exp(-(t-.3)*6):0)+(t>.9?.7*Math.exp(-(t-.9)*6):0),...(t>1.4?{kind:'down',wind:ramp(1.4,2.1,t)}:{})}}}
};
window.film=(name,clip)=>{
 const S=scenes[name],actor=S.id==='hound'?createHound():createActor(S.id),dt=S.step||1/60,n=Math.round(S.time/dt),cols=8,rows=S.rows||(name.startsWith('talk')?3:2),shots=cols*rows;
 if(!name.startsWith('talk'))actor.cap?.(1);actor.glow?.(S.glow||0);actor.web?.(S.web||0);
 const s={v:0,yaw:0,y:0,x:0,z:0,stride:0,dir:0,go(v,dir=0,k=9){this.dir=dir;this.v+=(v-this.v)*(1-Math.exp(-dt*k))}};
 scene.add(actor.root);
 const sheet=document.createElement('canvas');sheet.width=cols*W/1.6;sheet.height=rows*H/1.6;const g=sheet.getContext('2d'),frames=[];
 const last=[],feet=[],q=new T.Vector3();let pop=0,popAt=0,slip=0,slipAt=0;const ground=[];const bones=[];actor.root.traverse(o=>{if(o.isBone)bones.push(o)});
 let shown=0;
 for(let i=0;i<n;i++){
  const t=i*dt,st=S.act(t,s),h=s.yaw+s.dir,hound=S.id==='hound',along=Math.cos(s.dir)>=-.1?1:-1;
  s.x+=Math.sin(h)*s.v*dt;s.z+=Math.cos(h)*s.v*dt;s.stride+=s.v*dt*along*(hound?(s.v>4?2.5:3.6):s.v>3?3.84:4.5);
  actor.root.position.set(s.x,s.y,s.z);actor.root.rotation.y=s.yaw;
  actor.update(i?dt:0,{time:t+1,speed:hound?s.v:Math.min(1,s.v/4.1),stride:s.stride,...st});actor.root.updateMatrixWorld(true);
  bones.forEach((b,k)=>{const l=last[k];if(l&&i>1){const a=2*Math.acos(Math.min(1,Math.abs(l.dot(b.quaternion))));if(a>pop&&!/lamp/.test(b.name)){pop=a;popAt=t.toFixed(2)+' '+b.name}}last[k]=b.quaternion.clone()});
  // How fast a sole moves that should be standing: the lowest foot, ankle near the ground.
  const ankles=bones.filter(b=>b.name==='ankle').map(b=>b.getWorldPosition(new T.Vector3()));
  if(ankles.length&&i>2){const k=ankles[0].y<ankles[1].y?0:1,a=ankles[k],o=ground[k];if(o&&a.y<.112&&o.y<.112){const v=Math.hypot(a.x-o.x,a.z-o.z)/dt;if(v>slip){slip=v;slipAt=t.toFixed(2)}}}
  ankles.forEach((a,k)=>ground[k]=a);
  const due=i>=shown*n/shots;
  if(due||clip&&i%2===0){
   camera.position.set(s.x+S.cam[0],S.cam[1],s.z+S.cam[2]);camera.lookAt(s.x,S.aim||.92,s.z);renderer.render(scene,camera);
   if(due){g.drawImage(renderer.domElement,(shown%cols)*W/1.6,Math.floor(shown/cols)*H/1.6,W/1.6,H/1.6);shown++}
   if(clip&&i%2===0)frames.push(renderer.domElement.toDataURL('image/jpeg',.86));
  }
 }
 scene.remove(actor.root);actor.dispose?.();
 return {sheet:sheet.toDataURL('image/jpeg',.9),frames,note:'largest joint step '+pop.toFixed(2)+' rad at '+popAt+', fastest standing foot '+slip.toFixed(2)+' m/s at '+slipAt};
};window.names=Object.keys(scenes);`,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.bin':'dataurl'}});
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
