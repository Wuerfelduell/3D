import * as T from 'three';
import {PI,sin,cos,tau,abs,max,min,sqrt,exp,clamp,mix,ramp,vec,shade,brass,gilt,bronze,pewter,cloth,leather,tweed,bulb} from './cast-mesh.js';

// One sculpted skin per head. Brow, sockets, nose, lips and chin are pushed out
// of the same surface, so light runs over them without seams. The numbers per
// person follow the original portraits.
const plain={w:1,jaw:1,long:0,nose:1,wing:1,hump:0,cheek:1,gaunt:.4,brow:1,lips:1,chin:1,eye:1,open:1,slope:0,thick:1,stubble:0,lines:0,corner:0,iris:0x59707a,blush:.5,ear:1};
const people={
 player:{w:.95,jaw:.92,cheek:1.2,gaunt:.8,brow:.9,slope:.0024,thick:1.05,lips:.75,open:.86,iris:0x5b7a70,corner:-.0006},
 holt:{w:1.08,jaw:1.17,nose:1.2,wing:1.25,hump:.4,brow:1.7,gaunt:.2,slope:.003,thick:1.6,lines:1,open:.74,iris:0x5b7688,blush:.9,lips:.8},
 marlowe:{w:.97,jaw:.9,cheek:1.3,gaunt:.7,brow:.6,slope:.0022,thick:.85,lines:.35,open:.86,iris:0x4d6470,lips:.9,eye:1.06,corner:-.0006,blush:.95},
 greta:{long:-.004,w:1,jaw:.88,nose:.86,wing:.9,brow:.35,slope:-.0026,thick:.75,open:1.03,iris:0x6d7a4c,lips:1.12,eye:1.1,blush:1,corner:.0012,gaunt:.1},
 kit:{long:-.011,w:1.03,jaw:.84,nose:.62,wing:.85,brow:.2,slope:-.001,thick:.8,open:1.14,iris:0x7c5a35,lips:.85,eye:1.22,blush:1,gaunt:0,cheek:.9,chin:.7,ear:1.12,corner:.001},
 pip:{long:-.01,w:1.03,jaw:.85,nose:.74,wing:.88,brow:.2,slope:-.002,thick:.8,open:1.12,iris:0x5e7a88,lips:.85,eye:1.2,blush:1.2,gaunt:0,cheek:.9,chin:.7,ear:1.12,corner:.0015},
 halloway:{w:.93,jaw:.86,long:.006,nose:1.32,wing:.95,hump:1,cheek:1.6,gaunt:1.6,brow:1.2,slope:-.0022,thick:.9,lines:1,open:.78,iris:0x6a6f5c,lips:.6,corner:-.0014,blush:.85,chin:1.25},
 price:{w:1.07,jaw:1.2,nose:1.28,wing:1.35,hump:.3,cheek:1.1,gaunt:.1,brow:1.6,slope:.0012,thick:1.5,stubble:.55,lines:.6,open:.78,iris:0x6b5136,blush:1.3,lips:.8,chin:.8},
 rook:{w:.97,jaw:1,nose:.95,brow:.9,slope:.001,iris:0x5e7f94,stubble:.12,gaunt:.5},
 pimm:{w:.97,jaw:.88,nose:.9,wing:.88,brow:.3,slope:-.0012,thick:.75,iris:0x5f7a56,lips:1.05,eye:1.06,blush:1,corner:.0008},
 barnaby:{w:1,jaw:.98,nose:1.25,wing:1.25,cheek:1.4,gaunt:1.2,brow:1.4,slope:-.003,thick:1.4,stubble:.7,lines:1,open:.7,iris:0x66777a,blush:1.4,corner:-.001},
 elias:{w:.95,jaw:.95,nose:1.12,cheek:1.6,gaunt:1.7,brow:1.2,slope:-.0036,thick:1,stubble:.7,lines:.8,open:.78,iris:0x65757a,blush:.1,corner:-.0012}
};
// Smooth through every row: a kink here would show as a crease in the cheek.
const table=rows=>{
 const n=rows.length,slope=i=>i<1||i>n-2?0:(rows[i+1][1]-rows[i-1][1])/(rows[i+1][0]-rows[i-1][0]);
 return y=>{
  let i=0;while(i<n-2&&rows[i+1][0]<y)i++;
  const [a,b]=[rows[i],rows[i+1]],h=b[0]-a[0],t=clamp((y-a[0])/h),u=t*t*(3-2*t);
  return a[1]+(b[1]-a[1])*u+slope(i)*h*t*(1-t)**2-slope(i+1)*h*t*t*(1-t);
 };
};
const W=table([[1.565,.036],[1.572,.048],[1.583,.0545],[1.6,.0615],[1.619,.067],[1.64,.0722],[1.66,.0762],[1.68,.0755],[1.7,.0757],[1.73,.0785],[1.76,.073],[1.785,.053],[1.8,.028],[1.808,.004]]);
const F=table([[1.565,.077],[1.572,.0875],[1.583,.0905],[1.594,.0868],[1.605,.0878],[1.619,.0905],[1.64,.0885],[1.66,.0855],[1.68,.083],[1.696,.0875],[1.72,.0885],[1.75,.0805],[1.78,.056],[1.8,.026],[1.808,.004]]);
const B=table([[1.565,.05],[1.6,.074],[1.619,.084],[1.65,.095],[1.7,.108],[1.74,.107],[1.77,.09],[1.79,.062],[1.808,.004]]);
const ridge=table([[1.63,0],[1.637,.003],[1.642,.0155],[1.6465,.0238],[1.6515,.0245],[1.66,.0195],[1.672,.0135],[1.684,.008],[1.695,.0042],[1.71,0]]);
const G=(...a)=>exp(-a.reduce((s,v)=>s+v*v,0));
const EYE=[.0318,1.6815],MOUTH=1.619;
const faceRows=[1.565,1.568,1.573,1.5795,1.587,1.594,1.601,1.607,1.6115,1.6155,MOUTH,1.622,1.6255,1.63,1.6345,1.6385,1.6425,1.6465,1.651,1.656,1.6615,1.6675,1.6735,1.679,1.6845,1.69,1.6955,1.7015,1.71,1.723,1.74,1.758,1.775,1.79,1.801,1.808];

