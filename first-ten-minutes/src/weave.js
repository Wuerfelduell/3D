import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade} from './cast-mesh.js';
import {rnd} from './carve.js';
import {reeling,puppet,poser,mirrored,hanging,tie} from './puppet.js';

// The weave from the dream cellar: threads that have drawn themselves together
// into a shape. A hood with no face under it, only drops that shine, a back that
// runs out into the floor, and it breathes like a child asleep. Looks along +Z.
// Negative light is lit by `castGlow`.
const DARK=shade(0x18202a,1,.9,0,0),SLATE=shade(0x465864,1,.7,0,0),ASH=shade(0x2d3a47,1,.8,0,0),VIOLET=shade(0xa283c4,.95,.55,0,0,-.3),PLUM=shade(0x5f4a7c,1,.6,0,0,-.28),CREAM=shade(0xd6cbb0,.85,.55,0,0,-.18),TEAL=shade(0x4fe0cf,.9,.4,0,0,-1.5),PEARL=shade(0xd8fff2,1,.25,0,0,-1.3);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),emit:mix(a.emit,b.emit,k)});
const TONES=[VIOLET,SLATE,ASH,PLUM,SLATE,VIOLET,ASH,CREAM,SLATE,PLUM,ASH];
// Here and there a drop of light runs along a thread.
const lit=(tone,i)=>q=>(q*7+i*5)%23===0?TEAL:(q*3+i)%11===0?blend(tone,CREAM,.5):tone;

