import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,atan2,acos,clamp,mix,ramp,vec,shade,cloth} from './cast-mesh.js';
import {rnd} from './carve.js';

// The Ashen Warden from the original's bestiary: a choir robe with nobody in
// it, held together by ash. The head is a brass monstrance around one burning
// eye, the hands are charred bone. He looks along +Z, hem at y 0, 2.3 m tall.
// Modelled with the arms stretched out sideways. His left is +X.
const INK=cloth(0x1c222b),SOOT=cloth(0x131418),MOSS=cloth(0x35352a),COAT=cloth(0x3f382e),TAN=cloth(0x6b5c45),RUST=cloth(0x4d2a1e),LINEN=cloth(0xa39c88);
const SILK=shade(0x6e2620,1,.5,.05,7),ENGRAVED=shade(0xa8713a,1,.34,.8,6),GILT=shade(0xe0a95c,1.05,.28,.8,1),GLASS=shade(0x0a1318,1,.24,.1,0);
const CHAR=shade(0x1d1816,1,.66,.03,1),BONE=shade(0x8f8268,1,.52,.02,1),CLAW=shade(0xd8cba6,1,.34,.03,1,.05),ASH=shade(0x6a665e,1,.95,0,9),PAPER=shade(0xb7a582,1,.9,0,8);
const sign=Math.sign,blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k)});
// Negative light marks how far cloth has burnt away, 0 whole to -1 gone.
const burnt=(c,k)=>({...c,emit:-clamp(k)});
// Profile of the robe: height, half width, half depth. It tapers to the floor,
// so that he hangs in the air instead of standing there like a bell.
const PROFILE=[[0,.13,.12],[.3,.165,.15],[.55,.205,.18],[.8,.23,.19],[1.02,.225,.17],[1.2,.215,.15],[1.4,.2,.135],[1.52,.11,.1]];
function profile(y,k){let i=0;while(i<PROFILE.length-2&&PROFILE[i+1][0]<y)i++;const [a,b]=[PROFILE[i],PROFILE[i+1]];return mix(a[k],b[k],ramp(a[0],b[0],y)*.5+.5*clamp((y-a[0])/(b[0]-a[0])))}

// One small texture: r clouds, g distance to the nearest crack, b long threads, a grain.
function ashTexture(){
 const N=256,random=rnd(7331),dots=Float32Array.from({length:4096},random),data=new Uint8Array(N*N*4),out=new Float32Array(N*N*3);
 const noise=(x,y,p,q,o)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),d=(i,j)=>dots[((i%p+p)%p*37+(j%q+q)%q*101+o)&4095];return mix(mix(d(a,b),d(a+1,b),s),mix(d(a,b+1),d(a+1,b+1),s),t)};
 const C=11,seeds=Array.from({length:C*C},()=>[random(),random()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=(y*N+x)*3;let cloud=0,thread=0;
  for(let o=0;o<4;o++){const f=5<<o;cloud+=noise(u*f,v*f,f,f,o*911)*[.44,.28,.18,.1][o];thread+=noise(u*(24<<o),v*(3<<o),24<<o,3<<o,o*577+13)*[.4,.3,.2,.1][o]}
  let a=9,b=9;const cx=Math.floor(u*C),cy=Math.floor(v*C);
  for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const s=seeds[(cy+j+C)%C*C+(cx+k+C)%C],d=Math.hypot(cx+k+s[0]-u*C,cy+j+s[1]-v*C);if(d<a){b=a;a=d}else if(d<b)b=d}
  out[i]=cloud;out[i+1]=b-a;out[i+2]=thread;
 }
 for(let i=0;i<N*N;i++){
  data[i*4]=255*clamp((out[i*3]-.5)*2.1+.5);data[i*4+1]=255*clamp(out[i*3+1]*1.8);data[i*4+2]=255*clamp((out[i*3+2]-.5)*2.3+.5);data[i*4+3]=255*random();
 }
 const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
