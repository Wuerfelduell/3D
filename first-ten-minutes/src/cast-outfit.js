import {PI, sin,cos,tau,abs,max,min,sqrt,pow,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,vec} from './cast-mesh.js';

const boot=leather(0x302425), bootLight=leather(0x493533), lining=cloth(0x221f27);
const ochre=leather(0x8c5636), nut=leather(0x633822), umber=leather(0x402a21);
const silk=cloth(0xe4d8b8), cord=cloth(0xc39561), cordDark=cloth(0x7b5036);
export const sets={
 player:{coat:0x253448,accent:0x334559,pants:0x222431,hair:0x281b15,skin:0xcc9b75,hat:0x535039,scarf:0x67271b,stature:1,cap:true,armed:true},
 holt:{coat:0x332f31,accent:0x513a33,pants:0x242734,hair:0x65727c,skin:0xaf7e59,scarf:0x352321,stature:1.067,bulk:1.15,old:true,armed:true},
 marlowe:{coat:0x272735,accent:0x403745,pants:0x282630,hair:0x939fa7,skin:0xe6bc93,scarf:0x4d3025,stature:.963,lady:true,uniform:true},
 greta:{coat:0x794b5d,accent:0x9e6870,pants:0x452a3d,hair:0x7c492a,skin:0xd9a37f,hat:0x956849,scarf:0xf2d1a2,stature:.91,lady:true},
 rook:{coat:0x283b53,accent:0x3e5271,pants:0x242b3d,hair:0xa47c4d,skin:0xe9b786,hat:0x22334b,scarf:0x232938,stature:.976,uniform:true,helmet:true},
 pimm:{coat:0x564744,accent:0x7a5a4a,pants:0x3f3431,hair:0x9c5e28,skin:0xe0b78d,scarf:0x834725,stature:.9,lady:true},
 barnaby:{coat:0x5c5144,accent:0x766052,pants:0x473b32,hair:0x859093,skin:0xbc8e6e,scarf:0x49372b,stature:.933,bulk:.95,old:true},
 pip:{coat:0x6d503f,accent:0x8a684f,pants:0x493433,hair:0x8f4e27,skin:0xeeb989,hat:0x536779,scarf:0x883b31,stature:.772,cap:true,kid:true},
 kit:{coat:0x6a5038,accent:0x85684a,pants:0x3a3228,hair:0x5a3a22,skin:0xe0b894,hat:0x40352b,scarf:0x3f5a58,stature:.765,bulk:1.2,cap:true,kid:true},
 price:{coat:0x26324e,accent:0x3e4c6c,pants:0x1f2538,hair:0x4a3426,skin:0xd9ac86,hat:0x1f2b45,scarf:0x232938,stature:1.02,bulk:1.1,uniform:true,helmet:true},
 halloway:{coat:0x4a5040,accent:0x6d6a48,pants:0x2e2e2a,hair:0x77756f,skin:0xc9a07a,scarf:0x6e2f2c,stature:.965,old:true},
 elias:{coat:0x7a7463,accent:0x968c70,pants:0x33302c,hair:0x8b7f70,skin:0xcaa383,hat:0x3d4448,scarf:0x5b6b6c,stature:.985,cap:true,old:true}
};

function soles(c,p,l,s,x){
 const thin=p.lady?.91:1, black=p.uniform?leather(0x212028):boot;
 if(!p.lady){
 c.bind(l.thigh);
 c.body([[.47,.064,.067,0,x,.68],[.53,.072,.077,.009,x],[.567,.074,.071,.005,x,.78],[.59,.082,.075,0,x],[.65,.081,.082,0,x,.82],[.8,.086,.091,0,x],[.92,.093,.092,0,.088*s,.57],[.973,.09,.089,0,.086*s,.43]],p.breeches,10);
 c.bind(l.knee);
 c.body([[.14,.051,.056,0,x],[.22,.058,.06,0,x,.72],[.27,.065,.069,-.01,x],[.31,.067,.069,-.011,x],[.4,.071,.076,-.008,x],[.453,.066,.059,.006,x,.7],[.49,.072,.077,.005,x],[.54,.069,.076,0,x]],p.breeches,10);
 c.ball(x,.51,0,.075,.078,.078,p.breeches,10,6);
 }
 c.bind(l.knee);
 c.body([[.1,.059,.061,0,x],[.157,.056,.067,0,x],[.19,.06,.062,0,x,.7],[.217,.063,.071,0,x],[.296,.07,.08,-.012,x],[.319,.072,.078,-.01,x]],black,10);
 c.band(x,.318,-.01,.073,.079,.014,bootLight,10);
 c.band(x,.303,-.01,.072,.081,.006,umber,10);
 if(p.hero){
   c.band(x,.236,-.003,.068,.074,.025,nut,10);
   c.block(x+.065*s,.236,-.008,.01,.031,.042,brass);
   c.block(x+.071*s,.236,-.008,.004,.018,.028,boot);
   for(let j=0;j<5;j++){
     let y=.174+.024*j;
     c.pipe([[x-.025,y,.061],[x+.024,y+.014,.064]],.0033,cordDark,4,false);
     c.pipe([[x+.025,y,.061],[x-.024,y+.014,.064]],.0033,cordDark,4,false);
   }
 }
 c.bind(l.foot);
 c.body([[0,.057*thin,.048,-.028,x],[.029,.058*thin,.051,-.028,x],[.041,.059*thin,.058,-.025,x]],coal,10);
 const bend=(v,a,b,j)=>{v[0]=x+(v[0]-x)*thin*(1+.1*b);return v};
 c.body([[.009,.068,.143,.062,x,.51],[.033,.073,.145,.062,x],[.043,.074,.143,.062,x],[.047,.072,.137,.063,x]],(j)=>j>1?bootLight:coal,12,bend);
 c.body([[.045,.07,.14,.062,x,.63],[.071,.069,.138,.061,x],[.091,.066,.127,.053,x],[.112,.061,.099,.025,x],[.148,.056,.068,.002,x],[.17,.055,.063,.001,x]],black,12,bend);
 if(p.hero)c.pipe(Array.from({length:8},(_,j)=>{
   const a=j*PI/7-PI/2;return [x+.069*sin(a),.068+.029*cos(a),.14-.028*sin(a)**2];
 }),.0028,bootLight,4,false);
}

