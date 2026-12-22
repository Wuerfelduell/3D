import {PI,TAU,rnd,tint} from '../src/carve.js';
import {brass,gold,hide,ink,paper,iron,facet} from './craft.js';

function glass(g,gin){
  const r=gin?.078:.045, h=gin?.206:.102, neck=r*.395;
  const hue=gin?0x2d594f:0x82421f,rand=rnd(56);
  const lip=h+1.91*r;
  g.turn(0,0,0,[[.008,0],[.008,.62*r],[0,.85*r],[0,.94*r],[.01,r],
    [h,r],[h+.28*r,.94*r],[h+.62*r,.57*r],[h+.84*r,neck],
    [lip-.028,neck],[lip-.024,neck*1.23],[lip-.006,neck*1.23],
    [lip,neck],[lip,neck*.74],[lip-.052,neck*.72],[lip-.053,0]],hue,.96,16);
  // Torn paper follows the bottle facets. Each angular column shares its edge.
  const edge=Array.from({length:9},()=>h*(.8+rand()*.05));
  for(let i=0;i<8;i++){
    const p=(j,y)=>[Math.sin((j-4)*PI/8)*(r+.001),y,Math.cos((j-4)*PI/8)*(r+.001)];
    const band=(a,b,c,d,hue)=>g.rect(p(i,a),p(i+1,b),p(i+1,d),p(i,c),hue);
    band(h*.18,h*.18,edge[i],edge[i+1],tint(paper,.78+rand()*.21));
    for(const y of [.23,.72]){
      g.at(0,y*h,0,(i-3.5)*PI/8,()=>g.box(0,0,r*.981+.001,.39*r,h*.034,.001,gin?ink:0x872d22));
    }
  }
  g.box(0,h*.48,r+.001,r*1.41,h*.362,.005,gin?ink:0x832f25);
  const letters=gin?[
    [[-.21,.113],[-.5,.113],[-.5,-.113],[-.21,-.113],[-.21,0],[-.34,0]],
    [[0,.113],[0,-.113]],[[.2,-.113],[.2,.113],[.5,-.113],[.5,.113]]
  ]:[[[-.16,-.122],[-.16,.122],[.2,.122]],[[-.16,.01],[.1,.01]]];
  for(const path of letters)
    g.line(path.map(([x,y])=>[x*r,(.48+y)*h,r+.004]),.038*r,gold,.4,5);
  if(!gin){
    g.post(0,lip-.003,0,neck*.89,.024,0xb58552,0,10,neck);
    g.post(0,lip-.042,0,neck*1.06,.012,brass,.89,12);
  }else{
    // Dust collects on the upper side when the bottle lies on the street.
    for(let i=0;i<86;i++){
      const a=(rand()-.5)*2.65,y=.018+rand()*.184;
      g.at(0,y,0,a,()=>{
        const face=Math.abs(Math.tan(a))<.69&&Math.abs(y-.098)<.036;
        const z=face?(r+.0038)/Math.cos(a):
          (r+(y>.038&&y<.16?.001:0))*Math.cos(PI/16)/Math.cos(a-Math.floor(a*8/PI)*PI/8-PI/16)+.0006;
        const w=.001+rand()*.004,h=.002+rand()*.005;
        facet(g,[-w,-h,z],[w,-h*.4,z],[0,h,z+.0005],0xb5aa8b);
      });
    }
  }
}

export function bottle(g){
  g.rotate(-.172,.078,0,-PI/2,-PI/2,0,()=>glass(g,true));
}
export function tonikum(g){glass(g,false)}

export function verband(g){
  const linen=0xdccdaf, iodine=0x8c3925;
  g.turn(0,0,0,[[0,.013],[0,.058],[.005,.062],[.087,.062],[.092,.058],[.092,.013],[0,.013]],linen,0,16);
  for(let i=0;i<5;i++){
    const r=.017+i*.009;
    g.turn(0,.092,0,[[0,r],[.001,r+.002],[0,r+.004]],0xbba582,0,16);
  }
  g.turn(0,0,0,[[.026,.063],[.067,.063]],0x94714d,0,16);
  g.box(0,.046,.063,.043,.041,.004,paper);
  g.box(0,.046,.066,.029,.009,.002,iodine);
  g.box(0,.046,.066,.009,.029,.002,iodine);
  // Unrolled end curls away from the back and settles on the table.
  const strip=[[.053,.001,-.029],[.082,.001,-.021],[.094,.001,-.012],[.115,.003,.012],
    [.131,.009,.044],[.139,.006,.064],[.145,.001,.079]];
  for(let i=1;i<strip.length;i++){
    const [x,y,z]=strip[i-1],[u,v,w]=strip[i];
    const a=[x-.042,y,z],b=[x+.042,y,z],c=[u+.042,v,w],d=[u-.042,v,w];
    g.rect(d,c,b,a,linen);
    g.rect(a,b,c,d,linen);
  }
  for(let j=0;j<13;j++){
    const x=.104+j*.0065;
    g.rod([x,.001,.079],[x,.001,.086+.003*Math.sin(j)],.001,linen,0,4);
  }
}

