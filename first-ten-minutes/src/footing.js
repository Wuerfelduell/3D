import {PI,sin,cos,max,min,abs,clamp,mix} from './cast-mesh.js';

// Feet that stand on the ground. Whoever isn't walking keeps every foot where it
// is in the world until the body has moved or turned too far from it. Then the
// foot takes a step to where the body will be when it lands.
const wrap=a=>Math.atan2(sin(a),cos(a));
export function createFooting(count,{near=.12,far=.5,lift=.05,quick=.15,slow=.27,together=1}={}){
 const feet=Array.from({length:count},()=>({x:0,z:0,yaw:0,lift:0,pitch:0,t:1,dur:.2,fx:0,fz:0,fyaw:0,rise:0,span:0}));
 let landed=0;
 const start=(q,dur)=>{q.fx=q.x;q.fz=q.z;q.fyaw=q.yaw;q.rise=q.lift;q.t=0;q.dur=dur;q.span=0};
 return {
  feet,get landed(){return landed},
  // Puts a foot down where it is on screen. One in the air finishes its step.
  place(i,x,z,yaw,height=0){const q=feet[i];q.x=x;q.z=z;q.yaw=yaw;q.lift=height;q.pitch=0;q.t=1;if(height>.015)start(q,quick*1.2)},
  step(i,dur){const q=feet[i];if(q.t>=1)start(q,dur)},
  // homes: where each foot belongs now. vx, vz: speed of the body in the world.
  update(dt,homes,vx=0,vz=0){
   const v=Math.hypot(vx,vz);let busy=0,worst=-1,need=1;
   feet.forEach((q,i)=>{
    const h=homes[i];
    if(q.t<1){busy++;return}
    const off=Math.hypot(h.x-q.x,h.z-q.z),want=off/near+abs(wrap(h.yaw-q.yaw))/.55;
    if(want>need){need=want;worst=i}
    // Never leave a leg behind.
    if(off>far){const k=1-far/off;q.x+=(h.x-q.x)*k;q.z+=(h.z-q.z)*k}
   });
   if(worst>=0&&(busy<together||busy<count-1&&need>2.6&&feet.every(q=>q.t>=1||q.t>.45)))start(feet[worst],mix(slow,quick,clamp(max(v/2.2,(need-1)/3))));
   feet.forEach((q,i)=>{
    if(q.t>=1){q.lift=0;q.pitch=0;return}
    const h=homes[i],before=q.t;q.t=min(1,q.t+dt/q.dur);
    const ahead=(1-q.t)*q.dur*.9,gx=h.x+vx*ahead,gz=h.z+vz*ahead,u=q.t*q.t*(3-2*q.t);
    q.span=max(q.span,Math.hypot(gx-q.fx,gz-q.fz));
    q.x=mix(q.fx,gx,u);q.z=mix(q.fz,gz,u);q.yaw=q.fyaw+wrap(h.yaw-q.fyaw)*u;
    q.lift=q.rise*(1-u)+sin(PI*q.t**.85)*(lift*.6+min(.12,q.span*.2));
    q.pitch=.45*sin(PI*min(1,q.t*1.5))*min(1,q.span/.35)-.18*sin(PI*clamp(q.t*2-1))*min(1,q.span/.35);
    if(before<1&&q.t>=1&&q.span>.14)landed++;
   });
  }
 };
}
