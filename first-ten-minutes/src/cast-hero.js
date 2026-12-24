import {PI,sin,cos,tau,abs,max,min,exp,clamp,mix,ramp,vec,shade,brass,gilt,bronze,cloth,leather,tweed} from './cast-mesh.js';
import {form,strap,flesh,wrist,trousers} from './cast-outfit.js';
import {strand} from './cast-heads.js';
import {drapeAt,frontEdge,hangs,skirtHeight} from './cast-coat.js';

// The detective, cut after the key art: a heavy brown coat that falls in deep
// folds from a half belt, a full cap with eight panels, unruly hair.
const wool=shade(0x5f412b,1,.88,0,2),dark=cloth(0x463020),edge=shade(0x33231a,1,.98,0,-1),inner=cloth(0x1d1719),thread=cloth(0x6e4d33);
const strapping=leather(0x5a3520),boot=leather(0x35221a),glove=leather(0x33211a),scarf=tweed(0x7e4736),paper=shade(0xb3a383,1,.9,0,2);
const valley=(d,w)=>exp(-((d/w)**2));
// Creases drawn by hand as lines on the body: [angle, height, angle, height, width, depth].
const lines=[
 // From the shoulder blades down into the belt.
 [2.35,1.33,2.86,1.09,.013,1],[2.62,1.24,2.98,1.08,.011,.8],[3.93,1.33,3.42,1.09,.013,1],[3.66,1.24,3.3,1.08,.011,.8],[2.2,1.2,2.5,1.075,.012,.9],[4.08,1.2,3.78,1.075,.012,.9],
 // Under the arms and from the buttons to the hip.
 [1.35,1.37,1.95,1.27,.013,1],[4.93,1.37,4.33,1.27,.013,1],[1.5,1.27,2.1,1.17,.012,.7],[4.78,1.27,4.18,1.17,.012,.7],[.62,1.28,1.3,1.16,.012,.8],[5.66,1.28,4.98,1.16,.012,.8],[.55,1.16,1.25,1.08,.012,.9],[5.73,1.16,5.03,1.08,.012,.9],[1.7,1.13,1.75,1.07,.013,.8],[4.58,1.13,4.53,1.07,.013,.8]
];
function crease(a,y){
 let s=0;
 for(const [a0,y0,a1,y1,w,k] of lines){
  const ux=(a1-a0)*.17,uy=y1-y0,px=(a-a0)*.17,py=y-y0,t=clamp((px*ux+py*uy)/(ux*ux+uy*uy)),d=Math.hypot(px-ux*t,py-uy*t);
  s+=k*(valley(d,w)-.42*valley(d-w*1.9,w*1.1))*sin(PI*mix(.12,.94,t))**.6;
 }
 return s;
}
const metres=(u,v)=>[u*3.25,v*3.25];

// The body under the coat: drawn in at the belt, from there it runs into the
// skirt without a ledge, and the shoulders reach out to the heads of the sleeves.
function shell(g){
 return {...g,at(a,y,o=0){
  const q=g.at(a,y,o),k=ramp(1.085,1.035,y);if(k){const d=drapeAt(a,max(0,(1.052-y)/.652),o+.0016);q[0]=mix(q[0],d[0],k);q[2]=mix(q[2],d[2],k)}
  const out=.012*exp(-(((y-1.455)/.035)**2))*sin(a)**2;q[0]+=q[0]<0?-out:out;return q;
 }};
}
function body(c,p,b,g){
 c.bind(b.chest);
 const m=15,n=38,at=(a,y,o=0)=>{
  const s=crease(a,y),blouse=.0045*exp(-(((y-1.125)/.042)**2))*(1+1.6*max(0,-cos(a))),blade=.007*exp(-(((y-1.36)/.07)**2+((abs(abs(a>PI?a-tau:a)-2.5))/.42)**2)),spine=-.006*exp(-(((a-PI)/.16)**2))*ramp(1.12,1.3,y);
  const q=g.at(a,y,o+blouse+blade+spine-.013*s);return [q,s];
 };
 c.grid(m,n,(j,i,u)=>{
  // More rows where the cloth gathers above the belt.
  const h=j/m,a=u*tau,y=mix(1.03,1.545,h**1.12),[q,s]=at(a,y),arm=.34*exp(-((abs(abs(a>PI?a-tau:a)-PI/2)/.3)**2))*exp(-(((y-1.38)/.11)**2));
  return [...q,(1-arm-.52*clamp(s)+.16*clamp(-s))*(1-.1*max(0,-cos(a))*exp(-(((a-PI)/.05)**2))),b.waist.index,1-ramp(1.05,1.17,y)];
 },(j,i,u,v)=>v>.8?damp(wool,.55*ramp(.8,.97,v)):wool,true,false,(j,i)=>metres(i/n*1.12,mix(1.03,1.545,(j/m)**1.12)));
 // A second layer over the shoulder blades, as rain coats have it.
 const yoke=(j,u,o=0)=>{const a=mix(1.62,tau-1.62,u),k=max(0,-cos(a)),low=1.4-.075*k**.7+.012*cos(a*6),y=mix(low,1.512,(j/4)**.9);return g.at(a,y,.0085+.0035*(1-j/4)+.007*exp(-((abs(abs(a-PI)-.64)/.42)**2))*ramp(1.5,1.38,y)+o)};
 c.grid(4,20,(j,i,u)=>[...yoke(j,u),[.92,1.06,1,.96,.85][j]*(1-.24*valley(abs(u-.5)*3.04,.09))],damp(wool,.35),false,false,(j,i)=>metres(i/20*.6,j*.035));
 c.pipe(Array.from({length:21},(_,i)=>yoke(0,i/20,-.001)),.0034,shade(edge,1.7),3,false);
}
const knob=(c,g,a,y,r,t,o)=>c.ball(...g.at(a,y,o),r,r,r*.62,t,7,4);
// Rain has darkened the shoulders and the hem, and wet wool catches lamplight.
const damp=(t,k)=>({...shade(t,1-.24*k),rough:mix(t.rough,.5,k)});

