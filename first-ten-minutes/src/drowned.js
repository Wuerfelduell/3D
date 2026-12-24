import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade} from './cast-mesh.js';
import {rnd} from './carve.js';
import {rolled} from './curl.js';
import {reeling,puppet,poser,hanging,tie} from './puppet.js';

// The drowned man from the coal cellar: Thorne's face, only bloated. The canal
// runs out of his hair, his sleeves and his mouth, stands behind him as a column
// and lies round his shoes as a puddle that wets nothing. He looks along +Z.
const wet=(hex,k=1,rough=.4,kind=2)=>shade(hex,k,rough,.05,kind);
const NAVY=wet(0x2b3947,1,.27),COAT=wet(0x222d38,1,.27),STAIN=wet(0x4a4a30),MUD=wet(0x38331f),LINEN=wet(0x7d8779,1,.35),VEST=wet(0x33383a),TIE=wet(0x16191d),SHOE=shade(0x15171b,1,.22,.08,1);
const SKIN=shade(0x8b9d8e,1,.34,0,4),LIVID=shade(0x5c6f78,1,.34,0,4),BRUISE=shade(0x6d6076,1,.34,0,4),LIP=shade(0x58606e,1,.28,0,4),PIT=shade(0x0a0e12,1,.35,0,0),EYE=shade(0xa9d8c2,.85,.12,0,0,-1.1),SOCKET=shade(0x14151c,1,.4,0,4),SLIME=shade(0x55603a,1,.3,0,4),SHELL=shade(0x9c9a88,1,.6,0,1);
const HAIR=shade(0x1d252c,1,.34,.03,5),SHEEN=shade(0x39474f,1,.32,.03,5),WEED=shade(0x5c5a26,1,.3,.02,5),KELP=shade(0x6e6a2a,1,.25,.03,1);
const PAPER=shade(0xb9ab84,1,.5,0,0),INK=shade(0x4a5557,1,.6,0,0);
// Negative light is lit by `castGlow`: the water glows a little from below.
const POOL=shade(0x0f2b2c,1,.05,.35,0,-.12),RIM=shade(0x4a7773,1,.1,.2,0,-.16),FOAM=shade(0x9fc4ba,.9,.35,0,0,-.3),GREEN=shade(0x1b5f54,1,.1,.15,0,-.5),MIST=shade(0x8fa3a3,.9,.35,.03,0,-.16),DROP=shade(0x86b8ac,1,.08,.2,0,-.35),DEEPER=shade(0x2f5f5c,1,.08,.3,0,-.1),RIPPLE=shade(0x4f7f7b,.9,.3,.1,0,-.08);
// Where the canal has eaten into the cloth: long, slanting, never in squares.
const soaked=(q,i)=>.5+.5*sin(i*.55+q*.8+1.9*sin(q*.37+i*.83)+1.1*sin(i*1.9-q*.5));
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),emit:mix(a.emit,b.emit,k)});

