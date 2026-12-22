import * as T from 'three';
import {PI,TAU,canvas} from './carve.js';
import {iron} from './iron.js';
import {Mold,Marks} from './clue-craft.js';
import {pole,crumbs,bottle,coins,coat} from './clue-models.js';
import {meets} from './case.js';
// Physical traces of the first case. Coordinates match the places in nav.js.
export function print(){
 return canvas(128,256,c=>{
  const blot=(x,y,a,b,r=0,k=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,'+.92*k+')');g.addColorStop(.7,'rgba(255,255,255,'+.8*k+')');g.addColorStop(.88,'rgba(255,255,255,'+.4*k+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()};
  // Heel, the narrow outer edge of the sole, the ball and five toes.
  blot(60,214,25,31);blot(76,166,15,42,.1,.8);blot(80,134,18,34,-.05,.75);blot(62,96,39,29,-.16);blot(44,92,20,24);
  [[27,45,15,18],[52,29,10.5,13],[73,29,9.5,12],[91,37,8.5,11],[106,51,8,10]].forEach(([x,y,a,b])=>blot(x,y,a,b,.1));
  // Water that ran off between the steps.
  [[18,150,4],[112,190,5],[30,236,3],[104,120,3],[96,232,4]].forEach(([x,y,r])=>blot(x,y,r,r*1.3,0,.7));
 });
}
export function buildEvidence(world,material){
 const root=new T.Group();world.root.add(root);
 const items={},group=id=>{const g=items[id]=new T.Group();root.add(g);return g};
 const make=(id,x,y,z,angle,fn)=>{const g=new Mold();g.at(x,y,z,angle,fn);g.build(id,group(id),id==='coat')};
 make('pole',49.4,.012,26.2,.42,pole);
 make('scratches',33.55,.052,24.4,0,crumbs);
 make('bottle',47.4,.004,9.2,.7,bottle);
 make('coins',28.3,.002,11.9,0,coins);
 make('coat',51.1,0,32.42,PI,g=>{
  for(const x of [-.55,-.18,.18,.55]){g.post(x,.02,0,.022,2.02,iron,.75,6);g.turn(x,2.04,0,[[0,.022],[.03,.036],[.06,.03],[.17,0]],iron,.75,6)}
  for(const y of [.35,1.86])g.rod([-.68,y,0],[.68,y,0],.027,iron,.75,6);
  g.at(0,0,.15,0,coat);
 });
 const m=new Marks(),at=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
 // Only the coat pays for a real shadow. Below the pole, the bottle and the coat. The claws grip the coping.
 for(const u of [-1.1,-.6,-.1,.4,.9]){const [x,z]=at(49.4,26.2,.42,u,.01);m.add('shadow',x,.03,z,.78,.17,.42,1)}
 {const [x,z]=at(49.4,26.2,.42,1.4,.05);m.add('pool',x,.028,z,.95,.62,.42);m.add('shadow',x,.03,z,.62,.42,.42)}
 m.add('pool',48.35,.028,26.75,.8,.36,.42);
 m.add('shadow',47.4,.01,9.2,.56,.27,.7);
 m.add('claw',33.55,.0535,24.372,1.06,.53);m.add('pool',33.6,.008,24.95,1.1,.5);
 m.add('pool',51.1,.012,32.12,1.35,.72,.1);m.add('pool',51.02,.014,32.16,.8,.46,2.9);
 m.build(root);
 // Wet footprints from the bridge to the pawnshop, only in Spirit Sight. One mesh.
 const trail=group('prints'),position=[],uv=[],index=[];
 const path=new T.CatmullRomCurve3([[39.2,.03,23.6],[39.9,.03,25.4],[41.8,.03,27.6],[44.6,.03,29.2],[47.6,.03,30.1],[49.4,.03,31.9]].map(p=>new T.Vector3(...p)));
 const n=26;
 for(let i=0;i<n;i++){
  // He limps: one foot turns outwards and is set down short.
  const s=i%2?1:-1,t=(i+(s>0?-.14:0))/(n-1),p=path.getPointAt(Math.max(0,t)),d=path.getTangentAt(Math.max(0,t));
  const a=Math.atan2(-d.x,-d.z)-s*(s>0?.24:.09),c=Math.cos(a),q=Math.sin(a),x=p.x+d.z*.125*s,z=p.z-d.x*.125*s,k=position.length/3;
  for(const [u,v] of [[-1,1],[1,1],[1,-1],[-1,-1]]){const X=u*.112*-s,Z=v*.215;position.push(x+X*c+Z*q,.036,z-X*q+Z*c);uv.push((u+1)/2,(1-v)/2)}
  index.push(...(s<0?[k,k+1,k+2,k,k+2,k+3]:[k,k+2,k+1,k,k+3,k+2]));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
 const mat=new T.MeshBasicMaterial({map:print(),color:0x66ffe4,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3});
 trail.add(new T.Mesh(geo,mat));
 return (state,vision,time)=>{
  for(const a of world.places)if(items[a.id]&&a.id!=='prints')items[a.id].visible=meets(state,a.visible_if);
  const seen=state.clues.includes('footprints')?.16:0;
  mat.opacity=Math.max(seen,vision*(.82+.16*Math.sin(time*3.1)));trail.visible=mat.opacity>.01;
 };
}
