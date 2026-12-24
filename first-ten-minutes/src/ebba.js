import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,color,clamp} from './carve.js';
import {quietLife} from './life.js';
import {SHOPS,ROOMS} from './relief.js';
import {mix,smooth,blend,waves,turf,bare,limb,vapour,chunk,airy,distant,tight,Etch} from './ebba-craft.js';
import {buildChapel,HOLE} from './ebba-chapel.js';
import {field,childrensGraves,robbed,hut,fence,gate,cell,PIT,LIGHTS,PERCH} from './ebba-graves.js';
import {inStages} from './stages.js';
// The graveyard and the burnt chapel of St. Ebba, on a rise above Kettlegate.
// ebba-craft.js holds the tools, ebba-chapel.js the ruin, ebba-graves.js the graves,
// the hut and the gate. This file has the ground, the trees, the view and the light.
const soft=waves(300),rough=waves(301);
const near=(v,w)=>1-smooth(w*.55,w*1.25,Math.abs(v));
// How worn the ground is: [bare earth, cobbles showing through].
function worn(x,z){
 const edge=(soft(x*.5,z*.5)-.5)*1.3,main=near(x-32+edge*.6,2.75)*(z>19.4?1:0),line=29.35+.55*Math.sin(x*.21),cross=near(z-line+edge*.5,1.75)*smooth(3,7,x)*(1-smooth(55,59.5,x));
 const yard=x>47&&z>23?near(x-53.4,6.2)*near(z-25.6,3.4):0,pit=near(x-11.6,2.3)*near(z-26.6,1.9),aisles=Math.max(near(x-20.7+edge,.85)*(z<28?1:0),near(x-43.7-edge,.85)*(z<28?1:0),near(z-21.4+edge*.5,.95)*(x>19&&x<45?1:0))*.62;
 const stones=Math.max(main*.98,cross*(.12+.42*smooth(.55,.8,rough(x*.35,z*.35))+.5*smooth(9,2,Math.abs(x-32))),yard*.1);
 return [Math.max(main,cross*.95,yard*.9,pit*.85,aisles),stones];
}
const outside=(b,x,z)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-z,0,z-b[3]));
const lines=(a,b,step,keep)=>{const o=[];for(let v=a;v<b+1e-6;v+=step)o.push(v);for(const k of keep){let j=0;o.forEach((v,i)=>{if(Math.abs(v-k)<Math.abs(o[j]-k))j=i});o[j]=k}return o};
// The rise falls away to the city in the south and east, hills lie in the north and west.
const land=(x,z)=>{const n=Math.max(0,2-z),w=Math.max(0,1-x),s=Math.max(0,z-48.5),e=Math.max(0,x-63.5);
 return (2.6*smooth(6,48,n)+2.4*smooth(6,52,w)+(soft(x*.05+9,z*.05)-.4)*3.4*smooth(3,26,Math.max(n,w)))*(1-smooth(0,30,Math.max(s,e)))-9.5*smooth(1,28,s)-8.5*smooth(2,30,e)};
