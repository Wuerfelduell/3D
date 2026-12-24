import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade,brass,gilt,bronze,iron,leather,cloth} from './cast-mesh.js';
import {place,count} from './cast-outfit.js';
import {createTread} from './tread.js';
import {swivel} from './motion.js';

// The clockwork guard of the north tower: a brass man of 2.1 m in what is left
// of a watchman's cloak. A dial for a face with an eye scratched in, wheels and
// a winding key on the back, one arm that ends in a pendulum, one in the hand of
// a clock. It moves in ticks, only its blows are smooth. Same interface as
// createWarden(), looking along +Z.
const COAT=cloth(0x44526a),WORN=cloth(0x515e74),LINING=cloth(0x191a1f),dark=shade(0x17140f,1,.8,.3,1),steel=shade(0x59636b,1,.35,.9,1),ivory=shade(0xe6d9b4,1,.4,.02),ink=shade(0x15110e,1,.7,0),red=leather(0x6d2a20);
const teal=k=>shade(0x1fc4b2,.2,.3,0,0,-k*1.15);
const HIP=1.0,UP=.4,FORE=.4,THIGH=.45,SHIN=.44,ROD=.62,POINT=.74,SX=.275,SY=1.5;

// A toothed wheel lying in the XY plane.
function gear(c,n,r,d,tone,{spokes=5,hub=.2,rim=.76}={}){
 const N=n*4,out=i=>i%4===1||i%4===2?r:r*.86,ring=(z,R,t,flip)=>c.grid(1,N,(j,i)=>{const a=i/N*tau,q=j?R(i):r*rim;return [q*sin(a),q*cos(a),z]},t,true,flip);
 for(const s of [-1,1])ring(s*d/2,out,s>0?tone:shade(tone,.6),s>0);
 c.grid(1,N,(j,i)=>{const a=i/N*tau,q=out(i);return [q*sin(a),q*cos(a),(j-.5)*d]},shade(tone,.8),true,true);
 c.grid(1,N/2,(j,i)=>{const a=i/N*2*tau;return [r*rim*sin(a),r*rim*cos(a),(j-.5)*d]},shade(tone,.5),true,false);
 for(let k=0;k<spokes;k++){const a=k/spokes*tau;c.pipe([[0,0,0],[r*rim*sin(a),r*rim*cos(a),0]],d*.42,shade(tone,.86),4,false)}
 c.pipe([[0,0,-d*.9,r*hub],[0,0,d*.9,r*hub]],r*hub,bronze,9);
}