// Each half of a split traveling coat has its own moving skirt bone. Its
// upper edge is pinned to the waist, and the folds broaden near the hem.
function skirt(c,p,b,s){
 if(p.lady){
    if(s<0)return;
    c.bind(b.waist);
    const flounce=[[.114,.333,.274,-.018,0,.65],[.124,.334,.275,-.018,0,1.04],[.139,.334,.275,-.018],[.151,.333,.273,-.018],[.25,.32,.26,-.016],[.489,.278,.218,-.014],[.715,.243,.188,-.011],[.86,.225,.161,-.009],[.956,.196,.146,-.004],[1.048,.173,.129]];
    const pleat=(q,a,h,j,i,u)=>{
       const fade=1-j/9;
       const wave=sin(14*u*tau+.19*j)+.34*sin(u*tau*23+.22*j);
       q[0]*=1+.031*wave*fade;q[2]*=1+.067*wave*fade;
       q[1]+=.008*wave*fade+.021*h*fade;
       q[3]*=.9+.21*wave;
       q[4]=b.tails[0].index;q[5]=.94*fade;
       return q;
    };
    c.body(flounce,j=>j===2||j===3?p.edge:p.breeches,56,pleat);
    return;
 }
 const long=p.hero,cut=long?.298:p.warden?.725:.76;
 const r=p.hero?.295:.26;
 const n=p.hero?32:16;
 const rows=[
   [cut,r,r*.79,-.062,1,.86],
   [cut+.018,r-.001,r*.79,-.061,1,.95],
   [cut+.049,r-.005,r*.78,-.056,.94,1.05],
   [mix(cut,1.04,.42),mix(r,.225,.48),mix(r*.78,.155,.39),-.027,.63,.94],
   [.891,.23,.162,-.006,.29,.88],
   [1.01,.193,.139,-.006,.05,.78],
   [1.071,.168,.125,-.002,0,.46]
 ];
 if(!long)rows.splice(2,2);
 const side=b.tails[s<0?0:1];
 const at=(j,u,offset=0)=>{
    const [y,rx,rz,z,w,l]=rows[j];
    const frontGap=.01+Math.sqrt(w)*(p.hero?.98:1.07);
    const a=frontGap+u*(PI-frontGap+.017-.076*w);
    const jolt=sin(9*a+.21*s+.31*w)*.59+sin(17*a+.35*s+.4*w)*.41;
    const flap=(1+.09*w*jolt);
    return [s*sin(a)*(rx*flap+offset),y+cos(a)*w*(p.hero?.126:.035)+jolt*.012*w,z+(rz*flap+offset)*cos(a),l*(1+jolt*.23),side.index,w];
 };
 c.bind(b.waist);
 c.grid(rows.length-1,n,(j,i,u)=>at(j,u),(j)=>j===0&&p.hero?lining:p.outer,false,s<0);
 // Lining faces inward.
 c.grid(rows.length-1,8,(j,i,u)=>at(j,u,-.008),lining,false,s>0);
 if(p.hero||p.uniform||p.lady){
   for(let u of [0,1]){
     const chain=rows.map((r,j)=>at(j,u,.003));
     const w=p.hero?.012:.006;
     c.grid(chain.length-1,1,(j,i)=>{const a=chain[j].slice();a[0]+=i*w*s*(u?1:1);return a},p.hero?nut:p.edge,false,s<0!==!!u);
   }
   for(const [h,w,color] of p.hero?[[.013,.0035,cordDark],[.026,.0017,cord]]:[[.018,.006,p.edge]]){
     c.grid(1,n,(j,i,u)=>{const a=at(0,u,.0015);a[1]+=h+w*j;return a},color,false,s<0);
   }
 }
}