// Folds run from the belt to the hem: a few broad backs, narrow deep valleys,
// none like the next. [angle at the belt, angle at the hem, depth, where it starts]
const falls=[[1.05,.84,.5,.34],[1.72,1.58,.9,.1],[2.28,2.42,.55,.4],[2.74,2.64,1,.03],[PI+.05,PI+.12,.75,.22],[3.6,3.74,1.05,.05],[4.22,4.06,.5,.42],[4.62,4.77,.95,.1],[5.28,5.48,.5,.32]];
const across=[0,.15,.42,.68,.87];
function skirt(c,p,b,g){
 const net=b.coat,rows=[0,.05,.13,.25,.4,.56,.72,.87,.965,1],m=rows.length-1,n=(falls.length+1)*across.length,L=across.length;
 const at=(j,i,o=0)=>{
  const w=rows[j],e=frontEdge(w),s=min(falls.length,Math.floor(i/L)),r=i===n?1:across[i%L],F=k=>falls[k],where=k=>mix(F(k)[0],F(k)[1],w);
  const a=mix(s?where(s-1):e,s<falls.length?where(s):tau-e,r),grown=k=>k<0||k>=falls.length?0:F(k)[2]*ramp(F(k)[3],F(k)[3]+.4,w)*(.6+.4*w);
  // The valley itself is narrow, and the cloth beside it rolls out.
  const v=r===0?grown(s-1):r===1?0:r<.2?.32*grown(s-1):r>.8?.3*grown(s):0,roll=r>.1&&r<.95?(r<.5?grown(s-1)*(1-r):grown(s)*r)*sin(PI*r)**.5:0;
  const q=drapeAt(a,w,o-.058*v+.024*roll-(j?0:.009));q[1]+=(.007*sin(a*3+1)-.014*v)*w*w;
  return [...q,(1-.7*v+.15*roll)*(j?1:.62)*(j===m-1?.8:1),...hangs(net,a,w)];
 };
 const tone=j=>damp(wool,j<5?.0:j<7?.28:.75);
 c.bind(b.waist);
 c.grid(m,n,(j,i)=>at(j,i),tone,false,true,(j,i)=>metres(i/n*1.5,-rows[j]*.66));
 // Lining, seen where the wind lifts the coat.
 const deepRows=[3,5,7,9];c.grid(3,n/2,(j,i)=>{const q=at(deepRows[j],i*2,-.006);q[3]*=.9;return q},inner,false,false);
 // Turned hem and front edges, so the wool has thickness.
 c.pipe(Array.from({length:n+1},(_,i)=>{const q=at(m,i);return [q[0],q[1],q[2],.0056,.9,...q.slice(4)]}),.0052,edge,3,false);
 for(const e of [0,n])c.pipe(Array.from({length:m+1},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.0052,1.05,...q.slice(4)]}),.0048,shade(edge,1.25),3,false);
 // Pocket flaps on both hips.
 for(const s of [-1,1]){
  const flap=(j,u,o)=>{const w=.15+.028*j+.03*u*(s>0?1:1)+.02*(u-.5)*0,a0=1.02+.62*u,a=s>0?a0:tau-a0,q=drapeAt(a,w,.014+.004*sin(PI*j/3)+o);return [...q,[.6,1.12,1.05,.85][j],...hangs(net,a,w)]};
  c.grid(3,5,(j,i,u)=>flap(j,u,0),shade(wool,1.06),false,s>0);
  c.pipe(Array.from({length:6},(_,i)=>{const q=flap(3,i/5,0);return [q[0],q[1],q[2],.003,.7,...q.slice(4)]}),.003,edge,3,false);
 }
}