function build(){
 const c=new Cutter(),root=c.bones[0],j=(p,x,y,z,n)=>c.joint(p,x,y,z,n);
 const pelvis=j(root,0,HIP,0,'pelvis'),chest=j(pelvis,0,1.12,0,'chest'),head=j(chest,0,1.66,.02,'dial'),hour=j(head,0,1.83,.13,'hour'),minute=j(head,0,1.83,.136,'minute');
 const key=j(chest,0,1.36,-.24,'key'),wheels=[[-.25,1.52,-.2,.19,14],[.23,1.44,-.21,.155,12],[-.02,1.2,-.215,.12,10],[.075,1.27,.165,.062,9],[-.045,1.33,.165,.078,11]].map(([x,y,z,r,n],i)=>({b:j(chest,x,y,z,'wheel'),x,y,z,r,n,way:[1,-1,1.4,2,-1.7][i]}));
 const arms=[-1,1].map(s=>{const arm=j(chest,s*SX,SY,0,'arm'),elbow=j(arm,s*SX,SY-UP,0,'elbow'),end=j(elbow,s*SX,SY-UP-FORE,0,'end');return {s,arm,elbow,end}});
 const legs=[-1,1].map(s=>{const thigh=j(pelvis,s*.105,HIP-.05,0,'thigh'),knee=j(thigh,s*.105,HIP-.05-THIGH,0,'knee'),foot=j(knee,s*.105,HIP-.05-THIGH-SHIN,0,'foot');return {s,thigh,knee,foot}});
 const tails=[[-.17,.02],[.17,.02],[0,-.17]].map(([x,z])=>j(pelvis,x,1.02,z,'tail'));

 // Hips: a turned drum with a ring of rivets.
 c.bind(pelvis);c.body([[.9,.05,.05],[.92,.115,.095],[.97,.14,.11],[1.03,.135,.105],[1.06,.1,.085],[1.09,.075,.07],[1.14,.075,.07]],i=>i%2?brass:bronze,16);
 for(let k=0;k<10;k++){const a=k*tau/10;c.ball(.142*sin(a),1.0,.112*cos(a),.009,.009,.009,gilt,6,4)}
 // The case of the works: ribs of brass round a dark hollow where a light turns.
 c.bind(chest);const case_=y=>{const R=[[1.12,.1,.09],[1.16,.17,.135],[1.3,.215,.16],[1.42,.235,.165],[1.5,.215,.145],[1.56,.13,.1],[1.6,.07,.07]];let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const [a,b]=[R[i],R[i+1]],k=clamp((y-a[0])/(b[0]-a[0]));return [mix(a[1],b[1],k),mix(a[2],b[2],k)]},on=(a,y,o=0)=>{const [x,z]=case_(y);return [(x+o)*sin(a),y,(z+o)*cos(a)]};
 c.grid(8,22,(j,i,u)=>on(u*tau,mix(1.12,1.6,j/8),-.012),dark);
 for(let k=0;k<12;k++){const a=k/12*tau+PI/12;if(abs(Math.atan2(sin(a),cos(a)))>.6)c.pipe(Array.from({length:7},(_,i)=>[...on(a,mix(1.13,1.57,i/6),.004),.013]),.013,k%2?brass:bronze,5)}
 for(const [y,r] of [[1.15,.016],[1.5,.02],[1.58,.018]])c.pipe(Array.from({length:21},(_,i)=>on(i/20*tau,y,.006)),r,y===1.5?brass:gilt,6,false);
 // The window in front: a brass frame, glow behind the wheels.
 const Y=1.31,at=(a,r,z)=>[r*sin(a),Y+r*1.12*cos(a),z];
 c.pipe(Array.from({length:21},(_,i)=>at(i/20*tau,.132,.158)),.0155,brass,7,false);c.grid(2,20,(j,i,u)=>at(u*tau,[.001,.07,.13][j],.15),j=>j?teal(.55):teal(1.5),true,false);
 for(let k=0;k<8;k++){const q=at(k*tau/8+.2,.132,.174);c.ball(...q,.008,.008,.006,gilt,6,4)}
 for(const w of wheels){c.bind(w.b);const from=count(c);gear(c,w.n,w.r,w.r>.1?.03:.014,w.r>.18?brass:w.r>.14?bronze:gilt,{spokes:w.r>.1?6:4});place(c,from,[w.x,w.y,w.z])}
 c.bind(chest);for(const w of wheels.slice(0,3))c.pipe([[w.x*.6,w.y,-.1],[w.x*.9,w.y,w.z]],.016,steel,6);
 // The winding key.
 c.bind(key);c.pipe([[0,1.36,-.13,.024],[0,1.36,-.28,.024],[0,1.36,-.29,.034],[0,1.36,-.315,.034],[0,1.36,-.32,.02],[0,1.36,-.37,.018]],.02,j=>j===2||j===3?gilt:brass,9);
 for(const s of [-1,1]){c.pipe(Array.from({length:17},(_,i)=>{const a=i/16*tau;return [s*(.105-.088*cos(a)),1.36+.075*sin(a),-.375,.0165+.005*sin(a/2)]}),.018,brass,7,false);c.ball(s*.196,1.36,-.375,.02,.024,.018,gilt,7,5)}
 c.ball(0,1.36,-.378,.03,.03,.022,gilt,9,6);

 // The dial. Someone scratched an eye into it, and it looks back.
 c.bind(chest);c.pipe([[0,1.57,.0,.045],[0,1.6,.0,.05],[0,1.615,.0,.034],[0,1.68,.01,.034]],.04,j=>j%2?steel:brass,10);
 c.bind(head);const O=1.83,R=.188,rim=[[-.085,.04,bronze],[-.09,.12,bronze],[-.06,.172,brass],[.0,.19,brass],[.05,.192,gilt],[.062,.205,gilt],[.1,.21,brass],[.118,.2,gilt],[.122,.184,gilt],[.108,.176,bronze]];
 c.grid(rim.length-1,30,(j,i,u)=>{const a=u*tau;return [rim[j][1]*sin(a),O+rim[j][1]*cos(a),.01+rim[j][0]]},j=>rim[j][2],true,true);
 c.grid(1,8,(j,i,u)=>{const a=u*tau,r=j?.042:.001;return [r*sin(a),O+r*cos(a),-.075]},bronze,true,true);
 const face=(x,y,o=0)=>[x,O+y,.12+o-.35*(x*x+y*y)];
 c.grid(5,30,(j,i,u)=>{const a=u*tau,r=[.001,.05,.095,.128,.155,.178][j];return [...face(r*sin(a),r*cos(a)),1-.22*ramp(.12,.178,r)-.12*max(0,sin(a*3+r*30))]},ivory,true,false);
 for(let k=0;k<12;k++){const a=k*tau/12,q=k%3?.142:.128,w=k%3?.0045:.0085,p=(r,o)=>face(r*sin(a)+o*cos(a),r*cos(a)-o*sin(a),.0035);c.quad(p(q,-w),p(q,w),p(.166,w),p(.166,-w),ink)}
 for(let k=0;k<60;k++)if(k%5){const a=k*tau/60,p=(r,o)=>face(r*sin(a)+o*cos(a),r*cos(a)-o*sin(a),.003);c.face(p(.158,-.0012),p(.158,.0012),p(.17,0),ink)}
 const scratch=(pts,r=.0036,t=ink)=>c.pipe(pts.map(([x,y,k=1])=>[...face(x,y,.003),r*k]),r,t,4);
 for(const e of [0,1]){scratch(Array.from({length:9},(_,i)=>{const t=i/8*2-1;return [t*.098+.004*sin(i*3+e),(1-t*t)*(.05-.006*e)-.004+.003*sin(i*5),.4+.8*(1-t*t)]}));scratch(Array.from({length:9},(_,i)=>{const t=i/8*2-1;return [t*.1,-(1-t*t)*(.043+.008*e)-.003+.003*sin(i*4+e),.4+.8*(1-t*t)]}))}
 for(const [a,b,x,y] of [[-.07,.05,-.1,.085],[-.02,.062,-.03,.105],[.035,.058,.055,.1],[.075,.045,.11,.078],[-.06,-.05,-.085,-.075]])scratch([[a,b,1],[x,y,.2]],.0032);
 c.grid(2,14,(j,i,u)=>{const a=u*tau,r=[.001,.02,.036][j]*(1+.05*sin(i*4));return face(r*sin(a),r*cos(a)-.002,.0032)},j=>j?teal(1.6):teal(3),true,false);
 scratch(Array.from({length:12},(_,i)=>{const a=i/11*tau*1.06;return [.037*sin(a),.036*cos(a)-.002,.7+.4*sin(i*2)]}),.0034);
 // Bell, cross and the peak of a watchman's cap that was riveted on.
 c.body([[O+.175,.075,.06],[O+.2,.068,.055],[O+.235,.05,.042],[O+.255,.02,.018],[O+.265,.012,.012]].map(r=>[...r,.05]),j=>j%2?brass:bronze,12);c.pipe([[0,O+.26,.05],[0,O+.36,.05]],.0085,gilt,6);c.pipe([[-.036,O+.322,.05],[.036,O+.322,.05]],.0085,gilt,6);c.ball(0,O+.365,.05,.013,.013,.013,gilt,7,5);
 for(const back of [0,1])c.grid(3,14,(j,i,u)=>{const t=2*u-1,a=t*1.0,r=.196+.07*j/3*(1-.35*t*t);return [r*sin(a),O+.0+r*cos(a)*.98+(back?-.003:.003),.13+.06*j/3*(1-t*t)+.004,back?.45:1]},COAT,false,!back);
 // Hands of the dial.
 for(const [b,l,w,z] of [[hour,.07,.012,.134],[minute,.115,.0085,.14]]){c.bind(b);const p=(x,y)=>[x,O+y,z];c.quad(p(-w*.6,-.025),p(w*.6,-.025),p(w*.45,l*.62),p(-w*.45,l*.62),ink);c.face(p(-w*1.5,l*.62),p(w*1.5,l*.62),p(0,l),ink);c.ball(0,O,z,.0105,.0105,.005,gilt,8,4)}

 // Arms: rods and joints, a torn sleeve on the left one.
 for(const {s,arm,elbow,end} of arms){
  const x=s*SX;c.bind(arm);c.ball(x,SY,0,.068,.068,.068,brass,12,8);c.band(x,SY,0,.0705,.0705,.014,gilt,14);
  c.body([[SY-UP+.03,.026,.026],[SY-UP+.06,.036,.036],[SY-.24,.04,.04],[SY-.12,.032,.032],[SY-.05,.036,.036]].map(r=>[...r,0,x]),j=>j===1?brass:bronze,10);c.pipe([[x+s*.05,SY-.06,-.012],[x+s*.052,SY-UP+.07,-.012]],.0095,steel,6);
  c.bind(elbow);const E=SY-UP,W=E-FORE;c.pipe([[x-.045,E,0],[x+.045,E,0]],.042,brass,10);for(const k of [-1,1])c.ball(x+k*.047,E,0,.012,.022,.022,gilt,7,4);
  c.body([[W+.02,.024,.024],[W+.05,.034,.034],[W+.17,.043,.043],[W+.3,.037,.037],[E-.04,.028,.028]].map(r=>[...r,0,x]),j=>j===2?brass:bronze,10);for(const y of [.1,.2,.29])c.band(x,W+y,0,.046,.046,.012,gilt,10);
  for(const k of [-1,1])c.pipe([[x+k*.036,E-.05,.03],[x+k*.04,W+.04,.026]],.0075,steel,5);
  c.bind(end);c.pipe([[x,W+.03,0,.035],[x,W-.01,0,.04],[x,W-.03,0,.028]],.035,brass,10);
  if(s<0){ // The pendulum: a flat rod and a heavy lens of brass.
   c.block(x,W-ROD*.42,0,.026,ROD*.8,.011,steel);for(const k of [-1,1])c.pipe([[x+k*.024,W-.05,0],[x+k*.024,W-ROD+.12,0]],.007,brass,5);c.block(x,W-.2,0,.074,.02,.02,gilt);c.block(x,W-ROD+.15,0,.074,.02,.02,gilt);
   const from=count(c),b=[[-.052,.02],[-.05,.06],[-.034,.104],[-.012,.13],[.012,.13],[.034,.104],[.05,.06],[.052,.02]];c.grid(7,22,(j,i,u)=>{const a=u*tau;return [b[j][1]*sin(a),b[j][1]*cos(a),b[j][0]]},j=>j===3?bronze:brass,true,true);for(const k of [-1,1])c.ball(0,0,k*.052,.028,.028,.012,gilt,9,5);place(c,from,[x,W-ROD,0]);
   c.pipe([[x,W-ROD-.12,0,.014],[x,W-ROD-.16,0,.012],[x,W-ROD-.175,0,.02],[x,W-ROD-.2,0,.004]],.014,gilt,7);
  }else{ // The hand of a tower clock, ground sharp.
   const p=(w,y,z=0)=>[x+w,W-y,z],outline=[[.012,.0],[.014,.18],[.03,.22],[.016,.27],[.018,.36],[.058,.44],[.05,.5],[.014,.58],[.0,POINT]];
   for(const f of [-1,1])for(let i=0;i<outline.length-1;i++){const [a,y]=outline[i],[b,v]=outline[i+1];for(const k of [-1,1]){const A=p(0,y,f*.013),B=p(k*a,y,0),C=p(k*b,v,0),D=p(0,v,f*.013*(i<outline.length-2));c.quad(A,B,C,D,i>3?steel:dark,f*k>0)}}
   c.ball(x,W-.46,0,.024,.024,.017,teal(1.1),9,5);
   // The sleeve, burst at the elbow.
   c.bind(arm);c.grid(5,16,(j,i,u)=>{const a=u*tau,t=j/5,r=mix(.082,.074+.012*sin(a*3),t)+.006*sin(a*5+t*8);return [x+r*sin(a),SY+.03-t*(.2+.09*abs(sin(a*2.5+.5))),r*1.05*cos(a),.85+.3*sin(a*5+t*8)]},WORN,true,true);c.grid(3,12,(j,i,u)=>{const a=u*tau,r=.07;return [x+r*sin(a),SY-.05-.05*j,r*cos(a),.4]},LINING);
  }
 }
 // Legs.
 for(const {s,thigh,knee,foot} of legs){const x=s*.105,H=HIP-.05,K=H-THIGH,F=K-SHIN;
  c.bind(thigh);c.ball(x,H,0,.055,.055,.055,brass,10,6);c.body([[K+.03,.028,.03],[K+.08,.042,.045],[K+.24,.052,.056],[H-.08,.044,.046],[H-.03,.03,.03]].map(r=>[...r,0,x]),j=>j%2?brass:bronze,10);
  c.bind(knee);c.pipe([[x-.05,K,0],[x+.05,K,0]],.044,brass,10);c.ball(x,K+.005,.036,.036,.045,.02,gilt,8,5);c.body([[F+.03,.028,.03],[F+.1,.036,.04],[F+.26,.048,.054],[K-.06,.038,.04],[K-.02,.028,.028]].map(r=>[...r,0,x]),j=>j===2?brass:bronze,10);c.pipe([[x,K-.05,-.05],[x,F+.05,-.045]],.012,steel,6);
  c.bind(foot);c.ball(x,F,0,.036,.036,.036,steel,8,5);c.body([[F-.055,.06,.105,.03,x],[F-.04,.062,.108,.03,x],[F-.015,.05,.085,.022,x],[F+.005,.034,.045,.0,x]],j=>j===0?dark:brass,12);c.body([[F-.05,.04,.03,.14,x],[F-.02,.034,.024,.14,x],[F-.005,.015,.012,.135,x]],bronze,9)}

 // The cloak of the watch: shoulders, a tall collar, long torn skirts.
 const tail=(a,k)=>{const s=sin(a),b=max(0,-cos(a)),side=1-b*b;return s<0?[tails[0].index,k*side,tails[2].index,k*b*b]:[tails[1].index,k*side,tails[2].index,k*b*b]};
 c.bind(chest);
 const cape=(j,u,o=0)=>{const v=j/14,a=mix(.42,tau-.42,u),s=sin(a),k=cos(a),torn=.12+.2*abs(sin(a*3.3+.8))**1.6+.12*abs(sin(a*7.1)),y=j<4?mix(1.6,1.46,j/4)-.05*abs(s)*(j/4)**2:mix(1.46,torn+.12,(j-4)/10),f=(sin(a*8+v*3)+.55*sin(a*14-v*4))*ramp(.2,1,v);
  const w=j<4?j/4:1,rx=j<4?mix(.09,.29,w**.7):mix(.29,.36,ramp(.3,1,v))-.045*ramp(.29,.42,v)*(1-ramp(.45,.7,v)),rz=j<4?mix(.085,.2,w**.8):mix(.21,.31,ramp(.3,1,v))-.03*ramp(.29,.42,v)*(1-ramp(.45,.7,v));
  const hang=ramp(1.15,.5,y);return [(rx+o)*s*(1+.05*f)+.0,y,(rz+o)*k*(1+.07*f)-.02*v,(o?.42:1)*(1+.26*f-.15*(j===4)),...tail(a,.95*hang)]};
 // Below the hips the skirts hang from the pelvis, above from the chest.
 const skirts=(o,t,n,flip)=>{for(const [b,from,to] of [[chest,0,9],[pelvis,9,14]]){c.bind(b);c.grid(to-from,n,(j,i,u)=>cape(from+j,u,o),t,false,flip)}};
 skirts(0,COAT,40,true);skirts(-.012,LINING,22,false);
 for(const e of [0,1])for(const [b,from,to] of [[chest,0,9],[pelvis,9,14]]){c.bind(b);c.pipe(Array.from({length:to-from+1},(_,i)=>{const q=cape(from+i,e);return [q[0],q[1],q[2],.0075,1,...q.slice(4)]}),.007,red,4,false)}
 c.bind(chest);const col=(j,u,o=0)=>{const a=.6+u*(tau-1.2),b=max(0,-cos(a)),r=[.095,.12,.15,.17][j]+o;return [r*1.15*sin(a),1.575+[0,.03,.07,.1+.05*b][j],r*cos(a)-.01,(o?.4:1)*(1+.12*sin(a*6))]};
 c.grid(3,24,(j,i,u)=>col(j,u),COAT,false,true);c.grid(3,14,(j,i,u)=>col(j,u,-.01),LINING,false,false);c.pipe(Array.from({length:25},(_,i)=>col(3,i/24,-.004).slice(0,3)),.0065,red,4,false);
 // Epaulettes with fringes, buttons down one edge, a chain across.
 for(const s of [-1,1]){c.pipe(Array.from({length:9},(_,i)=>{const a=i/8*PI;return [s*(.255+.06*sin(a)),1.525-.035*sin(a),.07*cos(a),.014]}),.014,gilt,5);for(let k=0;k<7;k++){const a=(k+.5)/7*PI;c.pipe([[s*(.26+.06*sin(a)),1.49,.07*cos(a),.0075],[s*(.268+.068*sin(a)),1.435,.076*cos(a),.006]],.007,brass,4)}}
 for(let k=0;k<5;k++)for(const e of [0,1]){const q=cape(4+k,e?.965:.035,.008);c.ball(q[0],q[1],q[2],.0125,.0125,.008,gilt,7,4)}
 c.pipe(Array.from({length:15},(_,i)=>{const t=i/14*2-1;return [t*.16,1.5-.07*(1-t*t),.17+.025*(1-t*t)]}),.0058,brass,4,false);
 return {mesh:c.finish(false,true),bones:c.bones,pelvis,chest,head,hour,minute,key,wheels,arms,legs,tails};
}

