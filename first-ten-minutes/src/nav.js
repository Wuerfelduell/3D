import {db,has,meets} from './case.js';
import {plans,choirStands,choirKneels} from './plans.js';
import {moved4,inside4,facing4,stands4} from './plans4.js';
import {moved5,inside5,facing5,stands5,things5} from './plans5.js';
import {moved6,inside6,facing6,stands6,things6} from './plans6.js';
import {moved7,inside7,facing7,stands7,things7} from './plans7.js';
import {moved9,inside9,facing9,stands9,things9} from './plans9.js';
import {movedSide,insideSide,facingSide,heightsSide,reachSide,standsSide,thingsSide} from './plans-side.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const sq=(a,b,c,d)=>(a-c)**2+(b-d)**2;
export const reach=(p,a)=>Math.hypot(p.x-a.x,p.z-a.z);
const heights={hound:1.6,pole:.35,scratches:.95,bottle:.3,prints:.3,coat:1.55,coins:.2,kit:1.55,exit:1.75,lamp_bridge:2.55,seal:.44,rules:1.61,medkit:1.31,cot:.86,...heightsSide};
const reachById={hound:2.4,coat:2.1,scratches:2.1,pole:2,prints:2.3,marlowe:3.26,holt:3.15,barnaby:3.16,exit:2.08,lamp_bridge:2.33,seal:2.12,rules:2.48,medkit:1.95,cot:1.92,...reachSide};
// The 3D lane is shorter than the original map, so the far places move closer.
const moved={kit:[52.6,11.2],hound:[56.7,11],coins:[27.3,11.9],bottle:[47.4,9.2],pole:[49.4,26.2],scratches:[33.4,25],prints:[40.6,26.6],coat:[51.1,31.45],halloway:[47.7,31.2],price:[27.4,28.4],kit_late:[52.6,11.2],...moved4,...moved5,...moved6,...moved7,...moved9,...movedSide};
// At the station too, where furniture stands in the way.
const inside={hester_awake:[34.74,9.55],fenwick:[32.3,7.5],boots:[30.5,18],roster:[17,9.1],holt_desk:[27.3,12.9],locker:[25.1,18],cell_sigil:[9.2,14.4],...inside4,...inside5,...inside6,...inside7,...inside9,...insideSide};
const facing={halloway:'up',hester_awake:'left',fenwick:'down',...facing4,...facing5,...facing6,...facing7,...facing9,...facingSide};
export function places(map){
 const d=db.maps[map],scale=map==='revier'?1.3:2,plan=plans[map];
 if(plan)return [...d.npcs,...d.interactables].map(a=>({...a,facing:plan.face?.[a.id],npc:!!db.np[a.id]&&!a.talk,x:plan.at[a.id][0],z:plan.at[a.id][1],h:plan.high[a.id]??1.965,r:plan.reach[a.id]||2.26}));
 return [...d.npcs,...d.interactables].map(a=>{
  const [x,z]=(map==='revier'?inside:moved)[a.id]||a.tile.map(n=>n*scale);
  return {...a,facing:facing[a.id]||a.facing,npc:!!db.np[a.id]&&!a.talk,x,z,h:heights[a.id]??1.965,r:reachById[a.id]||2.26};
 });
}
export function solids(map,extra=[]){
 const blocks=extra.slice();
 if(map==='revier'){
  const rows=db.maps.revier.rows;
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const k=rows[j][i],h={I:9,H:4,B:3.6,T:1.02,E:8}[k];
   if(h)blocks.push([(i-.5)*1.3,(j-.5)*1.3,(i+.5)*1.3,(j+.5)*1.3,h]);
  }
  blocks.push([1,1.16,37,2.035,9]);
  // Third case: the constables' lockers and the boot rack along the south wall.
  blocks.push([24.1,17.72,26.1,18.4,1.95],[29.75,17.8,31.15,18.4,.7]);
 }
 // Behind the gate and up the stairs is where the camera must not go. The burnt frame of the bell stands in the chapel.
 if(map==='ebba')blocks.push([28.9,39.5,35.1,40.4,5],[36.84,15.64,37.56,17.56,2.05]);
 // The warden keeps you at a distance, but he is no wall for the camera.
 if(map==='crypt'){blocks.push([11.5,18.95,14.5,20.5,5]);const [x,z]=plans.crypt.at.warden;blocks.push([x-2.4,z-2.4,x+2.4,z+2.4,.05,'warden'])}
 if(map==='warehouse')for(const [list,id] of [[choirStands,'choir'],[choirKneels,'kneeling']])for(const [x,z] of list)blocks.push([x-.35,z-.35,x+.35,z+.35,id==='choir'?1.7:1.1,id]);
 for(const [id,[on,r,h]] of Object.entries(stands4))if(on===map){const [x,z]=plans[map].at[id];blocks.push([x-r,z-r,x+r,z+r,h,id])}
 for(const [id,[on,r,h]] of Object.entries({...stands5,...stands6,...stands7,...stands9,...standsSide}))if(on===map){const [x,z]=plans[map].at[id];blocks.push([x-r,z-r,x+r,z+r,h,id])}
 for(const things of [things5,things6,things7,things9,thingsSide])blocks.push(...things[map]||[]);
 for(let a of places(map))if(a.npc)blocks.push([a.x-.194,a.z-.194,a.x+.194,a.z+.194,1.69,a.id]);
 return blocks;
}
export function nearby(state,world,p,vision,yaw,priority=null){
 let best,score=1e3;
 for(let a of world.places){
  if(!meets(state,a.visible_if))continue;
  if(a.hidden&&!vision&&!has(state,a.clue))continue;
  const d=reach(p,a);if(d>a.r)continue;
  if(a.id==='exit'&&world.id==='ashgrove'&&p.x>1.61&&Math.sin(yaw)>.2)continue;
  const look=d>.07?(Math.sin(yaw)*(a.x-p.x)+Math.cos(yaw)*(a.z-p.z))/d:1;
  let rank=d*.60+(1-look)*.33;
  if(a.id===priority)rank-=2.2;
  if(a.id==='seal'&&vision&&!has(state,a.clue))rank-=2;
  if(a.clue&&has(state,a.clue))rank+=.8;
  if(a.id==='barnaby'&&p.z<13)continue;
  if(rank<score){score=rank;best=a}
 }
 return best;
}
export class Walk{
 constructor(solids,room,bounds=null,hang=[]){
  // Only the camera minds these: [x0,z0,x1,z1,low,high]. See lens.js.
  this.hang=hang;this.lane=!room&&!bounds;this.solids=solids;this.away=new Set();this.bounds=bounds||(room?[1.02,2.35,36.57,18.271]:[.022,6.39,57.22,31.61]);
  this.bins=new Map();
  for(let q of solids){
   const [x,z,r,b]=q;
   for(let i=Math.floor((x-1)*.5);i<=Math.floor((r+1)*.5);i++)for(let j=Math.floor((z-1)*.5);j<=Math.floor((b+1)*.5);j++){
    const id=i+128*j;if(!this.bins.has(id))this.bins.set(id,[]);this.bins.get(id).push(q);
   }
  }
 }
 valid(x,z,rad=.295){
  const [a,b,c,d]=this.bounds;
  if(x<a||z<b||x>c||z>d)return false;
  if(this.lane&&z>15.91&&z<24.277&&(x<36.26||x>41.731))return false;
  if(this.lane&&z>23.65&&x<24.07)return false;
  const bin=this.bins.get(Math.floor(x*.5)+128*Math.floor(z*.5));
  if(bin)for(let [l,t,r,b,,id] of bin){
   if(id&&this.away.has(id))continue;
   if(sq(x,z,clamp(x,l,r),clamp(z,t,b))<rad*rad)return false;
  }
  return true;
 }
 move(p,dx,dz){
  const steps=Math.ceil(Math.hypot(dx,dz)/.095);
  for(let i=0;i<steps;i++){
   if(this.valid(p.x+dx/steps,p.z))p.x+=dx/steps;
   if(this.valid(p.x,p.z+dz/steps))p.z+=dz/steps;
  }
 }
 // Analytic ray / expanded-box intersection for the camera spring arm.
 // The walking camera looks across railings, tables and crates, as long as it ends above them.
 ray(x,y,z,dx,dy,dz,ignore=null,r=.126,hang=this.hang){
  let limit=1;const across=hang===this.hang&&dy>0,low=[];
  for(let [a,b,c,d,h,id] of this.solids){
   if(id&&(id===ignore||this.away.has(id))||h+r<Math.min(y,y+dy)||a-r>Math.max(x,x+dx)||b-r>Math.max(z,z+dz)||c+r<Math.min(x,x+dx)||d+r<Math.min(z,z+dz))continue;
   const nearX=((dx>0?a-r:c+r)-x)/(dx||-1e-8),nearZ=((dz>0?b-r:d+r)-z)/(dz||-1e-8);
   const farX=((dx>0?c+r:a-r)-x)/(dx||-1e-8),farZ=((dz>0?d+r:b-r)-z)/(dz||-1e-8);
   const near=Math.max(nearX,nearZ,dy<0?(h+r-y)/dy:0,0),far=Math.min(farX,farZ,dy>0?(h+r-y)/dy:1);
   if(near>far||far<0)continue;
   if(across&&h<1.3&&y>h&&y+dy>h+.1)low.push(a-r,b-r,c+r,d+r,h+r,near);
   else if(near<limit)limit=near;
  }
  // Whoever stands under such a thing still sees himself from behind.
  for(const [a,b,c,d,y0,h] of hang){
   if(x>a-r&&x<c+r&&z>b-r&&z<d+r&&y>y0-r&&y<h+r)continue;
   let near=0,far=1;for(const [o,v,l,m] of [[x,dx,a-r,c+r],[z,dz,b-r,d+r],[y,dy,y0-r,h+r]]){if(Math.abs(v)<1e-8){if(o<l||o>m)far=-1;continue}const p=(l-o)/v,q=(m-o)/v;near=Math.max(near,Math.min(p,q));far=Math.min(far,Math.max(p,q))}
   if(near<=far&&near<limit)limit=near;
  }
  const u=x+dx*limit,v=y+dy*limit,w=z+dz*limit;
  for(let i=0;i<low.length;i+=6)if(low[i+5]<limit&&u>low[i]&&w>low[i+1]&&u<low[i+2]&&w<low[i+3]&&v<low[i+4])limit=low[i+5];
  return limit;
 }
 clear(x,z,a,b,r=.334){
  const n=Math.max(Math.ceil(Math.hypot(a-x,b-z)/.105),1);
  for(let i=1;i<=n;i++)if(!this.valid(x+(a-x)*i/n,z+(b-z)*i/n,r))return false;
  return true;
 }
 route(p,goal){
  // Optional assisted walking uses the exact same colliders as manual input.
  if(reach(p,goal)<goal.r-.09)return [];
  const step=.265,width=512,offset=256;
  const id=(i,j)=>i+offset+(j+offset)*width;
  const open=[],seen=new Set(),cost=new Map();
  const offer=n=>{
   const k=id(n.i,n.j);if(seen.has(k)||(cost.get(k)??Infinity)<=n.g)return;
   if(Math.abs(n.i)>255||Math.abs(n.j)>255)return;
   cost.set(k,n.g);n.d=reach(n,goal);n.f=n.d+n.g;
   let a=0,b=open.length;
   while(a<b){const m=a+b>>1;if(open[m].f>n.f)a=m+1;else b=m}
   open.splice(a,0,n);
  };
  offer({x:p.x,z:p.z,i:0,j:0,g:0});
  let end,best=Infinity;
  for(let iter=0;open.length&&iter<24000;iter++){
   const node=open.pop(),k=id(node.i,node.j);if(seen.has(k))continue;
   seen.add(k);
   if(node.d<goal.r-.105&&node.d<best){end=node;best=node.d}
   if(node.d<Math.min(goal.r-.27,goal.id==='kanalgeist'?2.4:goal.npc||goal.id==='seal'||goal.id==='prints'||goal.id==='hound'?1.67:1.129))break;
   if(end&&node.f>end.f+2)break;
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    if(i===0&&j===0||seen.has(id(node.i+i,node.j+j)))continue;
    const x=node.x+step*i,z=node.z+step*j;
    if(!this.valid(x,z,.337))continue;
    if(i&&j&&!this.valid((x+node.x)*.5,(z+node.z)*.5,.341))continue;
    offer({i:node.i+i,j:node.j+j,g:node.g+Math.hypot(i,j)*step,prev:node,x,z});
   }
  }
  if(!end)return null;
  let route=[];
  while(end.prev){route.push({x:end.x,z:end.z});let test=end.prev;while(test.prev&&this.clear(test.prev.x,test.prev.z,end.x,end.z))test=test.prev;end=test}
  return route.reverse();
 }
}