function sculpt(f){
 const wide=y=>W(y)*f.w*mix(1,f.jaw,1-ramp(1.59,1.69,y));
 const relief=(x,y)=>{
  const X=abs(x)-EYE[0]*f.w,n=.0056+.0042*(1-ramp(1.648,1.668,y))*f.wing;
  return -.0092*G(X/.0155,(y-1.6835)/.0105)*(.75+.25*f.brow)+.0068*G(X/.0115,(y-EYE[1])/.0085)
   +.0042*f.brow*G(X/.021,(y-1.6985)/.0065)
   +.0047*f.cheek*G((abs(x)-.047)/.015,(y-1.657)/.0115)-.0052*f.gaunt*G((abs(x)-.047)/.0135,(y-1.627)/.0155)
   +ridge(y)*f.nose*exp(-((x/n)**2))+.0035*f.hump*G(x/.006,(y-1.671)/.0065)
   +.0088*f.wing*G((abs(x)-.0118*f.wing)/.0048,(y-1.6465)/.0052)
   +.0042*f.lips*G(x/.0185,(y-1.6238)/.0036)+.0052*f.lips*G(x/.0155,(y-1.6126)/.0043)-.0016*G(x/.0035,(y-1.6305)/.004)
   -.0022*G((abs(x)-.0235)/.006,(y-MOUTH)/.006)+.0045*f.chin*G(x/.0165,(y-1.5795)/.0095)
   -.0022*f.lines*G((abs(x)-.0255-.35*(1.644-y))/.0035)*ramp(1.606,1.616,y)*(1-ramp(1.64,1.65,y));
 };
 const shift=y=>-f.long*(1-ramp(1.57,1.68,y));
 // Point on the head: angle from the nose, height at the front, distance off the skin.
 const at=(a,y,off=0)=>{
  const s=sin(a),k=cos(a),w=wide(y);
  const x=s*(w+off),low=1-ramp(1.57,1.64,y);
  let z=k>0?F(y)*k**.86+off*k:B(y)*k+off*k;
  if(k>0)z+=relief(x,y)*ramp(0,.35,k);
  return [x,y+.043*low*(1-k)*.5*(k>0?1:1)+shift(y),z];
 };
 const front=(x,y)=>at(Math.asin(clamp(x/wide(y),-.99,.99)),y)[2];
 return {at,front,wide,shift};
}

