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
function surface(g){
 return (a,y,o=0)=>{
  const s=crease(a,y),blouse=.0045*exp(-(((y-1.125)/.042)**2))*(1+1.6*max(0,-cos(a))),blade=.007*exp(-(((y-1.36)/.07)**2+((abs(abs(a>PI?a-tau:a)-2.5))/.42)**2)),spine=-.006*exp(-(((a-PI)/.16)**2))*ramp(1.12,1.3,y);
  const q=g.at(a,y,o+blouse+blade+spine-.013*s);return [q,s];
 };
}
function body(c,p,b,g){
 c.bind(b.chest);
 const m=15,n=42,at=surface(g);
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

// Folds run from the belt to the hem: broad backs that roll over into narrow
// valleys, and every fold leans to one side. None is like the next.
// [angle at the belt, angle at the hem, depth, where it starts, lean]
const falls=[[1.02,.78,.55,.3,1],[1.66,1.5,.95,.08,1],[2.24,2.42,.6,.36,-1],[2.72,2.56,1.05,.02,1],[PI+.04,PI+.16,.8,.18,-1],[3.62,3.8,1.1,.04,-1],[4.2,4.02,.55,.38,1],[4.64,4.84,1,.08,-1],[5.3,5.52,.55,.3,-1]];
const across=[0,.07,.17,.32,.52,.72,.87];
function skirt(c,p,b,g){
 const net=b.coat,rows=[0,.04,.1,.18,.28,.4,.52,.65,.78,.89,.968,1],m=rows.length-1,L=across.length,n=(falls.length+1)*L;
 // How deep the cloth lies at angle a, and how far it rolls out beside the valley.
 const where=(k,w)=>mix(falls[k][0],falls[k][1],w),grown=(k,w)=>falls[k][2]*ramp(falls[k][3],falls[k][3]+.42,w)*(.55+.45*w);
 const fold=(a,w)=>{let v=0,r=0;for(let k=0;k<falls.length;k++){const d=(a-where(k,w))*falls[k][4],q=grown(k,w),W=.075+.05*w;v+=q*(d<0?exp(-((d/W)**2)):exp(-((d/(W*1.9))**2)));r+=q*exp(-(((d+.2)/.13)**2))}return [min(1.1,v),r]};
 const lie=(a,w,o)=>{const [v,roll]=fold(a,w);return drapeAt(a,w,o-.062*v+.021*roll)};
 const at=(j,i,o=0)=>{
  const w=rows[j],e=frontEdge(w),s=min(falls.length,Math.floor(i/L)),r=i===n?1:across[i%L];
  const a=mix(s?where(s-1,w):e,s<falls.length?where(s,w):tau-e,r),[v,roll]=fold(a,w),back=max(0,-cos(a)),small=ramp(0,.06,w)*(1-ramp(.1,.42,w))*(.4+.6*back)*sin(a*19+2*sin(a*3));
  const q=drapeAt(a,w,o-.062*v+.021*roll+.0032*small-(j?0:.009));q[1]+=(.007*sin(a*3+1)-.016*v)*w*w;
  return [...q,(1-.6*v+.1*roll+.12*small)*(j?1:.62)*(j===m-1?.84:1),...hangs(net,a,w)];
 };
 const tone=j=>damp(wool,.75*ramp(.6,1,rows[j]));
 c.bind(b.waist);
 c.grid(m,n,(j,i)=>at(j,i),tone,false,true,(j,i)=>metres(i/n*1.5,-rows[j]*.66));
 // Lining, seen where the wind lifts the coat.
 const deepRows=[4,6,8,9,11];c.grid(4,n/2,(j,i)=>{const q=at(deepRows[j],i*2,-.006);q[3]*=.9;return q},inner,false,false);
 // Turned hem and front edges, so the wool has thickness.
 c.pipe(Array.from({length:n+1},(_,i)=>{const q=at(m,i);return [q[0],q[1],q[2],.0056,.9,...q.slice(4)]}),.0052,edge,3,false);
 for(const e of [0,n])c.pipe(Array.from({length:m+1},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.0052,1.05,...q.slice(4)]}),.0048,shade(edge,1.25),3,false);
 // Pockets on both hips: a flap with a pressed edge, a seam above it.
 for(const s of [-1,1]){
  const flap=(j,u,o)=>{const w=.15+.027*j+.03*u,a0=1.02+.62*u,a=s>0?a0:tau-a0,q=lie(a,w,[.0015,.0075,.0085,.007][j]+o);return [...q,[.6,1.1,1.04,.88][j],...hangs(net,a,w)]};
  c.grid(3,6,(j,i,u)=>flap(j,u,0),shade(wool,1.06),false,s>0);
  c.pipe([[0,0],[1,0],[2,0],[3,0],[3,.25],[3,.5],[3,.75],[3,1],[2,1],[1,1],[0,1]].map(([j,u])=>{const q=flap(j,u,.0005);return [q[0],q[1],q[2],.002,.9,...q.slice(4)]}),.002,shade(edge,1.7),3,false);
 }
}

