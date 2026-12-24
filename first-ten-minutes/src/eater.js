import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade,cloth} from './cast-mesh.js';
import {rnd} from './carve.js';
import {rolled} from './curl.js';
import {puppet,poser,mirrored,turned,hanging,tie} from './puppet.js';

// The Voice Eater from the original's bestiary: a mouth without a face, bent low
// under rags of fog, with two brass horns where hands should be. Sheets of music
// that nobody sings any more circle round him. He looks along +Z.
const INK=cloth(0x253444),FOG=cloth(0x3d5463),PALE=cloth(0x66808a),MOSS=cloth(0x565a40),TAN=cloth(0x8a7a58),HOOD=shade(0x8f7d55,1,.8,0,1),LIP=shade(0x5d4a3b,1,.55,.02,1),SKIN=shade(0x3a4140,1,.6,.02,1),BONE=shade(0x8f8b74,1,.52,.02,1);
const BRASS=shade(0xd09a4a,1.05,.3,.78,1),WORN=shade(0x7a5a34,1,.45,.65,1),PIT=shade(0x07090c,1,.9,0,0),PAPER=shade(0xd8c9a2,1,.9,0,0),NOTE=shade(0x2a221c,1,.9,0,0);
// Negative light is lit by `castGlow`: his teeth, and what burns behind them.
const TOOTH=shade(0xb9d8cc,.95,.35,0,0,-.5),THROAT=shade(0x2fcdbb,.7,.5,0,0,-1.5),SOUND=shade(0x2fb9aa,.35,.5,0,0,-.9);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k)});