function build(){
 const c=new Cutter(),random=rnd(7031),j=(p,...a)=>c.joint(p,...a),root=c.bones[0],chains=[];
 const hips=j(root,0,.9,-.04,'hips'),spine=j(hips,0,1.04,-.03,'spine'),belly=j(spine,0,1.05,.06,'belly'),chest=j(spine,0,1.26,-.01,'chest'),neck=j(chest,0,1.45,.03,'neck'),head=j(neck,0,1.53,.08,'head'),maw=j(head,0,1.545,.2,'maw'),jet=j(head,0,1.55,.2,'jet');
 const arms=[-1,1].map(s=>{const upper=j(chest,s*.225,1.375,-.01,'upper'),fore=j(upper,s*.525,1.375,-.01,'fore'),hand=j(fore,s*.8,1.375,-.01,'hand');return {s,upper,fore,hand,L1:.3,L2:.275,grip:false,out:.75}});
 const legs=[-1,1].map(s=>{const thigh=j(hips,s*.115,.88,-.03,'thigh'),shin=j(thigh,s*.125,.48,.0,'shin'),foot=j(shin,s*.13,.09,-.03,'foot');return {s,thigh,shin,foot}});
 // Everything that is water stays on the floor while he sinks into it.
 const water=j(root,0,0,0,'water'),pool=j(water,0,0,0,'pool'),rings=[0,1,2].map(()=>j(water,0,0,0,'ring')),wave=j(water,0,0,.5,'wave');
 const spout=[[0,0,-.4],[.03,.42,-.5],[-.02,.84,-.62],[.03,1.2,-.7],[0,1.52,-.64]];let last=water;const column=spout.map(p=>last=j(last,...p,'spout'));
 const drops=Array.from({length:7},()=>j(water,0,0,0,'drop')),afloat=Array.from({length:3},()=>j(water,0,0,0,'afloat'));

 // A heavy body in a frock coat that has hung in the canal for days.
 const trunk=(x,y,z)=>{const swell=ramp(.06,.2,z)*ramp(.84,1.0,y)*(1-ramp(1.12,1.26,y));return [[hips,1-ramp(.86,1.04,y)],[spine,ramp(.86,1.04,y)*(1-ramp(1.1,1.28,y))*(1-swell)],[belly,swell*1.2],[chest,ramp(1.1,1.28,y)*(1-ramp(1.43,1.5,y))],[neck,ramp(1.43,1.5,y)]]};
 const rows=[[.76,.2,.165,-.03],[.86,.225,.195,-.02],[.96,.243,.228,.0],[1.06,.248,.245,.015],[1.16,.246,.225,.012],[1.27,.25,.195,-.005],[1.36,.235,.165,-.02],[1.43,.175,.135,-.015],[1.48,.1,.1,.01],[1.505,.085,.088,.02]].flatMap((r,i,l)=>i>0&&i<7?[l[i-1].map((v,k)=>mix(v,r[k],.5)),r]:[r]);
 let from=c.pos.length/3;
 c.body(rows,(q,i)=>{const front=min(i,30-i),h=q*.6;if(front<=1&&q>10)return q>12||front?LINEN:TIE;if(front<=2&&q>2)return blend(blend(VEST,LINEN,.12),MUD,.3+.3*sin(h*3+i));return blend(blend(COAT,NAVY,ramp(0,5,h)),STAIN,ramp(.45,1,soaked(h,i))*.6)},30,(p,s,k,q,i,u)=>{const w=sin(u*tau*6+p[1]*23+1.6*sin(p[1]*13+u*tau*2))*.6+.4*sin(u*tau*11-p[1]*17),k_=ramp(1.46,1.3,p[1]),f=1+.05*w*k_;return [p[0]*f,p[1],p[2]*f,p[3]*(1+.42*w*k_)*(.86+.14*k_)]});tie(c,from,trunk);
 // The coat stands open: two edges with lapels, and a collar that lies on wet linen.
 for(const s of [-1,1]){
  from=c.pos.length/3;const lap=[[.135,1.44,.075],[.12,1.36,.128],[.085,1.26,.186],[.07,1.14,.236],[.075,1.02,.256],[.085,.92,.236],[.1,.82,.19]].map(([x,y,z],i)=>[s*x,y,z+.012,[.012,.04,.045,.03,.018,.016,.014][i]]);
  c.braid(lap,.03,(q)=>blend(COAT,STAIN,q%3?.1:.35),[s*.35,.1,1]);
  c.pipe([[s*.02,1.475,.118,.02],[s*.075,1.485,.09,.022],[s*.105,1.49,.02,.022],[s*.07,1.495,-.055,.02],[0,1.5,-.075,.018]],.02,LINEN,6);
  c.pipe([[s*.135,1.45,.06,.014],[s*.142,1.475,.0,.024],[s*.1,1.49,-.07,.027],[0,1.5,-.1,.026]],.02,COAT,6);tie(c,from,trunk);
 }
 from=c.pos.length/3;c.pipe([[0,1.47,.135,.02],[.005,1.42,.15,.022],[-.012,1.33,.2,.027],[.01,1.25,.225,.012]],.02,TIE,6);tie(c,from,trunk);
 for(let i=0;i<3;i++){from=c.pos.length/3;c.ball(.045,1.18-.1*i,.258+(i?0:-.012),.012,.012,.008,shade(0x9a7a45,1,.3,.7,1),6,4);tie(c,from,trunk)}
 // Coat tails: eight strands carry them, two layers thick, torn at the hem.
 const K=8,strands=Array.from({length:K},(_,i)=>{const a=mix(.62,tau-.62,(i+.5)/K);return hanging(c,hips,[.86,.62,.36].map((y,k)=>[(.215+.05*k)*sin(a),y,-.02+(.185+.05*k)*cos(a)]),{stiff:46,damp:6.5,fall:.7,phase:i*1.3,air:.04},chains)});
 const tail=(a,y)=>{const t=clamp((a-.62)/(tau-1.24),0,.999)*K-.5,i=max(0,min(K-1,Math.floor(t))),n=min(K-1,i+1),f=clamp(t-i),held=ramp(.74,.9,y),low=ramp(.68,.54,y);return [[hips,held],[strands[i][0],(1-held)*(1-f)*(1-low)],[strands[n][0],(1-held)*f*(1-low)],[strands[f>.5?n:i][1],(1-held)*low]]};
 const skirt=(side)=>{from=c.pos.length/3;const angle=u=>mix(.34,tau-.34,u);c.grid(7,40,(q,p,u,v)=>{const a=angle(u),ragged=.05*sin(a*9)+.04*sin(a*17+1),y=mix(.93,.4+ragged+.12*ramp(.9,.3,abs(a-PI)/PI*1.2),v),f=.5+.5*sin(a*11+.6*sin(v*3)),r=.226+.075*v+.03*v*f+side*.004;return [r*1.02*sin(a),y,-.02+r*.92*cos(a),(side<0?.45:.62+.4*f)]},(q,p)=>side<0?COAT:blend(blend(NAVY,STAIN,.5*soaked(q,p)),MUD,ramp(2,7,q)*(.5+.4*soaked(q*2,p))),false,side<0);for(let k=from;k<c.pos.length/3;k++){const q=(k-from)%41,a=angle(q/40);const list=tail(a,c.pos[k*3+1]).filter(l=>l[1]>.004),sum=list.reduce((m,l)=>m+l[1],0);for(let i=0;i<4;i++){c.skin[k*4+i]=list[i]?.[0].index??0;c.weights[k*4+i]=(list[i]?.[1]??0)/sum}}};skirt(1);skirt(-1);

 // Sleeves too short by now, cuffs, and hands like gloves full of water.
 for(const {s,upper,fore,hand} of arms){
  const tone=(q,p)=>blend(NAVY,STAIN,ramp(.45,1,soaked(q*1.6,p*1.4+s))*.6),y=1.375,z=-.01;
  from=c.pos.length/3;c.pipe(Array.from({length:16},(_,i)=>{const v=i/15,x=mix(.15,.775,v);return [s*x,y-.004*sin(v*9),z,mix(.094,.068,v**.8)*(1+.075*sin(v*33+s+2*sin(v*9))+.09*exp(-((v-.6)**2)*70)),.62+.5*(.5+.5*sin(v*33+s+2*sin(v*9)))]}),.08,(q,p)=>tone(q*.6,p*.8),14);tie(c,from,x=>{const e=ramp(.46,.59,abs(x));return [[chest,(1-ramp(.17,.27,abs(x)))*.6],[upper,1-e-.0*(x)],[fore,e]]});
  c.bind(fore);c.pipe([[s*.75,y,z,.054],[s*.79,y,z,.06],[s*.815,y,z,.056]],.05,LINEN,10);
  c.bind(hand);c.pipe([[s*.79,y,z,.04],[s*.83,y,z,.045],[s*.875,y,z+.002,.052],[s*.915,y,z+.004,.046],[s*.93,y,z+.004,.03]],.04,(q,p)=>blend(SKIN,p%3?LIVID:BRUISE,.4+.3*sin(p*2+q)),9);
  for(let k=0;k<4;k++){const d=(k-1.5)*.027,l=[.075,.09,.085,.066][k];c.pipe([[s*.905,y-.004,z+.004-d*1.05,.0165],[s*(.905+l*.5),y-.012,z+.004-d*1.35,.0185],[s*(.905+l),y-.034,z+.004-d*1.5,.0165],[s*(.915+l*1.12),y-.05,z+.004-d*1.5,.005]],.016,q=>q>2?BRUISE:q>1?LIVID:blend(SKIN,LIVID,.3),6)}
  c.pipe([[s*.84,y-.004,z+.04,.018],[s*.875,y-.016,z+.075,.02],[s*.915,y-.028,z+.088,.016],[s*.928,y-.032,z+.09,.004]],.018,SKIN,6);
 }
 // Trousers that stick to the leg, shoes that squelch.
 for(const {s,thigh,shin,foot} of legs){
  from=c.pos.length/3;c.pipe(Array.from({length:11},(_,i)=>{const v=i/10,y=mix(.92,.09,v);return [s*mix(.108,.13,v),y,-.03+.035*sin(v*PI),mix(.118,.072,ramp(0,.75,v))*(1+.09*sin(v*29+s*2+2*sin(v*8)))+.018*ramp(.8,1,v),.6+.5*(.5+.5*sin(v*29+s*2+2*sin(v*8)))]}),.1,(q,p)=>blend(blend(COAT,STAIN,ramp(.5,1,soaked(q,p*1.5+s))*.5),MUD,ramp(4,10,q)*.75),10);tie(c,from,(x,y)=>[[hips,ramp(.84,.95,y)*.7],[thigh,ramp(.42,.54,y)],[shin,1-ramp(.42,.54,y)]]);
  c.bind(foot);c.ball(s*.135,.05,.055,.062,.05,.15,SHOE,12,7,p=>[p[0],max(.004,p[1]),p[2],p[3]]);c.ball(s*.13,.07,-.03,.056,.06,.065,SHOE,9,5);
 }
 // The sheaf he will not let go of. The ink has run.
 from=c.pos.length/3;for(let n=0;n<4;n++)for(const q of [1,-1]){const lean=.12*(n-1.5),x0=.02+.014*n,y0=1.09-.012*n,z0=.29+.009*n;c.grid(4,4,(r,p,u,v)=>{const x=(u-.5)*.25,y=(v-.5)*.19,droop=-.07*(1-v)*ramp(.25,1,abs(u-.2));return [x0+x*cos(lean)-y*sin(lean),y0+x*sin(lean)+y*cos(lean)+droop*.5,z0+q*.0014-.5*x*x-.1*(1-v)*(.3+.2*n*.3),.75+.25*v]},(r,p)=>(r+p+n)%3?PAPER:blend(PAPER,INK,.45),false,q<0)}tie(c,from,(x,y)=>[[belly,.6],[spine,.4]]);

 // Thorne's head, swollen: heavy cheeks, no chin left, eyes far back.
 from=c.pos.length/3;c.bind(neck);c.pipe([[0,1.44,.0,.088],[0,1.49,.03,.082],[0,1.55,.06,.08]],.08,(q,p)=>blend(SKIN,LIVID,.4+.2*sin(p)),10);
 // More points where the face is than at the back under the hair.
 const H=[0,1.645,.105],n=34,m=25,dent=(d,w)=>exp(-d*d/(w*w));c.bind(head);
 c.grid(m,n,(q,p,u,v)=>{
  const t=u*tau,a=t-.56*sin(t),b=PI*(v-.5)+.2*sin(tau*v),up=sin(b),r=cos(b),face=ramp(.0,.55,cos(a)),jowl=exp(-((up+.4)**2)*8);
  let x=.124*r*sin(a)*(1+.17*jowl),y=H[1]+.155*up,z=H[2]+.138*r*cos(a);const X=abs(x);
  if(face){
   // The forehead bulges over deep sockets, the nose is broad and has lost its bone.
   const ridge=.013*dent(X-.044,.034)*dent(y-1.706+.18*max(0,X-.05),.0145),eye=.046*dent(X-.049,.029)*dent(y-1.667,.024),k=ramp(1.712,1.612,y),nose=mix(.006,.043,k)*ramp(1.588,1.606,y)*ramp(1.735,1.69,y)*dent(x,mix(.0115,.021,k)),wing=.017*dent(X-.022,.0095)*dent(y-1.611,.0095);
   // Cheeks full of water, a fold from the nose to the corner of the mouth, no chin to speak of.
   const cheek=.02*dent(X-.07,.036)*dent(y-1.612,.034),bag=.007*dent(X-.05,.024)*dent(y-1.639,.0085),fold=.011*dent(X-.036-.42*max(0,1.602-y),.0075)*ramp(1.545,1.565,y)*ramp(1.612,1.595,y),chin=.017*dent(x,.034)*dent(y-1.503,.022),pout=.012*dent(x,.05)*dent(y-1.548,.034);
   z+=face*(ridge-eye+nose+wing+cheek+bag-fold+chin+pout);x+=Math.sign(x)*face*.008*cheek/.02;
  }
  return [x,y,z,(.8+.2*up)*(face?1-face*min(.8,.62*dent(X-.047,.03)*dent(y-1.667,.024)+.5*dent(X-.036-.42*max(0,1.602-y),.009)*ramp(1.54,1.565,y)*ramp(1.615,1.595,y)+.42*dent(X-.026,.009)*ramp(1.6,1.63,y)*ramp(1.7,1.66,y)+.7*dent(X-.011,.008)*dent(y-1.596,.008)+.45*dent(x,.045)*dent(y-1.512,.009)+.3*dent(X-.082,.022)*dent(y-1.572,.03)):1)]},(q,p,u,v)=>{const t=u*tau,a=t-.56*sin(t),up=sin(PI*(v-.5)+.2*sin(tau*v)),f=cos(a),x=abs(.124*sin(a)),y=H[1]+.155*up;const socket=f>0?dent(x-.049,.034)*dent(y-1.665,.028):0,slime=ramp(.55,.95,.5+.5*sin(p*.7+q*.45+1.6*sin(q*.6-p*.31))),vein=ramp(.8,.99,abs(sin(p*1.31+q*.9+.8*sin(q*1.7))));return blend(blend(blend(blend(SKIN,LIVID,.18+.45*vein+(up<-.45?.35:0)),SLIME,.5*slime*(1-socket)),BRUISE,clamp(.6*socket+.35*vein*(up<.2?1:.4))),SOCKET,min(1,1.15*socket))},true);
 // Eyes that catch some light.
 for(const s of [-1,1]){
  c.ball(s*.051,1.665,H[2]+.09,.033,.027,.017,SOCKET,10,6);c.ball(s*.05,1.662,H[2]+.092,.0175,.0165,.0165,(q,p)=>blend(EYE,LIVID,q<2||q>5?.5:p%5===1?.3:0),9,6);
  // Lids that no longer quite close, and the bags under them.
  c.grid(3,7,(q,p,u,v)=>{const a=(u-.5)*2.5,b=mix(1.35,.2-.75*(u-.5)*s,v),k=.0198;return [s*.05+k*cos(b)*sin(a)*1.2,1.662+k*sin(b),H[2]+.0925+k*cos(b)*cos(a),.75+.4*v]},blend(BRUISE,SOCKET,.35),false,true);
  c.ball(s*.138,1.645,H[2]-.005,.014,.034,.024,LIVID,7,5);
 }
 // The mouth stands open a little even at rest. It grows with the bone.
 c.bind(maw);c.ball(0,1.541,.215,.044,.033,.03,PIT,14,8);c.pipe(Array.from({length:17},(_,i)=>{const a=i/16*tau,sag=abs(sin(a))**3;return [.046*sin(a)+.003*sin(i*3.1),1.542+.031*cos(a)-.017*sag+.003*sin(i*2.7),.24-.03*sag,.005+.003*(cos(a)<0?1:.1)+.0016*sin(i*2.4)]}),.006,(q,p)=>blend(blend(LIP,LIVID,.4),SOCKET,p%3?.25:.6),6,false);
 // The lower teeth, brown from the canal.
 for(let i=0;i<5;i++)c.ball((i-2)*.0125,1.519+.002*(i%2),.233-.0035*abs(i-2),.0055,.008,.004,shade(0x8c8a68,.8,.4,0,0),5,3);
 for(const [x,l,b] of [[-.026,.15,.007],[-.012,.09,.005],[.03,.2,.0075]])c.pipe([[x*.7,1.53,.22,b],[x,1.515,.247,b*1.2],[x*1.25,1.515-l*.5,.246+.006*sin(x*90),b*1.4],[x*1.1,1.515-l,.24,.001]],b,x>0?KELP:WEED,4,false);
 c.pipe([[.008,1.52,.24,.006],[.01,1.49,.245,.0085],[.009,1.455,.244,.004],[.009,1.43,.243,.0075],[.009,1.415,.243,.001]],.006,DROP,5);

 // Wild wet hair: locks that stand out from the skull and then give way to the water.
 const locks=[[-1.35,.17],[1.35,.17],[-2.35,.19],[2.35,.19],[PI,.2],[-.55,.16],[.55,.16]].map(([a,r],i)=>({a,links:hanging(c,head,[[r*.62*sin(a),1.735,H[2]-.01+r*.62*cos(a)],[r*1.05*sin(a),1.63,H[2]-.02+r*1.05*cos(a)],[r*1.12*sin(a),i<5?1.44:1.56,H[2]-.03+r*1.1*cos(a)]],{stiff:58,damp:6,fall:.5,phase:i*2.1,air:.07},chains)}));
 const nearest=a=>locks.map((l,i)=>[i,abs(Math.atan2(sin(a-l.a),cos(a-l.a)))]).sort((p,q)=>p[1]-q[1]);
 c.bind(head);c.ball(0,1.72,H[2]-.022,.137,.108,.142,(q,p)=>p%3?HAIR:SHEEN,16,8,p=>[p[0],max(p[1],1.66),p[2],p[3]]);
 const LOCKS=84;for(let i=0;i<LOCKS;i++){
  const a=i*2.39996,ring=i/LOCKS,brow=abs(Math.atan2(sin(a),cos(a))),up=mix(1.1,.05,ring**.8),front=brow<.95,open=brow<.62,b=[.12*cos(up)*sin(a)*1.05,1.715+.105*sin(up)+(open?.012:0),H[2]-.02+.128*cos(up)*cos(a)],wild=.7+.6*random(),wide=i%9===1,long=(open?.035+.045*random():front?.085+.06*random():.2+.24*random())*(ring<.3?.8:1),tone=[HAIR,HAIR,SHEEN,HAIR,WEED,HAIR,SHEEN,HAIR,WEED][i%9],kick=(wide?.13:.075)*wild*(open?.75:1)*(ring<.45?.62:1),sw=(random()-.5)*(open?1.6:.8),w=.0095+.008*random();
  from=c.pos.length/3;c.pipe(Array.from({length:6},(_,k)=>{const v=k/5,r=kick*ramp(0,.45,v)*(1-.3*v)+.02*v,drop=long*v**1.7-(wide?.07:.03)*wild*sin(v*PI*.8)*(ring<.45?.4:ring<.75?1:.5),q=a+sw*v;return [b[0]+r*sin(q)*1.1+.008*sin(v*9+i),b[1]-drop,b[2]+r*cos(q)+.007*cos(v*8+i),w*(1-v)**.55*(1+.2*sin(v*13+i))+.0006,.5+.4*sin(up)+.3*v]}),.01,(q,p)=>blend(tone,SHEEN,p?0:.4),3,false);
  const [[l0,d0],[l1,d1]]=nearest(a),f=d0/(d0+d1);tie(c,from,(x,y)=>{const loose=ramp(1.74,1.6,y),low=ramp(1.58,1.46,y);return [[head,1-loose],[locks[l0].links[0],loose*(1-f)*(1-low)],[locks[l1].links[0],loose*f*(1-low)],[locks[l0].links[1],loose*low]]});
 }
 // Duckweed on the shoulders.
 for(let i=0;i<16;i++){const a=mix(-1.9,1.9,i/15)+PI,r=.2+.05*random();from=c.pos.length/3;const x=r*1.05*sin(a),z=-.02+r*.72*cos(a),y=1.43-.32*(r-.15)-.03*random();c.pipe([[x,y,z,.012],[x*1.13,y-.05,z*1.15,.013],[x*1.17+.01*sin(i),y-.12-.09*random(),z*1.2,.002]],.012,i%3?WEED:MUD,4);tie(c,from,()=>[[chest,1]])}

 // Kelp that has caught on him, and shells that have settled.
 for(const [x0,z0,x1,z1,l,w] of [[-.17,.07,-.12,.21,.52,.024],[-.2,.03,-.19,.17,.36,.02],[.16,.08,.17,.18,.44,.022],[.1,-.13,.14,-.24,.5,.024],[-.08,-.13,-.12,-.25,.4,.021]]){from=c.pos.length/3;c.grid(8,2,(q,p,u,v)=>{const e=2*u-1,x=mix(x0,x1,ramp(0,.4,v)),z=mix(z0,z1,ramp(0,.45,v)),b=w*(1-v**3)*(1+.35*sin(v*19+x0*40));return [x+e*b+.014*sin(v*7+l*9),1.462-l*v,z+Math.sign(z1)*(.012-.008*e*e)+.006*sin(v*23+e*2),1.1-.35*e*e]},(q,p)=>blend(KELP,WEED,p===1?.1:.7),false,z1>0);tie(c,from,trunk)}
 {const shell=(x,y,z,n,b,t=c.bind(b))=>c.pipe([[x,y,z,.0105],[x+n[0]*.006,y+n[1]*.006,z+n[2]*.006,.0095],[x+n[0]*.011,y+n[1]*.011,z+n[2]*.011,.005],[x+n[0]*.008,y+n[1]*.008,z+n[2]*.008,.003]],.01,q=>q>2?PIT:q?SHELL:SLIME,6,false);
  for(const [a,y,k] of [[.98,1.6,1],[1.1,1.622,.8],[1.12,1.585,.9],[1.25,1.605,1],[-.75,1.725,.9],[-.88,1.74,.8]]){const rr=Math.sqrt(1-((y-1.645)/.155)**2);shell(.128*rr*sin(a)*1.05,y,H[2]+.136*rr*cos(a),[sin(a),0,cos(a)],head)}
  for(const [x,y,z] of [[-.2,1.42,.035],[-.225,1.4,.01],[-.215,1.435,-.02],[-.185,1.44,.0],[-.235,1.37,.04]])shell(x,y,z,[-.5,.8,.2],chest)}
 // The puddle: dark, sharp, with a pale edge. Three ripples run out of it. Each dips
 // below the stones here and there, so it is never a drawn circle.
 const edge=a=>.74+.09*sin(a*3+.6)+.05*sin(a*5+2)+.03*sin(a*9);
 c.bind(pool);c.grid(4,34,(q,p,u)=>{const a=u*tau,r=[.001,.6,.94,.98,1][q]*edge(a);return [r*1.08*sin(a),[.012,.013,.014,.017,.004][q],-.04+r*cos(a)]},q=>q<3?POOL:q<4?blend(POOL,RIM,.7):blend(POOL,RIM,.4),true,true);
 rings.forEach((b,i)=>{c.bind(b);c.grid(2,30,(q,p,u)=>{const a=u*tau,f=.5*sin(a*3+i*2.1)+.32*sin(a*5-i*1.3)+.18*sin(a*2+i),r=[.974,.988,1][q]*(1+.022*sin(a*4+i*1.7)+.014*sin(a*7-i));return [r*sin(a),[-.004,.012,-.004][q]+.017*f,r*cos(a)]},RIPPLE,true,true)});
 // The canal stands up behind him: five tongues that wind round each other, each with a
 // pale edge, and each rolls over at the top like a wave.
 for(let k=0;k<5;k++){from=c.pos.length/3;const turn=k/5*tau,far=[1.78,1.5,1.2,1.62,.95][k],cut=.68,roll=[.13,.1,.09,.12,.085][k],wide=[.085,.07,.062,.075,.055][k];
  const path=v=>{const y=far*v/cut*.86,at=min(3.999,y/1.52*4),q=Math.floor(at),f=at-q,A=spout[q],B=spout[min(4,q+1)],a=turn+v*4.4,r=.055+.06*v+.16*exp(-v*8);return [mix(A[0],B[0],f)+r*sin(a),y,mix(A[2],B[2],f)+r*cos(a)]},a0=turn+cut*4.4+.5,at=rolled(path,[sin(a0),0,cos(a0)],{cut,roll});
  c.grid(15,6,(q,p,u,v)=>{const m=at(v),a=turn+min(v,cut)*4.4+.5,b=u*tau,w=wide*(1+1.3*exp(-v*9))*(1-v**3)**.7*(1+.12*sin(v*21+k))+.002,e=cos(b)*w,h=sin(b)*w*.42;return [m[0]+cos(a)*e+sin(a)*h,m[1],m[2]-sin(a)*e+cos(a)*h,.5+.4*v+.3*sin(b)**2]},(q,p,u,v)=>{const e=abs(cos(u*tau));return blend(blend(DEEPER,p%3?GREEN:MIST,.25+.35*v),FOAM,clamp(ramp(.8,1,e)*(.2+.6*v)+ramp(.8,1,v)*.8))},true,false);
  tie(c,from,(x,y)=>{const t=clamp(y/1.52)*4-.35,i=max(0,min(4,Math.floor(t))),f=clamp(t-i);return [[column[i],1-f],[column[min(4,i+1)],f]]})}
 // The wave that he pushes over the floor: it stands up, curls and is gone.
 const curl=[[-.5,.0],[-.3,.05],[-.12,.17],[-.01,.35],[.07,.54],[.18,.68],[.33,.74],[.47,.7],[.54,.6],[.53,.49],[.46,.43],[.38,.45],[.35,.52]];c.bind(wave);
 for(const side of [1,-1])c.grid(curl.length-1,18,(q,p,u)=>{const x=2*u-1,h=max(.04,1-x*x)**.6,[z,y]=curl[q],rag=q>6?.035*sin(p*2.7+q*1.9):.012*sin(p*1.9);return [x*(.74-.012*q),(y+rag)*h+.012,.5+(z+rag*.6)*mix(.7,1,h)-.22*x*x-side*.012,.62+.38*sin(p*1.7+q*.5)**2]},(q,p)=>{const streak=(p*3+q)%7===0;return side>0?(q>8||q===8&&p%2?FOAM:q>5&&(p*5+q*3)%4===0?blend(GREEN,FOAM,.7):streak?blend(GREEN,FOAM,.35):blend(GREEN,MIST,.12+.03*q)):q>9?FOAM:streak?blend(GREEN,FOAM,.3):blend(GREEN,POOL,.45)},false,side<0);
 // What he spews: a sheaf of water out of the open mouth.
 c.bind(jet);for(let k=0;k<8;k++){const a=k/7*tau,r=k?.015:0,far=1-.09*(k%4);c.pipe(Array.from({length:9},(_,i)=>{const v=i/8,w=1+8*v*v;return [r*w*sin(a)+.02*v*sin(v*11+k*2),1.55+r*w*.6*cos(a)-(.5+.12*(k%3))*v*v,.2+1.2*v*far,mix(.017,.03,ramp(0,.45,v))*(1-ramp(.55,1,v)*.93)*(1+.45*sin(v*19+k*2.3)),.7+.3*v]}),.02,(q,p)=>(p+k)%3===0?FOAM:blend(GREEN,MIST,.25+.05*q),5)}
 for(const b of drops){c.bind(b);c.pipe([[0,-.03,0,.002],[0,-.018,0,.012],[0,-.002,0,.0125],[0,.02,0,.006],[0,.05,0,.001]],.01,DROP,6)}
 afloat.forEach((b,i)=>{c.bind(b);for(const q of [1,-1])c.grid(2,2,(r,p,u,v)=>[(u-.5)*.26,.02+q*.0015+.012*sin(u*4+v*3+i),(v-.5)*.19,1],(r,p)=>(r+p)%2?PAPER:blend(PAPER,INK,.4),false,q>0)});
 const mesh=c.finish(false,true);mesh.name='Ertrunkener';
 return {mesh,arms,legs,belly,maw,jet,water,pool,rings,wave,column,drops,afloat,chains,parts:{hips,spine,chest,neck,head}};
}

