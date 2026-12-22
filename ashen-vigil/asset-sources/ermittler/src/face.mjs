// Face, hair and flat cap of the Ermittler, taken over from Nebelakten 3D (src/cast-faces.js).
import {PI, sin,cos,tau,abs,max,min,sqrt,pow,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,vec} from './tailor.mjs';

function features(c,p,b){
 const skin=shade(p.skin,.84,.69), lip=shade(0x844b3b,.93,.72);
 const width=1;
 const jaw=1;
 const rows=[
   [1.567,.021*jaw,.032,.047,0,.62],[1.576,.043*jaw,.056,.031,0,.8],
   [1.597,.065*jaw,.084,.005,0,.91],[1.616,.073,.093,-.002,0,.95],
   [1.641,.082,.093,-.002,0,.97],[1.667,.089,.092,-.002,0,1.02],
   [1.686,.088,.089,-.002,0,.83],[1.704,.089,.094,-.002,0,.93],
   [1.728,.094,.1,-.008],[1.756,.087,.093,-.011],[1.788,.064,.071,-.011],[1.804,.019,.023,-.01]
 ];
 c.bind(b.head);
 c.body(rows,(j,i,u)=>{
   let a=tau*u, blush=(j===5||j===4)&&cos(a)>.36?sin(a)**2*.54:0;
   return {...skin,g:skin.g*(1-.41*blush),b:skin.b*(1-.19*blush)};
 },24,(v,s,h,j,i)=>{
   v[0]*=width;
   if(h>0){
     v[2]+=rows[j][2]*(h**.69-h);
     v[2]+=j===5?.008*sin(s*PI)**2:j===6?-.0028*sin(s*PI)**2:0;
     if(j===4||j===5)v[3]*=.93+.13*sin(s*PI)**2;
     if(j===6||j===7)v[3]*=.89-.24*sin(s*PI)**2;
     if(j>7)v[3]*=.64;
     if(j<4)v[3]*=.79;
   }
   if(j<4){v[4]=b.jaw.index;v[5]=j===3?.18:.92}
   return v;
 });
 for(let s of [-1,1]){
    c.ball(.087*s*width,1.655,-.005,.014,.028,.016,shade(skin,.92),8,5);
    c.ball(.096*s*width,1.655,-.006,.006,.017,.009,shade(lip,.92),7,4);
 }
 // Nose bridge with flattened planes, soft tip, and two visible nostrils.
 const tip=.122;
 c.body([[1.641,.005,.006,.098,0,.65],[1.645,.012,.014,tip-.016,0,.79],[1.652,.012,.019,tip-.018],[1.661,.009,.016,tip-.02],[1.681,.007,.011,.09],[1.706,.009,.007,.083]],shade(skin,1.016),10);
 for(let s of [-1,1]){
   c.ball(s*.013,1.648,.098,.009,.008,.011,shade(skin,.9),7,4);
   c.ball(s*.0101,1.644,tip-.018,.0048,.0022,.004,shade(0x592f28),6,4);
 }
 // Mouth has a fixed upper arch and a separate hinged lower lip. Angular
 // corners keep the silhouette sharp on conversations at arm's length.
 const w=.023, y=1.619;
 const corners=.0002;
 c.bind(b.head);
 c.grid(2,8,(j,i,u)=>{
   const a=2*u-1,f=1-a*a;
   return [a*w,y+corners*a*a+([-1,.0002,.004][j]===-1?-.003:.0002+j*.0015)*f+.0013*sin(a*7)**2,.09+f*.0075+.001*j];
 },lip,false);
 c.grid(1,8,(j,i,u)=>{
    let a=2*u-1,f=1-a*a;
    return [a*w,y+corners*a*a-(1-j)*.006*f,.091+f*.006,1,b.jaw.index,1-j];
 },0x351b1b,false);
 c.bind(b.jaw);
 c.grid(2,8,(j,i,u)=>{
    let a=2*u-1,f=1-a*a;
    return [a*w,y+corners*a*a+(-.006+j*.0016)*f,.091+f*(.006+(j===1?.003:0))];
 },shade(lip,1.16),false);
 c.bind(b.head);
 // Cheek planes, upper lashes, eyes and deliberately asymmetric brows.
 const black=shade(0x221b1d), iris=shade(0x4c6066,1.26,.3);
 const brow=shade(p.hair,.67);
 for(let s of [-1,1]){
    const X=.036*s*width,Y=1.6815+.0005*s,Z=.0825;
   const eyeSize=.87;
   const at=(u,dy,depth=0)=>{
     const a=2*u-1,f=1-a*a;
     return [X+a*.020*eyeSize,Y+dy*eyeSize*f+s*.0013*a,Z+.003*f-.006*a*s-.0034*a*a+depth];
   };
   c.bind(b.eyes);
   c.grid(3,10,(j,i,u)=>at(u,[-.0066,-.0017,.002,.0084][j],.0018*sin(PI*j/3)),shade(0xdac6a9,.84,.57),false);
   c.ball(X,Y+.0005,Z+.004,.0081*eyeSize,.0086*eyeSize,.0036,iris,10,5);
   c.ball(X,Y+.0005,Z+.0067,.0053*eyeSize,.0058*eyeSize,.0023,black,8,4);
   c.ball(X-.002,Y+.0036,Z+.0084,.0018,.0018,.0013,bulb(0xffecc8,.28),6,3);
   c.pipe(Array.from({length:9},(_,i)=>at(i/8,.0087,.00033)),.00168,black,5,false);
   c.pipe(Array.from({length:8},(_,i)=>at(i/7,-.007,.00015)),.001,shade(skin,.46),4,false);
   c.bind(b.head);
   c.pipe(Array.from({length:8},(_,i)=>at(i/7,-.0124,-.00075)),.00146,shade(skin,.74),4,false);
   const slope=.002;
   const y0=1.6945+(s===1?.0019:.0002);
   c.pipe([[.013*s,y0-slope,.092,.002],[.023*s,y0+.003-slope,.091,.004],[.043*s,y0+.0045,.084,.0041],[.056*s,y0+.003+slope,.078,.003],[.066*s,y0+.0004+slope,.069,.00078]],.0033,brow,6);
 }
}