function build(){
 const c=new Cutter(),random=rnd(9203),j=(p,...a)=>c.joint(p,...a),root=c.bones[0],chains=[];
 const hips=j(root,0,.72,-.16,'hips'),spine=j(hips,0,1.02,-.14,'spine'),chest=j(spine,0,1.34,-.07,'chest'),neck=j(chest,0,1.62,.06,'neck'),head=j(neck,0,1.74,.17,'head'),ball=j(root,0,0,0,'ball');
 const arms=[-1,1].map(s=>{const upper=j(chest,s*.17,1.45,.02,'upper'),fore=j(upper,s*.54,1.45,.02,'fore'),hand=j(fore,s*.92,1.45,.02,'hand');return {s,upper,fore,hand,L1:.37,L2:.38,grip:false,out:.9}});
 // Its body, seen as a surface: angle and way down to how far out the threads lie.
 const rows=[[1.9,.03,.05,.12],[1.8,.13,.15,.08],[1.62,.19,.2,.02],[1.4,.215,.21,-.05],[1.15,.22,.23,-.11],[.85,.25,.28,-.16],[.5,.33,.38,-.2],[.2,.46,.52,-.24],[.03,.6,.68,-.28]];
 const skin=(a,y,out=0)=>{let i=0;while(i<rows.length-2&&y<rows[i+1][0])i++;const [y0,x0,z0,o0]=rows[i],[y1,x1,z1,o1]=rows[i+1],f=clamp((y0-y)/(y0-y1)),cz=cos(a),long=cz<0?1+.35*ramp(.7,0,y):1;return [(mix(x0,x1,f)+out)*sin(a),y,mix(o0,o1,f)+(mix(z0,z1,f)+out)*cz*long]};
 const K=9,skirt=Array.from({length:K},(_,i)=>{const a=(i+.5)/K*tau;return hanging(c,hips,[.82,.5,.2,.03].map(y=>skin(a,y)),{stiff:30,damp:5.5,fall:.5,phase:i*1.7,air:.1},chains)});
 const hold=a=>(x,y)=>{const t=(((a/tau)%1+1)%1)*K-.5,i=(Math.floor(t)+K)%K,n=(i+1)%K,f=t-Math.floor(t),fall=1-ramp(.66,.86,y),low=ramp(.6,.4,y),end=ramp(.28,.12,y),near=f>.5?n:i;return y>1.7?[[head,.75],[neck,.25]]:y>.86?[[neck,ramp(1.5,1.68,y)],[chest,ramp(1.14,1.36,y)*(1-ramp(1.5,1.68,y))],[spine,ramp(.86,1.04,y)*(1-ramp(1.14,1.36,y))],[hips,1-ramp(.86,1.04,y)]]:[[hips,1-fall],[skirt[i][0],fall*(1-f)*(1-low)],[skirt[n][0],fall*f*(1-low)],[skirt[near][end>.5?2:1],fall*low]]};
 let from;const weigh=(start,fn)=>tie(c,start,fn);
 // A dark core, so that nobody looks through it.
 from=c.pos.length/3;c.grid(10,20,(q,p,u)=>{const y=[1.86,1.76,1.62,1.44,1.24,1.02,.8,.58,.36,.16,.02][q],a=u*tau;const v=skin(a,y,-.03+.02*sin(a*6+y*5));return [...v,.55+.45*sin(a*6+y*5)**2]},(q,p)=>blend(DARK,ASH,.35+.35*sin(p*1.9+q)),true,true);
 for(let k=from;k<c.pos.length/3;k++){const a=((k-from)%20)/20*tau,start=k;c.active=0;const l=hold(a)(c.pos[k*3],c.pos[k*3+1]).filter(x=>x[1]>.004).sort((x,y)=>y[1]-x[1]).slice(0,4),sum=l.reduce((n,x)=>n+x[1],0);for(let i=0;i<4;i++){c.skin[start*4+i]=l[i]?.[0].index??0;c.weights[start*4+i]=(l[i]?.[1]??0)/sum}}
 // The threads of the back: from the hood over the shoulders down to the floor, and on.
 for(let i=0;i<74;i++){
  const a0=i*2.39996,front=cos(a0)>.45,top=front?1.5-.35*random():1.88-.1*random(),lean=(random()-.5)*1.1+.25*sin(i),out=.006+.03*random(),end=.25+.4*random(),w=.0085+.0085*random()**2,tone=TONES[i%11],n=13;
  from=c.pos.length/3;c.pipe(Array.from({length:n},(_,k)=>{const v=k/(n-1),a=a0+lean*v*v+.1*sin(v*8+i),y=mix(top,.018,min(1,v/.82)**.92),q=skin(a,y,out+.022*sin(v*11+i*2)),on=max(0,(v-.82)/.18)*end;return [q[0]+sin(a)*on+.03*sin(on*20+i)*on,q[1]+.012*(i%3),q[2]+cos(a)*on*(cos(a)<0?1.3:.7),w*(1-.75*ramp(.8,1,v))*(1+.3*sin(v*17+i)),.72+.28*sin(v*9+i)]}),w,lit(tone,i),i%3?3:4,false);
  weigh(from,hold(a0+lean*.4));
 }
 // The hood: loops around an empty dark, open towards you, bent far down.
 const O=[0,1.7,.27];from=c.pos.length/3;
 c.grid(8,18,(q,p,u,v)=>{const a=u*tau,z=mix(-.2,.2,v),r=.055+.15*sin(PI*min(1,.12+v*.72));return [O[0]+r*.88*sin(a),O[1]+.02+r*1.2*cos(a)-.05*v,O[2]+z,.7]},(q,p)=>blend(DARK,ASH,.3+.3*sin(p*2+q)),true,false);
 c.grid(5,18,(q,p,u,v)=>{const a=u*tau,z=mix(.2,-.06,v**.8),r=mix(.145,.02,v**1.4);return [O[0]+r*.86*sin(a),O[1]-.03+r*1.2*cos(a),O[2]+z,.6]},q=>q<1?PLUM:DARK,true,false);
 for(let i=0;i<20;i++){const a0=i/20*tau+.1*sin(i*3),w=.009+.006*random();c.pipe(Array.from({length:8},(_,k)=>{const v=k/7,a=a0+.7*v*sin(i*1.3),z=mix(-.22,.215,v),r=.062+.158*sin(PI*min(1,.12+v*.72))+.008*sin(v*9+i);return [O[0]+r*.88*sin(a),O[1]+.02+r*1.2*cos(a)-.05*v,O[2]+z,w,.85]}),w,lit(TONES[(i*3)%11],i),4,false)}
 for(let k=0;k<3;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau,r=.148+.012*k+.008*sin(i*2.3+k);return [r*.87*sin(a),O[1]-.03+r*1.2*cos(a),O[2]+.205-.022*k+.01*sin(i*1.7+k*2),.011]}),.01,[CREAM,VIOLET,SLATE][k],4,false);
 weigh(from,()=>[[head,1]]);
 // Where a face would be: drops of light on threads.
 for(let i=0;i<9;i++){const x=[-.055,.05,-.02,.075,-.08,.02,-.045,.055,0][i],y=O[1]+[.05,.045,.0,-.03,-.02,-.075,-.1,-.12,.09][i],z=O[2]+.12+.03*sin(i*2),r=[.017,.017,.01,.009,.01,.012,.01,.008,.008][i];from=c.pos.length/3;c.ball(x,y,z,r,r*1.35,r,i%3===2?TEAL:PEARL,7,5);c.pipe([[x,y+r,z,.003],[x*1.1,y+.09,z+.02,.003],[x*1.3,O[1]+.15,z+.03,.003]],.003,CREAM,3,false);weigh(from,()=>[[head,1]])}
 // Long locks that hang from the hood down in front.
 const locks=[-1,0,1].map(s=>hanging(c,head,[[s*.075,1.55,.43],[s*.085,1.32,.44],[s*.07,1.06,.4]],{stiff:44,damp:5,fall:.8,phase:s*2,air:.06},chains));
 for(let i=0;i<15;i++){const s=i%3-1,x=s*.075+.045*(random()-.5),long=.3+.3*random();from=c.pos.length/3;c.pipe(Array.from({length:8},(_,k)=>{const v=k/7;return [x*(1+.15*v)+.016*sin(v*9+i),1.64-long*v-.02,.4+.05*sin(v*PI*.8)+.018*(i%4)-.02*v,(.0125-.0085*v)*(1+.35*sin(v*14+i)),.9]}),.01,q=>q===7&&i%2?PEARL:lit(i%2?CREAM:VIOLET,i)(q),4,true);weigh(from,(x_,y)=>[[head,ramp(1.44,1.58,y)],[locks[s+1][0],(1-ramp(1.44,1.58,y))*ramp(1.22,1.36,y)],[locks[s+1][1],1-ramp(1.22,1.36,y)]])}
 // Hair, or what is left of it, stands in a wind that nobody feels.
 const flags=[[-.13,1.84],[.12,1.86],[0,1.78],[-.19,1.52],[.19,1.5],[-.2,1.16],[.21,1.18]].map(([x,y],i)=>hanging(c,y>1.7?head:y>1.4?chest:spine,[0,1,2,3].map(k=>[x*(1+.28*k),y-.045*k*k*.6+.03*k,(y>1.7?.0:-.22)-.27*k]),{stiff:16,damp:3.6,fall:y>1.7?.42:-.03,phase:i*2.3,air:.34,floor:false,own:.9},chains));
 flags.forEach((links,n)=>{const [x,y,z]=c.origins[links[0].index],base=c.bones.indexOf(links[0].parent);for(let i=0;i<5;i++){const w=.012+.007*random(),far=.65+.32*random(),dx=.07*(random()-.5),dy=.09*(random()-.5),up=(random()-.3)*.3;from=c.pos.length/3;c.pipe(Array.from({length:11},(_,k)=>{const v=k/10*far,t=v*3,curl=ramp(.7,1,k/10);return [x*(1+.28*t)+dx*(1+2*v)+.03*sin(v*9+i+n),y-.027*t*t+.03*t+dy+up*v*v+.035*sin(v*10+i*2)+.07*curl*(i%2?1:-1),z-.27*t+.1*curl*curl,w*(1-.8*ramp(.3,1,k/10)),.9]}),w,lit(TONES[(i*2+n)%11],i+n),4,false);const o=z;weigh(from,(px,py,pz)=>{const t=clamp((o-pz)/.27+.35,0,2.99),q=Math.floor(t),f=t-q,b=[c.bones[base],...links];return [[b[q],1-f],[b[q+1],f]]})}});
 // Arms: strands wound round each other that end in fingers far too long.
 for(const {s,upper,fore,hand} of arms){
  const part=x=>{const q=abs(x);return [[chest,1-ramp(.1,.22,q)],[upper,ramp(.1,.22,q)*(1-ramp(.48,.6,q))],[fore,ramp(.48,.6,q)*(1-ramp(.87,.97,q))],[hand,ramp(.87,.97,q)]]};
  from=c.pos.length/3;c.pipe([[s*.1,1.45,.0,.075],[s*.3,1.45,.02,.045],[s*.54,1.45,.02,.036],[s*.75,1.45,.02,.03],[s*.93,1.45,.02,.026]],.04,(q,p)=>p%2?DARK:ASH,6);
  for(let i=0;i<6;i++){const a0=i/6*tau;c.pipe(Array.from({length:12},(_,k)=>{const v=k/11,x=mix(.08,.96,v),r=mix(.08,.03,v**.6)*(1+.12*sin(v*13+i)),a=a0+v*6*(i%2?1:-1);return [s*x,1.45+r*cos(a),.02+r*sin(a),.0115,.9]}),.01,lit(TONES[(i*2)%11],i),4,false)}
  for(let i=0;i<5;i++){const z=(i-2)*.026,long=[.2,.27,.3,.26,.17][i];c.pipe(Array.from({length:7},(_,k)=>{const v=k/6;return [s*(.92+long*v),1.45-.09*v*v+.012*sin(v*8+i),.02+z*(1+1.6*v),.0125*(1-.88*v),.95]}),.01,q=>q>4?PEARL:lit(i%2?CREAM:VIOLET,i)(q),4)}
  // Loose ends hang from the arm.
  for(let i=0;i<5;i++){const x=.2+.15*i;c.pipe([[s*x,1.42,.02,.007],[s*(x+.02),1.3-.04*(i%2),.03,.006],[s*(x+.01),1.16-.07*(i%3),.01,.002]],.006,TONES[(i*4+1)%11],3,false)}
  weigh(from,part);
 }
 // What it spins: a cage of threads around nothing.
 c.bind(ball);for(let i=0;i<10;i++){const a=i/10*PI,t=.45*sin(i*2.1),r=.27+.012*(i%3),w=i%3?.0085:.0115;c.pipe(Array.from({length:19},(_,k)=>{const q=k/18*tau,x=r*sin(q),y=r*cos(q);const z=y*sin(t),y2=y*cos(t);return [x*cos(a)+z*sin(a),y2,-x*sin(a)+z*cos(a),w]}),w,[VIOLET,CREAM,SLATE,VIOLET,TEAL][i%5],3,false)}
 c.ball(0,0,0,.05,.05,.05,TEAL,8,6);
 const mesh=c.finish(false,true);mesh.name='Traumfaden-Gewebe';
 return {mesh,arms,ball,chains,parts:{hips,spine,chest,neck,head}};
}

