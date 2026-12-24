import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade} from './cast-mesh.js';
import {Quaternion,Euler} from 'three';
import {puppet,poser,mirrored,turned,bell,hanging} from './puppet.js';

// The Bronze Angel from the original's bestiary: her skirt is a bell, her wings
// are bells hung in rows, her face has no eyes. She has torn out her own
// clapper and fights with it. She looks along +Z, her mouth hangs over the floor.
const BRONZE=shade(0xa8703a,1,.36,.78,1),DEEP=shade(0x5d3d22,1,.46,.7,1),GOLD=shade(0xe0a75a,1.08,.27,.82,1),PATINA=shade(0x4e8072,1,.72,.3,1),DARK=shade(0x1b1512,1,.8,.3,1),STEEL=shade(0x6a5a48,1,.33,.8,1);
// Negative light is lit by `castGlow`, from the slots in the bell to the halo.
const GLOW=shade(0x2fd2bb,.8,.4,.1,0,-1.05),EMBER=shade(0x2fa898,.5,.5,.1,0,-.55);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),rough:mix(a.rough,b.rough,k),metal:mix(a.metal,b.metal,k)});
// Green runs down from the edges, where water stood for years.
const aged=(tone,seed,amount=.5)=>(j,i,u,v)=>blend(tone,PATINA,amount*clamp(.5+.6*sin(seed+i*2.3+j*.7)*sin(seed*2+i*.9)+.35*sin(j*1.7+seed),0,1)**1.6);