// The same bones with a rounded way between them.
const soft=(rows,k=3)=>{const at=(i)=>rows[clamp(i,0,rows.length-1)],out=[];for(let i=0;i<rows.length-1;i++)for(let n=0;n<k;n++){const t=n/k,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];out.push(b.map((v,e)=>.5*(2*v+(c[e]-a[e])*t+(2*a[e]-5*v+4*c[e]-d[e])*t*t+(3*v-a[e]-3*c[e]+d[e])*t*t*t)))}out.push(rows.at(-1).slice());return out};
function build(){
 const c=new Cutter(),random=rnd(4177),j=(p,...a)=>c.joint(p,...a),root=c.bones[0],chains=[];
 const hips=j(root,0,.84,-.12,'hips'),spine=j(hips,0,1.02,-.1,'spine'),chest=j(spine,0,1.24,-.02,'chest'),neck=j(chest,0,1.37,.12,'neck'),head=j(neck,0,1.43,.24,'head'),jaw=j(head,0,1.37,.2,'jaw');
 const arms=[-1,1].map(s=>{const upper=j(chest,s*.2,1.3,.02,'upper'),fore=j(upper,s*.6,1.3,.02,'fore'),hand=j(fore,s*1.02,1.3,.02,'hand');return {s,upper,fore,hand,L1:.4,L2:.42,grip:false,out:1.1}});
 const legs=[-1,1].map(s=>{const thigh=j(hips,s*.11,.84,-.1,'thigh'),shin=j(thigh,s*.17,.47,.06,'shin'),foot=j(shin,s*.14,.07,-.07,'foot');return {s,thigh,shin,foot}});
 // Rags hang from the back in six strands, smoke rises from the hood in two.
 const K=7,strands=Array.from({length:K},(_,i)=>{const a=mix(1.0,tau-1.0,(i+.5)/K);return hanging(c,i%2?chest:spine,[1.14,.78,.42,.1].map((y,k)=>[(.2+.07*k)*sin(a),y,-.08+(.17+.08*k)*cos(a)]),{stiff:34,damp:5.5,fall:.55,phase:i*1.7,air:.11},chains)});
 const plume=[-1,1].map(s=>hanging(c,head,[[s*.05,1.66,.14],[s*.1,1.86,.0],[s*.13,2.06,-.2],[s*.09,2.22,-.46]],{stiff:22,damp:4.5,fall:-.25,phase:s*2,air:.3,floor:false},chains));

 // The bent body: narrow hips, a hump, folds that run to the mouth.
 const trunk=(x,y,z)=>y<1.0?[[hips,1-ramp(.84,1.02,y)*.6],[spine,ramp(.84,1.02,y)*.6]]:y<1.24?[[spine,1-ramp(1.05,1.24,y)],[chest,ramp(1.05,1.24,y)]]:[[chest,1-ramp(.1,.3,z)*.7],[neck,ramp(.1,.3,z)*.7]];
 let from=c.pos.length/3;
 c.body([[.62,.1,.09,-.12],[.74,.15,.13,-.12],[.86,.145,.125,-.12],[1.0,.175,.15,-.1],[1.12,.215,.19,-.07],[1.24,.235,.2,-.03],[1.34,.2,.15,-.01],[1.42,.13,.1,-.01],[1.46,.05,.05,0]],(j,i)=>blend(INK,FOG,.35+.35*sin(i*2.6+j)),22,(p,s,k,row,i,u)=>{const f=1+.075*sin(u*tau*7+p[1]*5)*ramp(1.45,1.1,p[1]);return [p[0]*f,p[1],-.05+(p[2]+.05)*f,p[3]*(.62+.38*(f-.92)/.15)]});
 tie(c,from,trunk);
 // Rags, each a torn strip: the long ones behind, moss and fog over ink.
 const hang=(a0,x,y,z)=>{const t=clamp((a0-1.0)/(tau-2.0),0,.999)*K-.5,i=max(0,min(K-1,Math.floor(t))),n=min(K-1,i+1),f=clamp(t-i),row=y>.96?-1:y>.6?0:y>.26?1:2,held=ramp(.92,1.16,y),k=row<0?0:row,l=[.78,.42,.1][k],mixd=ramp(l+.1,l-.06,y),q=min(2,k+(mixd>0?1:0));return [[y>1.1?chest:spine,held],[strands[i][k],(1-held)*(1-f)*(1-mixd)],[strands[n][k],(1-held)*f*(1-mixd)],[strands[f>.5?n:i][q],(1-held)*mixd]]};
 for(let i=0;i<40;i++){
  const layer=i%3,a0=mix(.75,tau-.75,((i*.618)%1)),top=[1.36,1.24,1.1][layer]-.08*random(),end=max(.02,[.34,.2,.06][layer]+.4*random()**2),w=.05+.045*random(),tone=[TAN,FOG,INK,MOSS,PALE,TAN,INK][i%7],lean=(random()-.5)*.9,out=.03+.035*layer;
  from=c.pos.length/3;const strip=side=>c.grid(8,2,(q,p,u,v)=>{const y=mix(top,end,v),e=2*u-1,half=w*(1-.93*v**1.7)*(1+.3*sin(v*13+i*2)),r=mix(.2,.36,ramp(1.2,.2,y))+out*ramp(0,.3,v)+.03*sin(v*8+i),a=a0+lean*v*v*.5+e*half/r;return [r*sin(a)*1.02,y,-.08+r*.9*cos(a)+side*.004,.5+.45*(1-abs(e))+.18*sin(v*9+i)-(side<0?.25:0)]},tone,false,side<0);
  strip(1);strip(-1);tie(c,from,(x,y,z)=>hang(a0,x,y,z));
 }
 // A torn cape over the hump.
 from=c.pos.length/3;c.grid(6,34,(q,p,u,v)=>{const a=mix(.5,tau-.5,u),f=.55*cos(7*a+.8)+.45*cos(12*a+2),r=mix(.09,.31,v**.8)*(1+.07*f*v),drop=.05*v+.3*v*v+.1*v*abs(sin(a*4.5+.3));return [r*1.12*sin(a),1.52-drop+.05*abs(sin(a))*v,.06-.1*v+r*cos(a),.5+.45*ramp(-.8,.7,f)]},(q,p)=>blend(TAN,FOG,.25+.5*ramp(2,6,q)+.12*sin(p*1.7)),false,false);tie(c,from,(x,y,z)=>[[chest,1-.55*ramp(.14,.32,abs(x))],[arms[x<0?0:1].upper,.55*ramp(.14,.32,abs(x))]]);

 // The mouth. Upper half on the head, lower half on the jaw, both as wide as a
 // drum: hood, lip, gum, then long teeth like the keys of an organ.
 const O=[0,1.42,.2],mouth=(top)=>{
  c.bind(top?head:jaw);const S=top?1:-1,at=(a,r,z,l=1)=>[O[0]+r*1.05*sin(a),O[1]+S*r*cos(a)*(top?1.06:.92),O[2]+z,l],n=34,rim=[[-.17,.05],[-.13,.15],[-.02,.222],[.12,.252],[.25,.262],[.315,.274,1.1],[.345,.262,1.15],[.35,.236,.9],[.33,.218,.8]];
  c.grid(rim.length-1,n,(q,p,u)=>{const a=mix(-PI/2,PI/2,u),[z,r,l=1]=rim[q],wr=1+.035*sin(a*9+q*.8)*(q<5?1:.35)+(q>3?.017*sin(a*31+q*.5):.012*sin(a*23-q));return at(a,r*wr,z+(q>3?.02*sin(a*5+S):0)-(top?0:.03*ramp(3,6,q)),l*(.75+.25*sin(a*9+q*.8)))},(q,p)=>q>4?blend(LIP,HOOD,.2+.2*sin(p*.55)):blend(HOOD,MOSS,.3+.3*sin(p*.7+q)),false,top);
  c.grid(4,n,(q,p,u)=>{const a=mix(-PI/2,PI/2,u),[z,r]=[[.33,.218],[.24,.2],[.12,.17],[.0,.12],[-.06,.02]][q];return at(a,r,z-(top?0:.03*(q<1?1:0)))},(q)=>q<1?LIP:q<2?PIT:q<3?SOUND:THROAT,false,top);
  const m=top?10:9;for(let i=0;i<m;i++){const a=mix(-1.34,1.34,(i+.5)/m),long=.115+.035*sin(i*2.7+S)+.03*cos(a),r=.222,z=.3-(top?0:.03);const b=at(a,r,z),e=at(a,r-long,z+.035-.02*abs(sin(i*3)));e[0]=mix(b[0],e[0],.55);c.pipe([[...b.slice(0,3),.0165],[mix(b[0],e[0],.5),mix(b[1],e[1],.5),mix(b[2],e[2],.4)+.008,.0145],[...e.slice(0,3),.003]],.016,TOOTH,6)}
  // Behind them a second row, small and crowded, that has not come through yet.
  for(let i=0;i<15;i++){const a=mix(-1.3,1.3,(i+.5)/15),r=.19,z=.205-(top?0:.02),long=.05+.018*sin(i*3.9+S),b=at(a,r,z),e=at(a,r-long,z+.03);c.pipe([[...b.slice(0,3),.0095],[mix(b[0],e[0],.55),mix(b[1],e[1],.55),mix(b[2],e[2],.4),.008],[...e.slice(0,3),.0015]],.009,blend(TOOTH,LIP,.35),4)}
 };
 mouth(true);mouth(false);
 // Corners of skin that stretch when he opens it.
 for(const s of [-1,1]){from=c.pos.length/3;c.grid(3,3,(q,p,u,v)=>{const y=mix(1.45,1.37,v),z=mix(.05,.5,u);return [s*(.262-.02*sin(v*PI)),y,z,.7]},LIP,false,s>0);tie(c,from,(x,y)=>[[head,ramp(1.37,1.45,y)],[jaw,1-ramp(1.37,1.45,y)]])}
 // The hood runs out in ribs and two bent pegs, like a gramophone somebody buried.
 c.bind(head);for(let i=0;i<7;i++){const a=mix(-1.25,1.25,i/6);c.pipe([[.1*sin(a),1.42+.12*cos(a),.05,.008],[.24*sin(a),1.42+.25*cos(a),.2,.014],[.275*sin(a),1.42+.285*cos(a),.4,.016],[.29*sin(a),1.42+.3*cos(a),.53,.01]],.014,i%2?WORN:BONE,5)}
 for(const s of [-1,1])c.pipe(soft([[s*.13,1.65,.36,.026],[s*.2,1.76,.34,.02],[s*.235,1.84,.26,.013],[s*.225,1.89,.18,.003]]),.02,BONE,8);
 // Smoke: it pours out of the back of the hood and rolls up.
 const curl=(path,side,out,wide,o,tone,tip,how,m=12)=>{const start=c.pos.length/3,at=rolled(path,out,o),cut=o.cut??.65;c.grid(m,6,(q,p,u,v)=>{const P=at(v),a=u*tau,S=side(min(v,cut)),w=wide*(.35+.65*ramp(0,.25,v))*(1-v**2.6)**.8*(1+.18*sin(v*15+wide*70))+.0015,e=cos(a)*w,h=sin(a)*w*.5;return [P[0]+S[0]*e+out[0]*h,P[1]+S[1]*e+out[1]*h,P[2]+S[2]*e+out[2]*h,.55+.35*sin(a)+.4*v]},(q,p,u,v)=>blend(tone,tip,clamp(.1+.75*v+.2*cos(u*tau*2))),true,false);tie(c,start,how)};
 plume.forEach((links,n)=>{const s=n?1:-1;for(let k=0;k<5;k++){const x0=s*(.03+.045*k),up=[.62,.5,.42,.34,.27][k],back=[-.5,-.62,-.5,-.6,-.42][k];
  curl(v=>[x0*(1+1.5*v)+.03*sin(v*6+k*2+n),1.62-.02*k+up*v**.85,.16-.05*k+back*v**1.25],()=>[1,0,.2*s],[s*(k%2?.5:-.3),.3,-.85],[.062,.055,.05,.046,.04][k],{cut:.6,roll:[.095,.08,.075,.065,.055][k],turn:4.9},[FOG,INK,PALE,FOG,INK][k],PALE,(x,y)=>y<1.7?[[head,1]]:y<1.94?[[links[0],1-ramp(1.8,1.94,y)],[links[1],ramp(1.8,1.94,y)]]:[[links[1],1-ramp(1.98,2.14,y)],[links[2],ramp(1.98,2.14,y)]])}});
 // More of it steams off the hump, over the rags.
 for(let i=0;i<20;i++){const a=mix(1.15,tau-1.15,((i*.618+.2)%1)),y0=mix(1.42,.92,(i+.5)/20),r=mix(.2,.27,ramp(1.4,1,y0)),long=.2+.16*random(),S=[cos(a),0,-sin(a)];
  curl(v=>[(r+.16*v)*sin(a)+.02*sin(v*7+i),y0-long*v,-.08+(r*.95+.16*v)*cos(a)],()=>S,[sin(a),.25,cos(a)],.04+.022*random(),{cut:.55,roll:.055+.035*random(),turn:4.4},[INK,FOG,TAN,FOG,MOSS][i%5],i%5===2?TAN:PALE,(x,y,z)=>hang(a,x,y,z),9)}
 // Sheets he has already swallowed the song of stick in it.
 for(let i=0;i<7;i++){const a=mix(1.5,tau-1.5,((i*.618+.05)%1)),y=1.3-.1*i,r=mix(.27,.38,ramp(1.35,.7,y)),t=(random()-.5)*1.2,w=.06+.015*random(),h=.075,o=[r*sin(a),y,-.08+r*.95*cos(a)],start=c.pos.length/3,at=(u,v,z=0)=>{const x=(u-.5)*2*w,q=(v-.5)*2*h,X=x*cos(t)-q*sin(t),Y=x*sin(t)+q*cos(t),d=.03*(1-(u*2-1)**2)+z;return [o[0]+X*cos(a)+d*sin(a),o[1]+Y,o[2]-X*sin(a)+d*cos(a),.75+.25*v]};
  for(const s of [1,-1])c.grid(1,3,(q,p,u,v)=>at(u,v,s*.0015),PAPER,false,s<0);for(let l=0;l<3;l++)c.grid(1,1,(q,p,u,v)=>at(.14+.72*u,.25+.25*l+(v-.5)*.03,.004),NOTE,false);tie(c,start,()=>hang(a,...o))}

 // Arms like roots, horns like gramophones.
 for(const {s,upper,fore,hand} of arms){
  c.bind(upper);c.pipe(soft([[s*.12,1.31,.02,.054],[s*.2,1.305,.022,.056],[s*.3,1.302,.026,.043],[s*.38,1.315,.03,.031],[s*.5,1.29,.01,.027],[s*.6,1.3,.02,.037]]).map((q,i)=>[...q,.75+.25*sin(i*1.3)**2]),.04,(q,p)=>blend(SKIN,BONE,.2+.25*sin(p*1.4+q*.5)),10);
  c.bind(fore);c.ball(s*.6,1.3,.02,.042,.044,.042,BONE,11,7);c.pipe(soft([[s*.6,1.3,.02,.036],[s*.69,1.313,.01,.037],[s*.79,1.308,.012,.026],[s*.9,1.29,.03,.022],[s*1.0,1.3,.02,.031]]).map((q,i)=>[...q,.75+.25*sin(i*1.3+1)**2]),.03,(q,p)=>blend(SKIN,BONE,.2+.25*sin(p*1.4+q*.5)),10);
  for(let k=0;k<4;k++){const y0=1.29,x=s*(.28+.17*k+.03*random());from=c.pos.length/3;c.bind(x*s>.6?fore:upper);for(const q of [1,-1])c.grid(3,1,(r,p,u,v)=>[x+s*(u-.5)*.09*(1-.85*v)+.01*sin(v*9+k),y0-(.13+.12*(k%2))*v,.02+q*.003,.7+.3*(1-v)],[FOG,INK,TAN,PALE][k],false,q<0)}
  c.bind(hand);const x0=s*1.0;turned(c,[x0,1.3,.02],[s,0,0],[[0,.03],[.02,.04,1.2],[.035,.028],[.1,.027],[.19,.037],[.27,.062],[.325,.1,1.1],[.35,.14,1.2],[.356,.146,1.25]],(q,i)=>blend(BRASS,WORN,.3+.3*sin(i*2.1+q)),16);
  turned(c,[x0,1.3,.02],[s,0,0],[[.14,.004],[.16,.026,1],[.27,.054,.7],[.325,.092,.8],[.356,.146,1.1]],q=>q<1?THROAT:q<2?SOUND:WORN,16,{inside:true});
  // Finger bones have grown round the pipe.
  for(let k=0;k<3;k++)c.pipe(Array.from({length:6},(_,i)=>{const a=k*2.1+i*.35;return [x0+s*(.01+.03*i),1.3+(.035+.002*i)*cos(a),.02+(.035+.002*i)*sin(a),.011-.0012*i]}),.01,BONE,4);
 }
 // Legs that never learnt to stand.
 for(const {s,thigh,shin,foot} of legs){
  const t=(q,p)=>blend(SKIN,INK,.35+.25*sin(p*2+q));
  c.bind(thigh);c.pipe(soft([[s*.1,.91,-.11,.066],[s*.12,.8,-.055,.064],[s*.145,.68,.0,.047],[s*.17,.55,.055,.031],[s*.17,.47,.06,.04]]),.05,(q,p)=>t(q*.4,p*.7),10);
  c.bind(shin);c.ball(s*.17,.47,.065,.042,.047,.045,BONE,11,7);c.pipe(soft([[s*.17,.47,.06,.036],[s*.16,.385,.026,.042],[s*.153,.28,-.018,.029],[s*.147,.17,-.056,.02],[s*.14,.07,-.07,.027]]),.03,(q,p)=>t(q*.4,p*.7),10);
  for(let k=0;k<5;k++){const y=.86-.13*k,low=y<.5,X=s*mix(.115,.168,clamp((.86-y)/.4)),Z=low?mix(.05,-.03,(.5-y)/.3):mix(-.08,.05,(.86-y)/.36),a0=k*2.2+s;c.bind(low?shin:thigh);
   for(const q of [1,-1])c.grid(4,2,(r_,p,u,v)=>{const e=2*u-1,a=a0+.9*v+e*.6*(1-.8*v),r=mix(.075,.05,(.86-y)/.6)+.012+.05*v*v;return [X+r*sin(a),y-.2*v,Z+r*cos(a)+q*.003,.65+.4*(1-abs(e))]},[FOG,TAN,INK,MOSS,PALE][k],false,q<0)}
  c.bind(foot);for(let k=-1;k<=1;k++)c.pipe([[s*.14,.08,-.08,.024],[s*.14+.04*k,.035,.0,.019],[s*.14+.08*k,.018,.1+.02*(1-abs(k)),.013],[s*.14+.1*k,.008,.17,.003]],.02,t,5);c.pipe([[s*.14,.07,-.08,.02],[s*.13,.02,-.17,.004]],.02,t,5);
 }
 // Sheets of music, each on its own orbit.
 const sheets=Array.from({length:9},(_,n)=>{
  const b=j(root,0,0,0,'sheet');c.bind(b);const w=.085+.02*(n%3),h=.115+.02*(n%2),bow=(x)=>.02*(1-(x/w)**2);
  for(const q of [1,-1]){c.grid(1,3,(r,p,u,v)=>{const x=mix(-w,w,u);return [x,mix(-h,h*(1-.12*(n%3)*u),v),bow(x)+q*.0015,q>0?1:.75]},PAPER,false,q<0);if(q>0)for(let l=0;l<4;l++){const y=-h*.62+l*h*.42;c.grid(1,2,(r,p,u,v)=>{const x=mix(-w*.8,w*.8,u);return [x,y+(v-.5)*.004,bow(x)+.004]},NOTE,false);for(let k=0;k<2;k++){const x=w*(-.5+.8*k+.15*l*(k?-1:1)),z=bow(x)+.005,r=.0075;c.quad([x-r,y-r*.8,z],[x+r,y-r*.8,z],[x+r,y+r*.8,z],[x-r,y+r*.8,z],NOTE)}}}
  return {bone:b,a:n/9*tau,r:.52+.17*((n*5)%3)/2,y:.95+.75*((n*4)%9)/8,k:.35+.1*(n%4),n};
 });
 const mesh=c.finish(false,true);mesh.name='Stimmenfresser';
 return {mesh,arms,legs,jaw,sheets,chains,parts:{hips,spine,chest,neck,head}};
}