// a: size of what it holds, b: how far in front of it, c: how high.
const pose=poser({pitch:.1,bend:.34,face:.62,R:[-.34,.78,.4],RD:[.1,-.85,.45],L:[.34,.82,.38],LD:[-.1,-.85,.45],a:.0,b:.55,c:.95});
const IDLE=pose(),ASLEEP=pose({y:-.3,pitch:.34,bend:.62,face:.85,R:[-.24,.36,.46],RD:[.3,-.8,.4],L:[.24,.36,.46],LD:[-.3,-.8,.4]});
const HOLD={R:[-.3,1.12,.52],RD:[.5,.1,.8],L:[.3,1.12,.52],LD:[-.5,.1,.8]};
const LASH={wind:pose({...HOLD,z:-.08,twist:-.4,pitch:-.02,bend:.2,face:.35,a:1,b:.56,c:1.12}),strike:pose({z:.14,twist:.38,pitch:.2,bend:.34,face:.4,R:[-.05,1.12,.98],RD:[.1,-.05,1],L:[.42,1.0,.42],LD:[-.3,.2,.9],a:1.15,b:1.45,c:1.05}),arc:[-.12,.1,.1,0,0,0]};
const CRADLE={ready:.22,wind:pose({z:-.05,pitch:.12,bend:.44,face:.8,R:[-.2,.98,.5],RD:[.85,-.15,.4],L:[.22,.94,.5],LD:[-.85,-.15,.4],a:1.25,b:.5,c:1.13}),strike:pose({y:.1,pitch:-.16,bend:-.12,face:-.1,R:[-.78,1.5,.5],RD:[-.55,.35,.7],L:[.78,1.5,.5],LD:[.55,.35,.7],a:3.4,b:.5,c:1.2}),after:pose({pitch:.1,bend:.3,a:0,b:.5,c:1.2})};
const TEAR={wind:pose({z:-.14,twist:-.66,pitch:-.08,bend:.12,face:.2,R:[-.7,1.62,.02],RD:[-.4,.65,.4],L:[-.2,1.5,.44],LD:[-.6,.6,.45]}),strike:pose({y:-.08,z:.26,twist:.7,pitch:.32,bend:.36,face:.25,R:[.3,.82,.8],RD:[.5,-.4,.75],L:[.62,.8,.36],LD:[.7,-.4,.5]}),arc:[-.05,.2,.4,.15,.1,.35]};
const MARE={ready:.86,wind:pose({y:.24,z:-.16,pitch:-.26,bend:-.24,face:-.02,R:[-.72,2.0,.14],RD:[-.25,.85,.4],L:[.72,2.0,.14],LD:[.25,.85,.4]}),strike:pose({y:-.24,z:.42,pitch:.34,bend:.78,face:.1,R:[-.26,.62,1.0],RD:[.1,-.45,.9],L:[.26,.62,1.0],LD:[-.1,-.45,.9]}),after:pose({y:-.28,z:.3,pitch:.32,bend:.8,face:.35,R:[-.24,.36,.84],RD:[.1,-.7,.7],L:[.24,.36,.84],LD:[-.1,-.7,.7]}),arc:[0,.25,.35,0,.25,.35]};
const SLACK=pose({y:-.12,roll:.13,pitch:.2,bend:.4,tilt:.45,face:1.0,R:[-.4,.46,.3],RD:[-.1,-1,.1],L:[.44,.5,.24],LD:[.1,-1,.1]}),SPILT=pose({y:-.34,pitch:.5,bend:.7,face:.9,R:[-.7,.12,.6],RD:[-.6,-.2,.7],L:[.72,.12,.5],LD:[.7,-.2,.6]});
// It holds its head together with both hands.
const CLUTCH=pose({y:-.2,roll:-.16,pitch:.3,bend:.62,twist:-.22,tilt:-.3,face:.75,R:[-.17,1.2,.5],RD:[.35,.8,-.1],L:[.2,1.24,.46],LD:[-.35,.8,-.1]}),dizzy=reeling(SLACK,CLUTCH,2.5,8);
const other=mirrored(LASH.wind),blow=mirrored(LASH.strike),BACK={wind:other,strike:blow,arc:[0,0,0,.12,.1,.1]};
const moves={spin:[LASH,BACK,LASH,BACK],lullaby:[CRADLE],tear:[TEAR],nightmare:[MARE]};
// How it waits: which number of the pose moves, how much, how quick, from when.
const WAVES=[['roll',.05,.8],['twist',.09,.8,1],['pitch',.03,1.25],['tilt',.12,.6,.5],['R0',.05,2.3],['R1',.06,2.3,1.5],['L0',.05,2.3,2],['L1',.06,2.3,3.6],['R3',.25,2.3,.8],['L3',.25,2.3,2.9]];
function states(o,set,add,idle){const {kind,wind}=o;
 if(kind==='rise'){set(ASLEEP,idle,ramp(.5,1,wind));return 5}
 if(kind==='stagger')return dizzy(o,set,add,idle);
 if(kind==='down'){set(idle,SLACK,ramp(0,.35,wind));add(SPILT,ramp(.25,1,wind));return 8}
 set(idle,idle,0);return 6;
}
const SIZE=1.12;

