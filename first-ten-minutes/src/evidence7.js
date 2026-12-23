import * as T from 'three';
import {Trove,prints,walk} from './clue-craft7.js';
import {glassware} from './clue-craft6.js';
import {Contact,noise} from './clue-craft2.js';
import {lights} from './evidence2.js';
import {canvas,rnd} from './carve.js';
import {shot} from './evidence3.js';
import {desk,tumbler,letter,marble,marbleR,coal,teaTin,basket,protest,ratCage} from './clue-models7.js';
// Physical traces of the seventh case and the close-ups that show them. The
// positions belong to plans7.js and CASE7.md.
const PI=Math.PI;
export const places={thorne_desk:[8.95,.8,5.75],thorne_letter:[13.05,1.2,8.1],marble:[16,0,12.8],tea_tin:[5,1.35,3.25],gowns:[26.5,0,9.6],benji_bed:[25.2,.5,4.1],sign:[34.4,0,31.5],cage:[36.98,0,27.05]};
// From below the chute to the banker's desk. Nobody walks back.
export const path=[[20.4,5.6],[19.7,6.9],[18.6,8],[17.1,9.7],[15.6,10.6],[13.8,10.7],[12,10.4],[10.9,9],[10.1,7.55]];
export const beds=[15.6,18,20.4,22.8,25.2].flatMap(x=>[[x,3.75,1],[x,15.25,-1]]);
export const views={
 thorne_desk:shot([8.86,1.32,6.5],[8.8,.84,5.74],29,.36),thorne_letter:shot([12.3,1.98,8.1],[13.03,1.2,8.1],26),chute:shot([17.9,1.75,11.6],[18.7,.05,7.7],40,.32),marble:shot([15.98,.42,13.32],[16,.02,12.8],21),
 tea_tin:shot([5.03,1.68,4.05],[5,1.42,3.26],24),gowns:shot([24.9,1.35,10.0],[26.4,.24,9.62],36),benji_bed:shot([24.2,1.95,6.3],[25.2,.5,4.45],38),dream_threads:shot([25.6,2.2,12.6],[19.5,2.0,7.6],56,.2)
};
// What drips from the laundry: a wet patch with a soft, frayed edge that shines a little.
export function wet(root,x,y,z,w,d){
 const n=noise(717),map=canvas(128,128,c=>{const im=c.createImageData(128,128);for(let i=0;i<16384;i++){const u=(i%128)/64-1,v=(i>>7)/64-1,k=Math.hypot(u,v)+.5*(n(u*2.2+9,v*2.2+9)-.5)+.14*(n(u*8+9,v*8+9)-.5);im.data[i*4+1]=255*Math.max(0,Math.min(1,(.8-k)/.2))}for(let i=3;i<65536;i+=4)im.data[i]=255;c.putImageData(im,0,0)});
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x0a100e,alphaMap:map,transparent:true,opacity:.62,depthWrite:false,roughness:.16,metalness:0,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 m.position.set(x,y,z);m.name='wet';m.receiveShadow=true;root.add(m);return m;
}
// Pale coal ash that has settled along the way of the bare feet, thick at the chute, thin at the arch.
function ash(root,way){
 const [x0,z0,x1,z1]=[14.5,4.2,22.4,12.4],N=192,n=noise(719),curve=new T.CatmullRomCurve3(way.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getPoints(60);
 const map=canvas(N,N,c=>{const im=c.createImageData(N,N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=x0+(x1-x0)*(i+.5)/N,z=z0+(z1-z0)*(j+.5)/N;let d=9;for(const p of curve)d=Math.min(d,Math.hypot(p.x-x,p.z-z));
  const wide=.55+.75*Math.max(0,1-Math.hypot(x-20.2,z-5.6)/3.6),k=Math.max(0,Math.min(1,(1-d/wide)*1.7))*(.35+.9*n(x*1.7,z*1.7))*(.55+.9*n(x*9,z*9)),e=Math.min(1,(x-x0)*2.2,(x1-x)*2,(z-z0)*2);
  im.data[(j*N+i)*4+1]=255*Math.max(0,Math.min(1,k*e));im.data[(j*N+i)*4+3]=255}c.putImageData(im,0,0)});
 const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x59544e,alphaMap:map,transparent:true,opacity:.85,depthWrite:false,roughness:1,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 m.position.set((x0+x1)/2,.0095,(z0+z1)/2);m.name='ash';m.receiveShadow=true;root.add(m);return m;
}
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Trove(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
function office(world){
 const root=new T.Group(),p=places;world.root.add(root);
 glassware(put(root,'thorne_desk',p.thorne_desk,0,18,desk).levels[0].object,tumbler,Trove);put(root,'thorne_letter',p.thorne_letter,-PI/2,16,letter,false);
 const m=new Contact();m.add(p.thorne_desk[0]-.48,p.thorne_desk[1]+.0012,p.thorne_desk[2]+.04,.66,.46,0,.7);m.add(...p.thorne_desk.map((v,i)=>i===1?v+.0014:v),.13,.13,0,.6);
 
 ash(root,path);const steps=walk(path);
 m.build(root);
 // Where the trail ends, two feet stand side by side, turned to the man in the chair.
 const [ex,ez]=path.at(-1);for(const s of [-1,1])steps.push([ex-.02+s*.062,0,ez-.26,PI+.18+s*.07,s>0,1]);
 const floor=new T.Group();floor.position.y=.013;root.add(floor);const trail=prints(floor,steps,{wet:0});
 put(root,'coal',p.marble,0,26,coal);const ball=put(root,'marble',p.marble,0,20,marble),glint=lights(ball,3,26,`p=vec3(.007*sin(position.x*9.),${(marbleR*1.7).toFixed(4)},.008*cos(position.y*9.));a=pow(max(0.,sin(time*(1.1+position.z*.7)+position.x*20.)),10.);`,'float s=max(0.,1.-d*2.),c=max(0.,1.-abs(q.x)*abs(q.y)*260.)*s;gl_FragColor=vec4(vec3(.75,1.,.8)*(s*s*.5+c*c)*a*force,1.);',26);glint.u.force.value=1;
 return (state,vision,time,dt=0,reading=null)=>{
  trail.material.emissiveIntensity=vision*.55;glint.u.time.value=time;ball.visible=reading==='marble'||!state.flags.includes('murmel_found');
 };
}
// Threads of light: ribbons that always face the camera, with a pulse that runs down
// to the cellar in the rhythm of sleep.
export function threads(root,lines){
 const N=72,pos=[],dir=[],at=[],index=[];
 lines.forEach(({points,loose=0,seed},l)=>{const c=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),L=c.getLength();for(let i=0;i<=N;i++){const t=i/N,p=c.getPointAt(t),d=c.getTangentAt(t);for(const s of [-1,1]){pos.push(p.x,p.y,p.z);dir.push(d.x,d.y,d.z,s);at.push(t,seed,loose,L)}if(i<N){const b=(l*(N+1)+i)*2;index.push(b,b+1,b+2,b+1,b+3,b+2)}}});
 const g=new T.BufferGeometry(),u={time:{value:0},force:{value:0}};g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('dir',new T.Float32BufferAttribute(dir,4));g.setAttribute('at',new T.Float32BufferAttribute(at,4));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`uniform float time;attribute vec4 dir,at;varying vec4 v;varying float e;void main(){v=at;e=dir.w;vec3 p=position;float mid=at.x*(1.-at.x)*4.,s=at.y*37.;
   // The loose end swings freely, all the others only tremble.
   mid=mix(mid,at.x*at.x*2.6,at.z);p+=vec3(sin(time*.7+s+at.x*7.),.6*sin(time*.9+s*1.7+at.x*9.),cos(time*.6+s*.7+at.x*6.))*mid*.055;
   vec4 c=modelViewMatrix*vec4(p,1.);vec3 d=mat3(modelViewMatrix)*dir.xyz,k=normalize(cross(d,c.xyz)+1e-5);c.xyz+=k*dir.w*(.014+.0016*-c.z);gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform float time,force;varying vec4 v;varying float e;void main(){float d=abs(e),core=pow(max(0.,1.-d),7.),halo=pow(max(0.,1.-d),2.),run=v.x*v.w*.55-time*.5,p=pow(.5+.5*cos(run*3.1416),14.),breath=.75+.25*sin(time*1.05);
   float ends=smoothstep(0.,.02,v.x)*(1.-v.z*smoothstep(.72,1.,v.x)*.75);vec3 c=mix(vec3(.46,.24,.95),vec3(.30,.80,.95),.35+.3*sin(v.y*20.));
   gl_FragColor=vec4((c*halo*.42+vec3(.92,.86,1.)*core*(.75+1.5*p*(1.-v.z))+c*halo*p*.7*(1.-v.z))*breath*force*ends*mix(1.,.62,v.z),1.);}`}));
 m.name='threads';m.frustumCulled=false;m.visible=false;m.renderOrder=3;root.add(m);return {mesh:m,u};
}
export function dreams(){
 const r=rnd(777),door=[3.12,1.75,12.2],out=beds.map(([x,z,s],i)=>{
  const benji=x>25&&s>0,j=(i-4.5)/10,y=2.5+r()*.8,arch=[13.6,2.75+j*.5,9.5+j*.9],hall=[8.2,2.95+j*.4,10.9+j*.7],near=[4.4,2.35+j*.2,12+j*.3];
  if(benji)return {seed:r(),loose:1,points:[near,hall,arch,[18.5,3.35,8],[23,3.45,5.4],[25.05,2.95,4.2],[25.3,2.2,4.0],[25.14,1.55,4.12],[25.26,1.12,3.98]]};
  // Up from the pillow in a slow curl, then over the other beds to the arch.
  const curl=[[0,.78,0],[.07,1.15,.05],[-.06,1.55,.12],[.05,2.0,.2]].map(([a,b,c])=>[x+a,b,z+s*c]),mid=(x+13.6)/2;
  return {seed:r(),points:[...curl,[x-.35,y,z+s*.75],[mid,y+.35,9.5+(z-9.5)*.42],arch,hall,near,door]};
 });return out;
}
function brigid(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'tea_tin',p.tea_tin,0,14,teaTin,false);put(root,'gowns',p.gowns,-PI/2,40,basket);wet(root,p.gowns[0]-.42,.012,p.gowns[2],.95,1.35);
 const m=new Contact();m.add(p.tea_tin[0]+.02,p.tea_tin[1]+.0012,p.tea_tin[2]+.01,.4,.2,0,.8);m.add(p.gowns[0],.012,p.gowns[2],.75,1.15,0,.85);
 // Five steps over a sheet that nobody has slept in, from the foot end to the pillow.
 const bed=new T.Group(),[x,y,z]=p.benji_bed,r=rnd(75);bed.position.set(x,y+.012,z);root.add(bed);prints(bed,[0,1,2,3,4,5].map(i=>{const s=i%2?1:-1;return [s*.085+(r()-.5)*.04+.05*Math.sin(i),0,.86-i*.2,PI+s*.12+(r()-.5)*.25,i%2===0,.95-i*.07]}),{length:.18,wet:0,name:'benji_bed'});m.build(root);
 const web=threads(root,dreams());
 return (state,vision,time,dt=0,reading=null)=>{const k=state.flags.includes('case_08_closed')||state.flags.includes('wren_beaten')?0:Math.max(vision,reading==='dream_threads'?1:0);web.mesh.visible=k>.01;web.u.force.value=k;web.u.time.value=time};
}
function lane(world){
 const root=new T.Group(),p=places;world.root.add(root);put(root,'sign',p.sign,PI,40,protest);put(root,'cage',p.cage,-.35,30,ratCage);
 const m=new Contact();m.add(p.sign[0],.012,p.sign[2]-.08,1.5,.5,0,.5);m.add(p.cage[0],.012,p.cage[2],.62,.46,-.35,.85);m.build(root);
 return state=>{root.visible=state.flags.includes('briefed_07')&&!state.flags.includes('case_08_closed')};
}
export function buildTraces(world,material){
 const make={kontor_thorne:office,waisenhaus:brigid,ashgrove:lane}[world.id];return make?make(world):()=>{};
}