function robeMaterial(base,u){
 const m=base.clone();m.name='Aschewächter';m.side=T.DoubleSide;m.shadowSide=T.DoubleSide;
 m.onBeforeCompile=s=>{
  base.onBeforeCompile(s);Object.assign(s.uniforms,u);
  s.vertexShader='uniform float drift;varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   // Torn ends flutter, the more the further they have burnt.
   vRest=position;float slack=max(0.,-tailoring.w);
   transformed+=(normal*.032*sin(drift*2.9+position.y*8.+position.x*11.)+vec3(.022,.0,.018)*sin(drift*1.9+position.y*6.+position.z*9.))*slack;`);
  s.fragmentShader='uniform sampler2D ashen;uniform float drift,rage,sing,flash,lamp;uniform vec2 heat,gone;varying vec3 vRest;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float sort=vTrim.z,ember=0.,crumble=0.,crackle=0.,smoulder=0.,seam=0.;bool fabric=sort>1.5&&sort<3.5||sort>6.5&&sort<7.5,crownwork=vRest.y>1.5&&(sort<.5||vTrim.y>.5),bone=sort<1.5&&vTrim.y<.3&&!crownwork;
    vec4 soot=texture2D(ashen,vWeave*.105);
    if(vTrim.w<0.){
     float tear=texture2D(ashen,vWeave*vec2(.21,.045)).b*.6+soot.r*.4+.22+vTrim.w*1.22;
     tear=min(tear,(.9+vTrim.w*.12-texture2D(ashen,vWeave*.061+.31).r)*1.6);
     if(tear<0.)discard;
     float blur=fwidth(tear);ember=(1.-smoothstep(.0,.012+1.1*blur,tear))*(1.-.7*smoothstep(.02,.09,blur))*smoothstep(.42,.72,texture2D(ashen,vRest.xy*.33+vec2(.0,.012)*drift).r);diffuseColor.rgb*=.1+.9*smoothstep(.02,.3,tear);
     // Behind the burnt edge the cloth goes on smouldering, in patches that wander.
     smoulder=exp(-max(0.,tear)*15.)*smoothstep(.4,.66,texture2D(ashen,vRest.xy*.47+vRest.z*.3+vec2(.004,-.017)*drift).r);
    }
    // Ash eats him from the hem upwards and from the crown downwards.
    if(sort<7.5&&!crownwork){
     float eat=(texture2D(ashen,vRest.xy*.62+vRest.z*.41).r-.5)*.62+(soot.a-.5)*.09;
     float left=min(vRest.y+eat-gone.x,gone.y-vRest.y+eat);
     if(left<0.)discard;
     crumble=1.-smoothstep(0.,.2,left);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.8*smoothstep(0.,.5,crumble)),vec3(.2,.2,.19),smoothstep(.55,.95,crumble)*soot.r);
    }
    if(!gl_FrontFacing)diffuseColor.rgb*=.3;
    if(fabric){
     // Singed from below, stained all over.
     diffuseColor.rgb*=(.5+.95*soot.r)*mix(.42,1.,smoothstep(.1,1.15,vRest.y+soot.r*.5-.2));
     crackle=(1.-smoothstep(.02,.1,texture2D(ashen,vWeave*.074+vec2(.0,.003)*drift).g))*smoothstep(.36,.66,texture2D(ashen,vWeave*.043+.6).r);
    }
    if(sort>6.5&&sort<7.5){
     // Gold thread on the stole: a double border, eyes and crosses in turn.
     vec2 q=vec2(vWeave.x*.052,(fract(vWeave.y)-.5)*.15);float odd=mod(floor(vWeave.y),2.),r=length(q),px=fwidth(vWeave.x)*.052+.0004,a=abs(vWeave.x);
     float line=min(abs(a-.86)*.052,abs(a-.7)*.052);
     float eye=min(abs(length(vec2(q.x,abs(q.y)+.026))-.04),abs(r-.009)),cross=min(max(abs(q.x),abs(q.y)-.045),max(abs(q.y-.012),abs(q.x)-.026));
     line=min(line,odd>.5?eye:cross);
     float thread=1.-smoothstep(.0022,.0022+px,line);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.46,.19)*(.6+.6*soot.a),thread*mix(.85,.3,smoothstep(.0012,.004,px))*float(gl_FrontFacing));
    }
    if(bone){
     // Burnt bone: black where it has cracked, pale only where it is worn.
     float crack=texture2D(ashen,vRest.xy*1.55+vRest.zx*1.1).g;seam=1.-smoothstep(.03,.17,crack);
     diffuseColor.rgb*=(.45+.8*soot.r)*(.3+.7*smoothstep(.0,.3,crack));
    }
    if(sort>8.5&&sort<9.5){float grit=texture2D(ashen,vWeave*.21).a,clod=texture2D(ashen,vWeave*.29).r;diffuseColor.rgb*=.25+.9*clod*clod+.7*grit*grit;ember=smoothstep(.86,1.,grit)*step(.5,clod)*.6;seam=(1.-smoothstep(.02,.16,texture2D(ashen,vRest.xz*.9+.2).g))*smoothstep(.42,.7,clod);}
    float cut=0.;
    if(sort>5.5&&sort<6.5){
     // Letters and marks cut into the front of the ring.
     float a=vWeave.y-2.5,k=fract(vWeave.x),n=mod(floor(vWeave.x),3.);
     cut=step(abs(a),.5)*(n<.5?step(abs(length(vec2((k-.5)*.8,a))-.22),.06):n<1.5?max(step(abs(k-.5),.07)*step(abs(a),.34),step(abs(a-.12),.07)*step(abs(k-.5),.26)):step(abs(abs(k-.5)-.2+a*.35),.06)*step(abs(a),.34));
     diffuseColor.rgb*=1.-.72*cut;diffuseColor.rgb*=.66+.5*soot.r;
    }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    // Besides the fine creases, broad folds that fall with the cloth.
    if(fabric){vec4 drape=texture2D(castCrease,vWeave*.17+.13);fold.rg=clamp(fold.rg+(drape.rg-.5)*1.7,0.,1.);diffuseColor.rgb*=(1.16-.62*drape.b)*(1.-.3*fold.b);}
    // Pale ash lies on everything that looks upwards.
    vec3 upward=normal*mat3(viewMatrix);
    float dust=crownwork?0.:smoothstep(.45,1.,upward.y+(soot.r-.5)*1.3)*(.35+.65*soot.a)*(sort>8.5?.3:sort<1.5?.25:.6)*float(gl_FrontFacing);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.28,.255),dust);`)
   // Old cloth and burnt bone do not shine like slate along their edges.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n if(fabric||sort>8.5&&sort<9.5)material.specularF90=.25;')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n if(!crownwork)reflectedLight.indirectSpecular*=fabric?.28:.5;')
   .replace('#include <opaque_fragment>',`
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);
    vec3 teal=vec3(.16,1.,.82);
    outgoingLight+=vec3(.035,.075,.08)*edge*(.45+.55*upward.y)*float(gl_FrontFacing);
    if(vTrim.y>.5){
     // Brass mirrors the vault: candles low down, cold light from above, the eye from within.
     vec3 mirrored=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);float rub=.55+.6*soot.r;
     vec3 seen=vec3(1.,.62,.27)*(exp(-pow((mirrored.y+.02)*3.6,2.))*1.05+.09)+vec3(.42,.62,.7)*pow(max(0.,mirrored.y),3.)*.75;
     outgoingLight=outgoingLight*.55+diffuseColor.rgb*seen*rub*(crownwork?1.15:.7);
     if(crownwork){vec2 hub=vRest.xy-vec2(0.,1.9);float within=smoothstep(.235,.19,length(hub));outgoingLight+=teal*diffuseColor.rgb*within*lamp*.7;}
    }
    float seamed=1.-smoothstep(.02,.13,texture2D(ashen,vRest.xy*.8+vRest.z*.5).g);
    // Burnt edges still glimmer, cracks open once he has formed anew.
    float breath=.65+.35*sin(drift*2.3+vRest.y*7.+vRest.x*5.);
    vec3 fire=mix(vec3(1.25,.36,.06),teal*.75,rage*.85);
    outgoingLight+=fire*(ember*1.15*breath+smoulder*smoulder*.5*(.35+.65*breath)+(sort>8.5?seam*.55*breath*breath:0.));
    outgoingLight+=mix(vec3(1.1,.3,.05),teal,max(rage,min(1.,sing)))*crackle*(rage*(1.1+.5*breath)+sing*.35+.05*breath*smoothstep(1.1,.3,vRest.y));
    // The glow climbs through the bones of the arm that is about to strike.
    if(bone){float arm=vRest.x<0.?heat.x:heat.y;outgoingLight+=mix(vec3(1.,.3,.05),teal,smoothstep(.0,.5,arm+rage))*seam*(.1*breath+1.25*arm)*smoothstep(.35,1.25,abs(vRest.x)+.35*arm);}
    outgoingLight+=teal*cut*sing*1.6;
    outgoingLight+=mix(vec3(1.,.2,.025),teal*.8,rage*.6)*(pow(crumble,7.)*.8+crumble*crumble*seamed*.5);
    if(vTrim.w>.01&&bone)outgoingLight+=teal*(vRest.x<0.?heat.x:heat.y)*(.35+edge);
    outgoingLight+=vec3(.9,.85,.62)*flash*(.12+edge*1.4+.5*diffuseColor.g);
    #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'aschewaechter';return m;
}

function buildFigure(){
 const c=new Cutter(),random=rnd(90817),j=(p,...a)=>c.joint(p,...a),root=c.bones[0];
 const hips=j(root,0,1.02,0,'hips'),spine=j(hips,0,1.2,0,'spine'),chest=j(spine,0,1.4,0,'chest'),neck=j(chest,0,1.56,0,'neck'),head=j(neck,0,1.9,.05,'head'),ring=j(head,0,1.9,.05,'ring'),heap=j(root,0,0,0,'heap');
 // Hanging cloth: every link swings behind the one above it.
 const chains=[],hang=(parent,points,o)=>{let last=parent;const links=[];for(let i=0;i<points.length-1;i++){last=j(last,...points[i],'cloth');links.push({bone:last,to:vec(...points[i+1]).sub(vec(...points[i])),...o,i})}chains.push(...links);return links.map(l=>l.bone)};
 const K=8,strands=Array.from({length:K},(_,i)=>{const a=(i+.5)/K*tau;return hang(hips,[1.02,.72,.42,.06].map(y=>[profile(y,1)*sin(a),y,profile(y,2)*cos(a)]),{stiff:46,damp:7.5,fall:.62,phase:i*1.7})});
 const arms=[1,-1].map(s=>{
  const clav=j(chest,s*.06,1.47,0,'clavicle'),upper=j(clav,s*.23,1.49,-.01,'upper'),fore=j(upper,s*.65,1.49,-.01,'fore'),hand=j(fore,s*1.13,1.49,-.01,'hand');
  return {s,clav,upper,fore,hand,L1:.42,L2:.48,sleeve:hang(fore,[[s*.8,1.4,-.01],[s*.85,1.18,-.01],[s*.88,.88,-.01]],{stiff:60,damp:8,own:.22,fall:1,phase:s})};
 });
 const ghosts=[1,-1].map(s=>{const upper=j(chest,s*.17,1.5,-.1,'ghost'),fore=j(upper,s*.59,1.5,-.1),hand=j(fore,s*1.07,1.5,-.1);return {s,upper,fore,hand,L1:.42,L2:.48,ghost:true}});
 const stoles=[1,-1].map(s=>hang(hips,[[s*.1,1.04,.2],[s*.1,.82,.25],[s*.1,.6,.27],[s*.1,s>0?.42:.56,.27]],{stiff:44,damp:6.5,fall:.8,phase:4+s}));
 const veil=hang(head,[[0,1.86,-.1],[0,1.64,-.19],[0,1.4,-.24],[0,1.12,-.27]],{stiff:70,damp:9,fall:.5,phase:2});

 // Ties a vertex to up to four bones: [[bone, weight], ...].
 const tie=(i,list)=>{
  list=list.filter(l=>l[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);const sum=list.reduce((n,l)=>n+l[1],0);
  for(let k=0;k<4;k++){c.skin[i*4+k]=list[k]?.[0].index??0;c.weights[i*4+k]=(list[k]?.[1]??0)/sum}
 };
 const torso=(x,y)=>{
  const [a,b,k]=y<1.2?[hips,spine,ramp(1.02,1.2,y)]:y<1.4?[spine,chest,ramp(1.2,1.4,y)]:[chest,neck,.7*ramp(1.5,1.64,y)],w=ramp(.1,.3,abs(x))*ramp(1.1,1.4,y)*.8;
  return [[a,(1-k)*(1-w)],[b,k*(1-w)],[arms[x>0?0:1].clav,w]];
 };
 const links=(chain,y,at)=>{const n=y>(at[1]+at[2])/2?0:1,k=1-ramp(at[n+1]-.09,at[n+1]+.09,y);return [[chain[n],1-k],[chain[n+1],k]]};
 const robe=(x,y,z)=>{
  if(y>1.04)return torso(x,y);
  const turn=(atan2(x,z)/tau+1)*K-.5,i=Math.floor(turn),f=ramp(0,1,turn-i),held=ramp(.86,1.04,y),at=[1.02,.72,.42];
  return [[hips,held],...links(strands[i%K],y,at).map(([b,w])=>[b,w*(1-f)*(1-held)]),...links(strands[(i+1)%K],y,at).map(([b,w])=>[b,w*f*(1-held)])];
 };
 // A piece of cloth, m rows down and n across. at(v,u) gives [x,y,z,tint,burnt].
 const sheet=(m,n,at,tone,bones,{closed=false,flip=false,uv}={})=>{
  const from=c.pos.length/3;let p;
  c.grid(m,n,(y,x)=>p=at(y/m,x/n),(y,x)=>burnt(typeof tone==='function'?tone(y/m,x/n):tone,p[4]||0),closed,!flip,(y,x)=>uv?uv(y/m,x/n,p):[atan2(p[0],p[2])*.8,p[1]*3.25]);
  for(let i=from;i<c.pos.length/3;i++)tie(i,bones(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2],i-from));
 };
 const pleat=(a,y)=>{const k=ramp(1.46,.8,y);return k*(1-2*abs(sin(4.5*a+1.4*sin(1.9*y+1)))**.7+.45*cos(5*a-1.2+y)+.25*cos(13*a+y*3))};

 // The under-robe: dark, deeply folded, its hem burnt to uneven points.
 const ends=a=>.2+.12*sin(a*4+1)+.07*sin(a*9+2)+.05*sin(a*14);
 sheet(12,42,(v,u)=>{
  const a=u*tau,y=mix(1.5,.04,v),f=pleat(a,y),k=.97+.15*f;
  return [profile(y,1)*k*sin(a)*.94,y,profile(y,2)*k*cos(a)*.94,.34+.66*ramp(-1,.7,f),ramp(ends(a)+.52,ends(a)+.1,y)*.97];
 },v=>blend(INK,SOOT,.5*v),robe,{closed:true});
 // The robe over it: open in front, split and ragged from the knees down.
 sheet(12,46,(v,u)=>{
  const a=mix(.4,tau-.34,u),lip=ramp(.1,0,min(u,1-u)),long=.5+.16*sin(a*3+.5)+.12*sin(a*8),y=mix(1.5,.2,v),f=pleat(a+.35,y),k=1.1+.17*f+.13*ramp(1.1,.4,y)+.06*lip;
  return [profile(y,1)*k*sin(a),y,profile(y,2)*k*cos(a)+.012*lip,.32+.72*ramp(-1,.7,f)+.3*lip,max(ramp(long+.3,long-.2,y),.015)*.93];
 },(v,u)=>blend(COAT,INK,.12+.4*ramp(.5,1,v)+.1*sin(u*31)),robe);
 // Strips that have come loose, some of the under-robe, some of the lining.
 for(let i=0;i<22;i++){
  const a0=(i+.4*random())/22*tau,top=1-.2*random(),end=.02+.46*random()**1.5,w=.06+.05*random(),out=[1.5,1.05,1.3,.75,1.4][i%5]+.2*random(),t=[INK,MOSS,SOOT,RUST,INK,COAT,SOOT,MOSS][i%8],lean=(random()-.5)*1.3;
  sheet(8,2,(v,u)=>{
   const y=mix(top,end,v),e=2*u-1,half=w*(1-.94*v**1.6)*(1+.28*sin(v*14+i*2))/max(.14,profile(y,1)),a=a0+lean*v*v*.6+e*half,k=mix(.92,1.2,ramp(0,.5,v))+(out-1.2)*v**1.6+.05*sin(v*7+i)-.06*e*e;
   return [profile(y,1)*k*sin(a),y,profile(y,2)*k*cos(a),.6+.45*(1-abs(e))+.14*sin(v*9+i),max(ramp(.55,1.2,v)*.6,abs(e)*.34*ramp(.1,.7,v))];
  },t,robe);
 }
 // Shoulder cape: the bones press through from below, the hem hangs in points.
 const cape=(x,y,z)=>{const X=abs(x),w=ramp(.17,.36,X)*.72;return [...torso(x,y).map(([b,k])=>[b,k*(1-w)]),[arms[x>0?0:1].upper,w]]};
 sheet(9,44,(v,u)=>{
  const a=u*tau,s=abs(sin(a)),side=s**1.5,f=ramp(.25,1,v)*(.55*cos(7*a+.8)+.45*cos(12*a+2)),k=1+.07*f,rx=mix(.1,.415,v**.8),rz=mix(.1,.215,v**.7);
  const points=.15*abs(sin(a*3.5+.4))**1.6+.05*sin(a*2+1),knob=side*ramp(.35,.55,v)*(1-ramp(.6,.8,v));
  return [rx*k*sin(a),1.585-.06*ramp(.1,1,cos(a))*(1-v)-.03*v-mix(.33,.19,side)*v**2-points*v*v*mix(1,.7,side)+.055*knob,rz*k*cos(a)-.01,.42+.62*ramp(-.8,.7,f)+.35*knob,max(.02,ramp(.7,1.04,v)*.62)];
 },(v,u)=>blend(TAN,COAT,.2+.5*ramp(.45,1,v)),cape,{closed:true});
 // A cowl wound round the neck in three slanting folds.
 sheet(7,30,(v,u)=>{
  const a=u*tau,front=ramp(-.2,1,cos(a)),f=sin(2*a+8.5*v+.6)+.45*sin(5*a-4*v),r=mix(.086,.2,v)*(1+.055*f);
  return [r*sin(a),1.6+.05*sin(min(1,v*1.2)*PI)-.05*v*v-.065*front*(.35+v)+.011*f,.012+r*.95*cos(a),.36+.42*ramp(-1.2,1.1,f)+.25*sin(v*PI),max(.018,ramp(.82,1.05,v)*.5)];
 },(v,u)=>blend(TAN,RUST,.3+.25*sin(u*tau*2+v*8.5)),torso,{closed:true});
 // The choirboy's collar: pale linen that stands open in a V below the ring.
 sheet(3,24,(v,u)=>{
  const a=mix(.2,tau-.2,u),front=ramp(.2,0,min(u,1-u)),r=mix(.07,.112+.03*front,v)+.008*sin(a*9)*v;
  return [r*sin(a),1.555-.03*front*(1-v)+(.085+.03*front+.014*sin(a*7))*v,.018+r*1.08*cos(a)+.012*front*v,.45+.5*v,ramp(.7,1.05,v)*(.5-.3*front)];
 },(v)=>blend(LINEN,TAN,.4*(1-v)),(x,y)=>[[neck,ramp(1.52,1.64,y)*.8+.1],[chest,.9-ramp(1.52,1.64,y)*.8]],{flip:true});
 // A torn veil falls from the ring down the back.
 sheet(8,10,(v,u)=>{
  const e=2*u-1,w=mix(.17,.25,v),y=mix(2.03,1.12,v)-.03*e*e;
  return [w*e*(1-.1*v),y,-.03-.16*ramp(0,.4,v)*(1-.55*e*e)-.09*v+.022*cos(e*9)*v+.05*e*e*(1-v),.6+.35*cos(e*9),max(.02,ramp(.55,1,v)*.7,ramp(.75,1,abs(e))*.4)];
 },blend(INK,SOOT,.4),(x,y)=>{const k=ramp(1.92,1.78,y);return [[head,1-k],...links(veil,y,[1.86,1.64,1.4]).map(([b,w])=>[b,w*k])]},{flip:true});

 // The stole: two bands of embroidered silk, one longer than the other.
 stoles.forEach((bones,n)=>{
  const s=n?-1:1,low=s>0?.4:.55,path=[[.05,1.55,-.13],[.095,1.625,-.05],[.115,1.615,.06],[.112,1.5,.15],[.104,1.33,.19],[.098,1.17,.2],[.098,1.02,.215],[.1,.86,.25],[.1,.7,.268],[.1,.55,.275],[.1,low,.275]];
  const at=v=>{const q=v*(path.length-1),i=min(path.length-2,Math.floor(q)),f=q-i;return [0,1,2].map(k=>mix(path[i][k],path[i+1][k],f))};
  let along=0,row=-1;const len=[0];for(let i=1;i<=20;i++)len.push(along+=Math.hypot(...at(i/20).map((q,k)=>q-at((i-1)/20)[k])));
  sheet(20,4,(v,u)=>{const p=at(v),e=2*u-1,w=.05+.008*v;return [s*p[0]+e*w,p[1]-(v<.35?.012*e*s:0),p[2]+.012*(1-e*e)*ramp(.1,.3,v)-(v<.25?.02*abs(e):0),.8+.25*(1-abs(e)),v>.93?.3*(v-.93)/.07:0]},
   v=>blend(SILK,RUST,.15+.2*sin(v*40)),(x,y,z)=>{const k=ramp(1.1,.96,y);if(y>1.04||z<0)return torso(x,y);const [[h,w0],...near]=robe(.04*sign(x)+x*.6,y,z).slice(0,3);return [[h,w0*(1-k*.3)],...near.map(([b,w])=>[b,w*.7]),...links(bones,y,[1.04,.82,.6]).map(([b,w])=>[b,w*k*.3])]},{uv:(v,u)=>[2*u-1,len[Math.round(v*20)]/.15]});
  c.bind(bones[2]);c.pipe([[s*.1-.056,low+.02,.283],[s*.1+.056,low+.02,.283]],.007,GILT,5);
  for(let i=0;i<7;i++){const x=s*.1+(i-3)*.017;c.pipe([[x,low+.02,.281,.006],[x+.004*sin(i*3),low-.045-.012*(i%3),.281,.002]],.005,i%2?GILT:SILK,4,false)}
 });

 // The sign of the choir on a chain, an eye in a circle. It swings by itself.
 {const [a,b]=hang(chest,[[0,1.4,.215],[0,1.27,.235],[0,1.14,.24]],{stiff:52,damp:4,fall:1,phase:7});
  c.bind(a);c.pipe(Array.from({length:8},(_,i)=>[0,1.47-.029*i,.2+.03*ramp(0,7,i),i%2?.0085:.0035]),.006,GILT,4,false);
  c.bind(b);c.pipe(Array.from({length:13},(_,i)=>[.036*sin(i/12*tau),1.215+.036*cos(i/12*tau),.24]),.0062,GILT,4,false);c.ball(0,1.215,.242,.024,.0125,.009,shade(0x2fd8bc,.7,.3,.1,0,.9),8,4)}

 // An arm: charred bones in a wide sleeve, long hands with jointed claws.
 const limb=arm=>{
  const {s,upper,fore,hand,ghost}=arm,y=ghost?1.5:1.49,z=ghost?-.1:-.01,x0=ghost?.17:.23,P=(x,dy=0,dz=0,...o)=>[s*(x0+x),y+dy,z+dz,...o];
  c.bind(upper);c.pipe([P(-.02,0,0,.03),P(.05,0,0,.021),P(.36,0,0,.018),P(.42,0,0,.032)],.02,CHAR,6);
  c.bind(fore);
  // Two bones with daylight between them, thick at the elbow and the wrist.
  c.pipe([P(.41,.012,0,.026),P(.5,.012,.012,.016),P(.66,.016,.022,.0125),P(.82,.008,.014,.0145),P(.9,.002,.006,.021)],.02,k=>blend(CHAR,BONE,[.3,.12,.35,.45,.7][k]),7);
  c.pipe([P(.43,-.012,-.008,.021),P(.6,-.018,-.02,.0115),P(.78,-.014,-.018,.011),P(.89,-.006,-.012,.018)],.02,k=>blend(CHAR,BONE,[.2,.1,.3,.6][k]),6);
  c.bind(hand);c.ball(s*(x0+.905),y,z,.027,.023,.031,blend(CHAR,BONE,.55),8,5);
  arm.fingers=[];
  for(let k=0;k<5;k++){
   const thumb=k===4,o=thumb?.052:(k-1.5)*.027,len=thumb?.1:[.118,.138,.132,.108][k],end=thumb?.13:[.2,.235,.225,.18][k],q=thumb?.955:1.01,side=thumb?.5:(k-1.5)*.1,drop=thumb?-.012:0;
   const F=(d,...r)=>P(q+d*(thumb?.86:1),drop*(1+d*6),o+d*side,...r);
   c.bind(hand);if(!thumb)c.pipe([P(.915,.004,o*.55,.013),P(.96,.008,o*.8,.0095),F(0,.0155)],.012,i=>blend(CHAR,BONE,[.4,.2,.7][i]),5);else c.pipe([P(.915,-.004,.02,.013),F(0,.0145)],.012,i=>blend(CHAR,BONE,i?.6:.3),5);
   const a=j(hand,...F(0)),b=j(a,...F(len));arm.fingers.push([a,b]);
   c.bind(a);c.pipe([F(-.004,.0145),F(len*.45,.0092),F(len*.86,.0098),F(len,.0138)],.01,i=>blend(CHAR,BONE,[.65,.15,.25,.75][i]),5);
   // The last joint runs out into a hooked claw.
   const hook=(d,h,r)=>{const p=F(len+d,r);p[1]-=h;return p};
   c.bind(b);c.pipe([hook(-.004,0,.0135),hook(end*.3,.0,.0092),hook(end*.38,.002,.0125),hook(end*.7,.013,.0085),hook(end,.045,.0007)],.01,i=>i<2?blend(CHAR,BONE,.6-.4*i):CLAW,6);
  }
  arm.tip=vec(s*(x0+1.01+.138+.235),y-.045,z-.02).sub(vec(s*(x0+1.01+.138),y,z-.0135));
  if(ghost)return;
  // The sleeve hangs from the forearm like a wing, pale at the cuff, black inside.
  const [d0,d1]=arm.sleeve;
  const wave=v=>cos(v*20+s*1.1),drop=v=>mix(.15,.6,v**1.15)*(1+(.3*abs(sin(v*8.4+s*.6))-.13)*ramp(.3,.6,v));
  sheet(13,22,(v,u)=>{
   const a=u*tau,t=cos(a),low=max(0,-t),x=mix(.14,1+.03*low+.03*sin(a*5),v),f=wave(v)*ramp(.1,.55,low)*ramp(.1,.4,v),g=sin(low*9-v*6)*ramp(.05,.4,low)*(1-low);
   return [s*x,1.49+(t>0?t*mix(.066,.058,v):t*drop(v)),-.01+sin(a)*mix(.08,.165,v**1.2)*(1-.62*low**1.5)*(1+.14*sin(a*6+v*5)*v+.2*g)+.034*f*v,.44+.26*sin(a*6+v*5)*v*(1-low)+.34*(1-low)+.25*ramp(.88,1,v)-.3*f+.22*g,max(ramp(.9,1.03,v)*.5,ramp(.62,1.02,low)*ramp(.3,.85,v)*.9,.018)];
  },(v,u)=>blend(blend(COAT,TAN,.6*ramp(.1,.8,v)),LINEN,.3*ramp(.9,.98,v)),(x,y)=>{
   const X=abs(x),k=ramp(.48,.82,X),m=ramp(.14,.34,X),d=ramp(1.43,1.22,y)*ramp(.4,.72,X),e=ramp(1.24,1.06,y);
   return [[arm.clav,(1-m)*(1-d)],[upper,m*(1-k)*(1-d)],[fore,m*k*(1-d)],[d0,d*(1-e)],[d1,d*e]];
  },{closed:true,flip:s>0,uv:(v,u,p)=>[abs(p[0])*3.25,p[1]*3.25+p[2]*2]});
  // Rags on the hem of the sleeve, each burnt to a point.
  for(let i=0;i<4;i++){const v0=.5+.15*i,x=mix(.14,1,v0),top=1.5-drop(v0)*.86,long=[.2,.3,.24,.34][i],z=(i%2?1:-1)*.022;
   sheet(4,2,(v,u)=>{const e=2*u-1,w=.05*(1-.85*v**1.4);return [s*(x+e*w+.03*v*sin(i*2+v*4)),top-long*v,-.01+z*(1+v)+.012*sin(v*7+i),.5+.4*(1-abs(e)),max(ramp(.35,1.1,v)*.75,abs(e)*.3*v)]},[COAT,INK,TAN,SOOT][i],()=>[[d0,.25],[d1,.75]]);}
 };
 arms.forEach(limb);
 // Collar bones and the charred spine that carries the ring.
 c.bind(chest);for(const s of [1,-1])c.pipe([[s*.012,1.515,.085,.014],[s*.08,1.535,.09,.0095],[s*.17,1.535,.05,.011],[s*.22,1.5,0,.02]],.012,blend(CHAR,BONE,.45),6);
 c.bind(neck);for(let i=0;i<6;i++){const y=1.53+i*.028,z=.0+.004*i;c.ball(0,y,z,.036,.0155,.034,blend(CHAR,BONE,.18+.1*(i%2)),8,4);for(const s of [1,-1])c.pipe([[s*.02,y,z-.01,.009],[s*.064,y-.008,z-.03,.003]],.008,CHAR,4)}

 // The monstrance: a dark lens, ribs behind it, an engraved ring with rays.
 const bare=c.indices.length,hy=1.9,hz=.05;c.bind(head);
 c.grid(5,28,(m,n,u,v)=>[.212*v*sin(u*tau),hy+.212*v*cos(u*tau),hz+.068*(1-v*v)-.005,.5+.5*v],GLASS,true,true);
 c.grid(4,24,(m,n,u,v)=>[.212*v*sin(u*tau),hy+.212*v*cos(u*tau),hz-.012-.125*Math.sqrt(1-v*v*.98),.8],{...blend(CHAR,GLASS,.4),surface:GLASS.surface},true,false);
 for(let i=0;i<8;i++){const a=i*tau/8;c.pipe([0,.3,.6,.85,1].map(v=>[.215*v*sin(a),hy+.215*v*cos(a),hz-.02-.127*Math.sqrt(1-v*v*.98),.0085-.002*v]),.008,shade(0x8a5a2f,.8,.42,.6,1),4,false)}
 c.ball(0,hy,hz-.15,.03,.03,.018,ENGRAVED,8,4);
 c.pipe(Array.from({length:37},(_,i)=>[.196*sin(i/36*tau),hy+.196*cos(i/36*tau),hz+.021]),.0055,GILT,5,false);
 c.bind(ring);
 const section=[[.207,-.022],[.207,.022],[.215,.036],[.249,.036],[.259,.024],[.259,-.024],[.249,-.036],[.215,-.036]];
 c.weld=true;c.grid(60,8,(m,n)=>{const a=m/60*tau,[r,z]=section[n%8];return [r*sin(a),hy+r*cos(a),hz+z,n===3||n===2?1.1:.85]},ENGRAVED,false,true,(m,n)=>[m/60*36,n]);c.weld=false;
 for(let i=0;i<8;i++){
  const a=i*tau/8,len=[.2,.075,.155,.075,.12,.075,.155,.075][i],k=i%2?.7:1,R=(r,w)=>[r*sin(a),hy+r*cos(a),hz,w*k];
  c.pipe([R(.25,.02),R(.268,.024),R(.281,.011),R(.255+len*.42,.0155),R(.25+len,.0012)],.01,i%2?ENGRAVED:n=>n>2?GILT:ENGRAVED,6);
 }

 // What is left of him: a low heap with a charred sheet of music on it.
 const whole=c.indices.length;
 c.bind(heap);const lump=a=>1+.14*sin(a*3+1)+.09*sin(a*5+2)+.06*sin(a*11);
 c.grid(7,30,(m,n,u,v)=>{const a=u*tau,r=.64*v*lump(a);return [r*sin(a),.25*(1-v*v)**1.7*(1+.2*sin(a*3+v*7)*v)+.045*(1-v)*v*4*sin(a*7+v*13)*sin(a*2+v*5)+.004,r*cos(a)*.86,.5+.35*(1-v)+.3*sin(a*7+v*13)]},(m,n)=>burnt(blend(ASH,n*7%3===0?MOSS:SOOT,.12+(n*7+m*5)%5*.12),ramp(4.2,7,m)*.8),true,true);
 for(let i=0;i<9;i++){const a=i*2.4,r=.14+.042*i;c.ball(r*sin(a),.15-.017*i,r*cos(a)*.86,.03+.012*(i%3),.02,.034,blend(ASH,CHAR,.3*(i%3)),6,4)}
 // One hand still reaches out of it.
 for(let k=0;k<5;k++){const o=k-2,q=(d,h,w)=>[-.29+.034*o+d*(-.4+.17*o),h+.055-.25*max(0,d),.31+d*(1-.05*o*o),w],l=k===4?.72:1;
  c.pipe([q(-.06,.1,.014),q(.05,.135,.0125),q(.075,.13,.0145),q(.075+.1*l,.095,.0095),q(.09+.1*l,.085,.0125),q(.1+.155*l,.03,.001)],.01,i=>({...blend(CHAR,BONE,[.1,.3,.7,.3,.75,.9][i]),surface:PAPER.surface}),5)}
 sheet(5,4,(v,u)=>{const e=2*u-1;return [-.1+.085*e+.05*v,.15+.12*v+.02*e*e,.24-.2*v+.03*e,1-.3*v,max(ramp(.7,1,abs(e))*.4,ramp(.72,1,v)*.5,ramp(.3,0,v)*.3)]},PAPER,()=>[[heap,1]],{uv:(v,u)=>[u*1.2,v*3]});

 const solid=c.indices.length;ghosts.forEach(limb);
 const mesh=c.finish(),geo=mesh.geometry,index=geo.index.array;
 // The ghostly arms share every vertex buffer and only have their own index.
 const extra=new T.BufferGeometry();for(const k in geo.attributes)extra.setAttribute(k,geo.attributes[k]);
 extra.setIndex(Array.from(index.subarray(solid)));geo.setIndex(Array.from(index.subarray(0,solid)));
 return {mesh,extra,arms,ghosts,chains,bare,whole,solid,bones:{hips,spine,chest,neck,head,ring,heap}};
}

// Eye, glow and halo in one additive mesh that sits in the head. part 0 the
// eye on the lens, 1 the glow that faces the camera, 2 the ring of sound.
function lightMesh(u){
 const pos=[],info=[],index=[];
 const grid=(m,n,fn,part)=>{const from=pos.length/3;for(let a=0;a<=m;a++)for(let b=0;b<=n;b++){const [x,y,z,s,t]=fn(a/m,b/n);pos.push(x,y,z);info.push(s,t,part)}for(let a=0;a<m;a++)for(let b=0;b<n;b++){const i=from+a*(n+1)+b;index.push(i,i+1,i+n+2,i,i+n+2,i+n+1)}};
 grid(6,24,(v,q)=>{const a=q*tau,r=.198*v;return [r*sin(a),r*cos(a),.0695*(1-(r/.212)**2),r/.198*sin(a),r/.198*cos(a)]},0);
 grid(1,1,(v,q)=>[0,0,.09,2*q-1,2*v-1],1);
 grid(2,72,(v,q)=>[0,0,-.06,q,v],2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('info',new T.Float32BufferAttribute(info,3));g.setIndex(index);
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 info;varying vec3 v;uniform float halo,power,beat,rage;
   void main(){v=info;vec3 p=position;vec4 mv;
    if(info.z>1.5){
     float r=mix(.42,1.2,info.y)*max(halo*(.8+.2*halo)*(1.+.12*beat),rage*.6),a=info.x*6.283185;
     p+=vec3(sin(a),cos(a),0.)*r;mv=modelViewMatrix*vec4(p,1.);
    }else{mv=modelViewMatrix*vec4(p,1.);if(info.z>.5){mv.xy+=info.xy*(.62+.08*power);mv.xyz*=.968;}}
    gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 v;uniform float open,power,halo,beat,rage,drift;uniform vec2 gaze;uniform sampler2D ashen;
   float near(float d,float w){return 1.-smoothstep(w,w+fwidth(d)*1.5,abs(d));}
   void main(){vec3 teal=vec3(.1,.86,.7),c=vec3(0.);
    if(v.z<.5){
     // An almond that opens and narrows, a round iris in it, a slit that never blinks.
     vec2 q=v.xy;float x=q.x/.86,lid=open*(q.y>0.?.44:.54)*max(0.,1.-x*x),in_=(1.-smoothstep(-.05,.02,abs(q.y)-lid))*smoothstep(1.,.96,abs(x));
     vec2 g=q-gaze*.2;float r=length(g),rays=.7+.6*texture2D(ashen,vec2(atan(g.x,g.y)*.9,r*.3)).b;
     c=teal*(.16+.4*smoothstep(.7,.1,r))*in_;
     c+=vec3(.12,1.,.8)*rays*smoothstep(.37,.29,r)*in_*.8;
     c+=vec3(.7,1.,.92)*smoothstep(.2,.05,r)*in_*.9;
     float slit=smoothstep(.0,.035,abs(g.x)-.055*(1.-smoothstep(.0,.27,abs(g.y)))*(.55+.6*open));
     c*=mix(1.,slit,smoothstep(.3,.24,abs(g.y))*.96);
     c+=teal*.045*smoothstep(1.,.3,length(q))*(.4+power);                      // light in the glass
     c+=teal*.5*exp(-length(vec2(max(0.,abs(x)-1.),abs(q.y)-lid))*30.)*(.4+.6*power); // the rim of the lids, round at the corners
     c*=power;
    }else if(v.z<1.5){
     float d=max(0.,1.-length(v.xy));c=teal*d*d*sqrt(d+.02)*.22*min(power,1.4+.3*power)*(.35+.65*min(1.,open))*mix(.2,1.,smoothstep(.74,.56,d));
    }else{
     // Broken like the ring in the old picture: two lines, eight rays, crosses at the main points.
     float R=mix(.42,1.2,v.y),live=max(halo,rage*.42),turn=v.x*8.+drift*(.12+.25*halo),k=(fract(turn)-.5),arc=k*R*.785,cell=floor(turn),main=mod(cell,2.);
     float gap=smoothstep(.2,.42,texture2D(ashen,vec2(v.x*2.-drift*.01,.37)).r);
     float w=.007+.006*beat;
     float line=near(R-.76,w)*gap+.7*near(R-.68,w*.5)*(1.-gap*.5)+.4*near(R-.6-.02*sin(turn*25.13),w*.4)*halo;
     line+=near(arc,.006)*step(abs(R-.78),.13)*(.8+.5*main)+main*(near(R-.99,.007)*step(abs(arc),.055)+near(arc,.007)*step(abs(R-.99),.075));
     line+=(1.-main)*near(length(vec2(arc,R-.95))-.028,.005);
     // Every beat sends a ripple outwards.
     float wave=exp(-abs(R-.6-.5*(1.-beat))*22.)*beat;
     float haze=exp(-abs(R-.74)*(9.-3.*beat))*.16;
     c=(vec3(.12,.85,.7)*line*(.5+1.3*beat)+teal*(haze*(.6+1.6*beat)+wave*.5))*live*smoothstep(1.2,1.08,R)*smoothstep(.42,.5,R);
    }
    gl_FragColor=vec4(c,1.);}`});
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=4;return mesh;
}
// Only outlines and joints of the second pair of arms can be seen.
const ghostMaterial=u=>new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`#include <common>
  #include <skinning_pars_vertex>
  varying vec3 vN,vV,vRest;void main(){
   #include <beginnormal_vertex>
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   #include <skinning_vertex>
   vec4 mv=modelViewMatrix*vec4(transformed,1.);vRest=position;vN=normalMatrix*objectNormal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vN,vV,vRest;uniform float rage,drift,power;uniform sampler2D ashen;void main(){
   float e=1.-abs(dot(normalize(vN),normalize(vV))),n=texture2D(ashen,vRest.xy*.7+vec2(-.04,.02)*drift).r,x=abs(vRest.x);
   gl_FragColor=vec4(vec3(.1,.8,.66)*(.12+e*e*1.3)*smoothstep(.2,.75,n+.35*smoothstep(.9,1.4,x))*smoothstep(.25,.75,x)*rage*(.55+.35*power),1.);}`});
