// Finds the triangles of every figure that can never be seen and writes
// src/cast-hidden.js. Run it again after changing a figure's mesh:
// node qa/hidden.mjs           looks at all figures and writes the list
// node qa/hidden.mjs player    looks at one figure again
// node qa/hidden.mjs --more    only adds what new gestures, steps and staggers show, for unchanged meshes
// node qa/hidden.mjs --check   compares trimmed and whole figures from new angles
import fs from 'node:fs';
import {build} from 'esbuild';
import {launch} from './browser.mjs';
const check=process.argv.includes('--check'),more=process.argv.includes('--more');
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import * as T from 'three';
import './src/takes-page.js';import {createActor} from './src/cast.js';
import {sets} from './src/cast-outfit.js';
import {encode,decode} from './src/cast-trim.js';
import {hidden} from './src/cast-hidden.js';
const S=1000,r=new T.WebGLRenderer(),rt=new T.WebGLRenderTarget(S,S),buf=new Uint8Array(S*S*4),base=new Uint8Array(S*S*4),gl=r.getContext();
r.setSize(S,S);
const mat=new T.MeshBasicMaterial({toneMapped:false});
mat.onBeforeCompile=s=>{
 s.vertexShader='attribute vec3 idc;varying vec3 vId;\\n'+s.vertexShader.replace('void main() {','void main() {vId=idc;\\n');
 s.fragmentShader='varying vec3 vId;\\n'+s.fragmentShader.replace(/}\\s*$/,'gl_FragColor=vec4(vId,1.);}');
};
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.05,20);
// Every triangle gets its own flat colour.
function painted(actor,number){
 const mesh=actor.root.children[0],g=mesh.geometry,n=g.index.count/3,G=g.toNonIndexed(),ids=new Float32Array(n*9);
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const q=number?i+1:0;ids[i*9+k*3]=(q&255)/255;ids[i*9+k*3+1]=(q>>8&255)/255;ids[i*9+k*3+2]=1}
 if(!number)for(let i=0;i<ids.length/3;i++){const a=G.attributes.color;ids[i*3]=a.getX(i);ids[i*3+1]=a.getY(i);ids[i*3+2]=a.getZ(i)*.5+.5}
 G.setAttribute('idc',new T.BufferAttribute(ids,3));
 const M=new T.SkinnedMesh(G,mat);M.frustumCulled=false;M.bind(mesh.skeleton,mesh.bindMatrix);mesh.visible=false;actor.root.add(M);return n;
}
// Height above the aim, distance and height of the aim, for a grown figure.
const far=[[.25,4,.9],[1.7,3.7,.9],[-.6,3.6,.9]],near=[[-.3,1.05,1.6],[.1,.9,1.62],[.62,1,1.58],[.2,1.7,1.25]];
// What the people of case 3 do besides: their blows and the poses they keep.
const blow=[.2,.35,.58,.75],dazed=[['reel',[.2,.35,.5,.65]],['blind',[.4]]],swings=a=>[0,1,2].map(variant=>[a,blow,{variant,cap:1}]),choir=[...swings('attack'),...swings('chorus'),['delay',[.2,.45,.58,.75]],['ready',[0]],['hurt',[.18]],['down',[.5,1]],['idle',[0],{pose:'sing'}],['idle',[0],{pose:'kneel'}],...dazed];
const lit={glow:1},felix=[...[0,1].map(variant=>['aria',blow,{...lit,variant}]),...[0,1].map(variant=>['choir',blow,{...lit,variant}]),['high',[.13,.4,.58,.75],lit],['whisper',blow,lit],['open',[.5],lit],['down',[.35,.7,1],lit],['ready',[0],lit],['hurt',[.18],lit]];
const duel=[['attack',blow,{variant:0}],['attack',blow,{variant:1}],['finale',[.2,.36,.5,.58,.75]],['ready',[0]],['hurt',[.18]],['open',[.5]],['down',[.5,1]],['idle',[0],{mask:0}],['ready',[0],{mask:0}],...dazed];
const poem=[...[0,1].map(variant=>['attack',blow,{...lit,variant}]),...[0,1,2,3].map(variant=>['voices',blow,{...lit,variant}]),['toll',[.2,.48,.58],lit],['song',[.5],lit],['mask',[.3,.6],lit],['open',[.5],lit],['down',[.4,1],lit],['ready',[0],lit],['hurt',[.18],lit]];
const plates=[...[0,1].map(variant=>['attack',blow,{variant}]),...[0,1].map(variant=>['voices',blow,{variant}]),['flash',[.3,.5,.6]],['mask',[.26,.52,.76]],['delay',[.2,.45,.58,.75]],['ready',[0]],['hurt',[.18]],['open',[.5]],['down',[.5,1]],['idle',[0],{pose:'sit'}],['idle',[0],{pose:'kneel'}]];
const drill=[...[0,1].map(variant=>['attack',blow,{variant}]),['delay',[.2,.45,.58,.75]],['ready',[0]],['hurt',[.18]],['down',[.5,1]]];
const cloth7={web:1},shears=[...[0,1].map(variant=>['attack',blow,{variant}]),...[0,1,2,3].map(variant=>['voices',blow,{variant}]),['mask',[.25,.56,.78]],['toll',[.2,.48,.58],cloth7],['song',[.3]],['open',[.5]],['down',[.4,1]],['ready',[0],cloth7],['ready',[0]],['hurt',[.18],cloth7],['idle',[0],{pose:'weave'}],['idle',[0],{pose:'kneel'}]];
const bed=[['idle',[0],{pose:'sit'}],['idle',[0],{pose:'sleep'}]];
felix.push(...dazed);plates.push(['reel',[.35,.6]],['blind',[.4]]);drill.push(...dazed);shears.push(['reel',[.35,.6]],['blind',[.4]]);
const cell=['idle',[0],{pose:'cell'}];felix.push(cell);plates.push(cell);
// Case 9: everything Starling can put out must be there at least once.
const lens=[...[0,1].map(variant=>['attack',blow,{variant}]),...[0,1,2,4].map(variant=>['voices',blow,{variant}]),['song',[.16,.4,.58]],['harvest',[.3,.46,.6]],['mask',[.26,.5,.76]],['toll',[.3,.48,.6]],['ready',[0]],['hurt',[.18]],['open',[.5]],['down',[.4,1]],['reel',[.35,.6]],['blind',[.4]]],stars=[...lens,...[0,1,2].map(variant=>['burn',blow,{variant}])];
// The bounties: everything they pull out, and every pose that lasts.
const bounty=(blows,poses)=>[...Object.entries(blows).flatMap(([a,n])=>Array.from({length:n},(_,variant)=>[a,[.14,.3,.47,.57,.66,.8],{variant}])),...poses.map(pose=>['idle',[0],{pose}]),['ready',[0]],['hurt',[.18]],['open',[.5]],['down',[.4,1]],...dazed],docker=bounty({throw:1},['bound','caught']);
const moves={harker:bounty({hook:1,trip:2,mast:1,glare:1},['work','caught','surrender']),vale:bounty({powder:2,bottle:1,brew:1,crate:1},['peddle','caught','surrender']),ashdown:bounty({cutlass:2,kicks:4,whistle:1,flask:1,broadside:1},['watch','caught','surrender']),schmuggler:docker,schmuggler_b:docker,starling:lens,halbgott:stars,gouvernante_cell:[cell],miriam_cell:[cell,['idle',[0],{pose:'cell',look:.5}]],gouvernante:shears,benji:bed,mews:plates,fotografin:plates,offizier:drill,student:[['idle',[0],{pose:'sit'}]],kind_streuner:[['idle',[0],{pose:'sit'}]],orrin:[['idle',[0],{pose:'sit'}]],miriam:poem,miriam_bell:[...poem,['reel',[.35,.6]],['blind',[.4]]],chorwaechter:[...choir.slice(0,-2),['reel',[.35,.6]],['blind',[.4]],['song',[.5]],['open',[.5]]],crabb:duel,holt:dazed,souffleur:felix,zealot_a:choir,zealot_b:choir,rook_bare:[...swings('attack'),['feint',[.2,.4,.58,.75],{cap:1}],['guard',[.5,1],{cap:1}],['open',[.3,.7],{cap:1}],['ready',[0],{cap:1}],['hurt',[.18],{cap:1}],['down',[.5,1],{cap:1}],['idle',[0],{pose:'sit',cap:1}],['idle',[0],{pose:'sit'}],...dazed.map(a=>[...a,{cap:1}])]};
function views(id){
 const fights=id==='player'||id==='holt',list=[];
 const add=(action,progress,time,extra,cams)=>list.push([{action,progress,time,...extra},cams]);
 for(const t of [.4,1.3,2.2,3.6])add('talk',0,t,{talk:true,look:t%1-.5},near);
 // Gestures only come with time, so talks are played up to each of them.
 for(const t of id==='player'?[1.55]:[1.55,4.85,8.15,14.75,18.05,21.35])add('talk',0,t,{talk:true,play:t},[near[1],near[2],near[3],far[0],far[1]]);
 add('idle',0,1,{},[...far,...near]);
 // Weight from leg to leg, steps on the spot, looking round.
 for(const t of [5,11,17,23])add('idle',0,t,{},[far[0],far[2],near[1]]);
 // Listening with the head to one side, and the small habit of each person.
 if(id!=='player'){add('talk',0,9.4,{talk:true,play:9.4,said:{age:9,lasts:1,phrases:[{time:1}]}},[...near,far[0]]);
 for(const look of [-.9,.9])add('idle',0,2,{idly:true,play:2,look},[...near,far[0],far[1]])}
 for(const s of [.4,1.6,2.7,3.8,5,6])add('walk',0,s,{speed:.4,stride:s},far);
 if(id==='player')for(const s of [.4,1.6,2.7,3.8,5,6])add('run',0,s,{speed:1,stride:s},far);
 if(fights){for(const a of ['attack','heavy','lunge'])for(const p of [.2,.35,.58,.75])add(a,p,1,{},far);
  for(const [a,p] of [['parry',.5],['dodge',.45],['hurt',.18],['heal',.3],['heal',.5],['heal',.7],['heal',1],['inspect',.5],['victory',.5],['down',.3],['down',.5],['down',.7],['down',1],['roll',.1],['roll',.2],['roll',.3],['roll',.4],['roll',.5],['roll',.62],['roll',.8],['roll',.95]])add(a,p,1,{},far)}
 if(id==='player'){for(const p of [.2,.35,.58,.75])add('attack',p,1,{variant:1},far);for(let n=0;n<5;n++)add('idle',0,2,{idly:true,play:2,pastime:n,pastimeAt:.45},[...far,near[2],near[3]])}
 if(moves[id])for(const [action,steps,extra] of moves[id])for(const p of steps)add(action,p,1,extra||{},action==='reel'?[...far,near[2]]:far);
 return list;
}
function pose(actor,state){
 actor.cap?.(state.cap||0);actor.glow?.(state.glow||0);actor.web?.(state.web||0);actor.mask?.(state.mask??1);
 if(!state.play)return actor.update(0,state);
 actor.update(0,{action:'idle',time:0});for(let t=0;t<state.play;t+=.05)actor.update(.05,{...state,time:t});
}
function shoot(actor,[h,d,at],angle,into){
 at*=actor.root.children[0].scale.y;
cam.position.set(Math.sin(angle)*d,at+h,Math.cos(angle)*d);cam.lookAt(0,at,0);
 r.setRenderTarget(rt);r.setClearColor(0,1);r.clear();r.render(scene,cam);r.readRenderTargetPixels(rt,0,0,S,S,into);
}
window.people=Object.keys(sets);
window.look=(id,more)=>{
 const a=createActor(id,true),n=painted(a,true),seen=new Uint32Array(n),turns=more?7:14;
 const old=more&&hidden[id]?.[0]===n?decode(hidden[id][1]):null;if(more&&!old)throw Error(id+' has a new mesh and needs a whole run');
 scene.add(a.root);let turn=0;
 // An open mouth and closed eyes have to be on show as well.
 for(const [state,cams] of views(id))if(!more||state.play||state.action==='walk'||state.action==='reel'||state.action==='idle'&&state.time>4){pose(a,state);for(const c of cams)for(let v=0;v<turns;v++){
  shoot(a,c,v*Math.PI*2/turns+(turn+=.17),buf);
  for(let i=0;i<buf.length;i+=4)if(buf[i+2]){const q=buf[i]|buf[i+1]<<8;if(q)seen[q-1]++}
 }}
 if(!more)for(const jaw of [.05,.13])for(const lid of [1,.03])for(let v=-4;v<=4;v++)for(const h of [-.2,0,.25]){
  const set=()=>{a.root.traverse(o=>{if(o.name==='jaw')o.rotation.x=jaw});};
  a.update(0,{time:1});set();a.root.updateMatrixWorld(true);cam.position.set(Math.sin(v*.2)*.45,1.64*a.root.children[0].scale.y+h,Math.cos(v*.2)*.45+.05);cam.lookAt(0,1.64*a.root.children[0].scale.y,.05);
  r.setRenderTarget(rt);r.clear();r.render(scene,cam);r.readRenderTargetPixels(rt,0,0,S,S,buf);
  for(let i=0;i<buf.length;i+=4)if(buf[i+2]){const q=buf[i]|buf[i+1]<<8;if(q)seen[q-1]++}
 }
 scene.remove(a.root);
 // A few pixels in more than five hundred close pictures count as never, and
 // some more of them where a figure would not keep to its 16,000 triangles.
 const count=least=>seen.reduce((n,x,i)=>n+(x>least||old?.[i]?1:0),0);
 let least=12;while(least<(more?999:48)&&count(least)>15900)least+=3;
 const shown=seen.map((x,i)=>x>least||old?.[i]?1:0);return [n,shown.reduce((s,x)=>s+x,0),encode(shown)];
};
window.compare=id=>{
 const a=createActor(id,true),b=createActor(id);painted(a,false);painted(b,false);let bad=0,all=0,worst=0,k=0;
 for(const [state,cams] of views(id)){
 const s={...state,time:state.time+.31,play:state.play&&state.play+.2,stride:(state.stride||0)+.55,progress:Math.min(1,state.progress+.06)};pose(a,s);pose(b,s);
 for(const c of cams)for(let v=0;v<3;v++){
  const angle=(k++)*2.399,m=[c[0]+.13,c[1]*1.04,c[2]];
  scene.add(a.root);shoot(a,m,angle,base);scene.remove(a.root);scene.add(b.root);shoot(b,m,angle,buf);scene.remove(b.root);let here=0;
  for(let i=0;i<buf.length;i+=4)if(base[i+2]){all++;if(Math.abs(buf[i]-base[i])+Math.abs(buf[i+1]-base[i+1])+Math.abs(buf[i+2]-base[i+2])>12)here++}
  bad+=here;worst=Math.max(worst,here);
 }}
 return id+': '+bad+' of '+all+' pixels differ, at most '+worst+' in one picture of '+S+' x '+S;
};`,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.bin':'dataurl'}});
const b=await launch();
try{
 const open=async()=>{
  const page=await b.newPage();page.on('pageerror',e=>console.error(e));
  page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,400))});
  await page.addScriptTag({content:text});return page;
 };
 const pages=await Promise.all([open(),open(),open()]),page=pages[0];
 const people=process.argv.slice(2).filter(a=>a[0]!=='-'),ids=people.length?people:await page.evaluate(()=>window.people);
 const queue=[...ids],found={};
 await Promise.all(pages.map(async page=>{for(let id;id=queue.shift();){
  if(check){console.log(await page.evaluate(i=>window.compare(i),id));continue}
  const [n,seen,runs]=await page.evaluate(([i,m])=>window.look(i,m),[id,more]);found[id]=[n,runs];console.log(id,n,'triangles,',seen,'ever seen');
 }}));
 // Read only now, so that several runs for different people can go side by side.
 const list=people.length&&!check?{...(await import('../src/cast-hidden.js')).hidden}:{};
 for(const id of ids)if(found[id])list[id]=found[id];
 if(!check)fs.writeFileSync('src/cast-hidden.js','// Written by qa/hidden.mjs: triangle count and runs of seen and unseen triangles.\nexport const hidden='+JSON.stringify(list,null,0).replaceAll('"],','"],\n')+';\n');
}finally{await b.close()}
