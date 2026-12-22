// The Ashen Warden in the crypt, seen with the camera of the fight.
// node qa/warden-look.mjs <folder> [name ...]     bundles the sources itself, no build needed
// One strip of 8 pictures per movement (start, 1/3, 2/3, just before the blow, blow,
// after, recovery ...), with a + behind the name only the blow itself, 'close', 'turn' and 'heap' for the figure, 'glance' with every wind-up side by side.
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/warden',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {createWarden,createChoir} from './src/warden.js';import {plans,cryptRing} from './src/plans.js';import {lights} from './src/fight-fx.js';
const canvas=document.querySelector('canvas'),view=createView(canvas),stage=new Stage(view,{foot(){}}),hero=stage.hero;view.renderer.info.autoReset=false;
const world=stage.setup('crypt');view.show(world);world.eye?.(1);for(const a of world.npcs)a.actor.root.visible=false;if(stage.warden)stage.warden.root.visible=false;view.scene.add(hero.root);
const {sin,cos,min,max,atan2,hypot}=Math,ramp=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},[x0,z0]=plans.crypt.at.warden,home=[x0,z0+.9];
// When the blows land in seconds, how long everything takes, from where the hero looks.
const moves={claw:{hits:[[1,1.18]],end:1.9,reach:2.5,at:[0,.34,.67,.97,1.09,1.24,1.5,1.85]},chorus:{hits:[[.7,.82],[1,1.12],[1.3,1.42],[1.6,1.72]],end:2.5,reach:3.2,away:3.8,at:[0,.24,.47,.66,.76,1.05,1.66,2.2]},
 delay:{hits:[[2,2.2]],end:3.2,reach:2.7,at:[0,.5,1.3,1.76,1.93,2.1,2.4,2.95]},double:{hits:[[.9,1.05],[1.6,1.76]],end:2.4,reach:2.45,at:[0,.4,.82,.96,1.14,1.52,1.68,2.1]}};
// The announcement as the rules send it: wind up to the blow, strike for 0.12 s and down again.
const blows=(kind,t)=>{const {hits,end}=moves[kind];let i=0;while(i<hits.length&&t>hits[i][1])i++;const n=min(i,hits.length-1),[a,z]=hits[n],from=n?hits[n-1][1]:0,lead=.09;
 const wind=i>=hits.length?1-ramp(z,end-.15,t):n?ramp(from,max(from+.12,a-lead-.05),t):min(1,t/(a-lead));let strike=ramp(a-lead,a-lead+.12,t)*(1-ramp(z,z+.2,t));if(n&&t<from+.18)strike=max(strike,1-ramp(from,from+.18,t));
 return {kind,wind,strike,beat:n,active:hits.some(([a,z])=>t>a-.12&&t<z+.06)}};
const scenes={
 ...Object.fromEntries(Object.entries(moves).map(([k,m])=>[k,{...m,act:t=>blows(k,t)}])),
 drift:{end:3.2,away:4,at:[.4,.8,1.2,1.6,2,2.4,2.8,3.15],act:t=>({}),go:t=>[1.6*sin(t*2),.5*sin(t*1.3)]},
 rise:{end:2.6,away:3.6,rate:26,at:[.1,.5,.85,1.2,1.5,1.8,2.1,2.5],act:t=>({kind:t<2.2?'rise':'',wind:min(1,t/2.2)})},
 stagger:{end:2.4,at:[0,.1,.25,.5,.9,1.4,1.9,2.3],act:t=>({kind:t<2.15?'stagger':'',wind:ramp(0,.2,t)*(1-ramp(1.7,2.15,t)),hurt:max(0,1-t*6)})},
 blind:{end:1.6,at:[.05,.12,.25,.45,.65,.9,1.2,1.5],act:t=>({kind:t<1.4?'blind':'',wind:ramp(0,.15,t)*(1-ramp(1,1.4,t))})},
 hurt:{end:1,at:[.02,.08,.14,.22,.3,.42,.6,.9],act:t=>({hurt:t>.03?max(0,1-(t-.03)*5):0})},
 down:{end:4.8,rate:20,at:[.2,.5,.9,1.5,1.9,2.3,3.6,4.7],act:t=>({kind:'down',wind:ramp(0,1,t),ash:ramp(.8,3,t)})},
 rage:{end:2,at:[.3,.6,.9,1.2,1.4,1.6,1.8,1.95],rage:1,act:t=>t<.9?{}:blows('claw',t-.9)},
 ragesong:{end:2.5,rage:1,away:3.8,reach:3.2,at:[0,.24,.47,.66,.76,1.05,1.66,2.2],act:t=>blows('chorus',t)}
};
// 'claw+' and so on: only the blow itself, in steps of 0.04 s.
for(const k in moves)scenes[k+'+']={...scenes[k],at:Array.from({length:8},(_,i)=>moves[k].hits[k==='double'?1:0][0]-.13+i*.04)};
let figure,choir,fx;
function reset(){figure?.root.removeFromParent();figure?.dispose();choir?.dispose();fx?.dispose();figure=createWarden();view.scene.add(figure.root);choir=createChoir(view.scene);fx=lights(view.scene,hero,[figure]);view.adopt(view.scene);figure.root.position.set(home[0],.006,home[1]);figure.root.rotation.y=0}
// The same place behind the hero as in fight.js.
function film(dist){const p=hero.root.position,f=figure.root.position,yaw=atan2(f.x-p.x,f.z-p.z),d=hypot(f.x-p.x,f.z-p.z),s=sin(yaw),c=cos(yaw),near=min(4.6,max(3.55,3.35+d*.13)),k=ramp(0,1,(d-2)/6),side=1.62+(1.05-1.62)*k,w=min(.5,max(.34,.5-d*.012)),cam=view.camera;
 cam.position.set(p.x-s*near-c*side,2.42,min(19.1,p.z-c*near+s*side));cam.lookAt(p.x+(f.x-p.x)*w-c*.3,1.06,p.z+(f.z-p.z)*w+s*.3);cam.fov=52;cam.updateProjectionMatrix()}
