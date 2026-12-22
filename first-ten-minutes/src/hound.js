import * as T from 'three';
import {createFooting} from './footing.js';
import {Cutter,PI,tau,sin,cos,abs,max,min,clamp,mix,ramp,vec,shade,cloth,leather,bulb,brass,gilt,coal,iron} from './cast-mesh.js';

// The fog hound from the original's bestiary: a starved hound the size of a
// calf, too many teeth, eyes the green of the choir's seal, a coat that turns
// to mist. Units are metres, the animal looks along +Z.
const HIDE=shade(0x26353a,.95,.78,0,5),DARK=shade(0x12191d,1,.66,0,5),PALE=shade(0x3f5553,.95,.8,0,5),MOSS=shade(0x5d5231,.95,.85,0,5),TEAL=shade(0x27544f,.95,.7,0,5),WISP=shade(0x7fa3a5,.9,.95,0,5);
// Negative light marks where the body comes apart into fog, 0 solid to -1 gone.
const fade=(c,k)=>({...c,emit:-clamp(k)}),blendTone=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k)});
const TOOTH=shade(0xe9e0c4,1,.35,.02,1,.06),GUM=shade(0x4a1f27,.9,.42),EYE=bulb(0x1fe8b8,2.1),SEAL=bulb(0x73ffa0,1.5);
const rest={h:0,pitch:0,yaw:0,roll:0,z:0,arch:0,neck:0,head:0,jaw:.08,tail:0,fz:0,fy:0,hz:0,hy:0,splay:0};
// Each attack has one readable wind-up and one strike.
const poses={
 pounce:[{h:-.27,pitch:.1,z:-.24,arch:.2,neck:.32,head:-.3,jaw:.3,tail:.55,splay:.05,hz:.13},{h:.08,pitch:-.15,z:.25,arch:-.12,neck:.1,head:-.18,jaw:.86,tail:-.2,fz:.58,fy:.44,hz:-.46,hy:.22}],
 snap:[{h:.02,pitch:-.12,z:-.2,neck:-.5,head:.32,jaw:.76,tail:.4,arch:.1},{h:-.1,pitch:.12,z:.31,neck:.42,head:-.24,jaw:.05,tail:.1,fz:.12}],
 lurk:[{h:-.32,pitch:.04,z:-.12,neck:.44,head:-.36,jaw:.42,tail:.1,splay:.08},{h:.02,pitch:-.05,z:.42,neck:.1,head:-.2,jaw:.95,tail:-.2,fz:.4,fy:.25,hz:-.24}],
 howl:[{h:.03,pitch:-.16,neck:-.62,head:-.72,jaw:.75,tail:-.3,arch:-.1},{h:.03,pitch:-.17,neck:-.66,head:-.78,jaw:.9,tail:-.3}],
 blind:[{h:-.15,pitch:.1,z:-.32,neck:.18,head:.62,jaw:.5,yaw:.42,roll:.09,tail:.7,splay:.09},{h:-.15,pitch:.1,z:-.32,neck:.18,head:.62,jaw:.5,yaw:-.3,tail:.7}],
 stagger:[{h:-.3,pitch:.2,roll:.16,neck:.6,head:.25,jaw:.5,tail:.6,splay:.13},{h:-.3,pitch:.2}],
 down:[{h:-.6,pitch:.05,roll:1.18,neck:.35,head:.2,jaw:.55,tail:.3,fz:.22,hz:.12},{}]
};
let hide;
function hideMaterial(base){
 if(hide)return hide;
 hide=base.clone();hide.name='Nebelhund';
 hide.userData.veil={value:0};hide.userData.flash={value:0};hide.userData.time={value:0};
 hide.onBeforeCompile=s=>{
  base.onBeforeCompile(s);
  s.uniforms.veil=hide.userData.veil;s.uniforms.flash=hide.userData.flash;s.uniforms.drift=hide.userData.time;
  s.fragmentShader='uniform float veil,flash,drift;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float smoke=texture2D(castFibre,vWeave*.21).r*.62+texture2D(castFibre,vWeave*.63).r*.38;
   if(vTrim.w<0.){
    float curl=texture2D(castFibre,vWeave*.13+vec2(.02,-.055)*drift).r*.6+texture2D(castFibre,vWeave*.31+vec2(-.03,-.09)*drift).r*.4;
    float left=(curl-.42)*3.1+.98+vTrim.w*1.75;
    if(left<0.)discard;
    // The torn edge glows like fog in front of a lamp.
    float edge=1.-smoothstep(0.,.42,left);
    outgoingLight=mix(outgoingLight,vec3(.075,.17,.175),edge*.75)-vTrim.w*vec3(.012,.036,.037);
   }
   float gone=smoke*1.5-.32-veil*1.3+.16;
   if(vTrim.w<.5&&veil>.01&&gone<0.)discard;
   if(vTrim.w<.5&&veil>.01)outgoingLight+=vec3(.27,.46,.45)*(1.-smoothstep(0.,.14,gone));
   outgoingLight+=vec3(1.2,.75,.4)*flash*.55;
   #include <opaque_fragment>`);
 };
 hide.customProgramCacheKey=()=>'nebelhund';
 return hide;
}
export function createHound(){
 const c=new Cutter(),j=(p,...a)=>c.joint(p,...a);
 const root=c.bones[0];
 const hips=j(root,0,.9,-.5,'hips'),spine=j(hips,0,.94,-.05,'spine'),chest=j(spine,0,.93,.34,'chest');
 const neck=j(chest,0,1.04,.58,'neck'),head=j(neck,0,1.25,.86,'head'),jaw=j(head,0,1.2,.9,'jaw');
 const ears=[-1,1].map(s=>j(head,s*.07,1.335,.9,'ear'));
 const tails=[];let last=hips;
 for(let i=0;i<4;i++){last=j(last,0,.93-.05*i,-.68-.18*i,'tail');tails.push(last)}
 const legs=[];
 for(const front of [true,false])for(const s of [-1,1]){
  const x=s*(front?.18:.165);
  const a=front?j(chest,x,.86,.37,'shoulder'):j(hips,x,.86,-.47,'thigh');
  const b=front?j(a,x,.5,.29,'elbow'):j(a,x*1.05,.54,-.31,'knee');
  const d=front?j(b,x,.17,.39,'wrist'):j(b,x*1.05,.29,-.66,'hock');
  legs.push({s,front,a,b,d,x,paw:front?.43:-.55,ankle:front?[.17,-.04]:[.29,-.11],
   rest:[front?[-.36,-.08]:[-.32,.16],front?[-.33,.1]:[-.25,-.35]]});
 }
 // Lofts run along +Z. Row: z, centre height, half width, half height, shade.
 const loft=(rows,t,n=16,warp=null)=>{
  c.grid(rows.length-1,n,(jj,i,u)=>{
   const [z,y,rx,ry,l=1]=rows[jj],s=sin(tau*u),k=cos(tau*u);
   const p=[rx*s,y-ry*k,z,l];return warp?warp(p,s,-k,jj,i):p;
  },t,true,false,(jj,i)=>[(i<=n/2?i:n-i)*3/n,rows[jj][0]*3.1]);
  for(const e of [0,rows.length-1]){
   const [z,y,rx,ry,l=1]=rows[e],col=typeof t==='function'?t(e,0):t,o=c.v([0,y,z,l],col);
   const ring=Array.from({length:n},(_,i)=>{const p=[rx*sin(tau*i/n),y-ry*cos(tau*i/n),z,l];return c.v(warp?warp(p,sin(tau*i/n),-cos(tau*i/n),e,i):p,col)});
   for(let i=0;i<n;i++)c.indices.push(o,e?ring[i]:ring[(i+1)%n],e?ring[(i+1)%n]:ring[i]);
  }
 };
 const blend=(p,bone,w)=>{p[4]=bone.index;p[5]=clamp(w);return p};
 // Torso: high ragged withers, deep ribcage, starved waist.
 c.bind(spine);
 const frame=[[-.79,.9,.05,.07],[-.72,.945,.125,.125],[-.6,.975,.168,.165],[-.46,.985,.165,.172],[-.3,.985,.132,.15],[-.15,.99,.115,.132],[0,.985,.135,.155],[.14,.96,.172,.212],[.28,.935,.202,.258],[.42,.945,.2,.258],[.54,.985,.166,.212],[.66,1.02,.115,.15]];
 const spline=(z,k)=>{let i=0;while(i<frame.length-2&&frame[i+1][0]<z)i++;const [a,b]=[frame[i],frame[i+1]],u=clamp((z-a[0])/(b[0]-a[0])),m=i?(b[k]-frame[i-1][k])/(b[0]-frame[i-1][0]):0,q=i<frame.length-2?(frame[i+2][k]-a[k])/(frame[i+2][0]-a[0]):0,h=b[0]-a[0];
  return a[k]+(b[k]-a[k])*u*u*(3-2*u)+m*h*u*(1-u)**2-q*h*u*u*(1-u)};
 const M=38,N=20,zs=Array.from({length:M+1},(_,j)=>mix(-.79,.66,j/M)),rib=z=>ramp(-.14,-.02,z)*(1-ramp(.42,.52,z))*sin(z*66);
 loft(zs.map(z=>[z,...[1,2,3].map(k=>spline(z,k))]),(k,i=0)=>{
  // Black-green hide, moss and rust along the ribs, a cold sheen at the flanks.
  const z=zs[k],up=-cos(tau*i/N),side=abs(sin(tau*i/N)),ridge=max(0,rib(z))*ramp(.3,.7,side);
  let q=blendTone(HIDE,DARK,.75*ramp(.1,.8,up)+.35*ramp(-.3,-.9,up));
  q=blendTone(q,MOSS,.75*ridge*ramp(-.7,.2,up));q=blendTone(q,TEAL,.45*ramp(.35,.75,up)*(1-ramp(.75,.95,up))*(1-ridge));
  const smoke=ramp(-.22,-.8,z)*(.62+.2*up);return smoke>.01?fade(q,smoke):q;
 },N,(p,s,up,k,i)=>{
  const z=p[2];
  // Knuckles of the spine and ribs under starved skin.
  if(up>.8)p[1]+=.017*(1+sin(z*58))*(up-.8)*5*ramp(-.7,-.5,z);
  const press=rib(z)*ramp(.35,.75,abs(s))*(up<.75?1:0);p[0]*=1+.05*press;p[3]*=1+.3*press;
  if(up<-.4)p[1]+=.012*sin(z*23);
  if(z<-.1)return blend(p,hips,clamp((-.1-z)/.32));
  if(z>.12)return blend(p,chest,clamp((z-.12)/.24));
  return p;
 });
 // Neck and collar.
 c.bind(neck);
 loft([[.44,.985,.17,.215,.8],[.56,1.03,.15,.19],[.68,1.1,.122,.158],[.79,1.18,.105,.135],[.89,1.25,.09,.112]],HIDE,18,(p,s,up,k,i)=>{
  if(up<0)p[1]-=.012*(1+sin(i*3.1+k));if(up>.6)p[1]+=.02;
  return k<2?blend(p,chest,.9-.45*k):k>3?blend(p,head,.7):p;
 });
 for(let i=0;i<15;i++){
  const a=tau*i/14,b=tau*(i+1)/14;
  const p=q=>[.131*sin(q),1.095+.153*cos(q),.665-.07*cos(q)];
  if(i<14)c.pipe([p(a),p(b)],.021,leather(0x4b3024),6,false);
 }
 c.ball(0,.927,.753,.047,.047,.015,iron,12,5);
 c.pipe(Array.from({length:13},(_,i)=>[.031*sin(tau*i/12),.927+.031*cos(tau*i/12),.77]),.0042,SEAL,5,false);
 c.ball(0,.927,.771,.012,.012,.006,SEAL,8,4);
 // Skull: heavy brow, long broken muzzle.
 c.bind(head);
 loft([[.77,1.25,.075,.085,.7],[.84,1.275,.106,.107],[.93,1.283,.112,.1],[1,1.272,.094,.082],[1.06,1.252,.066,.058,.85],[1.15,1.24,.057,.046],[1.26,1.226,.05,.04],[1.33,1.217,.041,.034],[1.36,1.214,.022,.02,.6]],(k)=>k>5?DARK:k>3?PALE:HIDE,18,(p,s,up,k)=>{
  if(up<-.2&&k>3)p[1]+=.018;
  if(k===3)p[1]+=.018*max(0,up)*abs(s)*2;return p;
 });
 c.ball(0,1.228,1.362,.027,.02,.019,coal,10,6);
 for(const s of [-1,1]){
  // Brow ridge, sunken socket and the burning eye.
  c.pipe([[s*.03,1.323,1.075,.012],[s*.069,1.338,1.028,.021],[s*.104,1.312,.965,.014]],.018,HIDE,7);
  c.ball(s*.07,1.297,1.032,.03,.026,.025,coal,10,6);
  c.ball(s*.073,1.3,1.047,.0185,.0135,.0145,EYE,10,6);
  // Tall torn ears, hollow towards the front.
  c.bind(ears[s<0?0:1]);
  const ear=(u,v)=>{const w=.043*(1-u**1.5)*(1+.25*sin(u*9)),x=s*(.066+.062*u+v*w*.75),y=1.342+.205*u-.02*abs(v),z=.905-.075*u-.028*(1-v*v)*(1-u)+(1-abs(v))*-.004;return [x,y,z,.7+.4*abs(v)]};
  c.grid(5,4,(j,i)=>ear(j/5,i/2-1),blendTone(DARK,GUM,.35),false,s<0);c.grid(5,4,(j,i)=>{const q=ear(j/5,i/2-1);q[2]-=.007;return q},HIDE,false,s>0);
  c.bind(head);
  // Scars of bare gum along the muzzle and two uneven rows of upper teeth.
  c.pipe([[s*.066,1.203,1.02],[s*.058,1.194,1.15],[s*.048,1.187,1.27],[s*.026,1.185,1.342]],.012,GUM,6);
  for(let i=0;i<12;i++){
   const u=i/11,z=1.03+u*.305,x=s*mix(.066,.03,u*u),l=(i===9||i===2?.085:.036+.019*abs(sin(i*2.3)));
   c.pipe([[x,1.195,z,.0098],[x*1.04,1.195-l*.6,z+.005,.007],[x*.96,1.195-l,z-.007,.0008]],.009,TOOTH,5);
   if(i%2)c.pipe([[x*.76,1.196,z-.01,.007],[x*.74,1.17,z-.012,.0008]],.006,TOOTH,4);
  }
 }
 c.bind(jaw);
 loft([[.86,1.185,.071,.036,.7],[.95,1.168,.075,.033],[1.06,1.155,.055,.027],[1.18,1.15,.045,.023],[1.28,1.152,.034,.019],[1.315,1.158,.015,.01,.7]],(k)=>k>2?DARK:HIDE,14);
 c.ball(0,1.173,1.12,.034,.011,.15,GUM,10,5);
 for(const s of [-1,1])for(let i=0;i<11;i++){
  const u=i/10,z=1+u*.29,x=s*mix(.053,.023,u*u),l=i===9?.075:.03+.02*abs(sin(i*1.7+1));
  c.pipe([[x,1.17,z,.009],[x*1.06,1.17+l*.6,z+.004,.0064],[x,1.17+l,z-.004,.0008]],.008,TOOTH,5);
 }
 // Legs.
 for(const l of legs){
  const {x,s,front}=l;
  c.bind(l.a);
  // Lean limbs in one piece: shoulder or haunch, joint, shin.
  const shin=(h)=>[l.b.index,h],tone=k=>front?(k<3?HIDE:k<7?blendTone(HIDE,DARK,.5):DARK):fade(k<4?HIDE:blendTone(HIDE,DARK,.5),k<6?.52-.03*k:.34-.05*(k-6));
  if(front)c.pipe([[x*.72,1.02,.35,.045],[x*.88,.95,.36,.1],[x*.98,.86,.37,.108],[x*1.02,.75,.355,.082],[x*1.04,.64,.325,.058],[x*1.02,.56,.3,.046,1,...shin(.25)],[x,.5,.288,.044,1.05,...shin(.55)],[x,.44,.305,.044,1,...shin(.85)],[x,.34,.338,.036,1,...shin(1)],[x,.25,.366,.028,1,...shin(1)],[x,.16,.392,.032,1.1,...shin(1)]],.05,tone,12);
  else c.pipe([[x*.5,1.03,-.5,.06],[x*.82,.96,-.5,.13],[x*.98,.86,-.48,.142],[x*1.05,.76,-.445,.118],[x*1.07,.66,-.385,.084],[x*1.06,.58,-.33,.06,1,...shin(.3)],[x*1.05,.53,-.325,.053,1.05,...shin(.65)],[x*1.05,.46,-.425,.05,1,...shin(1)],[x*1.05,.38,-.545,.034,1,...shin(1)],[x*1.05,.32,-.625,.027,1,...shin(1)],[x*1.05,.275,-.67,.033,1.1,...shin(1)]],.05,tone,12);
  c.bind(l.b);
  // Rags of coat behind the joints.
  for(let i=0;i<5;i++){const y=front?.5-.055*i:.5-.045*i,z=front?.265+.016*i:-.4-.06*i,q=x*(front?1:1.05)+(i%2-.5)*.02;c.pipe([[q,y,z,.015],[q,y-.05,z-.05,.011],[q+s*.012,y-.115,z-.075,.001]],.013,j=>fade(i%2?DARK:HIDE,j*.3+(front?0:.25)),4)}
  c.bind(l.d);
  const px=front?x:x*1.05,z0=front?.39:-.66,y0=front?.17:.29,z1=l.paw;
  c.pipe([[px,y0+.01,z0,.034],[px,mix(y0,.05,.55),mix(z0,z1,.6),.028],[px,.06,z1,.036]],.03,HIDE,8);
  c.ball(px,.045,z1+.045,.058,.043,.085,DARK,11,6);
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.029;
   c.ball(px+u,.035,z1+.115-.009*abs(i-1.5),.018,.026,.034,DARK,7,5);
   c.pipe([[px+u,.04,z1+.135,.0095],[px+u*1.1,.036,z1+.175,.007],[px+u*1.15,.004,z1+.198,.0009]],.008,TOOTH,5);
  }
 }
 // The tail is a plume that never quite takes shape.
 for(let i=0;i<4;i++){
  c.bind(tails[i]);const z=-.68-.18*i,y=.93-.05*i,q=[.06,.072,.07,.05][i],e=[.072,.07,.05,.012][i];
  c.pipe([[0,y+.02,z+.05,q],[0,y-.02,z-.06,(q+e)/2+.006],[0,y-.05,z-.2,e]],q,j=>fade(HIDE,.42+.12*i+.05*j),9);
  for(let k=0;k<6;k++){const a=k*1.05+i,w=.05+.035*sin(a*3);c.pipe([[.03*sin(a),y+.03*cos(a),z-.025*k,.02],[.075*sin(a),y-.01-w*.3+.04*cos(a),z-.1-.025*k,.017],[.1*sin(a),y-.02-w+.06*cos(a),z-.2-.03*k,.01],[.1*sin(a),y+.01-w*.6,z-.3-.03*k,.001]],.016,j=>fade(k%2?WISP:HIDE,.42+.1*i+.13*j),4)}
 }
 let n=4211;const random=()=>{n=(n*16807+11)%2147483647;return n/2147483647};
 // Mane: many thin strands, wet at the neck, dissolving over the back.
 for(let i=0;i<100;i++){
  const u=i/99,z=mix(.84,-.72,u),bone=z>.52?neck:z>.1?chest:z>-.25?spine:hips,v=(random()-.5)*2;
  const top=z>.5?mix(1.2,1.355,(z-.5)/.34):spline(max(-.7,z),1)+spline(max(-.7,z),3)*.97,x=v*(z>.5?.075:.095),y=top-.075*v*v;
  const len=(z>.2?.17:z>-.2?.12:.1)+random()*.1,lift=(z>.1?.62:.45)*(1-.55*abs(v)),smoke=ramp(.35,-.7,z);
  c.bind(bone);
  c.pipe([[x,y-.025,z,.019],[x*1.35,y+len*lift*.75,z-len*.5,.014],[x*1.75+.02*sin(i),y+len*lift,z-len*1.05,.008],[x*1.9+.03*sin(i*2),y+len*lift*.85,z-len*1.55,.0006]],.014,j=>fade(i%7===0?TEAL:i%3?DARK:HIDE,smoke*.45+j*(.1+.12*smoke)),4);
 }
 // Throat and belly drip with canal water.
 for(let i=0;i<44;i++){
  const throat=i<20,z=throat?.52+.3*random():-.55+random()*.98,side=(random()-.5)*2;
  c.bind(throat?neck:z>.12?chest:z>-.2?spine:hips);
  const w=throat?.075*side:side*(z>.05?.15:.1),y=throat?mix(.9,1.1,(z-.52)/.3):spline(z,1)-spline(z,3)*(.97-.25*side*side),len=.09+.11*random();
  c.pipe([[w,y+.02,z,.017],[w*1.06,y-len*.5,z-.025,.011],[w*1.02,y-len,z-.05,.0006]],.013,j=>fade(i%4?DARK:PALE,ramp(0,-.5,z)*.5+j*.14),4);
 }
 // Ragged banners of fog stream from the haunches.
 for(let i=0;i<9;i++){
  const s=i%2?1:-1,z=-.42-.035*i,y=.78+.05*(i%4),w=.075+.03*sin(i*4);c.bind(hips);
  const at=(j,v)=>{const u=j/6;return [s*(.13+.06*u+.03*sin(u*5+i)),y+.05*u+.17*u*u+v*w*(1-.45*u)+.03*sin(u*6+i*2),z-.46*u+.05*v*u,1]};
  for(const f of [false,true])c.grid(6,3,(j,k)=>at(j,k/1.5-1),j=>fade(blendTone(HIDE,WISP,.25+.11*j),.5+.065*j),false,f);
 }

 const mesh=c.finish();mesh.material=hideMaterial(mesh.material);
 mesh.boundingSphere=new T.Sphere(vec(0,.8,0),2.3);
 const group=new T.Group();group.name='Nebelhund';group.add(mesh);
 const muzzle=new T.Object3D(),crown=new T.Object3D();
 muzzle.position.set(0,1.19-1.25,1.36-.86);head.add(muzzle);crown.position.set(0,.04,.1);head.add(crown);
 // Glow around the eyes: brighter while it winds up.
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'#fff');gr.addColorStop(.18,'#fffa');gr.addColorStop(.5,'#fff2');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const flare=new T.CanvasTexture(cv);
 const eyes=[-1,1].map(s=>{const m=new T.Sprite(new T.SpriteMaterial({map:flare,color:0x46ffd8,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.6}));m.position.set(s*.076,.05,.2);head.add(m);return m});
 const cur={...rest},goal={...rest};
 const inv=new T.Matrix4(),t=vec();
 function solve(l,target){
  // Two-link leg in the parent's YZ plane, the foot keeps its own angle.
  const p=l.a.parent;p.updateWorldMatrix(true,false);
  inv.copy(p.matrixWorld).invert().multiply(mesh.matrixWorld);
  t.copy(target).applyMatrix4(inv);
  const dy=t.y-l.a.position.y,dz=t.z-l.a.position.z;
  const [r1,r2]=l.rest,L1=Math.hypot(...r1),L2=Math.hypot(...r2),D=clamp(Math.hypot(dy,dz),abs(L1-L2)+.01,L1+L2-.004);
  const base=Math.atan2(dz,dy),q=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1));
  const a1=base+(l.front?q:-q);
  const ky=L1*cos(a1),kz=L1*sin(a1),n=D/Math.hypot(dy,dz);
  const a2=Math.atan2(dz*n-kz,dy*n-ky);
  const turn1=a1-Math.atan2(r1[1],r1[0]),turn2=a2-Math.atan2(r2[1],r2[0])-turn1;
  l.a.rotation.set(turn1,0,l.s*cur.splay*2);l.b.rotation.set(turn2,0,0);
  return turn1+turn2;
 }
 const target=vec();let veil=0,flash=0;
 // Everything that hangs, lags or absorbs a blow runs on springs.
 const springs={};
 const spring=(k,goal,stiff,damp,dt)=>{
  const s=springs[k]??={x:goal,v:0};
  if(!dt){s.x=goal;s.v=0;return goal}
  for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((goal-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}
  return s.x;
 };
 const way={known:false,x:0,y:0,z:0,yaw:0,ahead:0,side:0,turn:0,push:0,fall:0};
 function feel(dt){
  const r=group.position,yaw=group.rotation.y,dx=r.x-way.x,dy=r.y-way.y,dz=r.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){
   const k=1-Math.exp(-dt*14),ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);
   way.push=clamp((ahead-way.ahead)/dt,-25,25);way.ahead=ahead;way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);
   way.turn=mix(way.turn,clamp(spun/dt,-7,7),1-Math.exp(-dt*10));
   const fall=dy/dt;if(way.fall<-.8&&fall>-.2)(springs.land??={x:0,v:0}).v+=clamp(way.fall*.75,-3,0);way.fall=fall;
  }else{way.ahead=way.side=way.turn=way.push=way.fall=0}
  way.known=true;way.x=r.x;way.y=r.y;way.z=r.z;way.yaw=yaw;
 }
 // One paw: flat on the ground for its share of the cycle, then folded forward.
 const paw={z:0,lift:0,bend:0};
 function gait(phase,share,A,height){
  const turns=phase/tau,u=turns-Math.floor(turns);
  if(u<share){const g=u/share;paw.z=A*(1-2*g);paw.lift=0;paw.bend=.55*ramp(.72,1,g)}
  else{
   const v=(u-share)/(1-share),m=-2*A/share*(1-share),v2=v*v,v3=v2*v;
   paw.z=-A*(2*v3-3*v2+1)+m*(v3-2*v2+v)+A*(3*v2-2*v3)+m*(v3-v2);
   paw.lift=height*sin(PI*v**.85);paw.bend=mix(.55+.75*sin(PI*min(1,v*1.4)),-.12,ramp(.25,1,v))*(1-ramp(.93,1,v)*.5);
  }
  return paw;
 }
 let struck=0,blows=0,pace=0,walking=0,strode=false,loose=0,placed=false;
 const footing=createFooting(4,{near:.13,far:.42,lift:.06,quick:.12,slow:.24,together:1}),homes=legs.map(()=>({x:0,z:0,yaw:0})),paws=legs.map(()=>({x:0,z:0,lift:0,bend:0}));
 function update(dt,o={}){
  const {kind='',wind=0,strike=0,speed=0,stride=0,time=0,look=0,hidden=0,rage=0,hurt=0}=o;
  dt=clamp(dt,0,.1);feel(dt);
  Object.assign(goal,rest);
  pace=mix(pace,speed,dt?1-Math.exp(-dt*12):1);
  const run=ramp(3,5.5,pace),walk=ramp(.1,1,pace),breath=sin(time*(3+2*rage));
  goal.neck=.12+.1*sin(time*1.4)*.3+.1*run+.1*walk*(1-run);goal.h=-.035-.05*rage+.012*breath;goal.jaw=.14+.05*sin(time*5.2)+.16*rage;goal.head=-.12-.08*walk*(1-run);goal.tail=.12+.1*sin(time*1.7);
  const p=poses[kind];
  if(p){
   for(const k in p[0])goal[k]=mix(goal[k],p[0][k],wind);
   for(const k in p[1])goal[k]=mix(goal[k],p[1][k],strike);
  }
  if(hurt>0){goal.neck-=.3*hurt;goal.head+=.35*hurt;goal.roll+=.16*hurt;goal.z-=.16*hurt;goal.h-=.11*hurt;goal.yaw+=.4*hurt*(blows%2?1:-1);goal.jaw+=.4*hurt}
  const k=dt?1-Math.exp(-dt*(strike>.1?34:kind==='down'?5:17)):1;
  for(const e in cur)cur[e]+=(goal[e]-cur[e])*k;
  // A blow runs through the whole animal, harder when it wasn't attacking.
  if(dt&&hurt>struck+.08){blows++;(springs.jolt??={x:0,v:0}).v+=4+11*hurt}struck=hurt;
  const down=kind==='down'?ramp(0,1,wind):0,jolt=spring('jolt',0,170,12,dt)*(1-down),away=blows%2?1:-1;
  const land=spring('land',0,190,17,dt),lean=spring('lean',clamp(-way.turn*way.ahead*.014-way.side*.012,-.17,.17)*(1-down),60,10,dt),brake=spring('brake',clamp(way.push*.008,-.13,.1)*(strike>.1||down?0:1),70,11,dt);
  const air=ramp(.03,.22,group.position.y),grounded=(1-air)*(1-down);
  const step=stride,trot=(1-run)*walk*grounded,dash=run*grounded;
  // Trot: two small bounces a stride. Gallop: the back coils and stretches.
  const coil=dash*sin(step+.5),prowl=trot*sin(step);
  hips.position.set(.018*prowl,.9+cur.h+.017*trot*cos(step*2)+.055*dash*sin(step-.5)-.05*walk*grounded+land*.9-.03*jolt,-.5+cur.z-.06*jolt-.03*coil);
  hips.rotation.set(cur.pitch+.13*dash*cos(step-.3)-brake*.6-.05*jolt,cur.yaw*.3+.07*prowl+.1*jolt*away,cur.roll+.045*prowl-lean+.1*jolt*away,'YXZ');
  spine.rotation.set(-cur.arch-.19*coil+.1*jolt+brake*.3,cur.yaw*.25-.06*prowl-way.turn*.02+.14*jolt*away,-.03*prowl+.012*breath);
  chest.rotation.set(cur.arch*.9+.13*dash*sin(step+1.1)-.3*land,cur.yaw*.25+look*.2-.05*prowl-way.turn*.03,-.035*prowl);
  // The skull stays on its prey while the shoulders work underneath.
  const nod=spring('nod',.3*jolt,110,9,dt);
  neck.rotation.set(cur.neck-cur.pitch*.6-.15*dash*cos(step-.1)+.03*trot*cos(step*2+.6)-.42*jolt+.5*land,look*.42+.05*prowl+way.turn*.035+.28*jolt*away,.03*sin(time*1.9)-lean*.4,'YXZ');
  head.rotation.set(cur.head+.02*sin(time*2.3)+.07*dash*cos(step-.1)-.03*trot*cos(step*2+.6)+.5*jolt-.55*nod-.4*land,look*.38+.04*prowl-.3*nod*away,-.05*sin(time*1.15)+.1*hurt+lean*.6+.3*jolt*away,'YXZ');
  jaw.rotation.x=cur.jaw*.85+.06*dash*(1+sin(step))+.22*max(0,jolt)-.35*min(0,land);
  // Ears lie flat for an attack or a blow and flick when it listens.
  const flick=max(0,sin(time*1.31+2*sin(time*.37)))**24,flat=clamp(.85*(p&&kind!=='howl'?max(wind,strike):0)+.45*dash+1.2*abs(jolt)+.25*rage);
  ears.forEach((e,i)=>{const s=i?1:-1;e.rotation.set(spring('ear'+i,-.95*flat-.03*breath,150,12,dt),s*(.12*flat+.45*flick*(i?1:.3)),-s*(.28*flat-.1*flick))});
  // The tail is dragged behind: each link follows the one before.
  let pull=spring('tail',clamp(-way.turn*.13-.12*prowl+.5*jolt*away,-.8,.8),38,6,dt),rise=spring('rise',cur.tail-.22*coil-way.fall*.05-.5*land,46,7,dt);
  tails.forEach((b,i)=>{
   b.rotation.set(-.12+rise*(i?-.12:-.4)+.05*run-.06*dash*sin(step-.7*i),.13*sin(time*2.2-i*.8)*(1-.5*walk)+pull*.45+cur.yaw*-.2,0);
   pull=spring('tail'+i,pull,52,7,dt);
  });
  mesh.updateWorldMatrix(true,false);
  const airborne=kind==='pounce'?strike:0,going=Math.hypot(way.ahead,way.side),sure=ramp(.1,.5,going),toZ=mix(1,clamp(way.ahead/max(going,.1),-1,1),sure),toX=clamp(way.side/max(going,.1),-1,1)*sure;
  // Standing, turning, snapping or shoved: paws stay put until they have to step.
  const r0=group.position,cy=cos(group.rotation.y),sy=sin(group.rotation.y),carried=air>.05||down>.1,moving=dt?going:speed,goes=!carried&&moving>(walking?.35:.6)&&!(hurt>.25&&moving<2.6)&&!(p&&kind!=='howl'&&moving<3);
  legs.forEach((l,i)=>{const h=homes[i],x=l.x+l.s*cur.splay,z=l.paw;h.x=r0.x+x*cy+z*sy;h.z=r0.z-x*sy+z*cy;h.yaw=group.rotation.y});
  const loosen=mix(loose,carried?1:0,dt?1-Math.exp(-dt*(carried?22:18)):1);
  if(!dt||!placed){placed=true;walking=goes?1:0;loose=carried?1:0;legs.forEach((l,i)=>footing.place(i,homes[i].x,homes[i].z,homes[i].yaw))}
  else{
   if(!goes&&strode||loose>.4&&loosen<=.4){walking=0;legs.forEach((l,i)=>{const q=paws[i];footing.place(i,r0.x+q.x*cy+q.z*sy,r0.z-q.x*sy+q.z*cy,group.rotation.y,q.lift)})}
   loose=loosen;walking=goes?min(1,walking+dt/.18):0;
   footing.update(dt,homes,way.side*cy+way.ahead*sy,-way.side*sy+way.ahead*cy);
  }
  strode=goes;const flow=ramp(0,1,walking);
  legs.forEach((l,i)=>{
   const ph=(l.s>0?PI:0)+(l.front?0:PI)+step,gallop=step+(l.front?0:2.7)+l.s*.33,q=paws[i],e=footing.feet[i],ex=e.x-r0.x,ez=e.z-r0.z;
   gait(ph,.36,.312,.13);const z1=paw.z*trot,y1=paw.lift*trot,b1=paw.bend*trot;
   gait(gallop,.25,.314,.24);const z2=(paw.z*1.12)*dash,y2=paw.lift*dash,b2=paw.bend*dash;
   const hx=l.x+l.s*cur.splay,fidget=(1-walk)*(1-down)*(p?0:1)*max(0,sin(time*.8+l.s*1.3+(l.front?0:2)))**30*.05;
   q.x=mix(mix(ex*cy-ez*sy,hx+(z1+z2)*toX*.9,flow),hx,loose);
   q.z=mix(mix(ex*sy+ez*cy,l.paw+(z1+z2)*toZ,flow),l.paw,loose);
   q.lift=mix(mix(e.lift*1.3,y1+y2,flow),0,loose);q.bend=mix(mix(e.pitch*1.5,b1+b2,flow),0,loose);
   const y=(l.front?cur.fy:cur.hy)+q.lift+fidget+cur.roll*l.s*.16,z=q.z+(l.front?cur.fz:cur.hz)+cur.z*(airborne||down?.7:.12);
   const foot=q.bend*(l.front?1:.8)+airborne*(l.front?-.7:.95);
   const [ay,az]=l.ankle,cs=cos(foot),sn=sin(foot);
   target.set(l.x+l.s*cur.splay+down*l.s*.02,max(.02,y)+ay*cs-az*sn*.4+cur.roll*.32*down,z+az+ay*sn);
   const angle=solve(l,target);
   l.a.rotation.z+=(q.x-hx-hips.position.x)/.75-hips.rotation.z*(1-down)*.6;
   l.d.rotation.x=foot-angle-hips.rotation.x-(l.front?spine.rotation.x+chest.rotation.x:0);
  });
  veil+=(hidden-veil)*(dt?1-Math.exp(-dt*9):1);flash=hurt>flash?hurt:max(0,flash-dt*6);
  hide.userData.time.value=time%200;hide.userData.veil.value=veil;hide.userData.flash.value=flash*.32;
  const blaze=(.5+.13*sin(time*7))*(kind==='down'?1-wind:1)+wind*(p&&strike<.4&&!['blind','stagger','down'].includes(kind)?1.1:0);
  for(const e of eyes){e.material.opacity=min(1,blaze);e.scale.setScalar(.12+.15*blaze)}
  mesh.castShadow=veil<.6;
 }
 update(0);
 return {root:group,update,weapon:crown,weaponTip:muzzle,muzzle,dispose(){mesh.skeleton.dispose();mesh.geometry.dispose();flare.dispose();for(const e of eyes)e.material.dispose()}};
}
// Puffs of canal fog that follow the animal and hang where it was.
export function createMist(parent,noise,count=72){
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();geo.index=plane.index;geo.attributes=plane.attributes;geo.instanceCount=count;
 const place=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage),look=new T.InstancedBufferAttribute(new Float32Array(count*2),2).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('place',place);geo.setAttribute('look',look);
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{grain:{value:noise}},
  vertexShader:`attribute vec4 place;attribute vec2 look;varying vec4 v;varying float a;
   void main(){
    // Each wisp turns while it thins out, some one way and some the other.
    float t=(look.y-.5)*1.3+(look.y>.5?1.:-1.)*place.w*.17,c=cos(t),s=sin(t);v=vec4(uv-.5,look.y,place.w);a=look.x;
    vec4 m=modelViewMatrix*vec4(place.xyz,1.);m.xy+=mat2(c,s,-s,c)*position.xy*vec2(1.3,.72)*place.w;
    // Close to the eye it opens, so it never hides the hound or the hero.
    a*=smoothstep(1.4,4.6,-m.z);gl_Position=a>.002?projectionMatrix*m:vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec4 v;varying float a;uniform sampler2D grain;
   void main(){
    // Torn at the edge and curled, so it is fog and not a ball of cotton.
    float d=length(v.xy)*2.,q=texture2D(grain,v.xy*.02+v.z).r;vec2 curl=vec2(-v.y,v.x)*(q-.5)*.05;
    float n=q*.5+texture2D(grain,v.xy*.052+curl-v.z+v.w*.004).g*.5,k=smoothstep(.98,.1,d+(.5-n)*1.35)*smoothstep(.24,.7,n);
    gl_FragColor=vec4(mix(vec3(.12,.175,.19),vec3(.21,.285,.29),n-.25+v.y*.5),a*k);}`}));
 mesh.frustumCulled=false;mesh.renderOrder=3;parent.add(mesh);
 const puffs=Array.from({length:count},()=>({t:9,life:1,p:vec(),v:vec(),r:1,a:0,k:Math.random()}));let next=0,due=0;
 function puff(p,spread,size,alpha,life,rise=.25){
  const q=puffs[next++%count];q.p.set(p.x+(Math.random()-.5)*spread,p.y+Math.random()*spread*.6,p.z+(Math.random()-.5)*spread);
  q.v.set((Math.random()-.5)*1.5,rise*(.15+.55*Math.random()),(Math.random()-.5)*1.5);q.t=0;q.life=life*(.7+Math.random()*.6);q.r=size*(.75+.4*Math.random());q.a=alpha*.68;
 }
 return {
  burst(p,n=22,size=1.5){for(let i=0;i<n;i++)puff(p,1.5,size,.4,1.3,.6)},
  update(dt,p,rate){
   due+=dt*rate;while(due>1){due--;puff({x:p.x,y:.16+Math.random()*.6,z:p.z},1.1,1.15,.26,1.5)}
   puffs.forEach((q,i)=>{
    q.t+=dt;const u=clamp(q.t/q.life);q.p.addScaledVector(q.v,dt);q.v.multiplyScalar(Math.exp(-dt*.9));
    place.setXYZW(i,q.p.x,q.p.y,q.p.z,q.r*(.7+u*1.3));look.setXY(i,u<1?q.a*sin(PI*Math.sqrt(u)):0,q.k);
   });place.needsUpdate=look.needsUpdate=true;
  },
  dispose(){mesh.removeFromParent();geo.dispose();mesh.material.dispose()}
 };
}