function trimmings(c,p,b,g){
 c.bind(b.waist);
 // Half belt with two brass buttons, the mark of this coat.
 const ring=(j,u,o=0)=>{const a=PI+(u-.5)*1.72,h=[-.027,-.0255,.0255,.027][j];return [...g.at(a,1.058+h,[.001,.0125,.0125,.001][j]+o),[.5,1.05,1.15,.62][j]]};
 c.grid(3,12,(j,i,u)=>ring(j,u),dark,false,false);
 for(const e of [0,1])c.quad(...[0,1,2,3].map(j=>ring(j,e)),shade(dark,.8),!e);
 for(const h of [-.019,.019])c.pipe(Array.from({length:9},(_,i)=>g.at(PI+(i/8-.5)*1.66,1.058+h,.0132)),.0012,thread,3,false);
 for(const s of [-1,1])knob(c,g,PI+s*.5,1.058,.0125,brass,.016);
 c.bind(b.chest);
 // Double-breasted: the left side lies over the right one.
 strap(c,g,[[-.1,1.49,.005],[-.2,1.4,.005],[-.2,1.2,.005],[-.12,1.03,.005]],shade(wool,.5),.004,.0025,10);
 for(let j=0;j<3;j++)for(const s of [-1,1])knob(c,g,s*.44+.02,1.115+j*.08,.0115,brass,.014);
 // Broad lapels with a notch, rolled from the first button.
 for(const s of [-1,1])c.grid(9,5,(j,i)=>{const h=j/9,y=mix(1.27,1.5,h),t=i/5,w=(.03+.46*ramp(0,.72,h)-.12*ramp(.8,1,h))*(j===7?.8:1);
  const q=g.at(s*(.045+.06*h+t*w),y+t*.022*h,.012+.016*sin(PI*min(1,t*.95+.14)));q.push([.55,.9,1.02,1.06,1.12,1.25][i]*(j===7?.85:1));return q},shade(dark,1.12),false,s<0);
 // Turned-up collar, open in front, soft enough to have dents.
 const col=(j,u)=>{const a=.62+u*(tau-1.24),k=1-cos(a),e=ramp(0,.2,min(u,1-u)),dent=.004*sin(a*5+.6)+.003*sin(a*9),r=[.079,.094,.105,.114,.111,.094,.076][j],y=[1.487,1.51,1.542,1.568+.007*k,1.574+.007*k,1.548,1.5][j];
  return [(r*1.06+dent*(j>1&&j<5?1:0))*sin(a),mix(1.497,y,.28+.72*e)+dent*(j===3||j===4?1:0)-.012*max(0,cos(a)),(r+dent*(j>1&&j<5?1:0))*cos(a)-.012,[.55,.85,1,1.12,1.2,.55,.35][j]]};
 c.grid(6,20,(j,i,u)=>col(j,u),j=>j>4?dark:j>3?shade(dark,1.3):wool,false,false);
 // The strap of the case: up the chest, over the left shoulder, down the back.
 const over=[...[[-1.3,1.05],[-.62,1.18],[.1,1.31],[.62,1.41]].map(([a,y])=>[...g.at(a,y,.019),sin(a),.1,cos(a)]),[.139,1.483,.088,.35,.7,.6],[.146,1.522,.005,.2,1,0],[.14,1.492,-.088,.3,.7,-.7],...[[2.5,1.4],[2.88,1.3],[3.5,1.16],[4.12,1.045]].map(([a,y])=>[...g.at(a,y,.021),sin(a),.1,cos(a)])];
 ribbon(c,over,.024,.0036,strapping,21);
 const q=g.at(.42,1.378,.032);c.pipe([[-.019,-.021],[.019,-.021],[.019,.021],[-.019,.021],[-.019,-.021]].map(([x,y])=>[q[0]+x*.8-y*.55,q[1]+y*.8+x*.55,q[2]+.002]),.0033,brass,4,false);
 // Scarf: rough turns, one end inside the coat. It fills the collar at the nape.
 c.pipe(Array.from({length:11},(_,i)=>{const a=mix(1.25,tau-1.25,i/10),k=max(0,-cos(a));return [.073*sin(a),1.556+.044*k+.004*sin(i*1.9),.074*cos(a)-.006+.004*k,.0165+.005*k+.002*sin(i*2.7),.95+.16*sin(i*1.3)]}),.02,shade(scarf,1.1),5,false);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k,r=.0675+.007*sin(k*2)+.003*sin(a*3+k);return [r*1.06*sin(a),1.503+.0205*k-.021*max(0,cos(a))+.006*sin(a+k*2),(r+.004)*cos(a)-.002,.0175+.0035*sin(a*4+k*2),.82+.24*sin(a*5+k)]}),.017,shade(scarf,.82+.12*k),5,false);
 strap(c,g,[[-.05,1.49,.02],[-.09,1.44,.029],[-.02,1.37,.031],[.06,1.29,.026]],scarf,.026,.007,9);
 strap(c,g,[[.17,1.49,.015],[.13,1.44,.022],[.14,1.385,.023],[.11,1.345,.02]],shade(scarf,.72),.02,.006,7);
}

// A flat band through points in space: [x, y, z, and where its outside looks].
function ribbon(c,path,w,thick,color,n){
 const f=t=>{const u=t*(path.length-1),i=min(path.length-2,Math.floor(u)),r=u-i,P=path[max(0,i-1)],A=path[i],B=path[i+1],C=path[min(path.length-1,i+2)];
  return A.map((v,k)=>k>2?mix(v,B[k],r):.5*(2*v+(B[k]-P[k])*r+(2*P[k]-5*v+4*B[k]-C[k])*r*r+(3*v-P[k]-3*B[k]+C[k])*r**3))};
 const rings=Array.from({length:n+1},(_,j)=>{const q=f(j/n),A=vec(...f(min(1,(j+.4)/n))).sub(vec(...f(max(0,(j-.4)/n)))).normalize(),N=vec(q[3],q[4],q[5]);N.addScaledVector(A,-N.dot(A)).normalize();const X=vec().crossVectors(A,N);
  return [[-1,-1.6],[-1,.6],[-.78,1],[.78,1],[1,.6],[1,-1.6]].map(([x,h])=>[...vec(q[0],q[1],q[2]).addScaledVector(X,x*w).addScaledVector(N,h*thick).toArray(),abs(x)===1?.68:1])});
 c.grid(n,5,(j,i)=>rings[j][i],color,false,false,(j,i)=>[i*.05*3.25,j/n*1.3*3.25]);
}