// a: how far his mouth stands open, b: how much water he has in him, c: how high
// the column behind him rears.
const pose=poser({y:-.04,pitch:.17,bend:.42,face:.02,R:[-.34,.6,.36],RD:[-.06,-1,.18],L:[.115,.96,.42],LD:[-.95,.05,.12],a:.2,c:.15});
const IDLE=pose(),DEEP=pose({y:-.2,pitch:.3,bend:.45,face:.5,R:[-.3,.5,.34],RD:[0,-1,.2],a:.05});
const PUSH={ready:.75,wind:pose({y:-.12,z:-.1,twist:-.62,yaw:-.12,pitch:.06,bend:.2,face:.02,R:[-.5,.86,-.22],RD:[-.35,-.5,-.75],L:[.2,1.02,.38],LD:[-.95,.1,.15],a:.35,c:1}),strike:pose({y:-.1,z:.16,twist:.5,pitch:.24,bend:.26,face:-.06,R:[-.06,1.1,.74],RD:[.05,.65,.75],a:.8,c:-.35}),after:pose({y:-.08,z:.1,twist:.3,pitch:.24,bend:.32,R:[-.16,.92,.6],RD:[0,.0,1],a:.3,c:0}),arc:[-.14,-.2,.1,0,0,0]};
const SPEW={ready:.85,wind:pose({y:.03,z:-.12,pitch:-.2,bend:-.22,face:-.42,R:[-.12,1.3,.3],RD:[.75,.55,.25],a:.15,b:1,c:.5}),strike:pose({y:-.12,z:.16,pitch:.36,bend:.44,face:-.06,R:[-.3,.86,.46],RD:[-.1,-.5,.85],a:1.5,b:-.15,c:.1}),after:pose({y:-.1,z:.08,pitch:.3,bend:.4,face:.0,R:[-.28,.8,.4],RD:[0,-.7,.7],a:.7,b:.05})};
const PULL={ready:.72,wind:pose({y:.05,z:-.12,pitch:-.12,bend:-.12,face:-.12,R:[-.4,1.86,.12],RD:[-.1,.9,.45],L:[.4,1.86,.12],LD:[.1,.9,.45],a:.9,b:.3,c:1.2}),strike:pose({y:-.26,z:.34,pitch:.5,bend:.42,face:-.3,R:[-.17,.66,.86],RD:[.05,-.45,.9],L:[.17,.66,.86],LD:[-.05,-.45,.9],a:1.2,c:-.4}),after:pose({y:-.36,z:.2,pitch:.5,bend:.5,face:-.1,R:[-.15,.36,.58],RD:[.05,-.85,.4],L:[.15,.36,.58],LD:[-.05,-.85,.4],a:.4,c:0}),arc:[0,.2,.25,0,.2,.25]};
const REEL=pose({y:-.07,z:-.08,pitch:-.14,bend:-.2,roll:.09,face:-.75,tilt:.25,R:[-.62,.88,.26],RD:[-.45,-.55,.6],L:[.2,1.02,.32],a:.9,b:.2,c:.4}),FOLD=pose({y:-.42,pitch:.36,bend:.55,face:.35,tilt:.2,R:[-.34,.3,.4],RD:[-.1,-1,.3],L:[.24,.4,.42],LD:[-.1,-1,.3],a:.6,c:-.3});
// He folds over what is in him, and it comes up.
const CHOKE=pose({y:-.2,z:.12,pitch:.4,bend:.66,roll:-.1,twist:.12,face:.18,tilt:-.25,R:[-.22,.44,.5],RD:[.05,-1,.35],L:[.1,.84,.44],a:1.05,b:-.1,c:.0}),dizzy=reeling(REEL,CHOKE,2.9,8);
const moves={surge:[PUSH],gurgle:[SPEW],drag:[PULL]};
// How it waits: which number of the pose moves, how much, how quick, from when.
const WAVES=[['roll',.06,.9],['x',.03,.9,.4],['pitch',.03,1.3,1],['twist',.06,.9,1.2],['tilt',.12,.9,-.7],['face',.05,1.3,.2],['R0',.05,.9,-.9],['R2',.04,1.1],['L1',.012,1.4]];
function states(o,set,add,idle){const {kind,wind}=o;
 if(kind==='rise'){set(DEEP,idle,ramp(.75,1,wind));return 5}
 if(kind==='stagger')return dizzy(o,set,add,idle);
 if(kind==='down'){set(idle,REEL,ramp(0,.35,wind));add(FOLD,ramp(.35,1,wind));return 8}
 set(idle,idle,0);return 6;
}
const DEPTH=2.05,SIZE=1.06;

