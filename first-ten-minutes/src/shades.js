import * as T from 'three';
import {clamp,mix,ramp,sin,cos,exp,max,min,vec} from './cast-mesh.js';
import {rnd} from './carve.js';

// What Mews' silver has taken off people. Both start from an ordinary figure of the
// cast and keep its movement: asShadow() leaves nothing but its outline, asNegative()
// turns it into a photographic plate. Neither is lit by the lamps of the place.
const val=v=>({value:v});
const noise=`float wisp(vec3 p,float t){vec3 q=p+.13*sin(p.yzx*7.+t*vec3(.7,1.1,.9));return .5+.22*sin(q.x*13.+2.*sin(q.y*6.-t*1.6)+t)+.2*sin(q.y*17.-t*3.3+2.*sin(q.x*9.+q.z*8.))+.1*sin(q.z*29.+q.y*23.-t*4.);}
 float grit(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
 float dust(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n`;
// A blow shifts the figure in slices, like a strip of film that slips.
const slices='transformed.x+=torn*(fract(sin(floor(position.y*13.+step2*3.)*91.7)*437.)-.5)*.5;transformed.z+=torn*(fract(sin(floor(position.y*13.+step2*3.)*37.1)*719.)-.5)*.3;';
function plain(name,patch,options={}){
 const m=new T.MeshBasicMaterial({vertexColors:true,...options});m.name=name;m.customProgramCacheKey=()=>name;m.onBeforeCompile=patch;return m;
}
// How the figure moves through the room, in its own space, and a clock for both.
function follow(actor,mesh){
 const way={known:false,x:0,z:0,ax:0,az:0},v=vec();
 return dt=>{
  const {x,z}=actor.root.position,yaw=actor.root.rotation.y,dx=x-way.x,dz=z-way.z;
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){const k=1-exp(-dt*7);way.ax=mix(way.ax,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.az=mix(way.az,(dx*sin(yaw)+dz*cos(yaw))/dt,k)}
  Object.assign(way,{known:true,x,z});return v.set(way.ax/mesh.scale.x,0,way.az/mesh.scale.z);
 };
}
const bodyOf=actor=>{let mesh;actor.root.traverse(o=>{if(o.isSkinnedMesh)mesh??=o});return mesh};

// Lies down: the feet go first, the head comes after, until all of it is one long
// shadow on the floor that points ahead. Getting up it is the head that comes first.
const lay=`uniform float flat_;
 float down(float y){return smoothstep(0.,1.,flat_*1.55-.55*clamp(y/1.9,0.,1.));}
 vec3 lay(vec3 p,float k){return vec3(p.x*(1.+.12*k),mix(p.y,.012+p.z*.006,k),mix(p.z,p.z*.25+p.y*.93,k));}\n`;