// Sleeves: one tube with folds that wind round the elbow and pile up at the cuff.
function arm(c,p,b,l){
 const s=l.s,x=s*.232,rows=[[1.483,.014,.018],[1.478,.036,.043],[1.462,.055,.063],[1.432,.0655,.075],[1.39,.069,.0795],[1.338,.0675,.077],[1.29,.0655,.073],[1.25,.0645,.071],[1.215,.063,.0695],[1.185,.0625,.068],[1.155,.062,.067],[1.125,.0615,.066],[1.095,.0605,.0645],[1.06,.0595,.063],[1.02,.0585,.061],[.985,.058,.06],[.955,.0585,.0595],[.93,.057,.058],[.905,.054,.055]];
 c.bind(l.arm);
 const bend=[[1.21,.6,1.13,.8],[1.165,-.4,1.1,1],[1.1,.3,1.055,.7],[1.25,.2,1.2,.6]];
 const fold=(a,y)=>{
  let f=0;
  // Creases start in the crook of the arm and fade towards the outside.
  for(const [y0,lean,,k] of bend){const front=.5+.5*cos(a+.3*s),d=y-(y0+.018*lean*sin(a));f+=k*(.35+.65*front)*(valley(d,.011)-.5*valley(d-.021,.013))}
  for(const [y0,t] of [[.987,.6],[.957,-.5],[.928,.4]]){const d=y-(y0+.01*sin(a*2+t*4));f+=.85*(valley(d,.009)-.5*valley(d-.015,.01))}
  for(const e of [.5,-.4]){const d=y-(1.4+e*.05-.035*sin(a+e));f+=.55*max(0,-s*sin(a)+.25)*valley(d,.012)}
  return f;
 };
 const last=rows.length-1,N=14;
 c.weld=true;
 c.grid(last,N,(j,i,u)=>{
  const [y,rx,rz]=rows[j],a=u*tau,f=j>1?fold(a,y):0,w=j<3?mix(1,1.09,j/3):1.09,near=max(0,-s*sin(a));
  return [x-(j<6?s*(6-j)*.0078:0)+(rx*w-.0075*f)*sin(a),y-.004*f*0,(rz*w-.0075*f)*cos(a)-.003,(1-.42*clamp(f)+.1*clamp(-f*2))*(1-.3*near*exp(-(((y-1.4)/.06)**2)))*(j===last?.6:1),l.elbow.index,1-ramp(1.085,1.2,y),b.chest.index,j<6?[.56,.55,.5,.4,.25,.09][j]:0].map((v,q)=>q===5&&j<6?0:v);
 },(j,i,u,v)=>v<.3?damp(wool,.5*(1-v/.3)):wool,false,true,(j,i)=>metres(i/N*.42+s*.3,rows[j][0]));
 c.weld=false;
 c.bind(l.elbow);
 // Deep turned cuff with a slanted edge and two buttons.
 const cuff=(j,u)=>{const a=u*tau,[y,r,t]=[[.886,.05,.5],[.882,.0635,.85],[.915,.067,1.05],[.952,.0695,1.12],[.956,.062,.6]][j],slant=j>1?.012*sin(a*1+s*.6):0;return [x+(r+.0015*sin(a*3+j))*sin(a),y+slant,(r+.001)*cos(a)-.002,t]};
 c.grid(4,14,(j,i,u)=>cuff(j,u),j=>j<2?damp(dark,.3):shade(dark,1.15));
 for(const k of [0,1])c.ball(x+s*.0675,.902+k*.03,-.014,.005,.0074,.0074,brass,6,3);
 fist(c,p,b,l,x);
}
// Mitts: leather over the palm, the fingertips are bare.
function fist(c,p,b,l,x){
 const s=l.s,z=.015,skin=flesh(p,.9),nail=shade(skin,.9),P=(a,h,d,r=0)=>[x+a*s,.839+h,z+d,r];
 wrist(c,p,l);
 c.bind(l.hand);
 c.body([[-.04,.012,.027,-.003,.02],[-.026,.017,.035,-.003,.021],[.0,.0185,.0375,-.003,.02],[.024,.0185,.034,-.004,.016],[.042,.021,.027,-.007,.006],[.056,.0245,.0265,-.012,.0]].map(([h,r,d,e,o])=>[.839+h,r,d,z+e,x+s*o]),j=>j>4?shade(glove,.7):glove,10);
 c.pipe(Array.from({length:9},(_,i)=>[x+.0255*sin(i*PI/4),.889,z-.011+.028*cos(i*PI/4)]),.0034,strapping,4,false);
 for(let i=0;i<4;i++){const h=.027-i*.0188,r=.0098-(i===3?.0014:0),d=.0015*sin(i*2);
  c.pipe([[.025,h,.026,r*1.06],[.014,h+.001,.0365+d,r*1.14],[.012,h+.001,.0375+d,r],[-.008,h,.036+d,r*.98],[-.0245,h-.001,.022,r*.94],[-.026,h-.001,.004,r*.82],[-.016,h-.001,-.006,r*.55]].map(q=>P(...q)),.01,j=>j<2?shade(glove,i%2?1.05:.95):j===4?nail:skin,5,false)}
 c.pipe([[.004,.038,.012,.013],[-.011,.032,.023,.0128],[-.013,.031,.024,.0112],[-.0245,.014,.034,.0102],[-.021,.0,.043,.0062]].map(q=>P(...q)),.01,j=>j<2?glove:skin,6);
}

