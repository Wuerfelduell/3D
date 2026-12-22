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
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x0b0f18,fog:false}));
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
// Smoke over the roofs, all chimneys in one draw call.
function chimneySteam(root,noise){
 // Every other house has a fire going, and so have the works beyond the roofs.
 const chimneys=(root.userData.pots||[]).filter((p,i)=>i%2===0).map(p=>[p.x,p.y,p.z]).concat([[118,24.2,3],[121,28.2,7],[126,25.2,41]]);
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();
 geo.index=plane.index;geo.attributes=plane.attributes;
 const seeds=[];
 for(let [x,y,z] of chimneys)for(let k=0;k<6;k++)seeds.push(x,y,z,k/6);
 geo.instanceCount=seeds.length/4;geo.setAttribute('stack',new T.InstancedBufferAttribute(new Float32Array(seeds),4));
 const u={clock:{value:0},cloud:{value:noise}};
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`
  uniform float clock;attribute vec4 stack;varying vec4 hatch;varying float strength,rise;
  void main(){
   // Every puff leaves the pot small and dense. The wind bends it over, and it
   // turns, spreads and thins out as it goes.
   float life=fract(clock*.052+stack.w+stack.x*1.72),puff=stack.x*3.1+stack.w*40.,big=stack.y>22.?2.3:1.;
   vec3 p=stack.xyz+big*vec3(life*life*7.5+life*1.2,life*(6.4-1.9*life),life*life*2.2+sin(puff+life*4.)*life*.7);
   vec4 m=modelViewMatrix*vec4(p,1.);float r=big*(.42+life*4.4),a=puff+life*(mod(stack.w*6.,2.)<1.?1.3:-1.3);
   vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;m.xy+=q*vec2(r,r*.94);
   gl_Position=projectionMatrix*m;rise=life;
   strength=(1.-life)*(1.-life*.55)*smoothstep(0.,.07,life);
   hatch=vec4(uv-.5,puff*.137,q.y);
  }`,fragmentShader:`varying vec4 hatch;varying float strength,rise;uniform sampler2D cloud;
  void main(){
   vec2 p=hatch.xy;float n=texture2D(cloud,p*.032+hatch.z).x,k=texture2D(cloud,p*.068+hatch.z*1.7+n*.02).y,f=n*.62+k*.38;
   float a=smoothstep(.5,.1,length(p)+(.5-f)*.55)*strength*smoothstep(.12,.7,f+.32-.3*rise);
   // Dark at the pot, silver on the upper side where the moon gets at it.
   gl_FragColor=vec4(mix(vec3(.034,.046,.064),vec3(.088,.116,.155),clamp(.25+rise*.7+hatch.w*.9+(f-.5)*.9,0.,1.)),a*.78);}`});
 const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;root.add(mesh);
 return time=>u.clock.value=time;
}
export function dawn(world,noise){
 const birds=rookery(world.root),chimney=chimneySteam(world.root,noise);
 return time=>{birds(time);chimney(time)};
}
