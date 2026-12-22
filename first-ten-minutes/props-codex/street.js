import {PI,TAU,rnd,tint} from '../src/carve.js';
import {iron,brass,gold,hide,ink,silver,facet,oval,stroke} from './craft.js';

export function seal(g){
  const rand=rnd(128), wax=0x171727, edge=0x39435b, frost=0x85e2dc;
  const rim=Array.from({length:32},()=>.058+rand()*.015);
  for(let i=0;i<32;i++){
    const p=(j,r,y)=>[Math.sin(j*TAU/32)*r,y,Math.cos(j*TAU/32)*r];
    const section=j=>[p(j,rim[j%32],0),p(j,rim[j%32]*.95,.009),
      p(j,.049,.015+.002*Math.sin(j)),p(j,.044,.009)];
    const a=section(i),b=section(i+1);
    for(let k=0;k<3;k++) g.rect(a[k],b[k],b[k+1],a[k+1],tint(k===1?edge:wax,.67+rand()*.42),.72);
  }
  g.turn(0,0,0,[[0,0],[0,.055],[.009,.044],[.009,0]],wax,.6,32);
  oval(g,0,.009,0,.037,.037,.0016,0x569799,24);
  for(const s of [-1,1]) stroke(g,.01,[[-.032,0],[-.016,.012*s],[0,.016*s],[.016,.012*s],[.032,0]],.0019,frost);
  g.post(0,.009,0,.011,.003,frost,.65,14);
  g.post(0,.012,0,.006,.001,ink,.8,12);
  g.post(-.003,.013,0,.002,.001,0xe3ffff);
  for(const [x,z,r] of [[.06,-.031,.01],[.074,-.039,.004],[-.055,.046,.006]])
    g.ball(x,.003,z,r,wax,.8,7,.003);
}

export function pole(g){
  g.rotate(0,.051,0,0,0,-PI/2,()=>{
    g.turn(0,0,0,[[-1.35,0],[-1.35,.032],[-1.31,.036],[-.86,.032],[-.83,.026],[1.18,.021],[1.18,0]],0x684128,.56,10);
    for(let i=0;i<12;i++)
      g.post(0,-1.31+i*.038,0,.036,.034,i%3?0x352524:hide,.45,9,.034);
    for(const y of [-1.35,-.856,-.79,.16,1.08])
      g.turn(0,y,0,[[0,.022],[.007,.039],[.036,.039],[.044,.022]],brass,.94,10);
    g.post(0,1.12,0,.032,.125,brass,.92,10,.024);
    g.line([[0,1.23,0],[0,1.35,.02],[-.008,1.44,.084],[-.029,1.45,.16],[-.05,1.39,.207]],.019,gold,.92,8);
    g.rod([-.05,1.39,.207],[-.062,1.27,.176],.019,brass,.95,8,.004);
    g.rod([0,1.17,0],[0,1.31,-.105],.018,brass,.9);
    g.rod([0,1.31,-.105],[0,1.39,-.16],.024,iron,.7,8,.051);
    for(let i=0;i<10;i++){
      const y=-.69+.17*i;
      g.ball(-.023,y,.009,.006,silver,.9,5,.013);
    }
  });
}

export function scratches(g){
  const rand=rnd(39);
  for(const s of [-1,1]) for(let j=0;j<4;j++){
    const x=s*(.11+j*.049), z=.13-.023*(j-1)**2;
    const point=(k,w,h)=>[x+w+s*k*(.006*j-.01)+.005*Math.sin(k+j),h,z-k*(.058+rand()*.006)];
    let a=point(0,-.003,.005),b=point(0,0,.001),c=point(0,.003,.004);
    for(let k=1;k<=5;k++){
      const d=point(k,-.008,.009),e=point(k,0,.001),f=point(k,.006,.006);
      g.rect(a,b,e,d,0x403931); g.rect(b,c,f,e,0xd4c19e);
      a=d;b=e;c=f;
    }
    for(let i=0;i<4;i++){
      const u=x+rand()*.045,v=z+rand()*.035,r=.004+rand()*.009;
      const a=[u-r,0,v+r],b=[u+r,0,v],c=[u,0,v-r],top=[u,.009,v];
      facet(g,a,b,top,0x988976);
      facet(g,b,c,top,0xb6a588);
      facet(g,c,a,top,0x897964);
    }
  }
}

// Toe sizes increase towards the inside of each foot.
export function prints(g){
  const water=0x62c5bc;
  for(let i=0;i<4;i++){
    const s=i%2?1:-1;
    g.at(.098*s,0,(i-1.5)*.49,-s*.11,()=>{
      for(const [x,z,w,d] of [[0,.087,.038,.045],[.017,.02,.026,.067],[0,-.045,.055,.047]])
        g.turn(s*x,0,z,[[0,w,d],[.002,w*.75,d*.75],[.004,0]],water,1.25,12);
      for(let j=-2;j<=2;j++){
        const r=.012-j*.002;
        g.post(j*s*.023,0,-.112+j*.008+.003*j*j,r,.004,0x85e5d7,1.3,8,r*.8);
      }
    });
  }
}

export function coins(g){
  const rand=rnd(41);
  for(let j=0;j<9;j++){
    g.at((j-4)*.21+rand()*.1,0,Math.sin(j*1.9)*.18,rand()*TAU,()=>{
      g.turn(0,0,0,[[0,0],[0,.029],[.005,.029],[.007,.026],[.006,.024],[.006,0]],j%3?0xb56b40:0x904933,.92,14);
      g.post(0,.006,0,.012,.0015,0xd59054,.85,8);
      g.box(.004,.007,.01,.016,.002,.006,0xd59054,.85);
    });
  }
  // Frayed edge, broken seam and a remaining thread.
  g.at(-.54,0,.23,.38,()=>{
    const edge=i=>[i*.019-.12,.008+.016*Math.sin(i*.72)**2,.09-rand()*.066];
    let a=edge(0);
    for(let i=0;i<13;i++){
      const b=edge(i+1),[x,h,z]=a;
      g.rect(a,b,[b[0],b[1],-.073],[x,h,-.073],tint(0x754b36,.67+rand()*.43));
      g.rod(a,[x+.005,.004,z+.026],.0016,0xad8151);
      g.rod([x,h+.001,-.058],[b[0]-.004,b[1]+.001,-.058],.0014,0xb99769,0,4);
      a=b;
    }
  });
}
