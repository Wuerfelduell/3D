import * as T from 'three';
import {Carve,PI,TAU,canvas,rnd} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {meets} from './case.js';
// Physical traces of the first case. Coordinates match the places in nav.js.
function print(){
 return canvas(64,128,c=>{
  const blot=(x,y,a,b,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.72,'#ddd');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()};
  blot(32,98,15,21);blot(37,66,11,22,.08);blot(30,40,19,20);
  [[14,20,6],[24,13,6.5],[34,11,7],[44,15,7.5],[54,25,9]].forEach(([x,y,r])=>blot(x,y,r,r*1.12));
 });
}
export function buildEvidence(world,material){
 const root=new T.Group();world.root.add(root);
 const items={},group=id=>{const g=items[id]=new T.Group();root.add(g);return g};
 const make=(id,fn)=>{const g=new Carve();fn(g);g.make(material,group(id))};
 make('pole',g=>g.at(49.4,.05,26.2,.42,()=>{
  g.rod([-1.35,0,0],[1.2,.03,0],.027,0x6b4a2c,0,8);
  g.rod([-1.35,0,0],[-.86,.006,0],.034,0x2d2a29,.1,8);
  for(const x of [-.8,.1,.82])g.rod([x,.02,0],[x+.06,.02,0],.036,brass,.95,8);
  g.line([[1.2,.03,0],[1.38,.035,.02],[1.47,.06,.12],[1.43,.09,.23],[1.31,.1,.23]],.019,gild,.95,7);
  g.rod([1.24,.03,0],[1.3,.05,-.13],.021,brass,.95,6);
 }));
 make('scratches',g=>{
  // Four pale gouges over the coping where a hand found hold.
  for(let k=0;k<2;k++)for(let j=0;j<4;j++){
   const x=33.12+k*.5+j*.062;
   g.rotate(x,.052,24.33,0,.12*(j-1.5),0,()=>g.box(0,0,0,.017,.008,.4-.05*Math.abs(j-1.5),0xd6cdbb));
  }
  g.box(33.6,.05,24.72,.31,.012,.22,0x3f3c37);
  g.rotate(33.78,.055,24.66,0,.7,0,()=>g.box(0,0,0,.19,.018,.13,0x76705f));
 });
 make('bottle',g=>g.rotate(47.4,.085,9.2,0,.7,PI/2,()=>g.turn(0,-.17,0,[[0,0],[0,.078],[.02,.084],[.2,.082],[.26,.045],[.29,.03],[.38,.028],[.385,.034],[.4,.034],[.4,0]],0x3d5a40,.75,12)));
 make('coat',g=>g.at(51.1,0,32.42,PI,()=>{
  for(const x of [-.55,-.18,.18,.55])g.post(x,.02,0,.022,2.1,iron,.75,6);
  for(const y of [.35,1.86])g.rod([-.68,y,0],[.68,y,0],.027,iron,.75,6);
  // Shoulders, hanging folds, sleeves and brass buttons.
  g.turn(0,.62,.15,[[0,.34,.12,.6],[.05,.35,.13],[.5,.29,.12],[.86,.25,.11],[1.08,.27,.1],[1.17,.12,.07],[1.23,.09,.06],[1.23,0]],0x5a5747,0,18);
  for(const s of [-1,1]){
   g.rod([s*.25,1.68,.15],[s*.35,.95,.18],.085,0x524f41,0,10,.064);
   g.rod([s*.345,1.02,.18],[s*.353,.94,.18],.07,0x8a8166,0,10);
   for(let j=0;j<4;j++)g.ball(s*.055,.98+j*.17,.275-.02*j,.018,gild,.98,8);
  }
  g.rod([0,1.86,.15],[0,1.93,.02],.018,iron,.8,5);
  g.box(0,.012,.2,.95,.016,.6,0x1b2529,.9);
 }));
 make('coins',g=>{
  const r=rnd(98);
  for(let j=0;j<9;j++){
   const x=27.3+j*.23+r()*.14,z=11.9+Math.sin(j*1.9)*.2;
   g.post(x,.012,z,.032,.009,j%3?0xb06b3a:gild,.98,10);
  }
  g.rotate(27.7,.025,12.2,.05,.6,.1,()=>g.box(0,0,0,.24,.012,.17,0x5d452f));
 });
 // Wet footprints from the bridge to the pawnshop, only in Spirit Sight.
 const trail=group('prints'),map=print();
 const mat=new T.MeshBasicMaterial({map,color:0x66ffe4,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
 const plane=new T.PlaneGeometry(.23,.44);plane.rotateX(-PI/2);
 const path=new T.CatmullRomCurve3([[39.2,.03,23.6],[39.9,.03,25.4],[41.8,.03,27.6],[44.6,.03,29.2],[47.6,.03,30.1],[49.4,.03,31.9]].map(p=>new T.Vector3(...p)));
 const n=26;
 for(let i=0;i<n;i++){
  const p=path.getPointAt(i/(n-1)),d=path.getTangentAt(i/(n-1)),s=i%2?1:-1;
  const m=new T.Mesh(plane,mat);m.position.set(p.x+d.z*.12*s,.036,p.z-d.x*.12*s);m.rotation.y=Math.atan2(-d.x,-d.z);m.scale.x=s;trail.add(m);
 }
 return (state,vision,time)=>{
  for(const a of world.places)if(items[a.id]&&a.id!=='prints')items[a.id].visible=meets(state,a.visible_if);
  const seen=state.clues.includes('footprints')?.16:0;
  mat.opacity=Math.max(seen,vision*(.82+.16*Math.sin(time*3.1)));trail.visible=mat.opacity>.01;
 };
}