// R and L are his horns and where they point. a: how far the mouth stands open.
const pose=poser({y:-.085,R:[-.42,.92,.46],RD:[.08,-.42,.9],L:[.4,1.0,.42],LD:[-.05,-.35,.93],a:.3,bend:.08});
const IDLE=pose(),LURK=pose({y:-.42,pitch:.34,bend:.25,R:[-.34,.42,.4],RD:[-.2,-.5,.8],L:[.36,.46,.36],LD:[.25,-.5,.8],a:.12,face:-.15});
const CALL={wind:pose({y:.0,twist:-.6,pitch:-.17,bend:-.04,R:[-.58,1.5,-.1],RD:[.1,.28,.95],L:[.36,1.04,.5],LD:[-.1,-.1,.98],a:.15}),strike:pose({twist:.42,pitch:.2,z:.14,R:[-.02,1.32,.86],RD:[.06,.02,1],L:[.5,.98,.1],LD:[.3,-.4,.8],a:.75})};
const CHORUS={wind:pose({y:.06,pitch:-.2,R:[-.62,1.35,.02],RD:[-.1,.3,.95],L:[.62,1.35,.02],LD:[.1,.3,.95],a:.1,face:-.1}),strike:pose({pitch:.3,z:.2,R:[-.3,1.22,.8],RD:[.2,-.05,1],L:[.3,1.22,.8],LD:[-.2,-.05,1],a:1.15,face:-.15})};
const BITE={ready:.7,wind:pose({y:.1,z:-.18,pitch:-.42,bend:-.3,R:[-.78,1.42,.05],RD:[-.75,.55,.2],L:[.78,1.42,.05],LD:[.75,.55,.2],a:1.5,face:-.1}),strike:pose({y:-.16,z:.42,pitch:.5,bend:.35,R:[-.42,.95,.7],RD:[.55,-.15,.8],L:[.42,.95,.7],LD:[-.55,-.15,.8],a:.0,face:-.35}),after:pose({y:-.12,z:.3,pitch:.42,bend:.3,a:.06,face:-.2,R:[-.45,.7,.6],RD:[.2,-.6,.7],L:[.45,.7,.6],LD:[-.2,-.6,.7]})};
const HUSH={wind:pose({y:.2,pitch:-.25,bend:-.22,R:[-.3,2.0,.1],RD:[.25,.95,.15],L:[.3,2.0,.1],LD:[-.25,.95,.15],a:0,face:.15}),strike:pose({y:-.18,z:.3,pitch:.5,bend:.3,R:[-.2,.7,.88],RD:[.1,-.6,.8],L:[.2,.7,.88],LD:[-.1,-.6,.8],a:1.3,face:-.4}),arc:[0,.25,.35,0,.25,.35]};
const LIMP=pose({y:-.16,pitch:.28,bend:.22,roll:.07,R:[-.42,.62,.3],RD:[-.1,-1,.15],L:[.44,.66,.24],LD:[.15,-1,.1],a:1.05,face:.45,tilt:.35}),HEAP=pose({y:-.62,pitch:.62,bend:.5,R:[-.6,.2,.5],RD:[-.7,-.25,.6],L:[.62,.2,.42],LD:[.75,-.25,.5],a:.7,face:.3,tilt:.5});
const moves={whisper:[CALL,{wind:mirrored(CALL.wind),strike:mirrored(CALL.strike)},CHORUS],swallow:[BITE],silence:[HUSH]};
// How it waits: which number of the pose moves, how much, how quick, from when.
const WAVES=[['yaw',.05,.7],['roll',.035,1.1,1],['pitch',.03,1.9],['face',.1,1.35,.6],['tilt',.16,.62],['R1',.045,1.6],['L1',.045,1.6,2.1],['R3',.12,1.1],['L3',.12,1.3,1]];
function states({kind,wind,ash},set,add,idle){
 if(kind==='rise'){set(LURK,idle,ramp(.15,1,wind));return 5}
 if(kind==='stagger'){set(idle,LIMP,ramp(0,.9,wind));return 9}
 if(kind==='down'){set(idle,LIMP,ramp(0,.4,wind));add(HEAP,ramp(.3,1,wind));return 9}
 set(idle,idle,0);return 7;
}

