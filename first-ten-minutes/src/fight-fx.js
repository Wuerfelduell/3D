import * as T from 'three';
// Everything that flies when blows land. All of it is one draw call: small
// sheets of seven kinds that the shader draws, so nothing needs a picture.
//  0 mote   a soft point of light        1 spark  a streak along its own path
//  2 star   the instant of the blow      3 ring   lies on the floor and widens
//  4 puff   dust and spray, not light    5 grain  a tumbling salt crystal
//  6 flare  long soft rays of the lantern
const {AdditiveBlending,DoubleSide,BufferAttribute,BufferGeometry,InstancedBufferAttribute,InstancedBufferGeometry,Vector3}=T;
const clamp=x=>Math.max(0,Math.min(x,1)),TAU=Math.PI*2,rand=Math.random,spread=n=>(rand()-.5)*n;
const u1=new Vector3(),u2=new Vector3(),u3=new Vector3();
const MOTE=0,SPARK=1,STAR=2,RING=3,PUFF=4,GRAIN=5,FLARE=6;

// The path of a weapon as a crescent. The tip is sampled every frame and the
// curve between the samples is rounded, so a fast blow is an arc and not a
// board. The outer edge is where the weapon went, eased over three samples.
const LIFE=.19,SUB=4,ROWS=100;
function makeTrail(group,actor,shade){
 const geo=new BufferGeometry(),pos=new BufferAttribute(new Float32Array(ROWS*6),3).setUsage(T.DynamicDrawUsage),edge=new BufferAttribute(new Float32Array(ROWS*4),2).setUsage(T.DynamicDrawUsage),index=[];
 for(let i=0;i<ROWS-1;i++)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
 geo.setIndex(index);geo.setAttribute('position',pos);geo.setAttribute('edge',edge);
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{shade:{value:new Vector3(...shade)}},transparent:true,side:DoubleSide,depthWrite:false,blending:AdditiveBlending,
  vertexShader:'attribute vec2 edge;varying vec2 e;void main(){e=edge;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 shade;varying vec2 e;void main(){
   float fresh=e.x,v=e.y,hair=.6+.4*sin(v*57.+2.*sin(v*21.));
   float body=v*v*fresh*fresh*(.1+.22*hair)*smoothstep(1.,.93,v),lip=smoothstep(.86,.955,v)*(1.-smoothstep(.975,1.,v));
   gl_FragColor=vec4(shade*(body+lip*fresh*(.35+.95*fresh)),1.);}`}));
 mesh.material.forceSinglePass=true;mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;group.add(mesh);
 const rows=[],way=new Vector3();
 const curve=(a,b,c,d,t,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);
 return {way,update(dt,active){
  for(const r of rows)r.t+=dt;while(rows.length&&rows[0].t>LIFE)rows.shift();
  if(active&&actor.weapon&&actor.weaponTip){
   actor.weaponTip.getWorldPosition(u1);actor.weapon.getWorldPosition(u2).lerp(u1,.12);const last=rows.at(-1);
   if(last&&dt>.004)way.set(u1.x-last.p[0],u1.y-last.p[1],u1.z-last.p[2]).normalize();
   // In the frozen instant of a hit the weapon stands still. No new row then.
   if(!last||Math.hypot(u1.x-last.p[0],u1.y-last.p[1],u1.z-last.p[2])>.012){if(rows.length>=ROWS/SUB)rows.shift();rows.push({p:[u1.x,u1.y,u1.z,u2.x,u2.y,u2.z],t:0})}else last.t=0;
  }
  mesh.visible=rows.length>1;if(!mesh.visible)return;let n=0;
  rows.forEach((r,i)=>{const a=rows[i-1],b=rows[i+1];r.q??=[];for(let k=0;k<6;k++)r.q[k]=a&&b?.27*a.p[k]+.46*r.p[k]+.27*b.p[k]:r.p[k]});
  for(let i=0;i<rows.length-1;i++){
   const a=(rows[i-1]||rows[i]).q,b=rows[i].q,c=rows[i+1].q,d=(rows[i+2]||rows[i+1]).q,end=i===rows.length-2;
   for(let j=0;j<SUB+(end?1:0)&&n<ROWS;j++,n++){
    const t=j/SUB,f=1-(rows[i].t+(rows[i+1].t-rows[i].t)*t)/LIFE,x=curve(a,b,c,d,t,0),y=curve(a,b,c,d,t,1),z=curve(a,b,c,d,t,2),k=.78*(1-f);
    pos.setXYZ(n*2,curve(a,b,c,d,t,3)*(1-k)+x*k,curve(a,b,c,d,t,4)*(1-k)+y*k,curve(a,b,c,d,t,5)*(1-k)+z*k);pos.setXYZ(n*2+1,x,y,z);
    edge.setXY(n*2,f,0);edge.setXY(n*2+1,f,1);
   }
  }
  geo.setDrawRange(0,(n-1)*6);pos.needsUpdate=edge.needsUpdate=true;
 }};
}
const spriteMaterial=noise=>new T.ShaderMaterial({uniforms:{grain:{value:noise}},transparent:true,depthWrite:false,
 blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec4 place,look,form;attribute vec3 way;varying vec4 ink;varying vec4 spot;varying float life;
  void main(){
   ink=look;life=form.y;float kind=form.x;vec2 q=position.xy*2.;spot=vec4(q,kind,form.z);
   vec4 m=viewMatrix*vec4(place.xyz,1.);
   if(kind>.5&&kind<1.5){
    vec4 b=viewMatrix*vec4(place.xyz-way*form.w,1.);vec2 d=m.xy/m.z-b.xy/b.z;float l=length(d);d=l>.00001?-d/l:vec2(0.,1.);
    m=q.y>0.?m:b;m.xy+=(vec2(d.y,-d.x)*q.x+d*q.y)*place.w;
   }else if(kind>2.5&&kind<3.5)m=viewMatrix*vec4(place.xyz+vec3(q.x,0.,-q.y)*place.w,1.);
   else{
    float a=form.z*6.283+(kind>4.5&&kind<5.5?life*form.w:0.),c=cos(a),s=sin(a);m.xy+=mat2(c,s,-s,c)*q*place.w;
    // A star belongs in front of the coat it strikes, not inside it.
    if(kind>1.5&&kind<2.5)m.xyz*=1.-min(.3,.3/length(m.xyz));
   }
   gl_Position=look.a>.002?projectionMatrix*m:vec4(2.,2.,2.,1.);
  }`,
 fragmentShader:`uniform sampler2D grain;varying vec4 ink;varying vec4 spot;varying float life;
  float hash(float n){return fract(sin(n*12.9898+spot.w*78.233)*43758.55);}
  void main(){
   vec2 p=spot.xy;float kind=spot.z,r=length(p),s=0.,cover=0.;
   if(kind<.5){float d=max(0.,1.-r*r);s=d*d*d;}
   else if(kind<1.5){float x=1.-abs(p.x),y=p.y*.5+.5;s=x*x*y*y*(1.+2.5*x*y);}
   else if(kind<2.5||kind>5.5){
    float soft=step(5.5,kind),n=mix(13.,17.,soft),a=(atan(p.y,p.x)/6.28319+.5)*n,h=hash(floor(a)),reach=mix(.3+.7*h*h,.45+.55*h,soft);
    float away=abs(fract(a)-.5)*2.*r*3.1416/n,thin=mix(.03,.075,soft)*max(0.,1.-r/reach);
    s=(1.-smoothstep(thin*.25,thin+.0001,away))*step(r,reach)*mix(1.6,.32,soft)*(1.-r/reach*.6);
    s+=exp(-r*r*mix(95.,30.,soft))*mix(2.5,.8,soft)+pow(max(0.,1.-r),4.)*.32;
   }
   else if(kind<3.5){
    // Never a drawn circle: the front is torn, like dust or water that is pushed away.
    float torn=texture2D(grain,vec2(atan(p.y,p.x)*.013+spot.w,r*.012+life*.01)).r,d=.86+.12*(torn-.5)-r;
    s=((1.-smoothstep(0.,.07,abs(d)))*(1.-life)+step(0.,d)*exp(-d*7.)*.34)*smoothstep(.2,.62,torn+.12);
   }
   else if(kind<4.5){
    float n=texture2D(grain,p*.017*(1.+life)+spot.w).r*.62+texture2D(grain,p*.041-spot.w+life*.01).g*.38;
    cover=ink.a*(1.-smoothstep(.1,1.,r+.35*(.5-n)))*smoothstep(.12,.72,n);
    gl_FragColor=vec4(ink.rgb*cover,cover);return;
   }
   else{float d=max(abs(p.x),abs(p.y)*1.35);if(d>.75)discard;s=.35+.65*pow(abs(sin(life*31.+spot.w*40.)),6.)*2.4;cover=.75*ink.a;}
   gl_FragColor=vec4(ink.rgb*s*ink.a,cover);
  }`});