function boots(c,p,l){
 // Shaft and shoe bend round the ankle together.
 const ankle=(y,shoe)=>{const k=1-ramp(.085,.205,y);return shoe?[l.knee.index,1-k]:[l.foot.index,k]};
 const s=l.s,x=s*.096,mud=shade(0x2b2624,1,.5),top=shade(boot,1.12);
 c.bind(l.knee);
 // Trousers gathered over the shaft, then the shaft with folds at the ankle.
 c.grid(7,10,(j,i,u)=>{const a=u*tau,[y,rx,rz,z=0,t=1]=[[.1,.055,.06,0,.7],[.135,.0555,.063,-.001,.85],[.16,.0535,.06,-.002,.7],[.185,.058,.066,-.003,1],[.235,.0625,.072,-.007,1],[.285,.066,.076,-.01,1.05],[.312,.0685,.0775,-.011,1.1],[.314,.058,.066,-.011,.4]][j];return [x+(rx+.002*sin(a*3+j))*sin(a),y+.004*sin(a*2+j)*(j<5?1:0),rz*cos(a)+z,t,...ankle(y,false)]},boot);
 c.band(x,.302,-.011,.0705,.0798,.014,strapping,12);c.pipe([[-.009,-.011],[.009,-.011],[.009,.011],[-.009,.011],[-.009,-.011]].map(([d,h])=>[x+s*.0735,.302+h,-.011+d]),.0026,brass,4,false);
 for(let j=0;j<5;j++){const y=.166+.026*j,z=.0605+.0011*j;for(const e of [-1,1])c.pipe([[x-e*.021,y,z-.004,.0026,1,...ankle(y)],[x,y+.0065,z+.0035,.0028,1,...ankle(y)],[x+e*.021,y+.013,z-.003,.0026,1,...ankle(y)]],.0027,shade(thread,.8),3,false)}
 c.bind(l.foot);
 // Sole with heel, welt, then the upper with a toe cap.
 c.body([[0,.003,.003,-.03,x],[0,.052,.046,-.03,x],[.028,.054,.05,-.03,x]],coalSole,10,null,false);
 const last=(u,rx,front,back)=>{const a=u*tau,k=cos(a),e=max(0,k)**1.4;return [x+s*.006*e+(rx-(.012*e))*sin(a),k>0?front*k:back*k]};
 const shoe=[[.007,.004,.01,.01,.5],[.006,.062,.2,.076,.5],[.026,.069,.208,.08,.8],[.036,.07,.208,.08,1.15],[.04,.0635,.199,.074,.6],[.062,.0635,.196,.074,.95],[.084,.06,.168,.072,1],[.103,.0555,.125,.068,1],[.124,.0555,.09,.066,1],[.15,.0575,.07,.0665,1],[.17,.059,.0665,.0665,1.05],[.174,.052,.058,.058,.4]];
 c.grid(shoe.length-1,14,(j,i,u)=>{const [y,rx,f,r,t]=shoe[j],[X,Z]=last(u,rx,f,r);return [X,y+(j<5&&Z>.1?.012*ramp(.12,.21,Z):0),Z,t*(j>4&&abs(Z-.142)<.012?.7:1),...ankle(y,true)]},j=>j<3?coalSole:j<5?shade(thread,.62):j<7?mix3(boot,mud,.35):top);
}
const coalSole=shade(0x17140f,1,.8,0,1);
const mix3=(a,b,t)=>({...a,r:mix(a.r,b.r,t),g:mix(a.g,b.g,t),b:mix(a.b,b.b,t),rough:mix(a.rough,b.rough,t)});

function neck(c,p,b){
 c.bind(b.chest);
 c.grid(5,18,(j,i,u)=>{const a=u*tau,t=j/5,y=mix(1.49,1.604,t),k=cos(a),tendon=.0032*exp(-(((abs(a>PI?a-tau:a)-.55)/.22)**2))*(1-t);
  return [(mix(.056,.0515,t)+tendon)*sin(a),y,(mix(.055,.056,t)+tendon+.0035*exp(-(((a>PI?a-tau:a)/.2)**2+((t-.5)/.16)**2)))*k-.005+.008*t,mix(.9,.55,ramp(.45,1,t)*(k>-.2?1:.6)),b.head.index,ramp(.3,1,t)*.9]},flesh(p,.84));
}