export function createEater(){
 const {mesh,arms,legs,jaw,sheets,chains,parts}=build(),p=puppet({name:'Stimmenfresser',mesh,size:1.12,parts,arms,chains,legs,gait:{ankle:.075,ball:.13,home:[.17,.07],toe:.3,near:.2,reach:.3,lift:.1,quick:.19,slow:.32,knee:[.5,0,1]},waves:WAVES,idle:IDLE,moves,states,high:1.1,wide:2.9}),m=mesh.material,glow=m.userData.glow;
 let shine=.5,flash=0,chew=0,wild=0,orbit=0;p.eye.position.set(0,0,.25);
 return {...p,update(dt,o={}){
  const {kind='',wind=0,strike=0,beat=0,hurt=0,rage=0,ash=0,time=0,hide=0}=o,list=moves[kind],down=kind==='down',pace=clamp((o.speed||0)/1.6),reel=kind==='stagger'?wind:0;
  p.update(dt,o,{bob:.018*sin(time*1.9)*(down?0:1),lean:.07,limp:down||kind==='stagger'?.3:1,shake:kind==='swallow'&&strike<.1?.02*ramp(.6,1,wind):0,loose:hide<.4&&ash<.5},cur=>{
   // The upper half of the mouth lifts as the lower half drops.
   const dip=.09*reel*max(0,sin(time*3.7));parts.hips.rotation.z+=.15*reel*sin(time*2.6);parts.hips.position.x+=.07*reel*sin(time*2.6+.5);parts.hips.position.y-=dip;parts.head.rotation.z+=.3*reel*sin(time*2.6-.9);
   // His mouth snaps at nothing.
   const gap=max(0,cur[22]*(1-.8*reel*max(0,sin(time*7.4))**3)+(list||down?0:.09*sin(time*2.3)*sin(time*.71)+.1*rage));jaw.rotation.x=.62*gap;parts.head.rotation.x-=.3*gap;
   // He creeps: the feet stay under him however low he bends.
   wild=mix(wild,list?.4+.6*wind:hurt>.3?1:down?.2:.12+.3*pace+.25*rage,dt?1-exp(-dt*4):1);orbit+=dt*(.35+2.2*wild);
   for(const q of sheets){
    const a=q.a+orbit*(.6+q.k),fall=down?ramp(.1+.06*q.n,.55+.05*q.n,wind*.6+ash):0,r=q.r*(1+.22*wild)+.35*fall,y=mix(q.y+cur[0]*.7+.09*sin(time*1.3+q.n*2)+.12*wild,.014+.002*q.n,fall);
    q.bone.position.set(r*sin(a),y,-.02+r*cos(a)*.9);q.bone.rotation.set(mix(.35*sin(time*2.1+q.n*1.3),-PI/2,fall),a+mix(.5*sin(time*1.4+q.n),q.n,fall),mix(.5*sin(time*1.7+q.n*2.1),0,fall),'YXZ');
   }
   return {off:hide>.5||kind==='rise'&&wind<.05,low:ramp(.2,.5,-cur[0]),wide:1+.5*ramp(.2,.6,-cur[0])};
  });
  // In the silence he is no more than a stain that runs over the floor.
  const gone=max(hide,down?ramp(.3,1,ash):0),flat=max(.012,1-gone);p.figure.scale.set(1.12*(1+.35*gone),1.12*flat,1.12*(1+.35*gone));mesh.visible=hide<.97&&ash<.999;mesh.castShadow=gone<.5;
  flash=hurt>flash?hurt:max(0,flash-dt*6);
  const want=down?(1-ramp(.2,.9,wind))*.5:kind==='silence'&&!strike?.06:kind==='stagger'?.25+.45*(sin(time*21)+sin(time*12.3)>.5?1:0):.42+.1*sin(time*2.7)+.3*rage+(list?.75*wind*(p.act.spent?.3:1)+.7*strike:0)-(kind==='rise'?.2*(1-wind):0);
  shine=mix(shine,want*(1-gone),dt?1-exp(-dt*(kind==='silence'?16:10)):1);glow.value=shine;m.emissive.setRGB(.012*flash,.07*flash,.065*flash);const dark=1-.5*gone;m.color.setRGB(dark,dark,dark);
  if(kind==='whisper'||kind==='silence'){const a=arms[kind==='whisper'&&beat===1?1:0];p.mark(p.weapon,a.hand,0,0,0);p.mark(p.weaponTip,a.hand,a.s*.37,0,0)}
  else{p.mark(p.weapon,parts.head,0,.2,.3);p.mark(p.weaponTip,jaw,0,-.2,.32)}
 }};
}
