import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade,brass,gilt,bronze,iron,leather,cloth,bulb} from './cast-mesh.js';
import {rnd} from './carve.js';

// The gas ghost of the old main: gas that has crept into rags and found a hood.
// Brass pipes and a gauge hang round its neck, where the face should be there is
// a black hole. It looks along +Z, floats, and is about 2.1 m tall. Same
// interface as createWarden().
const VOID={...shade(0x020202,1,1,0,0),emit:-.001};
// Two of the kind: the gas below the square, and the old shift in the soot of the
// foundry chimney. The soot carries embers instead of light, wage slips between
// its rags, a stove pipe round its neck, and six eyes under one hood.
const looks={
 gas:{cloths:[0xc09330,0xdcbb58,0x6b5522,0x37301a],metals:[brass,bronze,gilt],tank:0x6f5a33,wheel:0x8e2f25,lit:[.95,.62,.14],hot:[1,.34,.06],heat:0,puff:[.42,.3,.09,.8,.55,.16],glow:[0,0,0],name:'Gasgeist'},
 soot:{cloths:[0x2b2624,0x4e4742,0x191615,0x0e0c0c],metals:[shade(0x4a4038,1,.62,.5,1),shade(0x39271d,1,.7,.4,1),shade(0x8a5a34,1,.5,.55,1)],tank:0x2e2824,wheel:0x5a2a1c,lit:[.2,.12,.08],hot:[1.5,.36,.05],heat:.85,puff:[.026,.022,.02,.085,.074,.068],glow:[1.9,.5,.07],name:'Rußgeist',soot:true}
};
// Negative light marks gas: from -.01 (dense) to -1 (nearly gone). The inside of
// the hood carries -.001: it goes with the gas but never shines or tears.
const gas=(c,k)=>({...c,emit:-clamp(k,.01,1)}),blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k)});
// Bones lie flat below the root: every point of spine and arms is put where it
// belongs, and the cloth between them follows.
const SPINE=[.1,.42,.84,1.36,1.8],ARM=[.2,.54,.88,1.18],SHOULDER=1.47;