function hair(c,p,b){
 const color=shade(p.hair,.76,.69,0,1);
 c.bind(b.head);
 // Shorter at the brow, longer at the nape.
 const fringe=(q,s,h,j,i,u)=>{
   q[1]+=(j===0?.139:j===1?.077:0)*((h+1)*.5)**1.44;
   q[3]*=1+.098*sin(i*1.72+j*.42);return q;
 };
 c.body([[1.589,.081,.088,-.023,0,.52],[1.673,.098,.108,-.009],[1.745,.106,.116,-.011],[1.786,.091,.094,-.01],[1.807,.052,.054,-.008],[1.812,.015,.013,.003]],shade(color,.74),22,fringe);
 const lock=(points,r=.014,t=1,n=6)=>{
   c.pipe(points,r,shade(color,t),n);
   if(n>=7){
     const highlighted=points.map(([x,y,z,rad=r],j)=>{
       const d=vec(x,y-1.697,z+.006).normalize().multiplyScalar(rad*.946);
       return [x+d.x,y+d.y,z+d.z,rad*.098];
     });
     c.pipe(highlighted,.0015,shade(color,1.49*t),4,false);
   }
 };
 for(let j=0;j<20;j++){
   let a=tau*j/20;
   const u=sin(a),v=cos(a);
   if(v>.44)continue;
   const x=.095*u,z=.113*v-.01;
   const y=1.6+(v+.99)*.027+.011*sin(j*27);
   const k=0;
   const dx=.008*cos(j*6.79);
   lock([[x*.91,1.749,z*.9,.016],[x+dx*.5,1.695+dx,z,.017],[x*.9+.01+dx,1.653+dx,z*.96,.017],[x*.78+dx,1.627+.024*(v+1),z*.89,.011],[x*.88+dx*2-.006,y-k,z*.84,.0009]],.014,.84+.29*cos(j*4),7);
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
     const x=.091-i*.01;
     lock([[s*x,1.74,.041+i*.012,.016],[s*(x+.002),1.706,.057+i*.018,.015],[s*(x+.008),1.683-i*.005,.037+i*.014,.011],[s*(x+.004),1.646+i*.02,.032+i*.016,.001]],.01,.71+i*.29,6);
   }
 lock([[.054,1.759,.072,.012],[.026,1.739,.099,.016],[-.019,1.719,.105,.009],[-.046,1.703,.098,.001]],.012,1.06,7);
}

export function flatcap(c,p){
 c.bind('head');
 const hat=tweed(p.hat),shadow=shade(hat,.62);
 const declination=(v,s,h,j,i)=>{v[1]-=h*.014+s*.004;v[3]*=1+.044*cos(i*PI/2);return v};
 // Stiff overhanging visor, scalloped crown and pieced tweed seams.
 c.body([[1.719,.09,.086,.071,0,.38],[1.724,.095,.09,.071,0,.74],[1.731,.09,.087,.071]],shadow,24,(v,s,h)=>{v[1]-=.029*h+.012*s*s;return v});
 c.body([[1.714,.106,.117,-.002,0,.42],[1.737,.113,.124,-.001,0,.62],[1.753,.111,.126,-.002]],shadow,24,declination);
 const rows=[[1.735,.111,.13,-.004,0,.64],[1.747,.125,.141,.004],[1.765,.128,.145,.001],[1.79,.119,.13,-.004],[1.818,.086,.095,-.009],[1.832,.043,.049,-.003],[1.836,.009,.009,0]];
 c.body(rows,hat,32,(q,s,h,j,i)=>{q[1]-=h*.024*(1-j/6)+.004*s;q[3]*=.96+.057*sin(i*PI/2);return q});
 for(let j=0;j<8;j++){
    const a=PI*j/4,u=sin(a),v=cos(a);
    const seam=rows.map(([h,x,z,off],i)=>[x*u*1.004,h-v*.024*(1-i/6)-.004*u+.0007,off+v*z*1.005]);
    c.pipe(seam,.0027,shadow,5,false);
    c.pipe(seam.map(([x,y,z])=>[x+v*.003,y+.0003,z-u*.003]),.0011,shade(hat,1.32),4,false);
 }
 c.ball(0,1.836,0,.013,.006,.013,shadow,10,4);
 c.band(0,1.741,-.003,.119,.134,.0038,shade(hat,.88),24,declination);
 for(let j=0;j<4;j++) c.ball((j===0?-1:1)*.119,1.766,.024+j*.005,.002,.003,.003,bronze,6,3);
}

// `c` is the shape tool, `p` the colours. Everything hangs on the head.
export function visage(c,p){
 const b={head:'head',jaw:'head',eyes:'head'};
 features(c,p,b);hair(c,p,b);
}
