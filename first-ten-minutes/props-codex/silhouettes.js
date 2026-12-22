import {PI,TAU,rnd,tint} from '../src/carve.js';
import {iron,brass,gold,ink,silver,facet} from './craft.js';

export function coat(g){
  const wool=0x465154, wet=0x243542, piping=0x917453;
  // Shared folds run from the shoulders all the way down to the soaked hem.
  const rows=[[.052,.365,.155],[.14,.36,.15],[.39,.31,.136],[.64,.259,.126],
    [.86,.278,.131],[1.06,.297,.12],[1.145,.162,.085],[1.17,.094,.069]];
  const point=(j,i)=>{
    const [y,w,d]=rows[j], a=i*TAU/40;
    const fold=Math.sin(9*a+j*.24)*(.023-.0026*j);
    return [w*Math.sin(a),y+.009*Math.sin(5*a)+.019*Math.sin(a),d*Math.cos(a)+fold];
  };
  for(let i=0;i<40;i++) for(let j=0;j<rows.length-1;j++){
    const a=point(j,i),b=point(j,i+1),c=point(j+1,i+1),d=point(j+1,i);
    const hue=tint(j===0?wet:wool,.73+.2*Math.cos(i*1.41)+j*.045);
    g.rect(a,b,c,d,hue,j<2?.65:.19);
    if(!j) g.rod(a,b,.005,0x596469,.48,4);
  }
  g.turn(0,1.126,0,[[0,.106,.08],[.084,.124,.091],[.09,.106,.078],[.018,.092,.063],[.018,0]],wet,.22,14);
  g.line([[0,1.16,-.058],[0,1.256,-.076],[0,1.26,-.136],[0,1.21,-.145]],.012,brass,.8);
  for(const s of [-1,1]){
    const elbow=[s*.345,.804,.025],end=[s*.387,.479,.106];
    g.rod([s*.236,1.057,0],elbow,.101,wool,.27,10,.08);
    g.ball(s*.239,1.026,0,.099,wool,.22,10,.087,.11);
    g.ball(...elbow,.081,wet,.31,8);
    g.rod(elbow,end,.082,wet,.52,10,.066);
    g.rod([s*.375,.565,.084],end,.079,wool,.45,10,.076);
    g.rod(end,[s*.389,.469,.108],.077,piping,.56,10);
    g.ball(s*.389,.47,.108,.068,ink,0,8,.014);
    g.ball(s*.38,.526,.166,.014,brass,.9,7);
    const lapel=[[s*.09,1.195,.078],[s*.213,1.07,.103],[s*.15,1.057,.132],
      [s*.186,1.018,.124],[0,.79,.162]];
    for(let i=1;i<4;i++){
      const p=[lapel[0],lapel[i],lapel[i+1]];
      facet(g,...(s===1?p.reverse():p),i===1?0x686b5c:0x535e5c,.25);
    }
    g.line(lapel,.005,piping,.54,4);
    g.rotate(s*.172,.477,.123,0,0,s*.27,()=>g.box(0,0,0,.163,.052,.022,wet,.22));
    for(let j=0;j<4;j++){
      const x=s*.059,y=.385+j*.128;
      g.rod([x,y,.096],[x,y,.147],.009,brass,.6,5);
      g.ball(x,y,.147,.021,brass,.98,9,.021,.011);
      g.ball(x,y,.156,.013,gold,.99,7,.013,.005);
    }
    for(let i=0;i<3;i++) g.ball(s*(.19+i*.038),.029+i*.008,.128,.004,silver,.96,6,.012);
  }
  g.line([[.049,.8,.152],[.049,.6,.149],[.055,.38,.157],[.069,.046,.179]],.005,wet,.44);
  for(let i=0;i<3;i++) g.ball((i-1)*.21,.004,.094*Math.sin(i),.18,0x20323c,.94,10,.004,.11);
}

export function lamp(g){
  const steel=0x364856, ice=0x8bc4db, rand=rnd(59);
  g.turn(0,0,0,[[0,0],[0,.235],[.028,.268],[.058,.268],[.07,.216],[.111,.224],[.111,0]],iron,.72,8);
  g.turn(0,.11,0,[[0,.122],[.046,.089],[.055,.102],[.067,.102],[.088,.043],[.125,.04],[.125,0]],brass,.86,12);
  g.post(0,.234,0,.023,.082,0xdac392,0,8,.017);
  g.post(0,.316,0,.017,.007,ink);
  // Clear central openings keep the unburnt wick visible without glass blending.
  for(let i=0;i<8;i++) g.at(0,0,0,i*PI/4,()=>{
    const p=(u,v)=>[u*(.083+.043*v),.108+.57*v,.2+.104*v];
    g.rod(p(1,0),p(1,1),.016,steel,.8,6,.022);
    g.rod(p(-1,.03),p(1,.03),.009,brass,.87);
    for(const s of [-1,1]){
      const a=p(s,0),b=p(.68*s,.45+rand()*.28),c=p(s,1);
      const frozen=(a,b,c,hue)=>{
        facet(g,a,b,c,hue,.65);
        facet(g,c,b,a,hue,.65);
      };
      frozen(a,b,c,ice);
      frozen(a,p(0,0),p(s*.86,.23),0xc1ebee);
      frozen(c,p(-.04*s,1),p(s*.84,.78),0xafd9eb);
      frozen(p(s,0),p(.22*s,.1),p(0,0),0x92c6de);
      frozen(p(s,1),p(.32*s,.89),p(0,1),0xc4e4ea);
      const branch=(start,end,r)=>{
        const [x,y,z]=start;
        frozen([x,y-r,z],[x,y+r,z],end,0xdaf6ff);
      };
      for(let j=0;j<5;j++){
        const v=rand()*.78+.1;
        const tip=p(s*(.02+rand()*.44),v+.07);
        branch(p(.94*s,v),tip,.006);
        const root=p(.94*s,v);
        for(const t of [.38,.64]){
          const fork=root.map((value,k)=>value+(tip[k]-value)*t);
          branch(fork,p((.88-.75*t)*s,v+.086),.003);
          branch(fork,p((.88-.75*t)*s,v-.012),.003);
        }
      }
    }
    g.rod(p(1,1),[.039,.924,.096],.012,brass,.87,5);
    g.box(0,.931,.108,.038,.017,.007,ink);
  });
  g.turn(0,0,0,[[.673,0],[.673,.344],[.71,.379],[.736,.379],[.759,.321],[.917,.115],[.94,.118],[.953,0]],steel,.77,8,PI/8);
  g.turn(0,0,0,[[.701,.375],[.711,.385],[.722,.377]],brass,.92,8,PI/8);
  g.post(0,.948,0,.068,.054,brass,.87,10,.036);
  g.ball(0,1.026,0,.046,steel,.81,10,.061);
  g.ring(0,1.134,0,.065,.01,brass,.84,14);
}
