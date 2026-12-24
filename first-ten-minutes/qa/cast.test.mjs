import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import './takes.mjs';
import {createActor} from '../src/cast.js';

const ids=['player','holt','marlowe','pimm','greta','pip','rook','barnaby','ivy','anselm','moll','agnes','hester','hester_awake',
 'fenwick','hester_bed','miriam','tobias','nate','zealot_a','zealot_b','rook_bare','price_lamp',
 'souffleur','diva','maskenmacher','uhrmacherin','turmwaechter','gaswerker','astronom','crabb','lehrling','miriam_bell','chorwaechter','brannock','oda_vey','lilian_echo','nachtwaechter','waescherin','kaminkehrer','kind_streuner','kuenstler',
 'mews','ashcombe','fotografin','student','kutscher','wahrsagerin','offizier',
 'finch','erbe','matrose','sufragette','rattenfaenger',
  'gouvernante','benji','molly',
 'bram','starling','halbgott','gouvernante_cell','miriam_cell',
 'harker','vale','ashdown','schmuggler','schmuggler_b'];
const choir=['zealot_a','zealot_b'],armed=[...choir,'rook_bare','crabb','chorwaechter'];
const strikes={zealot_a:['attack','chorus','delay'],zealot_b:['attack','chorus','delay'],rook_bare:['attack','feint'],crabb:['attack','finale'],chorwaechter:['attack','delay']};
const full=['idle','talk','walk','run','ready','heavy','parry','attack','lunge','hurt','heal','down','dodge','inspect','victory'];
const vec=()=>new T.Vector3();
for(const id of ids)test('Articulated actor · '+id,()=>{
 const actor=createActor(id);
 const mesh=actor.root.children.find(child=>child.isSkinnedMesh);
 assert.ok(mesh);
 const geo=mesh.geometry;
 assert.equal(actor.root.children.length,1);
 for(const a of Object.values(geo.attributes)){
   assert.equal(a.count,geo.attributes.position.count);
   assert.ok(a.array.every(Number.isFinite));
 }
 assert.ok(geo.index.array.every(v=>v>=0&&v<geo.attributes.position.count));
 assert.ok(geo.attributes.skinIndex.array.every(v=>v<mesh.skeleton.bones.length));
 for(let k=0;k<geo.attributes.skinWeight.count;k++){
   const w=geo.attributes.skinWeight;
   assert.ok(Math.abs(w.getX(k)+w.getY(k)+w.getZ(k)+w.getW(k)-1)<1e-5);
 }
 const pose=(action,progress,variant=0)=>{
   actor.update(0,{time:3.71+progress,action,progress,stride:progress*6.28,variant,look:.27});
   actor.root.updateMatrixWorld(true);
   mesh.skeleton.update();
   assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite),action+' produced a non-finite joint');
 };
 pose('idle',0);
 const box=new T.Box3().setFromObject(actor.root,true);
 assert.ok(box.min.y>-.025&&box.min.y<.03,id+' feet at '+box.min.y);
 assert.ok(box.max.y>(['hester_bed','lilian_echo','benji'].includes(id)?1.15:1.3)&&box.max.y<(choir.includes(id)?2.35:2.1),id+' is '+box.max.y+' tall');
 if(id==='player'){
   assert.ok(actor.lantern);
   const p=actor.lantern.getWorldPosition(vec());
   assert.ok(p.y>.7&&p.y<1.12&&p.x>.26);
 }
 if(id==='player'||id==='holt'){
   for(const action of ['attack','heavy','lunge']){
    for(const variant of [0,1]){
      pose(action,.58,variant);
      const tip=actor.weaponTip.getWorldPosition(vec());
      const grip=actor.weapon.getWorldPosition(vec());
      assert.ok(tip.z>1.23&&tip.z<1.79,id+' '+action+' reach '+tip.z);
      assert.ok(tip.y>1.03&&tip.y<1.56);
      assert.ok(Math.abs(tip.x)<.22);
      assert.ok(tip.distanceTo(grip)>.69);
    }
   }
 }
 if(strikes[id])for(const action of strikes[id])for(const variant of action==='delay'||action==='feint'||action==='finale'?[0]:[0,1,2]){
  let reach=0;
  for(let progress=.52;progress<=.68;progress+=.01){pose(action,progress,variant);reach=Math.max(reach,actor.weaponTip.getWorldPosition(vec()).z)}
  assert.ok(reach>1.05&&reach<1.79,id+' '+action+variant+' reach '+reach);
 }
 if(armed.includes(id)||id==='holt')for(const action of ['chorus','delay','feint','guard','open','reel','blind'])for(let k=0;k<=6;k++)pose(action,k/6,k%3);
 // Felix throws his voice with the right hand, then with the left, and shows it before.
 if(id==='souffleur'){
  actor.glow(1);const [right,left]=['fist','fist'].map((n,i)=>mesh.skeleton.bones.filter(b=>b.name===n)[i]),ahead=(b,a,q,v)=>{pose(a,q,v);return b.getWorldPosition(vec()).z};
  for(const [bone,action,variant] of [[right,'aria',0],[left,'aria',1],[right,'whisper',0]])assert.ok(ahead(bone,action,.6,variant)-ahead(bone,action,.45,variant)>.3,action+variant);
  pose('high',.42);assert.ok(left.getWorldPosition(vec()).y>1.55,'phial held high');
  for(const action of ['aria','choir','high','whisper','open','down'])for(let k=0;k<=12;k++)pose(action,k/12,k%4);
 }
 // Miriam reaches out with the baton, and with the open hand in between.
 if(id==='miriam'||id==='miriam_bell'){
  const hands=mesh.skeleton.bones.filter(b=>b.name==='fist'),ahead=(b,a,q,v)=>{pose(a,q,v);return b.getWorldPosition(vec()).z};
  for(const [n,action,variant] of [[0,'attack',0],[0,'attack',1],[1,'voices',0],[0,'voices',1],[1,'voices',2]])assert.ok(ahead(hands[n],action,.58,variant)-ahead(hands[n],action,.42,variant)>.25,action+variant);
  pose('toll',.48);assert.ok(hands.every(h=>h.getWorldPosition(vec()).y>1.6),'both arms up');
  for(const action of ['attack','voices','toll','song','mask','open','down'])for(let k=0;k<=12;k++)pose(action,k/12,k%4);
 }
 // Starling throws from above, holds the glass out and lifts both arms to the star.
 if(id==='starling'||id==='halbgott'){
  const hands=mesh.skeleton.bones.filter(b=>b.name==='fist'),at=(b,a,q,v)=>{pose(a,q,v);return b.getWorldPosition(vec())};
  for(const [n,action,variant] of [[0,'attack',0],[0,'voices',0],[1,'voices',1],[0,'voices',2],[1,'voices',3],[0,'voices',4],...(id==='halbgott'?[[1,'attack',1],[0,'burn',0],[1,'burn',1],[0,'burn',2],[1,'burn',2]]:[[0,'attack',1]])])assert.ok(at(hands[n],action,.58,variant).z-at(hands[n],action,.46,variant).z>.25,action+variant);
  for(const n of [0,1])assert.ok(at(hands[n],'toll',.49).y>1.6,'both arms up');
  assert.ok(at(hands[0],'harvest',.4).z>.55,'glass held out');
  actor.lights?.(3);actor.shadow?.(1);
  for(const action of ['attack','voices','burn','song','harvest','mask','toll','open','reel','blind','down'])for(let k=0;k<=12;k++)pose(action,k/12,k%5);
 }
 // The bounties: what strikes or throws goes forward, and tied hands meet behind the back.
 const crooks={harker:[[0,'hook',0,1]],vale:[[0,'powder',0],[1,'powder',1],[0,'bottle',0],[0,'crate',0],[1,'crate',0]],ashdown:[[0,'cutlass',0],[0,'broadside',0]],schmuggler:[[0,'throw',0]],schmuggler_b:[[0,'throw',0]]}[id];
 if(crooks){
  const bones=mesh.skeleton.bones,hands=bones.filter(b=>b.name==='fist'),at=(b,a,q,v)=>{pose(a,q,v);return b.getWorldPosition(vec())};
  for(const [n,action,variant] of crooks)assert.ok(at(hands[n],action,.58,variant).z-at(hands[n],action,.46,variant).z>.25,action+variant);
  if(id==='harker')assert.ok(at(hands[0],'mast',.42).y-at(hands[0],'mast',.6).y>1,'comes down with the pole');
  for(const [lasting,behind] of [['caught',true],['bound',id.startsWith('schmuggler')],['work'],['peddle'],['watch'],['surrender']]){
   actor.update(0,{time:2,pose:lasting});actor.root.updateMatrixWorld(true);mesh.skeleton.update();
   assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite),lasting);
   if(behind){const [a,b]=hands.map(h=>h.getWorldPosition(vec()));assert.ok(a.distanceTo(b)<.16&&a.z<0,lasting+' '+a.z+' '+a.distanceTo(b))}
  }
  actor.mantle?.(0);actor.bottle?.(false);actor.flask?.(false);
  for(const action of ['hook','trip','mast','glare','powder','bottle','brew','crate','cutlass','kicks','whistle','flask','broadside','throw','open','reel','blind','down'])for(let k=0;k<=12;k++)pose(action,k/12,k%4);
  actor.mantle?.(1);actor.bottle?.(true);actor.flask?.(true);
 }
 for(const lasting of ['sit','kneel','sing','cell']){
  actor.update(0,{time:2,pose:lasting});actor.root.updateMatrixWorld(true);mesh.skeleton.update();
  assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite),lasting+' produced a non-finite joint');
 }
 actor.cap?.(1);actor.fade?.(.5);pose('idle',0);
 for(const action of full)for(let k=0;k<=6;k++)pose(action,k/6,k%2);
 actor.dispose();
});
test('The list of unseen triangles fits every figure',()=>{
 for(const id of ids){
  const count=whole=>{const a=createActor(id,whole),n=a.root.children[0].geometry.index.count/3;a.dispose();return n};
  assert.ok(count(false)<count(true),id+' changed: run node qa/hidden.mjs '+id);
  assert.ok(count(false)<=16000,id+' draws '+count(false)+' triangles');
 }
});
