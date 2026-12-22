// The same views every time, in the best quality, for before and after.
// node qa/shots.mjs <name> [view,view]   writes qa/shot-<name>-<view>.jpg from the built page
// node qa/shots.mjs compare <before> <after>   joins both sets, left and right
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const [name='now',list,after]=process.argv.slice(2),b=await launch();
if(name==='compare'){
 const p=await b.newPage({viewport:{width:1920,height:566}}),src=f=>'data:image/jpeg;base64,'+readFileSync(f).toString('base64');
 for(const f of readdirSync('qa').filter(f=>f.startsWith('shot-'+list+'-'))){
  const other='qa/'+f.replace('shot-'+list+'-','shot-'+after+'-');if(!existsSync(other))continue;
  await p.setContent('<style>body{margin:0;background:#111;color:#ddd;font:18px sans-serif;display:flex}div{width:960px}img{width:960px;display:block}p{margin:0;height:26px;text-align:center}</style><div><p>'+list+'</p><img src="'+src('qa/'+f)+'"></div><div><p>'+after+'</p><img src="'+src(other)+'"></div>');
  await p.screenshot({path:'qa/'+f.replace('shot-'+list,'compare'),quality:90});
 }
 await b.close();process.exit();
}
const walk=(map,x,z,yaw,pitch=.16)=>({map,x,z,yaw,pitch}),talk=(map,id,x,z)=>({map,id,x,z}),fight=(kind,sec,move)=>({kind,sec,move});
const views={
 title:{title:true},lane:walk('ashgrove',4.5,10.4,1.5),flowers:walk('ashgrove',16.5,10.2,1.75),bridge:walk('ashgrove',34,13,1.1),canal:walk('ashgrove',38.5,20,2.6),
 east:walk('ashgrove',50,11,1.5),south:walk('ashgrove',40,27,1.45),pawnshop:walk('ashgrove',45.6,28.8,.75),
 greta:talk('ashgrove','greta',20,11),kit:talk('ashgrove','kit',50.5,11.2),price:talk('ashgrove','price',29.4,28.4),halloway:talk('ashgrove','halloway',47.7,29.2),
 station:walk('revier',20.8,9.5,2.6),office:walk('revier',24,8.2,3.6),marlowe:talk('revier','marlowe',27.3,6.4),holt:talk('revier','holt',28.6,13.6),pimm:talk('revier','pimm',12,8),barnaby:talk('revier','barnaby',10,14),
 yard:fight('holt',1.2,'swing'),hound:fight('hound',2.6,''),pounce:fight('hound',2.6,'pounce')
};
const wanted=list?list.split(','):Object.keys(views),errors=[];
const p=await b.newPage({viewport:{width:1600,height:900}});p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='high';g.stage.setup('revier');g.stage.setup('ashgrove');
 document.head.insertAdjacentHTML('beforeend','<style>#hud,#tools,#toast,#area{display:none!important}</style>')});
for(const v of wanted){
 await p.evaluate(v=>{
  const g=nebelakten,s=g.stage;if(g.bout)g.disposeFight();if(v.title)g.title();g.view.resize('high',!!v.title);g.clock=20;
  if(v.map){Object.assign(g.s,{map:v.map,stage:'free'});g.s.quests.pickpocket='active';s.set(v.map,v.x,v.z,v.yaw||0);if(v.pitch)s.pitch=v.pitch;s.cast(g.s)}
  if(v.id)g.begin(v.id);else if(v.map)g.show('play');
  if(v.kind){g.s.map=v.kind==='hound'?'ashgrove':'revier';g.fight(v.kind);const step=sec=>{for(let t=0;t<sec;t+=1/60){g.clock+=1/60;g.tick(1/60)}};step(v.sec);const o=g.bout.bout;o.lesson=v.kind==='holt'?1:-1;if(v.move){o.go(o.f,v.move);step(.8)}}
  s.snap=true;g.view.force();for(let i=0;i<3;i++){g.clock+=1/60;g.draw(1/60)}
 },views[v]);
 await p.screenshot({path:'qa/shot-'+name+'-'+v+'.jpg',quality:92,animations:'disabled'});
}
if(errors.length)console.error(errors);console.log(wanted.length+' views');await b.close();
