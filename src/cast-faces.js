import {PI, sin,cos,tau,abs,max,min,sqrt,pow,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,vec} from './cast-mesh.js';

function features(c,p,b){
 const skin=shade(p.skin,.84,.69), lip=shade(p.lady?0x893f36:0x844b3b,.93,.72);
 const width=p.warden?1.09:p.id==='pip'?.96:p.lady?.95:1;
 const jaw=p.warden?1.18:p.lady?.87:p.old?.91:1;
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
     if(j>7)v[3]*=p.cap||p.id==='rook'?.64:.84;
     if(!p.lady&&p.id!=='pip'&&j<4)v[3]*=.79;
   }
   if(j<4){v[4]=b.jaw.index;v[5]=j===3?.18:.92}
   return v;
 });
 for(let s of [-1,1]){
    c.ball(.087*s*width,1.655,-.005,.014,.028,.016,shade(skin,.92),8,5);
    c.ball(.096*s*width,1.655,-.006,.006,.017,.009,shade(lip,.92),7,4);
    if(p.id==='marlowe'||p.id==='greta')c.ball(.092*s*width,1.629,.002,.006,.008,.006,brass,7,4);
 }
 // Nose bridge with flattened planes, soft tip, and two visible nostrils.
 const tip=p.warden?.129:p.lady||p.id==='pip'?.113:.122;
 c.body([[1.641,.005,.006,.098,0,.65],[1.645,.012,.014,tip-.016,0,.79],[1.652,.012,.019,tip-.018],[1.661,.009,.016,tip-.02],[1.681,.007,.011,.09],[1.706,.009,.007,.083]],shade(skin,1.016),10);
 for(let s of [-1,1]){
   c.ball(s*.013,1.648,.098,.009,.008,.011,shade(skin,.9),7,4);
   c.ball(s*.0101,1.644,tip-.018,.0048,.0022,.004,shade(0x592f28),6,4);
 }
 // Mouth has a fixed upper arch and a separate hinged lower lip. Angular
 // corners keep the silhouette sharp on conversations at arm's length.
 const w=p.warden?.029:p.id==='pip'?.019:.023, y=1.619;
 const corners=p.lady?.002:p.old?-.0035:.0002;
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
 const black=shade(0x221b1d), iris=shade(p.old?0x506671:p.id==='greta'?0x586348:p.id==='pip'?0x715238:0x4c6066,1.26,.3);
 const brow=shade(p.hair,p.old?.39:.67);
 for(let s of [-1,1]){
    const X=.036*s*width,Y=1.6815+.0005*s,Z=.0825;
   const eyeSize=p.id==='pip'?1.04:p.old?.78:p.lady?.95:.87;
   const at=(u,dy,depth=0)=>{
     const a=2*u-1,f=1-a*a;
     return [X+a*.020*eyeSize,Y+dy*eyeSize*f+s*.0013*a,Z+.003*f-.006*a*s-.0034*a*a+depth];
   };
   c.bind(b.eyes);
   c.grid(3,10,(j,i,u)=>at(u,[-.0066,-.0017,.002,.0084][j],.0018*sin(PI*j/3)),shade(0xdac6a9,.84,.57),false);
   c.ball(X,Y+.0005,Z+.004,.0081*eyeSize,.0086*eyeSize,.0036,iris,10,5);
   c.ball(X,Y+.0005,Z+.0067,.0053*eyeSize,.0058*eyeSize,.0023,black,8,4);
   c.ball(X-.002,Y+.0036,Z+.0084,.0018,.0018,.0013,bulb(0xffecc8,.28),6,3);
   c.pipe(Array.from({length:9},(_,i)=>at(i/8,.0087,.00033)),p.lady?.00215:.00168,black,5,false);
   c.pipe(Array.from({length:8},(_,i)=>at(i/7,-.007,.00015)),.001,shade(skin,.46),4,false);
   c.bind(b.head);
   c.pipe(Array.from({length:8},(_,i)=>at(i/7,-.0124,-.00075)),.00146,shade(skin,.74),4,false);
   const slope=p.id==='greta'?-.005:p.warden||p.id==='marlowe'?.004:p.id==='pip'?.001:.002;
   const y0=1.6945+(s===1?.0019:.0002);
   c.pipe([[.013*s,y0-slope,.092,.002],[.023*s,y0+.003-slope,.091,.004],[.043*s,y0+.0045,.084,.0041],[.056*s,y0+.003+slope,.078,.003],[.066*s,y0+.0004+slope,.069,.00078]],.0033,brow,6);
   if(p.old){
     c.pipe([[s*.055,1.673,.075],[s*.066,1.669,.067],[s*.077,1.671,.053]],.0012,shade(skin,.58),4,false);
     c.pipe([[s*.02,1.643,.093],[s*.027,1.636,.09],[s*.031,1.615,.087,.0003]],.0016,shade(skin,.63),4);
   }
 }
 if(p.warden){
   for(let s of [-1,1]){
     c.pipe([[s*.001,1.633,.102,.008],[s*.015,1.634,.103,.012],[s*.033,1.628,.097,.012],[s*.046,1.612,.084,.009],[s*.051,1.606,.077,.001]],.009,shade(p.hair,.85),8);
     for(let i=0;i<5;i++){
       let d=i*.003;
       c.pipe([[s*.005,1.637-d,.112,.0015],[s*.028,1.636-d,.106,.002],[s*.044,1.629-d,.096,.0017],[s*.054,1.614-d,.078,.0004]],.002,i%2?shade(p.hair,1.5):shade(p.hair,.57),4,false);
     }
   }
   c.bind(b.jaw);
   c.body([[1.553,.028,.017,.058],[1.563,.051,.041,.045],[1.588,.072,.077,.019],[1.604,.075,.09,.005]],shade(p.hair,.82),14,(q,s,h,j)=>{q[1]-=.006*abs(s);q[3]*=1+.13*sin(s*18+j*.32);return q});
 }else if(p.id==='barnaby'){
   c.bind(b.jaw);
   for(let i=0;i<16;i++){
      const a=i/15*2.7-1.35;
      const x=.061*sin(a),z=.089*cos(a)+.002;
      c.pipe([[x,1.601,z,.0025],[x*.86,1.575+.01*abs(sin(a)),z-.001,.0004]],.002,shade(p.hair,.42),4);
   }
 }
 c.bind(b.head);
 if(p.id==='pimm'){
   for(let s of [-1,1]){
     c.pipe(Array.from({length:17},(_,j)=>{
       const a=tau*j/16;
       return [s*(.037+.026*cos(a)),1.667+.022*sin(a),.101-.0076*cos(a)];
     }),.0019,brass,5,false);
     c.pipe([[s*.063,1.672,.093],[s*.077,1.677,.063],[s*.094,1.676,0]],.0018,bronze,5);
   }
   c.pipe([[-.011,1.669,.109],[0,1.675,.113],[.011,1.669,.109]],.0019,brass,5);
 }
}