// Flakes and sparks: opaque ash and additive light in one draw call.
const flakeMaterial=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec4 look;varying vec4 v;void main(){v=look;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(look.x*projectionMatrix[1][1]*390./max(.6,-p.z),1.2,72.);}`,
 fragmentShader:`varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;
  if(v.z>.5){float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(mix(vec3(.12,1.1,.9),vec3(1.3,.5,.14),v.z-1.)*v.y*(d*d*d*1.1+smoothstep(.75,.95,d)),0.);}
  else{float c=cos(v.w),s=sin(v.w);q=mat2(c,s,-s,c)*q;q.y*=1.5+.8*sin(v.w*2.3);float d=max(abs(q.x)+.35*abs(q.y),abs(q.y)+.2*q.x);if(d>.9)discard;
   gl_FragColor=vec4(mix(vec3(.05,.06,.065),vec3(.3,.33,.32),fract(v.w*3.7))*v.y,v.y);}}`});
function flakePoints(count){
 const g=new T.BufferGeometry(),place=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage),look=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',place);g.setAttribute('look',look);
 const points=new T.Points(g,flakeMaterial());points.frustumCulled=false;points.renderOrder=3;
 return {points,place,look,done(){place.needsUpdate=look.needsUpdate=true}};
}

// Poses. body: y, x, z of the hips, pitch, yaw, roll, bend of the chest, pitch
// of the head against the world, its tilt. A hand: wrist, side the elbow points
// to, way the fingers point, way the palm looks, curl, spread. All in metres
// from the hem, written for his left arm. flip() turns it into the right one.
const flip=a=>a.map((v,i)=>i<12&&i%3===0?-v:v),pose=(body,left,right)=>[...body,...left,...right],mirror=p=>[p[0],-p[1],p[2],p[3],-p[4],-p[5],p[6],p[7],-p[8],...flip(p.slice(23)),...flip(p.slice(9,23))];
const IDLE=pose([0,0,0,.07,.06,0,.1,.1,.03],[.46,.95,.3, .3,-.1,-1, .3,-.8,.45, -.5,-.3,-.7, .42,.16],flip([.49,1.05,.36, .35,-.15,-1, .3,-.5,.8, -.3,-.8,-.4, .5,.2]));
const POSES={
 // Right arm high and wide, the body leans away from it. The blow falls across to his left.
 claw:{wind:pose([.1,.07,-.2,-.26,-.5,-.17,-.12,.06,-.1],[.4,1.2,.42, .8,-.5,-.2, -.1,.15,1, -.2,-.9,.2, .45,.14],flip([.8,2.2,-.2, .4,-.3,-.8, .5,.85,.15, -.25,-.1,1, .2,.36])),
  strike:pose([-.12,-.05,.8,.42,.5,.14,.12,.12,.1],[.55,1.15,-.05, .7,-.2,-.7, .5,-.5,-.6, 0,-.5,-.8, .5,.2],flip([-.12,1.08,1.85, .8,.3,-.1, -.3,-.35,.9, -.75,-.55,-.1, .3,.26])),
  after:pose([-.16,-.03,.5,.46,.72,.16,.16,.16,.12],[.6,1.2,-.15, .7,-.2,-.7, .5,-.5,-.6, 0,-.5,-.8, .5,.2],flip([-.62,.72,1, .6,.5,.2, -.75,-.5,.4, -.5,-.6,-.6, .45,.16])),arc:[0,0,0,-.4,.3,.25],ready:.72,hand:1},
 // Both arms rise, the crown tips back. The arms stay up between the beats.
 chorus:{wind:pose([.2,0,-.05,-.1,0,0,-.16,-.34,0],[.76,1.93,.14, .5,-.8,-.4, .5,.8,.3, -.35,.45,.85, .16,.34],flip([.76,1.93,.14, .5,-.8,-.4, .5,.8,.3, -.35,.45,.85, .16,.34])),
  strike:pose([.1,0,.06,.02,0,0,-.2,-.2,0],[.88,1.72,.34, .5,-.8,-.4, .75,.35,.6, -.2,.4,.9, .06,.44],flip([.88,1.72,.34, .5,-.8,-.4, .75,.35,.6, -.2,.4,.9, .06,.44])),hold:true,ready:.7,hand:1},
 // Both claws together above the crown, then straight down in front.
 delay:{wind:pose([.14,0,-.16,-.24,0,0,-.14,.24,0],[.075,2.5,.0, .95,.1,.1, .12,1,.1, -.35,-.1,.95, .34,.26],flip([.075,2.5,.0, .95,.1,.1, .12,1,.1, -.35,-.1,.95, .34,.26])),
  strike:pose([-.34,0,.8,.66,0,0,.3,.5,0],[.17,.72,1.72, .9,.3,-.1, -.05,-.6,.8, -.15,-.85,-.5, .28,.2],flip([.17,.72,1.72, .9,.3,-.1, -.05,-.6,.8, -.15,-.85,-.5, .28,.2])),
  after:pose([-.46,0,.6,.74,0,0,.42,.62,0],[.26,.2,1.32, .9,.3,-.1, .1,-.45,.9, -.1,-.95,-.3, .3,.26],flip([.26,.2,1.32, .9,.3,-.1, .1,-.45,.9, -.1,-.95,-.3, .3,.26])),arc:[0,.45,.4,0,.45,.4],ready:.34,hand:2},
 // One level sweep from his left. The second voice is its mirror image.
 double:{wind:pose([-.16,.1,-.12,.12,.8,.12,0,.1,.24],[1.05,1.3,-.16, .2,-.9,-.3, .9,.12,.3, -.1,.05,1, .2,.3],flip([-.16,1.24,.42, .8,-.5,.1, -.6,.35,.6, -.2,-.3,-.9, .55,.12])),
  strike:pose([-.14,-.04,.74,.26,-.42,-.06,.08,.12,-.12],[-.14,1.2,1.62, .9,.1,-.1, -.45,-.05,.9, -.95,-.1,-.3, .26,.28],flip([.42,1.1,.1, .8,-.3,-.5, .3,-.5,.8, -.3,-.6,-.7, .5,.18])),
  after:pose([-.14,-.08,.42,.24,-.74,-.08,.1,.12,-.16],[-.66,1.12,.94, .5,.3,.6, -.9,-.1,.2, -.3,-.1,-.95, .4,.18],flip([.6,1.2,-.1, .8,-.3,-.5, .5,-.4,.7, -.3,-.6,-.7, .4,.2])),arc:[.4,.02,.35,0,0,0],ready:.8,hand:0}
};
const STAGGER=pose([-.36,.05,.1,.52,.1,.1,.34,1.02,.3],[.32,.36,.62, .8,.2,-.5, .05,-1,.12, -.2,-.1,-.9, .2,.08],flip([.36,.44,.5, .8,.2,-.5, .1,-1,.05, -.2,-.1,-.9, .16,.08]));
// What held him together lets go: crown thrown back, arms wide, for a moment.
const ARCH=pose([.16,0,-.12,-.3,0,-.05,-.36,-.62,.1],[.92,1.5,-.12, .5,-.7,-.4, .8,.45,-.1, -.2,.5,.85, .05,.46],flip([.86,1.72,-.06, .5,-.7,-.4, .7,.65,-.1, -.2,.5,.85, .05,.46]));
const DOWN=pose([-.76,0,.02,.7,.12,.05,.66,1.25,.2],[.42,.08,.5, .7,-.25,-.6, -.1,-.4,.9, -.1,-.9,-.3, .6,.05],flip([.36,.08,.62, .7,-.25,-.6, .1,-.4,.9, -.1,-.9,-.3, .6,.05]));
// Salt in the eye: he turns away and holds both hands before it.
const SHIELD=pose([-.14,.05,-.16,.1,.55,.14,.14,.3,.24],[.1,1.74,.5, .9,-.2,-.1, -.5,.8,.15, -.1,.2,1, .3,.3],flip([.14,1.94,.42, .95,-.1,-.2, -.4,.88,.1, -.1,.2,1, .35,.34]));
const RISEN=pose([.12,0,0,-.1,0,0,-.1,-.12,0],[.72,1.3,.2, .5,-.8,-.4, .8,-.1,.5, -.2,.8,.5, .2,.3],flip([.72,1.3,.2, .5,-.8,-.4, .8,-.1,.5, -.2,.8,.5, .2,.3]));
const HAUNT=[.86,1.74,-.24, .1,.9,-.5, .5,-.5,.75, -.4,-.8,.1, .55,.26];

export function createWarden(){
 const ashen=ashTexture(),val=v=>({value:v}),u={ashen:val(ashen),drift:val(0),rage:val(0),sing:val(0),flash:val(0),heat:val(new T.Vector2()),gone:val(new T.Vector2(-9,9)),open:val(.6),power:val(1),lamp:val(1),gaze:val(new T.Vector2()),halo:val(0),beat:val(0)};
 const {mesh,extra,arms,ghosts,chains,bare,whole,solid,bones:{hips,spine,chest,neck,head,ring,heap}}=buildFigure();
 mesh.material=robeMaterial(mesh.material,u);mesh.boundingSphere=new T.Sphere(vec(0,1.1,.3),2.7);
 const group=new T.Group();group.name='Aschewächter';group.add(mesh);
 const light=lightMesh(u);head.add(light);
 const spirit=new T.SkinnedMesh(extra,ghostMaterial(u));spirit.frustumCulled=false;spirit.renderOrder=3;spirit.visible=false;mesh.add(spirit);spirit.bind(mesh.skeleton,mesh.bindMatrix);
 // The flakes he forms from and falls into start on his own surface.
 const N=240,flakes=flakePoints(N),seed=rnd(5511),pos=mesh.geometry.attributes.position,skins=mesh.geometry.attributes.skinIndex,own=mesh.geometry.index;group.add(flakes.points);
 const bits=Array.from({length:N},()=>{let i;do i=own.getX(Math.floor(seed()*own.count));while(skins.getX(i)===heap.index||skins.getX(i)===head.index||skins.getX(i)===ring.index);return {i,y:pos.getY(i),a:seed()*tau,r:seed(),k:seed(),h:seed()}});
 const weapon=new T.Object3D(),weaponTip=new T.Object3D(),eye=new T.Object3D();group.add(weapon,weaponTip);eye.position.set(0,0,.09);head.add(eye);

 const M=IDLE.length,cur=IDLE.slice(),goal=IDLE.slice(),haunt=[HAUNT.slice(),HAUNT.slice()];
 const toRoot=new T.Matrix4(),m4=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),S=vec(),D=vec(),Q=vec(),E=vec(),ex=vec(),ey=vec(),ez=vec();
 const spring=(s,goal,stiff,damp,dt)=>{if(!dt){s.x=goal;s.v=0;return goal}for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((goal-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}return s.x};
 const jolt={x:0,v:0},sag={x:0,v:0},thud={x:0,v:0},squall={k:0,out:0,to:vec()},seat=head.position.clone(),way={known:false,x:0,z:0,yaw:0,ahead:0,side:0,turn:0};
 // No joint flips from one picture to the next, whatever the pose asks for.
 const turn=(b,q,step)=>step?b.quaternion.rotateTowards(q,step):b.quaternion.copy(q);
 // Cloth hangs in the world, not on the body: it stays behind and swings after.
 for(const l of chains){l.len=l.to.length();l.dir=l.to.clone().normalize();l.p=vec();l.v=vec()}
 function sway(dt,time){
  for(const l of chains){
   const b=l.bone;b.parent.updateWorldMatrix(false,false);
   m4.copy(b.parent.matrixWorld);S.copy(b.position).applyMatrix4(m4);q0.setFromRotationMatrix(m4);
   D.copy(l.dir).applyQuaternion(q0).multiplyScalar(l.own??1);D.y-=l.fall*(1+.3*l.i)*(1-.42*crown);if(crown>.02){D.x+=.2*crown*sin(time*8.5+l.phase*2.3+l.i);D.z+=.2*crown*cos(time*7.3+l.phase*1.9+l.i)}
   // A slow breath of air through the crypt.
   D.x+=.08+.09*sin(time*1.3+l.phase+l.i*.9);D.z+=.07*sin(time*1.05+l.phase*1.7+l.i*.8)-.05;
   Q.copy(S).addScaledVector(D.normalize(),l.len);
   // A hit blows it back, a blow that lands blows it outwards.
   if(dt&&(squall.k||squall.out)){E.copy(squall.to).multiplyScalar(squall.k*(.55+.4*l.i)*(.75+.35*sin(l.phase*7.3+blows*2.1)));if(squall.out){const x=S.x-group.position.x,z=S.z-group.position.z,d=Math.hypot(x,z)||1,k=squall.out*(.4+.45*l.i);E.x+=x/d*k;E.z+=z/d*k;E.y+=.45*k}l.v.add(E)}
   if(!dt||l.p.distanceToSquared(Q)>1.4){l.p.copy(Q);l.v.set(0,0,0)}
   else for(let n=Math.ceil(dt/.012),h=dt/n;n--;){
    E.subVectors(Q,l.p).multiplyScalar(l.stiff).addScaledVector(l.v,-l.damp);l.v.addScaledVector(E,h);l.p.addScaledVector(l.v,h);
    D.subVectors(l.p,S);const d=D.length()||1;D.divideScalar(d);l.p.copy(S).addScaledVector(D,l.len);l.v.addScaledVector(D,-l.v.dot(D));
   }
   // The hem settles on the floor and spreads.
   D.subVectors(l.p,S);const low=.03+.02*(l.i%2);
   if(l.p.y<low&&S.y>low){D.y=low-S.y;const flat=Math.hypot(D.x,D.z)||1e-3,out=Math.sqrt(max(1e-4,l.len*l.len-D.y*D.y));D.x*=out/flat;D.z*=out/flat;l.p.copy(S).add(D)}
   D.normalize().applyQuaternion(q0.invert());turn(b,q1.setFromUnitVectors(l.dir,D),dt?dt*20:0);b.updateMatrixWorld(false);
  }
  squall.k=squall.out=0;
 }
 // The crown is brass and does not burn. It falls out of the robe into the ash,
 // rocks once and lies there, and it is the first thing to rise again.
 const RESTING=vec(.17,.235,.17),LAID=new T.Quaternion().setFromEuler(new T.Euler(-1.02,.3,.5,'YXZ')),tip=new T.Quaternion(),AXIS=vec(1,0,.35).normalize();
 function drop(kind,wind,ash){
  head.position.copy(seat);const fall=kind==='down'?clamp((ash-.1)/.24):0,lie=kind==='down'?fall:kind==='rise'?1-ramp(.04,.62,wind):0;if(lie<=0)return;
  const after=max(0,ash-.34),rock=kind==='down'&&fall>=1?Math.exp(-after*11):0;
  m4.multiplyMatrices(toRoot,neck.matrixWorld);q0.setFromRotationMatrix(m4);S.copy(seat).applyMatrix4(m4);q1.copy(q0).multiply(head.quaternion);
  // Falling it speeds up, rising it floats.
  const k=kind==='down'?fall*fall:lie;D.set(mix(S.x,RESTING.x,lie),mix(S.y,RESTING.y,k)+.09*rock*abs(sin(after*30)),mix(S.z,RESTING.z,lie));
  tip.setFromAxisAngle(AXIS,.34*rock*sin(after*34));q2.copy(LAID).premultiply(tip);q1.slerp(q2,kind==='down'?fall:lie*lie);
  head.position.copy(D.applyMatrix4(m4.invert()));head.quaternion.copy(q0.invert().multiply(q1));
 }
 // Axes for a bone that points along d with its underside towards p.
 function frame(s,d,p,out){ex.copy(d).multiplyScalar(s);ey.copy(p).addScaledVector(d,-p.dot(d));if(ey.lengthSq()<1e-6)ey.set(0,-1,.01);ey.normalize().negate();ez.crossVectors(ex,ey);return out.setFromRotationMatrix(m4.makeBasis(ex,ey,ez))}
 function reach(a,o,at,time,tremble,step){
  const {s,upper,fore,hand,L1,L2}=a,g=i=>o[at+i];
  if(a.clav){const up=ramp(1.25,2.3,g(1)),out=ramp(.5,1.6,g(2));a.clav.rotation.set(0,-s*.34*out,s*.42*up);a.clav.updateWorldMatrix(false,false)}
  m4.multiplyMatrices(toRoot,upper.parent.matrixWorld);S.copy(upper.position).applyMatrix4(m4);q0.setFromRotationMatrix(m4).invert();
  D.set(g(0),g(1),g(2)).sub(S);const far=D.length(),R=clamp(far,.14,L1+L2-.004);D.divideScalar(far||1);
  Q.set(g(3),g(4),g(5)).addScaledVector(D,-(Q.dot(D)));if(Q.lengthSq()<1e-6)Q.set(0,-1,0);Q.normalize();
  const ca=clamp((L1*L1+R*R-L2*L2)/(2*L1*R),-1,1),sa=Math.sqrt(1-ca*ca);
  E.copy(D).multiplyScalar(ca).addScaledVector(Q,sa);const fx=(D.x*R-E.x*L1)/L2,fy=(D.y*R-E.y*L1)/L2,fz=(D.z*R-E.z*L1)/L2;
  frame(s,E,Q,q1);turn(upper,q0.multiply(q1),step);
  E.set(fx,fy,fz);frame(s,E,Q,q2);turn(fore,q1.invert().multiply(q2),step);
  D.set(g(6),g(7),g(8)).normalize();Q.set(g(9),g(10),g(11));frame(s,D,Q,q1);turn(hand,q2.invert().multiply(q1),step);
  // The fingers never rest completely.
  const curl=g(12),wide=g(13);
  a.fingers.forEach(([f,t],k)=>{
   const thumb=k===4,live=.05*sin(time*1.7+k*1.1+s)+tremble*sin(time*47+k*2.1);
   f.rotation.set(0,thumb?-s*(.25+wide):-s*wide*(k-1.5),-s*(curl*(thumb?.5:.7+.1*k)+live),'YXZ');t.rotation.z=-s*(curl*1.35+.12+live);
  });
 }
 function feel(dt){
  const r=group.position,yaw=group.rotation.y,dx=r.x-way.x,dz=r.z-way.z,spun=atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){
   const k=1-Math.exp(-dt*6);way.ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.turn=mix(way.turn,clamp(spun/dt,-5,5),k);
  }else way.ahead=way.side=way.turn=0;
  way.known=true;way.x=r.x;way.z=r.z;way.yaw=yaw;
 }
 // Where the present blow stands: winding up, falling, or already spent. A
 // strike that only fades still belongs to the beat before this one.
 const act={kind:'',beat:0,last:0,wind:0,t:0,hit:false,spent:false,landed:false,from:null},weight={claw:1.5,double:1.05,delay:2.9,chorus:.8};
 const sides=[POSES.double,{...POSES.double,wind:mirror(POSES.double.wind),strike:mirror(POSES.double.strike),after:mirror(POSES.double.after),arc:[0,0,0,-.4,.02,.35],hand:1}];
 const blow=(kind,beat)=>kind==='double'?sides[beat%2]:POSES[kind];
 let dying=false,gone=0,struck=0,blows=0,spin=0,wheel=0,lid=.6,blaze=1,crown=0,shine=0,flash=0,hot=[0,0],puff=9,anger=0,holding=1;
 function update(dt,o={}){
  const {kind='',wind=0,strike=0,beat=0,time=0,look=0,hurt=0,rage=0,ash=0}=o;dt=clamp(dt,0,.1);feel(dt);
  if(kind!==act.kind||beat!==act.beat){
   const was=act.kind===kind&&beat>act.beat?blow(kind,act.beat):null;
   Object.assign(act,{from:was?was.after||was.wind:null,last:act.kind===kind?strike:0,kind,beat,hit:false,spent:false,landed:false});
  }
  if(strike>act.last+.002&&strike>.02){if(!act.hit||act.spent)act.t=0;act.hit=true;act.spent=false}else if(act.hit&&strike<act.last-.002)act.spent=true;else if(act.spent&&strike<.02&&wind>act.wind+.002)Object.assign(act,{hit:false,spent:false,landed:false,from:null});act.last=strike;act.wind=wind;
  // The whole weight arrives with the hand: he sinks into the blow and swings back up.
  if(dt&&act.hit&&!act.landed&&strike>.82&&weight[kind]){act.landed=true;thud.v-=weight[kind];squall.out=weight[kind]*(kind==='chorus'?1.5:.7)}
  const p=blow(kind,beat),set=(a,b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(a[i],b[i],k)},add=(b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(goal[i],b[i],k)};
  let rate=6,charge=0,tremble=0,stage=0;
  if(p){
   const base=act.from||IDLE,after=p.after||p.strike,ready=p.hold&&beat?1:ramp(0,p.ready,wind);stage=ready;
   if(act.spent){set(IDLE,after,p.hold?beat<3?1:ramp(0,.9,wind):max(strike,ramp(0,.8,wind)));add(p.strike,strike*(p.hold?.8:.25));rate=p.hold?16:strike>.3?16:5.5}
   else{
    // The last fifth draws the weapon back a little further: now it comes.
    set(base,p.wind,ready);const coil=ramp(.78,1,wind)*(1-strike);goal[2]-=.09*coil;goal[3]-=.07*coil;goal[0]+=.06*coil*(kind==='delay'?1.6:1);
    for(const k of [9,23]){goal[k+1]+=.05*coil;goal[k+2]-=.05*coil}
    rate=act.from?13:11;
    if(act.hit){act.t+=dt;add(p.strike,strike);
     // The hand does not stop at the hero, it sweeps on through him.
     if(p.after)add(p.after,.75*ramp(.1,.32,act.t)*strike);const w=4*strike*(1-strike);if(p.arc)for(let i=0;i<3;i++){goal[9+i]+=p.arc[i]*w;goal[23+i]+=p.arc[i+3]*w}rate=60}
    charge=wind;tremble=kind==='delay'?.05*ramp(.2,.4,wind)*(1-strike):0;
   }
  }else if(kind==='stagger'){set(IDLE,STAGGER,ramp(0,.9,wind));goal[5]+=.05*sin(time*1.9)*wind;goal[8]+=.09*sin(time*1.4+1)*wind;goal[1]+=.04*sin(time*1.3)*wind;rate=9}
  else if(kind==='blind'){set(IDLE,SHIELD,ramp(0,.8,wind));const w=wind*sin(time*6.1),v=wind*sin(time*4.3+1);goal[4]+=.2*w;goal[5]+=.1*v;goal[1]+=.05*v;goal[6]+=.09*w;goal[8]+=.12*v;for(const k of [9,23]){goal[k]+=.04*w;goal[k+1]+=.06*v}tremble=.05*wind;rate=13;if(puff>.42)puff=0}
  else if(kind==='down'){set(IDLE,ARCH,ramp(0,.14,wind));add(STAGGER,ramp(.18,.5,wind));add(DOWN,ramp(.42,1,wind));goal[0]-=.12*ash;rate=wind<.2?15:8}
  else if(kind==='rise'){set(DOWN,RISEN,ramp(.1,.74,wind));add(IDLE,ramp(.78,1,wind));rate=wind<.02?1e3:12}
  else for(let i=0;i<M;i++)goal[i]=IDLE[i];
  const calm=p?.35:kind==='down'||kind==='stagger'||kind==='blind'?.2:kind==='rise'?.4:1;holding=mix(holding,calm,dt?1-Math.exp(-dt*5):1);
  // Idle hands wander, each in its own time.
  if(!p&&!kind)for(const [k,s] of [[9,0],[23,2.1]]){goal[k]+=.03*sin(time*.9+s);goal[k+1]+=.045*sin(time*1.15+s*1.6);goal[k+2]+=.04*sin(time*.8+s)}
  // Now and then he listens, head aslant.
  if(!p&&!kind){goal[8]+=.2*max(0,sin(time*.53))**6-.16*max(0,sin(time*.41+2))**8;goal[4]+=.05*sin(time*.62);goal[1]+=.03*sin(time*.77)}
  if(rage&&!kind){goal[3]+=.08;goal[6]+=.08}
  const k=dt?1-Math.exp(-dt*rate):1;for(let i=0;i<M;i++)cur[i]+=(goal[i]-cur[i])*k;

  // A hit runs through him like a gust of wind.
  if(dt&&hurt>struck+.08){blows++;jolt.v+=9+18*hurt;puff=0;const a=group.rotation.y,q=blows%2?.8:-.8;squall.k=1.1+2.2*hurt;squall.to.set(-sin(a)+q*cos(a),.35,-cos(a)-q*sin(a))}struck=hurt;puff+=dt;flash=hurt>flash?hurt:max(0,flash-dt*6);
  const J=spring(jolt,0,150,11,dt)*(kind==='down'?.3:1),W=spring(thud,0,130,9.5,dt),side=blows%2?1:-1;
  const bob=(.045*sin(time*1.55)+.014*sin(time*3.7+1))*holding,lean=clamp(way.ahead*.075,-.24,.26)*holding,bank=clamp(way.side*.06+way.turn*.03,-.2,.2)*holding,shiver=tremble*.35*sin(time*53);
  const [y,x,z,pitch,yaw,roll,bend,face,tilt]=cur;
  hips.position.set(x-.08*J*side+shiver*.12,1.02+y+bob+.02+W,z-.22*J);
  hips.rotation.set(pitch*.3+lean*.8-.1*J-W*.5,yaw*.3,roll*.5-bank*.5,'YXZ');
  spine.rotation.set(pitch*.35+lean*.3-.15*J-W*.5,yaw*.35+.17*J*side,roll*.3-bank*.2,'YXZ');
  chest.rotation.set(pitch*.35+bend-.24*J-W*.7+.018*sin(time*1.55-.8)*holding,yaw*.35+.2*J*side,roll*.2-bank*.2,'YXZ');
  // The eye stays on the player whatever the shoulders do.
  const up=face-(pitch+bend+lean*1.1)+.7*J,limp=kind==='stagger'||kind==='down'?1-wind*.8:1,turn=clamp((look*.95-yaw)*limp,-1.15,1.15),nod=spring(sag,.42*J+W*1.6,95,7,dt);
  neck.rotation.set(up*.45,turn*.45,tilt*.4+.14*J*side,'YXZ');head.rotation.set(up*.55-nod*.6,turn*.55,tilt*.6-roll*.5+.02*sin(time*.9)+.24*J*side+shiver,'YXZ');
  // The rays turn while he sings and find their way home afterwards.
  const singing=kind==='chorus'?act.spent&&beat>2||!beat&&!act.hit?wind:1:0;
  spin=mix(spin,singing*3.4+(kind==='delay'&&!act.hit?-.5*stage:0),dt?1-Math.exp(-dt*5):1);
  if(abs(spin)>.12)wheel+=spin*dt;else{const home=Math.round(wheel/tau)*tau;wheel+=(home-wheel)*(1-Math.exp(-dt*4))}
  ring.rotation.set(kind==='stagger'?.1*wind*sin(time*2.3):0,0,wheel+.22*J*side);

  // Eye: how wide, how bright.
  let wide=.62+.04*sin(time*.7)-.6*max(0,sin(time*.83+2*sin(time*.29)))**60,bright=.95+.1*sin(time*2.1)+.25*rage,quick=12;
  if(p&&!act.spent){
   if(kind==='claw')wide=.62+.2*wind,bright+=.7*wind;
   if(kind==='double')wide=.7,bright+=.55*wind;
   if(kind==='chorus')wide=mix(.62,1.42,stage),bright+=1.1*stage;
   // The hesitation: the eye all but closes, then flares as the only warning.
   if(kind==='delay'){const flare=ramp(.8,.9,wind);wide=mix(mix(.62,.13,ramp(.1,.36,wind)),1.25,flare);bright=mix(mix(1,.42,ramp(.1,.36,wind)),act.hit?1.6:3.3,flare);quick=flare?30:12}
   bright+=strike*.8;
  }else if(kind==='chorus'){wide=mix(.62,1.42,singing);bright+=.6*singing+strike}
  else if(p){wide=.5;bright=.75}
  else if(kind==='stagger'){const f=sin(time*13)+sin(time*21.7+1)+sin(time*5.3);wide=mix(wide,.36+.1*sin(time*3),wind);bright=mix(bright,f>.2?.75:.16,wind);quick=30}
  else if(kind==='blind'){wide=mix(wide,.13+.09*max(0,sin(time*9)),wind);bright=mix(bright,.5+.3*sin(time*23),wind);quick=26}
  else if(kind==='down'){if(ash>.05&&ash<.97){dying=true;gone=0}else if(dying)gone+=dt;const last=dying?ramp(.2,.42,gone)*(1-ramp(.95,1.5,gone)):0;wide=mix(.95,.34,ramp(.1,.6,wind))*(1-ramp(.1,.3,ash))+.55*last;bright=mix(1.7,.6,ramp(.1,.6,wind))*(.72+.28*sin(time*17))*(1-ramp(.12,.34,ash))+last*(.75+.2*sin(time*11));quick=20}
  else if(kind==='rise'){const doze=ramp(0,.2,wind);wide=mix(.13*doze,1.15,ramp(.6,.82,wind))-.5*ramp(.88,1,wind);bright=doze*(.42+.12*sin(time*1.3))+2.2*ramp(.58,.8,wind)-1.5*ramp(.86,1,wind)}
  if(hurt>.3)wide*=1-.5*hurt;
  const e=dt?1-Math.exp(-dt*quick):1;lid=mix(lid,max(0,wide),e);blaze=mix(blaze,max(0,bright),e);
  crown=mix(crown,singing*(.25+.75*ramp(.1,1,stage)),dt?1-Math.exp(-dt*9):1);shine=kind==='chorus'?strike:max(0,shine-dt*5);anger=mix(anger,rage*(kind==='down'?1-ramp(0,.6,wind):kind==='rise'?ramp(.66,1,wind):1),dt?1-Math.exp(-dt*2.5):1);
  [0,1].forEach(i=>{const h=p?.hand===2||kind==='chorus'||p&&(p.hand===i),v=h&&!act.spent?charge*(kind==='delay'?.25+1.4*ramp(.8,.92,wind):.8)+strike:0;hot[i]=mix(hot[i],v+.25*rage,dt?1-Math.exp(-dt*14):1)});
  u.drift.value=time%600;u.rage.value=anger;u.sing.value=crown*(1+shine);u.flash.value=flash*.26;u.open.value=lid;u.power.value=blaze;u.lamp.value=blaze*min(1,lid*1.8);u.halo.value=crown;u.beat.value=shine;u.heat.value.set(hot[1],hot[0]);
  u.gaze.value.set(clamp((look-turn-yaw)*1.2+.12*sin(time*.61),-.8,.8),-.25+.2*(kind==='chorus'?1:0));
  // Solid between the two fronts of ash.
  if(kind==='rise')u.gone.value.set(-9,mix(-.35,2.75,ramp(.06,.74,wind)));else if(ash>0)u.gone.value.set(mix(-.45,1.85,ash),mix(2.85,.85,ash));else u.gone.value.set(kind==='blind'?mix(-.5,.42+.09*sin(time*3.1),ramp(0,1,wind)):-9,9);
  const pile=kind==='rise'?.9*(1-ramp(.1,.7,wind))*ramp(0,.04,wind+.03):ramp(.12,.7,ash)*(1+.2*ramp(.3,.6,ash)*(1-ramp(.65,1,ash)));heap.scale.set(max(.001,.45+.55*pile)*(pile>.001?1:.001),max(.001,pile),max(.001,.45+.55*pile)*(pile>.001?1:.001));
  const from=ash>=.999?bare:0;mesh.geometry.setDrawRange(from,(pile>.001?solid:whole)-from);
  light.visible=blaze>.02||crown>.01;mesh.castShadow=ash<.6&&(kind!=='rise'||wind>.45);

  group.updateWorldMatrix(true,false);mesh.updateWorldMatrix(false,false);toRoot.copy(mesh.matrixWorld).invert();
  for(const b of [mesh.skeleton.bones[0],hips,spine,chest,neck])b.updateWorldMatrix(false,false);
  drop(kind,wind,ash);head.updateWorldMatrix(false,false);
  // A blow throws the hands up and apart.
  const hold=cur.slice();for(const [k,s] of [[9,1],[23,-1]]){hold[k]+=s*.17*J;hold[k+1]+=.2*J+W*.7;hold[k+2]-=.14*J}
  const step=act.hit&&!act.spent?0:dt*13;
  reach(arms[0],hold,9,time,tremble,step);reach(arms[1],hold,23,time,tremble,step);
  spirit.visible=anger>.02;
  if(spirit.visible)ghosts.forEach((a,i)=>{
   // The second pair does what the first does, later and further out.
   const h=haunt[i],main=cur.slice(9+14*i,23+14*i),s=a.s;for(let n=0;n<14;n++){const calm=(n<12&&n%3===0?s:1)*HAUNT[n]+(n<3?.04*sin(time*1.1+n+i*2):0),w=p?.8*max(stage,strike):kind?.7:0,want=mix(calm,main[n]+(n===0?s*.16:n===1?.2:n===2?-.12:0),w);h[n]=mix(h[n],want,dt?1-Math.exp(-dt*(strike>.1?16:5)):1)}
   reach(a,h,0,time,.03,step);
  });
  head.updateMatrixWorld(true);sway(dt,time);group.updateMatrixWorld(true);
  // Trail points: the hand that strikes, or the middle of both.
  weapon.position.set(0,0,0);weaponTip.position.set(0,0,0);const hands=p?.hand===2?arms:[arms[p?p.hand:1]];
  for(const a of hands){weapon.position.addScaledVector(S.set(a.s*.07,0,0).applyMatrix4(a.hand.matrixWorld),1/hands.length);weaponTip.position.addScaledVector(Q.copy(a.tip).applyMatrix4(a.fingers[1][1].matrixWorld),1/hands.length)}
  weapon.position.applyMatrix4(toRoot);weaponTip.position.applyMatrix4(toRoot);if(kind==='chorus')weapon.position.copy(weaponTip.position);weapon.updateMatrixWorld(true);weaponTip.updateMatrixWorld(true);
  flurry(kind,wind,ash,time);
 }
 // The ash he is made of: whirls up for 'rise', falls for 'down', puffs for a hit.
 function flurry(kind,wind,ash,time){
  const rise=kind==='rise'&&wind<1,fall=ash>.01&&ash<1,hit=puff<.55;flakes.points.visible=rise||fall||hit;if(!flakes.points.visible)return;
  bits.forEach((b,n)=>{
   let alpha=0,size=.02+.028*b.k,kindOf=b.h>.74?anger>.5?1:2:0;mesh.getVertexPosition(b.i,S);S.applyMatrix4(mesh.matrix);
   if(rise){
    const arrive=.1+.62*clamp(b.y/2.2),t=clamp((wind-arrive+.42)/.42),turn=b.a+time*(3.5+2*b.k)+wind*5,r=(.95-.45*wind)*(.45+.6*b.r),h=(.05+wind*2.1*b.k)*ramp(0,.2,wind);
    D.set(r*sin(turn),h+.1*sin(time*5+b.a),r*cos(turn));S.lerpVectors(D,S,ramp(.25,1,t));alpha=ramp(0,.08,wind)*(1-ramp(.9,1,t))*(kindOf?1:.95);size*=1.25;
   }else if(fall){
    const below=(b.y+.45)/2.3,above=(2.85-b.y)/2,start=clamp(min(below,above),0,.8),t=clamp((ash-start)/.3);if(t<=0){flakes.look.setXYZW(n,0,0,0,0);return}
    const up=b.h>.62;D.set((.15+.5*b.r)*sin(b.a),up?S.y+.9*t:.05+.12*(1-b.r),(.15+.45*b.r)*cos(b.a));S.lerp(D,up?t:t*t);S.x+=.1*sin(time*3+b.a)*t*(1-t)*2;alpha=ramp(0,.08,t)*(1-ramp(.72,1,t));
   }else{
    const t=puff/.55;D.set(sin(b.a),.5*b.k-.1,cos(b.a));S.addScaledVector(D,(.1+.5*b.r)*(1-(1-t)**2));S.y-=.25*t*t;alpha=b.k>.4&&b.y>.8?(1-t)*.9:0;
   }
   flakes.place.setXYZ(n,S.x,S.y,S.z);flakes.look.setXYZW(n,size,alpha,kindOf,b.a*3+time*(1+b.k*2));
  });
  flakes.done();
 }
 update(0);
 return {root:group,weapon,weaponTip,eye,update,dispose(){
  group.removeFromParent();mesh.skeleton.dispose();mesh.geometry.dispose();extra.dispose();mesh.material.dispose();spirit.material.dispose();light.geometry.dispose();light.material.dispose();flakes.points.geometry.dispose();flakes.points.material.dispose();ashen.dispose();
 }};
}

// Ash and teal sparks around him, and rings of sound on the floor. Two draw calls.
export function createChoir(parent){
 const N=220,flakes=flakePoints(N),random=rnd(3307),bits=Array.from({length:N},()=>({t:9,life:1,p:vec(),v:vec(),s:0,a:0,kind:0,w:0}));let next=0,due=0;parent.add(flakes.points);
 const add=(x,y,z,vx,vy,vz,life,size,alpha,kind)=>{const b=bits[next++%N];b.p.set(x,y,z);b.v.set(vx,vy,vz);b.t=0;b.life=life;b.s=size;b.a=alpha;b.kind=kind;b.w=random()*tau};
 // The ring: a flat band of five lines like a stave behind a bright front, and
 // a low curtain of light on the front. Up to six at once.
 const W=6,A=88,pos=[],index=[];for(let i=0;i<=A;i++)for(const v of [0,.5,1,2])pos.push(i/A,v,0);
 for(let i=0;i<A;i++)for(let k=0;k<3;k++){const a=i*4+k;index.push(a,a+4,a+1,a+1,a+4,a+5)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.instanceCount=0;
 const place=new T.InstancedBufferAttribute(new Float32Array(W*4),4).setUsage(T.DynamicDrawUsage),tone=new T.InstancedBufferAttribute(new Float32Array(W*3),3).setUsage(T.DynamicDrawUsage);g.setAttribute('place',place);g.setAttribute('tone',tone);
 const ring=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 place;attribute vec3 tone;varying vec4 v;varying vec2 w;void main(){float a=position.x*6.283185,up=max(0.,position.y-1.),R=place.w,r=mix(max(.05,R-.62),R,min(1.,position.y));
   v=vec4(position.xy,tone.xy);w=vec2(tone.z,R-r);gl_Position=projectionMatrix*viewMatrix*vec4(place.x+r*sin(a),place.y+.03+up*.3,place.z+r*cos(a),1.);}`,
  fragmentShader:`varying vec4 v;varying vec2 w;float line(float d,float t){return 1.-smoothstep(t,t+fwidth(d)*1.4,abs(d));}void main(){vec3 c=vec3(.12,.95,.78);float s;
   if(v.y>1.){float h=v.y-1.;s=(1.-h)*(1.-h)*(.42+.2*sin(v.x*150.+w.x*9.));}
   else{
    float d=w.y;s=line(d-.016,.014)*1.7+.5*exp(-d*11.)+.07;
    for(int i=1;i<6;i++)s+=line(d-.09*float(i),.004)*.5*(1.-.13*float(i));
    // Notes sit on the lines and run with them.
    float k=v.x*36.,n=floor(k),h=fract(sin(n*12.99+w.x*7.)*437.5),x=(fract(k)-.5)*.42;
    if(h>.45){float row=.09*(1.+floor(h*61.-floor(h*61./4.)*4.));s+=(1.-smoothstep(.022,.03,length(vec2(x*.75,d-row))))*1.1+step(abs(x-.024),.004)*step(abs(d-row+.0-.07),.07)*.7;}
    s*=smoothstep(.62,.4,d);
   }
   gl_FragColor=vec4(c*s*v.z,1.);}`}));
 ring.frustumCulled=false;ring.renderOrder=2;parent.add(ring);
 const waves=[];
 return {
  burst(position,count=24,spread=1){for(let i=0;i<count;i++){const a=random()*tau,v=(.5+1.7*random())*spread,spark=random()>.62;add(position.x+.2*spread*sin(a),position.y+(random()-.5)*.5*spread,position.z+.2*spread*cos(a),v*sin(a),.5+random()*1.3,v*cos(a),.5+random()*.8,spark?.035+.03*random():.03+.045*random(),spark?1.3:.95,spark?1:0)}},
  // It has reached the radius after a fifth of a second and stands there.
  wave(position,radius){if(waves.length>=W)waves.shift();waves.push({x:position.x,y:position.y||0,z:position.z,r:radius,t:0,seed:waves.length+random()*4})},
  update(dt,position,rate=8){
   due+=dt*rate;while(due>1){
    due--;const a=random()*tau,spark=random()>.7,r=.14+.2*random(),y=position.y||0;
    if(spark)add(position.x+1.5*r*sin(a),y+.2+random()*1.3,position.z+1.5*r*cos(a),.25*(random()-.5),.12+.3*random(),.25*(random()-.5),1+random()*.9,.022+.02*random(),1.15,1);
    else add(position.x+r*sin(a),y+.12+.75*random()**2,position.z+r*cos(a),.3*sin(a+1),-.05-.1*random(),.3*cos(a+1),1.1+random(),.018+.03*random(),.85,0);
   }
   bits.forEach((b,i)=>{
    b.t+=dt;const k=b.t/b.life;if(k<1){
     if(!b.kind)b.v.y-=dt*.42;b.v.multiplyScalar(Math.exp(-dt*1.9));b.p.addScaledVector(b.v,dt);b.p.x+=.12*dt*sin(b.w+b.t*3);if(b.p.y<.015&&!b.kind){b.p.y=.015;b.v.set(0,0,0)}
     b.w+=dt*(b.p.y>.02?1.8:0);
    }
    flakes.place.setXYZ(i,b.p.x,b.p.y,b.p.z);flakes.look.setXYZW(i,b.s,k<1?b.a*ramp(0,.1,k)*(1-ramp(.6,1,k)):0,b.kind,b.w);
   });flakes.done();
   for(const w of waves)w.t+=dt;while(waves.length&&waves[0].t>.85)waves.shift();
   waves.forEach((w,i)=>{const k=clamp(w.t/.2);place.setXYZW(i,w.x,w.y,w.z,w.r*(1-(1-k)**2.2));tone.setXYZ(i,(1-ramp(.3,.85,w.t))*1.15,k,w.seed)});
   g.instanceCount=waves.length;ring.visible=waves.length>0;place.needsUpdate=tone.needsUpdate=true;
  },
  dispose(){flakes.points.removeFromParent();ring.removeFromParent();flakes.points.geometry.dispose();flakes.points.material.dispose();g.dispose();ring.material.dispose()}
 };
}
