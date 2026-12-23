import * as T from 'three';
import {TAU,rnd} from './carve.js';
import {Relic,Contact} from './clue-craft2.js';
import {headstone,wreath,coffin,bites,stamp,spade,jacket,hymn,cashbook,takings,medallion,drift,musicbox,cylinder,works,wreck} from './clue-models2.js';
import {has} from './case.js';
// Physical traces of the second case and the close-ups that show them. The
// positions belong to plans.js.
export const views={
 grave:[[12.928,1.9,26.291],[12.078,-.22,23.741],45],shovel:[[57.785,1.452,25.883],[57.445,.882,24.903],34],jacket:[[49.195,1.48,26.143],[48.895,1.25,25.223],34],hymn:[[30.953,1.9,7.448],[30.873,1.05,6.398],24],
 draft:[[34.6,1.5,11],[32.6,.2,8.6],48],book:[[37.874,1.84,7.636],[38.014,.8,6.816],32],medallion:[[31.499,.92,16.695],[31.229,0,15.855],16],crypt_door:[[31.7,1.85,11.5],[32.1,-.8,8.6],44],
 musicbox:[[13.419,1.6,4.595],[13.089,1.16,3.575],32],stairs:[[14,1.6,16],[13,1.5,19.6],48]
};
// Small things are only drawn near the camera. Each clue is one mesh.
export function placed(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Relic(),lod=new T.LOD();g.at(0,0,0,angle,fn);lod.position.set(x,y,z);
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
const teal='vec3(.30,1.,.90)';
// Cold air from the joints of the ledger stone. Every stream is a narrow band
// that turns to the camera, so little of the screen is covered.
function coldAir(root,[x0,z0,x1,z1]){
 const from=[],way=[],at=[],index=[],r=rnd(300),w=x1-x0,d=z1-z0,round=2*(w+d);
 const band=(n,p,q,seed)=>{
  const base=from.length/3;for(let i=0;i<=n;i++)for(const s of [-1,1]){from.push(...p);way.push(...q);at.push(i/n,s,seed)}
  for(let i=0;i<n;i++){const k=base+i*2;index.push(k,k+1,k+3,k,k+3,k+2)}
 };
 const N=92;for(let i=0;i<N;i++){
  let a=(i+r()*.8)/N*round,p,q;
  if(a<w)[p,q]=[[x0+a,.05,z0],[0,-1]];else if((a-=w)<d)[p,q]=[[x1,.05,z0+a],[1,0]];else if((a-=d)<w)[p,q]=[[x1-a,.05,z1],[0,1]];else [p,q]=[[x0,.05,z1-(a-w)],[-1,0]];
  band(i%2?10:11,p,[q[0],q[1],.2+r()*r()*1.1],i%2?r()*.5:.5+r()*.5);
 }
 // The slow whirl over the stone: way.z below zero marks it. A seed above one
 // half makes a wide soft veil, below it a fine thread.
 for(let i=0;i<12;i++)band(26,[(x0+x1)/2,.12,(z0+z1)/2],[i*TAU/12+r()*.5,r(),-1],i%2?r()*.5:.5+r()*.5);
 const g=new T.BufferGeometry();for(const [k,v] of [['position',from],['way',way],['at',at]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(index);
 const u={time:{value:0},force:{value:0}};
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 way,at;uniform float time,force;varying vec3 v;varying float dim;
   vec3 path(float t){
    vec3 p=position;float k=at.z*41.;
    if(way.z>0.){
     // Out of the joint, down along the floor, then up in a curl.
     float reach=way.z*(.55+.45*force),s=t*reach;
     p.xz+=way.xy*(s*.75-.04)+vec2(-way.y,way.x)*(.16*sin(t*4.+k+time*.5)*t+.09*sin(time*.31+k)*t);
     p.y+=.03*sin(t*7.+k-time*1.1)*t+.3*t*t*t*(.3+way.z);
    }else{
     float a=way.x+t*3.6-time*.42,q=mix(.95,.22,t)*(.75+.35*way.y);
     p.xz+=vec2(sin(a),cos(a)*1.15)*q;p.y+=t*t*(.75+.5*way.y)+.03*sin(a*3.+k);
    }
    return p;
   }
   void main(){
    v=at;vec4 a=modelViewMatrix*vec4(path(at.x),1.),b=modelViewMatrix*vec4(path(at.x+.02),1.);
    vec2 d=normalize(b.xy/b.z*a.z-a.xy+vec2(1e-5));
    float veil=step(.5,at.z),w=way.z>0.?mix(.003+.014*at.x,.012+.13*at.x,veil):mix(.013,.1,veil)*sin(at.x*3.14159);
    a.xy+=vec2(-d.y,d.x)*at.y*w;dim=(way.z>0.?1.:.8)*mix(.26,.2,veil);gl_Position=projectionMatrix*a;
   }`,
  fragmentShader:`varying vec3 v;varying float dim;uniform float time,force;void main(){
    float t=v.x,k=v.z*41.;
    float edge=1.-v.y*v.y,a=edge*edge*smoothstep(0.,.1,t)*(1.-smoothstep(.35,1.,t))*(.62+.38*sin(t*9.-time*1.3+k+v.y*1.5));
    vec3 hue=mix(${teal},vec3(.08,.42,.5),smoothstep(.0,.8,t));
    gl_FragColor=vec4(hue,a*dim*force);
   }`}));
 m.name='draft';m.frustumCulled=false;root.add(m);
 return (time,force)=>{m.visible=force>.012;u.time.value=time;u.force.value=force};
}
// Single points of light: the glint on brass, sparks over the music box.
export function lights(root,count,size,vertex,fragment,most=64){
 const seeds=new Float32Array(count*3),r=rnd(count*7+1),g=new T.BufferGeometry(),u={time:{value:0},force:{value:0}};
 for(let i=0;i<seeds.length;i++)seeds[i]=r();g.setAttribute('position',new T.BufferAttribute(seeds,3));
 const p=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time,force;varying float a,k;void main(){vec3 p=vec3(0.);k=position.x;${vertex}
   vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(${size.toFixed(1)}/max(.3,-m.z),2.,${most.toFixed(1)});}`,
  fragmentShader:`uniform float force;varying float a,k;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);${fragment}}`}));
 p.frustumCulled=false;root.add(p);return {p,u};
}
function ebba(world){
 const root=new T.Group();world.root.add(root);
 placed(root,'grave',[11.5,0,24.4],0,34,g=>{
  g.rotate(.02,0,-1.5,-.045,.03,.035,headstone);
  g.rotate(.2,.125,-1.36,-.32,-.15,-.1,wreath);
  g.rotate(.05,-1.06,-.1,.1,.13,.02,coffin);
  g.at(0,0,-1.2,0,bites);
  g.rotate(1.3,.012,.5,0,.24,0,stamp);
 });
 // The barrel the spade leans on and the post with its hook belong to the hut.
 placed(root,'shovel',[57.2,0,25.26],0,20,g=>g.rotate(0,.012,0,-.4,.08,.05,spade));
 placed(root,'jacket',[48.6,1.678,25.18],.06,20,jacket);
 placed(root,'hymn',[30.7,1.05,6.4],.1,14,hymn,false);
 // The chest belongs to the chapel, its lid is .8 high with straps on it.
 placed(root,'book',[37.9,.801,6.78],0,12,g=>{g.at(.02,.008,.03,.07,cashbook);takings(g)},false);
 const brooch=placed(root,'medallion',[31.1,.011,15.9],.5,14,g=>{medallion(g);drift(g)},false);
 const m=new Contact();
 m.add(11.5,.012,22.98,.95,.6,0,.85);m.add(11.55,-1.06,24.3,.85,1.6,0,.8);
 m.add(57.2,.012,25.26,.3,.22,0,.9);
 m.add(30.7,1.051,6.4,.56,.7,.1,.85);m.add(37.92,.8035,6.81,.62,.46,.07,.8);m.add(38.28,.8035,6.72,.24,.24,0,.7);
 m.build(root);
 const dust=new Contact();dust.add(-.04,-.001,.03,.8,.62,0,-.55);dust.add(.03,.0005,-.005,.34,.26,0,.8);dust.build(brooch);
 const air=coldAir(root,[31.1,7.7,32.9,9.9]);
 const glint=lights(brooch,1,26,'p=vec3(.012,.018,.03);a=pow(max(0.,sin(time*1.9)),14.)+.5*pow(max(0.,sin(time*1.3+2.)),24.);','float s=max(0.,1.-abs(q.x*q.y)*340.)*max(0.,1.-d*2.);gl_FragColor=vec4(1.,.88,.62,a*(s*s+pow(max(0.,1.-d*2.),6.)));');
 return (state,vision,time,dt=0,focus=null)=>{
  brooch.visible=state.quests.medallion==='active'&&(!has(state,'medallion')||focus==='medallion');glint.u.time.value=time;
  air(time,Math.max(has(state,'cold_draft')?.13:0,vision*.95));
 };
}
function crypt(world){
 const root=new T.Group(),[X,Y,Z]=[13,1.03,3.6];world.root.add(root);
 const box=placed(root,'musicbox',[X,Y,Z],0,24,musicbox),rest=placed(root,'wreck',[X,Y,Z],0,24,wreck);
 const roll=placed(root,'cylinder',[X,Y,Z],0,16,cylinder);
 const m=new Contact();m.add(X,Y+.0015,Z,.56,.4,0,1);m.build(root);
 const sparks=lights(root,46,30,`float t=fract(position.z+time*(.05+.05*position.y)),b=position.x*6.283+t*3.4+time*.1;
   p=vec3(${X.toFixed(2)},${(Y+.14).toFixed(2)},${Z.toFixed(2)})+vec3(sin(b)*(.05+.2*t),t*.62,cos(b)*(.03+.12*t));a=sin(t*3.14159)*(.45+.55*sin(time*3.+position.y*40.));`,
  `gl_FragColor=vec4(${teal},max(0.,a)*force*(1.6*exp(-d*d*300.)+.5*max(0.,1.-d*2.)*exp(-d*d*22.)));`);
 let gone=1,was=null;
 return (state,vision,time,dt=0,focus=null)=>{
  const smashed=!!state.flags.box_destroyed||state.flags.includes('box_destroyed');if(smashed&&was===false)gone=0;was=smashed;gone=Math.min(1,gone+dt/1.4);
  box.visible=!smashed;rest.visible=smashed;sparks.p.visible=!smashed;sparks.u.time.value=time;sparks.u.force.value=.62+.38*vision;
  if(smashed){
   // It rolls along the altar until it tips against a splinter.
   const k=1-(1-gone)**3;roll.position.set(X-.3*k,Y+works-(works-.038)*Math.min(1,k*3),Z-.01+.3*k);roll.rotation.set(0,.3*k,0);roll.children[0].rotation.x=k*9;
  }else{roll.position.set(X-.003,Y+works,Z-.012);roll.rotation.set(0,0,0);roll.children[0].rotation.x=time*.42%TAU}
 };
}
export function buildTraces(world,material){return world.id==='crypt'?crypt(world):ebba(world)}