function head(c,p,b,f,g){
 const raw=shade(p.skin,.83,.6,0,4),skin={...raw,g:raw.g*.9,b:raw.b*.78},lipColor=shade(p.lady?0x9c4038:p.kid?0xa85846:0x8c4b3c);
 const n=36,angle=i=>{const t=2*i/n-1;return PI*(.38*t+.62*t**3)};
 const tone=(x,y,z)=>{
  const front=ramp(.02,.06,z),ax=abs(x);
  const lip=clamp(1.5*G(x/.021,(y-1.6232)/.0042)*(1-ramp(.02,.026,ax))+1.5*G(x/.019,(y-1.6128)/.0045))*front*.85;
  const blush=(G((ax-.044)/.021,(y-1.65)/.017)*.75+G(x/.014,(y-1.648)/.012)*.75)*f.blush*front;
  const beard=f.stubble*(1-ramp(1.63,1.655,y+.25*max(0,.05-z)))*ramp(-.03,.03,z)*(1-lip);
  let l=1-.3*G((ax-.0318)/.016,(y-1.6875)/.0068)*front-.17*G((ax-.0318)/.015,(y-1.6715)/.004)*front*(.3+f.lines)
   -.3*G(x/.013,(y-1.6385)/.0034)*front-.13*G(x/.018,(y-1.602)/.004)*front-.2*f.lines*G((ax-.0275-.35*(1.644-y))/.003)*front*ramp(1.606,1.616,y)*(1-ramp(1.64,1.65,y));
  l*=y<1.575?.8:1;if(p.cap||p.helmet)l*=1-.32*ramp(1.7,1.725,y);
  l*=1-.1*f.gaunt*G((ax-.05)/.014,(y-1.627)/.016)*front;
  const o={...skin};
  o.r=mix(o.r,lipColor.r,lip);o.g=mix(o.g*(1-.24*blush),lipColor.g,lip);o.b=mix(o.b*(1-.25*blush),lipColor.b,lip);
  const h=shade(p.hair,.5);o.r=mix(o.r,h.r,beard*.55);o.g=mix(o.g,h.g,beard*.5);o.b=mix(o.b,h.b,beard*.45);
  o.r*=l;o.g*=l;o.b*=l;return o;
 };
 const top=p.cap||p.helmet||p.id==='greta'?31:faceRows.length-1,mouthRow=faceRows.indexOf(MOUTH);
 c.bind(b.head).weld=true;
 const part=(from,to,lower)=>{
  const pts=[];
  c.grid(to-from,n,(j,i)=>{
   const y=faceRows[from+j],q=g.at(angle(i),y);
   const x=q[0],bend=f.corner*(x/.02)**2*G(x/.03)*G((y-MOUTH)/.012)*(q[2]>0?1:0);q[1]+=bend;
   // The jaw hinges at the ear. Only the lips part; the cheeks stretch.
   const inside=1-ramp(.013,.0265,abs(x)),frontal=ramp(-.02,.05,q[2]);
   const pull=(1-ramp(1.6,1.638,y))*frontal;
   const w=lower?(y>=MOUTH?mix(.42*frontal,.96,inside*(q[2]>0?1:0)):mix(pull,.96*frontal,ramp(MOUTH,1.607,y))):y<=MOUTH?mix(.42*frontal,0,inside):pull*(1-inside*.8);
   pts.push([...q]);
   const corner=q[2]>0?.85*G((abs(x)-.021)/.0095,(y-MOUTH)/.012):0,pullJaw=clamp(w);
   return [...q,1,b.jaw.index,pullJaw,b.smile.index,min(corner,1-pullJaw)];
  },(j,i)=>tone(...pts[pts.length-1]));
 };
 part(0,mouthRow,true);part(mouthRow,top,false);
 c.weld=false;
 // Dark of the mouth and a hint of teeth, seen only while it speaks.
 c.grid(2,8,(j,i,u)=>{const x=(u-.5)*.044;return [x,MOUTH+g.shift(MOUTH)+.001+f.corner*(x/.02)**2-j*.0055,g.front(x,MOUTH)-.0045-.002*j,1,b.jaw.index,j/2]},j=>j?shade(0x2a1214):shade(0x6b5a50,.8),false,true);
 c.grid(1,8,(j,i,u)=>{const x=(u-.5)*.043*(1-.12*j);return [x,MOUTH+g.shift(MOUTH)-.0008+f.corner*(x/.02)**2+j*.0016,g.front(x,MOUTH)+.0007,1,b.smile.index,.85*G((abs(x)-.021)/.0095)]},shade(0x4a2320),false,false);
 // Ears: a shell with a raised rim and a lobe.
 for(const s of [-1,1]){
  const X=g.wide(1.665)*s,k=f.ear;
  const rim=[[.001,1.684,-.001],[.010,1.697*k-1.697*(k-1),-.010],[.0155,1.694,-.021],[.0155,1.679,-.026],[.0115,1.664,-.0215],[.0065,1.651,-.011],[.001,1.648,-.003]];
  const path=new T.CatmullRomCurve3(rim.map(([x,y,z])=>vec(X+s*x*k,1.67+(y-1.67)*k,z))).getPoints(11).map(q=>q.toArray());
  c.ball(X+s*.0065*k,1.672,-.012,.0065,.019*k,.0125,shade({...skin,g:skin.g*.82,b:skin.b*.78},.82),9,6);
  c.pipe(path,.0036,shade({...skin,g:skin.g*.88},1),6);
  c.ball(X+s*.005,1.6515,-.006,.0045,.006,.005,shade(skin,.96),7,5);
  if(p.id==='marlowe'||p.id==='greta')c.ball(X+s*.0065,1.6445,-.004,.0034,.0042,.0034,brass,7,5);
 }
 if(p.kid)for(let i=0;i<22;i++){
  const x=(i%2?1:-1)*(.006+.05*((i*.618)%1)),y=1.6555+.012*sin(i*2.7),r=.0007+.0005*((i*.37)%1),q=(u,v)=>[x+u,y+v+g.shift(y),g.front(x+u,y+v)+.0005];
  c.quad(q(-r,0),q(0,-r),q(r,0),q(0,r),shade(p.skin,.5,.7));
 }
 // Nostrils
 for(const s of [-1,1])c.ball(s*.0068*f.wing,1.6418+g.shift(1.642),g.front(s*.0068,1.6425)-.0012,.0034,.0014,.0036,shade(0x4b231d),6,4);
}