function embroidery(c,x,y,z,r,front=true){
 const s=front?1:-1,n=[0,0,s];
 const pt=(a,f=1,d=0)=>[x+r*sin(a)*f,y+r*cos(a)*f,z+s*d];
 c.pipe(Array.from({length:19},(_,i)=>pt(i*tau/18)),r*.056,brass,4,false);
 for(let i=0;i<8;i++){
   let a=tau*i/8;c.face(pt(a-.074,1.03),pt(a,1.32),pt(a+.074,1.03),gilt,front);
 }
 for(let side of [-1,1]) c.braid(Array.from({length:7},(_,i)=>[x+(i-3)*r*.273,y+side*r*.406*sin(PI*i/6),z+s*r*.039]),r*.05,gilt,n);
 c.ball(x,y,z+s*.003,.22*r,.22*r,.11*r,gilt,8,4);
 c.ball(x,y,z+s*.006,.10*r,.12*r,.051*r,coal,6,3);
}

function satchel(c,b){
 c.bind(b.pack);
 const x=-.136,z=-.198;
 c.block(x,.867,z,.262,.197,.086,umber);
 c.body([[.763,.128,.045,z,x,.55],[.777,.145,.056,z,x,.88],[.936,.143,.054,z,x,.82],[.979,.137,.045,z,x]],nut,10);
 c.block(x,.871,z-.052,.273,.185,.021,ochre);
 for(let i=0;i<2;i++){
   let s=i?1:-1;
   let off=s*.135;
   c.block(x+off,.86,z-.064,.011,.158,.014,umber);
   c.block(x+off,.928,z-.028,.019,.052,.082,nut);
   c.pipe([[x+off,.942,z-.046],[x+off,.965,z-.007],[x+off,.954,z+.025]],.006,brass,5);
   c.block(x+s*.092,.864,z-.063,.021,.185,.014,umber);
   c.block(x+s*.092,.859,z-.074,.029,.029,.008,brass);
   c.block(x+s*.092,.859,z-.079,.019,.019,.003,nut);
   c.ball(x+s*.092,.836,z-.08,.0036,.0036,.0017,gilt,5,3);
 }
 const flap=[[-.13,.97],[-.13,.902],[-.091,.874],[-.035,.868],[0,.85],[.035,.868],[.091,.874],[.13,.902],[.13,.97]];
 const path=flap.map(([xx,y])=>[x+xx,y,z-.076]);
 for(let i=0;i<path.length-1;i++)c.face([x,.966,z-.081],path[i+1],path[i],nut);
 c.pipe(path,.004,ochre,4,false);
 c.pipe([[x-.129,.967,z-.068],[x+.129,.967,z-.068]],.013,umber,8);
 c.block(x,.854,z-.075,.041,.045,.013,bronze);
 c.block(x,.85,z-.082,.032,.029,.007,brass);
 c.ball(x,.852,z-.086,.0045,.006,.003,coal,6,4);
 for(let i=0;i<3;i++){
   c.pipe([[x-.051+i*.012,.907,z-.083],[x-.02+i*.012,.935,z-.083]],.0016,cordDark,3,false);
 }
 // Rolled evidence papers tucked into the side loop.
 c.pipe([[x-.147,.83,z-.025],[x-.16,1.009,z-.022]],.023,silk,9);
 c.pipe([[x-.149,.853,z-.025],[x-.15,.896,z-.025]],.024,nut,9);
 c.pipe([[x-.154,.967,z-.022],[x-.155,.977,z-.022]],.024,cordDark,9);
}