function trimmings(c,p,b,g){
 const at=surface(g);
 c.bind(b.waist);
 // Half belt with two brass buttons, the mark of this coat.
 const ring=(j,u,o=0)=>{const a=PI+(u-.5)*1.72,h=[-.027,-.0255,.0255,.027][j];return [...g.at(a,1.058+h,[.001,.0125,.0125,.001][j]+o),[.5,1.05,1.15,.62][j]]};
 c.grid(3,12,(j,i,u)=>ring(j,u),dark,false,false);
 for(const e of [0,1])c.quad(...[0,1,2,3].map(j=>ring(j,e)),shade(dark,.8),!e);
 for(const h of [-.019,.019])c.pipe(Array.from({length:9},(_,i)=>g.at(PI+(i/8-.5)*1.66,1.058+h,.0132)),.0012,thread,3,false);
 for(const s of [-1,1])knob(c,g,PI+s*.5,1.058,.0125,brass,.016);
 c.bind(b.chest);
 // Double-breasted: the left side lies over the right one, with a turned edge and a seam beside it.
 const edgeAt=y=>-.12-.09*ramp(1.03,1.2,y)+.04*ramp(1.3,1.46,y),lap=(y,k)=>{const q=at(edgeAt(y)+k,y,.0052*(1-ramp(.02,.5,k)));return [...q[0],1-.5*clamp(q[1])]};
 const down=[1.028,1.07,1.11,1.15,1.19,1.23,1.27,1.31,1.35];
 c.grid(8,5,(j,i)=>lap(down[j],[0,.05,.16,.32,.52][i]??.56),wool,false,false,(j,i)=>metres(edgeAt(1.1)*.17+[0,.05,.16,.32,.52,.56][i]*.17,down[j]));
 c.pipe(down.map(y=>lap(y,-.002).slice(0,3)),.0034,shade(edge,1.5),4,false);
 c.pipe(down.map(y=>{const q=lap(y,.085);return [q[0],q[1],q[2]+.0006]}),.0011,shade(wool,.62),3,false);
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
 // Tabs on the shoulders, buttoned towards the collar.
 for(const e of [-1,1]){
  const top=x=>{let lo=1.42,hi=1.56;for(let k=0;k<20;k++){const y=(lo+hi)/2;if(g.at(PI/2,y)[0]>x)lo=y;else hi=y}return lo};
  const tab=(j,i)=>{const t=j/6,X=mix(.112,.212,t),y=max(top(min(X,.178)),1.4785-.9*max(0,X-.2)),w=(j===0?.0095:.0165+.0035*t),z=[-1,-1,-.9,.9,1,1][i];return [e*X,y+[.0005,.0055,.0085,.0085,.0055,.0005][i]-.02*z*z*w*8*.12,-.006+z*w,[.6,.85,1.1,1.1,.85,.6][i]*(j?1:.9),b.sides[e<0?0:1].arm.index,.62*ramp(.5,1,t)]};
  c.grid(6,5,(j,i)=>tab(j,i),shade(dark,1.2),false,e<0);c.quad(tab(0,0),tab(0,1),tab(0,4),tab(0,5),dark,e>0);
  const q=tab(1,2);c.ball(q[0],q[1]+.0005,-.006,.0078,.0052,.0078,brass,7,4);
 }
 // Scarf: thick knitted turns, one inside the other. They fill the collar at the nape.
 c.pipe(Array.from({length:13},(_,i)=>{const a=mix(1.2,tau-1.2,i/12),k=max(0,-cos(a));return [.073*sin(a),1.556+.044*k+.003*sin(i*1.9),.074*cos(a)-.006+.004*k,.0165+.005*k+.0012*sin(i*2.7),.95+.1*sin(i*1.3)]}),.02,shade(scarf,1.1),7,false);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:21},(_,i)=>{const a=tau*i/20+k,r=.0675+.006*sin(k*2)+.0025*sin(a*3+k);return [r*1.06*sin(a),1.503+.0205*k-.021*max(0,cos(a))+.006*sin(a+k*2),(r+.004)*cos(a)-.002,.0178+.0026*sin(a*3+k*2),.9+.14*sin(a*4+k)]}),.017,shade(scarf,.82+.12*k),7,false);
 // The front end: folded lengthways, laid under the lapels, with a fringe.
 const fall=(path,color,thick,wide)=>{const n=path.length-1,ring=(j,i)=>{const [a,y,o]=path[j],u=2*i/6-1,q=g.at(a+u*wide*(1-.12*j/n)*(j?1:.6),y,o+thick*(1-u*u)**.6+.0035*cos(u*7+j*.35)-(abs(u)===1?.006:0));return [...q,(abs(u)===1?.62:.9+.14*cos(u*7+j*.35))*(j?1:.7)]};
  c.grid(n,6,ring,color,false,true,(j,i)=>[i*.075,j*.13]);
  for(let i=0;i<6;i++){const p0=ring(n,i),p1=ring(n,i+1),m=[0,1,2].map(k=>(p0[k]+p1[k])/2);c.pipe([[m[0],m[1]+.004,m[2]-.001,.0042,.8],[m[0]+.001*sin(i*3),m[1]-.013,m[2]+.001,.0036,.95],[m[0]+.004*sin(i*2.3),m[1]-.03-.004*sin(i*1.7),m[2]-.001,.0018,.8]],.004,color,3,false)}};
 fall([[.15,1.495,.012],[.16,1.462,.019],[.145,1.43,.022],[.14,1.4,.021],[.15,1.37,.019]],shade(scarf,.74),.006,.16);
 fall([[-.03,1.497,.017],[-.06,1.465,.027],[-.05,1.43,.031],[-.03,1.395,.031],[-.01,1.36,.03],[.01,1.325,.028]],scarf,.008,.2);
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
const sleeveShape=[[1.483,.014,.018],[1.478,.036,.043],[1.462,.055,.063],[1.432,.0655,.075],[1.39,.069,.0795],[1.338,.0675,.077],[1.29,.0655,.073],[1.25,.0645,.071],[1.215,.063,.0695],[1.185,.0625,.068],[1.155,.062,.067],[1.125,.0615,.066],[1.095,.0605,.0645],[1.06,.0595,.063],[1.02,.0585,.061],[.985,.058,.06],[.955,.0585,.0595],[.93,.057,.058],[.905,.054,.055]];
const sleeveRows=[1.483,1.478,1.462,1.436,1.41,1.384,1.358,1.33,1.302,1.276,1.252,1.23,1.21,1.192,1.175,1.158,1.141,1.124,1.107,1.09,1.072,1.052,1.03,1.008,.988,.972,.957,.942,.926,.905];
const sleeveAt=y=>{let i=0;while(i<sleeveShape.length-2&&sleeveShape[i+1][0]>y)i++;const [A,B]=[sleeveShape[i],sleeveShape[i+1]],t=clamp((A[0]-y)/(A[0]-B[0]));return [mix(A[1],B[1],t),mix(A[2],B[2],t)]};
function arm(c,p,b,l){
 const s=l.s,x=s*.232;
 c.bind(l.arm);
 // [height, how much it climbs round the arm, depth, width]: they start in the crook of the arm.
 const bend=[[1.235,.55,.55,.011],[1.196,.9,.95,.0125],[1.16,-.35,1.05,.012],[1.121,-.8,.95,.0125],[1.078,-.5,.55,.011]];
 const fold=(a,y)=>{
  let f=0;const front=.5+.5*cos(a+.35*s);
  for(const [y0,lean,k,w] of bend){const d=y-(y0+.026*lean*sin(a)*s-.008*(1-front));f+=k*(.18+.82*front**1.4)*(valley(d,w)-.55*valley(d-w*1.8,w*1.15))}
  // The cloth is longer than the arm: rings above the cuff, deepest on the outside.
  for(const [y0,t,k] of [[1.012,.8,.45],[.984,-.6,.8],[.958,.5,1],[.932,-.35,.6]]){const d=y-(y0+.012*sin(a*2+t*4)+.004*sin(a*3+y0*90));f+=k*(.7+.3*s*sin(a))*(valley(d,.0095)-.5*valley(d-.0165,.0105))}
  // Pulled from the armpit across the upper arm.
  for(const [y0,e,k] of [[1.395,.5,.8],[1.35,.1,.7],[1.302,-.35,.5]]){const d=y-(y0-.05*max(0,-s*sin(a+e))+.03*max(0,s*sin(a)));f+=k*(.15+.85*max(0,-s*sin(a+e*.6)))*(valley(d,.014)-.5*valley(d-.026,.016))}
  return f;
 };
 const last=sleeveRows.length-1,N=18;
 c.weld=true;
 c.grid(last,N,(j,i,u)=>{
  const y=sleeveRows[j],[rx,rz]=sleeveAt(y),a=u*tau,f=j>1?fold(a,y):0,w=mix(1,1.09,ramp(1.483,1.432,y)),near=max(0,-s*sin(a)),off=[.56,.55,.5,.36,.24,.12,.04][j]||0;
  return [x-s*max(0,(y-1.31))*.27*ramp(1.3,1.4,y)+(rx*w-.0125*f)*sin(a),y,(rz*w-.0125*f)*cos(a)-.003,(1-.36*clamp(f)+.1*clamp(-f*2))*(1-.25*near*exp(-(((y-1.4)/.06)**2)))*(j===last?.6:1),l.elbow.index,off?0:1-ramp(1.085,1.2,y),b.chest.index,off];
 },(j,i,u,v)=>v<.3?damp(wool,.5*(1-v/.3)):wool,false,true,(j,i)=>metres(i/N*.42+s*.3,sleeveRows[j]));
 c.weld=false;
 c.bind(l.elbow);
 // Deep turned cuff with a slanted edge, a stitched rim and two buttons.
 const cuff=(j,u)=>{const a=u*tau,[y,r,t]=[[.886,.05,.5],[.8815,.0635,.85],[.8875,.0665,1.12],[.915,.0672,1.02],[.943,.069,1.02],[.952,.0697,1.18],[.956,.062,.6]][j],slant=j>2?.012*sin(a+s*.6):0;return [x+(r+.0016*sin(a*3+j*.6))*sin(a),y+slant,(r+.0012)*cos(a)-.002,t]};
 c.grid(6,16,(j,i,u)=>cuff(j,u),j=>j<2?damp(dark,.3):shade(dark,1.15));
 for(const k of [0,1])c.ball(x+s*.0677,.902+k*.03,-.014,.005,.0074,.0074,brass,7,4);
 fist(c,p,b,l,x);
}
// Mitts: leather over the palm, the fingertips are bare.
function fist(c,p,b,l,x){
 const s=l.s,z=.015,skin=flesh(p,.9),nail=shade({...skin,rough:.42},1.12),P=(a,h,d,r=0,t=1)=>[x+a*s,.839+h,z+d,r,t];
 wrist(c,p,l);
 c.bind(l.hand);
 // The back of the hand is flat with four knuckles, the ball of the thumb swells.
 const back=[[-.04,.012,.027,-.003,.02],[-.028,.0165,.0345,-.003,.021],[-.012,.0182,.0372,-.003,.0208],[.004,.0188,.0376,-.003,.0195],[.022,.0185,.0345,-.004,.0165],[.036,.0195,.0285,-.006,.009],[.048,.0225,.0262,-.0095,.003],[.058,.0248,.027,-.012,.0]];
 c.body(back.map(([h,r,d,e,o])=>[.839+h,r,d,z+e,x+s*o]),j=>j>6?shade(glove,.7):glove,14,(q,sn,k,j)=>{const h=back[j][0],out=max(0,s*sn),v=max(0,k);if(h<.032){q[0]+=s*out*v*.0035*cos((h-.0265)/.0188*tau);q[3]*=1-.16*out*(.5-.5*cos((h-.0265)/.0188*tau))}return q});
 // Seam round the wrist, and the strap with its stud.
 c.pipe(Array.from({length:11},(_,i)=>[x+.0262*sin(i*PI/5),.888,z-.011+.0287*cos(i*PI/5)]),.0034,strapping,4,false);
 c.ball(x+s*.0275,.888,z-.008,.003,.0042,.0042,brass,6,3);
 for(let i=0;i<4;i++){const h=.0275-i*.0188,r=.0099-(i===3?.0015:i===1?-.0003:0),d=.0016*sin(i*2);
  c.pipe([[.024,h,.0245,r*1.05,.9],[.0195,h+.001,.0325+d,r*1.16,1.06],[.0125,h+.001,.0372+d,r*1.1,.86],[.0118,h+.001,.0375+d,r*.98,.8],[.002,h+.0005,.0385+d,r*.96,1.02],[-.0085,h,.0362+d,r*1.0,.92],[-.0175,h,.0305+d*.5,r*1.03,1.05],[-.0245,h-.001,.0205,r*.92,.95],[-.0265,h-.001,.009,r*.86,1],[-.024,h-.001,.0005,r*.74,1],[-.0165,h-.001,-.005,r*.42,.92]].map(q=>P(...q)),.01,j=>j<3?shade(glove,i%2?1.06:.94):skin,7,false);
  // Nail on the outside of the fingertip.
  const n=(u,v)=>P(-.0262-.0068*(1-.25*u*u)+.0035*max(0,-v)*.3,h-.001+.0046*u,.0045-.0052*v);c.grid(2,2,(j,i)=>[...n(i-1,j-1).slice(0,3),j===2?1.08:.98],nail,false,s<0);
 }
 c.pipe([[.006,.040,.008,.0125,.9],[-.004,.036,.018,.0142,1],[-.0125,.0315,.0235,.0132,.85],[-.0132,.031,.0242,.0116,.8],[-.0195,.024,.0288,.0108,1.02],[-.0236,.0155,.0333,.0112,.94],[-.0236,.007,.0382,.0104,1.02],[-.0214,-.0005,.0425,.0084,1],[-.0198,-.0045,.0448,.0046,.95]].map(q=>P(...q)),.01,j=>j<3?glove:skin,8);
 const T=(u,v)=>P(-.0322+.0018*u*u+.0024*max(0,v),.0045-.0068*v-.001*u,.0418+.0044*u+.0026*v);c.grid(2,2,(j,i)=>[...T(i-1,j-1).slice(0,3),1],nail,false,s>0);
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
 // Outline of the shoe seen from above: u runs round it, k makes it wider or narrower.
 const last=(u,rx,front,back)=>{const a=u*tau,k=cos(a),e=max(0,k)**1.4;return [x+s*.006*e+(rx-(.012*e))*sin(a),k>0?front*k:back*k]};
 const toe=z=>.013*ramp(.11,.212,z),arch=z=>.0185*ramp(-.034,-.03,z)*(1-ramp(.03,.085,z))+.0035*ramp(.03,.085,z);
 // The sole from below: a stacked heel with an iron, the arch, then the worn ball.
 // It shows with every step the detective takes away from the camera.
 const under=[-.08,-.066,-.05,-.0345,-.0305,-.008,.03,.066,.105,.145,.18,.2075],half=z=>{let lo=0,hi=PI;for(let k=0;k<18;k++){const m=(lo+hi)/2;if(last(m/tau,.0685,.2085,.081)[1]>z)lo=m;else hi=m}return last(lo/tau,.0685,.2085,.081)[0]-x-s*.006*max(0,cos(lo))**1.4};
 c.grid(under.length-1,6,(j,i,u)=>{const Z=under[j],t=2*u-1,w=(j===0||j===under.length-1?.012:half(Z)*1.005)*(Z>-.034&&Z<.05?1-.1*sin(PI*clamp((Z+.034)/.084)):1),k=ramp(-.02,.2,Z);
  return [x+s*.006*k+t*w,arch(Z)+toe(Z)+.0004,Z,(j===3||j===4?.55:1)*(abs(t)>.9?.7:1),...ankle(.02,true)]},(j,i)=>j<3?abs(i-3)===2||j===0?heelIron:soleWear:j<6?coalSole:abs(i-3)>2?coalSole:soleWear,false,false);
 // Its edge, the welt with its seam, then the upper with a toe cap.
 const shoe=[[0,.0665,.2065,.0795,.75],[.006,.0688,.2092,.0815,1],[.026,.0692,.2095,.0815,.9],[.0275,.0715,.2105,.0825,1.25],[.0345,.0712,.21,.082,1.2],[.0365,.0638,.1995,.0745,.55],[.05,.0648,.1985,.075,.95],[.066,.0635,.193,.0745,.98],[.084,.0605,.17,.0725,1],[.1,.0562,.13,.0692,1],[.115,.0552,.102,.0668,.88],[.13,.0563,.0835,.0672,1.04],[.143,.0548,.0735,.0658,.82],[.157,.0572,.0705,.0668,1.02],[.17,.0592,.0668,.0668,1.05],[.174,.052,.058,.058,.4]];
 c.grid(shoe.length-1,18,(j,i,u)=>{const [y,rx,f,r,t]=shoe[j],[X,Z]=last(u,rx,f,r),crease=j>7&&j<13?.0022*sin(u*tau*2+j*1.7):0;return [X+crease*sin(u*tau),(j<1?arch(Z):y)+(j<8?toe(Z)*(1-ramp(4,9,j)):0),Z+crease*cos(u*tau),t*(j>5&&j<9&&abs(Z-.142)<.012?.72:1),...ankle(y,true)]},j=>j<3?coalSole:j<5?shade(thread,.62):j<7?mix3(boot,mud,.35):top);
 // Seam of the toe cap, found on the upper itself.
 const upper=(y,side)=>{let k=5;while(k<shoe.length-2&&shoe[k+1][0]<y)k++;const q=clamp((y-shoe[k][0])/(shoe[k+1][0]-shoe[k][0])),[A,B]=[shoe[k],shoe[k+1]],P=u=>last(u,mix(A[1],B[1],q),mix(A[2],B[2],q),.07);let lo=0,hi=.25;for(let n=0;n<16;n++){const m=(lo+hi)/2;if(P(m)[1]>.143)lo=m;else hi=m}const o=P(lo);return [side*(o[0]-x)+x*1+(side<0?2*s*.006*max(0,cos(lo*tau))**1.4:0),y+toe(o[1])*(1-ramp(4,9,k)),o[1]]};
 c.pipe([[.042,-1],[.058,-1],[.075,-1],[.088,-1],[.0945,-.4],[.0945,.4],[.088,1],[.075,1],[.058,1],[.042,1]].map(([y,e])=>{const q=upper(y,e<0?-1:1),m=abs(e)<1?.55:1;return [mix(x+s*.0045,q[0],m),q[1]+(m<1?.0035:0),q[2],.0019,1,...ankle(y,true)]}),.0019,shade(boot,.6),3,false);
 // Loop at the back to pull the boot on.
 c.pipe([[x-.007,.3,-.0905],[x-.0075,.322,-.0925],[x,.331,-.0925],[x+.0075,.322,-.0925],[x+.007,.3,-.0905]].map(q=>[...q,.0034,1,l.foot.index,0]),.0034,strapping,3,false);
}
const heelIron=shade(0x4a4c50,1,.42,.6,1),soleWear=shade(0x4a3626,1,.86,0,1);
const coalSole=shade(0x17140f,1,.8,0,1);
const mix3=(a,b,t)=>({...a,r:mix(a.r,b.r,t),g:mix(a.g,b.g,t),b:mix(a.b,b.b,t),rough:mix(a.rough,b.rough,t)});

