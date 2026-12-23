// The twelve shadows Lucan Mews wears. They hang on his heels like spokes, one for every
// guest of the ball. Each mirror that breaks sets one of them free, and once he is beaten
// they lie about him on the floor like dropped coats, until they are allowed to go home.
import * as T from 'three';
import {canvas,rnd} from './carve.js';
import {guest} from './clue-craft6.js';
const {sin,cos,PI,min,max,exp}=Math,TAU=PI*2,ROWS=6,N=12;
// Where they lie, seen from where he kneels: x, z, direction, length.
const lying=[[-1.5,-.5,2.4,1.5],[-.7,.7,-1.9,1.55],[.5,1.1,.5,1.6],[1.5,.4,1.3,1.5],[2.5,1.7,-.5,1.55],[-2.3,1.0,-2.7,1.5],[-1.1,2.2,.2,1.6],[.9,2.6,2.2,1.5],[2.9,-.2,.9,1.5],[-2.9,-.4,1.7,1.45],[3.6,2.7,2.7,1.5],[-2.6,2.7,1.1,1.55]];
export class Borrowed{
 constructor(root){
  const r=rnd(1212),pos=[],at=[],index=[],map=canvas(512,160,c=>{c.filter='blur(4px)';for(let i=0;i<4;i++){c.save();c.translate(64+i*128,150);c.scale(124,132);guest(c,i,'#fff');c.restore()}});
  this.all=lying.map((l,i)=>({i,kind:[0,1,2,3,1,0,3,2,1,0,3,2][i],seed:r(),x:0,z:0,a:0,s:0,k:0,free:-1,due:-1}));
  for(const {i,kind,seed} of this.all){const b=pos.length/3;for(let j=0;j<=ROWS;j++)for(const u of [0,1]){pos.push(u-.5,j/ROWS,i);at.push((kind+u)/4,j/ROWS,seed)}for(let j=0;j<ROWS;j++){const q=b+j*2;index.push(q,q+1,q+3,q,q+3,q+2)}}
  const g=new T.BufferGeometry(),u=this.u={time:{value:0},map:{value:map},place:{value:Array.from({length:N},()=>new T.Vector4())},force:{value:new Float32Array(N)}};
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('at',new T.Float32BufferAttribute(at,3));g.setIndex(index);
  const m=this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   // place: x, z, direction, length. The feet stay where they are, the rest of it stirs.
   vertexShader:`attribute vec3 at;uniform vec4 place[${N}];uniform float force[${N}],time;varying vec3 v;varying float k;
    void main(){int i=int(position.z+.5);vec4 p=place[i];k=force[i];v=at;float s=at.z*40.,h=position.y,l=p.w*1.2;
     float a=p.z+h*(.2*sin(time*1.1+s)+.09*sin(time*3.7+s*2.3)*step(.6,sin(time*.8+s*1.7)));vec2 d=vec2(sin(a),cos(a));
     vec2 q=p.xy+d*(h-.06)*l+vec2(d.y,-d.x)*position.x*p.w*.97;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,.017,q.y,1.);}`,
   fragmentShader:`uniform sampler2D map;varying vec3 v;varying float k;
    void main(){float a=texture2D(map,v.xy).a;float rim=smoothstep(.04,.3,a)*(1.-smoothstep(.35,.85,a));vec3 c=mix(vec3(.004,.002,.012),vec3(.17,.105,.38),rim);gl_FragColor=vec4(c,smoothstep(.03,.4,a)*k*(1.-.3*v.y));}`}));
  m.name='borrowed';m.frustumCulled=false;m.renderOrder=-1;m.visible=false;root.add(m);
 }
 // on: he wears them. down: he has let go of them. gone: they are with their people again.
 set(mode,snap=false){if(mode===this.mode&&!snap)return;this.mode=mode;if(mode!=='gone')for(const s of this.all)s.free=s.due=-1;if(snap)this.snap=true}
 // One of them is free: after `wait` seconds it slides off along the floor.
 free(i,wait=0){const s=this.all[i];if(s&&s.free<0&&s.due<0)s.due=wait}
 // x, z: where he is. seen: false while he is inside a mirror. home: how many have left already, 0 to 1.
 update(dt,t,x,z,seen=true,home=0){
  this.u.time.value=t;const {place,force}=this.u,snap=this.snap;this.snap=false;let any=false;
  for(const s of this.all){
   const l=lying[s.i],star=this.mode==='on';let X,Z,a,len,k;
   if(this.mode==='down'&&home>s.i/N&&s.free<0)s.free=0;
   if(s.due>=0&&!snap&&(s.due-=dt)<0)s.free=0;
   if(s.free>=0&&!snap){
    // Towards the way out, faster and faster, and thinner on the way.
    s.free+=dt;const q=star?Math.atan2(s.x-x,s.z-z||.01):Math.atan2(15-s.x,16-s.z),v=.25+1.1*min(1,s.free/2);s.x+=sin(q)*v*dt;s.z+=cos(q)*v*dt;s.a+=Math.atan2(sin(q-s.a),cos(q-s.a))*(1-exp(-dt*3));s.k=max(0,.85*(1-s.free/5));
    s.s+=.12*dt;
   }else if(this.mode!=='gone'){
    if(star){a=s.i/N*TAU+.12*sin(t*.4+s.seed*9);X=x+sin(a)*.16;Z=z+cos(a)*.16;len=(1.15+.35*s.seed)*(seen?1:.1);k=seen?.72:0}
    else{X=x+l[0];Z=z+l[1];a=l[2];len=l[3]*.95;k=.85}
    const f=snap?1:1-exp(-dt*(star?9:2.6));if(star&&s.k<.02&&seen){s.x=X;s.z=Z;s.a=a}
    s.x+=(X-s.x)*(star?1:f);s.z+=(Z-s.z)*(star?1:f);s.a+=Math.atan2(sin(a-s.a),cos(a-s.a))*f;s.s+=(len-s.s)*f;s.k+=(k-s.k)*f;
   }else s.k=0;
   place.value[s.i].set(s.x,s.z,s.a,s.s);force.value[s.i]=s.k;any||=s.k>.004;
  }
  this.mesh.visible=any;
 }
}