function cape(c,p,b){
 // Oilskin shoulder mantle with scalloped back, piping and button tabs.
 const cape=leather(0x452a22),fade=leather(0x684231);
 c.bind(b.chest);
 const rows=[[1.356,.338,.195,.012,.82],[1.371,.338,.195,.012,.98],[1.41,.331,.185,.005,1.06],[1.471,.307,.163,0,1],[1.504,.235,.146,0,.85],[1.542,.112,.105,0,.69]];
 const q=(j,u,s,extra=0)=>{
   const [y,x,z,o,t]=rows[j], e=1-j/5, a=.49+.22*e+u*(PI-.49-.22*e+.009);
   const sh=sin(12*a+.5*s)*.026+sin(7*a+.65)*.031;
   const drape=.045-.304*max(0,-cos(a))**2-.031*sin(a)**2;
   const anchor=b.sides[s<0?0:1].arm.index, weight=.84*e*max(0,1-abs(cos(a))*1.56);
   const angle=sin(a), front=cos(a);
   const sideRise=.027*(1-e)*abs(angle);
   return [(x+extra+.012*weight)*s*angle*(1+sh*e),y+drape*e+e*.017*cos(6*a)+sideRise,o+(z+extra+.018*weight)*front*(1+sh*e),t*(1+.16*sh*17),anchor,weight];
 };
 for(let s of [-1,1]){
   c.grid(rows.length-1,28,(j,i,u)=>q(j,u,s),(j)=>j<1?umber:cape,false,s<0);
   c.grid(rows.length-1,14,(j,i,u)=>q(j,u,s,-.005),umber,false,s>0);
   for(const [h,w,color] of [[.015,.009,fade],[.03,.0029,cordDark],[.039,.0026,cordDark]]) c.grid(1,28,(j,i,u)=>{let a=q(0,u,s,.002);a[1]+=h+j*w;return a},color,false,s<0);
   for(let u of [.19,.744]){
     let path=rows.map((_,j)=>q(j,u,s,.0014).slice(0,3));
     c.pipe(path,.0029,fade,4,false);
   }
   let path=rows.map((_,j)=>q(j,0,s,.002).slice(0,3));
   c.pipe(path,.005,nut,6,true);
   const e=q(1,.068,s,.004);
   c.ball(e[0],e[1],e[2],.013,.012,.012,brass,7,5);
 }
 const collar=(p,s,h)=>{p[1]-=.077*max(h,0)**3;return p};
 c.body([[1.489,.147,.124,-.007],[1.509,.149,.13,-.01],[1.553,.134,.118,-.016],[1.568,.133,.119,-.017],[1.567,.114,.098,-.011],[1.541,.106,.091,-.007]],(j)=>j===3?nut:umber,24,collar);
 c.band(0,1.561,-.017,.135,.12,.004,ochre,24,collar);
 // Leather baldric crosses the back to a brass buckle before reaching satchel.
 const baldric=[[.165,1.532,-.044],[.14,1.477,-.147],[.085,1.381,-.175],[.008,1.242,-.198],[-.056,1.135,-.211],[-.08,1.091,-.214],[-.124,.98,-.178]];
 c.braid(baldric,.026,nut,[0,0,-1]);
 for(let s of [-1,1])c.braid(baldric.map(([x,y,z])=>[x+.019*s,y-.011*s,z-.004]),.0015,cordDark,[0,0,-1]);
 const x=.074,y=1.36,z=-.193;
 const buckle=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+.028*u+.014*v,y+.026*v-.015*u,z+.003*v]);
 c.pipe(buckle,.0043,brass,6,false);
 c.pipe([[x-.028,y+.015,z],[x+.027,y-.014,z]],.004,gilt,5,false);
 const centre=[0,1.235,-.208];
 c.ball(...centre,.055,.054,.013,bronze,14,6);
 c.ball(0,1.235,-.22,.048,.048,.006,umber,14,6);
 embroidery(c,0,1.235,-.227,.034,false);
 // Ridged scarf, broad fold and hanging end.
 const scarf=cloth(p.scarf);
 c.body([[1.466,.1,.086,.036],[1.51,.122,.113,.035],[1.551,.123,.119,.019],[1.579,.11,.102,.017],[1.587,.089,.092,.01],[1.576,.063,.071,.005]],scarf,18,(p,s,h,j)=>{p[1]+=.012*s*(j%2?1:-1)-.031*max(h,0);return p});
 for(let j=0;j<3;j++)c.band(0,1.516+.02*j,.021,.125,.116,.005,shade(scarf,1.27),16,(p,s,h)=>{p[1]+=.017*s-.045*max(h,0);return p});
 c.braid([[-.051,1.463,.157,.035],[-.04,1.389,.172,.037],[-.016,1.328,.174,.031],[.006,1.29,.159,.02]],.032,scarf);
 c.pipe([[-.02,1.451,.168],[-.012,1.38,.181],[.019,1.294,.168]],.003,shade(scarf,1.24),5);
 c.ball(-.049,1.463,.153,.037,.036,.027,scarf,10,5);
}

function belt(c,p,b){
 c.bind(b.waist);
 c.body([[1.019,.194,.14,0,0,.75],[1.032,.195,.143],[1.084,.178,.134],[1.087,.177,.133]],(j)=>j===0?umber:nut,20);
 for(let s of [-1,1]){
   c.block(s*.117,1.052,-.111,.036,.086,.018,umber);
   c.ball(s*.117,1.075,-.12,.006,.006,.004,gilt,6,3);
 }
 c.block(0,1.05,.145,.093,.058,.011,brass);
 c.block(0,1.05,.151,.074,.041,.01,nut);
 c.block(.028,1.05,.157,.048,.006,.006,gilt);
 if(p.hero){
   c.block(.158,1.014,-.085,.103,.124,.088,umber);
   c.block(.161,1.035,-.132,.101,.079,.017,ochre);
   c.block(.16,1.013,-.141,.028,.052,.009,nut);
   c.ball(.16,1.019,-.149,.009,.009,.003,brass,6,4);
   c.pipe([[.123,1.067,.124],[.169,.984,.126],[.205,.974,.104],[.22,1.018,.073],[.212,1.063,.041]],.0039,brass,5);
   c.body([[.911,.022,.021,.039,.2],[.917,.037,.038,.039,.2],[1.014,.033,.036,.039,.2],[1.023,.022,.021,.039,.2]],iron,10);
   c.band(.2,.971,.039,.037,.038,.048,umber,10);
   c.body([[1.021,.02,.02,.039,.2],[1.046,.018,.019,.039,.2]],brass,10);
 }
}

