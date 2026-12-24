import {PI,sin,cos,max,min,abs,sqrt,clamp,mix} from './cast-mesh.js';

// Feet that stand on the ground. Whoever isn't walking keeps every foot where it
// is in the world until the body has moved or turned too far from it. Then the
// foot takes a step to where the body will be when it lands.
const wrap=a=>Math.atan2(sin(a),cos(a));
export function createFooting(count,{near=.12,far=.5,lift=.05,quick=.15,slow=.27,together=1}={}){
 const feet=Array.from({length:count},()=>({x:0,z:0,yaw:0,lift:0,pitch:0,t:1,dur:.2,fx:0,fz:0,fyaw:0,rise:0,span:0,tip:0}));
 let landed=0;
 const start=(q,dur)=>{q.fx=q.x;q.fz=q.z;q.fyaw=q.yaw;q.rise=q.lift;q.tip=q.pitch;q.t=0;q.dur=dur;q.span=0};
 return {
  feet,get landed(){return landed},
  // Puts a foot down where it is on screen. One in the air finishes its step.
  place(i,x,z,yaw,height=0,pitch=0){const q=feet[i];q.x=x;q.z=z;q.yaw=yaw;q.lift=height;q.pitch=pitch;q.t=1;if(height>.015)start(q,quick*1.2)},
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
    // A heel that was still up comes down softly.
    if(q.t>=1){q.lift=0;q.pitch=abs(q.pitch)>.002?q.pitch*Math.exp(-dt*15):0;return}
    const h=homes[i],before=q.t;q.t=min(1,q.t+dt/q.dur);
    const ahead=(1-q.t)*q.dur*.9,gx=h.x+vx*ahead,gz=h.z+vz*ahead,u=q.t*q.t*(3-2*q.t);
    q.span=max(q.span,Math.hypot(gx-q.fx,gz-q.fz));
    q.x=mix(q.fx,gx,u);q.z=mix(q.fz,gz,u);q.yaw=q.fyaw+wrap(h.yaw-q.fyaw)*u;
    // It leaves the ground heel first and gathers speed, and stays low over a short way.
    const up=sin(PI*q.t**.9);
    q.lift=q.rise*(1-u)+up*sqrt(up)*(lift*.6+min(.085,q.span*.16));
    q.pitch=q.tip*(1-u)+(.36*sin(PI*min(1,q.t*1.5))**1.4-.16*sin(PI*clamp(q.t*2-1)))*min(1,q.span/.42);
    if(before<1&&q.t>=1&&q.span>.14)landed++;
   });
  }
 };
}

// Height of the ankle and how far it moves ahead when a sole tips by pitch
// over its heel (below zero) or over the ball of the foot (above zero).
export const roll=(pitch,out=[0,0])=>{const z=pitch<0?-.085:.14,s=sin(pitch),c=cos(pitch);out[0]=.104*c+z*s;out[1]=z*(1-c)+.104*s;return out};
// Holds what touches the ground. The pose says where a foot should be. As long
// as it stands, it stays where it came down, and the difference is let go in the
// air. A foot that the body has turned or run away from makes a small hop.
export function createHolds(count){
 const all=Array.from({length:count},()=>({on:false,seam:false,known:false,X:0,Z:0,Yaw:0,x:0,z:0,yaw:0,lift:0,hop:1,hx:0,hz:0,hyaw:0,tx:0,tz:0,vx:0,vz:0,vyaw:0}));
 return {
  clear(){for(const h of all)Object.assign(h,{on:false,seam:false,known:false,x:0,z:0,yaw:0,lift:0,hop:1})},
  // The pose is about to jump: go on from where the feet are.
  seam(){for(const h of all)h.seam=true},
  // Something else moved this foot. It was last seen here.
  shown(i,x,z,yaw){Object.assign(all[i],{X:x,Z:z,Yaw:yaw,tx:x,tz:z,known:true,on:false,hop:1,vx:0,vz:0,vyaw:0})},
  // v: speed of the body. A pose never carries a foot much faster than that.
  update(i,dt,stands,x,z,yaw,off,v=0){
   const h=all[i];h.lift=0;if(h.known&&Math.hypot(x-h.tx,z-h.tz)>dt*(6+3*v))h.seam=true;h.tx=x;h.tz=z;
   if(!dt||off||!h.known){h.x=h.z=h.yaw=0;h.hop=1;h.on=false;h.known=!off}
   else{
    if(h.seam){h.x=h.X-x;h.z=h.Z-z;h.yaw=wrap(h.Yaw-yaw);if(h.hop<1){h.hx=h.x;h.hz=h.z;h.hyaw=h.yaw}}
    if(h.hop<1){
     h.hop=min(1,h.hop+dt/.17);const u=h.hop,k=1-u*u*(3-2*u);h.x=h.hx*k;h.z=h.hz*k;h.yaw=h.hyaw*k;h.lift=.05*sin(PI*u)**1.5;h.on=false;
    }else if(stands){
     if(h.on||h.seam){h.x=h.X-x;h.z=h.Z-z;h.yaw=wrap(h.Yaw-yaw)}
     h.on=true;const far=Math.hypot(h.x,h.z);
     if((far>.3||abs(h.yaw)>.8)&&!all.some(o=>o.hop<1)){h.hop=0;h.hx=h.x;h.hz=h.z;h.hyaw=h.yaw}
     else if(far>.42){h.x*=.42/far;h.z*=.42/far}
    }else{
     if(h.on)h.vx=h.vz=h.vyaw=0;h.on=false;
     for(let n=Math.ceil(dt/.01),q=dt/n;n--;)for(const [k,m] of [['x','vx'],['z','vz'],['yaw','vyaw']]){h[m]-=(h[k]*400+h[m]*40)*q;h[k]+=h[m]*q}
     h.lift=.016*Math.hypot(h.vx,h.vz);
    }
   }
   h.seam=false;h.X=x+h.x;h.Z=z+h.z;h.Yaw=yaw+h.yaw;return h;
  }
 };
}