// Torn strips of it that rise like smoke. They hang on vertices of the figure.
function strips(mesh,count){
 const random=rnd(8123),g=mesh.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,used=[...new Set(g.index.array)],near=(x,y,z)=>{let best=0,q=1e9;for(const i of used){const d=(P.getX(i)-x)**2+(P.getY(i)-y)**2+(P.getZ(i)-z)**2;if(d<q){q=d;best=i}}return best};
 const at={position:[],normal:[],skinIndex:[],skinWeight:[],strip:[],breadth:[]},index=[],SEG=9;
 for(let n=0;n<count;n++){
  const head=n<6,arm=n>=6&&n<14,s=n%2?1:-1,y=head?1.66+.16*random():arm?.95+.5*random():.22+1.2*((n-14)/(count-14)),a=head?s*(1.2+1.9*random()):Math.PI+s*(.25+1.75*random()),i=arm?near(s*.36,y,-.05):near(.42*sin(a),y,.36*cos(a));
  const long=(head?.3:arm?.26:.34)+.26*random(),wide=(head?.034:arm?.036:.055)+.03*random(),phase=random()*6.28,from=at.position.length/3;
  for(let k=0;k<=SEG;k++)for(const q of [-1,1]){at.position.push(P.getX(i),P.getY(i),P.getZ(i));at.normal.push(N.getX(i),N.getY(i),N.getZ(i));at.skinIndex.push(I.getX(i),I.getY(i),I.getZ(i),I.getW(i));at.skinWeight.push(W.getX(i),W.getY(i),W.getZ(i),W.getW(i));at.strip.push(k/SEG,q,phase,long);at.breadth.push(wide)}
  for(let k=0;k<SEG;k++){const b=from+k*2;index.push(b,b+1,b+2,b+1,b+3,b+2)}
 }
 const out=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['skinWeight',4],['strip',4],['breadth',1]])out.setAttribute(k,new T.Float32BufferAttribute(at[k],n));out.setAttribute('skinIndex',new T.Uint16BufferAttribute(at.skinIndex,4));out.setIndex(index);return out;
}
export function asShadow(actor){
 const mesh=bodyOf(actor),blade=mesh.skeleton.bones.indexOf(actor.weapon),u={now:val(0),flat_:val(0),left:val(1),torn:val(0),step2:val(0),flash:val(0),keen:val(0),drag:val(vec())};
 const body=plain('Schattenabzug',s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader=('attribute vec4 tailoring;uniform float now,torn,step2;uniform vec3 drag;varying vec3 vRest,vN,vE;varying vec2 vKind;'+lay+s.vertexShader
   .replace('#include <project_vertex>',`
    ${slices}
    // It wavers like a flag, more towards the head.
    float up=clamp(transformed.y,0.,2.);transformed.x+=.016*up*sin(up*4.2-now*2.7)+.008*up*sin(up*9.-now*4.4);
    // What is near the floor comes after, as if it were being pulled along.
    transformed+=drag*.5*(1.-smoothstep(0.,1.35,up));
    float k=down(transformed.y);transformed=lay(transformed,k);vRest=position;vKind=vec2(step(BLADE,skinIndex.x+.5)*tailoring.y,k);
    #include <project_vertex>
    vE=-mvPosition.xyz;vN=normalize(transformedNormal);
    if(k>.0){vec3 ahead=normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz),over=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);
     // Lying flat, its edges are where the standing figure turned sideways.
     float turn=abs(dot(vN,ahead));vec3 e=normalize(vE);vN=mix(vN,e*turn+normalize(cross(e,over)+1e-4)*sqrt(max(0.,1.-turn*turn)),k);}`)).replaceAll('BLADE',blade.toFixed(1));
  s.fragmentShader='uniform float now,left,flash,keen,flat_;varying vec3 vRest,vN,vE;varying vec2 vKind;'+noise+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    float edge=1.-abs(dot(normalize(vN),normalize(vE))),n=wisp(vRest*1.4,now),g=grit(gl_FragCoord.xy),k=vKind.y,blade=step(.45,vKind.x);
    // Smoke along the outline, and at the feet while it stands.
    float there=1.-smoothstep(.5,1.02,edge+(n-.5)*.75)*(1.-.75*blade);there*=mix(smoothstep(-.06,.3,vRest.y+(n-.5)*.42),1.,max(k,blade));
    there*=smoothstep(-.02,.2,left*1.25-.12-(n*.75+.25*g));
    if(there<g*.94+.03)discard;
    // Black, with a slow violet vein in it.
    float vein=smoothstep(.7,.98,.5+.5*sin(vRest.y*8.-now*2.1+2.2*sin(vRest.x*9.+vRest.z*7.+now*.8)));
    outgoingLight=vec3(.0016,.0013,.0034)+vec3(.0085,.0035,.018)*vein*(1.-.6*k);
    outgoingLight+=vec3(.03,.034,.085)*pow(edge,3.2)*(1.-.55*k)*(1.+1.4*keen);
    outgoingLight+=blade*diffuseColor.rgb*vec3(.5,.62,1.)*(.12+.9*edge)*(1.+2.*keen)*(1.-.7*k);
    // Two holes, where the light of the room behind it seems to come through.
    vec2 q=vec2(abs(vRest.x)-.0315,vRest.y-EYE);q.y-=q.x*.34;float hole=smoothstep(1.,.5,length(q*vec2(48.,86.)))*step(.03,vRest.z);
    outgoingLight+=hole*vec3(1.5,1.62,2.1)*(.75+.5*keen);
    outgoingLight+=vec3(.55,.6,1.25)*flash*(.06+edge*edge);
    #include <opaque_fragment>`).replaceAll('EYE',EYE.toFixed(4));
 },{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const smoke=plain('Schattenfetzen',s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec4 strip;attribute float breadth;uniform float now,torn,step2,keen;uniform vec3 drag;varying vec3 vRest;varying vec2 vS;'+lay+`
   vec3 reach(vec3 o,vec3 out_,vec4 s,float v){vec3 way=normalize(out_*.75+vec3(0.,.8,0.));float a=now*2.5+s.z-v*4.4,b=now*1.7+s.z*2.3-v*3.1;
    return o-out_*.018+s.w*(1.+.35*keen)*(way*v+vec3(.34*sin(a),.12*sin(b),.34*cos(b))*v*(.35+.65*v))+drag*v*(.4+.6*v);}\n`+s.vertexShader
   .replace('#include <project_vertex>',`
    ${slices}
    vec3 away=normalize(objectNormal),mid=reach(transformed,away,strip,strip.x),next=reach(transformed,away,strip,strip.x+.06);float k=down(transformed.y);
    mid.y=max(mid.y,.02);next.y=max(next.y,.02);mid=lay(mid,k);next=lay(next,k);vRest=vec3(strip.z,strip.x*strip.w*2.,strip.y*.05);vS=strip.xy;
    vec4 mvPosition=modelViewMatrix*vec4(mid,1.);vec3 along=(modelViewMatrix*vec4(next-mid,0.)).xyz,over=(modelViewMatrix*vec4(0.,1.,0.,0.)).xyz;
    vec3 side=cross(along,mix(normalize(-mvPosition.xyz),normalize(over),k));side/=max(1e-5,length(side));
    mvPosition.xyz+=side*strip.y*breadth*pow(1.-strip.x*.97,.75)*(1.+.35*sin(strip.x*9.+strip.z-now*3.));gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader='uniform float now,left,flash;varying vec3 vRest;varying vec2 vS;'+noise+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    float n=wisp(vRest*2.,now),there=(1.-smoothstep(.3,1.05,vS.x+(n-.5)*.7))*(1.-smoothstep(.55,1.05,abs(vS.y)+(n-.5)*.5))*smoothstep(0.,.6,left);
    if(there<grit(gl_FragCoord.xy)*.94+.03)discard;
    outgoingLight=vec3(.0018,.0014,.004)+vec3(.013,.008,.03)*smoothstep(.2,1.,vS.x)+vec3(.3,.33,.7)*flash*.3;
    #include <opaque_fragment>`);
 },{vertexColors:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 mesh.material=body;mesh.castShadow=mesh.receiveShadow=false;mesh.boundingSphere=new T.Sphere(vec(0,.95,.6),2.6);
 const rags=new T.SkinnedMesh(strips(mesh,34),smoke);rags.name='Schattenfetzen';rags.bind(mesh.skeleton,mesh.bindMatrix);rags.frustumCulled=false;mesh.add(rags);
 const track=follow(actor,mesh),update=actor.update,dispose=actor.dispose;let torn=0,flash=0,keen=0,limp=0,sunk=0,last='',lastFlinch=0;
 return Object.assign(actor,{
  sink(k){sunk=clamp(k);u.flat_.value=max(sunk,limp)},fade(k){u.left.value=clamp(k);mesh.visible=k>.004},
  update(dt=1/60,o={}){
   update.call(actor,dt,o);const step=clamp(dt,0,.1),{action='idle',variant=0,progress=0,time=0}=o,hit=max(o.flash||0,o.flinch||0),key=action+variant,v=track(step);
   u.now.value=time%900;u.step2.value=Math.floor(time*16)%97;
   if(step&&hit>lastFlinch+.08)torn=1;lastFlinch=hit;
   // Between the blows of a row it is not quite there.
   if(step&&key!==last&&action==='attack'&&variant)torn=max(torn,.55);last=key;
   torn*=exp(-step*7);flash=hit>flash?hit:max(0,flash-step*6);const aims=['attack','delay','feint'].includes(action)?ramp(.1,.42,progress)*(1-ramp(.68,.9,progress)):0;keen=mix(keen,aims,step?1-exp(-step*12):1);
   // Knocked silly or beaten to its knees, it runs down like ink.
   const melt=action==='reel'?ramp(0,.12,progress)*(1-ramp(.72,.96,progress)):action==='open'?.6*ramp(0,.15,progress)*(1-ramp(.8,1,progress)):0;limp=mix(limp,melt*(.24+.05*sin(time*3.1)),step?1-exp(-step*10):1);
   u.torn.value=torn;u.flash.value=flash*.6;u.keen.value=keen;u.flat_.value=max(sunk,limp);
   const w=u.drag.value,k=step?1-exp(-step*5):1;w.lerp(v.multiplyScalar(-.16).clampLength(0,.55),k);
  },
  dispose(){rags.geometry.dispose();smoke.dispose();body.dispose();dispose.call(actor)}
 });
}
const EYE=1.681;

// A glass negative that walks: white hair, a black face, a glow like milk. A second,
// thinner exposure of the same figure stands beside it and never quite catches up.
export function asNegative(actor){
 const mesh=bodyOf(actor),u={now:val(0),left:val(1),torn:val(0),step2:val(0),flash:val(0),turned:val(0),off:val(vec())};
 const plate=plain('Negativ',s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec4 tailoring;uniform float torn,step2;varying vec3 vRest,vN,vE;varying vec4 vKind;\n'+s.vertexShader.replace('#include <project_vertex>',`${slices}\n#include <project_vertex>\n vRest=position;vKind=tailoring;vE=-mvPosition.xyz;vN=normalize(transformedNormal);`);
  s.fragmentShader='uniform float now,left,flash,turned,step2;varying vec3 vRest,vN,vE;varying vec4 vKind;'+noise+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec3 nn=normalize(vN);float facing=abs(dot(nn,normalize(vE))),edge=1.-facing,frame=step2*7.13,g=dust(floor(gl_FragCoord.xy*.62)+frame),n=wisp(vRest*1.3,now);
    // The plate thins out in flakes, and its rim is never still.
    float there=smoothstep(-.03,.22,left*1.3-.16-(n*.6+.4*g))*(1.-step(.93,edge+.25*(g-.5))*.7);
    // She has no feet: towards the floor there is nothing on the plate.
    there*=smoothstep(.09,.36,vRest.y+(n-.5)*.3);
    if(there<grit(gl_FragCoord.xy)*.94+.03)discard;
    // What the camera saw, and what is on the glass.
    float tone=pow(dot(diffuseColor.rgb,vec3(.3,.58,.12)),.4),key=.5+.5*dot(nn,normalize(vec3(-.45,.72,.5))),seen=(tone+.1)*(.3+1.05*key*key)+.25*vKind.y*pow(key,6.),dark=clamp(1.04-1.12*seen,0.,1.);
    vec3 glass=mix(vec3(.007,.02,.03),vec3(.07,.17,.2),smoothstep(.02,.42,dark));glass=mix(glass,vec3(.62,.63,.56),smoothstep(.34,.86,dark));glass=mix(glass,vec3(1.05,1.,.86),smoothstep(.84,1.02,dark));
    glass+=vec3(.3,.46,.48)*pow(edge,2.8)*.55;
    // For a moment, in its own flash, one sees who it was.
    vec3 alive=diffuseColor.rgb*(.25+1.5*key*key)*vec3(1.25,1.1,.95);glass=mix(glass,alive,turned);
    glass*=1.+(g-.5)*.42;
    float line=step(.988,dust(vec2(floor(vRest.x*70.+vRest.z*31.),frame)))*step(.35,dust(vec2(floor(vRest.y*6.),frame+3.)));glass+=line*vec3(.6,.62,.55);
    outgoingLight=glass*(1.+.12*sin(now*9.)*sin(now*5.3))+(1.-left)*vec3(.7,.72,.66)*.5+vec3(1.1,1.15,1.)*flash*(.12+edge);
    #include <opaque_fragment>`);
 });
 const veil=plain('Doppelbelichtung',s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='uniform float torn,step2;uniform vec3 off;varying vec3 vN,vE,vRest;\n'+s.vertexShader.replace('#include <project_vertex>',`${slices}\n transformed+=off*(.45+.55*clamp(transformed.y,0.,1.8));\n#include <project_vertex>\n vRest=position;vE=-mvPosition.xyz;vN=normalize(transformedNormal);`);
  s.fragmentShader='uniform float left,step2,flash;varying vec3 vN,vE,vRest;'+noise+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    float edge=1.-abs(dot(normalize(vN),normalize(vE))),g=dust(floor(gl_FragCoord.xy*.62)+step2*3.7);
    outgoingLight=vec3(.42,.56,.55)*(.02+.42*edge*edge)*(.55+.9*g)*smoothstep(0.,.5,left)*(1.+2.*flash)*smoothstep(.12,.5,vRest.y);
    #include <opaque_fragment>`);
 },{vertexColors:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
 mesh.material=plate;mesh.castShadow=mesh.receiveShadow=false;
 const twin=new T.SkinnedMesh(mesh.geometry,veil);twin.name='Doppelbelichtung';twin.bind(mesh.skeleton,mesh.bindMatrix);twin.boundingSphere=new T.Sphere(vec(0,.98,0),2.6);twin.renderOrder=3;mesh.add(twin);
 const track=follow(actor,mesh),update=actor.update,dispose=actor.dispose,goal=vec();let torn=0,flash=0,turned=0,lastFlinch=0;
 return Object.assign(actor,{
  fade(k){u.left.value=clamp(k);mesh.visible=k>.004},
  update(dt=1/60,o={}){
   update.call(actor,dt,o);const step=clamp(dt,0,.1),{action='idle',progress=0,time=0}=o,hit=max(o.flash||0,o.flinch||0),v=track(step),frame=Math.floor(time*12);
   u.now.value=time%900;u.step2.value=frame%97;if(step&&hit>lastFlinch+.08)torn=.8;lastFlinch=hit;torn*=exp(-step*8);flash=hit>flash?hit:max(0,flash-step*6);
   turned=action==='flash'&&progress>.5&&progress<.66?1:max(0,turned-step*3.4);
   // The second exposure trails behind, and jumps a little from frame to frame.
   const jump=sin(frame*12.9898)*43758.5453%1;goal.copy(v).multiplyScalar(-.17).clampLength(0,.5);goal.x+=.055+.03*jump+.03*sin(time*.9);goal.y+=.012*jump;u.off.value.lerp(goal,step?1-exp(-step*6):1);
   u.torn.value=torn;u.flash.value=flash*.5;u.turned.value=ramp(0,1,turned);
  },
  dispose(){veil.dispose();plate.dispose();dispose.call(actor)}
 });
}