function build(look){
 const [GAS,PALE,DEEP,MURK]=look.cloths.map(c=>cloth(c)),[brass,bronze,gilt]=look.metals,LINING={...DEEP,emit:-.001};
 const c=new Cutter(),root=c.bones[0],random=rnd(4117),spine=SPINE.map((y,i)=>c.joint(root,0,y,0,'spine'+i));
 const arms=[1,-1].map(s=>({s,b:ARM.map((x,i)=>c.joint(root,s*x,SHOULDER,0,'arm'+i))})),pipes=c.joint(root,0,1.5,0,'pipes'),needle=c.joint(pipes,.17,1.33,.235,'needle');
 const tie=(i,list)=>{list=list.filter(l=>l[1]>.004).slice(0,4);const sum=list.reduce((n,l)=>n+l[1],0);for(let k=0;k<4;k++){c.skin[i*4+k]=list[k]?.[0].index??0;c.weights[i*4+k]=(list[k]?.[1]??0)/sum}};
 const chain=(bones,at,x)=>{let i=0;while(i<at.length-2&&at[i+1]<x)i++;const k=ramp(at[i]+(at[i+1]-at[i])*.12,at[i+1]-(at[i+1]-at[i])*.12,x);return [[bones[i],1-k],[bones[i+1],k]]};
 const body=(x,y)=>chain(spine,SPINE,y);
 const sheet=(m,n,at,tone,tied,{closed=false,flip=false}={})=>{const from=c.pos.length/3;let p;c.grid(m,n,(j,i)=>p=at(j/m,i/n),(j,i)=>gas(typeof tone==='function'?tone(j/m,i/n):tone,p[4]||0),closed,flip);for(let i=from;i<c.pos.length/3;i++)tie(i,tied(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]))};
 const R=[[0,.05,.05],[.25,.12,.11],[.55,.185,.17],[.9,.225,.185],[1.2,.235,.175],[1.42,.225,.15],[1.56,.12,.11],[1.64,.085,.09]],prof=(y,k)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;return mix(R[i][k],R[i+1][k],clamp((y-R[i][0])/(R[i+1][0]-R[i][0])))};
 const fold=(a,y)=>ramp(1.5,.8,y)*(.5*sin(a*7+y*4+.8*sin(y*9))+.5*sin(a*13-y*6+1));

 // Heart of the body: a dark twist of gas that runs out into a tail.
 sheet(12,20,(v,u)=>{const a=u*tau+v*2.2,y=mix(1.5,.02,v),f=fold(a,y);return [prof(y,1)*.78*(1+.14*f)*sin(a),y,prof(y,2)*.78*(1+.14*f)*cos(a),.7+.3*f,mix(.05,.95,v**1.6)]},v=>blend(DEEP,MURK,.6*(1-v)),body,{closed:true,flip:true});
 // The gown over it, open in front, torn into points.
 sheet(14,44,(v,u)=>{const a=mix(.22,tau-.22,u),low=.36+.2*sin(a*5+1)+.15*sin(a*12+2),y=mix(1.56,low,v),f=fold(a+.4,y),k=1.08+.24*f+.22*v*v;
  return [prof(y,1)*k*sin(a),y,prof(y,2)*k*cos(a)-.015*v,.68+.62*f+.12*(1-v),max(.02,ramp(.55,1.02,v)*.85)]},(v,u)=>blend(PALE,DEEP,.18+.42*v+.16*sin(u*40+v*5)),body,{flip:true});
 // Loose rags that stream behind.
 for(let i=0;i<17;i++){const a0=(i+.5*random())/17*tau,top=1.32-.55*random(),end=.02+.4*random()**1.4,w=.055+.045*random(),out=.16+.26*random(),lean=(random()-.5)*1.1;
  sheet(8,2,(v,u)=>{const y=mix(top,end,v),e=2*u-1,h=w*(1-.95*v**1.5)*(1+.3*sin(v*11+i))/max(.12,prof(y,1)),a=a0+lean*v*v+e*h,k=1.12+.05*sin(v*8+i)-.07*e*e;return [prof(y,1)*k*sin(a)+out*v*v*sin(a0),y,prof(y,2)*k*cos(a)+out*v*v*cos(a0)-.05*v*v,1.05-.3*abs(e),mix(.05,.92,v)]},[GAS,PALE,DEEP,GAS,MURK][i%5],body,{flip:true})}
 // What they were owed: slips from the pay desk, singed at the corners.
 if(look.soot)for(let i=0;i<15;i++){const a0=random()*tau,y0=.5+.85*random(),h=.075+.035*random(),w=.03+.012*random(),k=1.2+.1*random(),tip=(random()-.5)*.8;
  sheet(3,2,(v,u)=>{const e=2*u-1,y=y0-h*v+.2*tip*e*w,a=a0+e*w/max(.12,prof(y,1))+tip*v*.12;return [prof(y,1)*k*(1+.1*v*v)*sin(a),y,prof(y,2)*k*(1+.1*v*v)*cos(a)+.01*sin(v*3+i),1,.02+.3*ramp(.6,1,v)*abs(e)]},(v,u)=>blend(cloth(0xc9b78c),cloth(0x2a1c12),ramp(.55,1,v)*.8+.12*random()),body,{flip:true})}
 // Collar of rags on the shoulders.
 sheet(6,34,(v,u)=>{const a=u*tau,s=abs(sin(a)),p=.17*abs(sin(a*4.5+.6))**1.6+.05*sin(a*2+1),f=.6*cos(a*8+v*3)+.4*sin(a*13);return [mix(.1,.32,v**.75)*sin(a)*(1+.1*f*v),1.57-mix(.3,.17,s)*v**1.7-p*v*v-.02*max(0,cos(a)),mix(.105,.225,v**.8)*cos(a)*(1+.13*f*v),.84+.45*f*v-.25*v*(1-abs(sin(a*4.5+.6))),max(.02,ramp(.6,1.05,v)*.75)]},(v,u)=>blend(PALE,DEEP,.1+.35*v+.15*sin(u*50)),(x,y)=>{const w=ramp(.17,.33,abs(x))*.75;return [...body(x,y).map(([b,k])=>[b,k*(1-w)]),[arms[x>0?0:1].b[0],w]]},{closed:true,flip:true});

 // Hood: it stands round a hole and runs out into a flame that leans back.
 const head=spine[4],H=[[1.55,.1,.1,.13,.95],[1.6,.128,.125,.155,.86],[1.68,.146,.148,.175,.78],[1.77,.15,.158,.185,.72],[1.86,.138,.15,.18,.6],[1.94,.11,.115,.165,.36],[2.0,.075,.06,.14,.1],[2.06,.046,.0,.125,0],[2.13,.026,-.06,.135,0],[2.2,.012,-.13,.165,0],[2.25,.001,-.19,.195,0]],hm=H.length-1;
 const hood=(j,u,o=0)=>{const [y,rx,zf,zb,open]=H[j],a=open+u*(tau-2*open),k=cos(a),back=max(0,-k),e=ramp(.1,0,min(u,1-u)),f=(.5*sin(a*5+j*1.3)+.5*sin(a*9-j))*.006;return [(rx+f+o+.012*e)*sin(a)+.02*sin(j*.9)*ramp(5,10,j),y-.035*back**2*ramp(1,4,j)*(1-ramp(6,8,j)),(k>0?zf:zb)*k*(zf<0&&k>0?1:1)+(f+o)*k+.02*e-(j>6?.012*(j-6)**1.5:0),.9+f*28+.22*e,j>6?.12*(j-5):.02]};
 sheet(hm,30,(v,u)=>hood(Math.round(v*hm),u),(v,u)=>blend(PALE,DEEP,.12+.3*abs(sin(u*9+v*6))),(x,y)=>[[head,ramp(1.54,1.66,y)],[spine[3],1-ramp(1.54,1.66,y)]]);
 c.bind(head);c.grid(5,18,(j,i,u)=>{const q=hood(j,u,-.012-.022*ramp(1,4,j));q[3]=.35*(1-ramp(0,.18,min(u,1-u)))+.05;return q.slice(0,4)},LINING,false,true);
 c.pipe(Array.from({length:21},(_,i)=>{const t=i/20,j=t<.5?Math.round(t*12):Math.round((1-t)*12),q=hood(j,t<.5?0:1);return [q[0],q[1],q[2]+.004,.0115]}),.011,PALE,5,false);
 // The hole. Nothing in it answers the light.
 c.ball(0,1.725,-.02,.115,.14,.112,VOID,14,9);
 // Three men look out of the same hood, and each still burns a little.
 if(look.soot)for(const [x,y,q] of [[.0,1.765,1],[-.03,1.7,.8],[.034,1.655,.7]])for(const e of [-1,1])c.ball(x+e*.021*q,y+e*x*.12,.088-.4*abs(x),.0085*q,.0062*q,.005,bulb(0xff7a26,3.4*q),7,5);

 // Sleeves that thin out into long fingers of gas.
 for(const {s,b} of arms){
  const tied=x=>chain(b,ARM,abs(x));
  sheet(12,14,(v,u)=>{const a=u*tau,x=mix(.12,.95+.05*sin(a*3),v),low=max(0,-cos(a)),r=mix(.085,.1,v)*(1+.13*sin(v*19+s+a*2))*(v>.92?.9:1),hang=.17*ramp(.25,.95,v)*low**1.4*(1+.35*sin(v*21));return [s*x,SHOULDER+r*cos(a)-hang,r*.95*sin(a),.74+.4*sin(a*5+v*8)-.3*low,max(.02,ramp(.6,1,low)*ramp(.4,.9,v)*.75,ramp(.86,1,v)*.55)]},(v,u)=>blend(PALE,DEEP,.2+.3*v+.18*sin(u*25)),tied,{closed:true,flip:s<0});
  for(let k=0;k<4;k++){const o=(k-1.5)*.045;sheet(7,5,(v,u)=>{const a=u*tau,x=mix(.84,1.22+.05*(k%2)+.16*ramp(0,1,v)*(k===1?1:.6),v),r=.034*(1-v)**.75+.003;return [s*x,SHOULDER-.02-.05*v*v+r*cos(a)+.012*sin(v*9+k),o*(1+1.1*v)+r*sin(a),1.1,mix(.04,.8,v)]},v=>blend(PALE,GAS,v),tied,{closed:true,flip:s<0})}
 }

 // Brass round the neck: a bent main, a second thin pipe, valves and the gauge.
 const soft=c.indices.length;c.bind(pipes);
 const loop=(r,y,dz,n=26,a0=.5,a1=tau-.35)=>Array.from({length:n},(_,i)=>{const a=mix(a0,a1,i/(n-1));return [r*sin(a),y+.03*max(0,-cos(a))-.055*max(0,cos(a)),(r*.86)*cos(a)+dz]});
 c.pipe([...loop(.21,1.535,.005),[-.075,1.43,.215],[-.07,1.3,.235],[-.03,1.24,.24]].map(q=>[...q,.0235]),.0235,brass,8);
 c.pipe([...loop(.235,1.49,.0,20,1.1,tau-1.2),[-.235,1.4,.12]].map(q=>[...q,.0135]),.0135,bronze,6);
 for(const [x,y,z] of [[.205,1.53,.09],[-.15,1.5,.155],[-.19,1.57,-.07],[.19,1.57,-.07],[-.073,1.37,.225]]){const from=c.pos.length/3;c.ball(0,0,0,.034,.034,.034,bronze,9,6);for(const e of [-1,1])c.body([[e*.026-.006,.031,.031],[e*.026+.006,.031,.031]],gilt,8);
  for(let i=from;i<c.pos.length/3;i++){c.pos[i*3]+=x;c.pos[i*3+1]+=y;c.pos[i*3+2]+=z}}
 // A hand wheel on the main.
 c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau;return [-.03+.043*sin(a),1.245+.043*cos(a),.275]}),.0065,shade(look.wheel,1,.45,.4,1),5,false);for(let k=0;k<3;k++){const a=k*PI/3;c.pipe([[-.03+.043*sin(a),1.245+.043*cos(a),.275],[-.03-.043*sin(a),1.245-.043*cos(a),.275]],.0045,iron,4,false)}c.pipe([[-.03,1.24,.235],[-.03,1.245,.285]],.009,brass,6);
 // Pressure gauge: brass case, pale dial, red sector.
 {const X=.17,Y=1.33,Z=.205,ring=(r0,z0,r1,z1,t,n=20)=>c.grid(1,n,(j,i,u)=>{const a=u*tau,r=j?r1:r0;return [X+r*sin(a),Y+r*cos(a),Z+(j?z1:z0)]},t,true,true);
  ring(.001,-.02,.06,-.02,bronze);c.grid(4,20,(j,i,u)=>{const a=u*tau,[r,z]=[[.06,-.02],[.068,-.01],[.068,.022],[.062,.03],[.052,.026]][j];return [X+r*sin(a),Y+r*cos(a),Z+z]},j=>j>2?gilt:brass,true,false);
  c.grid(1,20,(j,i,u)=>{const a=u*tau,r=j?.053:.001;return [X+r*sin(a),Y+r*cos(a),Z+.02]},shade(0xe9dfbd,1,.4,0,0,.22),true,false);
  for(let k=0;k<9;k++){const a=-2.2+k*.55,r=.046;c.quad(...[[-.0018,.8],[.0018,.8],[.0018,1],[-.0018,1]].map(([w,h])=>[X+r*h*sin(a)+w*cos(a),Y+r*h*cos(a)-w*sin(a),Z+.0215]),k>6?shade(0xa52f22):cloth(0x211d18),true)}
  c.pipe([[X,Y+.066,Z+.004],[X+.004,1.47,.17]],.012,brass,6);
  c.bind(needle);c.face([X-.005,Y-.01,Z+.024],[X+.005,Y-.01,Z+.024],[X,Y+.043,Z+.024],shade(0x7d1c14));c.ball(X,Y,Z+.024,.007,.007,.004,gilt,7,4)}
 // A small tank on the back feeds it all.
 c.bind(pipes);c.body([[1.14,.05,.05],[1.155,.072,.072],[1.4,.072,.072],[1.43,.05,.05],[1.445,.02,.02]].map(r=>[...r,-.245,.03]),(j)=>j%2?bronze:shade(look.tank,1,.45,.5,1),12);for(const y of [1.2,1.36])c.band(.03,y,-.245,.075,.075,.016,gilt,12);c.pipe([[.03,1.44,-.245],[.03,1.52,-.24],[.02,1.56,-.17]],.015,brass,6);
 for(const s of [-1,1])c.pipe([[s*.1,1.58,-.16],[s*.17,1.6,-.03],[s*.19,1.53,.1]],.014,leather(0x3a2519),5);
 return {mesh:c.finish(),spine,arms,pipes,needle,soft,bones:c.bones};
}