function eyes(c,p,b,f,g){
 const white=shade(0xd2c8ba,.72,.3),dark=shade(0x17100f,1,.3),lash=shade(0x1c1210,1),raw=shade(p.skin,.84,.62,0,4),lid={...raw,g:raw.g*.87,b:raw.b*.75};
 const iris=shade(f.iris,.72,.22),R=.0142,hw=.0128*f.eye;
 for(const s of [-1,1]){
  const X=EYE[0]*f.w*s,Y=EYE[1],cz=g.front(X,Y)-R+.0036;
  const on=(dx,dy,r=R)=>[X+dx,Y+dy,cz+sqrt(max(0,r*r-dx*dx*.62-dy*dy))-.0008*max(0,dx*s/hw)];
  const up=t=>.0068*f.eye*f.open*(1-abs(t)**2.2)+.0011*t,down=t=>-.0044*f.eye*(.55+.45*f.open)*(1-t*t)+.0011*t;
  c.bind(b.eyes);
  c.grid(4,10,(j,i,u)=>{const t=(2*u-1);return [...on(t*hw,mix(down(t*s),up(t*s),j/4)),j===4?.3:j===3?.72:abs(t)>.9?.75:1]},white,false);
  const r=.0061*(.6+.4*f.eye),rings=[0,.4,.42,.8,1.04],ox=-.0006*s;
  c.bind(b.gaze);
  c.grid(4,16,(j,i,u)=>{
   const dx=ox+r*rings[j]*sin(tau*u),t=dx/hw*s;
   const dy=clamp(.0006+r*rings[j]*cos(tau*u),down(t)+.0002,up(t)-.0002);return [...on(dx,dy,R+.0006),cos(tau*u)<0?1.4:.5];
  },j=>j<2?dark:j===4?shade(f.iris,.16,.3):iris,true,false);
  c.bind(b.eyes);
  c.ball(X-.0021,Y+.0026,cz+R+.0002,.0014,.0014,.0008,bulb(0xfff2dc,.75),6,4);
  c.pipe(Array.from({length:10},(_,i)=>{const t=(i/9*2-1)*1.04;return [...on(t*hw,up(clamp(t*s,-1,1)),R+.0007),.0009+.0009*(1-t*t)+(p.lady?.0005:0)]}),.001,lash,5,false);
  if(p.lady)c.pipe([[...on(s*hw*.97,up(.97),R+.0007),.0011],[...on(s*hw*1.13,up(.9)+.0011,R-.0006),.0002]],.001,lash,4);
  c.bind(b.head);
  // Upper lid with its crease, lower lid rim.
  c.grid(3,10,(j,i,u)=>{const t=2*u-1;const e=on(t*hw*1.05,up(clamp(t*s,-1,1))+[.0002,.0022,.0044,.0062][j]*(1-.35*t*t),R+[.0009,.0013,.0006,-.0018][j]);return [...e,[.86,1,.92,.66][j]]},lid,false);
  c.pipe(Array.from({length:9},(_,i)=>{const t=(i/8*2-1);return [...on(t*hw,down(t*s)-.0006,R+.0001),.0011]}),.0011,shade(lid,.92),5,false);
  // Brow: short strokes that follow the bone.
  const hair=shade(p.hair,p.warden||p.id==='marlowe'?.42:p.old?.5:.45,.8,0,5),path=[[.0105,-.0012],[.02,.0012],[.032,.0036],[.043,.0034],[.0525,-.0006]].map(([x,y],i)=>{
   const yy=1.6985+y+f.slope*(i-1.6)*.8+(s>0?.0006:0),xx=x*f.w*s;return vec(xx,yy,g.front(xx,yy)+.0011)});
  c.bind(b.brows[s<0?0:1]);
  strand(c,path,.0036*f.thick,.0016*(.6+.4*f.thick),hair,7,(q)=>vec(q.x*.6,.0,1),t=>.55+.6*sin(PI*(t*.75+.15))-.35*t);c.bind(b.head);
  if(f.lines>.5)for(const k of [0,1])c.pipe([[s*.0475*f.w,1.6805-k*.004,g.front(s*.0475*f.w,1.6805)],[s*.056*f.w,1.6812-k*.0075,g.front(s*.056*f.w,1.68)]],.0007,shade(lid,.62),4,false);
 }
}

// A flat tapered lock of hair. The texture runs along it like combed strands.
const centre=vec(0,1.69,-.008),A=vec(),N=vec(),X=vec();
function strand(c,path,w,thick,color,seg=6,normal=null,profile=t=>.62+.5*sin(PI*min(1,t*1.25))-.6*t**3){
 const curve=new T.CatmullRomCurve3(path),v=sin(path[0].x*911+path[0].y*377)*7;
 const rings=[];
 for(let j=0;j<=seg;j++){
  const t=j/seg,q=curve.getPoint(t);curve.getTangent(t,A);
  if(normal)N.copy(normal(q));else N.copy(q).sub(centre);
  N.addScaledVector(A,-N.dot(A)).normalize();X.crossVectors(A,N);
  const k=max(.04,profile(t));
  rings.push([[-1,-.3],[-.38,.72],[.38,.76],[1,-.3]].map(([x,y])=>[q.x+X.x*x*w*k+N.x*y*thick*k,q.y+X.y*x*w*k+N.y*y*thick*k,q.z+X.z*x*w*k+N.z*y*thick*k,(abs(x)>.9?.8:1.03)*mix(.86,1.06,sin(PI*t))]));
 }
 c.grid(seg,3,(j,i)=>rings[j][i],color,false,false,(j,i)=>[v+i*.333*w*14,v*.37+j/seg*.24]);
}