export function dressHero(c,p,b){
 const g=shell(form(p));
 body(c,p,b,g);neck(c,p,b);
 const from=c.pos.length/3;trousers(c,p,b);
 // Bent double, the seat shows under the belt: there it is coat, not trousers.
 for(let i=from;i<c.pos.length/3;i++)if(c.pos[i*3+1]>.8&&c.pos[i*3+2]<-.02){c.colors[i*3]=wool.r*.5;c.colors[i*3+1]=wool.g*.5;c.colors[i*3+2]=wool.b*.5}
 for(const l of b.sides){boots(c,p,l);arm(c,p,b,l)}
 skirt(c,p,b,g);trimmings(c,p,b,g);
 scarfEnd(c,b);bandage(c,b);fileCase(c,b);
}

// The case for the files: soft old leather that has bent itself round the hip.
// Everything is given from the middle of the bag: [to the right, height, outwards].
const hide=leather(0x6b3f24),flapHide=leather(0x54301d),trimHide=leather(0x2f1c13);
function fileCase(c,b){
 c.bind(b.pack);
 const X=-.136,Z=-.156,W=.131,at=([x,y,z,...more])=>[X+x,y,Z-z+1.35*x*x,...more];
 // Outline of the bag seen from above, with rounded corners and a full front.
 const round=[[0,-1],[.8,-1],[1,-.62],[1,.5],[.86,.94],[.4,1.06],[-.4,1.06],[-.86,.94],[-1,.5],[-1,-.62],[-.8,-1]],n=round.length;
 const rows=[[.762,.93,.8,.5],[.772,.99,.98,.72],[.86,1.025,1.12,1.05],[.945,1,1,.95],[.968,.955,.84,.6]];
 c.body(rows.map(r=>[r[0],1,1,Z-.041,X,r[3]]),(j)=>j?hide:trimHide,n,(p,s,k,j,i)=>{const [u,v]=round[i%n],[y,w,d,l]=rows[j];return at([u*W*w,y,.041+v*.039*d,l])});
 // The flap comes over from behind, its lower edge is worn into a wave.
 const wave=u=>.862+.05*abs(u)**3+.004*sin(u*7),lid=(j,i,o=0)=>{
  const u=i/4-1,side=abs(u)===1?1:0,x=-u*(W+.0035+(j>2?.001:0)),low=wave(u),t=(j-3)/3;
  const [y,z]=j<4?[[.962,.002],[.977,.024],[.976,.062],[.957,.083]][j]:[mix(.957,low,t),.0868+.003*sin(PI*t)+.002*t];
  return at([x,y,z+o-side*.013,(j===6?.8:j<2?.75:1.08)*(side?.62:1)]);
 };
 c.grid(6,8,(j,i)=>lid(j,i),flapHide,false,true);
 c.pipe([...[2,4].map(j=>lid(j,0,.002)),...Array.from({length:9},(_,i)=>lid(6,i,.001)),...[4,2].map(j=>lid(j,8,.002))].map(q=>[q[0],q[1],q[2]]),.0032,edge,3,false);
 for(const s of [-1,1]){
  // Straps over the flap, with a buckle and a loose end.
  const x=s*.076,out=[[.981,.03,0,1],[.978,.068,.5,.8],[.95,.0915,1,.15],[.9,.0955,1,0],[.84,.0955,1,0],[.79,.0875,1,-.2]];
  ribbon(c,out.map(([y,z,f,h])=>[...at([x,y,z]),0,h,-f]),.0105,.0022,trimHide,6);
  const Y=.835;c.pipe([[-.015,-.013],[.015,-.013],[.015,.013],[-.015,.013],[-.015,-.013]].map(([u,v])=>at([x+u,Y+v,.0985])),.0028,brass,4,false);
  c.pipe([at([x,Y-.012,.1]),at([x,Y+.013,.101])],.0018,gilt,3,false);
  // Tab, ring and the short strap up to the belt.
  const e=s*(W+.001);c.pipe(Array.from({length:7},(_,i)=>at([e+.003*s,.965+.0135*cos(i*PI/3),.038+.0135*sin(i*PI/3)])),.0026,brass,3,false);
  ribbon(c,[[e,.93,.038,s,0,0],[e+.004*s,.96,.036,s,0,-.2],[s*.112,1.0,.003,s*.6,0,-.8],[s*.076,1.046,-.046,s*.2,.1,-1]].map(([x,y,z,...f])=>[...at([x,y,z]),...f]),.0095,.002,strapping,3);
 }
 // Lock plate with its keyhole.
 const lock=at([0,.873,.0945]);c.block(...lock,.036,.041,.007,bronze);c.block(lock[0],lock[1]+.001,lock[2]-.004,.027,.03,.003,brass);c.block(lock[0],lock[1]-.002,lock[2]-.006,.0055,.013,.001,inner);
 // Rolled papers at the side.
 const roll=(y0,y1,r,t,m,cap)=>c.pipe([at([-W-.017,y0,.047]),at([-W-.0205,y1,.046])],r,t,m,cap);
 roll(.815,.996,.0165,paper,8,true);roll(.836,.85,.0182,trimHide,8,false);roll(.924,.938,.0182,trimHide,8,false);
}