// body: height, lean (radians), bank, turn, nod, tilt of the dial.
// Then hand and direction of the pendulum arm (right) and of the pointer arm.
const P=(body,r,l)=>[...body,...r,...l],mirror=q=>[q[0],q[1],-q[2],-q[3],q[4],-q[5],-q[12],q[13],q[14],-q[15],q[16],q[17],-q[6],q[7],q[8],-q[9],q[10],q[11]];
const IDLE=P([0,.04,0,0,.02,0],[-.4,.93,.16,-.03,-1,.1],[.42,.98,.24,.12,-.8,.55]);
const TICK=[P([.02,-.12,-.1,-.85,.05,.12],[-.7,1.78,-.22,-.5,.75,-.5],[.3,1.25,.48,-.3,.2,.95]),P([-.07,.3,.08,.75,.02,-.1],[.12,1.18,.72,.42,-.12,.95],[.62,1.05,-.12,.5,-.6,-.4])];
const RIGHT=[P([0,-.05,-.04,-.62,.02,.1],[-.72,1.42,-.12,-.85,.35,-.35],[.36,1.15,.44,-.2,.1,1]),P([-.05,.24,.04,.6,.02,-.1],[.08,1.22,.72,.5,-.05,.9],[.58,1.05,.0,.6,-.5,.0])],LEFT=RIGHT.map(mirror);
const HOUR=[P([.03,-.1,0,0,-.42,0],[-.12,2.2,.06,.04,1,.02],[.12,2.2,.06,-.04,1,.02]),P([-.09,.06,0,0,.1,0],[-.92,1.16,.22,-1,-.1,.1],[.92,1.16,.22,1,-.1,.1])];
const STUCK=P([-.06,.26,.12,.42,.3,.5],[-.46,.9,.42,.25,-.85,.5],[.5,1.62,.12,.55,.7,.3]),STAGGER=P([-.17,.5,.08,.2,.5,.2],[-.4,.82,.42,0,-1,.06],[.42,.86,.44,.1,-1,.1]),DOWN=P([-.47,.34,.1,.2,.62,.4],[-.46,.74,.3,-.35,-.62,.7],[.42,.76,.36,.3,-.55,.78]);
const M=18;