function hair(c,p,b,f,g){
 const base=shade(p.hair,.8,.74,0,5),deep=shade(base,.5);
 let seed=p.id.length*7919+p.id.charCodeAt(1)*131;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 c.bind(b.head);
 const under=p.cap||p.helmet||p.id==='greta',bald=p.id==='halloway';
 // Hairline: brow, temple, sideburn, behind the ear, nape.
 const line=a=>{const k=abs(a);
  if(bald)return k<.7?1.795:k<1.3?mix(1.795,1.69,ramp(.7,1.3,k)):k<1.6?1.69:mix(1.69,1.622,ramp(1.75,2.2,k));
  return k<.75?1.742:k<1.12?mix(1.742,1.705,ramp(.75,1.12,k)):k<1.5?mix(1.705,p.lady?1.69:1.668,ramp(1.12,1.4,k)):k<1.78?1.7:mix(1.7,1.612,ramp(1.78,2.3,k))};
 if(!bald||true)c.grid(7,30,(j,i,u)=>{const a=u*tau-PI,y=mix(line(a),under?1.77:1.8079,j/7);return [...g.at(a,y,j?.0048:.0004),j?1:.8]},deep,true,false,(j,i)=>[i*.13,j*.05]);
 const lock=(pts,w=.011,t=1,thick=.005,seg=6)=>strand(c,pts.map(([a,y,o])=>vec(...g.at(a,y,o))),w,thick,shade(base,t),seg);
 const tint=()=>.78+.42*rnd();
 // Short back and sides, combed down.
 const crop=(rows,len,w,o=.007,from=1.2)=>{for(let r=p.helmet?1:0;r<rows;r++){const n=11;for(let i=0;i<n;i++){
  const a=mix(from,tau-from,(i+.5*(r%2))/(n-.5)),k=a>PI?a-tau:a,y=1.735-r*.034+.006*rnd(),e=max(line(k)-.004,y-len*(.8+.5*rnd()));
  lock([[k,y,o],[k+.03,mix(y,e,.5),o+.004],[k+.1*(rnd()-.5),e,o-.003]],w*(.85+.4*rnd()),tint(),.005,4)}}};
 if(p.id==='player'||p.id==='elias'){
  crop(3,.052,.0125);
  // A restless fringe under the peak and longer locks before the ears.
  for(let i=0;i<9;i++){const a=-.8+i*.2,d=.022+.018*rnd();lock([[a-.12,1.748,.009],[a-.02,1.73,.015],[a+.1,1.73-d*.6,.011],[a+.18+.1*rnd(),1.722-d,.004]],.0095,tint(),.005,5)}
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.02+i*.12),1.735,.01],[s*(1.06+i*.12),1.705,.013],[s*(1.0+i*.13),1.672-.008*i,.01],[s*(.98+i*.17),1.652-.006*rnd(),.012]],.0095,tint(),.005,5);
  for(let i=0;i<9;i++){const a=PI+(i-4)*.24;lock([[a,1.67,.01],[a+.03,1.638,.013],[a+.09*(rnd()-.4),1.604,.012],[a+.2*(rnd()-.5),1.572-.014*rnd(),.014]],.011,tint(),.005,5)}
 }else if(p.kid){
  // Curls that push out from under the cap.
  for(let i=0;i<30;i++){const a=mix(.62,tau-.62,i/29),k=a>PI?a-tau:a,l=.018+.024*rnd()+(abs(k)>1.7?.03:0),y=1.727+.01*rnd(),d=(rnd()-.5)*.3;
   lock([[k,y,.012],[k+d,y-l*.45,.024+.008*rnd()],[k+d*1.3,y-l*.95,.022],[k+d*.4,y-l*1.25,.008],[k-d*.5,y-l*1.05,.02]],.0115,tint(),.0065,7)}
  for(let i=0;i<7;i++){const a=-.72+i*.23;lock([[a,1.745,.01],[a+.13,1.727,.017],[a+.2,1.712-.006*rnd(),.012],[a+.08,1.704,.006]],.009,tint(),.005,6)}
 }else if(p.helmet){
  crop(3,.042,.012,.005);
  for(const s of [-1,1])for(let i=0;i<3;i++)lock([[s*(1.16+i*.1),1.72,.006],[s*(1.13+i*.1),1.69,.008],[s*(1.12+i*.1),1.66-.006*i,.004]],.009,tint(),.004,4);
 }else if(p.id==='greta'){
  // Loose waves escape the kerchief at both temples and the neck.
  for(const s of [-1,1])for(let i=0;i<7;i++){const a=.42+i*.13,l=.02+i*.012;
   lock([[s*(a-.3),1.765,.012],[s*a,1.742-i*.003,.017],[s*(a+.14),1.722-l*.5,.019],[s*(a+.06+.1*rnd()),1.7-l*.8,.014],[s*(a+.2*rnd()),1.695-l*1.25,.014]],.0115,tint(),.006,7)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.3;lock([[a,1.66,.012],[a+.06,1.625,.017],[a-.05,1.592,.012],[a+.05,1.565-.02*rnd(),.018]],.013,tint(),.006,6)}
 }else if(p.id==='marlowe'||p.id==='pimm'){
  const part=-.42;
  // Swept from a side parting over the ear into a knot at the back.
  for(let i=0;i<15;i++){const h=i/14,a0=part+.05-h*.2,y0=mix(1.752,1.802,h),side=1;
   lock([[a0,y0,.006],[mix(.25,.9,h*.6),mix(1.746,1.803,h),.026],[mix(.95,1.7,h),mix(1.715,1.79,h),.022],[mix(1.7,2.3,h),mix(1.687,1.765,h),.018],[mix(2.5,2.8,h),mix(1.68,1.735,h),.016]],.0125,tint(),.008,8)}
  for(let i=0;i<10;i++){const h=i/9;
   lock([[part-.04-h*.12,mix(1.75,1.8,h),.006],[mix(-.95,-1.4,h),mix(1.732,1.79,h),.018],[mix(-1.55,-2,h),mix(1.695,1.765,h),.019],[mix(-2.45,-2.75,h),mix(1.68,1.735,h),.015]],.013,tint(),.008,7)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.26;lock([[a,1.62,.006],[a*.6+PI*.4,1.65,.013],[PI+(i-4)*.05,1.695,.017]],.014,tint(),.006,5)}
  const y=p.id==='marlowe'?1.712:1.775,z=p.id==='marlowe'?-.142:-.118;
  for(let i=0;i<13;i++){const a=i*tau/13;strand(c,[[0,.004],[.024,.02],[.041,.012],[.03,-.012]].map(([r,q],k)=>vec(r*cos(a+k*.55),y+r*sin(a+k*.55),z-q)),.014,.008,shade(base,tint()),6,q=>vec(q.x,q.y-y,q.z-z-.01))}
  c.pipe([[-.05,y+.026,z-.004,.0012],[.052,y-.016,z-.012,.002]],.002,brass,6);c.ball(.054,y-.017,z-.012,.0055,.0055,.0055,pewter,8,5);
  lock([[.5,1.737,.014],[.98,1.715,.02],[1.13,1.68,.015],[1.05,1.654,.012]],.0075,1.05,.005,7);
 }else{
  // Swept back in heavy grey waves, thinner for Halloway and the lamplighter.
  if(!bald)for(let i=0;i<13;i++){const a=-.9+i*.15,q=.02+.014*rnd(),d=.34*(rnd()-.35);
   lock([[a,1.744-.016*abs(a)+.012*(rnd()-.6),.002],[a*1.05+d,1.768,q],[a*1.2+d,1.795,q*.9],[a*1.9,1.803,q],[PI+(a>0?-1:1)*(1.35-abs(a)*.6),1.775,.014]],.0155,tint(),.009,8)}
  if(bald)for(let i=0;i<7;i++){const a=-.75+i*.25;lock([[a,1.788,.001],[a*1.4,1.8,.007],[a*2.4,1.8,.008],[PI-(PI-abs(a)*2.9)*.4*(a<0?-1:1),1.765,.009]],.012,tint(),.004,6)}
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7,y=mix(1.692,1.768,h),q=(p.warden?.016:.006)+(p.warden?.008:.003)*rnd();
   lock([[s*(1.16-.18*h),y-.006,.003],[s*1.45,y+.006*rnd(),q],[s*1.95,y+.012*(rnd()-.4),q],[s*2.5,y-.02*rnd(),q*.9],[s*(2.75+.25*rnd()),y-.034+.034*rnd(),q*1.5]],p.warden?.0135:.0115,tint(),p.warden?.008:.0045,7)}
  for(let i=0;i<13;i++){const a=PI+(i-6)*.21;lock([[a,1.74-.02*(i%2),.013],[a+.04,1.7,.017],[a,1.655,.013],[a+.1*(rnd()-.5),1.612-.012*rnd(),.014]],.0145,tint(),.007,6)}
  if(p.warden)for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.27-.05*i),1.7-.014*i,.003],[s*(1.22-.06*i),1.676-.014*i,.007],[s*(1.17-.06*i),1.658-.014*i,.002]],.0085,tint(),.005,4);
 }
 // Moustaches: Holt's silver one, Price's walrus.
 if(p.warden||p.id==='price'){
  const m=p.warden?1.15:1.2,drop=p.warden?.004:.009;
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7,y=1.6355-h*.009,x1=.037+.006*sin(h*PI)+(p.warden?.006:0);
   strand(c,[[.0015,y,.0055],[.014,y-.0005-.003*h,.0095],[.026,y-.004-.005*h,.0085],[x1,y-.011-drop+(p.warden?.004:0)-.004*h,.0035]].map(([x,yy,o])=>vec(s*x,yy+g.shift(yy),g.front(s*x,max(yy,1.61))+o*m-(x<.01?ridge(yy)*f.nose*.75:0))),p.warden?.0055:.0064,.004,shade(base,tint()*1.08),6,q=>vec(q.x*.5,-.15,1))}
  if(!p.warden)for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.27-.07*i),1.692-i*.011,.002],[s*(1.2-.1*i),1.672-i*.01,.0055],[s*(1.1-.13*i),1.652-i*.0075,.001]],.0095,tint(),.004,4);
 }
 if(p.id==='barnaby'||p.id==='elias'){
  c.bind(b.jaw);
  for(let i=0;i<24;i++){const a=-1.25+2.5*i/23,y=1.6-.006*cos(a)-.004*rnd();lock([[a,y+.004,0],[a*.95,y-.014,.006],[a*.9,y-.028,.005]],.0075,tint()*.7,.004,3)}
 }
}