export function outfit(c,p,b){
 p.outer=p.hero||p.cap?tweed(p.coat):cloth(p.coat);
 p.edge=cloth(p.accent);
 p.breeches=cloth(p.pants);
 p.warden=p.id==='holt';
 c.bind(b.waist);
 c.body([[.845,.17,.106,-.01],[.893,.193,.136,-.016],[.986,.17,.129,0],[1.083,.151,.118,0]],p.breeches,14);
 for(const l of b.sides){
   soles(c,p,l,l.s,l.s*.096);
   skirt(c,p,b,l.s);
 }
 c.bind(b.chest);
 const wide=p.warden?1.077:p.lady?.94:1, waist=p.lady?.139:.156;
 c.body([[.994,.189,.132,-.003,0,.75],[1.025,.183,.131],[1.108,waist,.117],[1.168,.168,.126,.002,0,.91],[1.24,.19,.139,.002],[1.346,.222,.153,.008],[1.419,.242,.147,.008],[1.469,.227,.132,0,0,.87],[1.493,.19,.109,0,0,.76],[1.527,.09,.089,.009,0,.62]],p.outer,20,(v,s,h,j,i)=>{v[0]*=wide;v[2]*=1+.026*sin(i*1.891+j*.6);v[3]*=1+.066*sin(i*1.891+j*.6);return v});
 c.body([[1.457,.083,.074,.014],[1.511,.073,.064,.012],[1.591,.061,.059,.007],[1.669,.058,.052,0]],shade(p.skin,.84),14);
 c.grid(4,4,(j,i,u)=>{
   const [y,rx,z]=[[1.239,.012,.151],[1.329,.057,.168],[1.408,.076,.166],[1.478,.091,.139],[1.516,.082,.112]][j];
   return [rx*(2*u-1),y,z-.009*(2*u-1)**2];
 },p.hero?lining:silk,false);
 c.body([[1.481,.101,.121,.011],[1.511,.098,.107,.007],[1.553,.078,.083,.007],[1.563,.076,.079,.007],[1.565,.065,.063,.009]],silk,18);
 for(let s of [-1,1]){
   // Notched lapels, inset buttonholes, raised piping
   const lapel=[[s*.084,1.514,.097,.022],[s*.125,1.458,.13,.053],[s*.102,1.433,.154,.034],[s*.103,1.413,.155,.052],[s*.047,1.292,.162,.026],[s*.002,1.219,.148,.002]];
   c.braid(lapel,.055,p.edge);
   c.pipe(lapel.map(([x,y,z,w])=>[x-s*w*.79,y,z+.006]),.0023,p.uniform?bronze:shade(p.edge,1.41),5,false);
   if(p.hero||p.uniform||p.warden){
     for(let j=0;j<5;j++){
       c.ball(s*(.055+.009*j),1.128+.056*j,.116+.009*j,.011,.011,.008,brass,7,4);
     }
   }
 }
 if(!p.hero){
   const tie=cloth(p.scarf);
   c.braid([[.009,1.484,.149,.022],[0,1.381,.176,.025],[.004,1.293,.17,.028],[0,1.256,.16,.012]],.025,tie);
   c.ball(0,1.48,.146,.031,.027,.02,tie,9,4);
 }
 if(p.hero||p.uniform||p.warden){
   belt(c,p,b);
 }
 if(p.hero){
   satchel(c,b);cape(c,p,b);
 }else extras(c,p,b);
 for(let l of b.sides)sleeve(c,p,l);
 if(!p.armed)accessories(c,p,b);
}