export function createWeave(){
 const {mesh,arms,ball,chains,parts}=build(),p=puppet({name:'Traumfaden-Gewebe',mesh,size:SIZE,parts,arms,chains,waves:WAVES,idle:IDLE,moves,states,high:1.1,wide:3}),m=mesh.material,glow=m.userData.glow;
 let shine=.5,flash=0,held=0,over=0,wild=0,spin=0;p.eye.position.set(0,0,.2);const airs=chains.map(l=>l.air),falls=chains.map(l=>l.fall);
 return {...p,update(dt,o={}){
  const {kind='',wind=0,strike=0,beat=0,hurt=0,rage=0,ash=0,time=0}=o,list=moves[kind],down=kind==='down',sleep=sin(time*1.25),ease=(a,b,k)=>mix(a,b,dt?1-exp(-dt*k):1);
  // Threads feel its temper: they stand up before the nightmare and hang when it is hurt.
  wild=ease(wild,down?-.6:kind==='stagger'?-.4:kind==='nightmare'?(strike>.02||p.act.spent?.3:1.6*wind):list?.35+.3*wind:.25*rage,5);
  chains.forEach((l,i)=>{l.air=airs[i]*(1+1.1*max(0,wild))*(1+.4*min(0,wild));l.fall=falls[i]-(l.floor===false?.6*wild:.18*max(0,wild))});
  p.update(dt,o,{bob:.02*sleep*(down?0:1),lean:.08,limp:down||kind==='stagger'?.25:.9,shake:kind==='nightmare'&&strike<.1?.03*ramp(.6,1,wind):0,loose:!down||ash<.3},cur=>{
   // Slow, even breath, whatever the arms are doing.
   const b=1+.045*sleep*(down?1-wind:1);parts.chest.scale.set(b,1,1+(b-1)*1.8);
   over=ease(over,kind==='spin'?(beat%2?-1:1)*.1*(1-strike):0,strike>.02?40:9);held=max(.001,cur[22]*(down?1-wind:1));spin+=dt*(1.1+(kind==='spin'?8:kind==='lullaby'?.8:0));
   const rock=kind==='lullaby'&&strike<.05?.13*sin(time*2.1):0;ball.scale.setScalar(held);ball.position.set(rock+cur[1]+over,cur[24]+cur[0]*.6+.02*abs(rock)*4,cur[23]+cur[2]);ball.rotation.set(.35+(kind==='spin'?spin*.7:.12*sin(time*1.7)),spin,rock*1.6,'YXZ');
  });
  // It dies like knitting: from the top, until only a bundle lies there.
  const undone=down?ramp(.3,1,wind)*.55+ramp(0,.45,ash)*.33:0;const lay=SIZE*(1+.38*undone-.45*ramp(.3,1,down?ash:0));p.figure.scale.set(lay,SIZE*(1-undone),lay);mesh.castShadow=undone<.8;
  flash=hurt>flash?hurt:max(0,flash-dt*6);
  const want=down?.6*(1-ramp(.1,1,ash)*.88):kind==='stagger'?.25+.4*(sin(time*23)+sin(time*13.7)>.4?1:0):.5+.16*sleep+.3*rage+(list?.7*wind*(p.act.spent?.25:1)+(kind==='spin'?.3:.8)*strike:0)-(kind==='rise'?.25*(1-wind):0);
  shine=mix(shine,want,dt?1-exp(-dt*9):1);glow.value=shine;m.emissive.setRGB(.055*flash,.045*flash,.08*flash);
  if(kind==='tear'||kind==='spin'){const a=arms[kind==='spin'&&beat%2?1:0];p.mark(p.weapon,a.hand,0,0,0);p.mark(p.weaponTip,a.hand,a.s*.28,-.06,0)}
  else{p.mark(p.weapon,arms[0].hand,-.2,0,0);p.mark(p.weaponTip,arms[1].hand,.2,0,0)}
 }};
}