function run(name,each){
 const S=scenes[name],dt=1/60;reset();hero.root.visible=true;hero.root.position.set(home[0],.006,home[1]+(S.away||2.7));hero.root.rotation.y=Math.PI;let shot=0,beat=-1;
 for(let i=-40;i<=S.end/dt+1;i++){
  const t=i*dt,o=t<0?name==='rise'?{kind:'rise',wind:0}:{rage:S.rage}:{rage:S.rage,...S.act(t)},f=figure.root,p=hero.root.position;
  if(S.go&&t>=0){const [x,z]=S.go(t);f.position.x=home[0]+x-S.go(0)[0];f.position.z=home[1]+z}
  const to=atan2(p.x-f.position.x,p.z-f.position.z);if(S.go)f.rotation.y+=(to-f.rotation.y)*.05;
  hero.update(dt,{time:t+2,action:'ready',speed:0,stride:0,look:0,talk:false,progress:0,variant:0,vision:0});
  figure.update(dt,{time:t+2,look:to-f.rotation.y,speed:0,stride:0,...o});
  if(o.kind==='chorus'&&o.strike>.4&&o.beat!==beat){beat=o.beat;choir.wave(f.position,S.reach)}
  if(o.kind==='chorus'&&o.strike<.1)beat=-1;if(o.hurt===1||name==='hurt'&&i===2)choir.burst({x:f.position.x,y:1.3,z:f.position.z},18,.8);
  choir.update(dt,f.position,S.rate||(S.rage?22:9));fx.update(dt,false,[!!o.active]);
  if(t>=0&&shot<S.at.length&&t>=S.at[shot]-1e-6)each(shot++,t);
 }
}
const draw=t=>{view.camera.updateMatrixWorld();view.force();view.renderer.info.reset();view.draw(1/60,t+2,hero.root.position,0,hero,false,false)};
const sheet=(cols,rows,w,h)=>{const s=document.createElement('canvas');s.width=cols*w;s.height=rows*h;return [s,s.getContext('2d')]};
const crop=(g,x,y,w,h,k=1)=>{const W=canvas.width,H=canvas.height,cw=min(W,H*w/h)*k,ch=cw*h/w;g.drawImage(canvas,(W-cw)/2,(H-ch)/2,cw,ch,x,y,w,h)};
// Only the part of the picture around him, so that the strip shows him large enough to judge.
const v=new T.Vector3(),around=(g,x,y,w,h,k=.62)=>{v.copy(figure.root.position);v.y=1.2;v.project(view.camera);const W=canvas.width,H=canvas.height,ch=H*k,cw=ch*w/h,cx=min(W-cw,max(0,(v.x*.5+.5)*W-cw*.56)),cy=min(H-ch,max(0,(.5-v.y*.5)*H-ch*.5));g.drawImage(canvas,cx,cy,cw,ch,x,y,w,h)};
window.strip=name=>{view.resize('medium',false);const [s,g]=sheet(4,2,480,440);run(name,(i,t)=>{film();draw(t);around(g,(i%4)*480,(i>>2)*440,480,440)});return s.toDataURL('image/jpeg',.9)};
// Every wind-up just before its blow, small, as one glance has to tell them apart.
window.glance=()=>{view.resize('medium',false);const all=[['claw',3],['chorus',3],['delay',3],['double',2],['double',5],['stagger',4]],[s,g]=sheet(6,2,320,300);all.forEach(([n,k],c)=>run(n,(i,t)=>{if(i===k||i===k+1&&n!=='stagger'){film();draw(t);around(g,c*320,(i-k)*300,320,300,.7)}}));return s.toDataURL('image/jpeg',.9)};
const look=(eye,to,fov)=>{const c=view.camera;c.position.set(home[0]+eye[0],eye[1],home[1]+eye[2]);c.lookAt(home[0]+to[0],to[1],home[1]+to[2]);c.fov=fov;c.updateProjectionMatrix()};
const pose=(o={},sec=1.6)=>{reset();hero.root.visible=false;hero.root.position.set(home[0],0,home[1]+3);for(let i=0;i<sec*60;i++){figure.update(1/60,{time:i/60,look:0,...o});choir.update(1/60,figure.root.position,9)}};
window.close=()=>{view.resize('high',false);const [s,g]=sheet(3,1,640,720);pose();[[[.35,1.9,2.1],[0,1.72,0],30],[[1.5,1.5,1.9],[.1,1.25,0],38],[[-.9,1.1,1.7],[-.2,.75,0],44]].forEach(([a,b,f],i)=>{look(a,b,f);draw(2);crop(g,i*640,0,640,720)});return s.toDataURL('image/jpeg',.92)};
window.turn=()=>{view.resize('high',false);const [s,g]=sheet(6,1,360,620);pose();for(let i=0;i<6;i++){const a=i*Math.PI/3;look([4.2*sin(a),1.6,4.2*cos(a)],[0,1.15,0],36);draw(2);crop(g,i*360,0,360,620)}return s.toDataURL('image/jpeg',.92)};
window.heap=()=>{view.resize('high',false);const [s,g]=sheet(2,1,640,480);pose({kind:'down',wind:1,ash:1});[[[.5,1,1.7],[0,.1,0],40],[[1.6,2.2,3],[0,.2,0],44]].forEach(([a,b,f],i)=>{look(a,b,f);draw(2);crop(g,i*640,0,640,480)});return s.toDataURL('image/jpeg',.92)};
// What the figure and its effects cost, by drawing the same picture without them.
window.load=()=>{
 pose({rage:1,kind:'rise',wind:.5});choir.wave(figure.root.position,3);choir.update(1/60,figure.root.position,9);fx.update(0,false,[]);film();
 // Everything on at once: robe, light, ghostly arms, flakes. 'pass' is one drawing without shadow and mirror.
 figure.update(1/60,{time:2,rage:1,kind:'chorus',wind:1,strike:1,hurt:1});for(let i=0;i<20;i++)figure.update(1/60,{time:2+i/60,rage:1,kind:'chorus',wind:1,strike:1,hurt:1});
 const count=()=>{const r=view.renderer,i=r.info;r.shadowMap.needsUpdate=false;i.reset();r.setRenderTarget(null);r.render(view.scene,view.camera);return [i.render.triangles,i.render.calls]},own=figure.root,rest=view.scene.children.filter(o=>o.isPoints||o.geometry?.isInstancedBufferGeometry);
 draw(2);const full=count();own.visible=false;const less=count();for(const o of rest)o.visible=false;const none=count();own.visible=true;
 return {figure:{triangles:full[0]-less[0],calls:full[1]-less[1]},choir:{triangles:less[0]-none[0],calls:less[1]-none[1]}}};
window.names=Object.keys(scenes);
`},bundle:true,write:false,loader:{'.woff2':'dataurl'}});
const b=await launch(),p=await b.newPage({viewport:{width:720,height:480}});p.setDefaultTimeout(300000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,2500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
const all=await p.evaluate(()=>window.names),extra={close:[960,720],turn:[720,620],glance:[900,560],heap:[960,720]};
for(const n of [...Object.keys(extra),...all]){
 if(only.length?!only.includes(n):n.endsWith('+'))continue;const at=Date.now();
 await p.setViewportSize({width:(extra[n]||[1100,700])[0],height:(extra[n]||[1100,700])[1]});
 const d=await p.evaluate(([n,own])=>own?window[n]():window.strip(n),[n,!!extra[n]]);writeFileSync(`${dir}/${n.replace('+','-blow')}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(n,((Date.now()-at)/1000).toFixed(1)+' s');
}
console.log(JSON.stringify(await p.evaluate(()=>window.load())));
await b.close();
