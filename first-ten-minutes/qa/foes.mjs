// Every opponent in its own fight and its own place, from the built preview page.
// node qa/foes.mjs <folder> <kind>[,<kind>] [pics|jumps] [name=value ...]     after: node build.mjs --preview
//   pics   one row of six pictures per movement: stand, walk, every blow, stagger, hurt, down
//   jumps  per movement the three largest changes of pace of a joint outside the strike itself
//   only=stand+down or only=moves, times=.2+.5, who=1 (the second singer), phase=2, hero=1 (with the detective)
//   px=300 size of a picture, dist, side, high, at, fov: the camera; trace=3 bone=forearm: the numbers around a jump
import fs from 'node:fs';
import {launch} from './browser.mjs';
const [folder='qa/foes',list='holt',mode='pics',...rest]=process.argv.slice(2),options=Object.fromEntries(rest.map(a=>a.split('=')));
fs.mkdirSync(folder,{recursive:true});
const browser=await launch(['--autoplay-policy=no-user-gesture-required']),page=await browser.newPage({viewport:{width:480,height:480}});
page.setDefaultTimeout(600000);
let failed=false;page.on('pageerror',e=>{failed=true;console.error(String(e.stack).slice(0,600))});
page.on('console',e=>{if(e.type()==='log')console.log(e.text().slice(0,2000))});
await page.exposeFunction('keep',(name,data)=>fs.writeFileSync(`${folder}/${name}.jpg`,Buffer.from(data.split(',')[1],'base64')));
await page.goto(new URL('preview.html',import.meta.url).href);
await page.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:120000});
const work=page.evaluate(async({kinds,mode,o})=>{
 const g=nebelakten,wait=async()=>{while(g.busy)await new Promise(r=>setTimeout(r,20))},number=(k,d)=>+(o[k]??d),who=number('who',0),size=number('px',300);
 g.loop=()=>{};g.quality=o.quality||'medium';g.view.resize(g.quality,false);
 for(const kind of kinds){
  if(g.bout)g.disposeFight();
  g.busy=false;g.start(true,'ninth');await wait();g.show('play');g.stage.setup('ashgrove');g.stage.setup('revier');g.fight(kind);await wait();
  const B=g.bout.bout,def=B.def,f=B.foes[who],home=B.foes.map(f=>[f.x,f.z]),hound=kind==='hound',canvas=g.view.renderer.domElement;
  const others={warden:()=>[g.stage.warden],zealots:()=>g.stage.pair,rook:()=>[g.stage.actors.rook_final],holt:()=>[g.stage.actors.holt]};
  const bodies=(g.stage.rivals?.[kind]||others[kind]?.()||[]).filter(Boolean);let root=bodies[who]?.root;
  if(!root)g.view.scene.traverse(n=>{if(/ho?und/i.test(n.name)&&!root)root=n.isMesh?n.parent:n});
  const tick=()=>{for(const a of bodies)a.root.visible=true;g.clock+=1/60;g.tick(1/60)},run=s=>{for(let t=0;t<s-1e-6;t+=1/60)tick()};
  // The detective stands before the opponent and is never tired.
  const face=()=>{const s=Math.atan2(B.p.x-f.x,B.p.z-f.z),near=number('near',2.6);B.p.x=f.x+Math.sin(s)*near;B.p.z=f.z+Math.cos(s)*near;B.p.hp=B.p.stamina=B.p.nerve=100;B.p.state='move'};
  const calm=()=>{B.lesson=-1;B.over=null;B.foes.forEach((r,i)=>{r.wait=99;if(r.state!=='stalk')B.go(r,'stalk');Object.assign(r,{hp:r.max||r.hp,flinch:0,hidden:false,intro:false,air:0,poise:0,skin:0,phase:number('phase',1)});[r.x,r.z]=home[i]});face()};
  const begin=m=>{
   if(m==='down'){B.p.state='move';f.hp=0;B.over='won';B.go(f,'down')}
   else if(m==='hurt')f.flinch=1;
   else if(m==='walk'){B.p.x+=(B.p.x-f.x)*1.2;B.p.z+=(B.p.z-f.z)*1.2;f.wait=99}
   else if(m!=='stand'){if(m==='blind')f.blind=1.2;B.go(f,m);if(def.moves[m])B.event('windup',m,[f])}
  };
  const tock=m=>{tick();B.p.hp=100;if(m==='down')B.over='won'};
  const moves=!o.only?['stand','walk',...Object.keys(def.moves),'stagger','hurt','down']:o.only==='moves'?Object.keys(def.moves):o.only.split('+');
  const spans={stand:[.3,.9,1.5,2.1,2.7,3.3],walk:[.3,.5,.7,.9,1.1,1.3],stagger:[.12,.4,.8,1.2,1.7,2.1],hurt:[.03,.1,.2,.3,.45,.7],down:[.25,.6,1,1.5,2.2,3.2]};
  // A blow: the gathering, the last moment before, the strike, what comes after.
  const beats=M=>{const [a,z]=M.hits[0],last=M.hits.at(-1);return [a*.5,a-.1,(a+z)/2,...M.hits[1]?[M.hits[1][0]-.06,(last[0]+last[1])/2,M.end-.25]:[z+.15,z+.4,M.end-.15]]};
  if(mode==='pics'){
   const sheet=document.createElement('canvas'),x=sheet.getContext('2d');const wide=Math.max(6,o.times?o.times.split('+').length:0);sheet.width=wide*size;sheet.height=moves.length*size;
   for(const [row,m] of moves.entries()){
    calm();run(.7);calm();run(.25);face();let cx=f.x,cz=f.z;const yaw=f.yaw+number('side',.65),far=number('dist',hound?5.2:4),at=o.times?o.times.split('+').map(Number):def.moves[m]?beats(def.moves[m]):spans[m]||spans.stagger;
    begin(m);
    for(let t=0,i=0;i<Math.min(wide,at.length)&&g.bout;){
     if(t<at[i]-1e-6){tock(m);t+=1/60;continue}
     if(m!=='down'){cx+=(f.x-cx)*.8;cz+=(f.z-cz)*.8}
     g.view.force();g.draw(1/60);
     const c=g.view.camera,hero=g.stage.hero.root,on=hero.visible;
     c.position.set(cx+Math.sin(yaw)*far,number('high',1.5),cz+Math.cos(yaw)*far);c.lookAt(cx,number('at',hound?.7:1),cz);c.fov=number('fov',42);c.updateProjectionMatrix();c.updateMatrixWorld();
     hero.visible=!!o.hero;g.view.force();g.view.draw(1/60,g.clock,hero.position,0,g.stage.hero,false,false);hero.visible=on;
     const w=canvas.width,h=canvas.height,s=Math.min(w,h);x.drawImage(canvas,(w-s)/2,(h-s)/2,s,s,i*size,row*size,size,size);
     x.fillStyle='#fff';x.font='13px sans-serif';x.fillText(`${kind} ${m} ${t.toFixed(2)}`,i*size+6,row*size+15);i++;
    }
    if(!g.bout){g.fight(kind);await wait();break}
   }
   await window.keep(kind+(who?'-'+who:''),sheet.toDataURL('image/jpeg',.88));
  }else{
   // Sparks, streams and threads fly as they like; only the body is measured.
   const bones=[],q=g.stage.hero.root.position.clone(),found=[],length={down:2.6,stagger:2.6,walk:1.6,hurt:.8};root.traverse(n=>{if(n.isBone&&!/^(drop|star|thread|ray|sheet|afloat|jet|wave|lash|nova|spark|bit)/.test(n.name))bones.push(n)});
   for(const m of moves){
    calm();run(.7);calm();run(.3);face();const M=def.moves[m],seen=[],jumps=[];begin(m);
    for(let i=0;i<(M?M.end+.5:length[m]||2)*60&&g.bout;i++){tock(m);root.updateMatrixWorld(true);seen.push(bones.map(n=>q.setFromMatrixPosition(n.matrixWorld).sub(root.position).toArray()))}
    for(let i=2;i<seen.length;i++){
     const t=i/60;if(M?.hits.some(([a,z])=>t>a-.16&&t<z+.06))continue;
     let top=0,k=0;bones.forEach((n,j)=>{if(o.bone&&!n.name.startsWith(o.bone))return;const e=Math.hypot(...seen[i][j].map((v,c)=>v-2*seen[i-1][j][c]+seen[i-2][j][c]));if(e>top){top=e;k=j}});jumps.push([top,t,k,i]);
    }
    const worst=jumps.sort((a,b)=>b[0]-a[0]).filter((w,i,l)=>l.findIndex(v=>Math.abs(v[1]-w[1])<.08)===i);
    for(const [e,t,k,i] of worst.slice(0,number('trace',0)))console.log(`${kind} ${m} ${bones[k].name} ${t.toFixed(2)} ${(e*100).toFixed(1)} cm\n`+seen.slice(Math.max(0,i-6),i+8).map((r,n)=>'   '+((Math.max(0,i-6)+n)/60).toFixed(3)+r[k].map(v=>(v*100).toFixed(1).padStart(8)).join('')).join('\n'));
    found.push(m.padEnd(10)+worst.slice(0,3).map(([e,t,k])=>`${(e*100).toFixed(1)} cm at ${t.toFixed(2)} ${bones[k].name}`).join(' | '));if(!g.bout){g.fight(kind);await wait();break}
   }
   console.log(`== ${kind}, ${bones.length} joints\n${found.join('\n')}`);
  }
 }
},{kinds:list.split(','),mode,o:options});
// A page that has thrown never answers.
const broken=new Promise((_,no)=>{const t=setInterval(()=>{if(failed){clearInterval(t);no(Error('The page has thrown an error.'))}},500);t.unref?.()});
try{await Promise.race([work,broken])}catch(e){console.error(e.message);process.exitCode=1}finally{await browser.close()}