// Gas on cloth: moving holes with soft, dithered edges and light from inside.
function gasMaterial(base,u,name){
 const m=base.clone();m.name=name;m.side=T.DoubleSide;m.shadowSide=T.DoubleSide;
 m.onBeforeCompile=s=>{
  base.onBeforeCompile(s);Object.assign(s.uniforms,u);
  s.vertexShader='uniform float drift,swell;varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vRest=position;float slack=max(0.,-tailoring.w);
   if(tailoring.w<-.005)transformed+=normal*(.014+.05*slack)*(sin(drift*2.6+position.y*9.+position.x*7.)+.6*sin(drift*4.1-position.y*15.+position.z*8.))+normal*swell*.05+vec3(.05,.0,.04)*slack*sin(drift*2.1+position.y*6.+position.z*5.);`);
  s.fragmentShader='uniform float drift,anger,flash,swell,heat;uniform vec2 gone;uniform vec3 lit,hot;varying vec3 vRest;\nfloat wisp(vec3 p,float t){vec3 q=p+.13*sin(p.yzx*7.+t*vec3(.7,1.1,.9));return .5+.22*sin(q.x*13.+2.*sin(q.y*6.-t*1.6)+t)+.2*sin(q.y*17.-t*3.3+2.*sin(q.x*9.+q.z*8.))+.1*sin(q.z*29.+q.y*23.-t*4.);}\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float haze=0.,grit=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(vTrim.w<0.){
     haze=-vTrim.w;float n=wisp(vRest,drift);
     float dark=step(-.005,vTrim.w);
     float there=dark+(1.-dark)*clamp(1.16-haze*1.25+(n-.5)*(.95+1.3*haze),0.,1.);
     float left=min(gone.y-vRest.y,vRest.y-gone.x)+(n-.5)*.5;there*=smoothstep(-.05,.22,left);
     if(there<grit*.96+.02)discard;
     diffuseColor.rgb*=mix(.3+1.15*n,1.,dark);haze=max(haze,1.-smoothstep(.0,.3,left));
    }`)
   .replace('#include <opaque_fragment>',`
    if(vTrim.w<-.005){
     float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),1.6);
     vec3 ray=mix(lit,hot,clamp(anger*.75+heat*swell,0.,1.));
     outgoingLight+=ray*(.09+.34*edge+.3*haze)*(.62+.85*swell+.55*anger)*(gl_FrontFacing?1.:.35)+vec3(1.,.92,.7)*flash*(.25+edge);
    }
    #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'gasgeist';return m;
}
// Clouds of gas or soot that thin out as they grow.
const puffMaterial=look=>new T.ShaderMaterial({uniforms:{low:{value:vec(...look.puff.slice(0,3))},high:{value:vec(...look.puff.slice(3))},glow:{value:vec(...look.glow)}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec4 look;varying vec4 v;void main(){v=look;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(look.x*projectionMatrix[1][1]*420./max(.7,-p.z),1.,150.);}`,
 fragmentShader:`uniform vec3 low,high,glow;varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float c=cos(v.w),s=sin(v.w);q=mat2(c,s,-s,c)*q;
  // Lumps and holes, no balls: the edge is eaten away, and heat shows only in the thick of it.
  float n=.5+.25*sin(q.x*4.3+v.w*3.+1.7*sin(q.y*3.1-v.w))+.25*sin(q.y*6.1-v.w*2.+1.9*sin(q.x*5.3+v.w)),m=.5+.5*sin(q.x*11.+q.y*7.+4.*n+v.w*5.);
  float d=1.-sqrt(r),a=smoothstep(0.,.5,d-.4*(1.-n)*(.55+.45*m));a*=v.y;if(a<.004)discard;
  vec3 t=mix(low,high,d*(.35+.65*n))*(1.+v.z*.55)+glow*v.z*v.z*(.1*d+.95*smoothstep(.5,1.,n*.6+m*.4)*min(1.,d*2.2));gl_FragColor=vec4(t*a,a*(.8-.25*clamp(v.z,0.,1.)));}`});