export function bannsalz(g){
  const rows=[[0,.05,.024],[.021,.064,.035],[.118,.052,.026],[.146,.053,.004],[.167,.052,.004]];
  g.turn(0,0,0,[[0,0],...rows,[.167,0]],paper,0,8,PI/8);
  g.box(0,.148,.009,.1,.027,.009,0xb18a56);
  g.turn(0,0,0,[[.034,.064,.036],[.082,.059,.034]],0x315557,0,8,PI/8);
  g.box(0,.058,.035,.01,.038,.004,gold);
  g.box(0,.063,.035,.029,.008,.004,gold);
  g.line([[0,.001,.024],[0,.021,.034],[0,.032,.033]],.002,hide);
  g.line([[0,.082,.032],[0,.117,.026],[0,.146,.015],[0,.17,0],[0,.117,-.026]],.002,hide);
  for(let i=0;i<8;i++) g.ball(.061+.029*Math.sin(7*i),.004,.042+.024*Math.cos(4*i),.004,0xf2eee0,0,5);
}

export function spazierstock(g){
  g.turn(0,0,0,[[0,0],[0,.014],[.12,.016],[.742,.021],[.761,.024],[.813,.024],[.84,.018]],0x623819,.33,12);
  g.turn(0,0,0,[[0,.015],[.008,.017],[.075,.018],[.078,.015]],iron,.78,10);
  for(const y of [.073,.742,.805,.825]) g.post(0,y,0,y<.1?.019:.026,.008,brass,.94,12);
  g.turn(0,.83,0,[[0,.025],[.012,.03],[.025,.023],[.042,.045],[.07,.049],[.084,.034],[.088,0]],brass,.9,14);
  for(let i=0;i<10;i++) g.at(0,.83,0,i*TAU/10,()=>g.rod([0,.028,.027],[0,.066,.048],.003,gold,.94,4));
  g.ball(0,.918,0,.026,0x214442,.91,12,.01);
}

export function medkit(g){
  const enamel=0xc4c2a8, trim=0x516366;
  g.box(0,.05,0,.346,.1,.207,trim,.59);
  g.box(0,.062,0,.352,.102,.21,enamel,.51);
  g.box(0,.107,0,.358,.016,.217,trim,.8);
  g.box(0,.116,0,.351,.011,.211,enamel,.53);
  g.box(0,.123,0,.124,.004,.041,0x972d26);
  g.box(0,.123,0,.041,.005,.124,0x972d26);
  for(const s of [-1,1]){
    g.box(.108*s,.093,.111,.038,.049,.008,iron,.79);
    g.box(.108*s,.084,.117,.028,.021,.006,brass,.92);
    g.rod([s*.051,.06,.106],[s*.051,.06,.145],.008,trim,.78);
    for(const z of [-.102,.102]) g.box(s*.171,.056,z,.012,.091,.012,trim,.8);
  }
  g.rod([-.057,.06,.145],[.057,.06,.145],.012,hide,.28,10);
}

export function lantern(g){
  g.turn(0,0,0,[[0,0],[0,.082],[.014,.086],[.022,.069],[.062,.056],
    [.067,.078],[.079,.078],[.079,0]],iron,.74,12);
  g.turn(0,0,0,[[.076,.046],[.112,.067],[.152,.063],[.239,.046]],0xffb358,2.1,12);
  g.turn(0,0,0,[[.233,0],[.233,.081],[.245,.082],[.272,.046],[.295,.044],
    [.299,.054],[.309,.053],[.324,0]],iron,.81,12);
  for(const y of [.018,.067,.24,.297]) g.post(0,y,0,y>.29?.055:.084,.005,brass,.88,12);
  for(let i=0;i<6;i++) g.at(0,0,0,i*TAU/6,()=>{
    g.rod([0,.076,.073],[0,.237,.068],.004,brass,.86,5);
    g.box(0,.283,.044,.014,.013,.002,ink);
  });
  for(const s of [-1,1]){
    g.line([[s*.053,.038,0],[s*.094,.073,0],[s*.094,.216,0],[s*.036,.28,0]],.011,iron,.72,8);
    g.ball(s*.092,.218,0,.014,brass,.88,8);
    g.rod([s*.092,.219,0],[s*.105,.334,0],.004,brass,.85);
  }
  g.ring(0,.334,0,.105,.004,brass,.85,16,0,PI,.094);
  g.rod([-.041,.425,0],[.041,.425,0],.01,hide,.26,9);
}