export function createDrowned(){
 const {mesh,arms,legs,belly,maw,jet,water,pool,rings,wave,column,drops,afloat,chains,parts}=build(),p=puppet({name:'Ertrunkener',mesh,size:SIZE,parts,arms,chains,legs,gait:{ankle:.09,ball:.12,home:[.14,.06],toe:.2,near:.17,reach:.3,lift:.035,quick:.26,slow:.44,knee:[.15,0,1],gather:.36},waves:WAVES,idle:IDLE,moves,states,high:1,wide:2.9}),m=mesh.material,glow=m.userData.glow;
 let shine=.5,flash=0,rear=0,spray=0,crest=0,spread=1,ripple=0,sunk=0;const at=vec(),falls=drops.map((b,i)=>({b,t:-i*.17,from:vec(),i}));p.eye.position.set(0,.14,.13);
 // hide: how deep he has sunk. pool: how much of the puddle lies there.
 return {...p,update(dt,o={}){
  const {kind='',wind=0,strike=0,hurt=0,rage=0,ash=0,time=0,hide=0}=o,down=kind==='down',list=moves[kind],pace=clamp((o.speed||0)/1.5);
  sunk=max(hide,kind==='rise'?1-ramp(.55,.93,wind):0,down?ramp(.02,.5,ash):0);p.figure.position.y=-DEPTH*sunk;
  const ease=(a,b,k)=>mix(a,b,dt?1-exp(-dt*k):1);
  p.update(dt,o,{bob:.012*sin(time*1.4)*(down?0:1),lean:.05,limp:down||kind==='stagger'?.3:1,shake:kind==='gurgle'&&strike<.1?.05*ramp(.55,1,wind):kind==='drag'&&strike<.1?.03*ramp(.6,1,wind):0,loose:sunk<.5},cur=>{
   const full=cur[23],gulp=.05*sin(time*2.6);belly.scale.set(1+.16*full,1+.12*full+.3*gulp*.2,1+.34*full+.4*gulp*.2);
   const open=max(0,cur[22]+gulp*.6);maw.scale.set(.75+.55*open,.35+1.5*open,.8+.4*open);maw.position.y=.015-.012*open;
   rear=ease(rear,cur[24]+.12*rage,7);
   const knees=down?ramp(.24,.4,-cur[0]):0;return {off:sunk>.6,kneel:[knees,knees]};
  });
  // The water keeps to the floor, whatever he does.
  water.position.y=DEPTH*sunk/SIZE;
  const want=o.pool??(down?(1+.55*ramp(.05,.45,ash))*(1-.62*ramp(.55,1,ash)):1+.12*rage);spread=ease(spread,want,o.pool===undefined?6:14);
  const wide=max(.001,spread*(1+.35*sunk*(1-ash)));pool.scale.set(wide,1,wide);
  ripple+=dt*(.32+.5*sunk*(1-ash)+.55*(list?wind:0)+.4*hurt);
  rings.forEach((b,i)=>{const u=(ripple+i/3)%1,r=max(.001,(.2+1.05*u)*wide),h=max(.001,(1-u)*(1.1+1.2*sunk*(1-ash)));b.scale.set(r,h,r);});
  const tall=max(.001,(1-sunk)*(.86+.24*rear+.04*sin(time*1.7))*(down?1-ramp(.2,1,wind)*.8:1));
  column.forEach((b,i)=>{b.rotation.set(.16*sin(time*1.6-i*.9)-(i===1?.18*rear:0)+(i>1?.22*rear:0),.12*sin(time*.8+i),.15*sin(time*1.25-i*1.1+1));if(!i)b.scale.set(max(.001,(1-sunk)*(1.05-.12*rear)),tall,max(.001,(1-sunk)*(1.05-.12*rear)))});
  // The wave stands up while he gathers and runs off with the blow.
  const push=kind==='surge';crest=push&&!p.act.spent?max(.55*ramp(.45,1,wind),strike):ease(crest,0,9);
  wave.scale.setScalar(max(.001,crest*1.12));wave.position.z=.5+(push?mix(-.12,.75,strike):.75);wave.rotation.x=push?-.3*(1-strike)*(1-wind):.0;
  spray=kind==='gurgle'?strike:ease(spray,0,14);jet.scale.set(max(.001,.55+.6*spray)*(spray>.02?1:.001),max(.001,spray),max(.001,spray));jet.rotation.x=-.05+.1*sin(time*31)*spray;
  // Drops fall from the hands, the hair and the hem, all at the same steady pace.
  for(const f of falls){
   f.t+=dt;if(f.t>=1.15){f.t%=1.15;const a=f.i<4?arms[f.i%2].hand:f.i<6?parts.head:parts.hips;at.set(f.i<4?arms[f.i%2].s*.15:f.i<6?(f.i-4.5)*.22:.1,f.i<4?-.02:f.i<6?-.02:-.3,f.i<4?.02*(f.i>1?1:-1):f.i<6?.08:-.24).applyMatrix4(a.matrixWorld);p.figure.worldToLocal(at);f.from.copy(at)}
   const y=max(0,f.from.y*SIZE-4.2*max(0,f.t-.12)**2),shown=f.t>0&&y>.02&&sunk<.3&&f.from.y>0;f.b.position.set(f.from.x,y/SIZE,f.from.z);f.b.scale.setScalar(shown?ramp(0,.12,f.t)+.001:.001);
  }
  // In the end only his papers are left, on a puddle that dries up.
  afloat.forEach((b,i)=>{const k=down?ramp(.35+.08*i,.6+.08*i,ash):0,a=i*2.3+.4;b.scale.setScalar(max(.001,k));b.position.set((.16+.16*i)*sin(a)*(1+.3*ash),.004*sin(time*2+i)+.004*i,(.16+.16*i)*cos(a)*(1+.3*ash));b.rotation.y=i*1.1+.15*time*(1-ash)});
  mesh.visible=true;mesh.castShadow=sunk<.6;
  flash=hurt>flash?hurt:max(0,flash-dt*6);
  shine=mix(shine,down?.45*(1-.6*ash):.42+.08*sin(time*1.9)+.22*rage+(list?.6*wind*(p.act.spent?.3:1)+.55*strike:0)+.4*sunk*(1-ash),dt?1-exp(-dt*9):1);glow.value=shine;m.emissive.setRGB(.02*flash,.07*flash,.065*flash);
  if(kind==='gurgle'){p.mark(p.weapon,parts.head,0,0,.2);p.mark(p.weaponTip,parts.head,0,-.1,.7)}else{const a=arms[0];p.mark(p.weapon,a.fore,a.s*.1,0,0);p.mark(p.weaponTip,a.hand,a.s*.16,0,0)}
 }};
}