// The long end of the scarf is thrown over the collar and hangs down the back.
function scarfEnd(c,b){
 const [top,low]=b.scarf,path=[[.058,1.55,-.05,.034],[.08,1.596,-.07,.036],[.094,1.596,-.092,.039],[.105,1.55,-.108,.043],[.118,1.482,-.13,.048],[.129,1.415,-.15,.051],[.137,1.35,-.161,.053],[.143,1.295,-.165,.054],[.146,1.258,-.165,.055]];
 c.bind(top);
 const n=path.length-1,ring=(j,i)=>{const [x,y,z,w]=path[j],[a,o]=[[-1,-.4],[-.35,.8],[.3,1.05],[1,.1],[.3,-.6],[-.35,-.75]][i],back=j<2?-1:1;
  return [x+a*w+.004*sin(j*1.7+a*2),y+(j===n?.012*((i*5)%3-1):0)+(j===1?.004*o:0),z-back*.0065*o-.006*sin(a*2.6+j*.5)*min(1,j/3),(i>3||!i?.68:1)*(.86+.2*(j%2))*(j<2?.7:1),b.chest.index,j<3?1:j===3?.45:0,low.index,ramp(4,7,j)]};
 c.grid(n,6,ring,j=>j===n-1||j===n-3?shade(scarf,.6):scarf,true,true,(j,i)=>[[0,.1,.21,.31,.21,.1][i],j*.24]);
}
// Only there once he has dressed a wound: linen wound round the left forearm.
function bandage(c,b){
 const linen=shade(0xcfc4a8,1,.88,0,2),x=.232;c.bind(b.wrap);
 for(let k=0;k<4;k++){const y=.962+.022*k,lean=.007*(k%2?1:-1);
  c.grid(3,9,(j,i,u)=>{const a=u*tau,[h,o,t]=[[0,-.004,.55],[.003,.0025,.92],[.024,.0035,1.08],[.029,-.003,.6]][j];return [x+(.0665+o+.0008*k)*sin(a),y+h+lean*sin(a+k),(.0655+o+.0008*k)*cos(a)-.003,t*(k===1&&j===2&&abs(a-1.6)<.6?.8:1)]},k===1?(j,i)=>j===2&&i>1&&i<5?shade(0x8c4438,1,.88,0,2):linen:linen);
 }
 c.pipe([[x+.066,1.0,.012,.006],[x+.079,1.004,.017,.0085],[x+.083,.992,.022,.006],[x+.081,.966,.028,.0075],[x+.08,.95,.03,.004]],.006,shade(linen,.94),4,false);
}