function glasses(c,p,b,f,g){
 c.bind(b.head);
 const z=g.front(EYE[0],1.68)+.014,wire=p.id==='halloway'?gilt:brass;
 for(const s of [-1,1]){
  c.pipe(Array.from({length:19},(_,j)=>{const a=tau*j/18;return [s*(.0325+.0185*cos(a)),1.676+.0155*sin(a),z-.004*cos(a)-.002]}),.00095,wire,5,false);
  c.pipe([[s*.051,1.679,z-.006],[s*.066,1.681,.052],[s*.079,1.683,.002],[s*.0815,1.676,-.012]],.0009,bronze,4);
 }
 c.pipe([[-.0145,1.678,z],[-.006,1.6825,z+.004],[.006,1.6825,z+.004],[.0145,1.678,z]],.001,wire,5);
}

function flatcap(c,p){
 // Eight panels gathered under a button, the crown sagging over the band.
 const hat=tweed(p.hat),dark=shade(hat,.55),kid=p.kid,patch=tweed(0x6d4632),size=kid?1.12:1.02;
 const back=kid?.02:0,tip=(x,y,z)=>[x,y+.004+(kid?.012:.004)-(kid?-.02:.1)*(z+.01)-.05*x,z-back*.6];
 c.grid(3,24,(j,i,u)=>{const a=tau*u,r=[.089,.0925,.0925,.09][j],y=[1.716,1.718,1.737,1.744][j];return [...tip(r*sin(a),y,r*1.13*cos(a)-.004),[.45,.6,.75,.6][j]]},dark);
 // Peak: curved down at the sides, stitched edge, dark underside.
 const peak=(j,u,o)=>{const t=2*u-1,a=t*1.08,e=j/4,r=.09+e*(.052*(1-.32*t*t));return [r*sin(a)*.98,1.733+(kid?.017:.004)-(kid?0:.1)*cos(a)*(r*1.1)*.3-.011*e*e-.019*e*abs(t)**2+o,r*1.12*cos(a)-.004]};
 c.grid(4,16,(j,i,u)=>[...peak(j,u,.0035),j===4?.8:1],shade(hat,.88),false,true);
 c.grid(4,8,(j,i,u)=>[...peak(j,u,-.0015),.4+.1*j],dark,false);
 c.pipe(Array.from({length:17},(_,i)=>peak(4,i/16,.001)),.0032,shade(hat,.72),5);
 const rows=[[1.737,.092,.7],[1.739,.112,.68],[1.748,.1275,.9],[1.762,.131,1.03],[1.778,.1235,1.05],[1.794,.098,1.06],[1.805,.06,1.07],[1.81,.02,1.02],[1.811,.003,1]];
 const crown=(j,a,o=0)=>{const [y,r,l]=rows[j],q=abs(sin(a*4+PI/8*0)),sag=ramp(1,3,j)*(1-ramp(5,8,j));
  const R=(r*size+o)*(1+.022*q*sag)*(1+.03*sin(a*3+1.2)*sag);
  return [...tip(R*sin(a),y+o*.8-.008*sag*(1-cos(a))*.5+.004*sin(a*2+.6)*sag+.004*q*ramp(4,6,j),R*1.1*cos(a)-.008),l*(.88+.14*q)]};
 c.grid(rows.length-1,kid?32:28,(j,i,u)=>crown(j,tau*u),(j,i)=>kid&&((i>=4&&i<8)||(i>=20&&i<24))&&j>2&&j<6?patch:hat);
 for(let k=0;k<8;k++)c.pipe(rows.slice(1,8).map((_,j)=>{const q=crown(j+1,k*PI/4,.0004);return q.slice(0,3)}),.0016,shade(hat,.6),3,false);
 const button=tip(0,1.813,-.008);c.ball(...button,.0095,.0045,.0095,dark,9,5);
}