const gold=[2.5,1.25,.38],ivory=[2.3,1.85,1.05],steel=[1.15,1.75,2.1],ember=[2.6,.82,.16],mint=[.42,1.5,1.05],rust=[1.7,.3,.12],teal=[.25,1.5,1.25],salty=[.95,1.02,1.08];
// What comes off each opponent when a blow lands: sparks, and the colour of the dust.
const matter={holt:[gold,[.2,.165,.125]],hound:[[.62,1.6,1.75],[.17,.24,.25]],warden:[teal,[.1,.11,.11]],zealots:[gold,[.16,.18,.24]],rook:[gold,[.13,.14,.18]],
 gasgeist:[[1.7,1.1,.32],[.22,.17,.08]],clockguard:[gold,[.17,.15,.11]],masked:[gold,[.17,.12,.12]],felix:[teal,[.1,.12,.16]],
 abzug:[[.5,.6,1.2],[.12,.1,.09]],negativ:[[1.6,1.6,1.45],[.13,.12,.12]],slime:[[1.1,1.35,1.5],[.24,.2,.15]],guest:[[.95,.6,1.7],[.24,.2,.17]],
 guard:[gold,[.15,.13,.11]],eater:[[.25,1.1,1.15],[.07,.11,.12]],angel:[[2.6,1.35,.42],[.2,.15,.09]],miriam:[[1.3,1.6,1.7],[.13,.14,.17]],
 drowned:[[.42,1.45,1.25],[.12,.24,.22]],weave:[[1.35,.85,1.9],[.2,.15,.28]],wren:[[1.6,1.1,1.9],[.19,.15,.23]],
 sternlicht:[[1.9,2.1,2.4],[.22,.26,.33]],starling:[[1.8,1.75,2.3],[.13,.12,.18]],halbgott:[[2.6,2,1.1],[.27,.24,.18]],
 schlotgeist:[[2.2,.62,.12],[.07,.06,.055]],kanalgeist:[[1.7,1.1,.32],[.22,.17,.08]],harker:[[2.2,1.5,.6],[.15,.14,.13]],vale:[[.9,1.7,.5],[.16,.22,.11]],ashdown:[steel,[.14,.17,.2]]};

