import * as T from 'three';
import {Carve,PI,TAU,canvas,color,rnd} from './carve.js';
// Builder and surfaces for the things a detective bends down to. One painted
// sheet and one material serve every clue, so each costs a single draw call.
const SHEET=1024;
const cells={cloth:[0,0,512,512],sleeve:[512,0,256,512],label:[768,0,256,256],coin:[768,256,128,128],plain:[768,384,64,64],scrap:[832,384,192,128],wood:[0,512,512,96],brass:[0,608,512,96]};
const mix=(a,b,k)=>a+(b-a)*k;
function weave(c,w,h,r,strong=1){
 // Twill: short diagonal threads, a few thick ones, slubs and worn spots.
 c.fillStyle='#c9c6be';c.fillRect(0,0,w,h);
 for(let i=0;i<w*h/11;i++){
  const x=r()*w,y=r()*h,l=1.5+r()*2.6,k=r();
  c.strokeStyle=k<.5?'rgba(70,66,58,'+(.05+.15*r())*strong+')':'rgba(255,252,240,'+(.05+.14*r())*strong+')';
  c.lineWidth=.7+r()*.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.8);c.stroke();
 }
}
function soft(c,x,y,rx,ry,rgb,a){
 c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function sheet(){
 return canvas(SHEET,SHEET,c=>{
  const r=rnd(1851);
  const cell=(id,fn)=>{const [x,y,w,h]=cells[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  const stitch=(pts,gap=7)=>{
   c.setLineDash([]);c.strokeStyle='rgba(40,34,26,.55)';c.lineWidth=3;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();
   c.setLineDash([gap*.6,gap*.4]);c.strokeStyle='rgba(255,244,214,.75)';c.lineWidth=1.5;c.stroke();c.setLineDash([]);
  };
  cell('cloth',(w,h)=>{
   weave(c,w,h,r);
   for(let i=0;i<26;i++)soft(c,r()*w,r()*h,20+r()*60,10+r()*40,i%3?'60,52,40':'250,244,226',.1+r()*.16);
   for(const x of [w*.27,w*.73])stitch([[x,0],[x,h]],9);
   stitch([[0,h-14],[w,h-14]]);stitch([[11,0],[11,h]]);stitch([[w-11,0],[w-11,h]]);
   // An elbow patch that ended up on the skirt, sewn on by a man.
   c.save();c.translate(w*.62,h*.62);c.rotate(.09);c.fillStyle='rgba(120,96,64,.62)';c.fillRect(-34,-30,68,60);
   for(const [a,b,d,e] of [[-34,-30,34,-30],[34,-30,34,30],[34,30,-34,30],[-34,30,-34,-30]])for(let t=0;t<1;t+=.13){const x=mix(a,d,t),y=mix(b,e,t);c.strokeStyle='rgba(240,226,190,.85)';c.lineWidth=1.8;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.stroke()}
   c.restore();
  });
  cell('sleeve',(w,h)=>{weave(c,w,h,r);for(let i=0;i<14;i++)soft(c,r()*w,r()*h,20+r()*40,8+r()*18,'52,46,36',.12+r()*.16);stitch([[w*.5,0],[w*.5,h]],9)});
  cell('scrap',(w,h)=>{weave(c,w,h,r,1.5);for(let y=8;y<h;y+=22){c.fillStyle='rgba(84,48,28,.42)';c.fillRect(0,y,w,5)}for(let x=8;x<w;x+=22){c.fillStyle='rgba(84,48,28,.34)';c.fillRect(x,0,5,h)}});
  cell('wood',(w,h)=>{
   c.fillStyle='#d3c3ae';c.fillRect(0,0,w,h);
   for(let i=0;i<260;i++){const y=r()*h,x=r()*w,l=60+r()*260;c.strokeStyle=i%3?'rgba(66,34,14,'+(.1+r()*.4)+')':'rgba(255,238,206,'+(.1+r()*.35)+')';c.lineWidth=.6+r()*1.9;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*5-2,x+l*.6,y+r()*5-2,x+l,y);c.stroke()}
   for(let i=0;i<9;i++)soft(c,r()*w,r()*h,14,6,'48,22,8',.55);
  });
  cell('brass',(w,h)=>{
   c.fillStyle='#d8d4cb';c.fillRect(0,0,w,h);
   for(let i=0;i<40;i++)soft(c,r()*w,r()*h,10+r()*46,6+r()*18,i%2?'74,70,46':'255,250,232',.12+r()*.3);
   for(let i=0;i<130;i++){const x=r()*w,y=r()*h,a=r()*TAU,l=3+r()*16;c.strokeStyle=i%2?'rgba(60,46,22,.4)':'rgba(255,252,236,.6)';c.lineWidth=.6+r()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()}
   for(let i=0;i<16;i++)soft(c,r()*w,r()*h,5+r()*7,4+r()*5,'44,92,74',.6);
  });
  cell('label',(w,h)=>{
   c.fillStyle='#d9c596';c.fillRect(0,0,w,h);
   for(let i=0;i<34;i++)soft(c,r()*w,r()*h,14+r()*50,10+r()*34,i%3?'112,78,36':'250,236,200',.1+r()*.2);
   c.strokeStyle='#26303c';c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.lineWidth=1.5;c.strokeRect(20,20,w-40,h-40);
   c.fillStyle='#26303c';c.textAlign='center';c.textBaseline='middle';
   c.font='600 25px Cinzel,serif';c.fillText('OLD  TOM',w/2,50);
   c.fillRect(30,70,w-60,102);c.fillStyle='#ecd6a0';c.font='700 86px Cinzel,serif';c.fillText('GIN',w/2,126);
   c.fillStyle='#7e2c22';c.font='600 19px Cinzel,serif';c.fillText('KETTLEGATE',w/2,196);c.fillRect(w/2-46,214,92,2);
   c.fillStyle='#26303c';c.font='15px Garamond,serif';c.fillText('Distilled by the Canal',w/2,226);
   // Days of dust and rain on the paper.
   for(let i=0;i<900;i++){c.fillStyle='rgba(158,146,120,'+(.15+r()*.5)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2.4)}
   for(let i=0;i<9;i++)soft(c,r()*w,r()*h,26+r()*50,16+r()*30,'150,140,116',.3);
  });
  cell('coin',(w,h)=>{
   c.fillStyle='#b9b4aa';c.fillRect(0,0,w,h);const m=w/2;
   c.lineWidth=5;c.strokeStyle='#fffaf0';c.beginPath();c.arc(m,m,m-5,0,TAU);c.stroke();
   c.lineWidth=2;c.strokeStyle='#5c5549';c.beginPath();c.arc(m,m,m-10,0,TAU);c.stroke();
   for(let i=0;i<44;i++){const a=i*TAU/44;c.fillStyle='#fff';c.beginPath();c.arc(m+Math.cos(a)*(m-15),m+Math.sin(a)*(m-15),1.4,0,TAU);c.fill()}
   // A lamp in the middle, one penny around it.
   c.fillStyle='#fffdf6';c.strokeStyle='#5c5549';c.lineWidth=2;
   c.beginPath();c.moveTo(m-15,m-12);c.lineTo(m+15,m-12);c.lineTo(m+9,m+18);c.lineTo(m-9,m+18);c.closePath();c.fill();c.stroke();
   c.beginPath();c.moveTo(m-20,m-12);c.lineTo(m,m-30);c.lineTo(m+20,m-12);c.closePath();c.fill();c.stroke();c.fillRect(m-12,m+18,24,5);
   c.font='700 13px Cinzel,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
   for(const [word,a0,s] of [['ONE',PI,1],['PENNY',0,1]])[...word].forEach((l,i)=>{const a=a0+(i-(word.length-1)/2)*.3;c.save();c.translate(m+Math.sin(a)*(m-25),m-Math.cos(a)*(m-25));c.rotate(a);c.fillText(l,0,0);c.restore()});
  });
 });
}
// On a triangle seen exactly edge-on the relief has no direction. One such pixel is
// not a number, and the glow would spread it over a quarter of the picture.
export const steady='#include <normal_fragment_maps>\n if(!(dot(normal,normal)>.5&&dot(normal,normal)<2.))normal=normalize(vNormal)*faceDirection;';
let made;
export function clueMaterial(){
 if(made)return made;
 const map=sheet();map.colorSpace=T.SRGBColorSpace;
 // 'finish' below 1.5 is a dull to wet surface, 2 to 3 the same for metal.
 made=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:1.1,side:T.DoubleSide,roughness:1,metalness:1,envMapIntensity:1.5});
 made.onBeforeCompile=s=>{
  s.vertexShader='attribute float finish;varying float vGloss;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGloss=finish;');
  s.fragmentShader='varying float vGloss;\n'+s.fragmentShader
   .replace('#include <roughnessmap_fragment>','float clueMetal=step(1.5,vGloss);float roughnessFactor=1.-.86*clamp(vGloss-2.*clueMetal,0.,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=clueMetal*.62;')
   .replace('#include <normal_fragment_maps>',steady);
 };
 made.customProgramCacheKey=()=>'clue';
 return made;
}
const pa=new T.Vector3(),pb=new T.Vector3();
export class Mold extends Carve{
 // Simple shapes sit on the plain corner of the sheet, grids name their cell.
 vertex(x,y,z,nx,ny,nz,c,k=0,u,v,ao=1){
  const [a,b,w,h]=cells.plain;super.vertex(x,y,z,nx,ny,nz,c,k,(a+w*.5)/SHEET,1-(b+h*.5)/SHEET,ao);
 }
 // A smooth surface from a function of u and v, with normals from its own slope.
 grid(nu,nv,at,{hue=0xffffff,finish=0,cell='plain',uv=(u,v)=>[u,v],shade=null}={}){
  const pts=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)pts.push(at(i/nu,j/nv));
  const p=(i,j)=>pts[j*(nu+1)+i],same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-5;
  const wrap=same(p(0,1),p(nu,1))&&same(p(0,nv-1),p(nu,nv-1)),base=this.pos.length/3,[cx,cy,cw,ch]=cells[cell];
  const get=typeof hue==='function'?hue:()=>hue,fin=typeof finish==='function'?finish:()=>finish;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   // Rows that shrink to a point borrow the direction of their neighbour.
   const q=p(i,j),d=p(i,Math.max(0,j-1)),t=p(i,Math.min(nv,j+1));
   pb.set(t[0]-d[0],t[1]-d[1],t[2]-d[2]);if(pb.lengthSq()<1e-12)pb.set(0,1,0);
   for(const row of [j,j<nv?j+1:j,j?j-1:j]){
    const l=i?p(i-1,row):wrap?p(nu-1,row):p(0,row),r=i<nu?p(i+1,row):wrap?p(1,row):p(nu,row);
    pa.set(r[0]-l[0],r[1]-l[1],r[2]-l[2]);if(pa.lengthSq()>1e-12)break;
   }
   pa.cross(pb);if(pa.lengthSq()<1e-18)pa.set(0,1,0);pa.normalize();
   const u=i/nu,v=j/nv,[s,e]=uv(u,v);
   super.vertex(...q,pa.x,pa.y,pa.z,color(get(u,v)),fin(u,v),(cx+2+(cw-4)*s)/SHEET,1-(cy+2+(ch-4)*(1-e))/SHEET,shade?shade(u,v):1);
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+nu+1;this.indices.push(a,a+1,b+1,a,b+1,b)}
 }
 // A round bar along a curve. The radius may change with t and around the bar.
 tube(points,radius,{steps=16,sides=8,uv=(u,v)=>[v,u],...rest}={}){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),r=typeof radius==='function'?radius:()=>radius,frames=[];
  let n=null;
  for(let j=0;j<=steps;j++){
   const t=j/steps,c=curve.getPoint(t),d=curve.getTangent(t);
   if(!n){n=new T.Vector3(0,1,0);if(Math.abs(d.y)>.8)n.set(0,0,1)}
   n.addScaledVector(d,-n.dot(d)).normalize();frames.push([c,n.clone(),new T.Vector3().crossVectors(d,n)]);
  }
  this.grid(sides,steps,(u,v)=>{const [c,n,b]=frames[Math.round(v*steps)],a=u===1?0:u*TAU,k=r(v,a),x=Math.cos(a)*k,y=Math.sin(a)*k;return [c.x+n.x*x+b.x*y,c.y+n.y*x+b.y*y,c.z+n.z*x+b.z*y]},{uv,...rest});
 }
 build(id,parent=null,shadow=true){const m=this.make(clueMaterial(),parent,shadow);m.name=id;return m}
}
// Marks on the ground: contact shadows, wet patches and torn moss. All of the
// street's marks share one mesh.
const marks={shadow:[0,0,128,128],pool:[128,0,384,192],claw:[0,256,512,256]};
function markSheet(){
 return canvas(512,512,c=>{
  const r=rnd(77);
  const cell=(id,fn)=>{const [x,y,w,h]=marks[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  cell('shadow',(w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(5,6,9,.9)');g.addColorStop(.45,'rgba(5,6,9,.52)');g.addColorStop(1,'rgba(5,6,9,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  cell('pool',(w,h)=>{
   for(let i=0;i<46;i++){const a=r()*TAU,d=Math.sqrt(r())*.52;soft(c,w/2+Math.cos(a)*d*w*.62,h/2+Math.sin(a)*d*h*.6,26+r()*36,16+r()*20,'7,11,16',.42)}
   for(let i=0;i<26;i++){const a=r()*TAU,d=.34+r()*.12;soft(c,w/2+Math.cos(a)*d*w,h/2+Math.sin(a)*d*h,3+r()*7,3+r()*5,'7,11,16',.8)}
  });
  cell('claw',(w,h)=>{
   // Moss that grew over the stone, ripped open by five fingers of each hand.
   const clump=Array.from({length:44},(_,i)=>[w/2+(i%2?-1:1)*w*.23+(r()+r()-1)*w*.27,h*.45+(r()+r()-1)*h*.5,8+r()*20]);
   for(let i=0;i<2600;i++){
    const [a,b,q]=clump[i%44],t=r()*TAU,d=Math.sqrt(r())*q,k=r();
    c.fillStyle=k<.45?'rgba(14,24,14,.7)':k<.82?'rgba(30,45,22,.7)':'rgba(58,72,36,.6)';c.beginPath();c.ellipse(a+Math.cos(t)*d*1.4,b+Math.sin(t)*d,1+r()*2.4,.8+r()*1.6,r()*PI,0,TAU);c.fill();
   }
   for(const s of [-1,1])for(let j=0;j<5;j++){
    const f=(j-2)*s,len=[.4,.74,.86,.78,.5][j]*h*(.92+r()*.12),x0=w/2+s*w*.23+f*20,y0=h*.06+[46,9,0,6,24][j],n=34,lean=f*9+s*12,path=[];
    for(let i=0;i<=n;i++){const t=i/n;path.push([x0+lean*Math.pow(t,1.5)+Math.sin(t*5+j*2)*1.8,y0+len*t,6.2*Math.pow(1-t,.45)*Math.min(1,.45+t*7)*(.72+r()*.45)])}
    const strip=(k,dx,style)=>{c.fillStyle=style;c.beginPath();path.forEach(([x,y,q],i)=>c[i?'lineTo':'moveTo'](x-q*k+dx,y));[...path].reverse().forEach(([x,y,q])=>c.lineTo(x+q*k+dx,y));c.closePath();c.fill()};
    // Scraped stone beside the groove, then the groove itself with one lit wall.
    for(let i=0;i<150;i++){const [x,y,q]=path[Math.floor(r()*n)];c.fillStyle='rgba(148,138,116,'+(.12+r()*.3)+')';c.fillRect(x+(r()+r()-1)*q*2.6,y+r()*6,1+r()*1.6,3+r()*10)}
    strip(.92,0,'#8a7e66');strip(.7,-.9,'#4a443a');strip(.45,-1.5,'#191a19');
    for(let i=0;i<40;i++){const [x,y,q]=path[Math.floor(r()*n)];c.fillStyle=i%2?'rgba(176,162,134,.6)':'rgba(16,17,17,.7)';c.fillRect(x+(r()*1.6-.8)*q,y+r()*4,.8+r(),2+r()*7)}
   }
  });
 });
}
export class Marks{
 constructor(){this.g=new Carve()}
 add(id,x,y,z,w,d,angle=0,strength=1){
  const [cx,cy,cw,ch]=marks[id],g=this.g,i=g.pos.length/3,c=new T.Color(strength,strength,strength);
  g.at(x,y,z,angle,()=>{for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]])g.vertex((s-.5)*w,0,(t-.5)*d,0,1,0,c,0,(cx+cw*s)/512,1-(cy+ch*t)/512)});
  g.indices.push(i,i+3,i+2,i,i+2,i+1);
 }
 build(parent){
  const map=markSheet();map.colorSpace=T.SRGBColorSpace;
  const m=this.g.make(new T.MeshPhongMaterial({map,vertexColors:true,transparent:true,depthWrite:false,shininess:70,specular:0x2a3038,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),parent,false);
  m.name='marks';return m;
 }
}
