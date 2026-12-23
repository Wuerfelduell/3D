// Films the real game with its own camera and controls, one strip per scene.
// node qa/film.mjs explore holt hound ... writes qa/film-<name>.jpg
// With --clip it writes single frames to qa/motion/film-<name>-NNN.jpg.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const clip=process.argv.includes('--clip'),names=process.argv.slice(2).filter(n=>n[0]!=='-');
// Each scene: fight or map, seconds, and what happens when: [from, to, keys] or [at, function].
const scenes={
 explore:{map:'ashgrove',time:6,plan:[[.4,2,['KeyW']],[2,3.4,['KeyW','ShiftLeft']],[3.4,4.1,['KeyW','KeyA','ShiftLeft']],[4.6,5.4,['KeyS']]]},
 // Walks past someone, stops, talks, listens to the answer and leaves.
 ...Object.fromEntries(['greta','kit','halloway','price','pip'].map(id=>['meet-'+id,{map:'ashgrove',time:19,every:18,beside:id,plan:[[.6,1.7,['KeyW']],[3,'()=>nebelakten.begin(\''+id+'\')'],[10.5,'()=>nebelakten.reply(0)'],[15.5,'()=>nebelakten.free(false)'],[16,18.6,['KeyS']]]}])),
 moves:{fight:'holt',time:6,plan:[[.2,1,['KeyW']],[1,1.9,['KeyD']],[1.9,2.7,['KeyS']],[2.7,3.6,['KeyW','KeyA']],[3.6,4.6,['KeyD','ShiftLeft']],[4.6,5.5,['KeyS','ShiftLeft']]],calm:true},
 blows:{fight:'holt',time:5,plan:[[.1,o=>o.near(1.6)],[.3,o=>o.press('light')],[.8,o=>o.press('light')],[1.4,o=>o.press('heavy')],[3,o=>o.press('dodge')],[3.2,3.6,['KeyA']],[3.6,o=>o.press('dodge')]],calm:true},
 taken:{fight:'holt',time:6,plan:[[.2,o=>{o.near(1.8);o.foe('swing')}],[2,o=>{o.near(1.8);o.foe('double')}],[2,4.1,['KeyF']],[4.2,o=>{o.near(3);o.foe('charge')}]],calm:true},
 hound:{fight:'hound',time:7,plan:[[2,o=>o.foe('pounce')],[3.9,o=>{o.near(2.2);o.foe('snap')}],[6,o=>{o.near(2);o.press('heavy')}]],calm:true},
 stalk:{fight:'hound',time:6,plan:[[2.2,4,['KeyD']],[4,5,['KeyS','ShiftLeft']]]},
 houndhurt:{fight:'hound',time:7,plan:[[2,o=>{o.near(1.9);o.press('light')}],[2.7,o=>{o.near(1.9);o.press('heavy')}],[4.1,o=>{o.near(1.9);o.last();o.press('light')}]],calm:true}
};
const b=await launch(['--autoplay-policy=no-user-gesture-required']);
async function film(name){
 const S=scenes[name],p=await b.newPage({viewport:{width:640,height:360}});
 p.on('pageerror',e=>console.error(String(e.stack).slice(0,600)));
 await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
 await p.evaluate(([S,name])=>{
  const g=nebelakten;g.loop=()=>{};g.quality='low';g.view.resize('low',false);
  g.stage.setup('revier');g.stage.setup('ashgrove');g.stage.cast(g.s);
  if(S.fight==='hound'){g.s.map='ashgrove';g.s.flags.push('hound_lore')}
  if(S.fight)g.fight(S.fight);
 },[{fight:S.fight,map:S.map},name]);
 if(S.map)await p.evaluate(([m,id])=>{const g=nebelakten,s=g.stage,a=id&&s.point(id);Object.assign(g.s,{map:m,stage:'free'});s.set(m,a?a.x+Math.sin(a.home+.75)*4.9:24,a?a.z+Math.cos(a.home+.75)*4.9:17,a?a.home+.75+Math.PI:1.57);s.pitch=.16;s.cast(g.s);g.show('play');s.snap=true},[S.map,S.beside]);
 await p.addStyleTag({content:'#hud,#tools,#toast,#area,[class*=lesson]{opacity:0!important}'});
 const steps=Math.round(S.time*60),every=clip?2:S.every||5,frames=[],plan=S.plan.map(a=>a.length===2?[a[0],a[1].toString()]:a);
 await p.evaluate(([plan,calm])=>{
  window.plan=plan.map(a=>a.length===2?{at:a[0],run:(0,eval)('('+a[1]+')')}:{from:a[0],to:a[1],keys:a[2]});window.T=0;
  window.api={get o(){return nebelakten.bout.bout},near(d){const o=this.o;const a=Math.atan2(o.p.x-o.f.x,o.p.z-o.f.z);o.p.x=o.f.x+Math.sin(a)*d;o.p.z=o.f.z+Math.cos(a)*d},press(c){this.o.p.stamina=100;this.o.p.hp=100;this.o.p.state='move';nebelakten.bout.press(c)},foe(m){this.o.lesson=this.o.lesson<0?-1:1;this.o.p.hp=100;this.o.go(this.o.f,m)},last(){this.o.f.hp=1}};
  window.step=n=>{const g=nebelakten;while(n--){g.pressed.clear();for(const q of plan_())if(q.keys){if(T>=q.from&&T<q.to)q.keys.forEach(k=>g.pressed.add(k))}else if(!q.done&&T>=q.at){q.done=true;q.run(api)}
   if(calm&&g.bout&&g.bout.bout.f.state==='stalk')g.bout.bout.f.wait=9;T+=1/60;g.clock+=1/60;g.tick(1/60);if(n){const v=g.view,d=v.draw;v.draw=()=>{};g.draw(1/60);v.draw=d}}g.view.force();g.draw(1/60)};
  window.plan_=()=>window.plan;
 },[plan,!!S.calm]);
 for(let i=0;i<steps;i+=every){await p.evaluate(n=>step(n),every);frames.push((await p.screenshot({type:'jpeg',quality:85})).toString('base64'))}
 if(clip){fs.mkdirSync('qa/motion',{recursive:true});frames.forEach((f,i)=>fs.writeFileSync(`qa/motion/film-${name}-${String(i).padStart(3,'0')}.jpg`,Buffer.from(f,'base64')))}
 else{
  const sheet=await p.evaluate(async F=>{const w=320,h=240,n=8,c=document.createElement('canvas');c.width=w*n;c.height=h*Math.ceil(F.length/n);const g=c.getContext('2d');
   for(let i=0;i<F.length;i++){const m=new Image();m.src='data:image/jpeg;base64,'+F[i];await m.decode();g.drawImage(m,80,0,480,360,i%n*w,Math.floor(i/n)*h,w,h)}return c.toDataURL('image/jpeg',.88).split(',')[1]},frames);
  fs.writeFileSync(`qa/film-${name}.jpg`,Buffer.from(sheet,'base64'));
 }
 console.log(name,frames.length);await p.close();
}
const queue=names.length?names:Object.keys(scenes);
await Promise.all([0,1,2].map(async()=>{for(let n;n=queue.shift();)await film(n)}));
await b.close();
