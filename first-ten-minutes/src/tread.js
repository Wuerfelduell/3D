import * as T from 'three';
import {PI,sin,cos,abs,max,min,sqrt,clamp,mix,ramp,vec} from './cast-mesh.js';

// Two legs that carry somebody who is no human. A foot stays where it came down
// while the body goes on over it, and steps when it has been left behind: far
// ahead at a walk, a hand's breadth when he only shifts. The body leans over the
// foot that stands, and sinks where a leg would be too short.
// legs: [{s, thigh, shin, foot}], every joint a child of the one before.
// home: how far the feet stand apart to the side and one before the other.
// near: how far a foot may be out of place. reach: seconds of way a stride covers.
const wrap=a=>Math.atan2(sin(a),cos(a)),turn=new T.Matrix4(),X=vec(),Y=vec(),Z=vec();
// The turn that lays Y along d and Z towards p.
const basis=(d,p,out)=>{Y.copy(d);Z.copy(p).addScaledVector(d,-p.dot(d));if(Z.lengthSq()<1e-6)Z.set(0,.3,1).addScaledVector(d,-d.z-.3*d.y);Z.normalize();X.crossVectors(Y,Z);return out.setFromRotationMatrix(turn.makeBasis(X,Y,Z))};
export function createTread(legs,{size=1,ankle=.08,ball=.11,home=[.14,.05],toe=.14,near=.15,reach=.27,lift=.07,quick=.21,slow=.36,knee=[.2,0,1],heavy=0,gather=.32}={}){
 const Q=()=>new T.Quaternion(),front=vec(0,0,1),feet=legs.map(l=>({...l,L1:l.shin.position.length(),L2:l.foot.position.length(),r1:basis(l.shin.position.clone().normalize(),front,Q()).invert(),r2:basis(l.foot.position.clone().normalize(),front,Q()).invert(),
  x:0,z:0,yaw:0,up:0,pitch:0,t:1,dur:.3,fx:0,fz:0,fyaw:0,heel:0,span:0,hip:vec(),at:vec()}));
 const hq=Q(),uq=Q(),lq=Q(),fq=Q(),E=new T.Euler(),d=vec(),p=vec(),e=vec(),state={sway:0,bob:0,landed:0,step:0,split:0};let known=false,sunk=0,sway=0,bob=0;
 // Before the arms: moves the hips over the feet, then sets the legs. The hips hang in
 // the figure, which stands at the root. kneel: per leg, how far that knee is on the floor.
 state.update=(dt,root,hips,way,{off=false,kneel=null,push=null,low=0,wide=1}={})=>{
  const yaw=root.rotation.y,c=cos(yaw),n=sin(yaw),r=root.position,v=Math.hypot(way.ahead,way.side),vx=way.ahead*n+way.side*c,vz=way.ahead*c-way.side*n;
  const stride=near+v*reach*mix(.62,1,clamp(abs(way.ahead)/(v+.01))),lead=v>.05?.5*(stride-near*.6)/v*ramp(.1,.6,v):0;state.landed=0;
  let worst=null,need=1,busy=0;
  feet.forEach((f,i)=>{
   // One leg takes the lunge, the other stays and pushes.
   const z=hips.position.z,lx=(f.s*home[0]*wide+hips.position.x*.85)*size,lz=(-f.s*home[1]+(push?.[i]||0)+z*(z>0===f.s<0?1:.55))*size;
   f.hx=r.x+lx*c+lz*n+vx*lead;f.hz=r.z-lx*n+lz*c+vz*lead;f.hyaw=yaw+f.s*toe+hips.rotation.y*.45;
   if(!known||!dt||off||Math.hypot(f.hx-f.x,f.hz-f.z)>1.6){f.x=f.hx;f.z=f.hz;f.yaw=f.hyaw;f.t=1;f.up=0;f.pitch=0;return}
   if(f.t<1){busy++;return}
   const want=Math.hypot(f.hx-f.x,f.hz-f.z)/stride+max(0,abs(wrap(f.hyaw-f.yaw))-.12)/.5;if(want>need){need=want;worst=f}
  });
  known=true;
  if(worst&&(!busy||need>1.7&&feet.every(f=>f.t>=1||f.t>.55))){worst.t=0;worst.dur=mix(slow,quick,clamp(max(v/2.2,(need-1)*.45)));worst.fx=worst.x;worst.fz=worst.z;worst.fyaw=worst.yaw;worst.heel=worst.pitch;worst.span=0}
  let over=0,rise=0;
  for(const f of feet){
   if(f.t<1){
    const gone=f.t+dt/f.dur,rest=(1-gone)*f.dur,gx=f.hx+vx*rest,gz=f.hz+vz*rest;f.t=min(1,gone);
    // A machine lifts, waits and stamps. A living leg swings through.
    const t=f.t,u=mix(t*t*(3-2*t),ramp(.22,.8,t),heavy),h=mix(sin(PI*t**.88)**1.4,ramp(0,.3,t)*(1-ramp(.74,1,t)**2),heavy);
    f.span=max(f.span,Math.hypot(gx-f.fx,gz-f.fz));f.x=mix(f.fx,gx,u);f.z=mix(f.fz,gz,u);f.yaw=f.fyaw+wrap(f.hyaw-f.fyaw)*u;
    const far=min(1,f.span/.4);f.up=h*(lift*(.45+.55*far)+.05*far);f.pitch=(.5*sin(PI*min(1,t*1.5))**1.3-.22*sin(PI*clamp(t*2-1)))*far*(1-.6*heavy)+f.heel*(1-ramp(0,.4,t));
    over-=f.s*sin(PI*t);rise+=sin(PI*t)*far;if(t>=1)state.landed=max(state.landed,far*(.5+.5*clamp(v)));
   }else{
    f.up=0;
    // The heel leaves the ground before the foot does.
    const lx=f.x-r.x,lz=f.z-r.z,behind=v>.2?-(lx*vx+lz*vz)/v/size:0;f.pitch=mix(f.pitch,.6*ramp(.14,.42,behind)*clamp(way.ahead,0,1),1-Math.exp(-dt*22));
   }
  }
  const k=dt?1-Math.exp(-dt*13):1;sway=mix(sway,over,k);bob=mix(bob,rise,k);state.sway=sway;state.bob=bob;state.step=busy;
  hips.position.x+=.034*sway*(1-low);hips.position.y+=(.022*bob-.012*clamp(v))*(1-low);hips.rotation.z-=.035*sway*(1-low);
  hips.updateMatrix();let short=0;
  feet.forEach((f,i)=>{
   const x=(f.x-r.x)/size,z=(f.z-r.z)/size,a=kneel?.[i]||0;f.at.set(x*c-z*n,ankle+f.up/size+max(0,sin(f.pitch))*ball,x*n+z*c+(1-cos(f.pitch))*ball);
   if(a)f.at.lerp(d.set(f.s*home[0]*.85+hips.position.x,ankle*.95,hips.position.z-gather),a);
   f.ahead=x*n+z*c;f.hip.copy(f.thigh.position).applyMatrix4(hips.matrix);
   if(f.t>=1||off)short=max(short,f.hip.y-f.at.y-sqrt(max(.01,(f.L1+f.L2-.006)**2-(f.at.x-f.hip.x)**2-(f.at.z-f.hip.z)**2)));
  });
  // How far the right foot is ahead of the left one, for arms and shoulders that swing against it.
  state.split=dt?mix(state.split,clamp((feet[0].ahead-feet[1].ahead)*-feet[0].s*2.2-home[1]*4.4,-1,1),1-Math.exp(-dt*16)):0;
  sunk=dt?mix(sunk,min(.2,max(0,short)),1-Math.exp(-dt*(short>sunk?30:9))):max(0,short);
  if(sunk>1e-4){hips.position.y-=sunk;hips.updateMatrix();for(const f of feet)f.hip.y-=sunk}
  hq.copy(hips.quaternion).invert();
  feet.forEach((f,i)=>{
   const a=kneel?.[i]||0,own=wrap(f.yaw-yaw);d.subVectors(f.at,f.hip);const l=clamp(d.length(),abs(f.L1-f.L2)+.03,f.L1+f.L2-.004);d.normalize();
   // Knees point where the feet point. Deep down they fall apart, and a kneeling one goes to the floor.
   p.set(f.s*knee[0]+sin(own),knee[1],knee[2]*cos(own));if(low)p.lerp(e.set(f.s*1.3,.35,.35),low);if(a)p.lerp(e.set(f.s*.12,-.75,.75),a);
   p.addScaledVector(d,-p.dot(d));if(p.lengthSq()<1e-5)p.set(0,0,1).addScaledVector(d,-d.z);p.normalize();
   const q=(f.L1*f.L1+l*l-f.L2*f.L2)/(2*l*f.L1),w=clamp(q,-1,1);e.copy(d).multiplyScalar(w).addScaledVector(p,sqrt(1-w*w));
   basis(e,p,uq).multiply(f.r1);d.multiplyScalar(l).addScaledVector(e,-f.L1).normalize();basis(d,p,lq).multiply(f.r2);
   f.thigh.quaternion.copy(hq).multiply(uq);f.shin.quaternion.copy(uq).invert().multiply(lq);
   fq.setFromEuler(E.set(f.pitch*(1-a)+1.3*a,own,0,'YXZ'));f.foot.quaternion.copy(lq.invert()).multiply(fq);
  });
  return state;
 };
 state.feet=feet;return state;
}
