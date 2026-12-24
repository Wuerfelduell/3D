// What is left of the shift in the chimney: soot comes down in flakes, a few embers
// go out on the way, and all of it ends as a heap with wage slips in it. The heap is
// a thing of the place (clue-models-side.js), the flakes are one draw call that the
// graphics chip moves by itself.
import * as T from 'three';
import {rnd} from './carve.js';
const N=190,ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const vertexShader=`attribute vec4 some;uniform float age,amount,tall;varying vec2 q;varying vec3 ink;varying float deep,odd;
 void main(){
  // Each flake falls again and again, at its own pace, and lies still for a moment first.
  float pace=2.1+2.6*some.y,u=fract(age/pace+some.x),kind=some.w,turn=some.z*6.283,r=(.1+.62*sqrt(fract(some.x*7.31+some.y)))*(.55+.6*u);
  float h=tall*(.35+.65*fract(some.z*5.7)),fall=min(1.,u*1.18),floorAt=.012+.17*exp(-r*r*3.4);
  vec3 p=vec3(sin(turn)*r,max(floorAt,h*(1.-fall*(.35+.65*fall))),cos(turn)*r);
  float air=step(floorAt+.001,p.y);p.xz+=air*.07*vec2(sin(age*(1.7+some.x*2.)+turn),cos(age*(1.3+some.y*2.)+turn*2.));
  float hot=step(.8,kind),ash=step(.56,kind)*(1.-hot),size=mix(mix(.014+.024*some.y,.01+.015*some.y,ash),.006+.006*some.y,hot);
  float spin=age*(2.+5.*some.x)*air+turn,c=cos(spin),s=sin(spin);
  ink=mix(mix(vec3(.02,.017,.015),vec3(.2,.185,.17),ash),vec3(3.2,.95,.14)*(1.-u)*(.6+.4*sin(age*9.+turn*5.)),hot);deep=mix(.92,.0,hot);
  q=position.xy*2.;odd=some.x*40.;vec4 m=modelViewMatrix*vec4(p,1.);m.xy+=mat2(c,s,-s,c)*(position.xy*vec2(1.,mix(.35+.65*abs(cos(spin*.8)),1.,hot)))*size*2.;
  float on=smoothstep(0.,.08,amount-fract(some.x*3.7+some.z))*smoothstep(0.,.06,u)*smoothstep(1.,.9,u);ink*=on;deep*=on;
  gl_Position=on>.01?projectionMatrix*m:vec4(2.,2.,2.,1.);
 }`;
const fragmentShader=`varying vec2 q;varying vec3 ink;varying float deep,odd;void main(){
  float r=length(q)*(1.+.22*sin(atan(q.y,q.x)*3.+odd)+.14*sin(atan(q.y,q.x)*7.-odd)),a=1.-smoothstep(.62,.95,r);if(a<.01)discard;gl_FragColor=vec4(ink*a,deep*a);}`;
// heap: the finished heap, hidden until it is needed.
export function createSoot(heap){
 const r=rnd(6021),plane=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=plane.index;g.setAttribute('position',plane.attributes.position);
 g.setAttribute('some',new T.InstancedBufferAttribute(Float32Array.from({length:N*4},()=>r()),4));g.instanceCount=N;
 const u={age:{value:0},amount:{value:0},tall:{value:2}},flakes=new T.Mesh(g,new T.ShaderMaterial({name:'soot',uniforms:u,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
 flakes.frustumCulled=false;flakes.renderOrder=4;flakes.name='soot_flakes';
 const root=new T.Group();root.name='soot';root.add(heap,flakes);root.visible=false;
 return {root,
  // done: from 0, still a figure, to 1, all of it on the floor. thick: how much is in the air.
  fall(x,z,done,thick,dt){
   root.visible=done>0;root.position.set(x,0,z);u.age.value+=dt;u.amount.value=thick;u.tall.value=1.95-.75*done;flakes.visible=thick>.01;
   const k=ease(.05,1,done);heap.visible=k>.02;heap.scale.set(.5+.5*k,Math.max(.02,k),.5+.5*k);
  },
  hide(){root.visible=false}
 };
}