function hair(c,p,b){
 const color=shade(p.hair,.76,.69,0,1);
 c.bind(b.head);
 // Shorter at the brow, longer at the nape.
 const fringe=(q,s,h,j,i,u)=>{
   q[1]+=(j===0?.139:j===1?.077:0)*((h+1)*.5)**1.44;
   q[0]*=p.warden?1.09:1;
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
 const long=p.id==='barnaby'||p.id==='greta';
 for(let j=0;j<20;j++){
   let a=tau*j/20;
   const u=sin(a),v=cos(a);
   if(v>.44)continue;
   const x=.095*u,z=.113*v-.01;
   const y=1.6+(v+.99)*.027+.011*sin(j*27);
   const k=long?.035:0;
   const dx=.008*cos(j*6.79);
   lock([[x*.91,1.749,z*.9,.016],[x+dx*.5,1.695+dx,z,.017],[x*.9+.01+dx,1.653+dx,z*.96,.017],[x*.78+dx,1.627+.024*(v+1),z*.89,.011],[x*.88+dx*2-.006,y-k,z*.84,.0009]],.014,.84+.29*cos(j*4),7);
 }
 if(p.id==='marlowe'||p.id==='pimm'){
   const a=p.id==='marlowe'?1.746:1.795;
   c.ball(.032,a,-.109,.073,.071,.072,color,14,9);
   for(let j=0;j<8;j++){
     let h=a+(j-3.5)*.014;
     const r=.075*sqrt(1-((h-a)/.084)**2);
     c.pipe(Array.from({length:13},(_,i)=>[.032+r*sin(tau*i/12),h+.011*cos(PI*i/6),-.109+r*cos(tau*i/12)]),.009,shade(color,.85+.25*sin(j*2.28)),6,false);
   }
   c.pipe([[-.044,a+.055,-.102],[.096,a+.007,-.131]],.0039,brass,6);
   c.ball(.097,a+.007,-.131,.009,.009,.009,pewter,6,4);
   for(let k=0;k<8;k++){
     const y=.009*k;
     lock([[-.093,1.693+.003*k,.021,.011],[-.078,1.727+y*.49,.081,.019],[-.049,1.74+y*.55,.094-y*.47,.019],[.017,1.735+y*.82,.104-y*.62,.017],[.053,1.725+y*.61,.083-y*.42,.015],[.081,1.701+y*.46,.061-y*.27,.009],[.092,1.668+y*.2,.041,.001]],.013,.84+.34*sin(k*1.49),7);
   }
   lock([[-.049,1.744,.103,.015],[-.04,1.734,.11,.015],[.002,1.731,.111,.013],[.048,1.718,.094,.011],[.08,1.671,.06,.003]],.012,1.19,7);
   if(p.id==='marlowe'){
     lock([[.044,1.75,.096,.015],[.085,1.714,.069,.015],[.1,1.681,.037,.012],[.099,1.653,.047,.01],[.087,1.649,.049,.004]],.011,1.09,7);
     lock([[-.064,1.757,.074,.013],[-.094,1.717,.047,.018],[-.092,1.684,.035,.012],[-.085,1.67,.04,.003]],.016,.86,7);
   }
 }else if(p.warden||p.id==='barnaby'){
   for(let k=0;k<8;k++){
     const s=k%2?1:-1,u=(k/7-.5)*.143;
     const h=.016*sin(k*1.32);
     lock([[u,1.718+h,.078,.008],[u+.014,1.756+h,.089,.019],[u+.003,1.785+h,.067,.022],[u+.012,1.798+h,.004,.023],[u+.028,1.78-h,-.079,.014],[u+.029,1.76-h,-.103,.001]],.019,.94+.32*sin(k*1.8),7);
   }
   for(let s of [-1,1]){
     for(let k=0;k<4;k++){
       const y=1.701+k*.016;
       lock([[s*.077,y,.055,.011],[s*.096,y+.009,.023,.016],[s*(.106-.002*k),y+.022,-.027,.017],[s*.092,y+.011,-.073,.014],[s*(.094+.006*cos(k)),y+.025+.011*sin(k),-.107,.001]],.016,.71+.191*k,7);
     }
     lock([[s*.085,1.718,.041,.02],[s*.092,1.669,.033,.015],[s*.073,1.633,.044,.007]],.014,.88,7);
   }
   if(!p.warden){
     lock([[-.024,1.783,.056,.02],[.019,1.754,.104,.019],[.042,1.721,.106,.015],[.026,1.681,.107,.002]],.018,.91,7);
     lock([[.017,1.799,.043,.018],[.05,1.753,.088,.027],[.091,1.711,.083,.012],[.089,1.689,.065,.002]],.02,.68,7);
   }
 }else{
   for(let s of [-1,1])for(let i=0;i<3;i++){
     const x=.091-i*.01;
     lock([[s*x,1.74,.041+i*.012,.016],[s*(x+.002),1.706,.057+i*.018,.015],[s*(x+.008),1.683-i*.005,.037+i*.014,.011],[s*(x+.004),1.646+i*.02,.032+i*.016,.001]],.01,.71+i*.29,6);
   }
   if(p.id!=='rook')lock([[.054,1.759,.072,.012],[.026,1.739,.099,.016],[-.019,1.719,.105,.009],[-.046,1.703,.098,.001]],.012,1.06,7);
 }
}

function flatcap(c,p){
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

function police(c,p){
 const wool=cloth(p.hat),trim=leather(0x271f1f);
 c.body([[1.699,.131,.148,0],[1.711,.139,.154,.001],[1.721,.115,.129,-.001],[1.759,.108,.122,-.002],[1.827,.092,.097,-.015],[1.874,.049,.058,-.017],[1.88,.022,.024,-.015]],(j)=>j<2?trim:wool,24,(q,s,h,j)=>{q[1]+=(j<2?.04:0)*s*s;return q});
 c.band(0,1.748,0,.113,.127,.013,leather(0x292430),20);
 c.body([[1.873,.042,.042,-.015],[1.891,.025,.025,-.015],[1.902,.022,.022,-.015],[1.91,.01,.01,-.015]],bronze,12);
 c.ball(0,1.88,-.015,.026,.008,.026,brass,10,5);
 c.ball(0,1.782,.116,.032,.039,.008,brass,10,6);
 c.ball(0,1.78,.122,.023,.024,.004,bronze,10,5);
 for(let j=0;j<10;j++){
    const a=j*PI/5;
    c.face([.025*cos(a-.287),1.78+.025*sin(a-.287),.126],[.044*cos(a),1.78+.043*sin(a),.123],[.025*cos(a+.287),1.78+.025*sin(a+.287),.126],gilt);
 }
 c.ball(0,1.78,.125,.016,.018,.004,gilt,8,4);
 c.ball(0,1.78,.13,.009,.012,.004,wool,8,4);
}

function kerchief(c,p){
 const linen=cloth(p.hat);
 const rows=[[1.628,.108,.115,-.026,0,.49],[1.68,.112,.129,-.017],[1.718,.117,.127,-.011],[1.773,.102,.114,-.013],[1.818,.061,.077,-.002],[1.83,.012,.019,0]];
 const warp=(q,s,h,j,i)=>{
    q[1]+=max(0,.14-.032*j)*max(0,h)**1.3+.021*abs(s)*(1-j*.2);q[3]*=1+.14*sin(i*.972+j*.8);return q;
 };
 c.body(rows,linen,24,warp);
 for(let j=0;j<3;j++){
   c.band(0,1.628+j*.012,-.026,.111,.12,.005,j===1?cloth(0xb78a5d):cloth(0x80502e),24,(q,s,h)=>warp(q,s,h,0,0));
 }
 c.ball(-.105,1.637,-.054,.031,.028,.029,shade(linen,.71),8,5);
 c.braid([[-.107,1.638,-.066,.022],[-.141,1.594,-.099,.029],[-.169,1.541,-.131,.034],[-.163,1.48,-.17,.008]],.03,linen,[-.4,0,-1]);
 c.braid([[-.101,1.64,-.061,.017],[-.141,1.595,-.031,.029],[-.132,1.525,.001,.012]],.028,linen,[-1,0,0]);
}

export function visage(c,p,b){
  features(c,p,b);hair(c,p,b);
  if(p.cap)flatcap(c,p);
  if(p.id==='rook')police(c,p);
  if(p.id==='greta')kerchief(c,p);
}
