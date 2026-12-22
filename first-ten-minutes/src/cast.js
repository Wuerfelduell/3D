import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,sqrt,clamp,mix,ramp,vec} from './cast-mesh.js';
import {sets,outfit,props} from './cast-outfit.js';
import {visage} from './cast-heads.js';

// The world owns heading and translation. Inside the mesh, distances and all
// inverse-kinematic targets are in the same model space, independent of scale.
function makeBones(c,p){
 const j=(...a)=>c.joint(...a);
 const base=c.bones[0];
 const waist=j(base,0,.952,0,'pelvis');
 const chest=j(waist,0,1.077,0,'spine');
 const head=j(chest,0,1.537,0,'neck');
 const jaw=j(head,0,1.636,-.015,'jaw');
 const eyes=j(head,0,1.6815,.085,'lids');
 const pack=j(waist,-.136,1.013,-.156,'case');
 const sides=[-1,1].map(s=>{
   const arm=j(chest,s*.232,1.441,0,'upper arm');
   const elbow=j(arm,s*.232,1.143,0,'forearm');
   const hand=j(elbow,s*.232,.839,.015,'fist');
   const thigh=j(waist,s*.096,.933,0,'thigh');
   const knee=j(thigh,s*.096,.509,0,'shin');
   const foot=j(knee,s*.096,.104,0,'ankle');
   return {s,arm,elbow,hand,thigh,knee,foot};
 });
 const tails=[-1,1].map(s=>j(waist,s*.073,1.053,0,'tail'));
 const cane=j(sides[0].hand,-.232,.839,.015,'oak cane');
 const lamp=j(sides[1].hand,.232,.839,.015,'gas lamp');
 return {waist,chest,head,pack,jaw,eyes,sides,cane,lamp,tails};
}
const down=vec(0,-1,0),E=new T.Euler();
const scratch=Array.from({length:10},()=>vec());
const [o,,u,d,h,k,f,g,q,dest]=scratch;
const Q=()=>new T.Quaternion(),aq=Q(),bq=Q(),cq=Q(),wq=Q(),rq=Q(),armQ=Q();
const rel=(bone,parent,world)=>{bone.quaternion.copy(parent).invert().multiply(world)};
const spin=(t,x,y,z)=>t.setFromEuler(E.set(x,y,z,'YXZ'));
function limbs(parentQ,upper,lower,end,target,pole,endQ){
 // Solve the elbow or knee from two sphere radii. Keep a little flex even
 // when the target is beyond full extension so the hinge cannot flip.
 const a=-lower.position.y,b=-end.position.y;
 d.subVectors(target,o);
 const dist=clamp(d.length(),abs(a-b)+.006,a+b-.001);
 d.normalize();u.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
 const t=(a*a+dist*dist-b*b)/(2*dist);
 h.copy(d).multiplyScalar(t).addScaledVector(u,sqrt(max(0,a*a-t*t))).normalize();
 k.copy(d).multiplyScalar(dist).addScaledVector(h,-a).normalize();
 aq.setFromUnitVectors(down,h);
 bq.setFromUnitVectors(down,k);
 rel(upper,parentQ,aq);rel(lower,aq,bq);rel(end,bq,endQ);
}
const rest=[-.321,.908,.158,-.085,-1,.149];
const guard=[-.362,1.065,.361,-.211,.686,.733];
const attacks=[
 [[-.445,1.682,.047,-.729,.625,-.214],[-.194,1.396,.57,.193,-.224,.968],[.159,1.087,.413,.823,-.336,.099]],
 [[-.653,1.316,-.111,-.865,.082,-.46],[-.225,1.283,.579,.29,.037,.963],[.188,1.361,.359,.935,-.046,-.192]],
 [[-.19,1.911,.07,-.091,.684,-.641],[-.153,1.478,.56,.154,-.245,.976],[-.09,1.043,.472,.121,-.849,.41]],
 [[-.317,1.143,-.205,-.05,.118,1],[-.161,1.249,.778,.131,.052,.99],[-.16,1.219,.714,.088,.047,.992]]
];
const block=[-.34,1.351,.381,.937,.43,.13];
const inspect=[-.377,1.064,.395,-.031,-.946,.362];
const fallen=[-.47,.481,.062,-.35,-.52,.826];
const hurt=[-.48,1.108,.158,-.74,.19,.61];
const heal=[-.181,1.351,.25,-.46,-.19,.847];
const sample=(values,other,t)=>{for(let i=0;i<6;i++)values[i]=mix(values[i],other[i],t)};
function rig(c,p,b,mesh){
 const phase=(Object.keys(sets).indexOf(p.id)+1)*1.972;
 const xform=new T.Group();
 xform.name='Kettlegate · '+p.id;
 xform.add(mesh);
 const shoulder=(p.bulk??1)*(p.lady?.815:p.kid?.797:.896);
 mesh.scale.set(shoulder*p.stature,p.stature,p.stature);
 const factor=p.warden?1.014:p.kid?1.148:p.lady?1.057:1.074;
 b.head.position.y+=p.lady?-.006:p.kid?-.012:p.belly?-.008:.0;
 b.head.scale.set(factor/shoulder,factor,factor);
 const lantern=p.hero?new T.Object3D():null;
 if(lantern){lantern.position.set(0,-.243,0);b.lamp.add(lantern)}
 const weapon=p.armed?b.cane:null;
 const weaponTip=p.armed?new T.Object3D():null;
 if(weaponTip){weaponTip.position.y=p.hero?-.863:-.726;weapon.add(weaponTip)}
 // Shoulders sit closer than the pattern pieces were cut.
 for(const l of b.sides)l.arm.position.x-=l.s*(p.lady?.034:p.kid?.03:.02);
 const values=[...rest];
 let walk=0,speech=0,look=0,stance=0;
 function update(dt=1/60,state={}){
   const {action='idle',progress=0,variant=0,speed=0,look:turn=0,time=0,stride=0,talk=false}=state;
   const hit=action==='attack'||action==='heavy'||action==='lunge';
   const ready=hit||['ready','hurt','heal','parry','dodge','roll','down','victory'].includes(action);
   const vMove=action==='walk'||action==='run';
   const delta=clamp(dt,0,.1);
   const ease=delta?1-Math.exp(-delta*15):1;
   // A forward roll turns the whole tucked figure about its middle.
   const flip=action==='roll'?tau*ramp(.06,.84,clamp(progress)):0,middle=.52*p.stature;
   mesh.rotation.x=flip;mesh.position.set(0,middle*(1-cos(flip)),-middle*sin(flip));
   walk=mix(walk,clamp(speed||(vMove?(action==='run'?1:.45):0)),ease);
   const requestedStance=ready&&action!=='victory'?1:0;
   stance=hit||action==='parry'||action==='dodge'?1:mix(stance,requestedStance,ease);
   speech=mix(speech,(talk||action==='talk')?1:0,ease);
   look=mix(look,clamp(turn,-.91,.91),ease);
   const t=time+phase,F=clamp(progress);
   const walkMix=ramp(0,.29,walk),run=ramp(.43,.92,walk);
   const step=sin(stride)*walkMix;
   const breath=sin(t*2.15),sway=sin(t*1.163);
   const bounce=(.013+.02*run)*-cos(2*stride)*walkMix;
   const arc=sin(F*PI);
   const hurtW=action==='hurt'?ramp(0,.16,F)*(1-ramp(.21,1,F)):0;
   const parry=action==='parry'?ramp(0,.28,F)*(1-ramp(.65,1,F)):0;
   const dodge=action==='dodge'?ramp(0,.37,F)*(1-ramp(.59,1,F)):0;
   const knock=action==='down'?ramp(0,.73,F):0;
   const healing=action==='heal'?arc:0;
   const examining=action==='inspect'?(progress?arc:1):0;
   const cheer=action==='victory'?arc:0;
   const side=variant%2===0?-1:1;
   const prep=hit?ramp(0,.35,F):0;
   const snap=hit?ramp(.33,.8,F):0;
   const attackLean=hit?ramp(.23,.575,F)*(1-ramp(.7,1,F)):0;
   const lunge=action==='lunge'?attackLean:0;
   const twist=hit?(-.64*prep+1.47*snap)*(1-ramp(.791,1,F)):0;
   const phaseLean=hit?arc:0;
   const tuck=action==='roll'?ramp(0,.17,F)*(1-ramp(.77,1,F)):0;
   const low=p.id==='barnaby'?.06:0;
   const height=.942+bounce-.03*walkMix-.027*run-.069*stance-.205*dodge-.052*hurtW-.109*examining-.41*knock-.4*tuck-low;
   b.waist.position.set((p.armed?.007:.019)*sway*(1-walkMix)+.022*step+.117*dodge*side,height,.011+.022*walkMix+.09*lunge-.222*knock);
   b.waist.rotation.set(.008+.055*run-.15*hurtW-.165*knock,.113*step+.19*stance+.33*twist,-.024*step+.068*side*dodge+(p.armed?0:.026*sway*(1-walkMix)),'YXZ');
   wq.copy(b.waist.quaternion);
   b.chest.rotation.set(.013+.012*breath+.121*run+.21*examining+.19*attackLean+.33*dodge-.272*hurtW-.219*knock+1.02*tuck+low*1.6+.03*speech*sin(t*3.47),
     -.235*step+.021*sway+.17*look-.386*stance+.87*twist+.34*parry-.37*dodge*side+.141*knock,
     -.013*sway-.027*step-.32*dodge*side+.091*hurtW+.044*attackLean+.034*speech*cos(t*4.6),'YXZ');
   cq.copy(wq).multiply(b.chest.quaternion);
   const tilt=.023*cos(t*2.152)+.036*speech*sin(6.39*t)+.014*speech*sin(12.97*t);
   b.head.rotation.set(tilt-.127*run+.19*examining-.146*hurtW-.126*dodge+.42*knock+.62*tuck+.052*stance+.032*(p.warden?1:0),
     look*.798+.091*step-.65*twist+.127*stance+.059*sin(t*.718)+.033*speech*cos(t*4.18),.018*sway+.187*dodge*side+.052*speech*sin(3.13*t),'YXZ');
   b.jaw.rotation.x=(.047+.037*sin(t*15.65)+.016*cos(t*29.36))*speech+.068*hurtW+.041*phaseLean;
   b.eyes.scale.y=max(.034,1-ramp(.017,0,abs(((time*.298+phase)%1)-.5))-.932*knock);
   b.pack.rotation.set(.043+.06*abs(step)+.033*sway+.122*run,.022*step,.06*step+.02*sin(t));
   // Chamber, snap through the target at 58%, then allow the arm to follow
   // through before returning to guard.
   for(let j=0;j<6;j++)values[j]=mix(rest[j],guard[j],stance);
   if(hit){
     const gesture=attacks[action==='heavy'?2:action==='lunge'?3:abs(variant)%2];
     sample(values,gesture[0],prep);
     sample(values,gesture[1],ramp(.342,.58,F));
     sample(values,gesture[2],ramp(.58,.8,F));
     sample(values,guard,ramp(.79,1,F));
   }
   if(examining)sample(values,inspect,examining);
   if(parry)sample(values,block,parry);
   if(knock)sample(values,fallen,knock);
   if(hurtW)sample(values,hurt,hurtW);
   if(healing)sample(values,heal,healing);
   if(dodge)sample(values,[-.39,1.104,.391,-.909,.21,.328],dodge);
   for(const l of b.sides){
     const s=l.s;
     const footPhase=-s*step,lift=walkMix*max(0,-s*cos(stride));
     const footZ=s*.05+(footPhase*(.272+.098*run))+stance*(-s*.202)+.138*lunge*(s<0?1:0)+knock*(.57+.041*s);
     const toe=clamp(.24*footPhase+.45*run*footPhase,-.4,.72);
     const heel=.027*(max(-footPhase,0))+.057*max(0,-footPhase)*run;
     const toes=.051*max(footPhase,0)+.079*max(0,footPhase)*run;
     o.copy(l.thigh.position).applyQuaternion(wq).add(b.waist.position);
     dest.set(s*((p.lady?.108:.134)-.05*walkMix+.07*stance+.049*knock),.104+heel+toes+lift*(.102+.121*run),footZ);
     if(tuck){dest.x=mix(dest.x,s*.13,tuck);dest.y=mix(dest.y,height-.3,tuck);dest.z=mix(dest.z,.26,tuck)}
     // Neutral ankle rolls through heel contact to toe-off.
     spin(rq,-toe-.62*knock,.102*s+.173*s*stance+.139*s*knock,0);
     limbs(wq,l.thigh,l.knee,l.foot,dest,f.set(.23*s,0,1),rq);
     const tail=b.tails[s<0?0:1];
     if(p.lady)tail.rotation.set(.01*sin(t*1.7),.018*sin(t*1.9),.006*sin(t*1.42));
     else tail.rotation.set(.033+.093*walkMix+.128*run-.14*footPhase+.031*sin(t*2.7+.61*s)+.107*phaseLean+.18*dodge+.19*knock,
       .045*s+.089*step+.079*twist,.031*s+.049*s*abs(footPhase)+.072*dodge*side+.104*s*phaseLean);
     o.copy(b.chest.position).applyQuaternion(wq).add(b.waist.position);
     o.add(g.copy(l.arm.position).applyQuaternion(cq));
     const armPhase=s*step;
     const reach=walkMix*(.157+.143*run);
     const armIdle=.027*sin(1.7*t+s)+.015*breath;
     const activeHand=p.armed&&s<0;
     if(activeHand){
       dest.set(values[0]+s*.017*sway-.016*walkMix,values[1]+bounce+.043*walkMix+.077*run+.009*breath,values[2]+armPhase*reach+.013*sway);
       if(tuck){dest.x=mix(dest.x,-.27,tuck);dest.y=mix(dest.y,.47,tuck);dest.z=mix(dest.z,.36,tuck)}
       q.set(values[3]-.087*walkMix,values[4]+.026*armPhase,values[5]+.41*armPhase+.26*run).normalize();
       armQ.setFromUnitVectors(down,q);
       // Slight angle toward the thumb.
       armQ.multiply(spin(rq,0,.07,0));
     }else{
       const carrying=p.hero&&s>0;
       const forward=carrying?.236:.071;
       const spread=carrying?.396:.307;
       const holdingBoth=!p.hero&&(p.id==='greta'||p.id==='pimm'||p.id==='marlowe');
       const gesture=holdingBoth?.43+.19*speech:.16*speech;
       let X=s*spread+.014*sway;
       let Y=(carrying?1.089:.87)+.026*walkMix+.093*run+bounce;
       let Z=forward+armPhase*reach+armIdle;
       const book=p.id==='marlowe'||p.id==='pimm';
       const flowers=p.id==='greta';
       const news=p.id==='pip'&&s>0;
       if((holdingBoth||news)&&!vMove){
         X*=flowers?.246:book?(s<0?.21:.366):.65;
         Y+=(s<0?.119:.143)+(news?.126:0);
         Z+=s>0?.236:.189;
       }
       if(!carrying){
         const weight=s>0&&holdingBoth?.31:1;
         X+=s*gesture*.103*sin(t*3.54)*weight;
         Y+=.011*breath+gesture*(.081+.068*cos(t*4.1+s))*weight;
         Z+=gesture*(.064+.029*sin(t*3.541+s))*weight;
         if(s<0&&holdingBoth){
           Y-=.047;X-=.115*speech*(.55+.45*sin(t*3.11));Z-=.021;
         }
         if(p.id==='barnaby'){Z+=.094;Y-=.056}
       }else{
         Y+=.012*breath+.116*examining+.17*cheer;
         Z+=.174*examining;
       }
       X+=s*.054*run;
       if(stance){
         X=mix(X,carrying?.465+.069*dodge:.152,stance)+.064*phaseLean;
         Y=mix(Y,carrying?1.215:1.291,stance)-.18*dodge-.111*phaseLean+.051*parry-.068*hurtW-.777*knock;
         Z=mix(Z,carrying?.213:.402,stance)-.272*phaseLean-.056*parry-.156*knock;
       }
       if(tuck){X=mix(X,.27,tuck);Y=mix(Y,.5,tuck);Z=mix(Z,.35,tuck)}
       dest.set(X,Y,Z);
       if(book&&s>0)spin(armQ,-.19+.037*speech, -.173,.132+.02*sin(t*2.7));
       else if(flowers&&s>0)spin(armQ,.174+.083*sin(t*2.18),.314,-.189);
       else if(news)spin(armQ,-.26,.19,.54);
       else spin(armQ,carrying?.043:-gesture-.588*stance,carrying?.171:-s*.218,-s*.104+.039*armPhase);
     }
     // Everyone rests in their own way: Price with his thumbs in the belt,
     // Halloway wringing his hands, Kit with one fist in the coat.
     if(!vMove&&!p.armed){
       const rub=.012*sin(t*2.6+s),raise=speech*max(0,sin(t*1.35+(s>0?1.2:0)));
       if(p.id==='price'){dest.set(s*(.212+.05*raise),1.0+.17*raise,.158+.12*raise);spin(armQ,-1.0-.4*raise,-s*.95,s*.35)}
       else if(p.id==='halloway'){dest.set(s*(.036+.1*raise),1.075+.05*(s<0?1:0)+rub+.06*raise,.262+.5*rub+(s<0?.02:0)+.05*raise);spin(armQ,-1.25,-s*.75,-s*.35)}
       else if(p.id==='kit'&&s<0){dest.set(-.19,.93,.09);spin(armQ,-.45,.5,.1)}
     }
     limbs(cq,l.arm,l.elbow,l.hand,dest,f.set(s*(p.id==='price'?.95:.289),-.73,p.id==='price'?-.45:-1),armQ);
     if(activeHand){
        b.cane.rotation.set(0,0,0);
     }else if(p.hero){
        spin(rq,.042*cos(t*1.97)-.249*armPhase+.29*run*cos(stride)-.29*phaseLean-.156*dodge,.223*sway+.331*phaseLean,.073*cos(t*1.32)+.121*step-.249*dodge*side);
        rel(b.lamp,armQ,rq);
     }
   }
 }
 update(0);
 return {root:xform,update,lantern,weapon,weaponTip,dispose(){mesh.skeleton.dispose();mesh.geometry.dispose()}};
}
export function createActor(id='player'){
 if(!Object.hasOwn(sets,id))throw new Error('Unsupported actor: '+id);
 const p={...sets[id],id,hero:id==='player'};
 const c=new Cutter(),b=makeBones(c,p);
 outfit(c,p,b);
 visage(c,p,b);
 props(c,p,b);
 return rig(c,p,b,c.finish());
}