function police(c,p){
 // Tall cork helmet: narrow brim, ribbed band, star plate, rose on top.
 const wool=cloth(p.hat),trim=leather(0x18161b),old=p.id==='price';
 const lean=q=>{q[1]+=.004-.1*q[2];return q};
 const brim=[[.094,1.728,.45],[.118,1.7225,.55],[.124,1.7235,1],[.122,1.7275,1],[.0985,1.7365,.9]];
 c.grid(4,24,(j,i,u)=>{const a=tau*u,[r,y,l]=brim[j],k=1+.13*max(0,cos(a))**2+.09*max(0,-cos(a))**2;return lean([r*sin(a),y-.008*abs(cos(a))*(j>0&&j<4?1:0),r*1.13*k*cos(a)-.005,l])},j=>j<2?trim:wool);
 c.pipe(Array.from({length:29},(_,i)=>{const a=tau*i/28,k=1+.13*max(0,cos(a))**2+.09*max(0,-cos(a))**2;return lean([.1235*sin(a),1.7255-.008*abs(cos(a)),.1235*1.13*k*cos(a)-.005])}),.0023,old?brass:trim,3,false);
 const dome=[[1.735,.0985],[1.752,.0985],[1.78,.0975],[1.808,.091],[1.834,.0775],[1.852,.059],[1.865,.036],[1.87,.014],[1.8705,.002]];
 c.grid(8,20,(j,i,u)=>{const a=tau*u,[y,r]=dome[j];return lean([r*sin(a),y,r*1.12*cos(a)-.007,1+.05*cos(a*4)*(j>1?1:0)])},wool);
 for(const [y,r,t] of [[1.744,.1005,brass],[1.7505,.1003,trim],[1.757,.1003,brass]])c.pipe(Array.from({length:23},(_,i)=>lean([r*sin(tau*i/22),y,r*1.12*cos(tau*i/22)-.007])),y===1.7505?.0035:.0013,t,3,false);
 for(const a of [0,PI/2,PI,PI*1.5])c.pipe(dome.slice(2,8).map(([y,r])=>lean([(r+.0006)*sin(a),y,(r+.0006)*1.12*cos(a)-.007])),.0016,shade(wool,.7),4,false);
 const cap=y=>lean([0,y,-.007]);c.ball(...cap(1.872),.0165,.0045,.0165,brass,12,5);c.ball(...cap(1.879),.0095,.0095,.0095,gilt,10,6);
 // Eight-pointed star.
 const Y=1.795,Z=z=>.095+z,pt=(a,r,z)=>[r*sin(a),Y+r*1.08*cos(a),Z(z)-.16*r*cos(a)];
 for(let k=0;k<16;k++){const a=k*PI/8,r=k%2?.0225:.0305,e=PI/16;c.face(pt(a,r,.006),pt(a-e,.012,.0095),[...pt(a,.004,.0125),.95],k%2?brass:gilt);c.face(pt(a+e,.012,.0095),pt(a,r,.006),[...pt(a,.004,.0125),1.12],k%2?brass:gilt)}
 c.ball(0,Y,Z(.0115),.0105,.0115,.0035,shade(0x27406b,1.2,.25,.3,1),12,5);c.pipe(Array.from({length:13},(_,i)=>pt(tau*i/12,.0108,.0135)),.0012,gilt,4,false);
}

