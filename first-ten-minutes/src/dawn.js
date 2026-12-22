import * as T from 'three';
import {rnd,TAU} from './carve.js';
// A few rooks crossing the sun. The hand, wrist and wingtips lag the breast
// on each downstroke. All birds share a dynamic mesh and a single material.
function rookery(root){
 const rand=rnd(286384),nodes=[],positions=[],indices=[];
 for(let i=0;i<13;i++){
  const lead=i%3,base=positions.length/3;
  const c=[77+rand()*19,11+lead*3.13+rand()*2.74,rand()*20+31];
  nodes.push({c,delay:rand()*8.637,s:rand()*.32+.724,lead});
  for(let k=0;k<12;k++)positions.push(0,0,0);
  for(let k of [0,6]){
   const j=base+k;indices.push(j,j+1,j+2,j+1,j+2,j+3,j+2,j+3,j+4,j+2,j+4,j+5);
  }
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(positions,3);geo.setIndex(indices);geo.setAttribute('position',pos);
 pos.setUsage(T.DynamicDrawUsage);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x493932,fog:false}));
 mesh.frustumCulled=false;root.add(mesh);
 return t=>{
  let j=0;
  for(let {c,delay,s,lead} of nodes){
   const a=t*(.084+lead*.013)+delay*.017-2.33;
   const x=c[0]+Math.cos(a)*16,y=c[1]+1.48*Math.sin(a*2+delay),z=c[2]+Math.sin(a)*24;
   const dir=Math.atan2(-16*Math.sin(a),24*Math.cos(a)),cs=Math.cos(dir),sn=Math.sin(dir);
   const phase=9.16*t+delay,flapping=.124+.876*Math.max(0,Math.sin(.825*t+delay));
   function point(r,h,d){pos.setXYZ(j++,x+(r*cs+d*sn)*s,y+h*s,z+(d*cs-r*sn)*s)}
   for(let side of [-1,1]){
    point(0,0,.187);point(0,-.021,-.231);
    const v=.12+.207*flapping*Math.sin(phase),u=v-.073+.233*flapping*Math.sin(phase-.73);
    point(.268*side,v,.127);point(.225*side,v,-.081);
    point(.593*side,u,-.126);point(.457*side,(u+v)*.5,-.116);
   }
  }
  pos.needsUpdate=true;
 };
}
// A shallow scattering layer outside the glass. Kept off the near walls so
// the scattering follows the skyline while walking under awnings.
function chimneySteam(root,noise){
 const chimneys=[[16.8,14.4,1.3],[27,16,1.4],[32.9,14.2,2.13],[63,16,2],[60,14.62,35.81],[43.9,13.8,36.98],[31,14,35],[96,20,19],[77,15,37]];
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();
 geo.index=plane.index;geo.attributes=plane.attributes;
 const seeds=[];
 for(let [x,y,z] of chimneys)for(let k=0;k<6;k++)seeds.push(x,y,z,k/6);
 geo.instanceCount=seeds.length/4;geo.setAttribute('stack',new T.InstancedBufferAttribute(new Float32Array(seeds),4));
 const u={clock:{value:0},cloud:{value:noise}};
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`
  uniform float clock;attribute vec4 stack;varying vec3 hatch;varying float strength;
  void main(){
   float life=fract(clock*.135+stack.w+stack.x*1.72);
   vec3 p=stack.xyz+vec3(life*life*6.,life*6.8,sin(life*3.+clock*.56)*life*1.5);
   vec4 m=modelViewMatrix*vec4(p,1.);float r=1.48+life*3.63;
   m.xy+=position.xy*vec2(r,r*1.4);
   gl_Position=projectionMatrix*m;
   strength=(1.-life)*smoothstep(0.,.16,life);
   hatch=vec3(uv,life+stack.x);
  }`,fragmentShader:`varying vec3 hatch;varying float strength;uniform sampler2D cloud;
  void main(){
   float d=distance(hatch.xy,vec2(.5));float a=(1.-smoothstep(.0,.48,d))*strength;
   float n=texture2D(cloud,hatch.xy*.024+hatch.z*.0086).x;
   n+=.32*texture2D(cloud,hatch.xy*.042-hatch.zz*.0093).x;
   gl_FragColor=vec4(.19,.178,.166,.296*a*smoothstep(.35,1.1,n));}`});
 const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;root.add(mesh);
 return time=>u.clock.value=time;
}
export function dawn(world,noise){
 const birds=rookery(world.root),chimney=chimneySteam(world.root,noise);
 return time=>{birds(time);chimney(time)};
}