// Poses. body: how high it floats, lean ahead (metres at the head), sideways,
// twist, nod of the hood, stretch. Then both hands (left one first, the right
// one mirrored if it is left out) and the way their fingers point.
const P=(body,l,r)=>({body,l,r:r||[-l[0],l[1],l[2],-l[3],l[4],l[5]]});
const IDLE=P([0,.04,0,0,.06,0],[.46,1.06,.3,.15,-.75,.65],[-.42,1.16,.38,-.1,-.55,.85]);
const BREATH=[P([.12,-.3,0,0,-.5,.1],[.66,1.5,-.12,.8,.5,-.3]),P([-.1,.5,0,0,.22,.04],[.55,1.02,-.32,.5,-.5,-.75])];
const WHIP=[[P([.02,.0,-.08,-.75,.05,0],[.95,1.62,-.3,.7,.6,-.4],[-.35,1.2,.4,.2,-.3,.9]),P([-.06,.32,.06,.7,.12,.02],[-.18,1.22,1.75,-.45,-.1,.9],[-.6,1.1,-.1,-.6,-.4,-.4])]];
{const m=q=>P([q.body[0],q.body[1],-q.body[2],-q.body[3],q.body[4],q.body[5]],[-q.r[0],q.r[1],q.r[2],-q.r[3],q.r[4],q.r[5]],[-q.l[0],q.l[1],q.l[2],-q.l[3],q.l[4],q.l[5]]);WHIP.push(WHIP[0].map(m))}
const BURST=[P([.1,.12,0,0,.4,-.04],[.12,1.2,.42,-.75,.4,.3]),P([.02,-.12,0,0,-.3,.06],[1.05,1.62,.1,.9,.35,.1])];
// Both hands go for the throat: wide and high first, then closed far in front.
const GRASP=[P([.1,-.26,0,.12,-.35,.08],[.78,1.72,-.05,.45,.75,.2]),P([-.08,.58,0,-.06,.15,.02],[.13,1.42,1.32,-.5,.1,.85])];
const STAGGER=P([-.3,.42,.1,.2,.75,-.12],[.3,.55,.5,.1,-1,.1]),DOWN=P([-.75,.35,0,.1,.6,-.3],[.5,.3,.35,.6,-.5,.4]),RISEN=P([.1,-.1,0,0,-.3,.1],[.85,1.55,.15,.8,.5,.2]);