function accessories(c,p,b){
 const ink=cloth(0x302a2b),page=cloth(0xdac6a0);
 const left=b.sides[1];
 if(p.id==='marlowe'||p.id==='pimm'){
   // The inspector keeps her leather casebook close, the archivist's
   // ledger is full of marked pages and paper slips.
   c.bind(left.hand);
   const m=p.id==='marlowe',x=.232,y=.91,z=-.041;
   const cover=m?leather(0x213237):leather(0x6a2c25);
   const w=m?.174:.159;
   c.block(x,y,z,w,.229,.038,page);
   for(let j=0;j<2;j++)c.block(x,y,z+(2*j-1)*.023,w+.009,.24,.009,cover);
   c.pipe([[x-w*.5,y-.119,z],[x-w*.5,y+.119,z]],.027,cover,8);
   for(let j=0;j<4;j++)c.pipe([[x-w*.5,y-.09+j*.06,z],[x-w*.5,y-.081+j*.06,z]],.028,cordDark,8,false);
   const a=w*.43;
   c.pipe([[x-a,y-.106,z+.028],[x-a,y+.106,z+.028],[x+a,y+.106,z+.028],[x+a,y-.106,z+.028],[x-a,y-.106,z+.028]],.0018,brass,4,false);
   if(m)embroidery(c,x,y+.047,z+.03,.031);
   else{
     c.block(x,y+.048,z+.029,w*.72,.049,.004,page);
     for(let j=-1;j<2;j++)c.block(x,y+.048+j*.009,z+.032,.076-.009*abs(j),.002,.002,ink);
     for(let j=0;j<4;j++)c.block(x-.056+.027*j,y+.127,z+.006*j-.009,.021,.022+.011*sin(3.9*j),.003,j%2?cord:page);
   }
   c.block(x+.056,y-.106,z-.003,.016,.076,.003,cloth(0x8e2d29));
 }else if(p.id==='greta'){
   c.bind(left.hand);
   const leaf=cloth(0x465840),stem=cloth(0x334728);
   for(let j=0;j<7;j++){
     const a=j*2.39,x=.226+.077*sin(a),z=.045+.061*cos(a),y=1.027+.027*sin(j*4.4);
     c.pipe([[.242-.016*sin(a),.742,.028-.016*cos(a),.0038],[.232,.855,.038,.0039],[x,y,z,.0026]],.0033,stem,5,false);
     const flower=cloth([0xc06969,0x972f42,0xf2daac,0xad6cae,0xffccb3,0xda585c,0xcea7da][j]);
     c.ball(x,y,z,.029,.021,.029,shade(flower,.71),6,4);
     for(let i=0;i<5;i++){
       let u=a+tau*i/5;
       c.ball(x+.018*sin(u),y+.015-.006*cos(u),z+.018*cos(u),.015,.014,.017,shade(flower,.86+.21*sin(i*4.1)),5,3);
     }
     c.ball(x,y+.022,z+.005,.011,.008,.011,cloth(0xebbc50),6,3);
     const h=.911+.03*sin(a*.8);
     const u=.232+sin(a)*.11,v=.042+cos(a)*.097;
     const q=[.232,h,.043],l=[u,h+.084,v];
     const w=[mix(.232,u,.68)-.02*cos(a),h+.04,mix(.043,v,.68)+.02*sin(a)];
     const e=[mix(.232,u,.68)+.021*cos(a),h+.04,mix(.043,v,.68)-.021*sin(a)];
     c.quad(q,w,l,e,leaf);c.quad(q,e,l,w,shade(leaf,.71));
   }
   c.band(.232,.886,.038,.026,.026,.024,cordDark,8);
 }else if(p.id==='pip'){
   c.bind(left.hand);
   const x=.227,z=.049;
   c.pipe([[x,.691,z],[x,.998,z]],.032,page,12);
   c.pipe([[x,.766,z],[x,.791,z]],.033,cordDark,12);
   c.pipe([[x,.973,z],[x,.981,z]],.033,ink,12);
   for(let j=0;j<4;j++)c.pipe([[x,.914+j*.011,z],[x,.917+j*.011,z]],.0325,ink,10,false);
   c.pipe([[x,.998,z],[x,.999,z]],.021,cordDark,8);
 }
}

function extras(c,p,b){
 c.bind(b.chest);
 if(p.uniform||p.warden){
   for(let s of [-1,1]){
     c.body([[1.468,.095,.082,.004,.192*s],[1.489,.083,.064,.004,.192*s],[1.501,.057,.046,.004,.192*s]],p.warden?leather(0x654534):lining,10);
     c.ball(.153*s,1.5,.011,.012,.005,.012,gilt,6,3);
     c.pipe([[.142*s,1.493,.044],[.21*s,1.486,.061],[.272*s,1.475,.014]],.006,brass,5,false);
   }
   c.ball(.144,1.336,.146,.031,.036,.008,bronze,12,4);
   embroidery(c,.144,1.336,.156,.023);
   if(p.id==='marlowe'){
     c.ball(0,1.452,.168,.019,.024,.009,brass,8,5);
     c.ball(0,1.452,.176,.014,.017,.007,shade(0x2b6f72,1.32,.19,.22),8,5);
     for(let j=0;j<2;j++)c.pipe([[.1,1.42,.155],[.164,1.36-j*.026,.143],[.193,1.37-j*.011,.114],[.207,1.404,.095],[.218,1.473,.063]],.003,brass,5);
   }
   if(p.warden){
     c.braid([[-.201,1.483,.075],[-.118,1.392,.181],[.055,1.204,.178],[.172,1.099,.089]],.031,umber);
     c.block(-.098,1.367,.189,.057,.05,.01,bronze);
     c.block(-.098,1.367,.197,.043,.033,.008,nut);
   }
 }else if(p.id==='greta'){
   const apron=cloth(0xc8a781),sash=cloth(0x84644a);
   c.band(0,1.075,0,.184,.146,.069,sash,16);
   c.grid(4,11,(j,i,u)=>{const h=j/4,a=(u-.5)*1.99;
     return [(.35-h*.184)*sin(a),.197+h*.865+.014*sin(7*a),(.285-h*.128)*cos(a)+.01*sin(14*a),1+.15*sin(14*a)]
   },apron,false);
   c.band(0,1.059,0,.19,.163,.025,cordDark,16);
   for(let s of [-1,1])c.braid([[s*.19,1.48,.083],[s*.144,1.38,.15],[s*.129,1.22,.139],[s*.11,1.076,.125]],.028,apron);
   c.quad([-.125,1.063,.146],[.125,1.063,.146],[.139,1.318,.177],[-.139,1.318,.177],apron);
   c.pipe([[-.129,1.301,.178],[0,1.286,.177],[.139,1.301,.178]],.005,sash,5);
   // One small rose pinned at the collar.
   for(let i=0;i<8;i++)c.ball(.131+.017*sin(i*PI/4),1.395+.017*cos(i*PI/4),.162,.014,.014,.01,cloth(0xb83f43),6,4);
   c.ball(.131,1.395,.17,.015,.013,.008,cloth(0xf7b74e),6,3);
 }else if(p.id==='pimm'||p.id==='pip'){
   c.braid([[.18,1.492,.071],[.126,1.369,.155],[-.049,1.15,.151],[-.179,.939,.11]],.028,nut);
   c.block(-.166,.958,.123,.211,.173,.089,nut);
   c.block(-.166,.995,.176,.215,.081,.022,ochre);
   c.block(-.166,.948,.184,.023,.048,.008,brass);
   for(let j=0;j<4;j++)c.pipe([[-.249+j*.046,1.013,.126],[-.261+j*.048,1.081+(j%3)*.03,.148]],.022,silk,8);
 }else if(p.id==='halloway'){
   // Pawnbroker's waistcoat, sleeve garters and a watch chain he never lets go of.
   const vest=cloth(0x6b2f33);
   c.body([[1.02,.193,.143,.002],[1.12,.171,.133,.004],[1.24,.193,.148,.004],[1.34,.218,.159,.01],[1.43,.17,.151,.01]],vest,20,null,false);
   for(let j=0;j<5;j++)c.ball(.012,1.06+j*.065,.147+.006*j,.009,.009,.006,brass,7,4);
   c.pipe([[.014,1.19,.163],[.07,1.13,.158],[.13,1.12,.131],[.165,1.15,.1]],.0042,gilt,5);
   c.ball(.166,1.146,.098,.021,.021,.009,brass,10,5);
 }else if(p.id==='elias'){
   c.braid([[.18,1.492,.071],[.126,1.369,.155],[-.049,1.15,.151],[-.179,.96,.11]],.024,umber);
   for(let s of [-1,1])for(let j=0;j<4;j++)c.ball(s*.06,1.12+j*.075,.141+.007*j,.013,.013,.008,brass,8,4);
   // The blanket the constables threw over his shoulders.
   const wool=tweed(0x8b7556);
   c.body([[1.13,.31,.2,-.045,0,.7],[1.17,.315,.205,-.04],[1.33,.31,.2,-.025],[1.46,.262,.165,-.012],[1.52,.15,.125,-.01]],wool,28,(q,s,h,j,i)=>{const open=max(0,h-.72)*2.2;q[2]-=open*.17;q[0]*=1+open*.25;q[1]+=.016*sin(i*1.7)*(1-j/5);return q},false);
 }else if(p.id==='barnaby'){
   c.band(0,1.047,0,.187,.142,.037,umber,16);
   for(let j=0;j<6;j++){
      const s=j%2?1:-1;
      c.braid([[.065*s,1.095+j*.057,.137+j*.005],[.092*s,1.104+j*.057,.126+j*.006]],.008,cordDark);
   }
 }
}