function kerchief(c,p,g){
 const linen=cloth(p.hat),dark=shade(linen,.7);
 // Drawn from the brow over the crown and knotted behind the ear.
 const edge=a=>{const k=abs(a);return k<1.5?mix(1.768,1.695,ramp(.35,1.5,k)):mix(1.695,1.628,ramp(1.5,2.5,k))};
 const at=(a,j,o=0)=>{const y=mix(edge(a),1.808,(j/8)**.9),fold=sin(a*9+j*.9)*.0022+sin(a*4-j*.6)*.003;const q=g.at(a,min(y,1.8065),.021+o+fold*(j<8?1:0)-.005*(j===0?1:0));q[1]+=.012*ramp(3,8,j);q.push(j===0?.6:.93+fold*55);return q};
 c.grid(8,30,(j,i,u)=>at(u*tau-PI,j),linen);
 for(const [j,o,t] of [[.35,.0012,cloth(0x8a5a35)],[.62,.0012,cloth(0x5e6a48)]])c.pipe(Array.from({length:31},(_,i)=>at(i/30*tau-PI,j,o).slice(0,3)),.0017,t,3,false);
 c.ball(-.052,1.642,-.098,.019,.016,.017,dark,9,6);
 for(const [dx,dy,dz,w] of [[-.03,-.075,-.035,.02],[-.052,-.05,-.012,.017],[.004,-.085,-.03,.017]]){
  const a=vec(-.052,1.642,-.1);strand(c,[a,a.clone().add(vec(dx*.5,dy*.2,dz*.8)),a.clone().add(vec(dx,dy,dz))],w,.004,linen,5,()=>vec(-.4,.1,-1),t=>.4+.75*t-.35*max(0,t-.8)*3);
 }
}

export function visage(c,p,b){
 const f={...plain,...people[p.id]},g=sculpt(f);
 head(c,p,b,f,g);eyes(c,p,b,f,g);hair(c,p,b,f,g);
 if(p.id==='pimm'||p.id==='halloway')glasses(c,p,b,f,g);
 if(p.cap)flatcap(c,p);
 if(p.helmet)police(c,p);
 if(p.id==='greta')kerchief(c,p,g);
}