// foes: one or more opponents, each with a trail of their own. wet: the blow
// falls on a street in the rain, so feet throw up water instead of dust.
export function lights(scene,player,foes,wake=[.71,.96,1.16],{noise=null,kind='holt',wet=['hound','harker','vale','ashdown'].includes(kind)}={}){
 const group=new T.Group();scene.add(group);
 const mine=makeTrail(group,player,[1.5,1.08,.58]),wakes=foes.map(f=>makeTrail(group,f,wake));
 const MAX=230,bits=Array.from({length:MAX},()=>({p:new Vector3(),v:new Vector3(),t:9,life:1,rgb:ivory})),[flesh,dust]=matter[kind]||matter.holt;
 const plane=new T.PlaneGeometry(1,1),geo=new InstancedBufferGeometry(),arr=n=>new InstancedBufferAttribute(new Float32Array(MAX*n),n).setUsage(T.DynamicDrawUsage);
 geo.index=plane.index;geo.attributes={position:plane.attributes.position};
 const place=arr(4),look=arr(4),form=arr(4),way=arr(3);for(const [n,a] of [['place',place],['look',look],['form',form],['way',way]])geo.setAttribute(n,a);
 const mesh=new T.Mesh(geo,spriteMaterial(noise));mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;group.add(mesh);

 // The ink-dark edge grounds each person while they circle under the lamps.
 const shadowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 vUV;void main(){vUV=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUV;void main(){float a=max(0.,1.-dot(vUV,vUV));gl_FragColor=vec4(.008,.006,.005,.48*a*a);}'});
 const floorGeom=new T.PlaneGeometry(1.7,1.37);floorGeom.rotateX(-Math.PI/2);
 const shades=[player,...foes].map(a=>{const s=new T.Mesh(floorGeom,shadowMat);group.add(s);return [a,s]});

 let next=0;
 // grow: how much larger it gets. drag slows it down, fall pulls it down, tail is
 // the length of a streak in seconds of its own path.
 function bit(kind,at,v,life,size,rgb,{a=1,grow=0,drag=0,fall=0,tail=.05,bounce=0,wait=0}={}){
  const b=bits[next++%MAX];b.kind=kind;b.p.copy(at);b.v.set(v[0],v[1],v[2]);b.t=-wait;b.life=life;b.size=size;b.rgb=rgb;b.a=a;b.grow=grow;b.drag=drag;b.fall=fall;b.tail=tail;b.bounce=bounce;b.seed=rand();return b;
 }
 const still=[0,0,0];
 // Sparks leave along the path of the blow and fan out from it.
 function fan(at,dir,count,speed,open,rgb,o={}){
  for(let i=0;i<count;i++){
   const s=speed*(.35+rand()*.85),v=[dir.x*s+spread(open*speed),dir.y*s*.6+spread(open*speed)+speed*.16,dir.z*s+spread(open*speed)],q=u3.set(at.x+v[0]*.018,at.y+v[1]*.018,at.z+v[2]*.018);
   bit(SPARK,q,v,.18+rand()*.36,.009+rand()*.009,rand()>.35?rgb:ivory,{a:.9,drag:2.2,fall:8.5,tail:.03+rand()*.028,bounce:.38,...o});
  }
 }
 const puffs=(at,count,size,rgb,a,out=.7,up=.35,life=.6)=>{for(let i=0;i<count;i++)bit(PUFF,u3.set(at.x+spread(.25),at.y+spread(.12),at.z+spread(.25)),[spread(out*2),up*rand(),spread(out*2)],life*(.7+rand()*.6),size*(.7+rand()*.6),rgb,{a,grow:1.5,drag:2.4})};
 const ring=(x,z,size,rgb,a,life=.42)=>bit(RING,u3.set(x,.03,z),still,life,size*.35,rgb,{a,grow:1.9});
 const spray=(x,z,dx,dz,n)=>{for(let i=0;i<n;i++)bit(SPARK,u3.set(x+spread(.4),.03,z+spread(.4)),[dx*(.5+rand())+spread(1.3),.7+rand()*1.7,dz*(.5+rand())+spread(1.3)],.24+rand()*.26,.007+rand()*.006,[.34,.45,.56],{a:.75,fall:9,tail:.035})};
 function touch(foe,share){
  const P=player.root.position,H=foe.root.position,at=u2.lerpVectors(P,H,share);at.y+=1.26;return at;
 }
 const queue=[];
 function burst(type,power=1,foe=foes[0]){queue.push({type,power,foe})}
 function release({type,power,foe}){
  const P=player.root.position,H=foe.root.position,dir=u1.set(H.x-P.x,0,H.z-P.z).normalize().clone(),side=mine.way.lengthSq()?mine.way:dir;
  if(type==='heal'){
   ring(P.x,P.z,.62,mint,.8,.8);
   for(let i=0;i<34;i++){const a=i/34*TAU*2,r=.3+rand()*.2;bit(i%3?MOTE:SPARK,u3.set(P.x+Math.cos(a)*r,P.y+.1+rand()*.9,P.z+Math.sin(a)*r),[-.55*Math.sin(a),.55+rand()*.8,.55*Math.cos(a)],.6+rand()*.8,i%3?.018+rand()*.026:.009,mint,{a:.85,drag:.6,tail:.16,wait:i*.009})}
   return;
  }
  if(type==='dodge'||type==='step'){
   // Water on the wet street, dust and a scuff everywhere else.
   if(wet){spray(P.x,P.z,-dir.x*.6,-dir.z*.6,20);ring(P.x,P.z,.5,[.3,.42,.55],.26,.5);puffs(u3.set(P.x,.1,P.z).clone(),3,.17,[.16,.2,.24],.3,.5,.3,.45)}
   else{puffs(u3.set(P.x,.07,P.z).clone(),7,.17,[.17,.14,.11],.36,.9,.22,.62)}
   return;
  }
  if(type==='flare'){
   const at=player.lantern?player.lantern.getWorldPosition(u2):touch(foe,.2);
   bit(FLARE,at,still,.3,.95,[1.9,1.55,.95],{a:.9,grow:.45});
   for(let i=0;i<16;i++)bit(MOTE,at,[dir.x*2.6+spread(2.6),spread(1.6),dir.z*2.6+spread(2.6)],.3+rand()*.45,.014+rand()*.02,ivory,{a:.8,drag:3});
   return;
  }
  if(type==='throw'){
   // It leaves the hand when the arm comes forward and lands with the blow.
   const at=(player.lantern?player.lantern.getWorldPosition(u2):touch(foe,.15)).clone(),t=.17,d=Math.hypot(H.x-at.x,H.z-at.z),far=Math.min(6.5,d)/t;
   for(let i=0;i<44;i++){const k=.72+rand()*.34;bit(i%4?GRAIN:SPARK,at,[dir.x*far*k+spread(2.2),(1.25-at.y)/t+1.2+spread(3),dir.z*far*k+spread(2.2)],.3+rand()*.22,i%4?.011+rand()*.012:.007,salty,{a:.95,fall:12,tail:.02,wait:.08+rand()*.05,bounce:.3})}
   puffs(at,3,.2,[.42,.45,.47],.3,.8,.2,.5);
   return;
  }
  if(type==='spilt'){puffs(touch(foe,.75).setY(.12).clone(),4,.22,[.4,.43,.45],.3,.7,.2,.7);return}
  if(type==='salt'){
   const at=touch(foe,.92).clone();
   bit(STAR,at,still,.2,.5,[1.5,1.9,2],{grow:.5});ring(H.x,H.z,.95,[.7,1.1,1.15],.75,.6);
   for(let i=0;i<46;i++){const a=rand()*TAU,v=.8+rand()*2.4;bit(i%3?GRAIN:SPARK,u3.set(at.x+spread(.4),at.y+spread(.9),at.z+spread(.4)),[Math.cos(a)*v,rand()*2.6-.3,Math.sin(a)*v],.45+rand()*.6,i%3?.012+rand()*.014:.007,i%3?salty:teal,{fall:6,drag:1.2,tail:.05,bounce:.3})}
   puffs(at,5,.32,[.44,.49,.5],.34,.9,.5,.8);
   return;
  }
  const parry=type==='parry'&&power>=1,block=type==='parry'&&!parry,hurt=type==='hurt';
  const at=touch(foe,hurt?.16:block||parry?.42:.84),tip=hurt?foe.weaponTip:player.weaponTip;
  if((parry||block)&&player.weapon&&player.weaponTip){player.weapon.getWorldPosition(at);at.lerp(player.weaponTip.getWorldPosition(u3),.4)}
  else if(tip){tip.getWorldPosition(u3);at.y=Math.max(1.02,Math.min(1.5,u3.y))}
  const p=at.clone();
  if(parry){
   // Steel rings on steel: a cold star, a shower of sparks, a ring on the ground.
   bit(STAR,p,still,.3,.66,steel,{a:1.15,grow:.35});bit(MOTE,p,still,.16,.3,steel,{a:.5});
   fan(p,u3.set(0,.5,0).clone(),Math.floor(30*power),4.4,1.1,steel);fan(p,dir,10,3.4,.7,ember);ring((P.x+H.x)/2,(P.z+H.z)/2,1.05,steel,.42,.5);
   if(wet)spray(P.x,P.z,0,0,8);return;
  }
  if(block){
   // A block holds, but it costs: a dull knock, short warm sparks, feet that slide.
   bit(STAR,p,still,.13,.2+.18*power,ember,{a:.8,grow:.3});fan(p,u3.set(-dir.x*.3,-.3,-dir.z*.3).clone(),Math.floor(24*power),2.7,.75,ember);
   if(wet)spray(P.x,P.z,-dir.x*1.4,-dir.z*1.4,9);else puffs(u3.set(P.x-dir.x*.15,.06,P.z-dir.z*.15).clone(),4,.13,[.17,.14,.11],.32,.6,.15,.5);return;
  }
  if(hurt){
   const back=dir.clone().negate();
   bit(STAR,p,still,.17,.3,rust,{a:.9,grow:.35});fan(p,back,Math.floor(13*power),3,.65,rust,{fall:9.5});puffs(p,2,.16,[.12,.075,.06],.4,.5,.2,.4);return;
  }
  const heavy=power>1.3;
  bit(STAR,p,still,heavy?.24:.16,heavy?.52:.34,flesh===gold?ivory:flesh,{grow:.4,a:heavy?1.1:.9});
  fan(p,side,Math.floor(15*power),heavy?4.6:3.4,.55,flesh);puffs(p,heavy?4:2,heavy?.24:.17,dust,.42,.7,.4,.55);
  if(heavy){if(wet)spray(H.x,H.z,dir.x*.8,dir.z*.8,12);else puffs(u3.set(H.x,.06,H.z).clone(),3,.17,dust,.3,.9,.15,.55)}
 }
 // real: time as the player feels it. In the frozen instant of a hit the figures
 // stand still, but the sparks keep creeping, so the blow never looks stuck.
 function update(dt,active,striking,real=dt){
  // Both skeletons are now at this frame's contact pose, even at low FPS.
  mine.update(dt,active);wakes.forEach((t,i)=>t.update(dt,!!striking[i]));
  while(queue.length)release(queue.shift());
  for(const [actor,s] of shades){s.position.copy(actor.root.position);s.position.y=.012}
  const step=Math.max(dt,real*.3);let n=0;
  for(const b of bits){
   if(b.t>=b.life)continue;b.t+=step;if(b.t<0)continue;if(b.t>=b.life)continue;
   const k=clamp(b.t/b.life);
   if(b.drag)b.v.multiplyScalar(Math.exp(-b.drag*step));b.v.y-=b.fall*step;b.p.addScaledVector(b.v,step);
   if(b.fall&&b.p.y<.02&&b.v.y<0){if(b.bounce){b.p.y=.02;b.v.y*=-b.bounce;b.v.x*=.55;b.v.z*=.55}else{b.t=b.life;continue}}
   const fade=b.kind===STAR||b.kind===FLARE?(1-k)*(1-k):b.kind===PUFF?Math.min(1,k*9+.25)*(1-k)*(1-k):b.kind===RING?1-k:b.kind===MOTE?Math.min(1,(1-k)*1.6):1-k*k;
   place.setXYZW(n,b.p.x,b.p.y,b.p.z,b.size*(1+b.grow*(1-(1-k)*(1-k))));look.setXYZW(n,b.rgb[0],b.rgb[1],b.rgb[2],b.a*fade);form.setXYZW(n,b.kind,k,b.seed,b.kind===GRAIN?14:b.tail);way.setXYZ(n,b.v.x,b.v.y,b.v.z);n++;
  }
  mesh.visible=n>0;geo.instanceCount=n;if(n)place.needsUpdate=look.needsUpdate=form.needsUpdate=way.needsUpdate=true;
 }
 function dispose(){
  group.removeFromParent();const cache=new Set([plane]);group.traverse(o=>{if(o.geometry)cache.add(o.geometry);if(o.material)cache.add(o.material)});for(const item of cache)item.dispose();
 }
 // Coloured smoke that hangs where a bottle broke: n wisps within r of x, z.
 const smoke=(x,z,r,rgb,n,a=.3)=>{for(let i=0;i<n;i++){const w=rand()*TAU,d=r*Math.sqrt(rand());puffs(u3.set(x+d*Math.cos(w),.2+rand()*.7,z+d*Math.sin(w)).clone(),1,.62,rgb,a,.28,.3,1.5)}};
 return {update,burst,smoke,dispose};
}