function sleeve(c,p,l){
 const s=l.s,x=s*.232;
 const start=c.pos.length;
 const sleeve=p.warden?cloth(0x9c886f):p.outer;
 c.bind(l.arm);
 c.body([[1.126,.065,.073,0,x,.58],[1.164,.075,.075,.004,x],[1.207,.082,.082,0,x,.85],[1.238,.073,.074,0,x,.73],[1.3,.081,.081,0,x],[1.399,.095,.101,0,x],[1.451,.087,.088,0,x],[1.484,.052,.058,.005,x-s*.015],[1.493,.026,.034,.007,x-s*.02]],sleeve,12);
 if(p.warden)for(let j=0;j<3;j++)c.band(x,1.296+j*.031,0,.083+.003*j,.086+.003*j,.012,brass,12,(v,_,h)=>{v[1]-=.032*(1-abs(h));return v});
 if(p.hero)c.band(x,1.312,0,.088,.09,.041,umber,12);
 c.bind(l.elbow);
 c.ball(x,1.143,0,.076,.073,.078,shade(sleeve,.88),10,6);
 c.body([[.884,.054,.052,.004,x],[.941,.058,.054,.004,x],[.988,.065,.062,0,x],[1.064,.075,.079,0,x],[1.099,.071,.074,.002,x,.68],[1.132,.077,.076,0,x],[1.171,.071,.073,0,x],[1.193,.067,.064,0,x,.65]],sleeve,12);
 c.body([[.874,.054,.054,.001,x],[.883,.058,.058,0,x],[.946,.063,.064,0,x],[.952,.064,.064,0,x]],p.hero?umber:p.edge,12);
 c.band(x,.879,.001,.056,.06,.009,p.hero?ochre:silk,12);
 if(p.warden){
   c.body([[.981,.072,.071,0,x],[1.003,.08,.072,0,x],[1.019,.072,.077,0,x],[1.064,.08,.083,0,x]],cloth(0xcbb597),12);
 }
 if(p.hero||p.uniform){
   c.band(x,.942,0,.065,.065,.009,brass,12);
   for(let i=0;i<3;i++)c.ball(x+s*.06,.902+i*.016,0,.005,.006,.006,brass,6,3);
 }
 const width=p.lady?.76:p.warden?.92:p.hero?.89:.82;
 for(let i=start;i<c.pos.length;i+=3){
   c.pos[i]=x+(c.pos[i]-x)*width;
   c.pos[i+2]*=width;
 }
 c.bind(l.hand);
 const glove=p.hero||p.uniform?boot:shade(p.skin);
 const hold=p.armed&&(s<0||p.hero)||s>0&&['marlowe','pimm','pip','greta'].includes(p.id);
 c.ball(x,.838,0,.045,.061,.049,glove,10,6);
 c.ball(x-s*.029,.845,.035,.025,.038,.024,shade(glove,1.22),7,4);
 if(hold)for(let i=0;i<4;i++){
    c.ball(x-.019*s,.878-i*.021,.021,.031,.014,.032,shade(glove,1.14),7,4);
 }else for(let i=0;i<4;i++){
    c.pipe([[x,.827,.029-i*.018,.013],[x-s*.01,.78,.029-i*.018,.011],[x-s*.025,.763+abs(i-1.6)*.008,.027-i*.018,.009]],.011,glove,5);
 }
 if(p.hero){
   c.band(x,.871,.002,.048,.05,.021,nut,10);
   c.ball(x+s*.049,.872,.001,.004,.008,.008,brass,6,3);
 }
}