// The sleeping shadows that step in front of Miss Wren: two children made of
// her threads. One mesh for both. k: how much of them is there, torn: 1 at the blow
// that breaks them, falling to 0.
export function createShades(){
 const c=new Cutter(),random=rnd(5519),kids=[-1,1].map(s=>{
  const base=c.joint(null,0,0,0,'base');c.bones[0].add(base);const body=c.joint(base,0,.42,0,'body'),head=c.joint(body,0,.86,.0,'head'),tall=s<0?1:.92;
  c.bind(body);c.body([[.02,.2,.17],[.2,.165,.14],[.42,.135,.115],[.62,.125,.1],[.76,.12,.085],[.83,.055,.055]],(q,i)=>blend(PLUM,DARK,.45+.3*sin(i*2+q)),14,(p,a,b,q,i,u)=>{const f=1+.09*sin(u*tau*7)*ramp(.7,.1,p[1]);return [p[0]*f,p[1],p[2]*f,p[3]*.8]});
  for(const k of [-1,1]){c.pipe([[k*.115,.77,0,.035],[k*.15,.6,.03,.03],[k*.1,.47,.11,.026],[k*.015,.46,.135,.022]],.03,blend(PLUM,DARK,.3),6)}
  c.bind(head);c.ball(0,.98,.015,.108,.128,.115,(q,i)=>blend(PLUM,DARK,.35+.2*sin(i*2+q)),14,9);
  // Closed eyes.
  for(const k of [-1,1])c.pipe([[k*.02,.968,.118,.003],[k*.045,.956,.113,.0055],[k*.07,.968,.094,.003]],.004,CREAM,4,false);
  for(let i=0;i<9;i++){const y=.885+.022*i,r=.112*Math.sqrt(max(.05,1-((y-.98)/.135)**2)),t=.35*sin(i*2.3);if(i===3||i===4)continue;c.pipe(Array.from({length:13},(_,k)=>{const a=k/12*tau;return [(r+.006)*sin(a),y+t*.12*sin(a+i),.015+(r+.006)*1.06*cos(a),.0055]}),.005,[VIOLET,SLATE,CREAM][i%3],3,false)}
  for(let i=0;i<6;i++){const a=i/6*tau;c.pipe([[.03*sin(a),1.1,.0+.03*cos(a),.008],[.07*sin(a),1.14+.03*sin(i*2),-.03+.05*cos(a),.007],[.12*sin(a),1.12+.05*sin(i*3),-.09+.05*cos(a),.002]],.007,i%2?VIOLET:SLATE,4,false)}
  c.bind(body);for(let i=0;i<16;i++){const a0=i*2.4,turn=1.6+1.3*random(),dir=i%2?1:-1;c.pipe(Array.from({length:10},(_,k)=>{const v=k/9,y=mix(.8,.015,v),a=a0+dir*turn*v,r=mix(.105,.215,v**1.4)+.012*sin(v*12+i)+.16*ramp(.9,1,v);return [r*sin(a),y,r*.86*cos(a),.0075*(1+.3*sin(v*15+i)),.95]}),.007,lit([VIOLET,CREAM,VIOLET,SLATE][i%4],i),3,false)}
  return {s,base,body,head,tall};
 });
 const mesh=c.finish(false,true),root=mesh;mesh.name='Schlafende Schatten';mesh.boundingSphere.radius=2.4;const m=mesh.material,glow=m.userData.glow;let born=0;
 return {root,update(dt,{x,z,yaw,k=0,torn=0,time=0}){
  root.position.set(x,.006,z);root.rotation.y=yaw;born++;root.visible=k>.012||torn>.02||born<3;mesh.castShadow=k>.5;
  const here=max(.001,k),burst=torn*(1-k);
  for(const {s,base,body,head,tall} of kids){
   const sway=sin(time*1.1+s);base.position.set(s*(.62+.05*sway+.5*burst),0,.34+.04*sin(time*.9+s*2)+.2*burst);base.rotation.y=-s*.12+.12*sway;
   base.scale.set(tall*(here+burst*1.5)+.001,tall*(here*(.96+.02*sway)+burst*.5)+.001,tall*(here+burst*1.5)+.001);
   body.rotation.set(.05+.03*sin(time*1.3+s),0,s*.03*sway);head.rotation.set(.24+.05*sin(time*1.3+s),0,s*(.24+.05*sway));
  }
  glow.value=.55*k+.15*sin(time*2.2)*k+2.2*torn;
 },dispose(){root.removeFromParent();mesh.geometry.dispose();m.dispose();mesh.skeleton.dispose()}};
}
