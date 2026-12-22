import {rnd,TAU,PI,tint,color,Carve} from './carve.js';
// A cat that sits and lives: it breathes, blinks, looks around, and follows
// whoever comes near with its eyes. Two meshes, so two draw calls. The head is not
// in the floor mirror, where nobody could make it out.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
// The body is one skin over several soft lumps: distance to each, melted together.
function lumps(list,melt){
 return p=>{let d=9;for(const [x,y,z,a,b=a,c=a] of list){
  const u=(p[0]-x)/a,v=(p[1]-y)/b,w=(p[2]-z)/c,k=Math.hypot(u,v,w),l=Math.hypot(u/a,v/b,w/c)||1,e=k*(k-1)/l,h=clamp(.5+.5*(d-e)/melt,0,1);
  d=mix(d,e,h)-melt*h*(1-h)}return d};
}
// Rays from a line inside find that skin. `spine(j)` gives a point and two axes.
function skin(g,n,m,field,spine,paint){
 const base=g.pos.length/3;
 for(let j=0;j<=m;j++){const [o,a,b,c,lift]=spine(j/m);for(let i=0;i<=n;i++){
  const t=i/n*TAU,s=Math.sin(t),k=Math.cos(t),d=[0,1,2].map(q=>(a[q]*s+b[q]*k)*c+lift[q]);let r=.004;
  for(let q=0;q<26;q++)r-=Math.max(-.02,field(o.map((v,w)=>v+d[w]*r)))*.85;
  const p=o.map((v,w)=>v+d[w]*r),e=.004,f=field(p),q=[0,1,2].map(w=>{const h=p.slice();h[w]+=e;return field(h)-f}),l=Math.hypot(...q)||1,normal=q.map(v=>v/l);
  g.vertex(...p,...normal,color(paint(p,normal)),.05,i/n,j/m,.55+.45*clamp(.55+normal[1]*.6+p[1]*1.4,0,1));
 }}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=base+j*(n+1)+i,l=k+n+1;g.indices.push(k,k+1,l+1,k,l+1,l)}
}
export function cat(root,mat,x,y,z,turn,c=0x9a6a3c,{bib=0xc9b796,tabby=.42}={}){
 const pale=tint(bib,.9),dark=tint(c,.45),pink=0x7d4a44,g=new Carve(),head=new Carve();
 const coat=(p,s)=>tint(c,(1-tabby*clamp(s*1.5-.1,0,1))*(.86+.14*clamp(p[1]*4,0,1)));
 // --- Body, facing +z, .3 m to the neck ---
 const body=[[0,.088,-.055,.098,.088,.112],[0,.15,-.022,.082,.1,.088],[0,.215,.02,.066,.075,.062],[0,.262,.03,.049,.05,.043],[0,.3,.028,.037,.045,.034],[0,.2,.06,.05,.062,.03]];
 for(const d of [-1,1])body.push([d*.068,.076,-.005,.044,.068,.086],[d*.04,.17,.066,.028,.052,.028],[d*.068,.022,.07,.026,.021,.044]);
 // From straight below the rump round to its widest, then up the back, and closed
 // again inside the head.
 skin(g,20,24,lumps(body,.03),v=>{const low=Math.min(1,v/.4),up=ease(.4,.92,v),a=(low-1)*PI/2+Math.max(0,v-.88)/.12*PI/2;
  return [[0,mix(.07,.305,up),mix(-.035,.028,up)],[1,0,0],[0,0,1],Math.cos(a)+1e-4,[0,Math.sin(a),0]]},
  p=>coat(p,Math.sin(p[1]*62-Math.abs(p[0])*30+p[2]*34)).lerp(pale,ease(.055,.08,p[2]-Math.abs(p[0])*.35+(p[1]-.2)*.12)*ease(.13,.2,p[1])));
 for(const d of [-1,1]){
  g.rod([d*.037,.185,.066],[d*.033,.09,.088],.0235,c,0,10,.0175);g.rod([d*.033,.092,.0875],[d*.032,.02,.1],.0175,c,0,10,.0155);
  g.ball(d*.032,.0155,.112,.0205,pale,0,10,.0155,.031);g.ball(d*.069,.022,.062,.026,c,0,10,.021,.045);g.ball(d*.071,.0145,.098,.0205,pale,0,10,.0145,.026);
 }
 // The tail hangs over the edge and flicks at the tip.
 const hang=[[.045,.04,-.13],[.1,.03,-.145],[.15,.02,-.12],[.18,.004,-.075],[.192,-.04,-.045],[.196,-.09,-.03],[.198,-.14,-.018],[.202,-.19,.0],[.212,-.232,.02],[.228,-.262,.036]];
 g.sway((a,b)=>[Math.max(0,.01-b)**1.4*.75,x*3],()=>hang.forEach((p,i)=>{if(!i)return;const r=.0205-.0009*i,k=i%3===2||i>7?dark:c;g.rod(hang[i-1],p,r+.0009,k,0,9,r);g.ball(...p,r,k,0,9)}));
 const m=g.make(mat,root,true);m.name='Cat';m.position.set(x,y,z);m.rotation.y=turn;
 // --- Head, turning on the neck ---
 const skull=[[0,.029,.002,.056,.042,.05],[0,.0,-.006,.04,.034,.036],[0,.012,.05,.02,.0135,.0155]];for(const d of [-1,1])skull.push([d*.03,.012,.024,.027,.021,.026],[d*.0095,.0075,.0585,.0105,.009,.0095],[d*.036,.062,-.004,.017,.016,.01]);
 skin(head,20,16,lumps(skull,.013),v=>{const a=mix(-PI/2,PI/2,v);return [[0,.022,.006],[1,0,0],[0,0,1],Math.cos(a)+1e-4,[0,Math.sin(a),0]]},
  p=>coat([0,.3],p[1]>.045&&p[2]>-.02?.7*Math.sin(Math.abs(p[0])*330+1.4):.6*Math.sin(p[1]*150+p[2]*40)).lerp(pale,Math.max(ease(.046,.054,p[2])*ease(.026,.018,p[1]),ease(.02,.034,p[2])*ease(.006,-.004,p[1]))));
 for(const d of [-1,1]){
  // Ears: three-sided shells, open to the front, pink inside.
  const p=[d*.016,.064,.012],q=[d*.057,.044,.008],t=[d*.05,.104,-.001],r=[d*.036,.052,-.022];
  const face=(a,b,e,k)=>d>0?head.rect(a,b,e,e,k):head.rect(b,a,e,e,k);face(q,r,t,c);face(r,p,t,c);face(p,q,t,tint(c,.8));
  const f=v=>[mix(d*.04,v[0],.68),mix(.066,v[1],.74),v[2]+.0035];face(f(p),f(q),f(t),pink);
 }
 head.ball(0,.0165,.0665,.0062,pink,.2,8,.0042,.004);
 const eyes=head.pos.length/3;
 for(const d of [-1,1]){const o=head.pos.length/3;head.ball(d*.0235,.031,.0452,.0122,0x9fb84e,.98,12,.0082,.0085);head.ball(d*.0247,.031,.0522,.0032,0x05070a,.9,8,.0072,.0025);
  // Almond shaped: the outer corner sits higher.
  for(let i=o;i<head.pos.length/3;i++)head.pos[i*3+1]+=(Math.abs(head.pos[i*3])-.0235)*.38}
 const h=head.make(mat,null,false);h.name='Head of the cat';h.position.set(0,.32,.05);h.scale.setScalar(1.17);h.layers.set(1);m.add(h);
 const pos=h.geometry.attributes.position,rest=pos.array.slice(eyes*3),mid=.031,r=rnd(Math.round(x*97+z*13)+7);
 const at={yaw:.3,pitch:0,roll:0},want={yaw:.3,pitch:0,roll:0};let until=0,blink=2+r()*3,lid=1,shut=1;
 return (dt,t,visitor)=>{
  const step=Math.min(dt,.1);
  m.scale.set(1.12+.012*Math.sin(t*2),1.12+.0045*Math.sin(t*2+.5),1.12+.0145*Math.sin(t*2));
  const dx=visitor?visitor.x-x:99,dz=visitor?visitor.z-z:99,d=Math.hypot(dx,dz),to=wrap(Math.atan2(dx,dz)-turn);
  if(d<6.5&&Math.abs(to)<1.9){want.yaw=clamp(to,-1.35,1.35);want.pitch=clamp(Math.atan2(y+.33-1.5,Math.max(.6,d)),-.5,.4);want.roll=d<2.4?.16*Math.sin(t*.4):0;until=t+.6}
  else if(t>until||until>t+9){until=t+1.4+r()*4;want.yaw=(r()-.5)*2.2;want.pitch=(r()-.45)*.35;want.roll=0}
  const f=1-Math.exp(-step*5.5);for(const n in at)at[n]=mix(at[n],want[n],f);h.rotation.set(at.pitch,at.yaw,at.roll,'YXZ');
  blink-=step;if(blink<0)blink=r()<.2?.35:2.2+r()*4.5;lid=blink<.16?Math.abs(blink-.08)/.08:1;
  if(Math.abs(lid-shut)>.02){shut=lid;for(let i=0;i<rest.length;i+=3)pos.array[eyes*3+i+1]=mid+(rest[i+1]-mid)*Math.max(.08,lid);pos.needsUpdate=true}
 };
}