// The moves of the old shift are drawn with the same pictures, under other names.
const alias={choke:'grasp',soot:'breath',ember:'burst'};
export function createGasghost(kind='gas'){
 const looking=looks[kind],val=v=>({value:v}),u={lit:val(vec(...looking.lit)),hot:val(vec(...looking.hot)),heat:val(looking.heat),drift:val(0),anger:val(0),flash:val(0),swell:val(0),gone:val(new T.Vector2(-9,9))};
 const {mesh,spine,arms,pipes,needle,soft}=build(looking);mesh.material=gasMaterial(mesh.material,u,looking.name);mesh.boundingSphere=new T.Sphere(vec(0,1.1,.4),3);
 const group=new T.Group();group.name=looking.name;group.add(mesh);
 const total=mesh.geometry.index.count;
 const weapon=new T.Object3D(),weaponTip=new T.Object3D(),eye=new T.Object3D();group.add(weapon,weaponTip);eye.position.set(0,-.04,.14);spine[4].add(eye);
 const N=150,g=new T.BufferGeometry(),place=new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage),look=new T.BufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('position',place);g.setAttribute('look',look);
 const cloud=new T.Points(g,puffMaterial(looking));cloud.frustumCulled=false;cloud.renderOrder=3;group.add(cloud);
 const random=rnd(9091),puffs=Array.from({length:N},()=>({t:1,life:1,p:vec(),v:vec(),r0:0,r1:0,a:0,heat:0,w:random()*tau,to:null}));let next=0,due=0;
 const puff=(x,y,z,vx,vy,vz,life,r0,r1,a,heat=0,to=null)=>{const b=puffs[next++%N];b.p.set(x,y,z);b.v.set(vx,vy,vz);Object.assign(b,{t:0,life,r0,r1,a,heat,to})};

 const flat=q=>[...q.body,...q.l,...q.r],M=18,cur=flat(IDLE),goal=flat(IDLE);
 const spring=(s,x,stiff,damp,dt)=>{if(!dt){s.x=x;s.v=0;return x}for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((x-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}return s.x};
 const jolt={x:0,v:0},gauge={x:0,v:0},rattle={x:0,v:0},lag=SPINE.map(()=>[{x:0,v:0},{x:0,v:0}]),trail=arms.map(()=>[0,1,2].map(()=>({x:0,v:0}))),way={known:false,x:0,z:0,yaw:0,ahead:0,side:0,turn:0};
 const at=SPINE.map(()=>vec()),A=vec(),B=vec(),C=vec(),D=vec(),up=vec(0,1,0),X=vec(),q=new T.Quaternion(),q1=new T.Quaternion(),E=new T.Euler();
 function feel(dt){const r=group.position,yaw=group.rotation.y,dx=r.x-way.x,dz=r.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){const k=1-exp(-dt*7);way.ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.turn=mix(way.turn,clamp(spun/dt,-5,5),k)}else way.ahead=way.side=way.turn=0;
  Object.assign(way,{known:true,x:r.x,z:r.z,yaw})}
 const act={kind:'',beat:0,from:null,hit:false,spent:false,last:0};let struck=0,blows=0,swell=0,anger=0,flash=0,size=1,blasted=true;
 const arts={grasp:()=>GRASP,breath:()=>BREATH,flicker:b=>WHIP[b%2],burst:()=>BURST};
 function update(dt,o={}){
  const {wind=0,strike=0,beat=0,time=0,look:turn=0,hurt=0,rage=0,ash=0}=o,kind=alias[o.kind]||o.kind||'';dt=clamp(dt,0,.1);feel(dt);
  if(kind!==act.kind||beat!==act.beat){Object.assign(act,{from:kind===act.kind&&beat>act.beat?cur.slice():null,kind,beat,hit:false,spent:false,last:kind===act.kind?strike:0});blasted=false}
  if(strike>act.last+.002&&strike>.02)act.hit=true;else if(act.hit&&strike<act.last-.002)act.spent=true;act.last=strike;
  const art=arts[kind]?.(beat),I=flat(IDLE),set=(a,b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(a[i],b[i],k)},add=(b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(goal[i],b[i],k)};
  let rate=7,big=1,shine=0,shiver=0;
  if(art){
   const [w,s]=art.map(flat),k=ramp(0,kind==='burst'?.95:.78,wind);
   if(act.spent){set(I,s,max(strike,.0));rate=9}else{set(act.from||I,w,k);const coil=ramp(.8,1,wind)*(1-strike);goal[1]-=.07*coil;goal[0]+=.04*coil;if(act.hit)add(s,strike);rate=act.hit?46:act.from?16:11}
   if(kind==='burst'){big=1+.5*(act.spent?strike:k)+.12*strike;shine=(act.spent?strike:k*k)*1.5+.6*strike;shiver=act.hit?0:.018*k*k}
   else if(kind==='breath'){shine=.55*(act.spent?strike:k)+.4*strike;big=1+(act.hit?0:.14*k)}
   else shine=.25*k+.45*strike;
  }else if(kind==='stagger'){set(I,flat(STAGGER),ramp(0,.9,wind));goal[2]+=.06*sin(time*1.9)*wind;goal[3]+=.25*sin(time*1.3)*wind;big=1-.12*wind;shine=-.4*wind;rate=8}
  else if(kind==='down'){set(I,flat(STAGGER),ramp(0,.45,wind));add(flat(DOWN),ramp(.3,1,wind));goal[0]-=.35*ash;big=1-.1*wind+.3*ash;shine=-.3*wind;rate=7}
  else if(kind==='rise'){set(flat(DOWN),flat(RISEN),ramp(.1,.74,wind));add(I,ramp(.78,1,wind));big=mix(.8,1,wind);shine=.8*ramp(.1,.7,wind)*(1-ramp(.8,1,wind));rate=wind<.02?1e3:11}
  else for(let i=0;i<M;i++)goal[i]=I[i];
  const calm=art?.4:kind==='stagger'||kind==='down'?.3:1;
  for(const [k,s] of [[6,0],[12,2.1]]){goal[k]+=.05*calm*sin(time*.9+s);goal[k+1]+=.07*calm*sin(time*1.2+s*1.6);goal[k+2]+=.06*calm*sin(time*.77+s)}
  const k=dt?1-exp(-dt*rate):1;for(let i=0;i<M;i++)cur[i]+=(goal[i]-cur[i])*k;
  if(dt&&hurt>struck+.08){blows++;jolt.v+=7+13*hurt;rattle.v+=9}struck=hurt;flash=hurt>flash?hurt:max(0,flash-dt*6);
  const J=spring(jolt,0,120,9,dt)*(kind==='down'?.3:1),side=blows%2?1:-1,soften=dt?1-exp(-dt*9):1;
  swell=mix(swell,max(0,shine),soften);anger=mix(anger,rage*(kind==='down'?1-wind:1),dt?1-exp(-dt*3):1);size=mix(size,big,dt?1-exp(-dt*(act.hit?30:12)):1);
  u.drift.value=time%600;u.anger.value=anger;u.flash.value=flash*.3;u.swell.value=swell;
  if(kind==='rise')u.gone.value.set(-9,mix(-.3,2.7,ramp(.04,.72,wind)));else if(ash>0)u.gone.value.set(-9,mix(2.6,-.35,ash));else u.gone.value.set(-9,9);
  const gone=kind==='rise'?wind<.02:ash>.995;mesh.geometry.setDrawRange(gone?soft:0,total-(gone?soft:0));mesh.castShadow=!gone&&ash<.6;

  // The spine: every point lower down comes later.
  const [y,lean,shift,twist,nod,stretch]=cur,bob=(.055*sin(time*1.7)+.018*sin(time*3.9+1))*calm;
  SPINE.forEach((h,i)=>{
   const t=h/1.8,low=1-t,b=t**1.35,sw=low*low;
   const lz=spring(lag[i][0],-way.ahead*(.05+.13*low)-J*.34*t*t,70-34*low,10-3.5*low,dt),lx=spring(lag[i][1],-way.side*(.05+.13*low)-way.turn*.05*low+J*.09*side*t,70-34*low,10-3.5*low,dt);
   at[i].set((shift*b+lx+.05*sin(time*1.6-h*2.4)*(.25+low)+shiver*sin(time*61+i))*1,.12+h*(1+stretch)+(y+bob)*(i?1:.55)-.16*abs(lean)*b*b,lean*b*1.15-.1*sw+lz+.04*cos(time*1.3-h*2)*low);
   if(size!==1){at[i].x*=1;at[i].y=mix(.12,at[i].y,1+(size-1)*.62)}
  });
  const wide=1+(size-1)*1.25;
  spine.forEach((b,i)=>{
   D.subVectors(at[min(4,i+1)],at[max(0,i-1)]).normalize();q.setFromUnitVectors(up,D);
   const yaw=i===4?clamp(turn*.9,-1,1):twist*[.05,.2,.5,1][i];
   if(i===4){q.setFromEuler(E.set(nod+.55*lean*.6+.55*J+.03*sin(time*1.1),yaw,.05*sin(time*.8)+.2*J*side+.6*shift,'YXZ'))}else q.multiply(q1.setFromAxisAngle(up,yaw));
   b.position.copy(at[i]);b.quaternion.copy(q);b.scale.set(wide,i===4?mix(1,size,.6):mix(1,size,.8),wide);
  });
  // Arms: stretched by will, not by bones.
  arms.forEach((arm,n)=>{
   const {s,b}=arm,o_=6+n*6,e=trail[n];A.set(s*.2*wide,.11*size,0).applyQuaternion(spine[3].quaternion).add(at[3]);
   B.set(cur[o_],cur[o_+1]-1.47+at[3].y+.11,cur[o_+2]);B.x=mix(0,B.x,wide);B.z*=mix(1,wide,.5);
   B.x=spring(e[0],B.x-way.side*.05+J*.1*s,rate>40?900:190,rate>40?52:17,dt);B.y=spring(e[1],B.y+J*.16,rate>40?900:190,rate>40?52:17,dt);B.z=spring(e[2],B.z-way.ahead*.05-J*.14,rate>40?900:190,rate>40?52:17,dt);
   D.subVectors(B,A);const far=D.length(),bend=.3*max(0,1-far/.95)+.05;C.copy(A).addScaledVector(D,.5);C.x+=s*bend*.8;C.y-=bend*.75;C.z-=bend*.35;
   X.set(cur[o_+3],cur[o_+4]+.12*sin(time*2.3+n),cur[o_+5]).normalize();const tip=.3*(1+.25*sin(time*3.1+n*2)*calm)*(1+.8*(kind==='flicker'?strike:0));
   const T_=[A,C,B,D.copy(B).addScaledVector(X,tip)],dir=(u_,v_,b_)=>{const w=vec().subVectors(v_,u_).normalize();b_.quaternion.setFromUnitVectors(vec(s,0,0),w)};
   dir(T_[0],T_[1],b[0]);dir(T_[0],T_[2],b[1]);dir(T_[1],T_[3],b[2]);dir(T_[2],T_[3],b[3]);T_.forEach((p,i)=>{b[i].position.copy(p);b[i].scale.setScalar(mix(1,size,.8))});arm.tip=(arm.tip||vec()).copy(T_[3]);arm.hand=(arm.hand||vec()).copy(B);
  });
  // The brass hangs on it and falls to the ground when nothing is left to hold it.
  const fall=kind==='rise'?1-ramp(.3,.62,wind):kind==='down'?ramp(.42,.62,ash)**2:0;
  pipes.position.set(0,.13,.0).applyQuaternion(spine[3].quaternion).add(at[3]);pipes.quaternion.copy(spine[3].quaternion);pipes.scale.setScalar(mix(1,size,.45));
  if(fall){q.setFromEuler(E.set(-1.42,.35,.06));pipes.quaternion.slerp(q,fall);A.set(.06,.255,.16);pipes.position.lerp(A,fall)}
  const shake=spring(rattle,0,240,7,dt);q.setFromEuler(E.set(.12*shake+.02*sin(time*2),.03*sin(time*1.4),.1*shake));pipes.quaternion.multiply(q);
  needle.rotation.z=-spring(gauge,-2+clamp(.7+.35*rage+swell*1.5+.08*sin(time*7)-(kind==='stagger'?.6*wind:0),0,1.35)*2.9+(swell>.8?.1*sin(time*47):0),160,9,dt);

  const lead=kind==='flicker'?arms[beat%2]:arms[1];
  if(kind==='breath'||kind==='burst'){weapon.position.copy(at[4]);weaponTip.position.copy(at[4]);weaponTip.position.z+=.3+strike*2.4}else{weapon.position.copy(lead.hand);weaponTip.position.copy(lead.tip)}
  mesh.updateMatrixWorld(true);weapon.updateMatrixWorld(true);weaponTip.updateMatrixWorld(true);
  clouds(dt,{kind,wind,strike,ash,time,beat});
 }
 function clouds(dt,{kind,wind,strike,ash,time,beat}){
  const h=at[4],r=()=>random()-.5;
  if(dt){
   let rate=16+22*swell;if(kind==='down')rate=ash<.98?46*(1-.7*ash):0;if(kind==='rise')rate=60;
   due+=dt*rate;
   while(due>1){due--;const a=random()*tau,y=random();
    if(kind==='rise'){const R=.5+.7*random();puff(R*sin(a),.08+.2*y,R*cos(a),-1.3*sin(a+.8),.5+1.2*y,-1.3*cos(a+.8),.8,.16,.3,.3,.2)}
    else if(kind==='down'){const Y=.1+1.7*y*(1-ash);puff(at[3].x+.28*sin(a),Y,at[3].z+.28*cos(a),.35*sin(a),-.35-.4*random(),.35*cos(a),1.1+.8*random(),.16,.42,.34)}
    else if(y<.35)puff(h.x+.05*r(),h.y+.24,h.z-.16,.25*r(),.45+.3*random(),-.25-.1*way.ahead,.8+.5*random(),.07,.2,.26,.15);
    else puff(at[0].x+.16*sin(a),.12+.5*random(),at[0].z+.16*cos(a),.35*sin(a)-way.side*.12,.08*r()+.05,.35*cos(a)-way.ahead*.12,1.1+.7*random(),.12,.36,.26,anger*.4)}
   // Air drawn in, then the stream: three metres straight ahead.
   if(kind==='breath'){
    if(!act.hit&&wind>.1)for(let n=0;n<(random()<dt*70*wind?1:0)+(random()<dt*40?1:0);n++){const d=.9+.9*random();puff(h.x+.8*r()*d,h.y+.7*r()*d,h.z+d,0,0,0,.42,.13,.03,.42,.5,h)}
    if(act.hit&&strike>.25)for(let n=0;n<Math.max(1,Math.round(dt*150));n++){const v=10.5+2.5*random();puff(h.x+.05*r(),h.y-.05,h.z+.16,.95*r(),-1.9-.6*random(),v,.36+.08*random(),.12,.5,.62,.75)}
   }
   if(kind==='flicker'&&act.hit&&strike>.4){const {hand,tip}=arms[beat%2];for(let n=0;n<Math.max(1,Math.round(dt*80));n++)puff(mix(hand.x,tip.x,random()),mix(hand.y,tip.y,random()),mix(hand.z,tip.z,random()),1.2*r()-(beat%2?-1:1)*1.6,.5*r(),1.1,.3+.2*random(),.1,.26,.5,.7)}
   if(kind==='burst'&&act.hit&&!blasted){blasted=true;for(let n=0;n<84;n++){const a=n*tau/84+.04*r(),v=1+.12*r();puff(.35*sin(a),.55+.8*random(),.35*cos(a),8.6*v*sin(a),-.7*random(),8.6*v*cos(a),.42+.3*random(),.26,.75,.62,.8)}}
  }
  puffs.forEach((b,i)=>{
   if(b.t>=b.life){look.setXYZW(i,0,0,0,0);return}
   b.t+=dt;const t=min(1,b.t/b.life);
   if(b.to)b.p.lerp(A.set(b.to.x,b.to.y-.03,b.to.z+.1),1-exp(-dt*(3+14*t)));else{b.p.addScaledVector(b.v,dt);const drag=exp(-dt*(b.v.lengthSq()>9?2.6:1.2));b.v.multiplyScalar(drag);if(b.p.y<.08){b.p.y=.08;b.v.y=0}}
   place.setXYZ(i,b.p.x,b.p.y,b.p.z);look.setXYZW(i,mix(b.r0,b.r1,Math.sqrt(t))*(b.t?1:0),b.a*ramp(0,.12,t+.03)*(1-ramp(.45,1,t)),b.heat*(1-t)+.5*anger*(1-t),b.w+t*1.4);
  });
  place.needsUpdate=look.needsUpdate=true;
 }
 update(0);
 return {root:group,weapon,weaponTip,eye,update,dispose(){group.removeFromParent();mesh.skeleton.dispose();mesh.geometry.dispose();mesh.material.dispose();g.dispose();cloud.material.dispose()}};
}