function build(){
 const c=new Cutter(),j=(p,...a)=>c.joint(p,...a),root=c.bones[0],chains=[];
 const hips=j(root,0,1.08,0,'hips'),spine=j(hips,0,1.14,0,'spine'),chest=j(spine,0,1.34,0,'chest'),neck=j(chest,0,1.58,.01,'neck'),head=j(neck,0,1.7,.02,'head'),halo=j(head,0,1.84,-.13,'halo');
 const arms=[-1,1].map(s=>{const upper=j(chest,s*.225,1.49,0,'upper'),fore=j(upper,s*.565,1.49,0,'fore'),hand=j(fore,s*.905,1.49,0,'hand');return {s,upper,fore,hand,L1:.34,L2:.34,grip:s<0,out:.8}});

 // The bell. Its waist is hers, its lip hangs a hand above the floor.
 c.bind(hips);const folds=(a,j,h)=>1+.03*cos(a*12)*ramp(0,.3,h)*(1-ramp(.8,.95,h));
 const skirt=[[0,.175],[.05,.2],[.09,.215,1.1],[.12,.205],[.24,.255],[.42,.33],[.6,.405],[.74,.47],[.8,.5,1.15],[.83,.505,1.1],[.86,.5],[.93,.56],[1,.635,1.1],[1.04,.665,1.2],[1.055,.65,1.1]];
 turned(c,[0,1.13,0],[0,-1,0],skirt,aged(BRONZE,1.3,.55),40,{warp:folds});
 turned(c,[0,1.13,0],[0,-1,0],[[.5,.02,.4],[.52,.3,.5],[.9,.5,.7],[1.055,.65,1]],DARK,24,{inside:true});
 const on=(a,h)=>{let i=0;while(i<skirt.length-2&&skirt[i+1][0]<h)i++;const [p,q]=[skirt[i],skirt[i+1]],r=mix(p[1],q[1],clamp((h-p[0])/(q[0]-p[0])))*folds(a,0,h)+.006;return [r*sin(a),1.13-h,r*cos(a)]};
 // Light falls out of the slots: that is where the voices are.
 for(let i=0;i<12;i++){
  const a=(i+.5)/12*tau,long=i%2?[.28,.7]:[.2,.74];
  for(const [w,t,lift] of [[.03,DEEP,0],[.0135,GLOW,.006]]){
   const rows=Array.from({length:6},(_,k)=>{const v=k/5,h=mix(long[0]-(w>.02?.02:0),long[1]+(w>.02?.02:0),v),half=w*(.35+.65*sin(PI*min(1,.12+v*.8)))/max(.2,h*.62),l=on(a-half,h),r=on(a+half,h);return [r,l].map(p=>[p[0]*(1+lift/.3),p[1],p[2]*(1+lift/.3)])});
   c.grid(5,1,(k,n)=>rows[k][n],t,false);
  }
  // A small bell hangs from the rim below every second slot.
  if(i%2)bell(c,on(a-tau/24,.955).map((v,k)=>k===1?v+.02:v*1.05),[0,-1,0],.1,.045,GOLD,DARK,7);
 }
 for(let i=0;i<24;i++){const [x,y,z]=on(i/24*tau,.815);c.ball(x,y,z,.016,.016,.016,GOLD,4,3)}

 // Bodice of scales, a high collar and pauldrons.
 c.bind(spine);c.body([[1.07,.172,.14],[1.14,.158,.125],[1.22,.17,.132],[1.32,.2,.15]],aged(BRONZE,4,.4),24,null,false);
 c.bind(chest);c.body([[1.3,.198,.148],[1.38,.22,.165,.008],[1.46,.225,.16,.012],[1.52,.19,.13],[1.565,.09,.085],[1.62,.062,.065]],aged(BRONZE,2,.35),24,(p,s,k)=>{const d=.032*exp(-(((abs(p[0])-.09)/.07)**2)-(((p[1]-1.42)/.065)**2))*max(0,k);return [p[0],p[1],p[2]+d,p[3]]},false);
 for(let r=0;r<5;r++)for(let i=0;i<7+r%2;i++){const n=7+r%2,a=mix(-1.15,1.15,(i+.5)/n),y=1.12+r*.05,w=.168+r*.008,x=w*sin(a),z=(w*.78+.004)*cos(a);c.bind(y>1.3?chest:spine);c.face([x-.022*cos(a),y+.03,z+.022*sin(a)],[x*1.09,y-.028,z*1.09+.006],[x+.022*cos(a),y+.03,z-.022*sin(a)],i%3?GOLD:BRONZE)}
 c.bind(chest);for(let k=0;k<3;k++)turned(c,[0,1.565-.018*k,.004],[0,1,0],[[0,.1+.03*k],[.012,.108+.03*k,1.2],[.024,.094+.03*k]],GOLD,20);
 c.braid([[0,1.545,.122,.004],[0,1.47,.184,.012],[0,1.4,.182,.008],[0,1.3,.166,.003]],.008,GLOW);
 for(const s of [-1,1]){c.bind(chest);c.ball(s*.225,1.5,0,.095,.08,.09,aged(GOLD,s,.4),10,5);for(let k=0;k<2;k++)turned(c,[s*(.235+.035*k),1.505-.03*k,0],[s,-.5,0],[[0,.085],[.045,.105,1.15],[.05,.09]],BRONZE,14)}

 // Head: a smooth face with closed lids, a hood of bronze round it.
 c.bind(neck);c.body([[1.56,.058,.06,.005],[1.66,.05,.054,.012],[1.72,.052,.056,.018]],BRONZE,12,null,false);
 c.bind(head);const bump=(x,y,cx,cy,rx,ry)=>exp(-(((x-cx)/rx)**2)-(((y-cy)/ry)**2));
 const rows=[-.138,-.131,-.117,-.103,-.093,-.085,-.0775,-.07,-.06,-.048,-.034,-.02,-.006,.004,.012,.021,.031,.043,.058,.08,.107,.13,.138];
 // Points crowd together at the front, where the features are.
 c.grid(rows.length-1,24,(j,i,u)=>{
  const y=rows[j],a=u*tau-.62*sin(u*tau),wide=Math.sqrt(max(0,1-(y/.1385)**2)),k=cos(a),x=.098*wide*sin(a),z=.112*wide*k,f=clamp(k*1.8),X=abs(x),jaw=1-.3*ramp(.0,-.13,y);
  const d=.034*bump(x,y,0,-.026,.0125,.022)+.02*bump(x,y,0,.004,.0105,.03)+.012*bump(X,y,.014,-.036,.008,.009)+.013*bump(x,y,0,.048,.08,.011)-.02*bump(X,y,.04,.018,.02,.016)+.017*bump(X,y,.04,.009,.017,.0085)+.015*bump(x,y,0,-.068,.024,.007)+.016*bump(x,y,0,-.087,.018,.008)-.006*bump(x,y,0,-.0775,.028,.0035)+.014*bump(x,y,0,-.118,.02,.013)-.01*bump(X,y,.058,-.05,.02,.035);
  return [x*jaw,1.815+y,.025+z+d*f,1-.45*f*bump(X,y,.04,.024,.02,.006)-.5*f*bump(x,y,0,-.0775,.024,.004)-.35*f*bump(X,y,.04,.0,.018,.003)-.3*f*bump(X,y,.02,-.03,.006,.014)];
 },(j,i)=>{const n=min(i,24-i);return blend(GOLD,PATINA,n>1&&n<5&&j<16?.35+.3*sin(j*2+i):.04)});
 for(const s of [-1,1])c.braid([[s*.041,1.822,.133,.0012],[s*.044,1.8,.127,.0028],[s*.045,1.77,.12,.003],[s*.042,1.735,.107,.002],[s*.036,1.705,.092,.0008]],.003,GLOW);
 c.grid(9,20,(j,i,u,v)=>{const a=mix(.72,tau-.72,u),e=min(u,1-u),lip=ramp(.09,0,e),up=ramp(.55,1,v),r=mix(.165,.122,ramp(0,.45,v))*(1-.93*ramp(.62,1,v)**2)+.012*lip,y=1.6+.37*ramp(0,1,v)**.8+.012*lip;return [r*sin(a),y,.012+(r*1.08)*cos(a)-.012*(1-v)+.02*up,.75+.25*sin(a*9)**2+.3*lip]},aged(DEEP,3,.6),false);
 c.grid(5,12,(j,i,u,v)=>{const a=mix(.74,tau-.74,u),r=mix(.156,.112,ramp(0,.45,v))*(1-.9*ramp(.62,1,v)**2);return [r*sin(a),1.605+.355*v**.8,.012+r*1.06*cos(a),.7]},DARK,false,true);
 c.pipe(Array.from({length:13},(_,k)=>{const a=mix(-2.35,2.35,k/12);return [.128*sin(a),1.835+.142*cos(a),.085-.03*abs(sin(a))]}),.011,GOLD,5);
 for(let k=-2;k<=2;k++)c.pipe([[.05*k,1.965-.008*k*k,.07],[.062*k,2.03-.012*k*k+.02*(k%2===0),.06,.002]],.011,GOLD,5);

 // Halo: a gear of light with spikes, like the choir's sign.
 c.bind(halo);const H=[0,1.86,-.14];
 c.pipe(Array.from({length:29},(_,k)=>[H[0]+.3*sin(k/28*tau),H[1]+.3*cos(k/28*tau),H[2]]),.015,GOLD,6,false);
 c.pipe(Array.from({length:29},(_,k)=>[H[0]+.235*sin(k/28*tau),H[1]+.235*cos(k/28*tau),H[2]]),.009,GLOW,4,false);
 for(let k=0;k<12;k++){const a=k/12*tau,s=sin(a),o=cos(a),r=k%3?.38:.47;c.pipe([[H[0]+.2*s,H[1]+.2*o,H[2],.005],[H[0]+.3*s,H[1]+.3*o,H[2],.014],[H[0]+r*s,H[1]+r*o,H[2],.001]],.01,k%3?BRONZE:GOLD,5);if(k%3===0)c.ball(H[0]+.33*s,H[1]+.33*o,H[2],.022,.022,.022,GLOW,6,4)}

 // Arms: thin, with bell sleeves. The right fist closes round the clapper.
 for(const a of arms){
  const {s,upper,fore,hand}=a;
  c.bind(upper);c.pipe([[s*.21,1.49,0,.05],[s*.3,1.49,0,.056],[s*.42,1.49,0,.047],[s*.565,1.49,0,.04]],.05,aged(BRONZE,s+2,.35),10);for(let k=0;k<3;k++)turned(c,[s*(.33+.07*k),1.49,0],[s,0,0],[[0,.052],[.02,.064-.004*k,1.2],[.032,.05]],GOLD,10);
  c.bind(fore);c.ball(s*.565,1.49,0,.046,.046,.046,GOLD,10,6);c.pipe([[s*.57,1.49,0,.038],[s*.74,1.49,0,.034],[s*.9,1.49,0,.026]],.035,BRONZE,9);
  bell(c,[s*.62,1.49,0],[s,0,0],.235,.115,aged(BRONZE,s*3,.6),DARK,16);turned(c,[s*.835,1.49,0],[s,0,0],[[0,.098],[.01,.111,1.2],[.018,.107]],GOLD,16);
  c.bind(hand);
  if(a.grip){
   c.ball(s*.955,1.49,0,.034,.026,.036,BRONZE,8,5);
   for(let k=0;k<4;k++){const z=-.03+.02*k;c.pipe([[s*.945,1.512,z,.011],[s*.985,1.52,z,.0115],[s*1.012,1.497,z,.011],[s*1.0,1.468,z,.01],[s*.972,1.462,z,.007]],.01,GOLD,5)}
   // The clapper: a rod with an eye at one end and an iron pear at the other.
   const X=s*.985,Y=1.49,P=(z,r,l=1)=>[X,Y,z,r,l];
   c.pipe([P(-.34,.012),P(-.3,.018),P(0,.016),P(.55,.019),P(.72,.025),P(.76,.04,1.15),P(.79,.026),P(.86,.05),P(.95,.088),P(1.04,.098,1.1),P(1.12,.08),P(1.17,.045),P(1.24,.03),P(1.27,.012)],.02,(j,i)=>j>5?blend(STEEL,GOLD,j===9||j===10?.5:.1):STEEL,10);
   c.pipe(Array.from({length:11},(_,k)=>[X+.045*sin(k/10*tau),Y,-.38+.045*cos(k/10*tau)]),.012,GOLD,5,false);
   for(let k=0;k<5;k++)turned(c,[X,Y,.12+.075*k],[0,0,1],[[0,.017],[.01,.026,1.2],[.02,.017]],k%2?GOLD:DEEP,8);
  }else{
   c.ball(s*.95,1.49,.004,.04,.017,.036,BRONZE,8,5);
   for(let k=0;k<4;k++){const z=.03-.02*k,l=[.075,.09,.084,.065][k];c.pipe([[s*.975,1.49,z*.95,.0105],[s*(.975+l*.55),1.487+.004*k,z*1.15,.01],[s*(.975+l),1.472+.006*k,z*1.25,.005]],.01,GOLD,5)}
   c.pipe([[s*.93,1.487,.03,.012],[s*.955,1.48,.062,.011],[s*.985,1.472,.078,.005]],.01,GOLD,5);
  }
 }

 // Wings, modelled spread: a jointed strut with three rows of bells.
 const wings=[-1,1].map(s=>{
  const A=[s*.1,1.46,-.15],B=[s*.52,1.74,-.19],C=[s*1.02,1.78,-.21],D=[s*1.42,1.55,-.21],a=j(chest,...A,'wing'),b=j(a,...B,'wing'),d=j(b,...C,'wing'),bones=[a,b,d],spots=[[A,B],[B,C],[C,D]];
  bones.forEach((q,k)=>{
   const [p,e]=spots[k];c.bind(q);c.pipe([[...p,.034-.006*k],[mix(p[0],e[0],.5),mix(p[1],e[1],.5)+.025,mix(p[2],e[2],.5),.026-.005*k],[...e,.024-.007*k]],.03,aged(DEEP,k+s,.4),8);c.ball(...p,.045-.007*k,.045-.007*k,.045-.007*k,GOLD,9,5);
   const mid=[mix(p[0],e[0],.5),mix(p[1],e[1],.5),p[2]],[link]=hanging(c,q,[mid,[mid[0]+s*.05*k,mid[1]-.5,mid[2]]],{stiff:70,damp:5.5,own:1,fall:.12+.1*k,air:.02,phase:k*1.9+s},chains);
   const n=[2,3,3][k];
   for(let row=0;row<3;row++)for(let i=0;i<n;i++){
    // Long bells behind, short ones in front, like primaries and coverts.
    const u=(i+.5+.25*(row%2))/n,x=mix(p[0],e[0],u),y=mix(p[1],e[1],u),long=[.72,.5,.28][row]*(1+.16*k-.12*(row===0&&k===2?i:0)),out=s*(.1+.17*(k+u))*(row?.8:1);
    c.bind(row===2?q:link);bell(c,[x,y-.01,p[2]-.055+.052*row],[out,-1,-.06+.07*row],long,[.088,.078,.062][row],aged([DEEP,BRONZE,GOLD][row],i+k*3+row,[.8,.6,.3][row]),row?DARK:EMBER,row===2?6:7);
   }
  });
  return {s,bones};
 });
 const mesh=c.finish(false,true);mesh.name='Bronzeengel';
 return {mesh,arms,wings,halo,chains,parts:{hips,spine,chest,neck,head}};
}

