// Kettlegate police station. North is -Z. Coordinates of actors and tangible
// props are taken from the opening's 30 x 16 tile plan at 1.30 m per tile.
import * as T from 'three';
import {makeShop} from './station-craft.js';
import {lightShop} from './station-light.js';
import {seed} from './station-etching.js';
import {quietLife} from './life.js';
import {grain} from './sky.js';

export function buildStation(noise=grain()){
  const root=new T.Group();root.name='Kettlegate • police station';
  const blocks=[],lamps=[],s=1.30,rnd=seed(372811),PI=Math.PI;
  const {rain,region,cast,push,pop,panel,box,face,flat,disc,arch,cyl,frustum,oval,pipe,beam,finalize}=makeShop(root);
  const {windows,contact,pool,windowLight,finish}=lightShop(root);
  const oak=[0x72442c,'timber',.2],oakDark=[0x3d241b,'timber',.14],oakLight=[0xb07845,'timber',.27];
  const wine=[0x6a2c20,'timber',.23],green=[0x204846,'timber',.2],greenD=[0x122d30,'timber',.15],greenL=[0x39645d,'timber',.22];
  const brass=[0xd59d4f,'grain',1.25,.08],gold=[0xffd277,'grain',1.85,.21],bronze=[0x82572e,'grain',.95,.055];
  const iron=[0x313336,'grain',.65],gun=[0x171b1c,'grain',.54],copper=[0xc77742,'grain',1.27,.09];
  const ink=0x141616,ivory=[0xe9d9b8,'lime',.08],lime=[0xbaa98c,'lime',.04];
  const stone=[0x796f63,'lime',.04],pale=[0xd7b986,'timber',.16],plaster=[0xd1bc98,'lime',.05],charcoal=0x201e1c;
  const paper=[0xf9eed1,'paper',.04],paperD=[0xc5ac78,'paper',.05],script=[0xfff8ec,'sheet',.03,.12],map=[0xffffff,'survey',.03,.13];
  const leather=[0x503329,'quilt',.35],felt=[0x214743,'lime',.03],maroon=[0x5d1a19,'lime',.05];
  const warm=[0xffc15c,'plain',.1,3.8],cream=[0xffe6a1,'plain',.15,3.1],glass=[0x7c9fd0,'stained',.22,1.3],greenGlass=[0x26bb77,'plain',.35,.76],frost=[0xe9fcff,'glass',.14,1.9];
  const darkwood=[0x251919,'timber',.21], woodL=[0x916137,'timber',.16];
  const spines=[0x835338,0x243b41,0x45201f,0x6f3a27,0x554330,0x322c22,0x393e2c,0x432d24,0x353544].map(c=>[c,'timber',.19]);
  const signM={};
  function block(x,z,w,d,h){blocks.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5,h])}
  function lamp(x,y,z,intensity=3,color=0xffb565){lamps.push([x,y,z,intensity,color])}
  function sign(x,y,z,w,key,h=w*.188){
    const m=signM[key]||= [0xffffff,'sign-'+key,.34,.26];
    box(x,y,z,w+.036,h+.036,.055,bronze);face(x,y,z+.03,w,h,m);
  }
  function frame(x,y,z,w,h,b,d,m){
    for(let i of [-1,1]){
      box(x+i*(w-b)*.5,y,z,b,h,d,m);
      box(x,y+i*(h-b)*.5,z,w-2*b,b,d,m);
    }
  }
  function molding(x,z,w,h,top=oak){
    box(x,h,z,w,.16,.28,top);box(x,h+.092,z+.02,w+.04,.035,.32,brass);
    box(x,h+.15,z+.035,w+.12,.09,.38,top)
  }
  function emblem(x,y,z,r,m){
    push(x,y,z);
    for(let i=0;i<8;i++){
      push(0,0,0,0,0,i*PI*.25);
      panel([-r*.26,r*.28,0],[0,r*.31,r*.21],[0,r,.005],[0,r,.005],m);
      panel([0,r*.31,r*.21],[r*.26,r*.28,0],[0,r,.005],[0,r,.005],bronze);
      pop()
    }
    disc(0,0,r*.18,r*.44,brass,18);disc(0,0,r*.19,r*.32,greenD,16);disc(0,0,r*.20,r*.13,gold,12);pop()
  }
  function rug(x,z,w,d,angle=0,light=.9){
    push(x,.012,z,angle);flat(0,0,0,w,d,[new T.Color(light,light,light),'rug',.021,.12]);
    for(const dir of [-1,1]){
      flat(dir*(w*.5-.029),.001,0,.045,d,pale);
      for(let j=0;j<28;j++)flat(dir*(w*.5+.039),.001,(j-13.5)*d/28,.08+rnd()*.047,.016,paperD);
    }
    pop()
  }
  // Timber posts and wainscot below, teal brick above, as in the original room.
  const post=[0x5b3b28,'timber',.16],postD=[0x36241b,'timber',.12],postL=[0x7d5638,'timber',.18];
  const teal=[0x44736e,0x3d6a69,0x4b7a70,0x3f6664].map(c=>[c,'brick',.07]);
  function pilaster(x,h=5.78){
    box(x,h*.5,.135,.48,h,.31,postD);
    box(x,h*.5,.309,.31,h-.19,.05,postL);
    for(const j of [-1,1]){
      box(x+j*.18,h*.5,.329,.038,h-.31,.062,brass);
      box(x+j*.095,h*.5,.358,.031,h-.31,.052,postD);
    }
    for(const y of [.17,1.53,h-.26]){
      box(x,y,.205,.57,.23,.47,postD);box(x,y+.13,.215,.64,.06,.5,post);
      box(x,y-.127,.245,.62,.045,.51,bronze)
    }
    for(const y of [2.01,h-.79])emblem(x,y,.373,.153,brass)
  }
  function wall(x,z,turn,width,bays){
    push(x,0,z,turn);
    box(0,3.77,-.155,width,7.56,.31,lime);
    const step=width/bays;
    for(let i=0;i<bays;i++){
      const xx=-width/2+(i+.5)*step;
      // Painted brick, laid in small sheets so the courses keep their size.
      const cols=2,rows=5,sw=(step-.012)/cols,sh=4.32/rows;
      for(let c=0;c<cols;c++)for(let r=0;r<rows;r++)face(xx+(c-.5)*sw,1.5+(r+.5)*sh,.038,sw,sh,teal[(i*7+c*3+r*5)%4]);
      box(xx,6.11,.02,step-.03,.46,.05,[0x9e845c,'damask',.1]);
      box(xx,6.90,.02,step-.035,1.035,.10,oakDark);
      box(xx,6.87,.092,step-.17,.78,.05,[0x502e20,'fluted',.05]);
      box(xx,1.03,.032,step-.005,1.93,.085,postD);
      const n=Math.max(2,Math.round(step/.89));
      for(let j=0;j<n;j++){
        const w=step/n,xx2=xx+(j+.5-n*.5)*w;
        box(xx2,.875,.111,w-.082,1.24,.099,post);
        frame(xx2,.875,.174,w-.193,1.06,.029,.045,postL);
        box(xx2,.879,.171,w-.276,.965,.024,postD);
        box(xx2,.879,.187,w-.31,.934,.025,post);
      }
    }
    for(const [y,h,d,m] of [[.13,.25,.23,postD],[.28,.046,.255,bronze],[1.51,.17,.248,postD],[1.615,.035,.275,brass],[1.68,.09,.31,post],[1.75,.033,.315,postL],[1.93,.08,.23,postD],[1.978,.017,.24,brass],[5.735,.17,.235,oakDark],[5.84,.045,.266,brass],[6.396,.09,.24,oakDark],[6.466,.053,.31,bronze],[7.38,.22,.46,oakDark]]){
      box(0,y,d*.49,width,h,d,m)
    }
    for(let i=0;i<=bays;i++)pilaster(-width*.5+step*i);
    pop()
  }
  const north=1.95,south=18.85,west=.65,east=37.05,mid=18.85,center=10.4,len=east-west;
  region('north-wall');wall(mid,north,0,len,10);
  region('south-wall');wall(mid,south,PI,len,10);
  region('west-wall');wall(west,center,PI/2,south-north,5);
  region('east-wall');wall(east,center,-PI/2,south-north,5);
  for(const z of [north+.35,south-.35])contact(mid,z,len*1.19,2.1,.95);
  for(const x of [west+.35,east-.35])contact(x,center,2,south-north+3,.94);
  function bay(i){return west+(i+.5)*len/10}
  function side(i){return north+(south-north)*(i+.5)/5}
  function windowAt(x,z,turn,main=true,w=2.39,y=2.18){
    const h=5.56-y,arcY=y+h-w*.43;
    push(x,0,z,turn);
    box(0,(arcY+y)*.5,.117,w+.32,arcY-y+.16,.173,greenD);
    disc(0,arcY,.164,w*.52,greenD,26);
    for(let j=0;j<2;j++){
      const xx=(j-.5)*(w*.5);
      face(xx,y+(h-.28)*.5,.226,w*.5-.043,h-.28,glass);
      for(const row of [y+.12,y+.65,arcY-.84,arcY+.03])box(xx,row,.255,w*.5,.042,.08,iron);
      box(xx,(y+arcY)*.5,.251,.032,arcY-y,.085,iron)
    }
    disc(0,arcY,.262,w*.43,[0x86a8d8,'rose',.12,1.25],30);
    arch(0,arcY,.263,w*.47,.077,.14,brass,20,0,PI*2);
    for(let i=0;i<16;i++){
      const a=i/16*PI*2;
      pipe([0,arcY,.298],[Math.sin(a)*w*.45,arcY+Math.cos(a)*w*.45,.298],.016,iron,5)
    }
    disc(0,arcY,.323,.34,greenD,20);disc(0,arcY,.33,.31,brass,20);disc(0,arcY,.338,.29,greenD,20);emblem(0,arcY,.35,.245,gold);
    arch(0,arcY,.239,w*.536,.166,.196,greenD,21);arch(0,arcY,.344,w*.533,.044,.058,gold,25);
    for(const j of [-1,1]){
      box(j*w*.53,(y+arcY)*.5,.228,.177,arcY-y,.22,greenD);
      box(j*w*.53,(y+arcY)*.5,.352,.04,arcY-y,.049,brass);
      box(j*w*.537,arcY,.234,.26,.159,.295,gold)
    }
    box(0,(arcY+y)*.5,.262,.064,arcY-y,.11,iron);
    molding(0,.222,w+.34,y-.063,greenD);
    pop();
    windowLight(x,y+h*.51,z,w,h,turn,main)
  }
  region('north-glass');
  for(const i of [0,1,2,5,7,9])windowAt(bay(i),north,0,true,2.34,i===7?1.99:2.55);
  region('south-glass');for(const i of [0,1,2,3,6,7,9])windowAt(bay(i),south,PI,false,2.38,i<2?3.02:2.12);
  region('west-glass');for(const i of [0,1,2,3,4])windowAt(west,side(i),PI*.5,false,2.16,i>2?2.88:2.14);
  region('east-glass');for(const i of [0,1,2,3,4])windowAt(east,side(i),-PI*.5,true,2.16,2.14);

  // Tailored velvet portières framing Marlowe's window. The pleats narrow
  // where each sash cinches the fabric, then flare into a scalloped hem.
  function curtains(x,z,turn,burgundy=true){
    push(x,0,z,turn);
    const silk=[burgundy?0x842f2a:0x22544d,'lime',.116,.065];
    pipe([-1.507,5.643,.515],[1.507,5.643,.515],.052,bronze,10);
    for(let d of [-1,1]){
      oval(1.504*d,5.643,.515,.085,.085,.085,brass,8,5);
      const fold=(u,v)=>{
        const q=Math.abs((v-.35)/(v>.35?.65:.35)),open=Math.pow(q,1.31);
        const w=.083+open*(v>.35?.378:.218);
        const wave=Math.cos(8*PI*u),y=.918+4.706*v+.083*(1-v)**8*wave;
        const xx=(1.295-open*(v>.35?.236:.097))*d+(2*u-1)*w;
        const zz=.525+.06*wave*(.31+.69*open)+.151*Math.sin(v*PI);
        return [xx,y,zz]
      };
      for(let j=0;j<11;j++)for(let i=0;i<16;i++){
        const rows=[0,.013,.024,.056,.152,.27,.35,.47,.593,.747,.87,1];
        const a=i/16,b=(i+1)/16,u=rows[j],v=rows[j+1];
        const shade=.77+.23*Math.cos((i+.5)*PI*.5);
        panel(fold(a,u),fold(b,u),fold(b,v),fold(a,v),j===1?brass:silk,shade);
      }
      for(let i=0;i<5;i++){
        const [xx,y,zz]=fold(i*.25,1);
        cyl(xx,y,zz,.027,.169,brass,6)
      }
      oval(1.295*d,2.56,.663,.121,.064,.11,brass,9,5);
      pipe([1.257*d,2.56,.723],[1.217*d,2.289,.767],.014,gold,6);
      frustum(d*1.217,2.231,.767,.045,.02,.146,brass,8);
      oval(d*1.218,2.313,.766,.032,.035,.032,gold,8,4);
    }
    pop()
  }
  region('window-hangings');curtains(bay(7),north,0);curtains(bay(2),north,0,false);
  curtains(bay(3),south,PI,false);curtains(bay(6),south,PI,false);

  // Exposed tie beams and cast-iron quadrant braces, with clerestory lights.
  function truss(x){
    push(x,0,center,PI*.5);
    for(const edge of [-1,1]){
      push(edge*7.7,0,0);
      box(0,6.52,0,.32,1.6,.53,oakDark);box(0,5.78,0,.46,.19,.62,brass);pop();
      for(const side of [-1,1]){
        const end=edge*8.15,arcX=end-edge*2.86;
        const start=edge<0?PI*.5:0;
        arch(arcX,3.89,.21*side,2.86,.118,.074,greenD,14,start,start+PI*.5);
        arch(arcX,3.89,.219*side,2.76,.035,.082,brass,14,start,start+PI*.5);
        box(end-edge*.055,3.892,side*.206,.284,.162,.155,bronze);
        for(let j=0;j<7;j++){
          const dx=.172+j*.375,arcD=2.86-dx;
          beam([end-edge*dx,3.89+Math.sqrt(2.86*2.86-arcD*arcD),side*.216],[end-edge*dx,6.78,side*.216],.037,.044,greenD)
        }
      }
    }
    box(0,6.905,0,16.9,.37,.45,oakDark);box(0,6.71,0,16.9,.062,.5,bronze);
    box(0,6.66,0,16.9,.053,.43,oak);
    for(let dir of [-1,1]){
      for(let j=0;j<19;j++){
        const x=-7.65+j*.85;
        beam([x,6.79,dir*.241],[x+.399,7.055,dir*.241],.052,.047,woodL);
        beam([x+.399,7.055,dir*.241],[x+.8,6.79,dir*.241],.052,.047,woodL);
      }
      for(const x of [-7,-3.65,0,3.65,7])disc(x,6.915,dir*.275,.092,brass,8)
    }
    pop()
  }
  region('ceiling');
  box(mid,7.63,center,len,.26,south-north,oakDark);
  for(let i=0;i<=10;i++){
    if(i%2===0)truss(west+len*i/10);
    else box(west+len*i/10,7.035,center,.35,.343,south-north,oakDark)
  }
  for(let i=0;i<10;i++){
    for(let j=0;j<5;j++){
      const x=bay(i),z=side(j);
      const aperture=j===2&&i%2===0;
      box(x,7.405,z,3.5,.13,3.23,oak);
      box(x,7.302,z,3.12,.11,2.86,bronze);
      box(x,7.218,z,2.98,.081,2.74,aperture?glass:[0x655346,'damask',.08]);
      if(aperture){
        for(let k=-2;k<=2;k++)box(x+k*.5,7.139,z,.04,.079,2.74,iron);
        for(let k=-2;k<=2;k++)box(x,7.139,z+k*.46,2.98,.079,.04,iron)
      }
    }
  }
  for(const z of [5.26,8.65,12.05,15.46])box(mid,7.22,z,len,.21,.23,oakDark);

  function doorPair(x,z,turn,street){
    push(x,0,z,turn);
    const stride=1.19;
    box(0,1.68,.37,2.95,3.35,.20,oakDark);
    for(const dir of [-1,1]){
      const xx=dir*stride*.5;
      box(xx,1.51,.49,stride-.016,3.02,.108,oak);
      box(xx,1.91,.558,.92,1.69,.041,greenD);
      face(xx,1.935,.586,.82,1.51,street?frost:[0x829396,'glass',.14,.6]);
      frame(xx,1.93,.591,.9,1.615,.035,.038,brass);
      box(xx,.59,.56,.864,.729,.043,oakDark);
      frame(xx,.59,.598,.8,.665,.049,.043,woodL);
      box(xx,.59,.607,.719,.54,.049,oak);
      box(xx,.107,.56,1.04,.126,.041,bronze);
      box(dir*.14,1.07,.6,.112,.43,.042,brass);
      pipe([dir*.14,.96,.698],[dir*.14,1.21,.698],.032,gold,9);
      for(let y of [.976,1.195])pipe([dir*.14,y,.57],[dir*.14,y,.709],.023,brass,8);
      box(dir*1.35,1.62,.45,.25,3.21,.34,greenD);
      box(dir*1.35,1.65,.63,.123,3.14,.085,green);
      box(dir*1.35,1.65,.683,.032,3.1,.022,brass);
      box(dir*1.35,3.11,.49,.39,.16,.51,bronze);
      for(const row of [.31,1.54,2.71])box(dir*1.177,row,.597,.129,.15,.052,brass)
    }
    box(0,3.25,.486,3.36,.19,.59,oakDark);box(0,3.366,.515,3.45,.052,.63,brass);
    box(0,3.02,.629,2.51,.282,.106,greenD);
    sign(0,3.04,.702,1.93,street?'exit':'stop',.269);
    box(0,.034,.59,2.74,.067,.25,bronze);
    if(street){
      box(0,.038,.724,2.84,.069,.061,gold);
      pool(x,z-1.11,4.0,2.62,.39,.021,0xf2cc95);
    }
    pop();
    if(street)block(x,z-.352,2.98,.70,3.3);else block(x,z+.34,3.02,.68,3.3);
  }
  region('entrance');doorPair(mid,south,PI,true);doorPair(s*12.5,north,0,false);
  block(mid,north-.11,len,.28,7.5);block(mid,south+.11,len,.28,7.5);
  function wallBanner(x,z,turn){
    push(x,0,z,turn);
    pipe([-1.17,5.55,.427],[1.17,5.55,.427],.045,brass,9);
    for(const d of [-1,1])oval(d*1.175,5.55,.427,.106,.106,.106,brass,8,4);
    face(0,4.174,.43,1.81,2.58,[0xfffaf0,'crest',.1,.19]);
    for(let i=0;i<5;i++){
      const xx=(i-2)*.38;
      box(xx,5.515,.483,.121,.168,.044,greenD);
      box(xx,2.763,.459,.07,.29,.03,brass);
      frustum(xx,2.563,.439,.059,.022,.197,oakLight,7)
    }
    pop()
  }
  region('station-colours');
  for(const i of [6,8])wallBanner(bay(i),north,0);
  wallBanner(bay(8),south,PI);
  const hands=[];
  function clock(x,y,z,turn,r){
    push(x,y,z,turn);
    disc(0,0,.572,r*1.172,greenD,54);
    for(let j=0;j<20;j++){
      const a=j*PI*.1;
      push(0,0,.579,0,0,a);
      box(0,r*1.125,0,.132,.16,.111,bronze);
      disc(0,r*1.12,.063,.029,gold,8);pop()
    }
    arch(0,0,.586,r*1.121,.064,.148,brass,42,0,PI*2);
    arch(0,0,.64,r*1.033,.122,.173,green,42,0,PI*2);
    arch(0,0,.7,r*.987,.042,.098,gold,42,0,PI*2);
    disc(0,0,.688,r,[0xffedd4,'clock',.04,.58],64);
    disc(0,0,.811,.081,bronze,14);disc(0,0,.817,.044,brass,14);
    for(let i=0;i<3;i++){
      const len=r*[.46,.75,.855][i];
      const geo=new T.BoxGeometry([.057,.042,.018][i]*r,len*1.21,.022);
      geo.translate(0,len*.395,0);
      const hand=new T.Mesh(geo,new T.MeshPhongMaterial({color:i===2?0xa22812:0x181513,specular:0x443329,shininess:29}));
      hand.position.set(x,y,z);hand.rotation.order='YXZ';hand.rotation.y=turn;
      hand.translateZ(.732+i*.027);
      hand.name='Dawn • '+['hour','minute','second'][i];root.add(hand);hands.push({hand,i})
    }
    pop()
  }
  region('clock');clock(mid,4.692,south,PI,1.047);
  push(mid,0,south,PI);
  for(const d of [-1,1]){
    beam([d*.49,4.014,.493],[d*1.583,3.566,.493],.112,.17,greenD);
    beam([d*.48,4.211,.5],[d*1.753,3.673,.514],.049,.238,brass);
    emblem(1.465*d,4.05,.389,.286,brass)
  }
  sign(0,6.11,.35,3.48,'police',.419);pop();
  push(s*12.5,0,north);
  disc(0,4.595,.54,1.011,greenD,48);arch(0,4.595,.557,1.017,.06,.139,brass,42,0,PI*2);
  emblem(0,4.595,.568,.946,gold);sign(0,6.103,.35,2.97,'entry',.378);pop();
  function globe(x,y,z,r,m=cream){
    cyl(x,y+r*.915,z,r*.53,r*.25,bronze);cyl(x,y+r*.779,z,r*.658,r*.09,gold);
    oval(x,y,z,r,r*1.086,r,m,9,5);
    cyl(x,y-r*.94,z,r*.331,r*.119,brass);
    frustum(x,y-r*1.116,z,.002,r*.198,r*.248,bronze,8)
  }
  function sconce(x,z,turn,y=2.603){
    push(x,y,z,turn);
    box(0,0,.356,.208,.666,.186,greenD);disc(0,0,.466,.103,brass,12);
    pipe([0,0,.384],[0,0,.751],.034,brass);
    pipe([0,-.196,.416],[0,0,.72],.021,bronze);
    cyl(0,.082,.753,.052,.154,bronze);
    globe(0,.296,.753,.167,warm);
    frustum(0,.515,.753,.232,.064,.141,greenD,12);
    cyl(0,.45,.753,.244,.034,brass,14);oval(0,.62,.753,.052,.076,.052,gold,7,5);
    pop();
    lamp(x+Math.sin(turn)*.839,y+.265,z+Math.cos(turn)*.839,2.42)
  }
  region('wall-lanterns');
  for(const i of [2,3,6,7,8,9])sconce(west+len*i/10,north,0,2.84);
  for(const i of [3,4,6,8,9])sconce(west+len*i/10,south,PI,2.69);
  for(const i of [1,3]){sconce(west,north+3.38*i,PI/2);sconce(east,north+3.38*i,-PI/2)}
  function chandelier(x,z,y){
    push(x,0,z);
    cyl(0,(6.84+y)*.5,0,.034,6.84-y,bronze);
    cyl(0,6.64,0,.285,.13,greenD,12);frustum(0,6.514,0,.103,.213,.138,brass,12);
    frustum(0,y+.275,0,.172,.07,.329,brass,12);
    cyl(0,y+.1,0,.77,.114,greenD,24);cyl(0,y+.156,0,.789,.033,gold,24);cyl(0,y+.026,0,.783,.038,bronze,24);
    frustum(0,y-.025,0,.301,.675,.175,bronze,18);
    globe(0,y-.284,0,.26,warm);
    for(let j=0;j<6;j++){
      push(0,0,0,j*PI/3);
      pipe([0,y+.131,.669],[0,y+1.516,.03],.014,brass,5);
      box(0,y+.098,.884,.091,.077,.366,brass);
      frustum(0,y+.13,1.013,.177,.056,.11,brass,9);
      globe(0,y-.1,1.013,.184);
      pop()
    }
    pop();lamp(x,y-.533,z,5.71)
  }
  region('pendants');
  for(const [x,z] of [[4.83,6.4],[13.17,6.53],[22.73,6.45],[31.45,6.61],[14.3,14.61],[23.74,14.59],[32.15,14.69]])chandelier(x,z,4.89);
  // Fixed brasswork and heraldry end here. Props below follow the source plan.

  function fileStack(x,y,z,n=5,rot=0,w=.351){
    push(x,y,z,rot);
    for(let i=0;i<n;i++){
      push((rnd()-.5)*.032,i*.047,(rnd()-.5)*.024,(rnd()-.5)*.24);
      box(0,.022,0,w,.04,w*.79,i%3?paperD:paper);box(0,.045,0,w+.022,.006,w*.825,i%2?woodL:paperD);
      box(0,.024,0,.026,.05,w*.864,i%2?maroon:bronze);pop()
    }
    pop()
  }
  function book(x,y,z,h=.37,w=.082,d=.267){
    const c=spines[~~(rnd()*spines.length)];
    box(x,y+h*.5,z,w,h,d,c);
    face(x,y+h*.923,z+.5*d+.002,w*.96,.016,brass);
    face(x,y+h*.25,z+.5*d+.002,w*.96,.011,bronze);
    face(x,y+h*.682,z+.5*d+.003,w*.61,.057,paperD);
    flat(x,y+h+.002,z,w*.67,d*.817,paperD)
  }
  function drawer(x,y,z,w,h,body=oak){
    box(x,y,z,w-.025,h-.025,.05,body);
    box(x,y+.053,z+.036,Math.min(w*.61,.203),.073,.022,bronze);
    face(x,y+.053,z+.048,Math.min(w*.52,.162),.046,paperD);
    box(x,y-.05,z+.043,.135,.031,.045,brass)
  }
  function cabinet(x,z,w,h,rows=5,type=0,turn=0){
    const d=.572;
    push(x,0,z,turn);
    box(0,.5*h,0,w,h,d,oakDark);
    box(0,.079,0,w+.075,.141,d+.08,oak);
    box(0,h,0,w+.055,.079,d+.064,oak);
    box(0,h+.053,0,w+.119,.054,d+.102,woodL);
    box(0,h-.084,d*.49,w+.062,.04,.081,bronze);
    for(const dir of [-1,1]){
      box(dir*(w*.5-.036),h*.5,d*.501,.095,h,.135,woodL);
      box(dir*(w*.5-.028),h*.5,d*.5+.074,.031,h-.25,.017,bronze);
      push(dir*w*.5,h*.5,0,dir*PI*.5);
      face(0,0,.002,d-.109,h-.356,oak);
      frame(0,0,.014,d-.096,h-.34,.024,.021,woodL);
      face(0,0,.009,d-.216,h-.451,oakDark);
      face(0,0,.011,d-.266,h-.531,oak);
      pop()
    }
    if(z>6&&h>1){
      push(0,h*.5,-d*.5,PI);
      face(0,0,.002,w-.114,h-.261,oak);
      frame(0,0,.019,w-.135,h-.292,.034,.029,woodL);
      frame(0,0,.021,w-.227,h-.377,.01,.017,bronze);
      const sheetW=Math.min(.403,w*.292);
      for(const dir of [-1,1]){
        push(dir*w*.15,-.097,.029,0,0,-dir*.077);
        face(0,0,0,sheetW,sheetW*1.382,dir>0?script:[0xf5dfb9,'wanted',.05,.121]);
        disc(0,sheetW*.643,.005,.012,brass,7);pop()
      }
      sign(0,h*.247,.026,w*.536,w>1.8?'lost':'depot',.13);
      pop()
    }
    const step=(h-.231)/rows;
    for(let j=0;j<rows;j++){
      const y=.118+step*j;
      const drawers=type===1||((type===0||type===3)&&j<2);
      if(drawers){
        const n=Math.max(2,Math.round((w-.201)/.393));
        const dw=(w-.185)/n;
        for(let i=0;i<n;i++)drawer((i+.5-n*.5)*dw,y+step*.5,d*.53,dw,step,(j+i)%2?oak:woodL)
      } else {
        const mode=(j+type)%4;
        box(0,y+.021,d*.775,w-.124,.046,.389,oak);
        if(mode===0){
          for(let k=0;k<Math.floor((w-.135)/.335);k++)fileStack(-w*.5+.258+.335*k,y+.063,.44,3+~~(rnd()*3),rnd()*.04,.29);
        } else if(mode===2){
          const n=Math.floor((w-.15)/.292);
          for(let k=0;k<n;k++){
            const cx=(k+.5-n*.5)*.286,h2=step*.66;
            box(cx,y+.052+h2*.5,.414,.277,h2,.249,k%3?paperD:greenL);
            box(cx,y+.052+h2*.84,.425,.281,.03,.256,oakDark);
            face(cx,y+.053+h2*.51,.541,.127,.067,paper);box(cx,y+.051+h2*.27,.542,.038,.027,.02,ink)
          }
        } else {
          let cur=-w*.5+.089;
          while(cur<w*.5-.219){
            const width=.061+rnd()*.067;
            book(cur+width*.5,y+.046,.43,step*(.532+rnd()*.29),width-.005,.274+rnd()*.024);cur+=width;
          }
        }
      }
    }
    pop();
    const depth=type===1?.71:.98;
    contact(x,z+.20,w*1.42+.4,depth*2,.77);
    block(x,z+Math.cos(turn)*.113,w+.10,depth,h+.087)
  }
  function board(x,z,w,h,key,kind=0){
    push(x,1.51,z);
    box(0,0,0,w,h,.101,oakDark);face(0,0,.055,w-.11,h-.118,[0xa17953,'lime',.039]);
    frame(0,0,.057,w,h,.077,.077,oak);frame(0,0,.11,w-.15,h-.15,.025,.02,brass);
    sign(0,h*.5+.087,.064,Math.min(w*.75,1.53),key);
    if(kind===1){
      for(let i=0;i<3;i++){
        push((i-1)*w*.29,(rnd()-.5)*.09,.077+i*.002,0,0,(rnd()-.5)*.142);
        face(0,0,0,.476,.767,i===1?script:[0xffffff,'wanted',.06,.14]);
        disc(0,.337,.004,.024,brass,6);pop()
      }
    } else {
      face(-w*.18,.01,.071,w*.449,h*.579,map);
      for(let i=0;i<6;i++){
        push(w*(.118+.083*(i%3)),(i<3?.163:-.147)*h,.073+i*.003,0,0,(rnd()-.5)*.284);
        face(0,0,0,.313,.413,i===4?[0xf5c794,'wanted',.04,.11]:script);
        disc(0,.181,.004,.016,wine,6);pop()
      }
      pipe([-w*.163,.085,.097],[w*.156,-.087,.097],.009,maroon,4)
    }
    pop();block(x,z,w,.189,2.4)
  }
  function flagBook(x,z,h,key){
    push(x,0,z);
    box(0,h,0,1.142,.288,.101,greenD);sign(0,h,.068,1.079,key);
    pop()
  }
  region('archives',true);
  for(const [x,w,type] of [[1.87,1.76,2],[3.62,1.608,1],[5.23,1.49,1],[6.646,1.2,3]])cabinet(x,2.536,w,2.37,5,type);
  flagBook(2.604,3.124,2.172,'fileA');flagBook(5.194,2.912,2.172,'fileB');
  for(const x of [3.465,5.201]){
    box(x,1.47,2.921,.126,.112,.045,gun);disc(x,1.478,2.953,.045,brass,12);disc(x,1.472,2.96,.014,ink,8)
  }
  cabinet(7*s,2.55,1.165,2.09,4,0);flagBook(7*s,3.21,1.921,'pimm');
  board(9*s,2.373,2.447,1.468,'bulletin');
  cabinet(11*s,2.561,2.091,1.958,4,1);flagBook(11*s,3.015,1.819,'sealed');
  cabinet(14*s,2.551,1.745,2.16,4,2);
  board(16*s,2.392,2.361,1.492,'posters',1);
  // Coat rail, tall umbrella and two bowlers on the inspector's hooks.
  const hanger=19*s;
  box(hanger,1.846,2.394,1.312,.188,.105,oak);block(hanger,2.623,1.327,.552,2.1);
  for(let i=0;i<5;i++){
    const x=hanger+(i-2)*.253;
    pipe([x,1.851,2.45],[x,1.93,2.57],.018,brass,7);oval(x,1.938,2.577,.04,.04,.04,brass,7,4);
    if(i===1||i===3){
      const fabric=i===1?greenD:oakDark;
      frustum(x,1.204,2.576,.263,.111,1.269,fabric,9);
      for(const d of [-1,1])pipe([x+d*.077,1.674,2.615],[x+d*.19,.895,2.696],.072,fabric,7);
      oval(x,1.929,2.639,.243,.034,.197,ink,11,4);oval(x,2.016,2.632,.151,.157,.134,ink,12,6);
      cyl(x,1.973,2.632,.15,.043,oakDark,10)
    }
  }
  cyl(hanger+.49,.341,2.729,.121,.68,bronze);frustum(hanger+.49,.762,2.729,.041,.096,.568,greenD,9);
  pipe([hanger+.49,.911,2.729],[hanger+.49,1.112,2.729],.018,oakLight);
  arch(hanger+.55,1.112,2.729,.059,.03,.034,oakLight,9);
  region('east-cabinets',true);
  cabinet(30.294,2.56,1.571,2.346,5,3);
  cabinet(32.181,2.56,2.047,2.162,5,2);
  cabinet(34.613,2.56,2.564,2.426,5,1);
  flagBook(35.078,3.103,2.232,'evidence');
  sign(31.095,1.91,3.183,1.52,'rules');face(31.092,1.366,3.149,.449,.691,script);
  // Three freestanding shelves, arranged to leave the entrance aisle open.
  region('index-stacks',true);
  cabinet(10*s,6*s-.113,1.445,1.837,4,3);
  cabinet(19*s,7*s-.113,1.436,1.391,3,2);
  cabinet(9*s,11*s-.113,2.024,1.923,4,3);
  fileStack(10*s-.27,1.917,6*s-.113,3,.11);
  fileStack(19*s+.18,1.47,7*s-.133,4,-.085);
  fileStack(9*s+.46,2.012,11*s-.113,3,-.094);
  for(let i of [-1,1]){
    for(let j of [-1,1])beam([9*s+i*.317,0,9*s+j*.369],[9*s+i*.284,1.81,9*s],.074,.077,woodL)
  }
  for(let i=0;i<6;i++)box(9*s,.247+i*.296,9*s+.307-.058*i,.609,.056,.127,oak);
  box(9*s,1.84,9*s,.756,.081,.361,oak);
  block(9*s,9*s,.737,.793,1.91);contact(9*s,9*s,1.35,1.30);
  // Archive labels hang from forged brackets above the brass-trimmed shelving.
  region('record-signs');
  for(const [x,txt,width] of [[3.844,'archive',2.45],[11.711,'records',2.238],[27.344,'hall',2.802],[34.218,'evidence',1.882]]){
    sign(x,6.11,2.373,width,txt,.352)
  }
  // Desks, ledgers and bankers' lamps

  function bankers(x,y,z,turn=0){
    push(x,y,z,turn);
    cyl(0,.026,0,.135,.045,bronze,16);frustum(0,.062,0,.122,.057,.032,gold,14);
    cyl(0,.267,0,.023,.404,brass);
    for(const dy of [.103,.323,.407])oval(0,dy,0,.035,.043,.035,bronze,8,4);
    for(let i of [-1,1]){
      pipe([0,.36,0],[i*.204,.467,0],.014,brass);
      pipe([i*.204,.465,0],[i*.204,.481,.125],.015,brass);
      oval(i*.208,.48,.126,.031,.04,.031,gold,8,4)
    }
    push(0,.486,.118,0,-.116,0);
    oval(0,0,0,.216,.087,.107,greenGlass,14,7);
    box(0,-.033,0,.382,.063,.193,greenGlass);
    box(0,-.069,0,.39,.015,.201,brass);box(0,-.081,0,.363,.01,.183,cream);
    pipe([.15,-.044,.065],[.15,-.208,.065],.0035,brass,5);
    oval(.15,-.221,.065,.016,.026,.016,gold,7,4);pop();pop();
    lamp(x,y+.352,z+.114,1.488,0xffbb60)
  }
  function ledger(x,y,z,angle=.12){
    push(x,y,z,angle);
    box(0,.01,0,.528,.024,.371,maroon);
    for(const i of [-1,1]){
      push(i*.121,.026,0,0,0,i*.072);
      box(0,.013,0,.232,.029,.338,paperD);
      flat(0,.029,0,.225,.327,script);pop()
    }
    box(.05,.074,.086,.011,.008,.227,wine);pop()
  }
  function inkwell(x,y,z){
    push(x,y,z);cyl(0,.041,0,.072,.077,ink,8);
    frustum(0,.09,0,.062,.032,.031,gun,8);cyl(0,.11,0,.039,.019,brass);
    for(let j=0;j<3;j++){
      const dx=(j-1)*.059,dz=(rnd()-.5)*.11;
      pipe([0,.11,0],[dx,.304,dz],.009,j%2?wine:oak,5);pipe([dx*.95,.294,dz*.95],[dx,.321,dz],.008,gold,6)
    }
    pop()
  }
  function transmitter(x,y,z,turn=.3){
    push(x,y,z,turn);
    cyl(0,.045,0,.169,.073,gun,14);frustum(0,.097,0,.154,.096,.051,bronze,12);
    cyl(0,.237,-.019,.054,.293,gun);cyl(0,.354,-.019,.06,.04,brass);
    oval(0,.424,-.019,.074,.074,.074,bronze);
    push(0,.432,.014,0,1.46);frustum(0,.091,0,.037,.106,.133,gun,12);
    cyl(0,.161,0,.114,.022,brass,12);cyl(0,.174,0,.092,.008,ink,12);pop();
    pipe([-.15,.379,0],[0,.378,0],.015,brass);
    cyl(-.146,.279,0,.029,.219,gun);
    frustum(-.146,.169,0,.066,.029,.089,ink);cyl(-.146,.133,0,.071,.016,bronze);
    for(let i=0;i<11;i++){
      const a=i/11*PI,b=(i+1)/11*PI;
      pipe([-.207-.063*Math.cos(a),.326-.205*Math.sin(a),0],[-.207-.063*Math.cos(b),.326-.205*Math.sin(b),0],.009,ink,5)
    }
    pop()
  }
  function typewriter(x,y,z){
    push(x,y,z,-.139);
    box(0,.036,0,.441,.067,.382,gun);
    box(0,.103,-.088,.432,.114,.178,ink);box(0,.171,-.084,.491,.046,.128,iron);
    pipe([-.264,.218,-.091],[.264,.218,-.091],.042,gun,10);
    for(let d of [-1,1])pipe([d*.247,.218,-.091],[d*.282,.218,-.091],.029,brass);
    push(0,.289,-.116,0,-.141);face(0,0,0,.218,.193,script);pop();
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const xx=(i-3.5)*.043+j*.005;
      cyl(xx,.112-.018*j,.042+j*.038,.016,.018,brass,6)
    }
    box(.014,.081,.162,.148,.019,.019,ivory);pop()
  }
  function chair(x,z,turn=0){
    push(x,0,z,turn);
    const w=.557;
    for(const i of [-1,1])for(const j of [-1,1])box(i*.235,.243,j*.217,.051,.451,.052,oak);
    box(0,.464,0,w,.108,.489,oak);
    oval(0,.527,.02,.266,.063,.225,leather,12,5);
    for(const dir of [-1,1]){
      box(dir*.244,.817,-.216,.056,.676,.056,oak);
      oval(dir*.244,1.178,-.216,.044,.052,.045,brass,8,5);
      box(dir*.244,.658,.146,.039,.316,.04,oak);
      box(dir*.244,.786,0,.069,.056,.463,oak)
    }
    box(0,.981,-.213,w,.323,.057,oak);
    face(0,.971,-.173,.431,.252,leather);
    face(0,.969,-.177,.458,.282,bronze);
    pop();block(x,z,.614,.596,1.22);contact(x,z,1.013,.968)
  }
  function desk(x,z,w,d,h,key,style=0){
    const greenDesk=style===1||style===3;
    const frameM=greenDesk?greenD:oakDark,material=greenDesk?green:oak;
    const bays=Math.max(2,Math.round(w/.957)),step=(w-.137)/bays;
    contact(x,z,w*1.315,d*2.15,.88);
    block(x,z,w+.023,d+.069,h+.051);
    push(x,0,z);
    box(0,h*.44,0,w-.141,h*.826,d-.166,frameM);
    for(const dir of [-1,1]){
      box(dir*(w*.5-.073),h*.462,0,.089,h*.837,d-.131,material);
      frame(dir*(w*.5-.116),h*.454,d*.444,.09,h-.232,.022,.053,brass);
      push(dir*(w*.5-.028),h*.469,0,dir*PI*.5);
      frame(0,0,.018,d-.25,h*.469,.028,.034,greenDesk?greenL:woodL);
      face(0,0,.003,d-.313,h*.384,frameM);
      frame(0,0,.017,d-.356,h*.314,.013,.012,bronze);pop()
    }
    // The working side is visible as players walk behind a counter.
    push(0,0,0,PI);
    for(let j=0;j<bays;j++){
      const xx=(j+.5-bays*.5)*step;
      if(j===0||j===bays-1){
        const dh=(h-.311)/3;
        for(let k=0;k<3;k++){
          const cy=.176+(k+.5)*dh;
          box(xx,cy,d*.454,step-.089,dh-.017,.043,material);
          box(xx,cy,d*.454+.028,.194,.049,.032,bronze);
          box(xx,cy,d*.454+.051,.159,.024,.026,brass)
        }
      }else{
        box(xx,h*.475,d*.436,step-.077,h*.533,.032,material);
        frame(xx,h*.475,d*.474,step-.175,h*.476,.021,.022,bronze)
      }
    }
    pop();
    for(let j=0;j<bays;j++){
      const xx=(j+.5-bays*.5)*step;
      box(xx,h*.452,d*.44,step-.11,h*.61,.045,material);
      frame(xx,h*.451,d*.457,step-.166,h*.51,.034,.04,greenDesk?greenL:woodL);
      face(xx,h*.455,d*.467,step-.244,h*.394,greenDesk?greenD:oakDark);
      if(j===0||j===bays-1)emblem(xx,h*.45,d*.471,.125,brass);
      else if(step>.582)frame(xx,h*.457,d*.48,step-.321,h*.315,.019,.025,bronze);
      if(!(j===bays-1)){
        box(xx+step*.5,h*.46,d*.455,.073,h*.83,.066,material);
        box(xx+step*.5,h*.462,d*.493,.02,h*.77,.021,bronze)
      }
    }
    box(0,.083,0,w-.006,.126,d-.027,frameM);box(0,.164,0,w-.022,.033,d-.062,bronze);
    box(0,h-.108,0,w-.029,.084,d-.042,material);
    box(0,h-.058,0,w+.041,.031,d+.02,brass);box(0,h-.017,0,w+.092,.062,d+.066,oak);
    box(0,h+.016,0,w+.072,.014,d+.052,woodL);
    box(0,h+.024,0,Math.min(w*.62,1.379),.011,d*.687,brass);
    box(0,h+.031,0,Math.min(w*.62,1.379)-.036,.01,d*.687-.03,felt);
    if(key)sign(0,h*.666,d*.513,Math.min(1.37,w*.64),key,.169);
    if(style!==3){
      ledger(.015,h+.036,-.018,3.01);
      inkwell(.426,h+.036,-.052);
      fileStack(w*.353,h+.026,key==='report'?-.33:d*.158,3,.087);
      flat(-.482,h+.039,.126,.241,.287,script)
    }
    if(style===3){
      fileStack(.25,h+.025,.02,3,-.08);
      flat(-.208,h+.036,0,.263,.297,script)
    }
    pop();
    if(style!==3)bankers(x-w*.35,h+.023,z-.092,-.46);
    pool(x-w*.35,z+.326,2.214,2,.212);
  }
  region('inspector',true);
  rug(27.231,5.879,5.151,3.697,-.017);
  desk(21*s,4*s,3.724,1.056,.816,'inspector');
  transmitter(28.817,.841,4.981,-.793);
  fileStack(26.368,.843,5.402,5,-.295);
  push(28.125,.841,5.343,-.193);
  box(0,.026,0,.309,.052,.372,maroon);
  flat(0,.054,0,.268,.337,paperD);
  flat(0,.055,0,.249,.322,script);
  cyl(.051,.062,.105,.038,.014,wine,11);
  pop();
  // A swivel chair is tucked to one side to keep Marlowe's position clear.
  chair(28.413,3.523,-.52);
  region('duty-counter',true);
  rug(22*s,10*s+.801,6.821,3.329);
  desk(22*s,10*s,6.297,1.06,.912,'sergeant',1);
  sign(26.777,.604,13.553,1.119,'desk');
  typewriter(30.025,.934,12.975);
  fileStack(27.38,.938,13.105,5,.075);
  cyl(29.42,.959,13.295,.111,.045,gun,14);
  oval(29.42,.999,13.295,.094,.069,.094,brass,14,6);
  cyl(29.42,1.077,13.295,.012,.066,bronze,8);
  cyl(29.42,1.115,13.295,.028,.016,gold,9);
  bankers(31.241,.939,13.098,.394);
  desk(26*s,10*s,2.028,.803,.912,'registry',1);
  region('stationery',true);
  rug(12.5*s,7*s,3.842,2.476,.026);
  desk(12.5*s,7*s,2.352,.991,.815,'report');
  typewriter(15.961,.856,9.122);
  desk(21*s,13*s,2.178,.827,.812,'depot');
  chair(27.38,15.988,.16);
  desk(11*s,13*s,2.084,.826,.85,'lost',3);
  desk(16.5*s,9*s,2.042,.701,1.084,'book',3);
  desk(27*s,4*s,1.155,.738,.809,'call',3);
  transmitter(34.84,.846,5.204,-.593);lamp(35.331,1.52,5.441,1.74);
  const benchX=14.5*s,benchZ=10*s;
  push(benchX,0,benchZ);
  for(const x of [-.949,0,.949]){
    box(x,.204,0,.074,.354,.476,greenD);
    box(x,.663,-.204,.078,.782,.057,greenD);
    oval(x,1.065,-.204,.055,.073,.055,brass,8,5)
  }
  for(let i=0;i<4;i++)box(0,.445,-.144+i*.114,2.309,.065,.102,oak);
  for(let i=0;i<3;i++)box(0,.633+i*.135,-.181,2.294,.112,.049,woodL);
  pop();block(benchX,benchZ,2.291,.481,1.08);contact(benchX,benchZ,2.951,1.221);
  // A recovered packet sits on the floor where the case files mark it.
  push(21*s,.04,7*s,-.369);box(0,0,0,.285,.031,.36,woodL);flat(.017,.027,0,.233,.324,script);pop();
  contact(21*s,7*s,.61,.547);

  // Infirmary. The cot is placed perpendicularly to the east wall, keeping
  // clear of the detective's path around Holt's counter.
  region('infirmary',true);
  const cx=27*s,cz=7*s;
  push(cx,0,cz);
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      cyl(k*.434,.476,d*1.013,.036,.951,greenD,8);
      oval(k*.434,.986,d*1.013,.057,.062,.057,brass,8,4)
    }
    for(let i=0;i<5;i++)cyl((i-2)*.139,.678,d*1.013,.017,.452,greenD,7);
    pipe([-.462,.872,d*1.013],[.462,.872,d*1.013],.031,brass);
    box(d*.425,.421,0,.066,.094,2.073,greenD)
  }
  box(0,.492,0,.816,.186,1.949,ivory);
  oval(0,.622,-.71,.387,.122,.221,paper,14,7);
  box(0,.591,.207,.898,.048,1.371,[0x506969,'blanket',.08]);
  box(0,.626,-.397,.913,.087,.174,paperD);
  for(const dir of [-1,1])box(.433*dir,.478,.197,.044,.213,1.352,[0x506969,'blanket',.08]);
  pop();
  contact(cx,cz,1.986,3.257,.87);block(cx,cz,.934,2.118,1.083);
  cabinet(cx-1.071,cz-.691,.767,.702,2,1);bankers(cx-1.076,.784,cz-.694,.19);
  push(east,0,10*s,-PI/2);
  box(0,1.389,.386,.912,.843,.304,greenD);box(0,1.393,.569,.823,.726,.098,ivory);
  frame(0,1.389,.631,.752,.647,.022,.024,bronze);
  box(0,1.39,.65,.434,.12,.021,maroon);box(0,1.39,.652,.12,.434,.024,maroon);
  box(.323,1.34,.672,.045,.112,.059,brass);
  sign(0,1.952,.443,1.472,'infirmary');
  pop();block(east-.376,10*s,.684,.914,1.847);
  // Lost property. A tightly bound trunk and canvas evidence bag.
  region('lost-property',true);
  push(9*s+.213,0,13*s,-.131);
  box(0,.246,0,.883,.428,.592,oak);box(0,.509,0,.89,.103,.621,oakDark);
  for(const i of [-1,1]){
    box(i*.29,.302,0,.077,.542,.638,iron);box(i*.29,.565,0,.027,.02,.649,brass);
    box(0,.285,i*.323,.872,.057,.025,bronze)
  }
  box(0,.382,.347,.128,.213,.047,bronze);disc(0,.389,.373,.027,ink,8);
  pop();block(9*s+.213,13*s,.938,.715,.561);contact(9*s+.213,13*s,1.71,1.51);
  oval(8*s,.291,13*s,.287,.303,.266,paperD);frustum(8*s,.534,13*s,.23,.091,.231,oakLight,10);
  cyl(8*s,.644,13*s,.113,.029,maroon);frustum(8*s,.697,13*s,.073,.165,.102,paperD);
  contact(8*s,13*s,.921,.96);block(8*s,13*s,.512,.513,.733);

  // The holding cell shares the exterior stone wall. The barred gate has a
  // second grille above eye level and leaves the sigil tile fully readable.
  region('cell',true);
  const cellX=7*s,cellZ=9*s;
  box(4.898,1.857,cellZ,8.52,3.715,.733,stone);
  for(let i=0;i<4;i++){
    box(1.71+i*2.091,1.81,cellZ,2.083,3.593,.749,[0x8c8074,'brick',.055]);
    for(const side of [-1,1]){
      box(.754+i*2.093,1.827,cellZ+.378*side,.193,3.674,.112,greenD);
      box(1.726+i*2.091,.167,cellZ+.402*side,2.092,.295,.154,greenD)
    }
  }
  box(4.903,3.651,cellZ,8.643,.119,.994,greenD);
  box(4.903,3.761,cellZ,8.693,.08,1.091,brass);
  for(const zz of [cellZ,cellZ+2.104,cellZ+4.766,south-.376]){
    box(cellX,1.8,zz,.214,3.603,.213,iron);
    for(const y of [.117,2.209,3.485])box(cellX,y,zz,.28,.181,.261,bronze);
  }
  const span=south-cellZ;
  for(let i=0;i<38;i++){
    const zz=cellZ+(i+.5)*span/38;
    cyl(cellX,1.805,zz,.032,3.612,iron,7);
    cyl(cellX,2.171,zz,.049,.107,bronze,7);
    if(!(i%2))frustum(cellX,3.761,zz,.082,.003,.302,iron,5)
  }
  for(const [y,h] of [[.134,.17],[.621,.093],[2.143,.132],[2.332,.079],[3.538,.203]])box(cellX,y,cellZ+span*.5,.135,h,span,gun);
  for(const z of [14.68,16.161]){
    box(cellX+.075,1.124,z,.079,2.014,.092,iron);
    for(const y of [.71,1.99])cyl(cellX+.139,y,z,.067,.201,brass,8)
  }
  box(cellX+.135,1.166,16.043,.108,.334,.296,bronze);
  push(cellX+.195,1.174,16.039,PI/2);disc(0,0,.002,.058,brass,12);disc(0,0,.005,.019,ink,8);pop();
  push(cellX,0,15.46,PI*.5);
  sign(0,2.801,.163,1.87,'ward',.327);sign(0,2.45,.157,.536,'number',.179);pop();
  rug(4.28,15.533,3.04,1.867,.061,.46);
  box(2.74,.317,17.796,2.447,.461,.873,oakDark);
  box(2.74,.579,17.796,2.378,.12,.86,[0x887f73,'blanket',.034]);
  oval(1.949,.709,17.774,.267,.122,.362,paperD);
  contact(2.74,17.796,3.391,1.725,.91);
  block(2.74,17.796,2.462,.908,.818);
  cabinet(4*s,12.432,1.189,2.163,4,1);flagBook(4*s,12.876,1.982,'armoury');
  push(2*s,1.949,12.147);box(0,0,0,.792,1.364,.217,oakDark);
  disc(0,.214,.142,.338,[0xf4c799,'clock',.04,.179],25);
  beam([0,.214,.169],[0,.044,.169],.026,.028,ink);beam([0,.214,.183],[.198,.319,.183],.022,.03,ink);
  frame(0,-.339,.119,.361,.463,.022,.024,bronze);box(0,-.29,.129,.026,.29,.031,brass);disc(0,-.416,.165,.091,gold,12);pop();
  contact(cellX,15.435,1.075,8.66,.86);contact(4.884,cellZ,10.899,2.55,.91);
  // Everyday life of the watch: a stove by the door, helmets, tea and papers.
  region('daily-life',true);
  const life=[],sx=21.75,sz=18.02;
  box(sx,.03,sz-.08,1.05,.06,1.1,bronze);
  for(const i of [-1,1])for(const j of [-1,1])cyl(sx+i*.22,.15,sz+j*.2,.035,.2,gun,6);
  frustum(sx,.36,sz,.27,.34,.26,gun,14);cyl(sx,.72,sz,.34,.46,iron,14);frustum(sx,1.03,sz,.36,.22,.16,gun,14);cyl(sx,1.13,sz,.25,.04,iron,14);
  for(const y of [.5,.94])cyl(sx,y,sz,.355,.03,brass,14);
  cyl(sx,3.6,sz+.1,.085,4.9,gun,10);for(const y of [1.9,3.4,5.1])cyl(sx,y,sz+.1,.1,.05,bronze,10);
  push(sx,.7,sz-.33,PI);box(0,0,0,.33,.29,.05,gun);frame(0,0,.03,.33,.29,.03,.03,bronze);face(0,0,.031,.25,.2,[0xff7a2a,'plain',.1,2.6]);
  for(let i=0;i<5;i++)box((i-2)*.055,0,.04,.014,.2,.02,gun);pop();
  lamp(sx,.62,sz-.62,2.1,0xff8436);pool(sx,sz-1.05,1.9,1.5,.5,.026,0xff7a2c);contact(sx,sz,1.5,1.4);block(sx,sz+.1,.8,.8,1.2);
  // Kettle on the plate.
  frustum(sx+.03,1.23,sz-.03,.12,.09,.16,copper,12);oval(sx+.03,1.32,sz-.03,.03,.02,.03,brass,6,4);
  pipe([sx+.13,1.21,sz-.03],[sx+.24,1.31,sz-.03],.018,copper,6);arch(sx+.03,1.32,sz-.03,.1,.014,.014,gun,8,0,PI);
  life.push([0,sx+.25,1.33,sz-.03,.42,.42,0x8e9aa2]);
  // Scuttle, split logs, and the station cat asleep in a basket.
  frustum(sx+.72,.19,sz+.12,.13,.2,.34,gun,10);for(let i=0;i<7;i++)oval(sx+.72+(rnd()-.5)*.22,.36+rnd()*.05,sz+.12+(rnd()-.5)*.22,.06,.05,.06,ink,6,4);
  const fur=[0x6f665e,'lime',.03],furD=[0x453f3b,'lime',.03];
  push(sx+1.36,0,sz+.05,.4);frustum(0,.07,0,.25,.33,.14,woodL,14);cyl(0,.13,0,.28,.03,maroon,14);
  oval(-.02,.19,0,.2,.095,.165,fur,12,6);oval(.12,.21,.1,.075,.065,.07,fur,9,5);for(const d of [-1,1])frustum(.12+d*.035,.285,.1,.024,.002,.05,furD,4);
  for(let i=0;i<8;i++){const a=.5+i*.33,b=a+.33;pipe([-.2*Math.cos(a),.17,.17*Math.sin(a)],[-.2*Math.cos(b),.17,.17*Math.sin(b)],.027,i%2?fur:furD,6)}
  pop();block(sx+1.05,sz+.1,1.4,.62,.4);contact(sx+1.36,sz+.05,1,.9);
  // Baton rack and helmet shelf on the other side of the door.
  push(16.32,0,south,PI);
  box(0,2.62,.36,1.46,.05,.34,oak);for(const d of [-1,1])box(d*.6,2.5,.3,.05,.2,.24,oakDark);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.35;frustum(x,2.665,.37,.155,.125,.04,ink,12);frustum(x,2.76,.37,.125,.1,.15,[0x18222f,'lime',.2],12);
    oval(x,2.835,.37,.1,.06,.1,[0x18222f,'lime',.2],10,5);oval(x,2.905,.37,.017,.025,.017,brass,6,4);emblem(x,2.75,.485,.055,brass);
  }
  box(0,2.24,.3,1.5,.12,.06,oakDark);
  for(let i=0;i<6;i++){const x=(i-2.5)*.23;pipe([x,2.27,.36],[x,2.15,.36],.02,brass,6);cyl(x,1.9,.36,.026,.5,oak,7);cyl(x,2.1,.36,.03,.13,ink,7)}
  pop();
  // Tea, a pipe and loose papers on the desks.
  function mug(x,y,z,steam){
    cyl(x,y+.045,z,.04,.09,ivory,10);cyl(x,y+.088,z,.034,.008,[0x5a3218,'plain',.4],10);arch(x+.045,y+.045,z,.026,.01,.01,ivory,6,0,PI*2);cyl(x,y+.005,z,.068,.01,ivory,12);
    if(steam)life.push([0,x,y+.09,z,.22,.24,0x8b979f]);
  }
  mug(27.9,.843,4.82,true);mug(28.1,.938,13.1,true);mug(15.35,.853,9.2,true);mug(27.95,.846,16.75,false);
  for(const [x,z,t,k] of [[20.4,9.2,.7,0],[20.9,8.75,-.3,1],[13.3,12.2,.2,0],[25.1,7.3,1.1,1],[30.9,10.9,-.8,0],[12.1,5.1,.5,1],[17.5,14.9,2.1,0]]){push(x,.02,z,t);flat(0,0,0,.24,.33,k?script:paper);pop()}
  // Worn runner between the door and the desks.
  rug(21.1,6.25,3.5,2.35,.02,.72);
  // Exit-side welcome rug and the constabulary crest.
  region('foyer');
  rug(mid,16.681,4.709,2.976,.013,.78);
  flat(mid,.016,16.689,1.208,1.591,[0xf1dbbf,'crest',.092,.13]);
  for(const [x,z] of [[11.99,4.624],[16.335,4.615],[25.172,4.386],[29.832,4.662],[34.011,7.36],[5.07,8.321],[14.5,15.184],[33.38,15.141]]){
    pool(x,z,3.019,2.57,.097)
  }

  root.userData.stationTriangles=finalize(lamps,windows);
  const drift=finish(),alive=quietLife(root,life,noise);
  function update(dt,time=0){
    drift(time);alive(time);rain.value=time;
    const seconds=6*3600+12*60+44+time;
    for(const {hand,i} of hands){
      hand.rotation.z=-2*PI*(i===2?Math.floor(seconds):seconds)/[43200,3600,60][i]
    }
  }
  update(0,0);
  return {root,blocks,lamps,update};
}
