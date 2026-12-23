// How the camera copes with walls in every fight: how close it comes to the hero,
// how long it stays too close, and how long the opponent is out of the picture.
// PAGE=qa/preview.html node qa/camera.mjs [fight ...]     needs a build first
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const only=process.argv.slice(2),b=await launch(),p=await b.newPage({viewport:{width:640,height:360}});p.setDefaultTimeout(170000);p.on('pageerror',e=>console.error(String(e.stack).slice(0,600)));
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=window.g=nebelakten;g.loop=()=>{};window.idle=async()=>{while(g.busy)await new Promise(r=>setTimeout(r,20))}});
const fights=[['warden','second','crypt'],['zealots','third','warehouse'],['rook','third','warehouse'],['masked','fourth','theater'],['gasgeist','fourth','gaskanaele'],['clockguard','fourth','uhrturm'],['felix','fourth','uhrturm'],['guard','fifth','giesserei'],['eater','fifth','haus_vey'],['angel','fifth','resonanzkammer'],['miriam','fifth','resonanzkammer'],['abzug','sixth','ballsaal'],['negativ','sixth','atelier'],['slime','sixth','spiegelkabinett'],['guest','sixth','spiegelkabinett'],['drowned','seventh','kontor_thorne'],['weave','seventh','traumkeller'],['wren','seventh','traumkeller'],['sternlicht','ninth','kuppel'],['starling','ninth','kuppel'],['halbgott','ninth','kuppel'],['schlotgeist','side','giesserei'],['kanalgeist','side','gaskanaele'],['harker','side','ashgrove'],['vale','side','nordtor'],['ashdown','side','docks']];
for(const [kind,start] of fights){if(only.length&&!only.includes(kind))continue;
 const o=await p.evaluate(async([kind,start])=>{
  g.start(true,start);await idle();g.fight(kind);await idle();
  // The hero is driven around the whole floor, his back to every wall in turn, the opponent keeps facing him.
  const o=g.bout.bout,c=g.view.camera,V=c.position.constructor,v=new V,{x0,x1,z0,z1,x,z,r}=o.arena,mx=x??(x0+x1)/2,mz=z??(z0+z1)/2,rx=r??(x1-x0)/2,rz=r??(z1-z0)/2;
  let near=99,close=0,out=0,n=0,where=null,hidden=0;const spots=[];
  for(let k=0;k<24;k++){const a=k/24*Math.PI*2,q=Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),s=r?1:1/q;
   const px=mx+Math.sin(a)*rx*s*.98,pz=mz+Math.cos(a)*rz*s*.98,fx=px+(mx-px)*Math.min(1,2.2/Math.hypot(mx-px,mz-pz)),fz=pz+(mz-pz)*Math.min(1,2.2/Math.hypot(mx-px,mz-pz));
   for(let i=0;i<110;i++){for(const f of o.foes){f.wait=99;f.intro=false;if(o.moveOf(f)||f.state==='howl')o.go(f,'stalk');Object.assign(f,{x:fx,z:fz,vx:0,vz:0})}Object.assign(o.p,{x:px,z:pz,vx:0,vz:0,hp:100});g.clock+=1/60;g.tick(1/60);if(i<60)continue;
    c.updateMatrixWorld();const d=Math.hypot(c.position.x-px,c.position.z-pz);n++;if(d<near){near=d;where=[px,pz].map(e=>+e.toFixed(1))}if(d<1.5)close++;
    v.set(fx,1.4,fz).project(c);if(Math.abs(v.x)>.95||Math.abs(v.y)>.95||v.z>1)out++;
    // The opponent right behind the hero's back.
    const w=v.x;v.set(px,1.4,pz).project(c);if(i===109){spots.push(d.toFixed(1));if(Math.abs(w-v.x)<.1)hidden++}}
  }
  g.disposeFight();return {near:+near.toFixed(2),where,close:Math.round(close/n*100)+'%',out:Math.round(out/n*100)+'%',hidden,spots:spots.join(' ')}},[kind,start]);
 console.log(kind.padEnd(11),JSON.stringify(o));
}
await b.close();