// Missing-lantern motif carried on the detective's own traveling lamp.
export function props(c,p,b){
 if(!p.armed)return;
 const x=-.232,z=.015;
 c.bind(b.cane);
 const wood=leather(p.hero?0x4d2b1d:0x42281b);
 const end=p.hero?-.024:.113;
 c.body([[end,.009,.009,z,x],[end+.004,.014,.014,z,x],[end+.107,.015,.015,z,x],[.635,.021,.021,z,x],[.722,.022,.022,z,x],[.748,.019,.019,z,x],[.903,.019,.019,z,x]],(j)=>j<2?brass:j===2?bronze:j===3?wood:j===4?brass:umber,10);
 for(let j=0;j<6;j++)c.band(x,.753+.024*j,z,.021,.021,.005,ochre,9);
 if(p.hero){
   c.body([[.887,.023,.023,z,x],[.906,.029,.029,z,x],[.912,.029,.029,z,x],[.927,.022,.022,z,x],[.945,.035,.036,z+.005,x],[.962,.022,.022,z+.005,x]],j=>j%2?brass:bronze,12);
   c.pipe([[x,.954,z,.026],[x,.961,z+.036,.025],[x,.958,z+.067,.022],[x,.944,z+.088,.012]],.019,brass,8);
   c.ball(x,.955,z,.016,.016,.016,gilt,9,5);
   for(let k=0;k<4;k++){
      const q=Array.from({length:13},(_,i)=>[x+.022*cos(i*.5+k*PI/2),.53+i*.016,z+.022*sin(i*.5+k*PI/2)]);
      c.pipe(q,.0016,bronze,4,false);
   }
 }else{
   c.body([[end,.025,.025,z,x],[end+.019,.038,.038,z,x],[end+.051,.043,.043,z,x],[.466,.033,.033,z,x],[.586,.025,.025,z,x],[.633,.023,.023,z,x]],wood,10);
   for(let j=0;j<3;j++)c.band(x,end+.044+.019*j,z,.045,.045,.007,bronze,10);
   c.ball(x,.904,z,.028,.031,.03,brass,8,4);
   return;
 }
 c.bind(b.lamp);
 const X=.232;
 const cage=leather(0x3b2920);
 const arc=Array.from({length:13},(_,i)=>[X+.075*cos(PI*i/12),.752+.096*sin(PI*i/12),z]);
 c.pipe(arc,.005,brass,6);
 for(let s of [-1,1])c.ball(X+.075*s,.746,z,.009,.015,.015,bronze,8,4);
 c.body([[.454,.059,.059,z,X],[.46,.079,.079,z,X],[.468,.089,.089,z,X],[.486,.082,.082,z,X],[.494,.069,.069,z,X],[.51,.075,.075,z,X]],j=>j%2?brass:cage,8);
 c.body([[.504,.061,.061,z,X],[.522,.071,.071,z,X],[.681,.071,.071,z,X],[.69,.062,.062,z,X]],j=>j===2?bulb(0xff991f,3.8):bulb(0xffbc53,6.6),8);
 for(let j=0;j<8;j++){
    const a=j*PI/4;
    let u=sin(a)*.075,w=cos(a)*.075;
    c.pipe([[X+u,.491,z+w,.008],[X+u,.511,z+w,.006],[X+u,.67,z+w,.005],[X+u,.694,z+w,.008]],.006,cage,5);
    c.ball(X+u,.685,z+w,.008,.01,.008,gilt,6,4);
    const v=a+PI/4;
    c.pipe([[X+u,.528,z+w],[X+.075*sin(v),.658,z+.075*cos(v)]],.0025,bronze,4,false);
 }
 c.body([[.678,.073,.073,z,X],[.695,.091,.091,z,X],[.702,.092,.092,z,X],[.719,.071,.071,z,X],[.742,.044,.044,z,X],[.754,.043,.043,z,X],[.765,.023,.023,z,X],[.783,.011,.011,z,X]],j=>[0,2,5,7].includes(j)?brass:cage,8);
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   c.ball(X+.048*sin(a),.735,z+.048*cos(a),.009,.006,.009,bulb(0xffa126,1.9),6,3);
 }
 c.ball(X,.78,z,.014,.014,.014,gilt,7,4);
}