// ---- Head ------------------------------------------------------------------
// Eight full panels that sag over the band, a short peak pulled into the face.
export function heroCap(c,p){
 const hat=tweed(0x4b4a33),low=shade(hat,.5),tip=([x,y,z])=>[x,y+.008-.19*(z+.02)*(z>0?1:.62)-.07*x,z-.006];
 // Under the crown, so that nobody looks inside from below.
 c.grid(2,20,(j,i,u)=>{const a=tau*u,r=[.083,.0895,.108][j],y=[1.722,1.727,1.735][j];return [...tip([r*sin(a),y,r*1.13*cos(a)-.006]),[.5,.62,.5][j]]},low);
 const peak=(j,u,o)=>{const t=2*u-1,a=t*1.02,e=j/4,r=.088+e*(.056*(1-.3*t*t));return [r*sin(a)*.99,1.7285-.012*e*e-.016*e*t*t+o+.026*(r*cos(a)>.09?1:1)*cos(a)*.35,r*1.13*cos(a)-.006,1]};
 const low2=q=>{const v=tip(q);v[1]-=.004;return v};
 c.grid(4,14,(j,i,u)=>[...low2(peak(j,u,.0042)),[.72,1.08,1.05,1,.78][j]],shade(hat,.86),false,true);
 c.grid(2,10,(j,i,u)=>[...low2(peak(j*2,u,-.002)),.4+.12*j],low,false);
 c.pipe(Array.from({length:15},(_,i)=>low2(peak(4,i/14,.001))),.0036,shade(hat,.66),5,false);
 const rows=[[1.733,.104],[1.724,.115],[1.727,.1245],[1.739,.13],[1.755,.1295],[1.771,.122],[1.786,.1065],[1.798,.081],[1.8065,.047],[1.81,.014]];
 const crown=(j,a,o=0)=>{
  const [y,r]=rows[j],q=abs(sin(a*4)),full=ramp(0,3,j)*(1-ramp(6.5,9,j)),back=max(0,-cos(a)),dent=.0045*sin(a*3+1.1)*ramp(2,5,j)*(1-ramp(7,9,j))+.003*sin(a*5+j*.9)*full;
  const R=(r+o)*(.985+.034*q*full)+dent;
  return [...tip([R*sin(a),y+o*.6-.017*back*(1-ramp(1,7,j))+.006*q*ramp(3,7,j)*(1-ramp(8,9,j)),R*1.1*cos(a)-.01-.006*back]),[.45,.55,.8,.96,1.05,1.08,1.1,1.1,1.05,1][j]*(.72+.32*ramp(0,.5,q))]};
 c.grid(rows.length-1,32,(j,i,u)=>crown(j,tau*(u+1/64)),(j)=>damp(hat,j>4?.45:.15),true,false,(j,i)=>metres(i/32*.8,j*.021));
 for(let k=0;k<8;k++)c.grid(6,1,(j,i)=>[...crown(j+2,k*PI/4+(i-.5)*mix(.036,.09,ramp(3,6,j)),.0034).slice(0,3),1],shade(hat,.5),false);
 c.ball(...tip([0,1.812,-.01]),.0105,.0055,.0105,shade(hat,.8),8,4);
}
// Dark, thick and never combed: it pushes out from under the cap on all sides.
export function heroHair(c,p,b,g){
 const base=shade(p.hair,.82,.66,0,5),deep=shade(base,.5);let seed=9173;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const side=a=>abs(a>PI?a-tau:a),line=a=>{const k=side(a);return k<.75?1.742:k<1.12?mix(1.742,1.705,ramp(.75,1.12,k)):k<1.5?mix(1.705,1.672,ramp(1.12,1.4,k)):k<1.78?1.7:mix(1.7,1.61,ramp(1.78,2.3,k))};
 c.grid(5,24,(j,i,u)=>{const a=u*tau-PI,y=mix(line(a),1.755,j/5);return [...g.at(a,y,j?.006:.0005),j?1:.8]},deep,true,false,(j,i)=>[i*.13,j*.05]);
 const lock=(pts,w=.012,t=1,thick=.006,seg=4)=>strand(c,pts.map(([a,y,o])=>vec(...g.at(a,y,o))),w,thick,shade(base,t),seg),tint=()=>.76+.46*rnd();
 // Back of the head: long flat locks laid over each other, combed by hand only.
 for(let r=0;r<2;r++){const n=[11,12][r];for(let i=0;i<n;i++){
  const a=mix(1.42,tau-1.42,(i+.5*r)/(n-.5)),k=a>PI?a-tau:a,back=max(0,-cos(a)),y=1.744-.012*r+.006*rnd(),e=mix(.078,.132,back)+.016*rnd()-.02*r,d=.13*(rnd()-.5);
  lock([[k,y,.006],[k+d*.2,y-e*.3,.0165-.004*r],[k+d*.6,y-e*.66,.0155-.004*r],[k+d*1.1,y-e,.0085+.007*rnd()]],.0172+.003*rnd(),tint()*(r?1.05:.86),.0062,4)}}
 // A few ends stand off at the nape and behind the ears.
 for(let i=0;i<7;i++){const a=PI+(i-3)*.42,d=.24*(rnd()-.5);lock([[a,1.688,.013],[a+d*.3,1.652,.0165],[a+d,1.622,.016],[a+d*1.8,1.594-.012*rnd(),.026]],.0092,tint(),.005,4)}
 // Over and before the ears.
 for(const s of [-1,1])for(let i=0;i<5;i++){const a=.98+i*.13,l=.062+.022*rnd()-.006*i;lock([[s*a,1.733,.012],[s*(a+.05),1.733-l*.4,.02],[s*(a-.02+.05*rnd()),1.733-l*.85,.015],[s*(a-.07+.16*rnd()),1.733-l*1.2,.021]],.0118,tint(),.006,4)}
 // The fringe falls across the brow, one strand between the eyes.
 for(const [a,l,d,w] of [[-.82,.03,.12,.011],[-.62,.036,.16,.012],[-.42,.03,.2,.0115],[-.2,.034,.17,.011],[-.02,.05,.08,.0085],[.16,.032,-.05,.0115],[.36,.038,.12,.012],[.58,.031,.13,.0115],[.78,.036,.06,.011]])
  lock([[a-.1,1.752,.012],[a-.02,1.733,.022],[a+d*.6,1.733-l*.65,.0165],[a+d,1.733-l*1.05,.0085]],w,tint()*1.08,.0055,5);
}

// ---- What he carries -------------------------------------------------------
export function heroCane(c,p,b){
 const x=-.232,z=.015,oak=shade(0x3c2217,1,.36,.04,1);c.bind(b.cane);
 const R=(y,r,t=1)=>[y,r,r,z,x,t];
 // Brass ferrule, a tapered shaft with knots, wound grip, collar and handle.
 c.body([R(-.024,.0085),R(-.02,.0125),R(.052,.0135),R(.056,.0118)],j=>j<3?brass:bronze,7);
 c.grid(10,7,(j,i,u)=>{const y=mix(.05,.735,j/10),a=u*tau,knot=[0,0,.0022,0,0,.003,0,.0018,0,0,.0025,0][j],r=mix(.0112,.0165,j/10)+knot*(.6+.4*sin(a*2+j));return [x+r*sin(a)+.0016*sin(j*1.3),y,z+r*cos(a)+.0016*cos(j*1.7),knot?.78:1.05]},oak);
 c.body([R(.728,.0172),R(.732,.0205),R(.744,.0205),R(.748,.0178)],brass,10,null,false);
 c.grid(8,6,(j,i,u)=>{const y=mix(.748,.9,j/8),a=u*tau+j*.35,r=.0182+(j%2?.0014:-.0004);return [x+r*sin(a),y,z+r*cos(a),j%2?1.1:.6]},strapping);
 c.body([R(.898,.0195),R(.902,.0245),R(.913,.026),R(.921,.0215),R(.932,.023),R(.946,.03),R(.96,.026),R(.968,.012)],j=>j===3||j===4?bronze:brass,9);
 c.pipe([[x,.951,z-.028,.012],[x,.956,z-.01,.0205],[x,.961,z+.018,.0215],[x,.962,z+.046,.0185],[x,.954,z+.072,.0155],[x,.938,z+.091,.0125],[x,.927,z+.098,.006]],.018,j=>j===3?gilt:brass,8);
}