function blade(g,x,z,h,r,c,lean=.5){
 const a=r()*TAU,w=.0035+r()*.0065,l=h*lean*(r()+.25),sx=Math.cos(a)*w,sz=Math.sin(a)*w,b=r()*TAU,tx=x+Math.cos(b)*l,tz=z+Math.sin(b)*l,i=g.pos.length/3,n=[Math.cos(b)*.45,.85,Math.sin(b)*.45];
 g.vertex(x-sx,-.012,z-sz,...n,c,1,0,0,.4);g.vertex(x+sx,-.012,z+sz,...n,c,1,0,0,.4);g.vertex(tx,h,tz,...n,c,1,0,1,1.12);g.indices.push(i,i+1,i+2);
}
const HAY=[0x4a573f,0x3d4c3c,0x5d5b3c,0x6a6444,0x445246,0x39483f];
function tuft(g,x,z,h,n,r,frost=0){for(let i=0;i<n;i++){const c=blend(HAY[Math.floor(r()*r()*6)],0x8b999d,frost*r()*.6).multiplyScalar(.7+r()*.6);blade(g,x+(r()-.5)*.17,z+(r()-.5)*.17,h*(.5+r()*.7),r,c)}}
function ground(earth,fine,blocks){
 const xs=lines(1,63,.62,[PIT[0],PIT[2],24,40,29.7,34.3]),zs=lines(2.6,41.4,.6063,[PIT[1],PIT[3],3.85,19.65,20.6]),small=blocks.filter(b=>b[2]-b[0]<9&&b[3]-b[1]<9),nx=xs.length,A=[];
 const point=(x,z)=>{
  const [bareness,stones]=worn(x,z),n=soft(x*.23,z*.23),m=rough(x*.9,z*.9);let ao=1,edge=9;
  for(const b of small){if(Math.abs(x-(b[0]+b[2])/2)>6||Math.abs(z-(b[1]+b[3])/2)>6)continue;const d=outside(b,x,z);if(d<edge)edge=d}
  ao=.5+.5*smooth(-.1,.75,edge);const wall=Math.min(outside([23.6,3.4,40.4,20.1],x,z),9);ao*=(.6+.4*smooth(0,1.6,wall))*(.55+.45*smooth(.2,1.3,Math.min(x-2.6,61.4-x,z-4.2,39.8-z)));
  const c=blend(0x55604a,0x6d6747,smooth(.4,.75,n)).lerp(color(0x3c4d47),smooth(.45,.8,m)*.7).multiplyScalar(ao*(.8+.4*m));
  for(const [a,b] of LIGHTS){const e=Math.exp(-((x-a)**2+(z-b)**2)*2.4);if(e>.02)c.lerp(color(0xa8583a),.3*e)}
  return {x,z,c,u:clamp(1.02-bareness*1.05-.28*smooth(.5,.8,m)-.3*(1-smooth(0,1.4,wall)),0,1),v:stones,y:(m-.5)*.02*(1-bareness)};
 };
 for(const z of zs)for(const x of xs)A.push(point(x,z));
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<nx-1;i++){
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;if(x>PIT[0]&&x<PIT[2]&&z>PIT[1]&&z<PIT[3]||x>24&&x<40&&z>3.85&&z<19.65||x>29.7&&x<34.3&&z>19&&z<20.6)continue;
  const g=earth(x,z),e=g.pos.length/3;for(const k of [(j+1)*nx+i,(j+1)*nx+i+1,j*nx+i+1,j*nx+i]){const p=A[k];g.vertex(p.x,p.y,p.z,0,1,0,p.c,0,p.u,p.v)}g.indices.push(e,e+1,e+2,e,e+2,e+3);
 }
 // Grass where nobody treads: thick at the foot of stones and walls, thin elsewhere.
 const r=rnd(2024),inside=(x,z)=>x>23.6&&x<40.4&&z>3.4&&z<20.1||x>PIT[0]-.1&&x<PIT[2]+.1&&z>PIT[1]-.1&&z<PIT[3]+.1||blocks.some(b=>x>b[0]+.03&&x<b[2]-.03&&z>b[1]+.03&&z<b[3]-.03);
 for(let i=0;i<13500;i++){const x=3+r()*58,z=4.4+r()*35.2,[b,s]=worn(x,z),n=soft(x*.23,z*.23),m=rough(x*.6,z*.6);if(r()>(1-b*1.12)*(.16+1.1*smooth(.3,.7,m))||inside(x,z))continue;tuft(i%4?fine(x,z):earth(x,z),x,z,.09+.2*m*r()+.06*n,s>.1?4:i%4?6:4,r,smooth(.5,.8,n)*.7)}
 for(const b of blocks){const w=b[2]-b[0],d=b[3]-b[1],n=Math.round((w+d)*(w+d>4?2.6:5));if(b[0]>24&&b[2]<40&&b[1]>4&&b[3]<20)continue;for(let i=0;i<n;i++){const s=r()*2*(w+d),[x,z]=s<w?[b[0]+s,b[3]+.03]:s<w+d?[b[2]+.03,b[1]+s-w]:s<2*w+d?[b[0]+s-w-d,b[1]-.03]:[b[0]-.03,b[1]+s-2*w-d];if(x<2.8||x>61.2||z<4.3||z>39.8||inside(x,z)||worn(x,z)[0]>.75)continue;tuft(i%3?fine(x,z):earth(x,z),x,z,.1+r()*r()*.24,7,r,r()*.5)}}
 // Weeds between the flagstones, dead leaves blown against everything.
 for(let i=0;i<150;i++){const x=24.7+r()*14.6,z=4.6+r()*14.4;if(rough(x*.5,z*.5)<.5||outside(HOLE,x,z)<.3||blocks.some(b=>outside(b,x,z)<.02))continue;tuft(earth(x,z),x,z,.08+r()*.13,5,r,.2)}
 for(let i=0;i<1500;i++){const x=3+r()*58,z=4.6+r()*36,s=.022+r()*.024,a=r()*TAU,c=tint([0x5a3a26,0x6d4a2c,0x47392a,0x3a332b][i%4],.7+r()*.5),g=i%3?fine(x,z):earth(x,z);if(inside(x,z)&&(x<24.6||x>39.4||z<4.5||z>19||outside(HOLE,x,z)<.05)||outside(PIT,x,z)<.1)continue;const e=g.pos.length/3,u=Math.cos(a)*s,v=Math.sin(a)*s;for(const [p,q,y] of [[u*1.6,v*1.6,.012],[-v,u,.012+r()*.03],[-u*1.6,-v*1.6,.014],[v,-u,.012+r()*.03]])g.vertex(x+p,y,z+q,p*4,1,q*4,c,1);g.indices.push(e,e+1,e+2,e,e+2,e+3)}
 for(let i=0;i<420;i++){const x=3.4+r()*57,z=4.8+r()*35;if(inside(x,z)||worn(x,z)[0]<.2&&r()<.7)continue;chunk(i%3?fine(x,z):earth(x,z),x,.008,z,.035+r()*r()*.11,r,0x59615f,.6)}
}
function hills(g){
 const xs=[],zs=[];for(let v=-74;v<=138;v+=4)xs.push(v);for(let v=-70;v<=126;v+=4)zs.push(v);const fix=(a,v)=>{let j=0;a.forEach((k,i)=>{if(Math.abs(k-v)<Math.abs(a[j]-v))j=i});a[j]=v};fix(xs,1);fix(xs,63);fix(zs,2.6);fix(zs,41.4);fix(zs,47.4);
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;if(x>1&&x<63&&z>2.6&&z<41.4||z>41.4&&z<47.4)continue;const e=g.pos.length/3;
  for(const [a,b] of [[i,j+1],[i+1,j+1],[i+1,j],[i,j]]){const X=xs[a],Z=zs[b],y=land(X,Z),n=soft(X*.09,Z*.09);g.vertex(X,y-.004,Z,(land(X-2,Z)-land(X+2,Z))/4,1,(land(X,Z-2)-land(X,Z+2))/4,blend(0x434d49,0x5c5d50,n),0,.8,0)}g.indices.push(e,e+1,e+2,e,e+2,e+3);
 }
}
// ---------------------------------------------------------------- trees
const TREES=[[24.7,36.6,9.6,.5,7,[.12,-.02]],[40.6,36.9,7.4,.34,12,[-.08,0]],[20.6,12.9,8.4,.4,21,[.05,.08]],[4.3,14.9,7.4,.34,33,[.1,.05]],[59.4,17.2,8.6,.42,41,[-.12,.04]],[45.2,16.4,6.6,.3,52,[0,-.1]],[41.9,5.9,7.8,.36,64,[.05,.02]],[5.2,34.9,7.6,.36,70,[.1,-.05]]];
function trees(put,blocks){
 for(const [x,z,h,r,s,lean] of TREES){put(cell(x,z),g=>bare(g,x,z,{h,r,seed:s,lean,levels:5,wild:.36}));blocks.push([x-r*1.15,z-r*1.15,x+r*1.15,z+r*1.15,9])}
}
function woods(north,west){
 // Just behind the fence, then thinner and paler up the hills.
 for(const [x,z,h,s] of [[17,.6,9,3],[27.2,-1.4,11,5],[36.8,-2.6,12,8],[47,.4,9,11],[57,-.6,10,13],[-1.6,8,9,15],[-2.2,21,10,17],[-1,33,9,19],[65.6,9,8,23],[66.4,30,8,27]])bare(z<2?north:west,x,z,{h,r:h*.043,seed:s,levels:4,y:land(x,z),roots:false,near:false,c:0x26272a,wild:.42});
 const r=rnd(606);
 for(let i=0;i<34;i++){
  // From the north-east round to the south-west.
  const a=mix(-.35,1.12,i/33)*PI+(r()-.5)*.1,q=40+r()*r()*52,x=32+Math.cos(a)*q,z=16-Math.sin(a)*q*.9;if(x>-4&&x<67&&z>-3||z>48)continue;
  bare(x>0?north:west,x,z,{h:6+r()*6,r:.2+r()*.14,seed:i*7+100,levels:3,y:land(x,z)-.2,roots:false,near:false,c:0x2b2f34,wild:.46});
 }
 // Belts of forest: long ragged edges of bare crowns, paler with the distance, their
 // feet lost in the mist. Two rows each, so the edge has depth.
 for(const [q,h,n,c,mist] of [[35,1.5,170,0x272d30,0x3a484c],[60,3.8,190,0x2b3337,0x43545a],[62,4.8,190,0x313b40,0x485a60],[95,6.4,200,0x3b474e,0x506268]])for(let i=0,last=null;i<=n;i++){
  const a=mix(-.42,1.2,i/n)*PI,k=q*(1+.12*(soft(i*.05,q)-.5)),x=32+Math.cos(a)*k*1.12,z=14-Math.sin(a)*k*.95,y=land(x,z)-.3,away=x>-3&&x<67&&z>-3||z>62;
  // Groups of trees, single crowns in them, twigs on those.
  const wood=smooth(.3,.62,soft(i*.045+q,3,2))*(1-smooth(44,60,z)),crowns=soft(i*.31+q,8,2),t=away?0:h*wood*(q<50?.22+1.12*crowns+.24*(r()-.4):.6+.46*crowns+.17*(r()-.4)),p=[x,y,z,t],o=last;last=p;
  if(!o||t+o[3]<.15)continue;
  const g=x>0?north:west,e=g.pos.length/3,dark=color(c),pale=color(mist);
  for(const [X,Y,Z,T] of [o,p])for(const [f,l] of [[0,pale],[.55,blend(pale,dark,.75)],[1,dark]])g.vertex(X,Y+T*f,Z,(32-X)/60,.5,(14-Z)/60,l);
  for(const j of [0,1])g.indices.push(e+j,e+j+3,e+j+4,e+j,e+j+4,e+j+1);
  if(q<90)for(let j=0;j<3;j++){const v=r(),b=[mix(o[0],x,v),mix(o[1]+o[3],y+t,v)-.05*h,mix(o[2],z,v)],s=(r()-.5)*.9,l=h*(.07+.16*r()),d=.0011*q;g.rect([b[0]-d,b[1],b[2]],[b[0]+d,b[1],b[2]],[b[0]+s*l,b[1]+l,b[2]+s*l*.4],[b[0]+s*l,b[1]+l,b[2]+s*l*.4],dark)}
 }
 // Thickets along the outer side of the fence.
 for(let i=0;i<40;i++){const n=i%3,x=n?-1+r()*66:-1.5-r()*4,z=n?1.6-r()*4:2+r()*40;for(let j=0;j<6;j++){const a=r()*TAU,l=1.1+r()*1.7;limb(n?north:west,[[x,land(x,z)-.1,z],[x+Math.cos(a)*l*.35,l*.6,z+Math.sin(a)*l*.35],[x+Math.cos(a)*l*.9,l*(.7+r()*.3),z+Math.sin(a)*l*.9]],[.022,.015,.003],3,0x2a2826)}}
}
// ---------------------------------------------------------------- Kettlegate below
function town(south,east,smoke){
 let g=south;
 const r=rnd(77),slate=[0x2c3742,0x34404b,0x2a323c],wall=[0x3c434b,0x454549,0x383e47,0x4b4744],brick=[0x4a3e39,0x43403f,0x50443c,0x403838];
 // Far things have no underside and no back worth drawing.
 const shell=(x,y,z,w,h,d,c,ao=1,top=false,k=0)=>{const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,p=z-d/2,q=z+d/2;g.rect([a,e,q],[b,e,q],[b,f,q],[a,f,q],c,k,w,h,ao);g.rect([b,e,q],[b,e,p],[b,f,p],[b,f,q],c,k,d,h,ao);g.rect([a,e,p],[a,e,q],[a,f,q],[a,f,p],c,k,d,h,ao);if(top)g.rect([a,f,q],[b,f,q],[b,f,p],[a,f,p],c)};
 const glass=(x,y,z,w,h,on)=>g.rect([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],on?on:0x1b242e,on?1.2+r()*.5:.4);
 const house=(x,z,ang,w,h,d,lit)=>g.at(x,land(x,z)-1,z,ang,()=>{
  const near=z<66&&z>50||x<90&&x>70,k=near?-1:0,c=color((near?brick:wall)[Math.floor(r()*4)]),s=slate[Math.floor(r()*3)],p=w*(.3+r()*.3),side=r()<.45;h+=1;shell(0,h/2,0,w,h,d,c,.6,false,k);
  if(side){for(const k of [-1,1]){const q=[[-w/2-.2,h-.15,k*(d/2+.3)],[w/2+.2,h-.15,k*(d/2+.3)],[w/2+.2,h+p,0],[-w/2-.2,h+p,0]];if(k<0)q.reverse();g.rect(...q,s)}for(const k of [-1,1]){const a=[k*w/2,h,d/2],b=[k*w/2,h,-d/2],t=[k*w/2,h+p-.1,0];g.rect(...(k>0?[a,b,t,t]:[b,a,t,t]),c,near?-1:0,d,p)}
   if(r()<.6){const u=(r()-.5)*w*.4,y=h+p*.35;shell(u,y,d*.26,1.3,1.2,1.4,c);g.rect([u-.8,y+.55,d*.26+.8],[u,y+1.2,d*.26+.8],[u,y+1.2,-.2],[u-.8,y+.55,-.2],s);g.rect([u,y+1.2,d*.26+.8],[u+.8,y+.55,d*.26+.8],[u+.8,y+.55,-.2],[u,y+1.2,-.2],s);if(r()<lit*2)glass(u,y,d*.26+.72,.6,.7,0xb06a28)}}
  else{const a=[-w/2,h,d/2],b=[w/2,h,d/2],t=[0,h+p,d/2];g.rect(a,b,t,t,c,k,w,p);g.rect([w/2+.3,h-.2,d/2+.2],[w/2+.3,h-.2,-d/2],[0,h+p+.05,-d/2],[0,h+p+.05,d/2+.2],s);g.rect([-w/2-.3,h-.2,-d/2],[-w/2-.3,h-.2,d/2+.2],[0,h+p+.05,d/2+.2],[0,h+p+.05,-d/2],s)}
  for(let k=0;k<1+(w>7);k++){const u=(k?-1:1)*w*(.24+r()*.15),t=h+p*(side?1:.55);shell(u,t+.2,side?0:-d*.2,.8,1.9,.7,0x453a38);shell(u,t+1.2,side?0:-d*.2,1,.16,.9,0x55524f);for(const q of [-.22,.22])g.post(u+q,t+1.28,side?0:-d*.2,.12,.4+r()*.5,0x5b3a2e,0,4,.12,false);if(r()<.24){const s=Math.sin(ang),k=Math.cos(ang);smoke.push([0,x+u*k,land(x,z)+t+1.6,z-u*s,1.3,8+r()*6,.34,3+r()*2])}}
  for(let i=0;i<Math.floor(w/1.5);i++)for(let j=0;j<Math.floor(h/2.7);j++){const u=(i-(Math.floor(w/1.5)-1)/2)*1.45,y=h-1.6-j*2.6;if(y<2)continue;const on=r()<lit;if(!near){glass(u,y,d/2+.03,.68,1.15,on&&[0xb8702a,0xa8642c,0xc4822e][i%3]);continue}
   // Close to the graves one sees into the rooms: sashes, a sill, someone's lamp.
   g.pane(u,y,d/2+.03,.8,1.3,SHOPS+Math.floor(r()*ROOMS),on?tint(0xffd9a8,1.12):color(0x141c26));g.rect([u-.5,y-.77,d/2+.14],[u+.5,y-.77,d/2+.14],[u+.5,y-.67,d/2+.14],[u-.5,y-.67,d/2+.14],0x596067);g.rect([u-.5,y-.67,d/2+.14],[u+.5,y-.67,d/2+.14],[u+.5,y-.66,d/2],[u-.5,y-.66,d/2],0x6d757b);g.rect([u-.025,y-.65,d/2+.05],[u+.025,y-.65,d/2+.05],[u+.025,y+.65,d/2+.05],[u-.025,y+.65,d/2+.05],0x23282d);g.rect([u-.4,y-.025,d/2+.055],[u+.4,y-.025,d/2+.055],[u+.4,y+.03,d/2+.055],[u-.4,y+.03,d/2+.055],0x23282d)}
 });
 // Rows step down the slope, each a little paler in the fog.
 for(const [z,n,h,s] of [[57,17,8,6.4],[71,16,12,8],[88,15,15,10],[107,13,18,13]])for(let i=0;i<n;i++)house(-26+i*s+r()*3,z+r()*5,PI+(r()-.5)*.25,5+r()*4,h+r()*4,6+r()*3,z<60?.2:.13);
 g=east;for(const [x,n,h,s] of [[84,11,8.4,7],[98,10,11.5,9],[114,8,15,12]])for(let i=0;i<n;i++)house(x+r()*4,-20+i*s+r()*3,-PI/2+(r()-.5)*.25,5+r()*4,h+r()*4,6+r()*3,x<90?.2:.13);
 // Factory stacks, the dome of the old town, a steeple.
 for(const [x,z,h,s] of [[4,82,25,1.1],[9,84,29,1.2],[13.6,83,22,1],[92,30,23,1.1],[97,34,28,1.25],[95,8,21,1],[62,98,27,1.2],[-24,86,20,1],[118,52,30,1.4]]){const y=land(x,z);g=x>66?east:south;g.post(x,y,z,1.5*s,h-y,0x3b373b,0,10,.92*s);g.post(x,h-1.4,z,1.12*s,.6,0x4a4647,0,10);g.post(x,h-.4,z,1.14*s,.5,0x2b2a2e,0,10);smoke.push([0,x,h-.3,z,3.4*s,17+r()*9,.72,11+r()*5])}
 for(const [x,z,w] of [[8,86,26],[95,22,22]])(g=x>66?east:south).at(x,land(x,z),z,x<40?PI:-PI/2,()=>{g.box(0,7,0,w,14,9,0x383d45);for(let i=0;i<5;i++){const u=(i-2)*w/5,q=w/5;g.rect([u-q/2,14,4.5],[u+q/2,14,4.5],[u+q/2,16.4,4.5],[u+q/2,16.4,4.5],0x343a43);g.rect([u-q/2,14,4.5],[u+q/2,16.4,4.5],[u+q/2,16.4,-4.5],[u-q/2,14,-4.5],0x2c3641)}for(let i=0;i<9;i++)for(const y of [6,10])g.box((i-4)*w/9.6,y,4.53,1.2,2.2,.06,(i*7+y)%5<2?0xb06a28:0x1b242e,(i*7+y)%5<2?1.35:.4)});
 g=south;const dome=(x,z,s)=>{const y=land(x,z);g.at(x,y,z,.3,()=>{g.box(0,8*s,0,15*s,16*s,15*s,0x3d4650);g.post(0,16*s,0,6.2*s,5*s,0x47525c,0,18);for(let i=0;i<14;i++)g.post(6.1*s*Math.sin(i*TAU/14),16*s,6.1*s*Math.cos(i*TAU/14),.4*s,5*s,0x566069,0,5);g.turn(0,21*s,0,[[0,6.8*s],[.5*s,6.6*s],[2.6*s,5.9*s],[4.6*s,4.4*s],[6*s,2.3*s],[6.5*s,1.2*s],[8.6*s,1.1*s],[9*s,1.5*s],[10.4*s,.15*s],[13*s,.05]],0x34444c,0,18,0,true);for(let i=0;i<5;i++)g.box((i-2)*2*s,18*s,6.2*s,.8*s,1.8*s,.1,0xa8642c,1.2)})};dome(44,112,1.15);
 for(const [x,z,h] of [[26,104,34],[84,74,31],[111,10,33]]){const y=land(x,z);g=x>66?east:south;g.box(x,(h*.55+y)/2,z,5,h*.55-y,5,0x3d434b);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])g.post(x+a*2.3,h*.55,z+b*2.3,.35,3.4,0x3d434b,0,4,.02);g.post(x,h*.55,z,2.5,h*.45,0x2d3a43,0,8,.03);for(const u of [-1,1])g.box(x,h*.46,z+u*2.52,1.2,3.2,.05,0x1b242e)}
 g=south;
 // The far side of the lane: a low wall, two posts, the first back yards.
 g.box(32,.42,47.75,96,1.1,.5,0x4c545b);g.box(32,1.02,47.75,96,.14,.66,0x5f6870);for(let i=0;i<13;i++)g.box(-16+i*8,.6,47.75,.62,1.5,.66,0x586169);
}
// ---------------------------------------------------------------- ravens
function ravenShape(g,fold=true){
 const c=0x14161b,s=0x23262f;
 g.rotate(0,.17,0,-.42,0,0,()=>{g.ball(0,0,0,.085,c,.32,9,.082,.165);g.rect([-.035,-.02,-.13],[-.055,-.035,-.33],[.055,-.035,-.33],[.035,-.02,-.13],s,.3);g.rect([.035,-.03,-.13],[.055,-.045,-.33],[-.055,-.045,-.33],[-.035,-.03,-.13],c,.3);
  if(fold)for(const k of [-1,1]){g.ball(k*.07,.012,-.03,.035,s,.36,7,.06,.17);g.rect(...(k>0?[[.085,-.01,-.02],[.06,-.02,-.27],[.05,.02,-.26],[.075,.05,-.02]]:[[-.075,.05,-.02],[-.05,.02,-.26],[-.06,-.02,-.27],[-.085,-.01,-.02]]),s,.36)}});
 g.ball(0,.285,.115,.055,c,.34,8,.052,.062);g.ball(0,.235,.085,.06,c,.3,7,.075,.06);g.rod([0,.283,.155],[0,.262,.255],.02,0x1c1d20,.6,5,.004);for(const k of [-1,1])g.ball(k*.04,.3,.142,.0085,0xbfc6cc,.9,4);
 for(const k of fold?[-1,1]:[]){g.rod([k*.035,.1,.0],[k*.035,.0,.015],.008,0x1c1d20,.4,4);for(const a of [-.5,0,.5])g.rod([k*.035,.006,.015],[k*.035+Math.sin(a)*.05,.003,.015+Math.cos(a)*.05],.005,0x1c1d20,.4,3)}
}
function ravens(root,mat,perches){
 const list=perches.map(([x,y,z,a],i)=>{const g=new Carve();ravenShape(g);const m=g.make(mat,root,false);m.name='Raven';m.position.set(x,y,z);m.rotation.y=a;m.layers.set(1);
  // Too small to see from across the field.
  const lod=new T.LOD();lod.position.set(x,y,z);m.position.set(0,0,0);lod.addLevel(m,0);lod.addLevel(new T.Object3D(),30);root.add(lod);return {m,a,s:i*3.71}});
 // One circles over the ruin on slow wings: a strip of points for each wing.
 const g=new Carve();ravenShape(g,false);const wing=g.pos.length/3,W=[[0,.055,-.11],[.2,.075,-.16],[.42,.05,-.2],[.62,-.02,-.27]];
 for(const k of [-1,1])for(const up of [1,-1]){const b=g.pos.length/3;for(const [u,f,e] of W)for(const z of [f,e])g.vertex(k*u,.18,z,0,up,0,color(0x181a20),.3);for(let i=0;i<3;i++){const q=b+i*2;if(k*up>0)g.indices.push(q,q+2,q+3,q,q+3,q+1);else g.indices.push(q,q+3,q+2,q,q+1,q+3)}}
 const f=g.make(mat,root,false);f.name='Raven in flight';f.layers.set(1);f.frustumCulled=false;const P=f.geometry.attributes.position,rest=P.array.slice(),count=P.count;f.scale.setScalar(1.5);
 return t=>{
  for(const {m,a,s} of list){
   // It sits still, turns with a jerk, then takes two short hops to the side and back.
   const c=(t*.19+s)%4,n=Math.floor(t*.6+s*2),k=smooth(0,.12,t*.6+s*2-n),w=v=>Math.sin(v*12.9898+s)*.55,hop=c>3?smooth(3,3.25,c)-smooth(3.6,3.85,c):0,jump=c>3?Math.abs(Math.sin((c-3)*PI*4))*(c<3.25||c>3.6&&c<3.85?1:0):0;
   m.rotation.y=a+mix(w(n-1),w(n),k);m.rotation.x=.05*Math.sin(t*1.7+s)+.22*Math.max(0,Math.sin(t*.37+s*5)-.8)*5;m.position.set(Math.cos(a)*hop*.12,jump*.05,-Math.sin(a)*hop*.12);
  }
  const u=t*.1,glide=smooth(.2,.7,Math.sin(t*.33)*.5+.5),beat=Math.sin(t*7.5)*glide*.85+.16;
  f.position.set(31+Math.cos(u)*15,13.5+1.5*Math.sin(u*2.3),13+Math.sin(u)*12);f.rotation.set(0,-u,-.28);f.rotation.y=Math.atan2(-Math.sin(u)*15,Math.cos(u)*12);
  for(let i=wing;i<count;i++){const X=rest[i*3],q=Math.abs(X);P.array[i*3+1]=rest[i*3+1]+Math.sin(beat*(.6+q))*q*.95;P.array[i*3]=X*(1-.16*Math.abs(beat)*q)}P.needsUpdate=true;
 };
}
// ----------------------------------------------------------------
export const buildEbba=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],smoke=[],earthMat=yield*turf(material),thin=airy(material),parts=new Map(),lands=new Map(),bones=new Carve();
 // Shared meshes by region, so the camera and the moon only draw what they see.
 const part=name=>{if(!parts.has(name))parts.set(name,[new Carve(),bones,new Etch()]);return parts.get(name)},put=(name,fn)=>fn(...part(name)),fine=(x,z)=>part(cell(x,z))[2];
 const earth=(x,z)=>{const k=(x<32?0:1)+(z<21?0:2);if(!lands.has(k))lands.set(k,new Carve());return lands.get(k)};
 const floor=new Carve(),pit=new Carve(),far=new Carve(),south=new Carve(),east=new Carve(),north=new Carve(),west=new Carve();
 yield;
 const chapel=buildChapel({put,fine,floor,blocks,lamps,life,root,material});
 yield;
 put('hut',(g,b)=>hut(g,b,blocks,lamps,life));put('gate',(g,b)=>gate(g,b,blocks,lamps,life));fence(put,blocks);
 yield;
 put(cell(11,24),(g,_,etch)=>{robbed(g,pit,blocks,lamps);childrensGraves(g,etch,blocks,life,lamps)});
 yield;
 trees(put,blocks);field(put,blocks,lamps,life);
 yield;
 ground(earth,fine,blocks);hills(far);town(south,east,smoke);woods(north,west);
 yield;
 // The moon falls through the great window and the gap in the west wall.
 for(const [x,z,w,h,a] of [[34.2,15.2,.5,6.6,.05],[35.5,16.4,.42,7.2,.045],[36.9,17.6,.5,7.6,.045],[33.4,17.9,.36,7.4,.035],[29.6,18.2,.7,5.6,.03]])smoke.push([1,x,.02,z,w,h,a]);
 yield;
 // What only the eye sees goes on layer 1: the shiny floors do not mirror it.
 const quiet=m=>{if(m)m.layers.set(1);return m};
 for(const [k,[g,,etch]] of parts){
  // Buildings have bones to throw their shadow, the fence throws its own outwards.
  const near={north:17,west:17,east:17,south:17,inside:17,hut:20,gate:17}[k],field=k[0]==='G',m=quiet(g.make(thin,root,field));if(m){m.name=k;if(!near&&!field)tight(m,root);else distant(m,root,near||19,k==='inside'?.05:near?.075:.045,g.keep,/th$|st$/.test(k)?[24.5,0,4.3,39.5,5,19.2]:null)}
  if(!etch.pos.length)continue;
  // Letters, lichen and the thick of the grass appear within some twenty metres.
  const lod=new T.LOD(),f=quiet(etch.make(earthMat,null,false)),c=f.geometry.boundingSphere.center;f.name=k+' fine';f.position.copy(c).negate();lod.position.copy(c);lod.addLevel(f,0);lod.addLevel(new T.Object3D(),21);root.add(lod);
 }
 yield;
 bones.make(material,root).name='Bones';
 for(const g of lands.values())quiet(tight(g.make(earthMat,root,false),root)).name='Earth';
 quiet(floor.make(earthMat,root,false)).name='Flagstones';quiet(pit.make(earthMat,root)).name='Clay';quiet(tight(far.make(earthMat,root,false),root)).name='Hills';
 quiet(tight(south.make(thin,root,false),root)).name='Kettlegate south';quiet(tight(east.make(thin,root,false),root)).name='Kettlegate east';quiet(tight(north.make(thin,root,false),root)).name='Woods north';quiet(tight(west.make(thin,root,false),root)).name='Woods west';
 const alive=quietLife(root,life,material.userData.noise),drift=vapour(root,smoke,material.userData.noise),birds=ravens(root,material,[...PERCH,[44.8,2.42,39.96,PI],[28.8,7.75,20.35,.2],[46.4,5.56,11.4,.9]]);
 const [hx0,hz0,hx1,hz1]=HOLE,Y=-.022;
 return {root,blocks,lamps,weather:'ash',span:[0,2,64,42],
  grounds:[['stone',[[24.5,4.3,hx0,20.6,Y],[hx1,4.3,39.5,20.6,Y],[hx0,4.3,hx1,hz0,Y],[hx0,hz1,hx1,20.6,Y],[28.6,20.6,35.4,41.4,Y],[17,27.2,28.6,31.6,Y],[35.4,27.2,47,31.6,Y],[-34,41.4,98,47.5,Y]]]],
  fumes:(i,r)=>[r()*66-1,.45+r()*.5,i%3?21+r()*18:-4+r()*8],
  mood:{fog:0x34474f,low:0x44585c,east:0x9c9871,axis:[0,0,-1],moon:[-.34,.42,-.84],from:[-14,17,-34],ember:[.4,.37,.24],density:.0155,air:[.45,.13,.45,.45],sun:0xb4cbe8,sunlight:2.4,hemi:[0x93abc8,0x4a5456,2.5],env:.46,lamps:3.1,up:3.1,lamp:1.3,exposure:1.45},
  door:chapel.door,
  update(dt,t){material.userData.clock.value=t;alive(t);drift(t);birds(t)}};
});