// Right hand R and the way its clapper points, left hand L and its fingers.
// a: wings spread, b: wings closed in front of her.
const pose=poser({R:[-.44,1.12,.3],RD:[-.12,-.3,.94],L:[.24,1.42,.4],LD:[.05,.95,.3],a:.32});
const IDLE=pose(),PRAY=pose({y:-.02,R:[-.05,1.24,.34],RD:[.02,-1,.05],L:[.045,1.3,.33],LD:[-.75,-.45,.5],face:.42,bend:.1,a:0});
const BELL={wind:pose({yaw:-.28,twist:-.72,pitch:-.06,R:[-.72,1.6,-.12],RD:[-.45,.62,-.64],L:[.26,1.3,.48],LD:[-.3,.5,.8],a:.7}),strike:pose({yaw:.2,twist:.55,pitch:.2,z:.12,R:[.12,1.12,.62],RD:[.5,-.2,.84],L:[.5,1.25,-.1],LD:[.8,.2,-.3],a:.25}),after:pose({yaw:.3,twist:.8,pitch:.16,R:[.42,1.08,.4],RD:[.93,-.2,.1],L:[.52,1.2,-.16],LD:[.8,.1,-.3],a:.3}),arc:[-.25,.02,.3,0,0,0]};
const TOLL={wind:pose({y:.4,pitch:-.1,bend:-.12,R:[-.72,1.52,.12],RD:[-.45,.85,.2],L:[.72,1.52,.12],LD:[.6,.75,.1],a:.85,face:-.3}),strike:pose({y:-.045,pitch:.05,bend:.2,R:[-.6,.98,.3],RD:[-.45,-.75,.45],L:[.6,.98,.3],LD:[.75,-.6,.25],a:.45,face:.3})};
const SKIN={wind:pose({y:-.03,R:[.1,1.4,.34],RD:[.5,.86,.05],L:[-.08,1.36,.38],LD:[-.8,.55,.1],bend:.2,face:.5,a:0,b:1}),strike:pose({y:.02,R:[.1,1.42,.34],RD:[.5,.86,.05],L:[-.08,1.38,.38],LD:[-.8,.55,.1],bend:.1,face:.3,a:0,b:.92})};
const FALL={ready:.62,wind:pose({y:1.02,z:-.15,pitch:-.2,bend:-.2,R:[-.05,2.02,.05],RD:[.02,.42,-.9],L:[.1,1.96,.1],LD:[-.5,.8,-.3],a:1.05,face:.42}),strike:pose({y:-.05,z:.22,pitch:.38,bend:.3,R:[-.04,1.0,.66],RD:[0,-.5,.86],L:[.1,1.08,.58],LD:[-.6,-.3,.7],a:.6,face:-.25}),arc:[0,.3,.35,0,.3,.35]};
const LIMP=pose({y:-.03,pitch:-.12,roll:.1,bend:-.14,R:[-.5,.95,.02],RD:[-.2,-.85,.45],L:[.46,.98,.06],LD:[.3,-.95,.1],face:-.3,tilt:.35,a:.12});
const HEAP=pose({R:[-1.35,.05,.75],RD:[-.5,.02,.85],L:[-1.5,.1,.25],LD:[-.9,-.1,.3],a:.75,face:-.1,tilt:.3});
const moves={bell:[BELL],echo:[TOLL],skin:[SKIN],fall:[FALL]};
// How it waits: which number of the pose moves, how much, how quick, from when.
const WAVES=[['yaw',.03,.6],['twist',.05,.6,.8],['tilt',.07,.9],['face',.05,.7,1],['R1',.02,1.2],['L1',.035,.9,1],['L0',.02,.9]];
function states({kind,wind},set,add,idle){
 if(kind==='rise'){set(PRAY,idle,ramp(.25,1,wind));return 5}
 if(kind==='stagger'){set(idle,LIMP,ramp(0,.9,wind));return 9}
 if(kind==='down'){set(idle,LIMP,ramp(0,.4,wind));add(HEAP,ramp(.35,.9,wind));return 9}
 set(idle,idle,0);return 6;
}