function neck(c,p,b){
 c.bind(b.chest);
 // Two cords run from behind the ears to the pit of the throat; at the top it widens into the nape.
 c.grid(7,22,(j,i,u)=>{const a=u*tau,t=j/7,y=mix(1.487,1.612,t),k=cos(a),A=abs(a>PI?a-tau:a),cord=mix(.38,1.75,t),tendon=.0042*exp(-(((A-cord)/.17)**2))*(1-.5*t),pit=-.004*exp(-((A/.2)**2+(t/.16)**2));
  const apple=.0042*exp(-((A/.19)**2+((t-.47)/.12)**2)),rx=mix(.0565,.0495,ramp(0,.9,t))+tendon+pit,rz=(k>0?mix(.054,.0535,t):mix(.056,.069,ramp(.35,1,t)))+tendon+pit+apple;
  return [rx*sin(a),y-.012*t*max(0,k),rz*k-.005+.008*t,mix(.92,.56,ramp(.4,.95,t)*(k>-.2?1:.7))*(1+.1*exp(-(((A-cord)/.14)**2))-.1*exp(-(((A-cord+.3)/.14)**2))),b.head.index,ramp(.3,1,t)*.9]},flesh(p,.84));
}
// An ear with a rolled rim, the ridge inside it, the hollow and a lobe.
export function heroEar(c,p,s,X,skin){
 const n=14,rings=[[.93,.0,.7],[1.04,.5,.86],[1.05,.93,1],[.93,1.03,1.06],[.8,.74,.78],[.64,.72,.98],[.5,.6,.92],[.36,.22,.55],[.08,.12,.4]];
 c.grid(rings.length-1,n,(j,i)=>{const a=tau*i/n,[k,o,t]=rings[j],up=cos(a),back=sin(a),low=max(0,-up),H=.0235*(up<0?.98:1),W=.0142*(up<0?1-.38*low:1)*(back<0?.8:1);
  const flare=.0045+.0105*ramp(-.75,.7,back)*(1-.35*low),lobe=low>.7&&j>3?.35:0;
  return [X+s*flare*mix(o,.85,lobe),1.6715+k*H*up,-.0105-k*W*back-.0045*k*up,mix(t,.95,lobe)]},(j,i)=>({...skin,g:skin.g*(j>5?.78:.88),b:skin.b*(j>5?.72:.86)}),true,s>0);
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
// Short at the nape, then layer over layer, each lock thinner towards its end.
export function heroHair(c,p,b,g){
 const base=shade(p.hair,.86,.6,0,5),deep=shade(base,.5),skin=flesh(p,.62);let seed=9173;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const side=a=>abs(a>PI?a-tau:a),line=a=>{const k=side(a);return k<.75?1.742:k<1.12?mix(1.742,1.705,ramp(.75,1.12,k)):k<1.5?mix(1.705,1.672,ramp(1.12,1.4,k)):k<1.78?1.7:mix(1.7,1.622,ramp(1.78,2.3,k))};
 c.grid(5,28,(j,i,u)=>{const a=u*tau-PI,y=mix(line(a),1.755,j/5);return [...g.at(a,y,[.0004,.0035,.006,.007,.008,.008][j]),j?1:.9]},j=>j?deep:mix3(deep,skin,.45),true,false,(j,i)=>[i*.13,j*.05]);
 const lock=(pts,w,t,thick=.005,seg=5)=>strand(c,pts.map(([a,y,o])=>vec(...g.at(a,y,o))),w,thick,shade(base,t),seg,null,q=>(.7+.42*sin(PI*min(1,q*1.3+.08)))*(1-.94*ramp(.42,1,q))),tint=()=>.84+.32*rnd();
 // Everything at the back drifts a little towards the middle, as if combed with the hand.
 const back=(n,from,y0,len,offs,w,thick,seg,t)=>{for(let i=0;i<n;i++){const a=mix(from,tau-from,(i+.5+.35*(rnd()-.5))/n),k=a>PI?a-tau:a,far=(PI-abs(k)),e=len*(.82+.36*rnd()),d=.1*(rnd()-.5)+.12*Math.sign(k)*min(1,far),y=y0+.006*(rnd()-.5);
  lock([[k,y,offs[0]],[k+d*.25,y-e*.3,offs[1]],[k+d*.6,y-e*.66,offs[2]],[k+d*1.05,y-e,offs[3]+.004*(rnd()-.3)]],w*(.85+.3*rnd()),tint()*t,thick,seg)}};
 back(19,1.92,1.662,.052,[.003,.008,.0085,.0035],.0102,.004,4,.8);
 back(18,1.72,1.702,.068,[.006,.0155,.0165,.0095],.0128,.0052,5,.9);
 back(17,1.6,1.748,.088,[.008,.0235,.0245,.0165],.0152,.006,6,1.04);
 for(const s of [-1,1]){
  // Hair before the ear, then swept back over its upper edge.
  for(let i=0;i<4;i++){const a=1.2+.055*i;lock([[s*a,1.705,.003],[s*(a+.01),1.685,.005],[s*(a-.01),1.662-.005*rnd()+.004*i,.002]],.0062,tint()*.86,.0028,3)}
  for(let i=0;i<8;i++){const a=.86+i*.095,l=.05+.02*rnd()+.003*i,d=.16+.1*rnd();lock([[s*a,1.75,.01],[s*(a+d*.3),1.75-l*.42,.021+.001*i],[s*(a+d*.75),1.75-l*.8,.0195],[s*(a+d*1.1),1.75-l*1.12,.0135+.007*rnd()]],.0108+.002*rnd(),tint()*(.95+.02*i),.005,5)}
  // Loose ones that never lie down.
  lock([[s*1.02,1.738,.014],[s*1.06,1.705,.021],[s*1.0,1.678,.021],[s*1.1,1.652,.027]],.0046,tint(),.0026,5);
 }
 for(let i=0;i<5;i++){const a=PI+(i-2)*.5+.2*(rnd()-.5),d=.3*(rnd()-.5);lock([[a,1.7,.018],[a+d*.3,1.664,.0215],[a+d,1.634,.0195],[a+d*1.7,1.606-.01*rnd(),.028]],.0052,tint(),.003,5)}
 // The fringe falls across the brow in one sweep, a few strands go their own way.
 for(const [a,l,d,w] of [[-.88,.03,.1,.0095],[-.74,.036,.15,.0105],[-.6,.032,.19,.0095],[-.46,.04,.2,.0105],[-.32,.032,.21,.0095],[-.18,.039,.2,.01],[-.06,.031,.17,.009],[.05,.05,.07,.0072],[.17,.034,-.06,.0098],[.3,.041,.13,.0102],[.44,.034,.15,.0098],[.58,.04,.14,.0102],[.72,.034,.1,.0095],[.84,.04,.04,.009]])
  lock([[a-.1,1.754,.011],[a-.03,1.734,.0215],[a+d*.55,1.734-l*.62,.0175],[a+d,1.734-l*1.05,.0075]],w,tint()*1.05,.0046,5);
 for(const [a,l,d] of [[-.5,.05,.33],[.28,.054,-.2],[.66,.05,.24]])lock([[a-.05,1.748,.016],[a+.02,1.728,.026],[a+d*.6,1.728-l*.6,.0225],[a+d,1.728-l,.0135]],.0034,tint()*1.15,.0022,5);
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