export function createClockwork(){
 const {mesh,pelvis,chest,head,hour,minute,key,wheels,arms,legs,tails}=build();mesh.boundingSphere=new T.Sphere(vec(0,1.1,0),2.6);mesh.castShadow=true;
 const group=new T.Group();group.name='Uhrwerkwächter';group.add(mesh);
 const weapon=new T.Object3D(),weaponTip=new T.Object3D(),eye=new T.Object3D();group.add(weapon,weaponTip);eye.position.set(0,.17,.13);head.add(eye);
 // The ring of the twelfth stroke: a dial of light on the floor, and the sweep of the hands.
 const ru={k:{value:0},hit:{value:0},turn:{value:0}},ring=new T.Mesh(new T.PlaneGeometry(7,7).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:ru,
  vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k,hit,turn;varying vec2 v;float line(float d,float w){return exp(-d*d/(w*w));}
void main(){float r=length(v),a=atan(v.x,v.y),R=3.2;if(r>3.45)discard;
 float shown=step(abs(a)/3.14159,k*1.02),step12=abs(fract(a/6.28318*12.+.5)-.5)*6.28318/12.*r;
 float g=line(r-R,.035)*shown+.5*line(r-R+.16,.018)*shown+line(step12,.03)*smoothstep(R-.5,R-.45,r)*step(r,R-.02)*shown;
 g+=(.12+.1*sin(r*9.-k*14.))*smoothstep(R,.6,r)*k*k;
 float behind=mod(turn-a,6.28318);g+=hit*exp(-behind*1.15)*smoothstep(R,R-.5,r)*.9+hit*line(r-R,.09)*1.4;
 gl_FragColor=vec4(vec3(.1,.85,.75)*g*(.35+.65*k)*1.25,1.);}`}));
 ring.position.y=.03;ring.visible=false;ring.renderOrder=2;group.add(ring);

 const cur=IDLE.slice(),goal=IDLE.slice(),springs={},spring=(n,x,stiff,damp,dt)=>{const s=springs[n]??={x,v:0};if(!dt){s.x=x;s.v=0;return x}for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((x-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}return s.x};
 const act={kind:'',beat:0,from:null,hit:false,spent:false,last:0},way={known:false,x:0,z:0,yaw:0,side:0,ahead:0,turn:0,v:0};
 let struck=0,blows=0,flash=0,light=0,wild=0,wound=0,train=0,spin=0,spinning=0,dialTurn=0,ringHit=0,fired=false;
 const V=()=>vec(),o=V(),d=V(),u=V(),h=V(),k_=V(),dest=V(),pole=V(),dir=V(),down=vec(0,-1,0),tread=createTread(legs.map(l=>({...l,shin:l.knee})),{ankle:.056,ball:.12,home:[.165,.06],toe:.16,near:.17,reach:.3,lift:.13,quick:.27,slow:.42,knee:[.18,0,1],heavy:1,gather:.43}),elbows=arms.map(vec),Q=()=>new T.Quaternion(),pq=Q(),cq=Q(),hq=Q(),aq=Q(),bq=Q(),eq=Q(),E=new T.Euler();
 const local=(b,parent,world)=>b.quaternion.copy(parent).invert().multiply(world);
 function limb(parent,upper,lower,end,a,b,endQ,memory,dt){
  d.subVectors(dest,o);const l=clamp(d.length(),abs(a-b)+.02,a+b-.002);d.normalize();u.copy(pole).addScaledVector(d,-pole.dot(d));const sure=u.length();u.normalize();swivel(memory,parent,d,u,clamp(sure*1.2),dt,20);
  const t=(a*a+l*l-b*b)/(2*l);h.copy(d).multiplyScalar(t).addScaledVector(u,Math.sqrt(max(0,a*a-t*t))).normalize();k_.copy(d).multiplyScalar(l).addScaledVector(h,-a).normalize();
  aq.setFromUnitVectors(down,h);bq.setFromUnitVectors(h,k_).multiply(aq);local(upper,parent,aq);local(lower,aq,bq);local(end,bq,endQ);
 }
 // Clockwork holds still and then moves all at once.
 const tick=(x,n)=>{const q=x*n,i=Math.floor(q);return min(1,(i+ramp(.45,.85,q-i))/n)};
 function feel(dt){const r=group.position,yaw=group.rotation.y,dx=r.x-way.x,dz=r.z-way.z,far=Math.hypot(dx,dz),s=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&far<1.5){const k=1-exp(-dt*12);way.ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.turn=mix(way.turn,clamp(s/dt,-5,5),k);way.v=Math.hypot(way.ahead,way.side)}else way.ahead=way.side=way.turn=way.v=0;
  Object.assign(way,{known:true,x:r.x,z:r.z,yaw})}
 const arts={tick:()=>TICK,quarter:b=>b%2?RIGHT:LEFT,hour:()=>HOUR};
 function update(dt,s={}){
  const {kind='',wind=0,strike=0,beat=0,time=0,look=0,hurt=0,rage=0,ash=0}=s;dt=clamp(dt,0,.1);feel(dt);
  if(kind!==act.kind||beat!==act.beat){Object.assign(act,{from:kind===act.kind&&beat>act.beat?cur.slice():null,kind,beat,hit:false,spent:false,last:kind===act.kind?strike:0});fired=false}
  if(strike>act.last+.002&&strike>.02)act.hit=true;else if(act.hit&&strike<act.last-.002)act.spent=true;act.last=strike;
  const art=arts[kind]?.(beat),set=(a,b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(a[i],b[i],k)},add=(b,k)=>{for(let i=0;i<M;i++)goal[i]=mix(goal[i],b[i],k)};
  let rate=9,glow=.5+.25*rage,turning=1,shake=0;
  if(art){const [w,q]=art;
   if(act.spent){set(IDLE,q,strike);rate=8;glow+=.3*strike}else{const k=kind==='quarter'?ramp(0,.8,wind):tick(clamp(wind/.86),kind==='hour'?6:3);set(act.from||IDLE,w,k);const coil=ramp(.86,1,wind)*(1-strike);goal[3]*=1+.12*coil;goal[0]-=.025*coil;if(act.hit)add(q,strike);rate=act.hit?48:act.from?18:24;glow+=(kind==='hour'?1.1:.45)*k+.5*strike;turning=1+(kind==='hour'?7:4)*k*(act.hit?0:1);shake=kind==='hour'&&!act.hit?.004*k:0}
   if(kind==='hour'&&act.hit&&!fired){fired=true;spinning=tau;spin=0;ringHit=1}
  }else if(kind==='stuck'){set(IDLE,STUCK,ramp(0,.6,wind));rate=26;turning=0;shake=.011*wind;glow=.28+.5*max(0,sin(time*37)*sin(time*13))*wind}
  else if(kind==='stagger'){set(IDLE,STAGGER,ramp(0,.9,wind));
   // The works skip: he drops from one side to the other, a tooth at a time.
   const n=Math.floor(time*2.7),s=n%2?1:-1,q=time*2.7-n;goal[2]+=.15*s*wind;goal[3]+=.2*s*wind;goal[5]+=.3*s*wind;goal[0]-=.06*wind*(1-ramp(0,.6,q));goal[4]-=.16*wind*(n%3?0:1);rate=17;turning=1-.85*wind;glow=.5-.36*wind}
  else if(kind==='down'){set(IDLE,STAGGER,ramp(0,.5,wind));
   // The spring runs out. He goes down on one knee in three jerks, and the dial nods once more.
   add(DOWN,tick(ramp(.3,1,wind),3));goal[1]+=.07*ramp(.05,.3,ash);goal[4]+=.2*ramp(.18,.42,ash);wound-=dt*9*ramp(.3,.5,wind)*(1-ramp(.1,.7,ash));rate=wind>.3?15:6;turning=1-ramp(0,.85,wind);glow=.5*(1-ramp(.3,1,wind))}
  else if(kind==='rise'){const k=tick(ramp(.25,.92,wind),6);set(DOWN,IDLE,k);if(wind>.7)goal[1]-=.1*sin(PI*ramp(.7,1,wind));rate=wind<.02?1e3:20;glow=.75*ramp(.08,.3,wind)+.5*sin(PI*ramp(.6,1,wind));turning=6*ramp(.05,.3,wind)*(1-ramp(.8,1,wind))+wind}
  else for(let i=0;i<M;i++)goal[i]=IDLE[i];
  const k=dt?1-exp(-dt*rate):1;for(let i=0;i<M;i++)cur[i]+=(goal[i]-cur[i])*k;
  if(dt&&hurt>struck+.08){blows++;(springs.jolt??={x:0,v:0}).v+=9+13*hurt;(springs.whip??={x:0,v:0}).v+=(7+9*hurt)*(blows%2?1:-1);(springs.rattle??={x:0,v:0}).v+=14;light+=.9*hurt;flash=1}struck=hurt;flash=max(0,flash-dt*6);mesh.material.emissive.setRGB(.11*flash,.075*flash,.03*flash);
  const J=spring('jolt',0,150,11,dt),side=blows%2?1:-1,rattle=spring('rattle',0,520,8,dt),whip=spring('whip',0,95,7,dt);
  light=dt?mix(light,glow,1-exp(-dt*(glow>light?14:7))):glow;mesh.material.userData.glow.value=max(0,light);
  // The whole trunk turns once with the twelfth stroke.
  if(spinning>0){const v=dt?min(spinning,dt*mix(9,26,clamp(spinning/tau*1.6))):spinning;spinning-=v;spin+=v}if(kind!=='hour'&&spinning<=0)spin=0;
  wound+=dt*1.1*turning*(1+rage*.5);train+=dt*.9*turning;const beatNow=Math.floor(time*1.5),swing=sin(time*PI*1.5);
  key.rotation.z=-tick(wound*.8%1,4)*tau-Math.floor(wound*.8)*tau+.12*rattle;for(const w of wheels)w.b.rotation.z=w.way*(tick(train*2%1,1)+Math.floor(train*2))*.42*(.15/w.r)*.8+.04*rattle;

  const [y,lean,bank,twist,nod,tilt]=cur,walk=ramp(.15,.9,way.v),split=tread.split,still=1-walk,live=turning>0?1:0,tremble=n=>shake*sin(time*(133+n*17)+n*2);
  // Every foot that comes down goes through the whole works.
  if(tread.landed>.2){(springs.rattle??={x:0,v:0}).v+=5*tread.landed;(springs.stamp??={x:0,v:0}).v-=.5*tread.landed}
  const stamp=spring('stamp',0,420,17,dt),bob=stamp+.004*sin(time*3)*live;
  pelvis.position.set(tremble(1),HIP+y+bob-.05*walk,-.25*lean*.25+tremble(2)-.07*J);
  pq.setFromEuler(E.set(lean*.35+.05*walk*clamp(way.ahead,-1,1)-.06*J,twist*.3+.1*split*walk,bank*.4-.09*J*side,'YXZ'));pelvis.quaternion.copy(pq);
  // Low down he is on his right knee, that foot behind him on its toes.
  const kneel=ramp(.17,.46,-y);tread.update(dt,group,pelvis,way,{off:kind==='rise'&&wind<.02,kneel:[kneel,0],push:[0,.24*kneel],low:0});pq.copy(pelvis.quaternion);
  cq.setFromEuler(E.set(lean*.95-.32*J+tremble(3)*2,twist+spin-.13*split*walk+.3*J*side,bank+.05*tread.sway+.2*J*side+tremble(4),'YXZ'));local(chest,pq,cq);
  // The dial snaps from one thing to the next.
  const seen=Math.round(clamp(look,-1,1)*5)/5;hq.setFromEuler(E.set(nod+.25*lean+.45*J+.035*rattle,spring('gaze',seen*.85,420,26,dt)+spin,tilt+.05*(beatNow%2?1:-1)*still*live+.09*rattle+.32*whip,'YXZ'));local(head,cq,hq);
  const at12=kind==='hour'?tick(clamp(wind/.86),6):0;dialTurn=spring('dial',beatNow*.105*live,700,20,dt);
  const reel=kind==='stagger'?wind:0;wild=(wild+dt*13*reel)%tau;minute.rotation.z=-mix(3.3+(dialTurn+wild)%tau,0,at12);hour.rotation.z=-mix(1.72,0,at12)+.02*rattle;if(kind==='stuck'||kind==='down')minute.rotation.z=-3.455+tremble(5)*6;

  // Arms.
  const c0=o.clone().copy(chest.position).applyQuaternion(pq).add(pelvis.position),free=art?.2:1;
  arms.forEach((arm,n)=>{const s_=arm.s,i=6+n*6;
   dest.set(cur[i],cur[i+1]+y*.6,cur[i+2]);dir.set(cur[i+3],cur[i+4],cur[i+5]);
   dest.z+=s_*.12*split*walk*free;dest.y+=tremble(6+n)*1.5;
   if(spin)for(const v of [dest,dir]){const x=v.x,z=v.z,a=spin;v.x=x*cos(a)+z*sin(a);v.z=-x*sin(a)+z*cos(a)}
   // Pendulum and pointer hang from their joints and swing on.
   const loose=dir.y<-.5?1:.15;dir.x+=loose*((n?.05:.16)*swing*live*still-spring('px'+n,way.side*.12+way.turn*.04,60,4,dt)+.45*J*side+reel*.42*sin(time*4.24+n*2.2));dir.z+=loose*(-spring('pz'+n,way.ahead*.13,60,4,dt)-.3*J+s_*.12*split*walk+reel*.25*sin(time*3.1+n));dir.normalize();
   o.set(s_*SX,SY-1.12,0).applyQuaternion(cq).add(c0);dest.y+=J*.03;
   pole.set(s_*.75,-.55,-.55);if(spin)pole.applyAxisAngle(vec(0,1,0),spin);if(dest.y>1.7)pole.lerp(vec(s_,.05,-.35),ramp(1.6,1.9,dest.y));
   eq.setFromUnitVectors(down,dir);limb(cq,arm.arm,arm.elbow,arm.end,UP,FORE,eq,elbows[n],dt);
  });
  // Skirts of the cloak.
  tails.forEach((b,n)=>{const s_=n===0?-1:n===1?1:0,out=spring('tx'+n,-way.side*.1-way.turn*.05*(s_||1)+(s_*.12)*(spinning>0?5:0)+.03*sin(time*1.3+n),46,5,dt),back=spring('tz'+n,way.ahead*.14+.03*sin(time*1.1+n*2)-.1*J-lean*.3,46,5,dt);
   b.rotation.set(clamp(back+(s_?-.13*s_*split*walk:.05*walk),-.7,.7),0,clamp(out,-.8,.8))});
  // Ring and sweep.
  ringHit=dt?ringHit*exp(-dt*3.4):0;const rk=kind==='hour'?(act.hit?max(strike,.35*ringHit):ramp(.12,.8,wind)):ringHit*.6;ring.visible=rk>.01||ringHit>.02;ru.k.value=rk;ru.hit.value=ringHit*(act.kind==='hour'||ringHit>.02?1:0);ru.turn.value=spin;

  group.updateWorldMatrix(true,true);const lead=kind==='quarter'&&beat%2===0?1:0,arm=arms[lead];
  arm.end.getWorldPosition(weapon.position);weaponTip.position.set(0,lead?-POINT:-ROD,0).applyMatrix4(arm.end.matrixWorld);group.worldToLocal(weapon.position);group.worldToLocal(weaponTip.position);weapon.updateMatrixWorld(true);weaponTip.updateMatrixWorld(true);
 }
 update(0);
 return {root:group,weapon,weaponTip,eye,update,dispose(){group.removeFromParent();mesh.skeleton.dispose();mesh.geometry.dispose();mesh.material.dispose();ring.geometry.dispose();ring.material.dispose()}};
}
