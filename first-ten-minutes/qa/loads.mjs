// Which shaders are built when, and how long each place takes to appear.
// Shaders built outside a loading screen are the hitches people feel.
// node qa/loads.mjs [names] [1|2|3|4|5|6|7|9]     only the places of that case, 0 those of the side jobs
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const b=await launch(),p=await b.newPage({viewport:{width:640,height:360}}),names=process.argv.includes('names'),only=process.argv.slice(2).find(a=>/^\d$/.test(a));
p.on('pageerror',e=>console.error(e.stack));p.on('console',e=>{if(e.type()==='error')console.error(e.text())});
await p.addInitScript(()=>{
 const P=WebGL2RenderingContext.prototype,link=P.linkProgram,source=P.shaderSource,attach=P.attachShader,L=window.links=[];
 P.shaderSource=function(s,t){s.text=t;return source.call(this,s,t)};
 P.attachShader=function(q,s){(q.parts??=[]).push(s.text);return attach.call(this,q,s)};
 P.linkProgram=function(q){L.push({t:performance.now(),name:/#define SHADER_NAME (.*)/.exec(q.parts[1])?.[1].trim()||(/SKINNED|skinIndex/.test(q.parts[0])&&/define USE_SKINNING/.test(q.parts[0])?'skinned ':'')+(/SHADER_TYPE (.*)/.exec(q.parts[1])?.[1]||'custom'),size:q.parts[1].length,key:q.parts.join('')});return link.call(this,q)};
});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:120000});
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};window.tell=label=>{const l=links.splice(0),seen=window.seen??=new Set();let again=0;for(const x of l){if(seen.has(x.key))again++;seen.add(x.key)}
 return {label,shaders:l.length,again,names:l.map(x=>x.name)}}});
const marks=await p.evaluate(()=>performance.getEntriesByType('mark').map(m=>m.name+' '+Math.round(m.startTime)));
const report=r=>console.log(r.label.padEnd(34),String(r.shaders).padStart(3)+' shaders',String(r.again).padStart(3)+' built before',r.ms?r.ms+' ms':'',names?r.names.join(', '):'');
console.log(marks.join(' | '));report(await p.evaluate(()=>tell('start to title')));
// Behind the veil, then the first seconds in the open.
const go=async(label,action,arg)=>{
 const ms=await p.evaluate(async([a,arg])=>{const g=nebelakten,t=performance.now();g.busy=false;const f=g.fade(()=>new Function('g','arg',a)(g,arg));await f;return Math.round(performance.now()-t)},[action,arg]);
 report({...await p.evaluate(l=>tell(l),label),ms});
 await p.evaluate(()=>{const g=nebelakten;for(let i=0;i<4;i++){g.stage.yaw+=1.57;g.clock+=1/60;if(g.mode!=='fight')g.stage.snap=true;g.draw(1/60)}});
 report(await p.evaluate(()=>tell('  first look round')));
};
const rounds=async sec=>{
 const jumps=await p.evaluate(sec=>{const g=nebelakten,o=g.bout.bout,out=[];for(let i=0;i<sec*60&&g.bout&&!g.busy;i++){o.p.hp=100;if(i===sec*20)for(const f of o.foes||[o.f])f.hp=f.max*.48;g.clock+=1/60;g.tick(1/60);if(i%6===0){const n=links.length;g.draw(1/60);if(links.length>n)out.push((i/60).toFixed(1)+'s '+links.slice(n).map(x=>x.name).join('+'))}}return out},sec);
 report(await p.evaluate(()=>tell('  in the fight')));for(const j of jumps)console.log('     ',j);
};
const at={ashgrove:[4.5,10.4,1.5],revier:[20.8,9.5,2.6],ebba:[32,30,3.1],crypt:[13,16.4,3.1],docks:[20,16,3.1],warehouse:[15,18,3.1],nordtor:[5,12.6,1.57],theater:[4.8,12.4,1.57],uhrturm:[15,19.3,3.1],gaskanaele:[4.9,7,1.57],sternwarte:[11,16.6,3.1],giesserei:[13.4,16.6,3.1],haus_vey:[7.2,13.1,3.1],resonanzkammer:[13,18.2,3.1],ballsaal:[17,15.6,3.1],atelier:[9,11.4,3.1],spiegelkabinett:[15,12,3.1],kontor_thorne:[18.6,10.2,1.6],waisenhaus:[6.5,14.1,3.1],traumkeller:[12,12.4,3.1],krater:[7.6,31.4,2.55],kuppel:[11,16.8,3.1],zellen:[4.6,7.6,1.57],gueterbahnhof:[15.2,16.8,3.1]};
const place=m=>go(m,"g.s.map=arg[0];g.view.resize(g.quality,false);g.stage.set(arg[0],...arg[1]);g.stage.cast(g.s);g.show('play')",[m,at[m]]);
await place('ashgrove');await place('revier');if(!only||only==='1'){await go('Holt',"g.fight('holt')");await rounds(3);await go('leave',"g.disposeFight();g.stage.set('ashgrove',4.5,10.4,1.5);g.show('play')")}
const cases={0:[['giesserei','schlotgeist'],['gaskanaele','kanalgeist'],['ashgrove','harker'],['nordtor','vale'],['docks','ashdown'],['atelier'],['kontor_thorne'],['waisenhaus']],1:[['ashgrove','hound'],['revier']],2:[['ebba'],['crypt','warden']],3:[['docks'],['warehouse','zealots'],['warehouse','rook'],['crypt','warden']],4:[['nordtor'],['theater','masked'],['gaskanaele','gasgeist'],['uhrturm','clockguard'],['uhrturm','felix'],['sternwarte']],5:[['giesserei','guard'],['haus_vey','eater'],['resonanzkammer','angel'],['resonanzkammer','miriam']],6:[['ballsaal','abzug'],['atelier','negativ'],['spiegelkabinett','slime'],['spiegelkabinett','guest']],7:[['kontor_thorne','drowned'],['waisenhaus'],['traumkeller','weave'],['traumkeller','wren']],9:[['krater'],['kuppel','sternlicht'],['kuppel','starling'],['kuppel','halbgott'],['zellen'],['gueterbahnhof']]};
for(const [m,k] of only?cases[only]:Object.values(cases).flat()){
 await place(m);if(k){await go(k,"g.fight(arg)",k);await rounds(k==='warden'?24:8);await p.evaluate(()=>{if(nebelakten.bout)nebelakten.disposeFight()})}
}
await b.close();