export function createAngel(){
 const {mesh,arms,wings,halo,chains,parts}=build(),p=puppet({name:'Bronzeengel',mesh,size:1.12,parts,arms,chains,waves:WAVES,idle:IDLE,moves,states,high:1.5,wide:3.4}),m=mesh.material,glow=m.userData.glow;
 const turn=new Quaternion(),fallen=new Quaternion().setFromEuler(new Euler(0,.75,1.5,'ZYX')),spot=vec();
 let shine=.55,flash=0,spin=0,wheel=0,rang=0,folded=0;
 p.eye.position.set(0,.1,.12);
 return {...p,update(dt,o={}){
  const {kind='',wind=0,strike=0,hurt=0,rage=0,ash=0,time=0,skin=0,stride=0}=o,busy=!!moves[kind],pace=clamp((o.speed||0)/1.2),down=kind==='down';
  // Stone statues walk like this: on one edge of the bell, then on the other.
  const rock=sin(stride*.8)*pace*(busy?.3:1),reel=kind==='stagger'?wind:0,dizzy=time*3.1,hang=busy||down||kind==='stagger'?0:1;
  p.update(dt,o,{bob:hang*(.02*sin(time*1.3)+.065*abs(rock))+.05*reel,lean:.045,limp:kind==='stagger'||down?.3:1,shake:kind==='fall'&&strike<.1?.012*ramp(.7,1,wind):0},cur=>{
   parts.hips.rotation.z+=.125*rock;parts.hips.rotation.y+=.2*rock;parts.chest.rotation.z-=.07*rock;
   // Knocked silly, the bell runs round on its rim like a coin, and she rows with her wings.
   if(reel){parts.hips.rotation.x+=.1*reel*sin(dizzy);parts.hips.rotation.z+=.13*reel*cos(dizzy);parts.chest.rotation.z-=.12*reel*cos(dizzy-.7);parts.head.rotation.z+=.2*reel*cos(dizzy-1.3)}
   // Beaten, she breaks where the bell begins: the bell falls over, the angel falls out of it.
   if(down){
    const t=ramp(.22,1,wind)**1.6,roll=ramp(.35,1,wind)**2+.12*sin(PI*ramp(1,1.6,1+ash*2))*.5;
    parts.hips.rotation.set(-.12*t,0,1.42*roll,'YXZ');parts.hips.position.set(-.22*t,mix(parts.hips.position.y,.66,roll),-.16*t);
    turn.copy(parts.hips.quaternion).invert();spot.set(-.74,.17,.2).sub(parts.hips.position).applyQuaternion(turn);
    parts.spine.position.lerp(spot,t);parts.spine.quaternion.slerp(turn.multiply(fallen),t);parts.chest.rotation.x*=1-t;
   }
   const [a,b]=[cur[22],cur[23]],beat=.05*sin(time*1.7)*(1-b)+(kind==='fall'&&!p.act.hit?.22*sin(time*11)*ramp(.05,.4,wind)*(1-ramp(.75,.95,wind)):0),close=folded=mix(folded,Math.max(b,.42*skin*(busy?0:1)),dt?1-exp(-dt*(b>folded?22:5)):1);
   for(const {s,bones} of wings){
    const [A,B,C]=bones,open=a+reel*(.3+.4*s*cos(dizzy-.5)),fold=1-clamp(open,0,1.1);
    A.rotation.set(0,s*(mix(.05,1.08,fold)*(1-close)-1.02*close),s*(mix(.34,-.3,fold)*(1-close)+beat-.12*close)+.1*rock,'YXZ');B.rotation.set(0,s*(mix(-.05,.5,fold)*(1-close)-1.02*close),s*(mix(.1,-.42,fold)*(1-close)+beat*.8-.1*close),'YXZ');C.rotation.set(0,s*(mix(-.05,.45,fold)*(1-close)-1.0*close),s*(mix(-.12,-.5,fold)+beat*.9),'YXZ');
   }
   // Lying down, the wing below her folds out flat over the floor.
   if(down){const t=ramp(.22,.9,wind),[A,B,C]=wings[0].bones;A.rotation.set(0,mix(A.rotation.y,.82,t),mix(A.rotation.z,.12,t),'YXZ');B.rotation.set(0,mix(B.rotation.y,.1,t),mix(B.rotation.z,.3,t),'YXZ');C.rotation.set(0,mix(C.rotation.y,.1,t),mix(C.rotation.z,.2,t),'YXZ')}
   halo.rotation.set(down?.5*wind:.22*reel*sin(time*7.3),.18*reel*sin(time*6.1),wheel);
  });
  if(kind==='echo'&&strike>.5&&rang<.5||hurt>.6&&rang<.5)rang=1;if(strike<.3)rang=min(rang,.4);rang*=dt?exp(-dt*2):1;
  spin=mix(spin,kind==='echo'?3.2:kind==='fall'?2.4*wind:.12+.5*rage,dt?1-exp(-dt*4):1);wheel+=spin*dt;
  flash=hurt>flash?hurt:max(0,flash-dt*6);
  const want=down?.8*(1-ramp(.1,1,wind))+.5*(1-ash)*(sin(time*31)>.2?1:.3)*(ash<1?1:0):kind==='stagger'?.35+.4*(sin(time*23)+sin(time*13.7)>.4?1:0):.55+.12*sin(time*1.9)+.35*rage+(busy?.9*wind*(p.act.spent?.4:1)+1.1*strike:0)+.5*rang+(kind==='rise'?.1:0);
  shine=mix(shine,want,dt?1-exp(-dt*(down?14:9)):1);glow.value=shine;
  // Hardened bronze is bright and warm all over.
  m.color.setRGB(1+.85*skin,1+.62*skin,1+.3*skin);m.emissive.setRGB(.085*skin+.1*flash,.042*skin+.05*flash,.01*skin+.015*flash);
  p.mark(p.weapon,arms[0].hand,-.08,0,.35);p.mark(p.weaponTip,arms[0].hand,-.08,0,1.2);
 }};
}
