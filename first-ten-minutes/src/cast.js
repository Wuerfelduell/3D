import * as T from 'three';
import {Cutter,pronation,pronate,PI,tau,sin,cos,abs,max,min,sqrt,clamp,mix,ramp,vec} from './cast-mesh.js';
import {sets,outfit,props} from './cast-outfit.js';
import {visage} from './cast-heads.js';
import {trim} from './cast-trim.js';
import {finishing,wicks} from './cast-harbour.js';
import {phialAt} from './cast-north.js';
import {shearing} from './cast-brigid.js';
import {lensing,stellar,starBones,createHeavens} from './cast-star.js';
import {crafts,craftBones,craftScores,craftMoves,lastingPoses,leap,boots as kicked,lead,createCraft} from './cast-bounty.js';
import {createFooting,createHolds,roll} from './footing.js';
import {trained,candlelit,dazed,weigh,fighter} from './cast-foes.js';
import {standing,stagger,falls} from './cast-bearing.js';
import {along,swivel} from './motion.js';
import {coatBones,createCoat} from './cast-coat.js';
import {hang,shrug} from './cast-girdle.js';
import {feel as skinOf,lay} from './cast-touch.js';
import {fall,rolled,struck,pastimes,blow as blows} from './cast-moves.js';
import {sample as recorded} from './takes.js';
import {whole as embodied} from './cast-takes.js';
import {borrowed,createAche,swaying} from './cast-blows.js';
import {manner} from './cast-calm.js';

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
 const gaze=j(eyes,0,1.6815,.085,'gaze');
 const smile=j(head,0,1.619,.09,'mouth corners');
 const brows=[-1,1].map(s=>j(head,s*.032,1.7,.088,'brow'));
 const pack=j(waist,-.136,1.013,-.156,'case');
 const sides=[-1,1].map(s=>{
   const collar=j(chest,s*.045,1.452,-.012,'collar bone');
   const high=p.hero?1.427:1.441,arm=j(collar,s*.232,high,0,'upper arm'),half=j(collar,s*.232,high,0,'shoulder');
   const elbow=j(arm,s*.232,1.143,0,'forearm');
   const hand=j(elbow,s*.232,.839,.015,'fist');
   const thigh=j(waist,s*.096,.933,0,'thigh');
   const knee=j(thigh,s*.096,.509,0,'shin');
   const foot=j(knee,s*.096,.104,0,'ankle');
   return {s,collar,half,arm,elbow,hand,thigh,knee,foot};
 });
 const tails=[-1,1].map(s=>j(waist,s*.073,1.053,0,'tail'));
 const cane=j(sides[0].hand,-.232,.839,.015,'oak cane');
 const lamp=j(sides[1].hand,.232,.839,.015,'gas lamp');
 // Things that keep their own balance: candle flames and a cap that changes places.
 const flames=(wicks[p.candles]||[]).map(([x,y])=>j(cane,-.232+x,y,.015,'flame'));
 const cap=p.dock==='patrol'?j(base,0,1.74,0,'cap'):null,mask=p.masked?j(base,0,1.69,.1,'mask'):null;
 // Felix's book, his phial and the light in his glasses come and go.
 const own=p.duet==='conductor'?p.bell?{bell:j(base,0,1.0,0,'bronze')}:{book:j(sides[1].hand,.232,.839,.015,'score')}:p.duet==='plates'?{hold:j(sides[0].hand,-.232,.839,.015,'weapon'),pan:j(sides[1].hand,.232,.839,.015,'flash pan')}:p.duet==='shears'?threads(j,sides,tails,chest):p.duet==='lens'||p.duet==='stars'?starBones(j,p,base,sides,waist,chest):crafts.includes(p.duet)?craftBones(j,p,base,sides,waist):p.tool==='bellstick'?{clapper:j(cane,-.232,.118,.167,'hand bell')}:p.duet?{book:j(sides[1].hand,.232,.839,.015,'prompt book'),lens:j(head,0,1.676,.09,'lenses'),phial:j(base,...phialAt,'phial')}:{};
 const coat=p.hero?coatBones(c,base,waist):null;
 // The detective's bandage and the loose end of the scarf down the back.
 const wrap=p.hero?j(sides[1].elbow,.232,.985,0,'bandage'):null,scarf=p.hero?[j(chest,.11,1.5,-.085,'scarf'),null]:[];
 if(p.hero)scarf[1]=j(scarf[0],.134,1.37,-.15,'scarf end');
 return {...own,coat,wrap,scarf,flames,cap,mask,waist,chest,head,pack,jaw,eyes,gaze,smile,brows,sides,cane,lamp,tails};
}
// Miss Wren: the shears with both halves, wings of thread, thread round the skirt
// and out of each hand.
function threads(j,sides,tails,chest){
 const [right,left]=sides,hold=j(right.hand,-.232,.839,.015,'weapon'),chain=l=>{const list=[];for(let k=0;k<4;k++)list.push(j(list[k-1]||l.hand,l.s*.232,.8-.2875*k,.015,'thread'));return list};
 return {book:j(left.hand,.232,.839,.015,'black book'),hold,snips:[-1,1].map(()=>j(hold,-.232,.7,.015,'blade')),webs:[-1,1,-1,1].map((s,n)=>j(chest,s*.035,n>1?1.2:1.36,-.115,'web')),wound:j(tails[0],0,1.053,0,'winding'),lash:sides.map(chain)};
}
const down=vec(0,-1,0),E=new T.Euler();
const scratch=Array.from({length:10},()=>vec());
const [o,,u,d,h,k,f,g,q,dest]=scratch;
const Q=()=>new T.Quaternion(),tq=Q(),axis=vec(),before=vec();
// The shortest turn to a direction flips when the direction passes the top.
// Fighters remember their last turn, carry it along and let the twist run out.
function steady(memory,turn,dir,ease){
 if(ease<1&&memory.known){
  before.copy(down).applyQuaternion(memory);tq.setFromUnitVectors(before,dir);memory.premultiply(tq);
  memory.slerp(turn,ease);turn.copy(memory);
 }else{memory.copy(turn);memory.known=true}
}
const up=vec(0,1,0);
const collarQ=Q(),aq=Q(),bq=Q(),cq=Q(),wq=Q(),rq=Q(),armQ=Q();
const rel=(bone,parent,world)=>{bone.quaternion.copy(parent).invert().multiply(world)};
const spin=(t,x,y,z)=>t.setFromEuler(E.set(x,y,z,'YXZ'));
function limbs(parentQ,upper,lower,end,target,pole,endQ,memory=null,ease=1,soft=0,dt=0,twist=false){
 // Solve the elbow or knee from two sphere radii. Keep a little flex even
 // when the target is beyond full extension so the hinge cannot flip.
 const a=-lower.position.y,b=-end.position.y;
 d.subVectors(target,o);
 // soft: a stretched knee straightens gently instead of hitting its stop.
 let far=d.length();if(soft){const L=a+b,over=far/L-.95;if(over>0)far=mix(far,L*(.95+.045*(1-Math.exp(-over/.045))),soft)}
 const dist=clamp(far,abs(a-b)+.006,a+b-.001);
 d.normalize();u.copy(pole).addScaledVector(d,-pole.dot(d));const sure=u.length()/pole.length();u.normalize();
 if(memory)swivel(memory.elbow??=vec(),parentQ,d,u,sure,dt);
 const t=(a*a+dist*dist-b*b)/(2*dist);
 h.copy(d).multiplyScalar(t).addScaledVector(u,sqrt(max(0,a*a-t*t))).normalize();
 k.copy(d).multiplyScalar(dist).addScaledVector(h,-a).normalize();
 aq.setFromUnitVectors(down,h);if(memory)steady(memory,aq,h,ease);
 // The lower half swings on from the upper one, so it never spins on its axis.
 bq.setFromUnitVectors(h,k).multiply(aq);
 rel(upper,parentQ,aq);
 if(twist){
  // The hand stays where it is, only the bone under it turns round its own length.
  const a=memory?pronate(bq,endQ,memory,ease):pronation(bq,endQ);bq.multiply(tq.setFromAxisAngle(up,a));end.position.x=-.015*sin(a);end.position.z=.015*cos(a);
 }
 rel(lower,aq,bq);rel(end,bq,endQ);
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
// How each face rests. slant: inner brows up (worry) or down (stern).
const temper={player:{slant:-.2},holt:{slant:-.5,smile:.25},marlowe:{slant:-.45,smile:-.1},greta:{slant:1,up:.25,smile:-.45,stoop:.6},kit:{slant:.1,up:.5,smile:.7},price:{slant:-.8,smile:-.5},
 ivy:{slant:.6,up:.15,smile:-.15},anselm:{slant:.65,smile:-.35,stoop:2.6},moll:{slant:-.3,smile:-.5,stoop:1.5,nerves:.5},agnes:{slant:.9,up:-.1,smile:-.1,stoop:6.4},hester:{slant:.3,up:.3},hester_awake:{slant:.95,up:.3,smile:-.2,stoop:1.2},
 fenwick:{slant:-.35,up:.1,smile:-.15,stoop:2.2},miriam:{slant:.35,up:.25,smile:.55},tobias:{slant:.55,smile:-.5,stoop:1.2},nate:{slant:1.2,up:.5,smile:-.6,stoop:3,nerves:.6},zealot_a:{slant:-.2,smile:-.3},zealot_b:{slant:.2,up:.3,smile:.1},rook_bare:{slant:.9,up:.1,smile:-.3},hester_bed:{slant:.95,up:.1,smile:-.1,stoop:2},
 souffleur:{slant:.8,up:.35,smile:-.2,nerves:.8,stoop:1.6},diva:{slant:-.1,up:.3,smile:-.15},maskenmacher:{slant:.1,smile:-.1,stoop:.4},uhrmacherin:{slant:-.2,up:.2,smile:.6,stoop:2.4},crabb:{slant:.25,up:.6,smile:.2,nerves:.4},lehrling:{slant:.3,up:.6,smile:.4},bram:{slant:-.3,smile:-.25,stoop:2.2},starling:{slant:-.3,up:.5,smile:.35,stoop:1.6},halbgott:{slant:-.35,up:.45,smile:.25},turmwaechter:{slant:.7,smile:-.4,stoop:3.4},gaswerker:{slant:.3,up:.2,smile:.1,stoop:1.2},astronom:{slant:-.2,up:.4,smile:-.25,stoop:2,nerves:.3},
 brannock:{slant:-.35,smile:-.2,stoop:1.4},oda_vey:{slant:1.1,up:.3,smile:-.35,stoop:1.6},lilian_echo:{slant:.45,up:.45,smile:.15},nachtwaechter:{slant:.4,up:.2,smile:.1,stoop:2.4},waescherin:{slant:.4,up:.2,smile:.1},kaminkehrer:{slant:.1,up:.6,smile:.7},kind_streuner:{slant:-.3,up:.2,smile:-.1,nerves:.4},kuenstler:{slant:.8,up:.2,smile:-.3,stoop:1.2},
 mews:{slant:.35,up:.1,smile:-.15,stoop:1.4,nerves:.5},ashcombe:{slant:.5,up:.35,smile:-.1,stoop:.4},fotografin:{slant:.5,up:.2,smile:-.15},student:{slant:.55,up:.35,smile:.1,stoop:1.2,nerves:.3},kutscher:{slant:-.35,smile:-.35,stoop:2.2},wahrsagerin:{slant:-.05,up:.3,smile:.15,stoop:2.8},offizier:{slant:-.5,smile:-.3},
 halloway:{slant:.75,up:.2,smile:-.5,nerves:1,stoop:1.6},elias:{slant:.8,smile:-.4,stoop:1.6},rook:{up:.2,smile:.2},pimm:{up:.4,smile:.4},barnaby:{slant:.4,stoop:1},pip:{up:.4,smile:.6}};
Object.assign(temper,{molly:{slant:.55,up:.1,smile:-.35,stoop:.8},benji:{slant:.9,up:.35,smile:-.2,stoop:1,nerves:.4},gouvernante:{slant:.5,up:.3,smile:.85,stoop:.5},finch:{slant:.95,up:.4,smile:-.35,nerves:.7,stoop:2},erbe:{slant:.15,up:-.1,smile:-.3},matrose:{slant:-.35,up:.1,smile:-.1,stoop:1.6},sufragette:{slant:-.2,up:.4,smile:.25},harker:{slant:-.1,up:.4,smile:0,stoop:2.4,nerves:1},vale:{slant:.1,up:.7,smile:.9,stoop:1},ashdown:{slant:-.35,up:.2,smile:.3},schmuggler:{slant:-.3,smile:-.3,stoop:1.4},schmuggler_b:{slant:.2,up:.2,smile:-.2,stoop:1.2,nerves:.4},rattenfaenger:{slant:.55,up:.3,smile:.3,stoop:2},orrin:{slant:.7,up:.1,smile:-.2,stoop:2.2},enoch:{slant:1,up:.3,smile:-.35,stoop:2.2}});
for(const m of Object.values(temper))m.stoop??=0;
// Gestures while talking. A hand: side (0 both), place, finger direction, turn.
const open=[.3,1.13,.33],talks={
 anyone:[{hands:[[-1,open,[.25,.12,1],1.2]],up:.6,s:-1},{hands:[[0,[.27,1.1,.3],[.35,.1,1],1.1]],up:.5,tilt:.05}],
 pimm:[{hands:[[-1,[.2,1.42,.34],[.02,.95,.3],0]],up:.8,s:-1},{hands:[[-1,[.09,1.6,.2],[-.6,.72,-.25],.3]],slant:.2,tilt:.05,s:-1},{hands:[[-1,[.34,1.16,.34],[.35,.2,1],1.2]],up:.6,smile:.3,s:-1}],
 barnaby:[{hands:[[-1,[.24,1.02,.38],[.1,-.35,.95],.1]],slant:.4,s:-1},{hands:[[1,[.07,1.62,.17],[-.8,.5,.1],.3]],touch:'brow',slant:.6,tilt:-.05,s:1},{hands:[[0,[.3,1.08,.34],[.3,.05,1],1.25]],up:.7,slant:.4}],
 elias:[{hands:[[-1,[.06,1.31,.25],[-.8,.5,-.05],1.3]],slant:.7,tilt:.06,s:-1},{hands:[[-1,[.4,1.2,.3],[.7,.15,.7],.5]],up:.4,s:-1},{hands:[[0,[.17,1.1,.36],[-.35,.2,.9],.9]],slant:.6}],
 pip:[{hands:[[-1,[.46,1.38,.2],[.8,.4,.3],.2]],up:.9,smile:.3,s:-1},{hands:[[-1,[.14,1.64,.17],[-.6,.72,-.3],.3]],touch:'cap',tilt:.07,s:-1},{hands:[[-1,[.3,1.2,.36],[.25,.3,1],1.2]],up:.8,smile:.4,s:-1}],
 rook:[{hands:[[1,[.36,1.22,.32],[.5,.35,.8],1.1]],up:.5,smile:.3,s:1},{hands:[[1,[.12,1.45,.24],[-.5,.8,-.1],.3]],slant:-.3,tilt:-.05,s:1},{hands:[[1,[.22,1.18,.4],[-.05,.1,1],.9]],slant:-.4,s:1}],
 orrin:[{hands:[[-1,[.28,1.1,.34],[.2,.1,1],1.2]],slant:.4,s:-1},{hands:[[-1,[.08,1.32,.25],[-.75,.55,-.05],1.2]],slant:.7,tilt:.06,s:-1},{hands:[[-1,[.38,1.24,.32],[.5,.35,.75],.6]],up:.6,s:-1}],
 enoch:[{hands:[[0,[.2,1.1,.34],[-.2,.15,1],1.1]],slant:.7},{hands:[[-1,[.12,1.46,.24],[-.5,.8,-.1],.3]],slant:.8,tilt:.07,s:-1},{hands:[[-1,[.36,1.14,.34],[.4,.1,.9],1]],up:.6,slant:.6,s:-1}],
 schmuggler:[{hands:[[-1,[.36,1.16,.33],[.45,.1,.9],.7]],slant:-.4,s:-1},{hands:[[1,[.2,1.3,.36],[-.1,.5,.85],.2]],slant:-.5,s:1},{hands:[[0,[.32,1.14,.32],[.4,.15,.9],1.2]],up:.7}],
 marlowe:[{hands:[[-1,[.02,1.17,.4],[-.5,-.35,.8],0]],slant:-.4,s:-1},{hands:[[-1,[.29,1.2,.34],[.2,.25,1],1.2]],up:.7,s:-1},{hands:[[-1,[.2,1.33,.36],[-.15,.75,.65],0]],slant:-.6,s:-1}],
 greta:[{hands:[[-1,[.05,1.33,.275],[-.85,.42,-.05],0]],slant:.6,tilt:.08,s:-1},{hands:[[-1,[.42,1.25,.3],[.75,.1,.65],.6]],up:.5,s:-1},{hands:[[-1,[.24,1.12,.33],[.15,.05,1],1.3]],slant:.4,s:-1}],
 kit:[{hands:[[1,[.3,1.2,.34],[.2,.2,1],1.3]],up:1,smile:.4,s:1},{hands:[[1,[.46,1.36,.26],[.85,.25,.45],0]],up:.6,s:1},{hands:[[1,[.285,1.63,.1],[-.8,.5,-.12],0]],tilt:-.12,smile:.3,s:1}],
 price:[{hands:[[-1,[.2,1.3,.38],[-.1,.35,1],0]],slant:-.6,s:-1},{hands:[[1,[.34,1.16,.31],[.35,.1,1],1.3]],up:.6,s:1},{hands:[[-1,[.1,1.5,.23],[-.6,.72,-.2],0]],slant:-.2,tilt:.05,s:-1}],
 halloway:[{hands:[[0,[.25,1.2,.3],[.35,.35,1],1.3]],up:1,slant:.5},{hands:[[-1,[.115,1.56,.2],[-.35,.85,-.25],0]],slant:.2,s:-1},{hands:[[-1,[.06,1.33,.225],[-.85,.35,.0],0]],slant:.8,tilt:.07,s:-1}],
 // Case 2. Some hands hold something and only follow in part, see settle() in cast-outfit.js.
 ivy:[{hands:[[-1,[-.012,1.285,.3],[-.75,.5,-.1],1.5]],slant:.5,tilt:.05,s:-1},{hands:[[-1,[.29,1.13,.34],[.2,.15,1],1.25]],up:.7,s:-1},{hands:[[-1,[.1,1.35,.25],[-.5,.7,.1],1.3]],slant:.3,tilt:-.07,s:-1}],
 anselm:[{hands:[[-1,[-.06,1.31,.4],[-.3,.9,.05],0]],slant:.3,tilt:.05,s:-1},{hands:[[-1,[.27,1.12,.32],[.2,.1,1],1.25]],up:.4,s:-1},{hands:[[-1,[.03,1.33,.23],[-.7,.6,0],1.5]],slant:.5,tilt:-.06,s:-1}],
 moll:[{hands:[[1,[.3,1.09,.33],[.3,.05,1],1.2],[-1,[.27,1.15,.3],[.1,-1,.25],0]],up:.5,s:1},{hands:[[-1,[.3,1.28,.34],[.1,-1,.4],0],[1,[.19,1.02,.22],[-.8,-.3,.2],0]],slant:-.4,s:-1},{hands:[[1,[.115,1.455,.2],[-.6,.72,-.12],0]],slant:.7,tilt:-.08,s:1}],
 agnes:[{hands:[[-1,[.24,1.16,.3],[.1,-1,.1],0]],slant:.4,tilt:.07,s:-1},{hands:[[1,[.3,1.24,.4],[.1,-1,.2],0]],up:.5,s:1},{hands:[[0,[.24,1.2,.3],[.05,-1,.1],0]],slant:.5,tilt:-.08,s:-1}],
 hester:[{hands:[[0,[.4,1.24,.36],[.25,-.8,.5],.4]],tilt:.12},{hands:[[0,[.33,.95,.3],[.1,-1,.35],0]],tilt:-.13,up:.4},{hands:[[1,[.42,1.3,.3],[.3,-.75,.5],.3]],tilt:.08,s:1}],
 hester_awake:[{hands:[[0,[.24,1.16,.36],[0,-1,.1],0]],slant:.3,tilt:.08},{hands:[[-1,[.24,1.2,.36],[0,-1,.1],0]],up:.6,s:-1},{hands:[[0,[.3,1.02,.24],[0,-1,.1],0]],up:.3,tilt:-.07}],
 // Case 3. Miriam conducts what she says, Tobias has one hand on his rope.
 fenwick:[{hands:[[-1,[.075,1.5,.235],[-.5,.8,-.12],0]],slant:-.3,tilt:.04,s:-1},{hands:[[-1,[.3,1.12,.33],[.25,.12,1],1.25]],up:.7,s:-1},{hands:[[-1,[.16,1.29,.36],[-.15,.55,.8],0]],slant:-.5,s:-1}],
 // Case 5. Lilian only turns the crank, Oda never lets go of her handkerchief.
 lilian_echo:[{hands:[[-1,[.03,.97,.34],[-.65,-.35,.6],.5]],up:.7,tilt:.07,s:-1},{hands:[[-1,[.08,.93,.36],[-.65,-.35,.6],.5]],slant:.5,tilt:-.08,s:-1},{hands:[[-1,[.05,.985,.32],[-.65,-.35,.6],.5]],up:.5,smile:.4,s:-1}],
 oda_vey:[{hands:[[1,[.04,1.46,.24],[-.5,.8,-.1],.6]],touch:null,slant:.8,tilt:.07,s:1},{hands:[[-1,[.28,1.13,.32],[.2,.1,1],1.2]],up:.6,slant:.5,s:-1},{hands:[[-1,[.08,1.33,.25],[-.7,.6,0],1.4]],slant:.7,tilt:-.06,s:-1}],
 brannock:[{hands:[[-1,[.2,1.26,.38],[-.1,.3,1],0]],slant:-.6,s:-1},{hands:[[0,[.3,1.12,.33],[.3,.1,1],1.2]],up:.7},{hands:[[1,[.12,1.45,.25],[-.5,.8,-.1],.2]],slant:.4,tilt:.05,s:1}],
 nachtwaechter:[{hands:[[-1,[.1,1.46,.25],[-.55,.75,-.1],0]],up:.4,tilt:.05,s:-1},{hands:[[-1,[.38,1.17,.34],[.45,.15,.9],.9]],up:.6,s:-1},{hands:[[1,[.33,1.42,.4],[.12,.6,.78],.2]],up:.8,s:1}],
 waescherin:[{hands:[[-1,[.24,1.0,.2],[-.8,-.4,-.1],.8]],up:.5,s:-1},{hands:[[-1,[.3,1.15,.34],[.25,.15,1],1.2]],up:.8,s:-1},{hands:[[-1,[.14,1.45,.24],[-.5,.8,-.1],.3]],slant:.6,tilt:.07,s:-1}],
 kaminkehrer:[{hands:[[-1,[.24,1.52,.33],[.0,.95,.2],0]],up:.9,smile:.5,s:-1},{hands:[[0,[.3,1.14,.33],[.35,.2,1],1.2]],up:.7,smile:.4},{hands:[[1,[.14,1.4,.25],[-.6,.7,0],.6]],slant:.3,tilt:-.06,s:1}],
 kind_streuner:[{hands:[[-1,[.36,1.2,.32],[.35,.3,.9],1.1]],up:.7,s:-1},{hands:[[1,[.2,1.36,.34],[-.05,.98,.2],.3]],slant:-.6,s:1},{hands:[[-1,[.1,1.5,.23],[-.6,.72,-.1],0]],slant:.2,tilt:.08,s:-1}],
 kuenstler:[{hands:[[-1,[.24,1.34,.4],[-.05,.75,.6],.2]],slant:-.3,up:.4,s:-1},{hands:[[-1,[.36,1.2,.34],[.25,.6,.75],.8]],up:.8,s:-1},{hands:[[-1,[.1,1.42,.27],[-.4,.85,.1],.3]],slant:.7,tilt:.06,s:-1}],
 mews:[{hands:[[-1,[.24,1.24,.36],[-.1,.6,.8],.5]],up:.4,s:-1},{hands:[[0,[.27,1.1,.32],[.25,.2,1],1.2]],slant:.5,tilt:.06},{hands:[[1,[.095,1.62,.2],[-.6,.75,-.3],.3]],slant:-.3,tilt:-.05,s:1}],
 ashcombe:[{hands:[[-1,[.08,1.2,.3],[.35,.93,.05],-.2]],up:.6,s:-1},{hands:[[1,[.26,1.0,.36],[.2,.25,1],1.2]],up:.7,slant:.4,s:1},{hands:[[-1,[.17,1.2,.3],[.5,.85,.1],-.2],[1,[.1,.92,.33],[-.8,.1,.4],.9]],slant:.7,tilt:.08,s:-1}],
 fotografin:[{hands:[[-1,[.3,1.18,.34],[.2,.25,1],1.1]],up:.6,s:-1},{hands:[[-1,[.09,1.54,.2],[-.5,.8,-.2],.4]],slant:.7,tilt:.07,s:-1},{hands:[[-1,[.2,1.3,.36],[-.1,.7,.7],.3]],slant:-.3,up:.3,s:-1}],
 student:[{hands:[[-1,[.24,1.3,.36],[-.05,.8,.6],.3]],up:.7,s:-1},{hands:[[-1,[.095,1.63,.19],[-.55,.8,-.25],.2]],tilt:.06,s:-1},{hands:[[0,[.28,1.12,.33],[.3,.2,1],1.2]],up:.8,slant:.4}],
 kutscher:[{hands:[[1,[.32,1.14,.34],[.3,.1,1],1.2]],up:.4,s:1},{hands:[[-1,[.34,1.16,.36],[.12,.85,.5],.2]],slant:-.5,s:-1},{hands:[[1,[.12,1.5,.24],[-.5,.8,-.1],.2]],tilt:.06,s:1}],
 wahrsagerin:[{hands:[[-1,[.22,1.18,.38],[.0,.15,1],1.5]],up:.5,s:-1},{hands:[[0,[.24,1.34,.34],[.1,.85,.5],.9]],up:.8,slant:-.3},{hands:[[1,[.13,1.52,.25],[-.3,.92,.1],.6]],slant:.4,tilt:-.08,s:1}],
 miriam:[{hands:[[-1,[.3,1.22,.4],[.12,.35,1],.5]],up:.4,smile:.3,s:-1},{hands:[[-1,[.45,1.33,.27],[.7,.45,.55],.3]],up:.7,tilt:-.07,s:-1},{hands:[[-1,[.12,1.17,.39],[-.55,.2,.85],.6]],slant:.5,tilt:.08,s:-1}],
 tobias:[{hands:[[1,[.34,1.12,.34],[.3,.08,1],1.2]],up:.5,s:1},{hands:[[1,[.42,1.26,.33],[.6,.2,.75],.2]],slant:-.5,s:1},{hands:[[1,[.115,1.475,.235],[-.6,.72,-.1],0]],slant:.7,tilt:-.08,s:1}],
 nate:[{hands:[[-1,[.3,1.16,.34],[.2,.15,1],1.3]],up:.8,slant:.5,s:-1},{hands:[[0,[.2,1.24,.32],[-.1,.5,.85],1.2]],up:.6,slant:.6},{hands:[[1,[.34,1.0,.36],[.25,-.35,.9],0]],slant:.4,tilt:.07,s:1}],
 rook_bare:[{hands:[[1,[.27,1.12,.35],[.1,-.25,.95],.4]],slant:.5,up:.4,s:1},{hands:[[1,[.08,1.19,.27],[-.65,.1,.45],.6]],slant:.9,tilt:.08,s:1},{hands:[[1,[.38,1.06,.3],[.45,-.35,.8],.3]],up:.7,s:1}],
 price_lamp:[{hands:[[-1,[.2,1.3,.38],[-.1,.35,1],0]],slant:-.6,s:-1},{hands:[[-1,[.4,1.17,.34],[.5,.12,.9],.9]],up:.5,s:-1},{hands:[[-1,[.1,1.5,.23],[-.6,.72,-.2],0]],slant:-.2,tilt:.05,s:-1}],
 hester_bed:[{hands:[[0,[.24,1.16,.36],[0,-1,.1],0]],slant:.3,tilt:.08},{hands:[[-1,[.24,1.2,.36],[0,-1,.1],0]],up:.6,s:-1},{hands:[[0,[.3,1.02,.24],[0,-1,.1],0]],up:.3,tilt:-.07}],
 // Case 4. The diva and the mask maker cannot speak: she writes, he shows with his hands.
 souffleur:[{hands:[[-1,[.05,1.31,.235],[-.8,.5,-.05],1.4]],slant:.7,tilt:.06,s:-1},{hands:[[-1,[.3,1.15,.34],[.2,.15,1],1.25]],up:.8,s:-1},{hands:[[-1,[.13,1.42,.3],[-.35,.85,.2],.3]],up:.5,slant:.4,tilt:-.05,s:-1}],
 diva:[{hands:[[-1,[-.04,.94,.31],[-.45,-.45,.75],.7]],slant:-.3,tilt:.05,s:-1},{hands:[[-1,[-.055,.97,.32],[-.45,-.45,.75],.7]],up:.4,s:-1},{hands:[[-1,[-.03,.92,.31],[-.45,-.45,.75],.7],[1,[.09,1.0,.36],[-.7,.2,.6],.2]],up:.7,slant:.3,s:1}],
 maskenmacher:[{hands:[[-1,[.24,1.24,.38],[.0,.2,1],.4],[1,[.27,1.12,.33],[.25,.1,1],1.25]],up:.4,s:-1},{hands:[[1,[.12,1.47,.235],[-.4,.85,-.1],0]],slant:.4,tilt:.05,s:1},{hands:[[0,[.3,1.2,.33],[.3,.35,.9],.9]],up:.8,s:-1}],
 uhrmacherin:[{hands:[[-1,[.16,1.29,.36],[-.15,.6,.8],0]],up:.5,smile:.3,s:-1},{hands:[[0,[.13,1.17,.36],[-.35,.1,.95],.2]],slant:-.5,s:1},{hands:[[1,[.32,1.14,.33],[.3,.1,1],1.25]],up:.7,smile:.4,tilt:-.05,s:1}],
 turmwaechter:[{hands:[[0,[.17,1.5,.25],[-.2,.9,-.4],.2]],slant:.6,up:.4},{hands:[[-1,[.36,1.08,.4],[.3,-.1,1],.9]],up:.6,s:-1},{hands:[[1,[.26,1.56,.42],[-.0,.95,.3],0]],up:.9,tilt:.06,s:1}],
 crabb:[{hands:[[-1,[.5,1.2,.3],[.7,.35,.6],1.2]],up:.8,s:-1},{hands:[[1,[.16,1.33,.24],[-.8,.35,.1],1.2]],slant:.3,tilt:-.06,s:1},{hands:[[1,[.46,1.42,.24],[.55,.8,.25],1.1]],up:.9,smile:.4,s:1}],
 lehrling:[{hands:[[-1,[.34,1.2,.3],[.3,.35,.9],1.2]],up:.8,s:-1},{hands:[[-1,[.12,1.45,.24],[-.35,.9,.1],.4]],up:.4,tilt:.07,s:-1},{hands:[[-1,[.4,1.38,.28],[.4,.75,.5],.4]],up:.9,smile:.5,s:-1}],
 gaswerker:[{hands:[[1,[.3,1.14,.34],[.25,.1,1],1.2]],up:.6,s:1},{hands:[[-1,[.2,1.02,.36],[-.1,-.7,.7],0]],slant:-.6,s:-1},{hands:[[-1,[.1,1.4,.27],[-.65,.65,-.05],.9]],slant:.4,tilt:.05,s:-1}],
 astronom:[{hands:[[-1,[.24,1.62,.34],[.0,.95,.3],0]],up:1,s:-1},{hands:[[0,[.3,1.2,.32],[.35,.4,.9],1.2]],up:.6,slant:.3},{hands:[[1,[.09,1.5,.24],[-.5,.8,-.1],0]],slant:-.5,tilt:-.06,s:1}],
 // Case 9. Bram needs three words a week and hardly any gesture. The demigod only opens his hands.
 bram:[{hands:[[1,[.3,1.1,.36],[.25,.05,1],1.2]],up:.3,s:1},{hands:[[-1,[.16,1.42,.3],[-.4,.85,.1],.4]],slant:.5,tilt:.05,s:-1},{hands:[[0,[.27,1.02,.36],[-.1,-.3,.9],.6]],slant:-.4}],
 starling:[{hands:[[1,[.24,1.5,.34],[.0,.95,.3],0]],up:1,s:1},{hands:[[-1,[.2,1.36,.42],[-.05,.9,.4],.3]],up:.6,slant:-.3,s:-1},{hands:[[1,[.32,1.15,.33],[.3,.2,1],1.2]],smile:.4,s:1}],
 halbgott:[{hands:[[0,[.42,1.2,.34],[.3,.3,.95],1.2]],up:.4},{hands:[[1,[.32,1.6,.36],[.05,.95,.3],1.2]],up:.7,s:1},{hands:[[-1,[.06,1.28,.34],[-.8,.5,.1],1.2]],slant:-.3,tilt:-.05,s:-1}],
 // The bounties. Harker keeps the pole, Vale sells while he breathes, Mag counts on her fingers.
 harker:[{hands:[[1,[.3,1.12,.33],[.3,.15,1],.6]],up:.6,s:1},{hands:[[1,[.12,1.42,.26],[-.6,.7,.0],.4]],slant:.5,tilt:.06,s:1},{hands:[[1,[.36,1.3,.3],[.3,.75,.6],.4]],up:.8,s:1}],
 vale:[{hands:[[-1,[.24,1.52,.38],[.0,.97,.15],.6],[1,[.42,1.2,.34],[.5,.25,.9],1.2]],up:.9,smile:.4,s:-1},{hands:[[1,[.08,1.26,.27],[-.8,.45,.0],1.3]],up:.5,slant:.5,tilt:.08,s:1},{hands:[[1,[.24,1.4,.4],[-.05,.85,.5],.3]],slant:-.3,up:.6,tilt:-.06,s:1}],
 ashdown:[{hands:[[-1,[.3,1.14,.34],[.3,.2,1],1.1]],up:.5,s:-1},{hands:[[-1,[.2,1.32,.38],[-.05,.6,.8],.4]],slant:-.5,s:-1},{hands:[[1,[.34,1.18,.34],[.35,.3,.9],1.2]],up:.7,smile:.5,tilt:.06,s:1}],
 // St. Brigid's. Miss Wren never raises her voice.
 molly:[{hands:[[-1,[.3,1.12,.33],[.25,.12,1],1.2]],up:.5,s:-1},{hands:[[-1,[.035,1.535,.215],[-.2,.95,-.1],.4]],slant:.3,tilt:.07,s:-1},{hands:[[-1,[.38,1.2,.32],[.55,.2,.8],.3]],up:.6,slant:.4,tilt:-.06,s:-1}],
 benji:[{hands:[[-1,[.1,1.62,.17],[-.6,.75,-.3],.4]],touch:'brow',slant:.5,tilt:.08,s:-1},{hands:[[0,[.26,1.08,.3],[.25,.15,1],1.2]],up:.7,slant:.3},{hands:[[1,[.12,1.36,.25],[-.7,.6,0],1.2]],tilt:-.08,s:1}],
 gouvernante:[{hands:[[-1,[.28,1.14,.34],[.2,.2,1],1.2]],up:.5,smile:.3,s:-1},{hands:[[-1,[.09,1.3,.25],[-.75,.6,-.02],1.2]],slant:.5,tilt:.08,s:-1},{hands:[[-1,[.2,1.02,.36],[.05,-.35,.95],.1]],up:.3,smile:.4,tilt:-.06,s:-1}],
 // Case 7. Edmund does not get up for anyone, Jasper shows what he plays.
 finch:[{hands:[[-1,[.105,1.42,.2],[-.6,.76,-.12],.5]],slant:.4,tilt:.06,s:-1},{hands:[[-1,[.31,1.13,.33],[.3,.15,1],1.2]],up:.9,s:-1},{hands:[[-1,[.17,1.33,.36],[-.1,.75,.6],.2]],up:.6,slant:.5,tilt:-.05,s:-1}],
 erbe:[{hands:[[-1,[.44,.98,.34],[.45,.2,.9],1.2]],up:.5,s:-1},{hands:[[-1,[.2,1.02,.42],[.0,.35,.95],.3]],slant:-.6,s:-1},{hands:[[-1,[.4,.9,.36],[.4,-.3,.85],.6]],up:.3,tilt:-.08,smile:.4,s:-1}],
 matrose:[{hands:[[-1,[.24,1.24,.38],[-.05,.35,.95],.2]],slant:-.3,s:-1},{hands:[[1,[.32,1.13,.33],[.3,.1,1],1.2]],up:.6,s:1},{hands:[[1,[.135,1.415,.235],[-.6,.76,-.1],.5]],slant:.3,tilt:-.06,s:1}],
 sufragette:[{hands:[[-1,[.2,1.3,.42],[.02,.6,.8],.9]],up:.4,slant:-.3,s:-1},{hands:[[-1,[.3,1.54,.3],[.1,.98,.12],.5]],slant:-.7,s:-1},{hands:[[-1,[.38,1.18,.36],[.45,.2,.85],1.1]],up:.8,s:-1}],
 rattenfaenger:[{hands:[[-1,[.015,1.475,.23],[.0,-.6,.8],0],[1,[.05,1.405,.3],[-.75,.5,.2],.6]],up:.6,slant:.3,s:1},{hands:[[1,[.34,1.16,.33],[.35,.2,.95],1.2]],up:.7,smile:.3,s:1},{hands:[[-1,[.3,1.2,.4],[.2,.55,.8],0]],slant:.5,tilt:.07,s:-1}],
 holt:[{hands:[[1,[.3,1.16,.33],[.25,.12,1],1.3]],up:.6,smile:.4,s:1},{hands:[[1,[.19,1.32,.36],[-.1,.5,1],0]],slant:-.4,s:1},{hands:[[1,[.17,1.05,.24],[-.85,-.1,.3],0]],smile:.3,s:1}]
};
// Nobody talks with the arms alone. A hand before the body takes its shoulder
// along, one held out opens the chest, a raised one straightens the back, one
// at the face draws the head to it, and two open hands lift the shoulders.
// And an empty hand that offers something shows its palm, not its back.
const offer=([side,to,fingers,roll=0])=>[side,to,fingers,roll,roll>.55&&to[1]>.95&&to[1]<1.36&&fingers[0]>-.12&&abs(fingers[1])<.6?-.95-.12*fingers[0]:roll];
const joined=a=>{
 if(!a.hands.length)return {turn:0,lean:0,lift:0,toward:0,close:0,...a};
 const [side,[x,y,z]]=a.hands[0],face=y>1.38&&z<.31&&x<.2,both=!side||a.hands.length>1;
 return {turn:both?0:-side*.85*(.27-x),lean:face?.05:y>1.45?-.06:.03+.35*(z-.3),lift:both?.06:y>1.45?.035:.015,toward:face&&!both?-side*.055:0,close:x<.2&&z<.31?1:0,touch:face&&!both?y>1.565?'temple':y>1.5?'cheek':'chin':null,...a,hands:a.hands.map(offer)};
};
// Gestures anybody with a free hand knows, on the side they use.
const common=s=>[{hands:[[s,[.38,1.27,.29],[.6,.5,.55],.7]],up:.5,s},{hands:[[s,[.19,1.21,.41],[-.06,.28,1],.15]],slant:-.2,s},{hands:[[s,[.06,1.29,.255],[-.78,.56,-.04],1.3]],slant:.5,tilt:-s*.05,s}],
 wide={hands:[[0,[.37,1.2,.29],[.62,.32,.7],1.35]],up:1,tilt:.07};
const bare={marlowe:1,greta:1,kit:1,ivy:1,anselm:1,pimm:1,pip:1,barnaby:2,elias:2,price:2,halloway:2,fenwick:1,brannock:2,oda_vey:1,waescherin:1,kaminkehrer:2,mews:2,fotografin:1,student:2,nate:2,souffleur:1,maskenmacher:2,lehrling:1,gaswerker:1,astronom:2,bram:2,starling:1,vale:1,ashdown:1,schmuggler:2,molly:1,benji:2,gouvernante:1,finch:1,matrose:1,sufragette:1,holt:1,orrin:1,enoch:2,anyone:2};
const speaking=(id,own)=>{
 const k=talks[id]?id:talks[own]?own:'anyone',s=talks[k].find(a=>a.hands[0][0])?.hands[0][0]||-1,more=bare[k]?common(s):[],list=[...talks[k]];
 // Not the one they already have.
 for(const a of more)if(!talks[k].some(o=>o.hands.some(h=>h[1].every((v,i)=>abs(v-a.hands[0][1][i])<.075))))list.push(a);
 if(bare[k]>1)list.push(wide);return list.map(joined);
};
// Small habits while nobody speaks: a hand to the own face, a look at what the
// hands hold. dip: how far the head goes down. Most take theirs from the list above.
const habits={marlowe:{hands:[],dip:.24},pimm:{hands:[],dip:.26,up:.3},greta:{hands:[],dip:.2,tilt:.09},pip:{hands:[],dip:.2},kit:talks.kit[2],holt:talks.holt[2],
 uhrmacherin:{hands:[],dip:.22,smile:.2},agnes:{hands:[],dip:.14,tilt:.1},hester:{hands:[],dip:.1,tilt:-.1},hester_awake:{hands:[],dip:.16,tilt:.08},miriam:{hands:[],tilt:-.1,up:.3,smile:.3},crabb:{hands:[],tilt:.1,up:.6},rook_bare:talks.rook_bare[1]};
const touching=a=>a.hands.some(h=>h[1][0]<.2&&h[1][2]<.29&&h[1][1]>1.28);
// Where free hands rest while standing: place, finger direction, turn, by side.
const rests={
 fenwick:{1:[[.125,1.205,.215],[-.5,.72,-.12],.35]},
 lilian_echo:{1:[[.075,.885,.33],[-.7,-.2,.6],.9],[-1]:[[.06,.95,.33],[-.65,-.35,.6],.5]},
 oda_vey:{1:[[.03,1.2,.25],[-.85,.35,.05],1.3],[-1]:[[.0,1.17,.262],[-.85,.3,.05],1.3]},
 nachtwaechter:{1:[[.27,1.3,.37],[.08,.5,.85],.2],[-1]:[[.13,1.09,.27],[-.6,-.1,.5],.8]},
 kind_streuner:{1:[[.16,1.2,.3],[-.12,.95,.3],.3]},
 kuenstler:{1:[[.075,1.17,.235],[-.96,.14,-.06],1.45],[-1]:[[.2,1.16,.32],[-.15,.72,.6],.3]},
 ashcombe:{1:[[.07,.86,.32],[-.75,-.1,.6],.8],[-1]:[[.19,1.02,.28],[.42,.9,.12],-.2]},
 fotografin:{1:[[.085,1.1,.27],[-.92,.05,.12],1.3]},
 mews:{1:[[.07,1.02,.255],[-.9,-.2,.2],1.2],[-1]:[[.09,1.0,.265],[-.9,-.2,.2],1.2]},
 student:{1:[[.2,1.24,.21],[-.55,.8,-.1],.5]},
 kutscher:{[-1]:[[.3,1.0,.26],[.1,.9,.38],.2],1:[[.215,1.0,.19],[-.6,-.75,.15],.7]},
 wahrsagerin:{1:[[.03,1.13,.285],[-.9,.1,.1],1.35],[-1]:[[.0,1.1,.295],[-.9,.1,.1],1.35]},
 miriam:{1:[[.075,1.17,.235],[-.96,.14,-.06],1.45]},
 tobias:{[-1]:[[.17,1.33,.215],[-.42,.84,-.14],-.4]},
 enoch:{1:[[.03,1.02,.265],[-.88,-.05,.2],1.25],[-1]:[[.02,.98,.275],[-.9,-.05,.2],1.2]},
 nate:{1:[[.015,1.165,.272],[-.92,.24,-.02],1.45],[-1]:[[-.01,1.262,.288],[-.88,.38,.06],1.45]},
 rook_bare:{1:[[.13,1.05,.265],[-.42,-.72,.42],.5]},
 zealot_a:{1:[[.0,1.06,.25],[-.85,.35,.1],1.3]},
 zealot_b:{1:[[.015,1.215,.225],[-.85,.45,-.1],1.4]},
 price_lamp:{1:[[.3,1.51,.36],[.12,.62,.75],.2]},
 souffleur:{1:[[.075,1.17,.235],[-.96,.14,-.06],1.45],[-1]:[[.1,1.13,.235],[-.85,.2,.1],1.4]},
 diva:{1:[[.085,.875,.31],[-.75,-.05,.6],.35],[-1]:[[.05,.885,.29],[-.45,-.6,.65],.6]},
 maskenmacher:{1:[[.16,1.04,.245],[-.75,-.45,.2],.6],[-1]:[[.2,1.09,.26],[-.35,-.45,.7],.4]},
 uhrmacherin:{1:[[.02,1.1,.265],[-.9,-.1,.1],1.3],[-1]:[[.0,1.07,.275],[-.9,-.1,.1],1.3]},
 turmwaechter:{1:[[.3,.8,.12],[-.02,-1,.2],.1],[-1]:[[.3,.8,.1],[-.02,-1,.2],.1]},
 gaswerker:{1:[[.215,1.0,.175],[-.6,-.75,.15],.7],[-1]:[[.215,1.0,.175],[-.6,-.75,.15],.7]},
 astronom:{1:[[.15,1.21,.24],[-.8,.4,.0],1.3]},
 starling:{1:[[.15,1.21,.24],[-.8,.4,.0],1.3],[-1]:[[.27,1.02,.3],[-.02,.8,.55],.3]},
 bram:{1:[[.05,1.03,.345],[-.92,-.12,.15],1.3],[-1]:[[.03,.99,.36],[-.92,-.1,.15],1.3]},
 harker:{[-1]:[[.3,.955,.24],[.02,1,.05],.3],1:[[.215,1.0,.19],[-.6,-.75,.15],.7]},
 vale:{[-1]:[[.24,1.2,.33],[-.02,.96,.22],.7],1:[[.3,1.02,.3],[.1,.0,1],1.1]},
 ashdown:{1:[[.24,1.03,.08],[-.62,-.7,.15],.6],[-1]:[[.27,.98,.16],[-.2,-.85,.35],.5]},
 schmuggler:{1:[[.235,1.0,.17],[-.45,-.85,.15],.6],[-1]:[[.235,1.0,.17],[-.45,-.85,.15],.6]},
 schmuggler_b:{1:[[.075,1.17,.245],[-.96,.14,-.06],1.45],[-1]:[[.1,1.13,.255],[-.85,.2,.1],1.4]},
 halbgott:{1:[[.36,1.02,.24],[.12,-.35,.95],1.1],[-1]:[[.36,1.02,.24],[.12,-.35,.95],1.1]},
 molly:{1:[[.105,1.145,.275],[-.85,.3,.02],1.35],[-1]:[[.02,1.06,.285],[-.88,.12,.06],1.3]},
 benji:{1:[[.2,1.02,.2],[-.7,-.5,.1],.8]},
 gouvernante:{1:[[.075,1.17,.235],[-.96,.14,-.06],1.45],[-1]:[[.075,1.0,.27],[-.9,-.12,.2],1.25]},
 finch:{1:[[.075,1.15,.245],[-.96,.14,-.06],1.45],[-1]:[[.03,1.21,.27],[-.75,.55,.05],.9]},
 erbe:{[-1]:[[.35,.725,.23],[-.05,-.3,.95],.35]},
 matrose:{1:[[.262,.99,.165],[-.28,-.93,.12],1.25],[-1]:[[.14,1.1,.29],[-.6,.25,.7],.3]},
 sufragette:{1:[[.075,1.17,.235],[-.96,.14,-.06],1.45],[-1]:[[.25,1.12,.34],[.1,.4,.9],1.1]},
 rattenfaenger:{[-1]:[[.12,1.16,.27],[-.62,.75,.12],.2],1:[[.24,1.02,.17],[-.45,-.85,.2],.5]}
};
// The choir carries its candles upright. Other weapons hang.
const carries={chorwaechter:[-.33,1.06,.28,-.3,1,.12],crabb:[-.3,.93,.2,-.22,-.62,.75],zealot_a:[-.235,1.1,.31,.02,1,.13],zealot_b:[-.215,1.12,.3,.02,1,.12]};
// Blows of case 3 as key poses: from, to (progress), grip and direction as in
// `attacks`, and how far the shoulders turn. All land between .52 and .68.
const above=[[0,.35,[-.16,1.88,.06,.04,.72,-.68],-.2],[.36,.58,[-.13,1.43,.58,.1,-.2,.97],.28],[.58,.8,[-.07,1.0,.48,.12,-.86,.4],.34]];
const right=[[0,.35,[-.66,1.41,-.15,-.86,.32,-.42],-.78],[.345,.585,[-.19,1.28,.6,.26,.03,.96],.5],[.585,.8,[.24,1.24,.36,.95,-.04,-.16],.86]];
const left=[[0,.35,[.2,1.36,.2,.86,.4,-.3],.72],[.345,.585,[-.16,1.29,.61,-.02,.0,1],-.12],[.585,.8,[-.58,1.2,.32,-.95,.02,.24],-.6]];
const choir={attack:[right],chorus:[left,right,above],
 // Up early, held, a last lift as the only warning, then down.
 delay:[[[0,.14,[-.1,1.86,.13,.03,.86,-.5],-.12],[.34,.45,[-.1,1.93,.03,.03,.64,-.77],-.2],[.452,.575,[-.1,1.43,.6,.06,-.18,.98],.26],[.575,.76,[-.06,.98,.5,.08,-.88,.42],.34]]]};
const watch={attack:[[[0,.35,[-.46,1.7,.02,-.62,.68,-.4],-.64],[.342,.58,[-.19,1.39,.58,.19,-.2,.96],.42],[.58,.8,[.17,1.08,.4,.84,-.4,.05],.84]],left,above],
 feint:[[[0,.1,[-.55,1.6,.0,-.7,.62,-.35],-.6],[.1,.17,[-.32,1.42,.43,-.3,.35,.88],.05],[.24,.4,[.22,1.5,.14,.72,.62,-.32],.78],[.415,.58,[-.16,1.3,.61,-.02,.0,1],-.12],[.58,.8,[-.58,1.2,.32,-.95,.02,.24],-.6]]]};
// Crabb fences: the point leads, the other arm keeps the balance. The grand
// entrance starts with a bow and a flourish. ahead: how the body goes with it,
// like the third list of Felix's poses.
const fence={attack:[[[0,.34,[-.42,1.27,-.04,.12,.05,1],-.72],[.345,.55,[-.12,1.3,.7,.05,.02,1],.52],[.61,.82,[-.28,1.2,.42,.05,.2,1],.12]],
  [[0,.34,[-.3,1.53,.13,.12,-.32,1],-.4],[.345,.55,[-.2,1.17,.7,.12,.06,1],.2],[.61,.82,[-.32,1.14,.42,.05,.25,1],.05]]],
 finale:[[[0,.17,[-.62,.98,.14,-.93,-.3,.2],-.3],[.27,.36,[-.38,1.78,.12,.1,.98,.1],-.35],[.34,.43,[-.12,1.92,.02,.86,.42,-.3],-.1],[.42,.505,[-.44,1.44,-.1,.06,-.04,1],-.8],[.51,.57,[-.1,1.27,.72,.04,.02,1],.56],[.64,.84,[-.28,1.12,.44,.0,.05,1],.15]]]};
const ahead={crabb:{attack:[[[0],[.36,[-.03,-.04,0,0,-.07,0]],[.54,[-.1,.16,0,-.12,.2,0]],[.68,[-.09,.14,0,-.1,.18,0]],[1]],[[0],[.36,[-.01,-.02,0,0,-.05,0]],[.54,[-.13,.22,0,-.18,.2,0]],[.68,[-.12,.2,0,-.16,.18,0]],[1]]],
 finale:[[[0],[.13,[-.05,.72,0,.3,-.06,0]],[.25,[-.06,.8,0,.34,-.06,0]],[.36,[.02,-.12,0,-.16,-.02,.03]],[.5,[-.05,-.1,0,0,-.1,0]],[.565,[-.17,.24,0,-.2,.26,0]],[.72,[-.16,.22,0,-.18,.24,0]],[1]]]}};
const course=Array(6);
const second=(k,n)=>k[1]?.[n],going=(keys,F)=>along(keys,F,6,second,course);
const poised={attack:[[],[]],voices:[[],[],[],[]],toll:[[]]};
const exposed={attack:[[],[]],voices:[[],[],[],[]],delay:[[]]},drill={attack:[right,above],delay:choir.delay};
const falling={attack:[[],[]],voices:[[],[],[],[],[]],burn:[[],[],[]],harvest:[[]],toll:[[]]};
const moves={...craftMoves,starling:falling,halbgott:falling,miriam:poised,miriam_bell:poised,gouvernante:poised,mews:exposed,fotografin:exposed,offizier:drill,chorwaechter:choir,crabb:fence,zealot_a:choir,zealot_b:choir,rook_bare:watch,souffleur:{aria:[[],[]],whisper:[[]]}};
// Felix fights with his voice and both hands. Key poses over the progress: right
// hand, left hand (place, fingers, turn), then how far he stands higher, bends,
// turns, tips his head, moves ahead, and stands on his toes. An eighth number
// ties a hand to the chest instead of the ground.
const fists={
 ready:[[0,[-.2,1.17,.34,.12,.35,.95,.9],[.25,1.25,.34,.02,.2,1,1.25],[0,.03,0,0,0,0]]],
 hurt:[[0,[-.1,1.43,.36,.3,.85,.3,0],[.36,1.24,.2,.2,.2,1,1.25],[-.03,-.05,-.2,.1,-.05,0]]],
 aria:[
  [[0,,,,],[.3,[-.06,1.26,.3,.8,.4,.1,1.4],[.3,1.22,.26,.1,.2,1,1.25],[-.05,-.05,-.42,-.06,-.04,0]],[.49,[-.2,1.3,.27,.65,.65,.15,1.2],[.32,1.24,.22,.1,.2,1,1.25],[-.06,-.1,-.6,-.1,-.06,.015]],[.56,[-.1,1.22,.86,.0,.5,.9,0],[.36,1.18,.1,.2,.1,1,1.25],[-.03,.2,.42,-.1,.12,0]],[.7,[-.08,1.18,.84,.05,.3,.95,0],[.36,1.16,.1,.2,.1,1,1.25],[-.04,.22,.46,-.06,.12,0]],[1,,,,]],
  [[0,[-.08,1.18,.84,.05,.3,.95,0],[.36,1.16,.1,.2,.1,1,1.25],[-.04,.22,.46,-.06,.12,0]],[.34,[-.3,1.2,.3,.05,.3,.95,.6],[.05,1.33,.27,-.6,.45,.45,1.25],[-.06,-.05,.5,-.06,0,0]],[.49,[-.34,1.18,.22,.0,.2,.95,.6],[.13,1.38,.18,-.5,.6,.45,1.25],[-.06,-.1,.62,-.1,-.05,.015]],[.56,[-.38,1.15,.08,-.1,.1,1,.6],[.1,1.24,.86,0,.35,.95,1],[-.03,.2,-.42,-.1,.12,0]],[.7,[-.36,1.13,.1,-.1,.1,1,.6],[.1,1.2,.84,0,.3,.95,1.05],[-.04,.22,-.46,-.06,.12,0]],[1,,,,]]],
 choir:[
  [[0,,,,],[.32,[-.04,1.14,.4,.85,.45,.05,1.35],[.08,1.18,.43,-.6,.45,.5,1.25],[-.1,.3,0,.22,-.02,0]],[.49,[-.02,1.07,.42,.85,.45,.05,1.35],[.06,1.12,.45,-.6,.45,.5,1.25],[-.14,.4,0,.3,-.03,0]],[.56,[-.6,1.52,.14,-.75,.6,.2,.6],[.6,1.54,.14,.7,.45,.4,1.1],[.0,-.24,0,-.3,.03,.03]],[.7,[-.6,1.48,.16,-.75,.5,.25,.6],[.6,1.5,.16,.7,.4,.45,1.1],[-.01,-.18,0,-.24,.02,.01]],[1,,,,]],
  [[0,[-.6,1.48,.16,-.75,.5,.25,.6],[.6,1.5,.16,.7,.4,.45,1.1],[-.01,-.18,0,-.24,.02,.01]],[.34,[-.4,1.34,.3,-.35,.55,.6,.7],[.42,1.36,.3,.3,.4,.8,1.15],[-.11,.2,.0,.2,-.02,0]],[.55,[-.62,1.6,.1,-.72,.7,.15,.5],[.62,1.6,.12,.7,.5,.4,1.05],[.01,-.22,.24,-.28,.03,.03]],[.7,[-.6,1.5,.16,-.75,.5,.25,.6],[.6,1.52,.16,.7,.4,.45,1.1],[-.01,-.17,.18,-.22,.02,.01]],[1,,,,]]],
 high:[[[0,,,,],[.13,[-.06,1.31,.23,.85,.45,.05,1.35],[.18,1.76,.26,-.05,.25,1,1.25],[-.02,-.1,.1,-.3,0,.03]],[.24,[-.04,1.32,.21,.85,.45,.0,1.35],[.17,2.0,.16,-.1,.2,1,1.25],[.02,-.2,.12,-.5,.02,.075]],[.42,[-.04,1.33,.2,.85,.5,.0,1.35],[.16,2.03,.13,-.1,.2,1,1.25],[.02,-.24,.12,-.56,.02,.09]],[.5,[-.05,1.32,.18,.85,.5,.0,1.35],[.16,2.05,.05,-.1,.2,1,1.25],[.02,-.3,.14,-.62,-.03,.1]],[.565,[-.42,1.24,.2,-.55,-.2,.8,.5],[.3,1.62,.42,.1,.3,1,1.2],[-.09,.34,-.06,-.42,.14,0]],[.72,[-.44,1.22,.22,-.55,-.2,.8,.5],[.31,1.56,.42,.1,.3,1,1.2],[-.1,.36,-.06,-.4,.14,0]],[1,,,,]]],
 whisper:[[[0,,,,],[.3,[-.19,1.18,.45,.2,.93,.2,.4],[.34,1.05,.16,.15,.15,1,1.25],[-.22,.4,-.12,-.16,-.04,0]],[.49,[-.2,1.11,.42,.2,.93,.2,.4],[.36,1.02,.1,.15,.15,1,1.25],[-.27,.44,-.18,-.2,-.09,0]],[.56,[-.17,1.08,.86,.12,.75,.65,.3],[.38,1.02,.0,.2,.1,1,1.25],[-.2,.5,.24,-.34,.26,0]],[.7,[-.17,1.08,.84,.12,.75,.65,.3],[.38,1.02,.0,.2,.1,1,1.25],[-.2,.48,.24,-.32,.26,0]],[1,,,,]]],
 open:[[[0,,,,],[.12,[-.15,1.66,.03,.4,.9,-.15,.2,1],[.15,1.66,.03,-.4,.9,-.15,.2,1],[-.13,.44,0,.3,-.02,0]],[.86,[-.15,1.66,.03,.4,.9,-.15,.2,1],[.15,1.66,.03,-.4,.9,-.15,.2,1],[-.15,.5,0,.34,-.02,0]],[1,,,,]]],
 down:[[[0,,,,],[.35,[-.3,.95,.3,-.1,-.5,.8,.4],[.3,.98,.34,.1,-.1,1,.9],[0,.15,0,.1,0,0]],[.75,[-.15,.63,.27,.35,-.65,.6,.4],[.17,.6,.28,-.3,-.6,.7,.4],[-.06,.22,.05,.25,0,0]],[1,[-.13,.6,.25,.45,-.65,.55,.4],[.15,.57,.27,-.4,-.6,.65,.4],[-.1,.3,.08,.3,-.02,0]]]]
};
fists.ready=[fists.ready];fists.hurt=[fists.hurt];
// Miriam conducts: the baton in the right hand, the left one open. In the bell
// she sinks into the bronze when she is beaten.
const beat0=[[-.1,1.23,.8,.05,-.1,1,.4],[.44,1.12,-.02,.5,-.2,.6,1],[-.05,.2,.4,-.1,.14,0]],beat1=[[-.2,1.12,.8,-.06,.02,1,.4],[.42,1.3,.0,.5,.3,.5,1],[-.06,.22,.12,-.12,.14,0]];
const voice0=[[-.4,1.3,.05,-.2,.7,.4,.4],[.06,1.3,.76,-.1,.75,.65,.2],[-.02,.14,-.42,-.08,.1,0]],voice1=[[-.06,1.26,.8,.08,-.1,1,.4],[.4,1.25,.06,.4,.5,.5,.6],[-.04,.16,.4,-.08,.12,0]],voice2=[[-.42,1.45,.04,-.3,.85,.1,.4],[.0,1.1,.74,-.2,.55,.8,.3],[-.06,.22,-.44,-.1,.12,0]],voice3=[[-.12,1.05,.74,.05,-.5,.85,.4],[.6,1.5,.12,.75,.55,.2,.5],[-.09,.3,.3,-.05,.14,0]];
const rocking=s=>[[.1+.05*s,1.03-.025*s,.3,.86,.3,.3,1.1],[.02+.05*s,1.13+.025*s,.3,-.9,.28,.2,1.5],[-.02,.1,.3*s,.26,0,0]],raised=[[-.2,2.0,.14,.16,1,.0,.4],[.2,2.0,.14,-.16,1,.0,.3],[.03,-.2,0,-.4,-.02,.06]],fallen5=[[-.32,.98,.46,-.05,-.75,.65,.4],[.32,.98,.46,.05,-.75,.65,.3],[-.13,.42,0,.3,.06,0]];
const batons={
 ready:[[[0,[-.24,1.2,.36,.12,.5,.85,.4],[.33,1.12,.32,.15,.25,1,.8],[0,.02,0,0,0,0]]]],
 hurt:[[[0,[-.34,1.1,.28,-.3,.1,.9,.4],[.1,1.38,.31,-.5,.8,.2,1.2],[-.03,-.06,-.2,.1,-.05,0]]]],
 attack:[[[0],[.33,[-.44,1.62,.05,-.12,.85,-.35,.4],[.24,1.24,.42,-.1,.5,.9,.8],[.01,-.06,-.42,-.06,-.04,.01]],[.48,[-.46,1.66,-.02,-.12,.75,-.5,.4],[.22,1.26,.43,-.1,.5,.9,.8],[.01,-.1,-.5,-.08,-.06,.015]],[.56,...beat0],[.7,...beat0],[1]],
  [[0,...beat0],[.34,[.06,1.5,.34,-.35,.8,.3,.4],[.45,1.15,.1,.4,.1,.8,.9],[0,-.04,.42,-.06,-.03,.01]],[.48,[.08,1.54,.32,-.45,.8,.15,.4],[.46,1.15,.06,.4,.1,.8,.9],[0,-.07,.5,-.08,-.05,.015]],[.56,...beat1],[.7,...beat1],[1]]],
 voices:[[[0],[.4,[-.3,1.24,.3,.0,.6,.7,.4],[.3,1.42,.14,-.2,1,.1,.6],[0,-.06,.34,-.06,-.04,0]],[.56,...voice0],[.7,...voice0],[1]],[[0,...voice0],[.4,[-.42,1.5,.02,-.1,.85,.1,.4],[.2,1.3,.4,.1,.7,.6,.4],[0,-.05,-.36,-.06,-.04,0]],[.56,...voice1],[.7,...voice1],[1]],[[0,...voice1],[.4,[-.32,1.32,.26,-.1,.8,.5,.4],[.34,1.3,.1,0,1,.2,.6],[0,-.05,.36,-.06,-.04,0]],[.56,...voice2],[.7,...voice2],[1]],[[0,...voice2],[.4,[-.24,1.82,.06,-.05,.9,-.3,.4],[.2,1.5,.36,-.1,.9,.3,.4],[.02,-.14,-.1,-.2,-.05,.03]],[.56,...voice3],[.7,...voice3],[1]]],
 song:[[[0],[.12,...rocking(1)],[.27,...rocking(-1)],[.42,...rocking(1)],[.57,...rocking(-1)],[.72,...rocking(1)],[.88,...rocking(0)],[1]]],
 toll:[[[0],[.2,[-.52,1.28,.26,-.5,.35,.7,.4],[.52,1.28,.26,.5,.35,.7,.3],[-.02,.05,0,.05,0,0]],[.45,...raised],[.5,[-.19,2.04,.08,.12,1,-.1,.4],[.19,2.04,.08,-.12,1,-.1,.3],[.04,-.25,0,-.46,-.04,.07]],[.565,...fallen5],[.74,...fallen5],[1]]],
 mask:[[[0],[.26,[-.3,1.08,.26,.0,.3,1,.4],[.1,1.78,.23,-.42,.9,.05,1.5,.9],[-.01,.06,0,.1,0,0]],[.6,[-.3,1.06,.26,.0,.3,1,.4],[.07,1.5,.26,-.5,.8,.1,1.5,.9],[-.01,.02,-.1,-.06,0,0]],[.8,[-.3,1.1,.28,.0,.4,1,.4],[.36,1.34,.34,.3,.7,.6,.6],[0,-.06,-.12,-.12,0,0]],[1]]],
 open:[[[0],[.14,[-.3,.98,.36,-.1,-.4,.8,.4],[.1,1.44,.28,-.5,.8,.1,1.2,1],[-.1,.4,0,.28,0,0]],[.86,[-.3,.96,.36,-.1,-.4,.8,.4],[.1,1.42,.28,-.5,.8,.1,1.2,1],[-.12,.44,0,.32,0,0]],[1]]],
 down:fists.down
};
const bellpoem={...batons,down:[[[0],[.4,[-.3,1.0,.3,-.1,-.4,.8,.4],[.3,1.0,.34,.1,-.2,1,.9],[0,.2,0,.15,0,0]],[1,[-.27,.86,.36,-.1,-.6,.6,.4],[.25,.86,.38,-.1,-.6,.7,.5],[-.02,.62,.12,.45,.05,0]]]]};
// Lucan and the plates: a tripod leg for a cane, shadows flung from both open
// hands, a pan of flash powder over his head, a coat that is not his.
const thrust6=[[-.16,1.29,.76,.08,.05,1,.4],[.38,1.08,-.06,.3,-.5,.6,.8],[-.06,.2,.44,-.1,.15,0]],sweep6=[[.02,1.2,.7,.62,-.05,.85,.4],[.44,1.2,-.05,.6,-.1,.5,.8],[-.07,.16,.58,-.06,.13,0]];
const fling=s=>s<0?[[-.1,1.27,.8,.05,.35,1,1.2],[.42,1.2,-.02,.4,-.1,.8,.8],[-.05,.18,.44,-.1,.12,0]]:[[-.42,1.2,-.02,-.4,-.1,.8,.6],[.1,1.27,.8,-.05,.35,1,1.2],[-.05,.18,-.44,-.1,.12,0]];
const draw6=s=>s<0?[[-.5,1.36,-.1,-.5,.5,-.3,.9],[.22,1.24,.42,.0,.5,.9,.8],[-.03,-.05,-.5,-.03,-.06,.01]]:[[-.22,1.24,.42,.0,.5,.9,.6],[.5,1.36,-.1,.5,.5,-.3,.9],[-.03,-.05,.5,-.03,-.06,.01]];
const plates={
 ready:[[[0,[-.27,1.13,.33,-.1,.55,.8,.4],[.31,1.16,.3,.0,.45,.9,.8],[-.02,.05,-.1,.04,0,0]]]],
 hurt:[[[0,[-.36,1.05,.26,-.3,.1,.9,.4],[.1,1.42,.3,-.5,.8,.2,1.2],[-.03,-.08,-.2,.1,-.05,0]]]],
 attack:[[[0],[.33,[-.5,1.3,-.08,-.1,.12,1,.4],[.24,1.24,.44,-.1,.4,.9,.8],[-.04,-.04,-.58,-.02,-.06,.01]],[.48,[-.5,1.31,-.14,-.08,.1,1,.4],[.22,1.24,.46,-.1,.4,.9,.8],[-.05,-.07,-.68,-.02,-.08,.015]],[.56,...thrust6],[.7,...thrust6],[1]],
  [[0],[.33,[-.56,1.42,-.02,-.75,.55,-.35,.4],[.26,1.22,.4,-.1,.5,.9,.8],[-.02,-.05,-.62,-.04,-.05,.01]],[.48,[-.58,1.45,-.08,-.75,.5,-.5,.4],[.24,1.22,.42,-.1,.5,.9,.8],[-.02,-.08,-.72,-.04,-.07,.015]],[.56,...sweep6],[.66,...sweep6],[.78,[.3,1.12,.46,.95,-.1,.3,.4],[.44,1.12,-.05,.6,-.1,.5,.8],[-.08,.12,.76,0,.09,0]],[1]]],
 voices:[-1,1,-1,1].map((s,n)=>[[0,...(n?fling(-s):[])],[.42,...draw6(s)],[.56,...fling(s)],[.7,...fling(s)],[1]]),
 // The pan goes up early. He turns his face away before it goes off.
 flash:[[[0],[.24,[-.26,1.05,.24,-.2,-.1,1,.4],[.2,1.78,.22,-.05,1,.12,.2],[0,-.06,.1,-.12,0,.01]],[.46,[-.24,1.2,.3,-.1,.6,.7,.4],[.19,1.95,.2,-.04,1,.1,.2],[.015,-.1,.16,-.1,-.02,.03]],[.52,[.04,1.62,.27,.9,.4,.1,1.1],[.19,1.97,.24,-.04,1,.16,.2],[-.02,.02,.3,.14,-.03,.02]],[.7,[.04,1.6,.27,.9,.4,.1,1.1],[.2,1.9,.24,-.04,1,.14,.2],[-.03,.06,.3,.18,-.03,0]],[1]]],
 mask:[[[0],[.26,[-.42,.98,-.06,-.3,-.5,-.6,.6],[.42,.98,-.06,.3,-.5,-.6,.6],[-.05,.18,0,.2,-.02,0]],[.52,[-.32,1.64,-.02,.35,.8,-.2,.6],[.32,1.64,-.02,-.35,.8,-.2,.6],[.01,-.14,0,-.26,0,.02]],[.76,[-.06,1.32,.25,.85,.35,.1,1.4,.8],[.06,1.28,.27,-.85,.35,.1,1.4,.8],[-.04,.16,0,.24,0,0]],[1]]],
 // Up early, held, a last lift as the only warning, then down.
 delay:[[[0],[.15,[-.18,1.86,.08,.05,.85,-.5,.4],[.12,1.8,.1,-.2,.95,-.2,.6],[.0,-.12,-.06,-.2,-.02,.015]],[.34,[-.18,1.9,.04,.05,.75,-.65,.4],[.12,1.84,.08,-.2,.95,-.25,.6],[.005,-.15,-.08,-.24,-.03,.02]],[.45,[-.18,1.98,-.02,.05,.55,-.85,.4],[.12,1.92,.04,-.2,.9,-.35,.6],[.03,-.28,-.1,-.36,-.08,.05]],[.565,[-.12,1.2,.74,.05,-.2,1,.4],[.12,1.06,.6,-.2,-.2,1,.6],[-.12,.42,.08,-.2,.17,0]],[.72,[-.12,.96,.68,.05,-.6,.8,.4],[.14,.9,.56,-.2,-.4,.9,.6],[-.2,.56,.08,-.04,.17,0]],[1]]],
 open:batons.open,down:fists.down
};
// For what takes both hands the weapon is put away.
const emptied=(action,n,F)=>!['voices','flash','mask','song','toll'].includes(action)?0:min(action==='voices'&&n?1:ramp(0,.15,F),action==='voices'&&n<3?1:1-ramp(.85,1,F));
Object.assign(fists,dazed.fists);Object.assign(batons,dazed.batons);Object.assign(bellpoem,dazed.batons);Object.assign(plates,structuredClone(dazed.batons));for(const set of [shearing,lensing,stellar,...Object.values(craftScores)])Object.assign(set,structuredClone(dazed.batons));
const scores={...craftScores,conductor:batons,plates,shears:shearing,lens:lensing,stars:stellar};
fists.down=falls.fists;for(const k in scores)if(falls[k])scores[k].down=falls[k];
const scoreOf=p=>p.bell?bellpoem:scores[p.duet]||fists;
for(const set of [fists,batons,bellpoem,plates,shearing,lensing,stellar,...Object.values(craftScores)])for(const parts of Object.values(set))for(const keys of parts)for(const k of keys)if(!k[1])k.splice(1,3,...set.ready[0][0].slice(1));
const played=[Array(8),Array(8),Array(6)],plucks=[1,2,3].map(n=>(k,e)=>k[n]?.[e]);
function perform(fists,action,variant,F){
 const parts=fists[action]||fists.ready,keys=parts[min(abs(variant),parts.length-1)];
 for(let n=0;n<3;n++)along(keys,F,played[n].length,plucks[n],played[n]);
 return played;
}
const lowered=[-.42,.98,.24,-.5,.3,.8],ward=[-.2,1.315,.41,.96,.2,.12],spent=[-.34,.79,.34,-.12,-.98,.16],beaten={rapier:[-.36,.6,.33,-.62,-.5,.6],1:[-.3,.63,.37,-.05,-1,.1],2:[-.34,.5,.33,-.2,-.5,.84]};
const sample=(values,other,t)=>{for(let i=0;i<6;i++)values[i]=mix(values[i],other[i],t)};
function rig(c,p,b,mesh,id){
 const foe=trained(id),spark=candlelit(id)?fighter(mesh,b.flames[0]):foe&&mesh.material.userData.flash?{flash:mesh.material.userData.flash,glow:{value:0}}:null;
 const poise=standing(id),staggering=max(0,stagger(id)),ward0=foe&&poise.guard||guard;
 const phase=(Object.keys(sets).indexOf(id)+1)*1.972,arts=moves[id],hold=carries[id]||rest,resting=rests[id]||{};
 const xform=new T.Group();
 xform.name='Kettlegate · '+p.id;
 xform.add(mesh);
 const shoulder=(p.bulk??1)*(p.lady?.815:p.kid?.797:.896);
 mesh.scale.set(shoulder*p.stature,p.stature,p.stature);
 const factor=(p.warden?1.014:p.kid?1.148:p.lady?1.057:1.074)*(p.young||1);
 b.head.position.y+=p.lady?-.006:p.kid?-.012:p.belly?-.008:.0;
 b.head.scale.set(factor/shoulder,factor,factor);
 const lantern=p.hero||p.lamp?new T.Object3D():null;
 if(lantern){lantern.position.set(0,-.243,0);b.lamp.add(lantern)}
 if(p.longarm)for(const l of b.sides){l.elbow.position.y*=p.longarm;l.hand.position.y*=p.longarm}
 const weapon=p.armed?b.cane:p.duet?b.sides[0].hand:null;
 const weaponTip=weapon?new T.Object3D():null;
 if(weaponTip){weaponTip.position.y=p.duet?{conductor:-.4,plates:-.62,shears:-.5,lens:-.24,lamp:-1.3,queen:-.77}[p.duet]||-.16:p.hero?-.863:p.tool?({truncheon:-.63,rapier:-.86,sabre:-.8}[p.tool]||-.65):-.726;weapon.add(weaponTip)}
 // Shoulders sit closer than the pattern pieces were cut.
 for(const l of b.sides){l.arm.position.x-=l.s*(p.strides?.04:p.lady?.048:p.kid?.03:.02);l.half.position.copy(l.arm.position)}

const heavens=b.rays?createHeavens(b,(...a)=>trace(...a)):null,craft=b.craft?createCraft(b,(...a)=>trace(...a),p,mesh.material):null;
 const twohanded=['candlestick','bellstick'].includes(p.tool);
 const values=[...rest],mind=temper[id]||temper[p.id]||{};
 let bound=0,lasting='',lasts=0,slept=0,jailed=0,aware=0,lastTurn=0,webbed=0,woven=0,gripped=0,wound=0,yielding=0,sat=0,knelt=0,sung=0,capped=0,masked=1,kindle=0,walk=0,speech=0,look=0,stance=0;
 // Springs carry everything that hangs, lags or recovers.
 const springs={};
 const spring=(k,target,stiff,damp,dt)=>{
  const s=springs[k]??={x:target,v:0};
  if(!dt){s.x=target;s.v=0;return target}
  for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((target-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}
  return s.x;
 };
 // The figure reads its own way through the world: speed, turning, braking.
 const way={known:false,real:false,x:0,z:0,yaw:0,given:0,phase:0,v:0,side:0,ahead:0,pushX:0,pushZ:0,turn:0,dirX:0,dirZ:1,sign:1,slip:0,share:.5,A:.36,falls:0,like:0,jog:0};
 // Length of a full cycle of two steps in metres, and how far a foot reaches.
 const paces=[[0,1.02],[1.5,1.46],[2.8,2.02],[4,2.55],[6,3.2]],tall=p.stature;
 function pace(v){
  // A long dress allows short steps only.
  const hem=p.lady?.7:1;
  let i=0;while(i<paces.length-2&&paces[i+1][0]<v)i++;
  const [a,b]=[paces[i],paces[i+1]],sideways=v>.2?max(abs(way.side)/v,way.sign<0?.8:0):0;
  const cycle=mix(a[1],b[1],clamp((v-a[0])/(b[0]-a[0])))*mix(1,.62,clamp(sideways))*tall*mix(1,hem,.8);
  way.A=mix(.345,.385,ramp(1,4,v))*mix(1,.68,clamp(sideways))*hem;
  way.share=min(.6,2*way.A*tall/cycle);return cycle;
 }
 function feel(dt,given,wish){
  const r=xform.position,yaw=xform.rotation.y;
  const dx=r.x-way.x,dz=r.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw)),far=Math.hypot(dx,dz),jump=!way.known||far>1.5||abs(spun)>1.6;
  const beat=given-way.given,moved=dt&&!jump&&far>1e-4;
  if(!dt||jump)way.real=false;else if(moved)way.real=true;
  if(dt&&!jump){
   const vx=(dx*cos(yaw)-dz*sin(yaw))/dt,vz=(dx*sin(yaw)+dz*cos(yaw))/dt,k=1-Math.exp(-dt*16),side=mix(way.side,vx,k),ahead=mix(way.ahead,vz,k);
   way.pushX=clamp((side-way.side)/dt,-22,22);way.pushZ=clamp((ahead-way.ahead)/dt,-22,22);way.side=side;way.ahead=ahead;
   way.turn=mix(way.turn,clamp(spun/dt,-9,9),1-Math.exp(-dt*12));
   const v=way.v=Math.hypot(side,ahead);
   if(way.real){
    // Forwards or backwards. Side steps keep what they had. A change runs the step the other
    // way from where the feet are: the mirrored moment of the cycle has them in the same place.
    const sign=ahead<-.6*v?-1:ahead>.2*v?1:way.sign;
    if(sign!==way.sign){way.sign=sign;const was=way.phase+way.slip;way.phase=-way.phase;way.slip=Math.atan2(sin(was-way.phase),cos(was-way.phase));way.dirX*=-1;way.dirZ*=-1;way.turned=true}
    const cycle=pace(v);way.phase+=way.sign*far/cycle*tau;
   }else way.phase+=beat;
   if(v>.25){const q=1-Math.exp(-dt*13);way.dirX=mix(way.dirX,side/v*way.sign,q);way.dirZ=mix(way.dirZ,ahead/v*way.sign,q)}
  }else{
   way.side=way.ahead=way.pushX=way.pushZ=way.turn=way.v=0;
   if(!dt){way.dirX=0;way.dirZ=way.sign=1;way.phase=given}
  }
  if(!way.real)pace(wish*4.1);
  way.known=true;way.x=r.x;way.z=r.z;way.yaw=yaw;way.given=given;return jump;
 }
 // One foot over a full cycle. On the ground it moves back exactly as fast as
 // the body moves on, then swings through with the heel first.
 const foot={z:0,lift:0,pitch:0,back:0};
 function gait(theta,run,plain){
  const d=way.share,A=way.A,turns=theta/tau+d/2,u=turns-Math.floor(turns);
  if(u<d){
   const g=u/d;foot.z=A*(1-2*g);foot.lift=0;
   foot.pitch=-.27*(1-run*.6)*(1-ramp(0,.2,g))+(.52+.2*run)*ramp(.58,1,g);
  }else{
   const v=(u-d)/(1-d),m=-2*A/d*(1-d)*mix(1,.55,run),v2=v*v,v3=v2*v;
   foot.z=-A*(2*v3-3*v2+1)+m*(v3-2*v2+v)+A*(3*v2-2*v3)+m*(v3-v2);
   foot.lift=sin(PI*v**.8)*mix(.062,.24,run);
   foot.pitch=mix(.52+.2*run+.45*run*sin(PI*min(1,v*1.6)),-.27*(1-run*.6),ramp(0,.8,v));
  }
  // Real feet reach further behind the body than before it, and swing up high.
  const k=plain?0:way.like;foot.back=0;
  if(k>.01){
   const e=u<d?.5*u/d:.5+.5*(u-d)/(1-d),j=way.jog,a=recorded('walk_foot',e);let z=0,up=0,tip=0;
   if(a){z=a[0]*(1-j);up=a[1]*(1-j);tip=a[2]*(1-j);const r=recorded('run_foot',e);z+=r[0]*j;up+=r[1]*j;tip+=r[2]*j;
    if(u>=d){foot.z=mix(foot.z,A*z,k);foot.lift=mix(foot.lift,max(up,.03*sin(PI*(u-d)/(1-d))),k)}
    foot.pitch=mix(foot.pitch,tip,k);foot.back=p.lady?0:k*mix(-.068,-.17,j);
   }
  }
  return foot;
 }
 // What hips, chest and head do over a double step: height, side, then their turns.
 const going3=new Float32Array(11);
 function carriage(phase){
  const a=recorded('walk_body',phase/tau),j=way.jog;if(!a)return null;
  for(let n=0;n<11;n++)going3[n]=a[n]*(1-j);const r=recorded('run_body',phase/tau);for(let n=0;n<11;n++)going3[n]+=r[n]*j;return going3;
 }
 const ribs=Array(7).fill(0),crown=Array(7).fill(0),grips=[Q(),Q(),Q()],wishes=[Q(),Q()],elbowOut=vec(.8,-.8,.3),palm=Q(),wrists=[Q(),Q()],freeAt=vec(),footing=createFooting(2),homes=[{x:0,z:0,yaw:0},{x:0,z:0,yaw:0}],soles=b.sides.map(()=>({x:0,y:0,z:0,pitch:0,yaw:0,lift:0,flatX:0,flatZ:0})),holds=createHolds(2);
 const [SX,SZ]=[mesh.scale.x,mesh.scale.z];
 const packAt=b.pack.position.clone();
 let walking=0,strode=false,loose=0,lastFall=0,dip=0;const shift=vec();
 // A change of action starts from the pose on screen, keeps the swing the joints
 // had and lets go of both quickly.
 const legs=new Set(b.sides.flatMap(l=>[l.thigh,l.knee,l.foot])),joints=[b.waist,b.chest,...c.bones.filter(o=>![c.bones[0],b.waist,b.chest,b.cap,b.mask,b.phial,b.lens,b.book,b.hold,b.pan,...b.snips||[],...b.webs||[],b.wound,...b.lash?.flat()||[],b.bell,b.clapper,...b.loose||[],...b.flames,...b.coat?.nodes||[],b.wrap,...b.scarf,...b.sides.map(l=>l.half)].includes(o))],shown=joints.map(b=>({q:b.quaternion.clone(),p:b.position.clone(),lastQ:Q(),lastP:vec()})),drift=joints.map(()=>({q:Q(),p:vec(),spin:vec(),v:vec()}));
 let alert=0;const ache=foe?createAche():null,still=Q(),turnQ=Q(),lent={p:vec(),q:Q(),waist:vec(),turn:Q(),from:vec(),to:vec()};
 const doings=[{act:null,v:0},{act:null,v:0}],mien={up:0,slant:0,smile:0,tilt:0,dip:0,turn:0,lean:0,lift:0,toward:0,close:0};
 let tired=0,lungs=0,shiftAt=-1;const places=b.sides.map(()=>({x:0,z:0,yaw:0}));
 const entire={legs:1,back:1,arms:1},manners=manner(id,mind,p),airs=[0,0,0,0,0];
 let lastFlash=0,lastDelta=0,lastKey='',lastProgress=0,age=9,span=.2,flipShown=0,flipDrift=0,dropShown=0,dropDrift=0,hits=0,talkAge=0,told=0,turns=0,heed=0,met=9,busyHour=-1,doing=null,engaged=0,freed=false;
 const full=s=>p.armed&&s<0||s>0&&['marlowe','pimm','pip','greta'].includes(p.id)||p.grip===s||p.grip===2;
 const acts=speaking(id,p.id),habit=p.hero?null:joined(habits[id]||habits[p.id]||acts.find(touching)||{hands:[],dip:.12,tilt:.06});
 const contacts={},dabAt=vec(),dabQ=Q();for(const a of p.hero?[]:[...acts,habit])if(a.touch){const s=a.hands[0][0];contacts[a.touch+s]??=skinOf(c,b.head,s,a.touch,p.lady?.86:p.kid?.96:p.belly?1.1:1)}
 const hash=n=>{const v=sin(n*127.1+phase*31.7)*43758.5453;return v-Math.floor(v)};
 function update(dt=1/60,state={}){
   // Who has not learned to reel or to shade the eyes just flinches.
   if(!foe&&(state.action==='reel'||state.action==='blind')){const q=state.progress||0;state={...state,action:'hurt',progress:state.action==='reel'?.2+.1*sin(q*20)*(1-q)+.75*ramp(.73,1,q):.3+.12*sin((state.time||0)*17)}}
   const {action='idle',progress=0,variant=0,speed=0,look:turn=0,time=0,stride:given=0,talk=false,flinch=0,flash=0,said=null,greet=false,cut=false,idly=false,pose:wished=p.seated?'sit':''}=state,poses=craft&&lastingPoses[id],keep=poses?.[wished],pose=keep?.[3]||wished;
   const art=arts?.[action],hit=!!art||action==='attack'||action==='heavy'||action==='lunge',strokes=art&&art[abs(variant)%art.length];
   const ready=hit||['ready','hurt','heal','parry','dodge','roll','down','victory','guard','open','reel','blind'].includes(action)||!!p.duet&&action in scoreOf(p);
   const part=p.duet?perform(scoreOf(p),action,action==='reel'?staggering:action==='down'?p.lady?1:0:variant,clamp(progress)):null;
   const vMove=action==='walk'||action==='run';
   const delta=clamp(dt,0,.1);
   const follow=k=>delta?1-Math.exp(-delta*k):1,ease=follow(15);
   const wish=clamp(speed||(vMove?(action==='run'?1:.45):0)),was={x:way.x,z:way.z,yaw:way.yaw},jumped=feel(delta,given,wish)||cut;
   // Arms, hips and stick keep their beat when the feet start a new one.
   way.slip=jumped||!delta?0:way.slip*Math.exp(-delta*6);const stride=way.phase+way.slip;
   const free=['idle','walk','run','talk'].includes(action),key=free?'free':hit?action+variant:action;
   const fresh=key!==lastKey||!free&&progress<lastProgress-.3;
   // Hand over from the last pose. A blow is free of it well before it lands.
   const renewed=delta&&fresh&&lastKey;
   if(!delta)age=9;else if(renewed){age=delta;span=hit?.14:action==='hurt'?.08:action==='roll'||action==='dodge'?.09:action==='parry'?.1:lastKey==='roll'?.16:.24}
   const u=age/span,fade=u<1?1-ramp(0,1,u):0,swing=u<1?span*u*(1-u)**2:0,past=lastDelta;age+=delta;lastDelta=delta;
   const settle=(i,o)=>{
    const m=drift[i],now=shown[i];
    if(renewed){
     m.q.copy(now.q).multiply(turnQ.copy(o.quaternion).invert());m.p.copy(now.p).sub(o.position);
     turnQ.copy(now.q).multiply(still.copy(now.lastQ).invert());still.identity();const w=turnQ.w<0?-1:1,n=Math.hypot(turnQ.x,turnQ.y,turnQ.z);
     m.spin.set(turnQ.x,turnQ.y,turnQ.z).multiplyScalar(n>1e-5&&past?w*2*Math.atan2(n,abs(turnQ.w))/n/past:0).clampLength(0,9);
     m.v.subVectors(now.p,now.lastP).multiplyScalar(past?1/past:0).clampLength(0,2);
    }
    if(fade){
     turnQ.copy(still).slerp(m.q,fade);o.quaternion.premultiply(turnQ);o.position.addScaledVector(m.p,fade).addScaledVector(m.v,swing);
     const a=m.spin.length()*swing;if(a>1e-4)o.quaternion.premultiply(turnQ.setFromAxisAngle(axis.copy(m.spin).normalize(),a));
    }
    now.lastQ.copy(now.q);now.lastP.copy(now.p);now.q.copy(o.quaternion);now.p.copy(o.position);
   };
   // A forward roll turns the whole tucked figure about its middle.
   const tumble=p.hero&&action==='roll'?recorded('roll',clamp(progress)*.9999):null;
   let flip=tumble?tumble[51]:action==='roll'?tau*ramp(.06,.84,clamp(progress)):0;const middle=.52*p.stature;
   walk=mix(walk,wish,follow(wish<walk?10:15));
   const requestedStance=ready&&action!=='victory'?1:0;
   stance=hit||action==='parry'||action==='dodge'?mix(stance,1,follow(26)):mix(stance,requestedStance,follow(9));
   // idly shows the small habit at once, for films and checks.
   // said: {age,lasts,phrases}, one line of a conversation. Who has said it all
   // listens until the next one, which begins with a short breath.
   const asked=talk||action==='talk',heard=asked&&!!said&&said.age>said.lasts,talking=asked&&!heard;
   if(said&&said.age<told-.05){talkAge=delta?-.3:said.age;turns+=2}told=said?said.age:0;
   speech=mix(speech,talking?1:0,follow(heard?5:8));talkAge=talking||speech>.02&&delta?talkAge+delta:0;heed=mix(heed,heard?1:0,follow(3.5));
   met=greet?0:met+delta;
   // Poses of the bounties: at work, on the look-out, or with both hands tied.
   if(craft){if(keep)lasting=wished;lasts=mix(lasts,keep?1:0,follow(6));bound=mix(bound,keep&&(wished==='caught'||wished==='bound')?1:0,follow(6))}
   const seen=clamp(turn,-.91,.91);look=spring('look',seen,62,14.5,delta);
   const t=time+phase,F=clamp(progress);
   // Lasting poses: on a seat, on both knees, singing.
   const cell=pose==='cell',stands=p.dock==='miriam',seated=pose==='sit'||cell&&!stands;
   sat=mix(sat,seated?1:0,follow(8));jailed=mix(jailed,cell?1:0,follow(6));
   // At the back wall she looks away, until somebody moves before the bars.
   if(cell&&stands){if(delta&&abs(turn-lastTurn)>.012)aware=3.2;else aware=max(0,aware-delta);lastTurn=turn}
   const away=stands?spring('away',cell&&!aware&&!asked?1:0,9,5.4,delta):0;knelt=mix(knelt,pose==='kneel'?1:0,follow(6));sung=mix(sung,pose==='sing'?1:0,follow(4));woven=mix(woven,pose==='weave'?1:0,follow(5));slept=mix(slept,pose==='sleep'?1:0,follow(3));
   // One long note, sung or hummed with closed eyes.
   const hum=action==='song'&&!b.rays?ramp(0,.1,F)*(1-ramp(.9,1,F)):0,singing=p.duet?0:hum;
   const yielded=yielding=action==='down'&&p.yields?ramp(0,.73,F):pose==='kneel'&&delta&&knelt<.96?yielding:mix(yielding,0,follow(7)),knees=max(knelt,yielded),single=p.yields===1&&!knelt,laid=max(sat,knelt);
   // A blow that is held or feigned keeps the body loaded until it is meant.
   const G=action==='delay'||action==='feint'||action==='finale'?F<.42?.29*ramp(0,.13,F):mix(.29,.58,clamp((F-.42)/.16))+max(0,F-.58):F;
   const warding=action==='guard'?F:0,gasp=action==='open'?ramp(0,.14,F)*(1-ramp(.86,1,F)):action==='reel'?.72*ramp(0,.12,F)*(1-ramp(.8,1,F)):0,shaded=action==='blind'?ramp(0,.12,F)*(1-ramp(.75,1,F)):0;
   const walkMix=p.bell?0:ramp(0,.29,walk),run=p.bell?0:ramp(.43,.92,walk);
   // Straight on they walk like real people. Sideways they keep their own step.
   way.like=p.bell||!recorded('walk_foot',0)?0:ramp(.35,.85,abs(way.dirZ));way.jog=ramp(1.7,3.4,way.real?way.v:wish*4.1);
   const G3=way.like&&walkMix?carriage(stride):null,like=G3?way.like*walkMix:0,plain=1-way.like;
   const step=sin(stride)*walkMix,late=sin(stride-.32)*walkMix;
   // Running and fighting leave the detective out of breath for a while.
   if(p.hero){tired=delta?clamp(tired+delta*(run>.6?.2:hit||action==='roll'?.3:-.12)):0;lungs=delta?lungs+delta*(2.15+1.9*tired):t*2.15}
   const breath=p.hero?sin(lungs)*(1+.8*stance+1.3*tired):sin(t*2.15)*(1+.8*stance),sway=sin(t*1.163)*.75+.25*sin(t*.47);
   // Walking lifts the body over the standing leg, running throws it between steps.
   const bounce=mix(.014,-.042,run)*cos(2*stride)*walkMix*plain+(like?like*G3[0]:0);
   const arc=sin(F*PI);
   const hurtW=action==='hurt'?ramp(0,.16,F)*(1-ramp(.21,1,F)):0;
   const parry=action==='parry'?ramp(0,.28,F)*(1-ramp(.65,1,F)):0;
   const dodge=action==='dodge'?ramp(0,.37,F)*(1-ramp(.59,1,F)):0;
   const knock=action==='down'&&!p.yields&&!p.hero?ramp(0,.73,F):0,falls=action==='down'&&p.hero?fall.weight(F):0,lying=falls&&fall.lying(F);
   const healing=action!=='heal'?0:p.hero?ramp(0,.17,F)*(1-ramp(.86,1,F)):arc;
   const examining=action==='inspect'?(progress?arc:1):0;
   const cheer=action==='victory'?arc:0;
   const side=variant%2===0?-1:1;
   const prep=hit?ramp(0,.35,G):0;
   const snap=hit?ramp(.33,.8,G):0;
   const attackLean=hit?ramp(.23,.575,G)*(1-ramp(.7,1,G)):0;
   const lunge=action==='lunge'?attackLean:0;
   let twist=hit?(-.64*prep+1.47*snap)*(1-ramp(.791,1,F)):0;
   if(strokes){twist=0;for(const [from,to,,turn] of strokes)twist=mix(twist,turn,ramp(from,to,F));twist*=1-ramp(.8,1,F)}
   // The detective's blows are drawn by hand, see cast-moves.js.
   const drawn=p.hero&&hit?blows(action,abs(variant)):null,B=drawn?drawn.body(F):null;if(B)twist=B[0];
   const S=p.hero&&action==='hurt'?struck(F):null;
   const phaseLean=hit?sin(clamp(G)*PI):0;
   // The hips load on the back leg and lead the blow.
   const load=hit?prep*(1-ramp(.36,.52,G)):0,drive=hit?ramp(.3,.52,G)*(1-ramp(.74,1,G)):0;
   wound=load;
   // The detective puts the whole body into a blow. The cane keeps its path.
   const mass=p.hero?action==='heavy'?1.6:1:0;
   const tuck=action==='roll'?ramp(0,.17,F)*(1-ramp(.77,1,F)):0;
   const low=p.id==='barnaby'?.06:0;
   // Blows and shoves run through the body and settle again.
   if(delta&&(fresh&&action==='hurt')){hits++;(springs.jolt??={x:0,v:0}).v+=8.5}
   if(foe&&delta&&flash>.55&&lastFlash<.45){if(!fresh||action!=='hurt')hits++;(springs.blow??={x:0,v:0}).v+=(hit?2.2:5.2)*(.7+.5*flash);ache.hit(hits)}lastFlash=flash;
   const jolt=spring('jolt',flinch*.55,150,13,delta),blow=foe?spring('blow',0,64,8.5,delta):0,hitSide=hits%2?1:-1;
   const leanZ=spring('leanZ',clamp(way.pushZ*.011,-.15,.17)*(tuck?0:1),70,11,delta),leanX=spring('leanX',clamp(way.pushX*.009-way.turn*way.ahead*.011,-.14,.14)*(tuck?0:1),70,11,delta);

   // What is said: phrases with pauses, a gesture for most of them.
   // With the words known, phrases and pauses follow the sentences.
   let line=Math.floor(talkAge/3.3),r=talkAge/3.3-line,busy=line<3?.72:.42,open=.05,asks=0;
   if(said&&talkAge>0){let from=0;line=0;const list=said.phrases;while(line<list.length-1&&talkAge>from+list[line].time)from+=list[line++].time;const q=list[line];r=min(1,(talkAge-from)/q.time);busy=1-.5/q.time;open=.16/q.time;asks=q.asks?ramp(.35,.8,r):0}
   const phrase=line+3*turns;
   // Nobody stands like a post: weight goes from leg to leg, eyes wander.
   const calm=(1-walkMix)*(1-speech*.3)*(1-stance)*(examining?0:1)*(1-sat)*(1-knees)*(1-.7*sung)*(1-slept),restless=mind.nerves?1.7:1;
   // How a real person did it, laid over all that follows.
   const composed=(1-walkMix)*(1-stance)*(examining?0:1)*(1-knees)*(1-sung)*(1-slept)*(1-woven)*(p.bell||jailed>.1?0:1)*(action==='idle'||action==='talk'?1:0);airs[0]=composed*(1-sat)*max(0,1-speech-heed);airs[1]=composed*heed;airs[2]=composed*speech;airs[3]=composed*sat*(1-speech-heed);airs[4]=!foe&&action==='ready'?stance*(1-walkMix):0;
   alert=foe?mix(alert,action==='ready'&&!p.bell?stance*(1-walkMix):0,follow(8)):0;const E=manners(t,airs,delta)||(foe?swaying(id,t,alert):null),aired=E?1-.75*min(1,E.share):1;
   const turnAt=Math.floor(t*restless/5.7),leg=spring('leg',asked?(hash(phrase+511)>.5?1:-1)*(.45+.5*hash(phrase+512)):(hash(turnAt+11)>.5?1:-1)*(.6+.4*hash(turnAt+12)),9,5,delta)*calm*(p.lady?.8:1)*aired;
   const glanceAt=Math.floor(t*restless/3.9),wander=spring('wander',hash(glanceAt+31)>.5?(hash(glanceAt+32)-.5)*1.25:0,26,9.5,delta)*calm*(1-speech)*(1-.8*heed)*(E?.6+.4*aired:1);
   // Now and then the detective lifts the lantern and looks into the dark.
   const seek=p.hero?spring('seek',hash(glanceAt+61)>.72?1:0,16,8,delta)*calm:0;
   // And every now and then he does something for no reason at all.
   const hours=t/9.3,hour=Math.floor(hours),atEase=p.hero&&action==='idle'&&!asked;if(!atEase||walkMix>.05)busyHour=hour;
   const leisure=atEase&&hour!==busyHour&&hash(hour+171)>.28||p.hero&&idly?spring('leisure',calm,40,12,delta):p.hero?spring('leisure',0,40,12,delta):0;
   if(leisure>.002)doing=pastimes[state.pastime??Math.floor(hash(hour+172)*pastimes.length)](clamp(state.pastimeAt??(hours-hour)*2.3));
   const L=leisure>.002?doing:null;
   // The body goes round with the hand that winds the bandage, and draws it tight.
   const winding=p.hero&&healing?healing*ramp(.1,.18,F)*(1-ramp(.66,.74,F)):0,coil=tau*3*clamp((F-.13)/.58),tight=p.hero&&healing?ramp(.7,.79,F)*(1-ramp(.84,.96,F)):0;
   // In a fight the knees stay springy.
   const spry=stance*(1-walkMix)*(hit||knock||tuck||hurtW?0:1),pulse=spring('spry',spry,60,14,delta)*sin(t*4.4);

   const voice=speech*ramp(0,open,r)*(1-ramp(busy,busy+.07,r))*(talkAge>0?1:0);
   const syllable=abs(sin(t*8.3+1.3*sin(t*2.7)))**.8*(.6+.4*sin(t*3.9+2));
   // One gesture flows into the next: while the old one fades, the new one comes.
   const pastime=(t+phase*3)/11.7,round=Math.floor(pastime);if(asked||action!=='idle')engaged=round;
   const idling=habit&&idly?calm:habit&&round!==engaged&&(!p.duet||b.rays)&&!hum&&hash(round+140)>.3?calm*ramp(.1,.2,pastime-round)*(1-ramp(.36,.46,pastime-round)):0;
   const gestureOf=n=>n%4!==3?acts[(n+turns+Math.floor(phase))%acts.length]:null,next=talkAge>0&&speech>.02?gestureOf(line):idling?habit:null;
   const flows=talking&&gestureOf(line)&&gestureOf(line+1)&&(!said||line<said.phrases.length-1),wanted=!next?0:next===habit&&!asked?idling:speech*ramp(.03,.27,r)*(1-(flows?.35:1)*ramp(.66,.95,r));
   if(!delta){doings[0].act=next;doings[1].act=null}
   else if(next&&doings[0].act!==next&&doings[1].act!==next){const spare=doings[0].v<doings[1].v?doings[0]:doings[1];if(spare.v<.02)spare.act=next}
   for(const n in mien)mien[n]=0;
   doings.forEach((o,i)=>{o.v=clamp(spring('act'+i,!o.act?0:o.act===next?wanted:next&&asked?.65*speech*(1-ramp(.06,.26,r)):0,110,21,delta));if(o.v<.002)o.v=0;else if(o.act)for(const n in mien)mien[n]+=o.v*(o.act[n]||0)});
   // Listening: the head a little to one side, eyes on the other, a nod now and then.
   const ear=Math.floor(t/3.1),since3=t-ear*3.1,agree=heed*(hash(ear+77)>.42?1:0)*sin(PI*clamp(since3/.95))*sin(tau*1.5*clamp(since3/.95)),cock=spring('cock',(hash(Math.floor(t/6.3)+88)-.5)*.22,14,7,delta)*heed;
   const greeting=p.hero?0:sin(PI*clamp((met-.22)/.8));
   const stress=voice*sin(t*4.1)*(.6+.4*sin(t*1.7));
   // The words that matter come with a nod and a beat of the hand. Whoever starts
   // a sentence looks aside for a moment and comes back to the other with its end.
   const pace=.54+.05*min(3,mind.stoop||0)-.1*(mind.nerves||0),at=max(0,talkAge)/pace,word=Math.floor(at),accent=p.hero?0:voice*(hash(word+307)>.4?.5+.5*hash(word+341):.1)*ramp(0,.32,at-word)*(1-ramp(.32,1,at-word));
   const averted=spring('aside',talking&&r<.3&&hash(phrase+401)>.42?(hash(phrase+402)>.5?1:-1)*(.12+.2*hash(phrase+403)):0,30,9,delta)*speech,askew=spring('askew',talking?(hash(phrase+431)-.5)*.17:0,18,7.5,delta)*speech;
   const joining=1-.55*sat,turned=joining*mien.turn,leant=joining*mien.lean;

   const pained=ache?.update(delta,action==='ready'||action==='hurt'?1:0);
   // A recorded movement, with its own strength for legs, back and arms.
   const take=tumble?entire:state.take||(foe?borrowed(id,action,F):null),R=tumble?embodied(tumble):take?embodied(recorded(take.name,take.time),take.way):null,legsR=R?take.legs??1:0,backR=R?take.back??1:0,armsR=R?tumble?1:take.arms??1:0,armsL=tumble?1-ramp(.42,.62,F):R?take.left??armsR:0,treads=!!R&&!!take.treads;
   let height=.942+bounce-.034*walkMix-.024*run-.069*stance-.205*dodge-.052*hurtW-.109*examining-.41*knock-.4*tuck-low-.035*load-.03*drive-.03*jolt-.013*pulse-.012*abs(leg)-.03*gasp-mass*(.045*drive+.022*load)-(p.hero?.04*parry+.05*dodge+.03*hurtW+.03*healing:0);
   // The hips begin, the ribs follow, and the head is the last to arrive.
   const own=strokes&&ahead[id]?going(ahead[id][action][abs(variant)%art.length],F):null,weight=foe?weigh(id,{action:part&&action==='down'?'fallen':action,variant,F,time:t,blow,side:hitSide,busy:hit||!!part&&!['ready','hurt','idle','walk','run','talk'].includes(action)}):null,whole=part?weight?weight.map((v,i)=>v+(part[2][i]||0)):part[2]:weight,bodily=whole?whole.map((v,i)=>v*(action==='song'?1:stance)+(own?.[i]||0)):own||[0,0,0,0,0,0],toes=bodily[5],rim=p.bell?.085*sin(stride)*ramp(.1,.8,way.v)*(1-knees):0,aside=(bodily[6]||0)-.7*rim,trail=foe&&!p.bell?ribs:bodily,skull=foe&&!p.bell?crown:bodily,air=craft?leap(action,F):0;height+=toes+.45*abs(rim)+air;if(E)height+=E[1];
   if(foe)for(let n=1;n<7;n++)if(n!==4&&n!==5){ribs[n]=spring('rib'+n,bodily[n]||0,560,41,delta);crown[n]=spring('crown'+n,bodily[n]||0,270,25,delta)}
   if(sat)height=mix(height,(p.lady?.5:.46)/p.stature+.105,sat);if(knees)height=mix(height,p.bell?.7:single?.56:.52,knees);height+=bodily[0];if(slept)height=mix(height,.942,slept);if(falls)height=mix(height,fall.body(F)[0],falls);if(B)height+=B[8];if(S)height+=S[6];
   const lift=cos(stride)*walkMix;

   // Feet first. Three ways to move them: walking, standing and stepping where
   // needed, or carried by the body in a roll, a leap back or a fall.
   const carried=action==='roll'||action==='dodge'||action==='down'&&F>.12||seated||pose==='kneel'||pose==='sleep',r0=xform.position,cy=cos(xform.rotation.y),sy=sin(xform.rotation.y);
   const v=way.real?way.v:wish*4.1,braking=way.real&&v<1.7&&way.pushX*way.side+way.pushZ*way.ahead<-4*v*v/max(v,.6);
   const goes=!hit&&!hurtW&&!carried&&action!=='hurt'&&!braking&&v>(walking?.3:.55)&&(v>1.3||abs(way.turn)<5);
   const narrow=p.duet&&p.lady?.2:1,wide=stance*(1-.75*walkMix)*narrow,toe=b.sides.map(l=>.102*l.s*(1-.5*walkMix)+.173*l.s*wide+.139*l.s*knock);
   // Thrown off his feet he has to go after his own weight, and a blow drives him back a step.
   const broad=wide*poise.broad,deepen=wide*poise.split,tossed=foe&&!carried&&!p.bell?1:0,tossX=tossed*(action==='reel'?1.05*bodily[6]:0),tossZ=tossed*(action==='reel'?1.5*bodily[4]+.12*bodily[1]:-.34*max(0,blow));
   const strideIn=hit?ramp(.24,.5,G)*(1-ramp(.76,.98,G))*narrow:0;
   // With the weight on one leg the other foot is set down anew now and then.
   if(E){for(const e of places)e.x=e.z=e.yaw=0;for(let i=0;i<2;i++)if(E.stepped[i]&&!walking&&footing.feet[1-i].t>=1)footing.step(i,.38)}
   else if(delta&&turnAt!==shiftAt&&!walking&&calm>.6&&!p.bell&&!p.seated){shiftAt=turnAt;if(hash(turnAt+21)>.35){const i=hash(turnAt+11)>.5?0:1,e=places[i],o=places[1-i],m=p.lady?.5:1;e.x=m*(.045*hash(turnAt+22)-.01);e.z=m*(.09*hash(turnAt+23)-.035);e.yaw=m*(.3*hash(turnAt+24)-.05);o.x*=.5;o.z*=.5;footing.step(i,.42)}}
   if(walking)for(const e of places)e.x=e.z=e.yaw=0;
   b.sides.forEach((l,i)=>{
    const s=l.s,h=homes[i],e=places[i],own=1-stance,n=12+3*i,x=s*((p.lady?.108:.134)+.07*broad+e.x*own)+tossX+(E?E[n]:0),z=tossZ+e.z*own+(E?E[n+1]:0)+s*.05+deepen*(-s*.202)+(s<0?(.09+.06*lunge+.1*mass+(p.tool==='rapier'?.27:0)+.1*mass)*strideIn-.03*load:-.05*mass*strideIn);
    h.x=r0.x+x*SX*cy+z*SZ*sy;h.z=r0.z-x*SX*sy+z*SZ*cy;h.yaw=xform.rotation.y+toe[i]+s*e.yaw*own+(E?E[n+2]:0);
   });
   const hop=action==='dodge'?sin(PI*clamp((F-.2)/.5)):0,sink=height-.3;
   const landed=freed&&legsR<=.5;freed=legsR>.5;
   const loosen=landed&&!carried?0:action==='down'&&carried&&loose<1?max(loose,ramp(.12,.42,F)):mix(loose,carried?1:0,follow(carried?24:16));
   let seam=false;
   if(!delta||jumped){
    walking=goes?1:0;holds.clear();strode=goes;loose=carried?1:0;b.sides.forEach((l,i)=>footing.place(i,homes[i].x,homes[i].z,homes[i].yaw));
   }else{
    if(goes&&!strode&&way.real){
     // Set off with the foot that is behind, over the one that stands.
     const along=soles.map(q=>q.x*way.side+q.z*way.ahead),right=along[1]<along[0];
     const old=way.phase+way.slip;way.phase=right?-PI:0;way.slip=walkMix>.03?Math.atan2(sin(old-way.phase),cos(old-way.phase)):0;seam=true;
    }
    if(!goes&&strode||loose>.5&&loosen<=.5||landed)b.sides.forEach((l,i)=>{const q=soles[i];const oc=cos(was.yaw),os=sin(was.yaw);footing.place(i,was.x+q.flatX*SX*oc+q.flatZ*SZ*os,was.z-q.flatX*SX*os+q.flatZ*SZ*oc,was.yaw+q.yaw,q.lift,q.pitch);walking=0;seam=true});
    strode=goes;loose=loosen;walking=goes?min(1,walking+delta/.2):0;
    const push=action==='delay'||action==='feint'||action==='finale'?.4:.2;if(hit&&F>=push&&lastProgress<push){const rate=(F-lastProgress)/delta;footing.step(0,clamp(.3/max(rate,.2),.12,.34))}
    footing.update(delta,homes,way.side*cy+way.ahead*sy,-way.side*sy+way.ahead*cy);
   }
   if(seam)holds.seam();
   const pull=ramp(0,1,walking),beatNow=Math.floor((way.phase+PI*way.share*way.sign)/PI);
   if(delta&&beatNow!==lastFall&&walking&&!way.turned)way.falls++;lastFall=beatNow;way.turned=false;
   let midX=0,midZ=0,reachable=9;
   b.sides.forEach((l,i)=>{
    const s=l.s,q=soles[i],e=footing.feet[i],ex=e.x-r0.x,ez=e.z-r0.z;gait(way.phase+(s>0?0:PI),run);
    const go=foot.z*walkMix,w=foot.pitch*walkMix;
    let x=(ex*cy-ez*sy)/SX,z=(ex*sy+ez*cy)/SZ,yaw=Math.atan2(sin(e.yaw-xform.rotation.y),cos(e.yaw-xform.rotation.y)),lift=e.lift,pitch=e.pitch+clamp((-z-.3)*1.7,0,.6)*(e.t>=1?1:0);
    midX+=(x-s*((p.lady?.108:.134)+.07*broad))*.5*(1-pull);midZ+=(z-s*.05+deepen*s*.202)*.5*(1-pull);
    if(pull){
     x=mix(x,s*((p.lady?.108:.134)+.085*abs(way.dirX)*walkMix-.05*walkMix*(1-stance*.5)+.07*broad)+go*way.dirX*SZ/SX,1);
     z=mix(z,s*.05*(1-walkMix)+go*way.dirZ+foot.back*walkMix*max(0,way.sign)*(1-.6*stance)+deepen*(-s*.202),1);
     yaw=mix(yaw,toe[i]+.4*way.dirX*walkMix*max(0,way.dirZ),1);lift=mix(lift,foot.lift*walkMix,pull);pitch=mix(pitch,w*way.dirZ,pull);
    }
    if(loose>.002){
     const kick=hop*(s*side>0?1:.7);
     x=mix(x,mix(s*(.134+.07*stance+.049*knock),s*.13,tuck),loose);yaw=mix(yaw,toe[i],loose);
     z=mix(z,mix(-s*.152+s*.05+knock*(.57+.041*s)-way.ahead*.035*hop,.26,tuck),loose);
     lift=mix(lift,.13*kick,loose);pitch=mix(pitch,.35*kick-.62*knock,loose);
     if(sat){x=mix(x,s*(p.lady?.085:.15),sat);z=mix(z,p.slouch?.6+.09*s:.37+.03*s,sat);yaw=mix(yaw,s*(p.lady?.04:p.slouch?.38:.2),sat);if(p.slouch)pitch=mix(pitch,-.16,sat)}
     if(slept){x=mix(x,s*.075,slept);z=mix(z,.17+.05*s,slept);yaw=mix(yaw,0,slept);pitch=mix(pitch,.75,slept)}
     const down=s>0&&single?0:knees;
     if(down){x=mix(x,s*.125,down);z=mix(z,narrow<1?-.27:-.42,down);yaw=mix(yaw,-s*.06,down);pitch=mix(pitch,1.42,down)}else if(knees){x=mix(x,s*.17,knees);z=mix(z,.27,knees);pitch=mix(pitch,0,knees)}
    }
    if(toes)pitch+=toes*7.5*(1-knees);
    if(air){lift+=air+(s<0?.1:.03)*min(1,air*3);pitch+=.5*min(1,air*3)}
    const boot=craft?kicked(action,abs(variant),F,s):null;
    if(boot){const k=boot.k;x=mix(x,s*.07,k);z=mix(z,boot.z,k);lift=mix(lift,boot.y,k);pitch=mix(pitch,boot.pitch,k)}
    if(falls){const [X,Z,,P,Y]=fall.foot(i,F);x=mix(x,s*X,falls);z=mix(z,Z,falls);pitch=mix(pitch,P,falls);yaw=mix(yaw,s*Y,falls);lift*=1-falls}
    // Opponents take the steps of a recording with their own soles, so none of them slides.
    if(treads&&legsR){
     const v=R.feet[i],[up,on]=roll(v.pitch);x=mix(x,(v.p[0]-on*sin(v.yaw))*SZ/SX,legsR);z=mix(z,v.p[2]-on*cos(v.yaw),legsR);yaw=mix(yaw,v.yaw,legsR);
     lift=mix(lift,max(0,v.p[1]-up-.022),legsR);pitch=mix(pitch,v.pitch,legsR);
    }
    // A sole on the ground stays where it came down, whatever the pose wants.
    const held=holds.update(i,delta,lift<.004&&!tuck&&hop<.02&&!laid&&!knees&&!falls&&(legsR<.5||treads)&&!p.bell,r0.x+x*SX*cy+z*SZ*sy,r0.z-x*SX*sy+z*SZ*cy,xform.rotation.y+yaw,sat||knees||p.bell,v);
    // A kick is quicker than a step: it takes nothing along from the ground.
    const tied=boot?1-boot.k:1;x+=tied*(held.x*cy-held.z*sy)/SX;z+=tied*(held.x*sy+held.z*cy)/SZ;yaw+=held.yaw;lift+=held.lift;
    q.flatX=x;q.flatZ=z;q.yaw=yaw;q.lift=lift;q.pitch=pitch;
    // It rolls over the heel or the ball of the foot.
    const [up,on]=roll(pitch),along=on*(1-loose);x+=along*sin(yaw)*SZ/SX;z+=along*cos(yaw);q.x=x;q.z=z;
    q.y=mix(up+lift,sink,tuck*loose);
    if(knees&&!(s>0&&single))q.y=mix(q.y,.09,knees*loose);
    if(slept)q.y=mix(q.y,.59-.03*s,slept);if(falls){q.x=mix(q.x,x,falls);q.z=mix(q.z,z,falls);q.y=mix(q.y,fall.foot(i,F)[2],falls)}
    if(legsR&&!treads){const v=R.feet[i];q.x=mix(q.x,v.p[0]*SZ/SX,legsR);q.y=mix(q.y,v.p[1],legsR);q.z=mix(q.z,v.p[2],legsR);q.pitch=mix(q.pitch,v.pitch,legsR);q.yaw=mix(q.yaw,v.yaw,legsR);if(legsR>.5){const [up,on]=roll(q.pitch);q.flatX=q.x-on*sin(q.yaw)*SZ/SX;q.flatZ=q.z-on*cos(q.yaw);q.lift=max(0,q.y-up);holds.shown(i,r0.x+q.flatX*SX*cy+q.flatZ*SZ*sy,r0.z-q.flatX*SX*sy+q.flatZ*SZ*cy,xform.rotation.y+q.yaw)}}
    if(!tuck&&!knees&&!sat&&!slept&&!falls&&(legsR<.5||treads)){const wx=treads?legsR*R.at[0]*SZ/SX:0,wz=treads?legsR*R.at[2]:0;reachable=min(reachable,q.y+3*lift+sqrt(max(.1,.822**2-(x-wx-s*.096)**2-(z-wz)**2))+.019)}
   });
   midX*=1-legsR;midZ*=1-legsR;midX=shift.x=mix(shift.x,p.bell?0:clamp(midX*.55,-.1,.1),follow(18));midZ=shift.z=mix(shift.z,p.bell?0:clamp(midZ*.55,-.14,.14),follow(18));
   // A wide step pulls the hips down. They follow quickly and rise again slowly.
   const deep=!knock&&!falls&&!tuck&&!p.bell?max(0,height-reachable):0;
   dip=delta?mix(dip,deep,follow(deep>dip?34:11)):deep;height-=dip;
   b.waist.position.set((p.armed?.007:.019)*sway*aired*(1-walkMix)+.017*lift*(1-.5*run)*plain+(like?like*G3[1]:0)+.117*dodge*side+.018*load+.03*leg+midX,height+.05*hop,.011+.022*walkMix+.014*pulse+midZ+.09*lunge-.222*knock-.05*load+.07*drive-.045*jolt+mass*(.055*drive-.04*load)+(p.hero?.03*parry-.05*hurtW:0));
   if(sat||knees){b.waist.position.z+=-.02*sat-.03*knees}
   const slack=p.slouch?sat:0;b.waist.position.z+=.16*slack;
   const song=sung*sin(time*1.05),gasps=gasp*sin(time*7.5);
   b.waist.rotation.set(.12*gasp-.1*sat+.05*knees+.008+.07*run-.15*hurtW-.165*knock+.45*leanZ-.05*jolt+(like?like*G3[2]:0),.113*step*plain+(like?like*G3[3]:0)+.19*stance+.33*twist+.16*drive-.1*load+mass*.12*twist,.035*lift*(1-.4*run)*plain+(like?like*G3[4]:0)-.45*leanX+.068*side*dodge+(p.armed?0:.012*sway*aired*(1-walkMix))-.085*leg+.028*song,'YXZ');
   b.waist.position.z+=bodily[4];b.waist.position.x+=.12*aside;b.waist.rotation.y+=.35*bodily[2];b.waist.rotation.x+=.2*bodily[1];b.waist.rotation.z-=.2*aside;
   if(slack){b.waist.rotation.x-=.36*slack;b.waist.rotation.z-=.1*slack}
   if(slept)b.waist.rotation.x+=.12*slept;
   if(turned||leant){b.waist.rotation.y+=.35*turned;b.waist.position.x-=.09*turned;b.waist.position.z-=.25*leant}
   if(E){const r=b.waist.rotation;b.waist.position.x+=E[0]*SZ/SX;b.waist.position.z+=E[2];r.x+=E[3];r.y+=E[4];r.z+=E[5]}
   if(L){const r=b.waist.rotation;r.x+=L[0]*leisure;r.y+=L[1]*leisure;r.z+=L[2]*leisure;b.waist.position.x+=L[9]*leisure}
   if(S)b.waist.rotation.x+=S[3];
   if(healing&&p.hero)b.waist.rotation.x+=.05*healing;
   if(B){const r=b.waist.rotation;r.x+=B[1];r.y+=B[2];r.z+=B[3];b.waist.position.x+=B[9];b.waist.position.z+=B[10]}
   if(falls){const v=fall.body(F),r=b.waist.rotation;b.waist.position.x=mix(b.waist.position.x,v[2],falls);b.waist.position.z=mix(b.waist.position.z,v[1],falls);r.set(mix(r.x,v[3],falls),mix(r.y,v[4],falls),mix(r.z,v[5],falls))}
   if(pained)b.waist.quaternion.premultiply(pained.pelvis);
   if(R){lent.p.copy(b.waist.position);lent.q.copy(b.waist.quaternion)}
   if(legsR){b.waist.position.lerp(f.set(R.at[0]*SZ/SX,R.at[1],R.at[2]),legsR);b.waist.quaternion.slerp(R.pelvis,legsR)}
   if(treads)b.waist.position.y=min(b.waist.position.y,reachable);
   if(R){if(blow)b.waist.position.z-=.16*blow*max(legsR,backR);lent.waist.copy(b.waist.position);lent.turn.copy(b.waist.quaternion)}
   settle(0,b.waist);wq.copy(b.waist.quaternion);
   b.chest.rotation.set((like?like*G3[5]:0)+.013+.012*breath+.121*run+.21*examining+.19*attackLean-.08*load+.33*dodge-.272*hurtW-.219*knock+1.02*tuck+low*1.6+.02*stress+.016*accent+leant+.75*leanZ-.26*jolt+.035*(mind.stoop||0)+.5*gasp+.05*gasps+(p.dock==='patrol'?.42:.1)*sat+(single?.3:.2)*knees-.05*sung+mass*(.17*attackLean-.1*load)+(p.hero?.085*run+.1*parry-.1*hurtW+.16*healing+.36*tuck:0),
     -.235*late*plain+(like?like*G3[6]:0)+.021*sway*aired+.17*look+.2*wander-.386*stance+.87*twist+.34*parry-.37*dodge*side+.141*knock+.3*jolt*hitSide+turned+.35*averted+(p.hero?.34*hurtW*hitSide-.5*tuck+.16*healing+.2*knock:0),
     -.013*sway*aired-.045*lift*plain+(like?like*G3[7]:0)-.32*dodge*side+.091*hurtW+.044*attackLean+.02*speech*sin(t*1.3)+.045*song-.75*leanX+.1*jolt*hitSide+.105*leg+(p.hero?.16*knock:0),'YXZ');
   b.chest.rotation.x+=.8*trail[1]-.13*singing+.13*woven;b.chest.rotation.y+=.06*woven*sin(1.7*time);if(p.duet&&hum){b.chest.rotation.z+=.085*hum*sin(time*1.7);b.chest.rotation.y+=.1*hum*sin(time*1.7+.4)}b.chest.rotation.y+=.65*trail[2];b.chest.rotation.z-=.8*(aside+(trail[6]||0)-(bodily[6]||0));
   if(slack){b.chest.rotation.x+=.06*slack;b.chest.rotation.z-=.15*slack}
   if(slept)b.chest.rotation.x+=(.42+.02*sin(time*1.5))*slept;
   if(E){const r=b.chest.rotation;r.x+=E[6];r.y+=E[7];r.z+=E[8]}
   if(L){const r=b.chest.rotation;r.x+=L[3]*leisure;r.y+=L[4]*leisure;r.z+=L[5]*leisure}
   if(S){const r=b.chest.rotation;r.x+=S[0];r.y+=S[1]*hitSide;r.z+=S[2]*hitSide}
   if(winding||tight){const r=b.chest.rotation;r.x+=.05*winding*cos(coil)-.09*tight;r.y+=.075*winding*sin(coil)-.12*tight;r.z+=.03*winding*sin(coil+1)-.05*tight}
   if(B){b.chest.rotation.x+=B[4];b.chest.rotation.z+=B[5]}
   if(falls){const v=fall.body(F),r=b.chest.rotation;r.set(mix(r.x,v[6]+.02*breath*(1-lying),falls),mix(r.y,v[7],falls),mix(r.z,v[8],falls))}
   if(pained)b.chest.quaternion.premultiply(pained.chest);
   if(R){
    // Our own hands and what they hold go along with the borrowed body.
    lent.from.copy(b.chest.position).applyQuaternion(lent.q).add(lent.p);lent.q.multiply(b.chest.quaternion).invert();
    if(backR)b.chest.quaternion.slerp(R.chest,backR);
    if(blow){const w=max(legsR,backR);b.chest.rotation.x-=.44*blow*w;b.chest.rotation.y+=.4*blow*hitSide*w;b.chest.rotation.z-=.3*blow*hitSide*w}
    lent.to.copy(b.chest.position).applyQuaternion(lent.turn).add(lent.waist);lent.q.premultiply(turnQ.copy(lent.turn).multiply(b.chest.quaternion));
   }
   settle(1,b.chest);cq.copy(wq).multiply(b.chest.quaternion);
   // The head stays level and arrives a little after the shoulders.
   const nod=voice*(.045*sin(t*5.1)+.03*sin(t*2.3))+speech*(1-voice)*.05*max(0,sin(t*1.9))**6+.085*agree+.17*greeting+mien.dip-.05*asks;
   const whip=spring('whip',jolt,95,9,delta),turnHead=spring('head',clamp(way.turn*.09,-.35,.35)*(1-stance*.6),60,12,delta);
   b.head.rotation.set(.018*cos(t*2.152)+nod+.05*accent-.5*leant+.06*abs(averted)-.15*run+.19*examining-.146*hurtW-.126*dodge+.42*knock+.62*tuck+.052*stance+.032*(p.warden?1:0)-.55*leanZ+.2*jolt-.42*whip+(like?like*G3[8]:0)-bounce*.9*plain-.1*attackLean+.1*gasp+(p.dock==='patrol'?.3:.12)*sat+(single?.18:.42)*knees-.1*sung-.12*(p.dock==='habit'?load:0)-mass*(.13*attackLean-.08*load)+(p.hero?.06*healing-.085*run-.08*parry-.12*hurtW+.3*tuck:0),
     look*.798+wander*.75+.122*late*plain+(like?like*G3[9]:0)-(.65+.22*mass)*twist+.127*stance+.05*sin(t*.718)*(1-.6*speech)+.05*speech*sin(t*1.45)*sin(t*.61)+turnHead+averted-.5*turned-.3*whip*hitSide+(p.hero?.3*tuck+.1*healing-.2*hurtW*hitSide:0),.018*sway-.02*lift*plain+(like?like*G3[10]:0)+.187*dodge*side+.045*speech*sin(1.31*t+phase)+cock+.05*asks*speech+.5*leanX+mien.tilt+mien.toward+askew-.03*song,'YXZ');
   if(jailed>.002)imprisoned(t,away);
   if(craft&&lasts>.002&&poses[lasting]){const [bend,tip,turned]=poses[lasting][2],k=lasts*(1-stance);b.chest.rotation.x+=bend*k;b.head.rotation.x+=tip*k;b.head.rotation.y=mix(b.head.rotation.y,turned+(lasting==='surrender'?.85:.35)*look,k*.85)}
   b.head.rotation.x+=skull[3]-.34*singing+.2*woven;if(p.duet&&hum)b.head.rotation.z+=.1*hum*sin(time*1.7);b.head.rotation.y-=(shaded?-.3:.7)*trail[2];b.head.rotation.z+=.45*(aside+(skull[6]||0)-(bodily[6]||0));
   if(slack){b.head.rotation.x+=.25*slack;b.head.rotation.z-=.1*slack}

   if(E){const r=b.head.rotation;r.x+=E[9];r.y+=E[10];r.z+=E[11]}
   if(L){const r=b.head.rotation;r.x+=L[6]*leisure;r.y+=L[7]*leisure;r.z+=L[8]*leisure}
   if(S){b.head.rotation.x+=S[4];b.head.rotation.y+=S[5]*hitSide}
   if(winding||tight){const r=b.head.rotation;r.x+=.05*winding*cos(coil-.6)+.04*tight;r.y+=.05*winding*sin(coil-.5)+.1*tight;r.z+=.1*tight}
   if(B){b.head.rotation.x+=B[6];b.head.rotation.z+=B[7]}
   if(falls){const v=fall.body(F),r=b.head.rotation;r.set(mix(r.x,v[9],falls),mix(r.y,v[10],falls),mix(r.z,v[11],falls))}
   if(slept){b.head.rotation.x+=.3*slept;b.head.rotation.z+=.22*slept}

   if(pained)b.head.quaternion.premultiply(pained.head);
   if(backR)b.head.quaternion.slerp(R.head,backR);
   // Faces: brows, eyes and the corners of the mouth.
   const bother=mind.nerves||0,think=sin(t*.83)*sin(t*.37+1);
   const pain=clamp(hurtW+jolt*1.2),effort=max(drive,load*.6,parry);
   const up=spring('up',(mind.up||0)+.35*think+.9*max(0,stress)+mien.up+.7*asks*speech+.25*heed+.6*greeting-.7*effort+.3*pain,80,15,delta);
   const slant=spring('slant',(mind.slant||0)-1.1*effort+.9*pain-.35*stance+mien.slant,70,14,delta);
   b.brows.forEach((o,i)=>{const s=i?1:-1;o.position.y=browY+.0026*up+(i?.0009:-.0009)*think;o.rotation.z=-s*(.13*slant)});
   const smile=spring('smile',(mind.smile||0)*(1-.5*stance)+mien.smile+(mind.smile>-.2?.35*greeting:0)-.9*pain-.4*effort,60,14,delta);
   b.smile.position.y=smileY+.0024*smile;b.smile.scale.x=1+.05*smile+voice*(.09*sin(t*6.7)-.05);
   b.jaw.rotation.x=(.014+.118*syllable)*voice+.13*hurtW+.1*clamp(jolt)+.055*phaseLean*(action==='heavy'||action==='lunge'?1.6:1)+.02*run*(1+breath)+.12*gasp*(1+.4*sin(time*7.5))+sung*(.115+.07*sin(time*2.1)+.035*sin(time*3.3))+.2*singing*(1+.12*sin(time*11))+(action==='chorus'?.17*ramp(.05,.3,F)*(1-ramp(.7,1,F)):0);
   if(part&&stance>.1){const cry={aria:.13,choir:.2,high:.27,whisper:.05,voices:.17,toll:.22,burn:.1}[action];if(cry)b.jaw.rotation.x+=cry*ramp(.47,.55,F)*(1-ramp(.72,.95,F))+(action==='high'?.1*ramp(.14,.26,F)*(1-ramp(.72,.95,F)):0)}
   // Somebody else's words in his mouth.
   if(b.rays&&action==='song')b.jaw.rotation.x+=(.03+.13*syllable)*ramp(.26,.32,F)*(1-ramp(.72,.8,F));
   if(p.mute)b.jaw.rotation.x=0;
   // Blinks come irregularly, sometimes twice, and often with a turn of the head.
   const rhythm=mind.nerves?1.9:3.3,beat=Math.floor(t/rhythm),since=t-(beat+.15+.7*hash(beat))*rhythm,double=hash(beat+50)>.74?1-ramp(0,.075,abs(since-.24)):0;
   const blink=max(1-ramp(.015,.085,abs(since)),double);
   b.eyes.scale.y=max(.034,(1-.17*effort-.3*pain+.05*up-.05*smile)*(1-blink)-.932*max(knock,ramp(.3,.8,lying))-.42*sung*(1-blink)-.93*hum*(1-blink)*(p.duet?1:.8)-.35*sat*(1-.8*jailed)*(p.dock&&!p.kid?1:.3)*(1-blink)-(jailed&&p.dock==='souffleur'?.62*jailed*(1-blink)*(1-speech):0)-.3*knees-slept);
   const glance=Math.floor(t*(.55+bother*.7)),dart=(hash(glance+7)-.5)*(speech?1.1+bother*1.6:1.5)*(hash(glance+90)>(speech?.62-bother*.35:.4)?1:.12)*(1-.75*heed);
   b.gaze.position.x=spring('gaze',.0021*clamp(dart+turnHead*2.5+2.2*(seen-look),-1,1),420,34,delta);b.gaze.position.y=.0006*sin(glance*2.3)-.0008*examining;
   // The case lies on the hip and goes along when the cloth under it billows.
   const puff=coat?clamp(coat.swell,-.075,.1):0;
   b.pack.rotation.set(.043+spring('packX',.05*abs(step)+.033*sway+.15*run*(1+.5*cos(2*stride))+way.pushZ*.02+(coat?clamp(1.5*puff,-.04,.15)-.06:0),85,7,delta),(coat?.56:0)+.022*step,spring('packZ',.06*step-way.turn*.05+way.pushX*.012,85,7,delta),coat?'YXZ':'XYZ');
   if(b.coat)b.pack.position.set(packAt.x-.53*puff,packAt.y,packAt.z-.85*puff);

   for(let j=0;j<6;j++)values[j]=mix(hold[j],ward0[j],stance);
   if(strokes){
     for(const [from,to,aim] of strokes)sample(values,aim,ramp(from,to,F));
     sample(values,ward0,ramp(.8,1,F));
   }else if(drawn){const v=drawn.hand(F);for(let e=0;e<6;e++)values[e]=v[e]
   }else if(hit){
     // The swing itself keeps its timing: chamber, blow at 58%, back to guard.
     const gesture=attacks[action==='heavy'?2:action==='lunge'?3:abs(variant)%2];
     sample(values,gesture[0],prep);
     sample(values,gesture[1],ramp(.342,.58,F));
     sample(values,gesture[2],ramp(.58,.8,F));
     sample(values,ward0,ramp(.79,1,F));
   }
   // The point of the weapon is never still, least of all while he waits.
   const idle0=foe?stance*(1-ramp(.02,.2,hit?F:hurtW))*(1-knees)*(action==='ready'?1:.3):0;
   if(idle0&&poise.tip){const [across,up,quick]=poise.tip;values[3]+=across*idle0*sin(quick*t);values[4]+=up*idle0*cos(quick*t);values[0]+=.12*across*idle0*sin(quick*t-.6);values[1]+=.16*up*idle0*cos(quick*t-.6)}
   if(examining)sample(values,inspect,examining);
   if(parry)sample(values,block,parry);
   if(knock)sample(values,fallen,knock);
   if(hurtW)sample(values,hurt,hurtW);
   if(healing&&!p.hero)sample(values,heal,healing);
   if(warding)sample(values,ward,warding);if(gasp)sample(values,p.tool==='rapier'?beaten.rapier:spent,gasp);if(shaded)sample(values,lowered,shaded);if(knees)sample(values,beaten[p.tool]||beaten[p.yields]||beaten[2],knees);
   b.cane.scale.setScalar(max(.001,1-ramp(.1,.5,laid)));
   if(singing)sample(values,[-.6,1.16,.2,-.42,.88,.2],singing);
   if(dodge)sample(values,[-.43,1.06,.47,-.909,.21,.328],dodge);
   if(!hit){values[1]-=.05*jolt;values[2]-=.07*jolt}
   for(const l of b.sides){
     const s=l.s,footPhase=-s*step;
     const sole=soles[s<0?0:1];gait(way.phase+(s>0?0:PI),run);
     o.copy(l.thigh.position).applyQuaternion(wq).add(b.waist.position);
     dest.set(sole.x,sole.y,sole.z);spin(rq,sole.pitch,sole.yaw,0);
     f.set(.23*s*(1-.5*walkMix)+sin(sole.yaw)*.4+(s>0?.9:.2)*s*lying,(craft?1.05*(kicked(action,abs(variant),F,s)?.k||0):0)-.55*lying,1-.75*lying);if(legsR){const v=R.feet[s<0?0:1].knee;f.lerp(g.fromArray(v),legsR)}
     limbs(wq,l.thigh,l.knee,l.foot,dest,f,rq,null,1,max(walkMix,loose,legsR));
     const n=s<0?0:1,tail=b.tails[n];
     if(p.lady)tail.rotation.set(.01*sin(t*1.7)+.3*leanZ,.018*sin(t*1.9)+spring('gown',-way.turn*.06,30,6,delta)*.5,.006*sin(t*1.42)+.3*leanX);
     else tail.rotation.set(
       spring('tx'+n,.033+.075*walkMix+.17*run+.09*max(0,foot.z*2)*walkMix+.02*sin(t*2.7+.61*s)+.107*phaseLean+.18*dodge+.19*knock+clamp(way.pushZ*.016,-.12,.3)+.12*jolt,75,8.5,delta),
       spring('ty'+n,.045*s+.089*step+.079*twist-way.turn*.05,60,7,delta),
       spring('tz'+n,.031*s+.049*s*abs(footPhase)+.072*dodge*side+.104*s*phaseLean+way.pushX*.01+.02*s*abs(way.turn),60,7,delta));
     o.copy(b.chest.position).applyQuaternion(wq).add(b.waist.position);
     o.add(g.copy(l.arm.position).add(l.collar.position).applyQuaternion(cq));
     const armPhase=s*late;
     const reach=walkMix*(.157+.143*run);
     const armIdle=.027*sin(1.7*t+s)+.015*breath;
     const activeHand=p.armed&&s<0;
     if(activeHand){
       dest.set(values[0]+s*.017*sway-.016*walkMix,values[1]+bounce+.043*walkMix+.077*run+.009*breath,values[2]+armPhase*reach+.013*sway+.08*leanZ);
       q.set(values[3]-.087*walkMix,values[4]+.026*armPhase,values[5]+.41*armPhase+.26*run).normalize();
       if(p.hero)stick(F,run,healing,1-max(stance,examining,sat,knees),L?L[10]*leisure:0);
       if(tuck){dest.x=mix(dest.x,-.27,tuck);dest.y=mix(dest.y,.47,tuck);dest.z=mix(dest.z,.36,tuck);if(p.hero)q.lerp(g.set(-.93,.22,.28),ramp(0,.6,tuck)).normalize()}
       armQ.setFromUnitVectors(down,q);
       if(p.tool)steady(grips[0],armQ,q,delta?1-Math.exp(-delta*7):1);
       // Slight angle toward the thumb.
       armQ.multiply(spin(rq,0,.07,0));
     }else{
       const carrying=p.hero&&s>0;
       const forward=carrying?.19:.071;
       const spread=carrying?.352:.307;
       const holdingBoth=!p.hero&&(p.id==='greta'||p.id==='pimm'||p.id==='marlowe');
       let X=s*spread+.014*sway;
       let Y=(carrying?.955:.87)+.026*walkMix+.093*run+bounce;
       // Whoever carries a light holds that arm calmer.
       let Z=forward+armPhase*reach*(carrying?.55:1)+armIdle+(carrying?.045*walkMix+.05*run:0);
       const book=p.id==='marlowe'||p.id==='pimm';
       const flowers=p.id==='greta';
       const news=p.id==='pip'&&s>0;
       if((holdingBoth||news)&&!vMove){
         X*=flowers?.246:book?(s<0?.21:.366):.65;
         Y+=(s<0?.119:.143)+(news?.126:0)+(holdingBoth?.035:0);
         Z+=s>0?.236:.189;
       }
       if(!carrying){
         Y+=.011*breath;
         if(s<0&&holdingBoth){Y-=.047;Z-=.021}
         if(p.id==='barnaby'){Z+=.094;Y-=.056}
       }else{
         Y+=.012*breath+.116*examining+.17*cheer+.2*seek;X+=.05*seek;
         Z+=.174*examining+.12*seek;
       }
       X+=s*.054*run;
       if(stance){
         X=mix(X,carrying?.465+.069*dodge:.152,stance)+.064*phaseLean;
         Y=mix(Y,carrying?1.215:1.291,stance)-.18*dodge-.111*phaseLean+.051*parry-.068*hurtW-.777*knock+.06*jolt;
         Z=mix(Z,carrying?.213:.402,stance)-.272*phaseLean-.056*parry-.156*knock-.05*jolt;
       }
       if(B){X+=B[11];Y+=B[12];Z+=B[13]}if(S)Y+=S[7];if(L&&carrying){X+=L[11]*leisure;Y+=L[12]*leisure;Z+=L[13]*leisure}
       if(mass){X+=mass*.03*drive;Y+=mass*(.05*load-.02*drive);Z+=mass*(.1*load-.05*drive)}
       if(tuck){X=mix(X,.43,tuck);Y=mix(Y,.6,tuck);Z=mix(Z,.3,tuck)}
       if(carrying&&healing){X=mix(X,.12,healing);Y=mix(Y,1.255,healing);Z=mix(Z,.43,healing)}
       dest.set(X,Y,Z);
       if(book&&s>0)spin(armQ,-.19+.037*speech, -.173,.132+.02*sin(t*2.7));
       else if(flowers&&s>0)spin(armQ,.174+.083*sin(t*2.18),.314,-.189);
       else if(news)spin(armQ,-.26,.19,.54);
       else spin(armQ,carrying?.043:-(holdingBoth?.43:0)-.588*stance,carrying?.171:-s*.218,-s*.104+.039*armPhase);
     }
     // Holt keeps his free hand up as a guard, palm to the opponent.
     if(!activeHand&&!p.hero&&p.armed&&stance){
       dest.x+=.07*stance;dest.z+=.05*stance;
       aq.setFromUnitVectors(down,f.set(-s*.3,.8,.5).normalize());armQ.slerp(aq,stance*(1-knock));
     }
     // A fencer's free arm stands high behind him and drops as he lunges.
     if(p.tool==='rapier'&&!activeHand&&stance){
       const k=stance*(1-knock)*(1-gasp),l=hit?ramp(.4,.55,F)*(1-ramp(.72,.95,F)):0,low=action==='finale'?ramp(.02,.15,F)*(1-ramp(.27,.42,F)):0;
       f.set(mix(.47,.62,l),mix(1.47,1.2,l)+.01*breath,mix(-.08,-.24,l));if(low)f.lerp(g.set(.12,1.02,.44),low);dest.lerp(f,k);
       f.set(mix(.25,.9,l),mix(1,-.05,l),mix(.1,-.5,l));if(low)f.lerp(g.set(-.75,-.1,.35),low);armQ.slerp(aq.setFromUnitVectors(down,f.normalize()),k);
     }
     // Free hands of case 3 rest on rope, score or badge, or help with the weapon.
     const easy=!activeHand&&resting[s];
     if(easy){
       const [to,fingers,roll]=easy,k=(p.dock==='patrol'?1-capped:1)*(1-stance)*(p.lamp?1:1-.8*run);
       f.set(s*to[0],to[1]+bounce+.006*breath+(p.lamp?.012*sin(t*.9):0)-(p.seated?0:.95*sat*(.942-height)),to[2]+.004*breath+(p.seated?0:.1*sat));dest.lerp(f,k);
       aq.setFromUnitVectors(down,f.set(s*fingers[0],fingers[1],fingers[2]).normalize()).multiply(bq.setFromAxisAngle(down,s*roll));armQ.slerp(aq,k);
     }
     // In the armchair the head rests on the left hand and goes with it.
     if(p.slouch&&s>0&&sat){
       f.set(.128,1.59,.05).sub(g.set(0,1.537,0)).applyQuaternion(b.head.quaternion).add(b.head.position).applyQuaternion(cq).add(g.copy(b.chest.position).applyQuaternion(wq)).add(b.waist.position);dest.lerp(f,sat);
       aq.setFromUnitVectors(down,f.set(-.4,.88,-.16).applyQuaternion(b.head.quaternion).applyQuaternion(cq).normalize()).multiply(bq.setFromAxisAngle(down,.5));armQ.slerp(aq,sat);
     }
     if(singing&&!activeHand){dest.lerp(f.set(.6,1.3+.02*sin(time*1.4),.24),singing);armQ.slerp(aq.setFromUnitVectors(down,f.set(.8,.35,.45).normalize()).multiply(bq.setFromAxisAngle(down,1.5)),singing)}
     // Both hands of the prompter, the left one with the phial.
     if(part){
       const a=part[s<0?0:1],along=craft&&s>0?lead(p.duet,action==='ready'||scoreOf(p)[action]?action:'ready'):0;if(along){const r=part[0],n=Math.hypot(r[3],r[4],r[5]);for(let e=0;e<3;e++){a[e]=r[e]+r[e+3]/n*along;a[e+3]=r[e+3]}a[6]=r[6]}
       const k=s<0||p.duet!==true?stance:max(stance,ramp(0,.4,kindle));
       f.set(a[0],a[1]+.008*breath+(a[7]?0:air),a[2]);
       if(a[7]){g.copy(f).sub(axis.set(0,1.077,0)).applyQuaternion(cq);g.add(axis.copy(b.chest.position).applyQuaternion(wq)).add(b.waist.position);f.lerp(g,a[7])}
       else f.y+=.012*sway*(1-knees);
       dest.lerp(f,k);aq.setFromUnitVectors(down,f.set(a[3],a[4],a[5]).normalize()).multiply(bq.setFromAxisAngle(down,s*a[6]));armQ.slerp(aq,k);
     }
     if((p.tool||yielded&&!part)&&!activeHand&&(hit||warding||gasp||yielded)){
       // Both hands on the candlestick wherever the second one reaches it.
       q.set(values[3],values[4],values[5]).normalize();
       if(warding){f.set(values[0],values[1],values[2]).addScaledVector(q,.47);dest.lerp(f,warding);armQ.slerp(aq.setFromUnitVectors(down,q).multiply(bq.setFromAxisAngle(down,2.6)),warding)}
       else if(gasp){dest.lerp(f.set(.2,.74,.36),gasp);armQ.slerp(aq.setFromUnitVectors(down,f.set(-.25,-.75,.6).normalize()),gasp)}
       else if(yielded){dest.lerp(single?f.set(.17,.66,.3):f.set(.12,.62,.3),yielded);armQ.slerp(aq.setFromUnitVectors(down,f.set(-.35,-.6,.7).normalize()),yielded)}
       else if(twohanded&&!singing){f.set(values[0],values[1],values[2]).addScaledVector(q,-.105);const k=gripped=mix(gripped,(1-ramp(.5,.66,f.distanceTo(o)))*ramp(0,.2,G)*(1-ramp(.85,1,F)),follow(16));dest.lerp(f,k);armQ.slerp(aq.setFromUnitVectors(down,q),k)}
     }
     // The arm goes up before the eyes when the lantern flares.
     if(shaded&&!activeHand&&!part){dest.lerp(f.set(-.02,1.665,.27),shaded);armQ.slerp(aq.setFromUnitVectors(down,f.set(-.92,.36,.02).normalize()).multiply(bq.setFromAxisAngle(down,1.3)),shaded)}
     if(idle0&&poise.hands&&!(activeHand&&poise.tip)){const [x,y,z,quick]=poise.hands[s<0?0:1],a=quick*t+(s<0?0:1.7);dest.x+=x*idle0*sin(a);dest.y+=y*idle0*cos(a);dest.z+=z*idle0*sin(a*.5+1)}
     // On a seat or on the knees the hands go with the body.
     if(laid&&!p.wrapped&&!p.scribe&&!p.duet&&!p.slouch&&jailed<.5){
       const S=sat>knelt,k=laid;
       if(S)f.set(s*.07,.965+.012*s,.3);else f.set(s*.095,1.665,-.1);
       if(S)f.y=height+.09;else f.sub(g.set(0,1.077,0)).applyQuaternion(cq).add(b.chest.position.clone().applyQuaternion(wq)).add(b.waist.position);
       dest.lerp(f,k);aq.setFromUnitVectors(down,S?f.set(-s*.5,-.45,.75).normalize():f.set(-s*.8,.35,-.35).normalize());if(S)aq.multiply(bq.setFromAxisAngle(down,s*.6));armQ.slerp(aq,k);
     }
     if(jailed>.002)captive(s,height,t);
     if(craft&&lasts>.002&&poses[lasting])lastingHand(s,poses[lasting][s<0?0:1],lasts*(1-stance),t);
     // Asleep: both hands under the cheek.
     if(slept){
       f.set(s<0?-.075:-.045,(s<0?1.5:1.43)-1.077,s<0?.13:.17).applyQuaternion(cq).add(g.copy(b.chest.position).applyQuaternion(wq)).add(b.waist.position);dest.lerp(f,slept);
       aq.setFromUnitVectors(down,f.set(s<0?.1:-.35,.95,.25).applyQuaternion(cq).normalize()).multiply(bq.setFromAxisAngle(down,s*1.3));armQ.slerp(aq,slept);
     }
     // Everyone rests in their own way: Price with his thumbs in the belt,
     // Halloway wringing his hands, Kit with one fist in the coat.
     const own=!vMove&&!p.armed;
     if(own){
       const rub=.012*sin(t*2.6+s)*(1+.5*sin(t*.9));
       if(p.id==='price'&&!(p.lamp&&s>0)){dest.set(s*.212,1.0,.158);spin(armQ,-1.0,-s*.95,s*.35)}
       else if(p.id==='halloway'){dest.set(s*.036,1.075+.05*(s<0?1:0)+rub,.262+.5*rub+(s<0?.02:0));spin(armQ,-1.25,-s*.75,-s*.35)}
       else if(p.id==='kit'&&s<0){dest.set(-.19,.93,.09);spin(armQ,-.45,.5,.1)}
     }
     // At the loom the shuttle goes from hand to hand.
     if(woven>.002&&!activeHand){
       const w=1.7*time,cast=sin(w)*.5+.5*sin(w)**3,k=woven*(1-stance);
       f.set(s*.15+.085*cast,1.05+.03*max(0,-s*sin(w))+.006*breath,.43+.035*cos(w)*s);dest.lerp(f,k);
       armQ.slerp(aq.setFromUnitVectors(down,f.set(-s*.28,-.18-.12*s*cast,.95).normalize()).multiply(bq.setFromAxisAngle(down,s*.15)),k);
     }
     // Arms hang from the shoulders: they go where hips and chest take them.
     if(E&&!activeHand){const n=s<0?18:21,k=p.hero?.6:1;dest.x+=k*(E[0]-.42*(E[5]+E[8]))*SZ/SX;dest.z+=k*(E[2]+.42*(E[3]+E[6]));dest.add(f.set(E[n],E[n+1],E[n+2]).applyQuaternion(cq));
      // The lantern stays clear of the coat.
      if(p.hero&&dest.x<.33)dest.x=.27+.06*Math.exp((dest.x-.33)/.06)}
     // Hands follow the words, then return to where they rest.
     let handed=0,close=0;
     if(!(activeHand||laid>.3&&!p.wrapped&&!p.scribe&&!p.slouch&&!(p.duet&&sat>knelt&&jailed<.5)||vMove||stance>.3))for(const {act,v:k} of doings){
       const mine=k&&act?.hands.find(h=>!h[0]||h[0]===s);if(!mine)continue;
       const [,to,fingers,held,empty]=mine,roll=full(s)?held:empty,small=.018*voice;
       if(act.touch){
        trace(b.head,dabAt,dabQ);lay(contacts[act.touch+s],sin(t*2.7),dabAt,dabQ,b.head.scale,f,aq);
        dest.lerp(f,k);dest.z+=.05*(1-handed)*sin(k*PI);armQ.slerp(aq,k);handed=max(handed,k);close=mix(close,act.close,k);continue;
       }
       f.set(s*to[0]+s*small*sin(t*4.3),to[1]+small*cos(t*3.1)-(to[0]>.17?.032:.01)*accent,to[2]+small*sin(t*3.7)+(to[0]>.17?.02:0)*accent);
       if(p.duet&&sat){f.y-=.8*sat*(.942-height);f.z+=.1*sat}
       if(p.scribe&&s<0){f.x+=.03*sin(t*1.7)+.005*sin(t*19)*voice;f.y+=.005*sin(t*23)*voice}
       const arc=(1-handed)*sin(k*PI);dest.lerp(f,k);dest.z+=.07*arc;dest.x+=s*.05*arc;
       aq.setFromUnitVectors(down,f.set(s*fingers[0],fingers[1],fingers[2]).normalize());
       bq.setFromAxisAngle(down,s*(roll+.12*small*sin(t*4)));aq.multiply(bq);armQ.slerp(aq,k);
       handed=max(handed,k);close=mix(close,act.close,k);
     }
     if(!p.hero){
       // A wrist turns with the arm, never quicker than its owner could.
       const w=wrists[s<0?0:1];if(delta&&w.known&&(p.dock&&!p.armed||stance<.3&&!activeHand)){w.rotateTowards(armQ,delta*(stance>.3?18:9));armQ.copy(w)}else{w.copy(armQ);w.known=true}
     }
     const bent=p.id==='price'&&own&&!(p.lamp&&s>0)?1-.75*handed:p.hero&&s>0?.7*healing:0;
     // Overhead the elbow points outward, so the arm never snaps over.
     // A hand at the own face keeps the elbow down.
     const over=ramp(1.4,1.72,dest.y)*(1-close);
     if(twohanded&&s>0){
       // The free hand follows the grip, but never through its own shoulder
       // and never faster than a wrist can turn.
       if(delta&&palm.known){f.subVectors(dest,freeAt);dest.copy(freeAt).add(f.clampLength(0,delta*5.5))}freeAt.copy(dest);
       f.subVectors(dest,o);f.z=max(f.z,.1);dest.copy(o).add(f);const near=f.length();if(near<.2)dest.copy(o).addScaledVector(f.divideScalar(near),.2);
       if(delta&&palm.known){palm.rotateTowards(armQ,delta*16);armQ.copy(palm)}else{palm.copy(armQ);palm.known=true}
     }
     // No hand goes through its own shoulder: near it, it passes in front, on a rounder way.
     if((part||foe&&activeHand&&p.tool)&&bound<.3&&close<1){
       const free=(part?1-part[s<0?0:1][7]:1)*stance*(1-close);f.subVectors(dest,o);if(part)f.z=max(f.z,-.12+.3*(1-ramp(.12,.3,abs(f.x))));f.z+=.5*max(0,.36-f.length());
       const near=max(.001,f.length());if(near<.46)f.multiplyScalar((.23+near*near/.92)/near);dest.lerp(f.add(o),free);
     }
     if(falls){
       const v=fall.hands(F),n=s<0?0:6;dest.lerp(f.set(v[n],v[n+1],v[n+2]),falls);
       armQ.slerp(aq.setFromUnitVectors(down,f.set(v[n+3],v[n+4],v[n+5]).normalize()),falls);
     }
     const given3=s<0?armsR:armsL;
     if(R&&!p.hero&&given3<1){const k=part?1-part[s<0?0:1][7]*stance:1;dest.lerp(f.copy(dest).sub(lent.from).applyQuaternion(lent.q).add(lent.to),k);armQ.slerp(aq.copy(lent.q).multiply(armQ),k)}
     if(given3){const v=R.hands[s<0?0:1],long=-(l.elbow.position.y+l.hand.position.y)/.588;dest.lerp(f.fromArray(v.p).multiplyScalar(long).applyQuaternion(cq).add(o),given3);armQ.slerp(aq.copy(cq).multiply(v.q),given3)}
     // In a roll the cane lies flat before it would reach into the ground.
     if(tumble&&activeHand){
      f.set(0,cos(flip),-sin(flip));g.copy(down).applyQuaternion(armQ);const least=(.05-.52*(1-cos(flip))-dest.dot(f))/.84,now=g.dot(f);
      if(now<least){axis.copy(g).addScaledVector(f,-now).normalize().multiplyScalar(sqrt(max(0,1-least*least))).addScaledVector(f,least);armQ.premultiply(aq.setFromUnitVectors(g,axis))}
     }
     // After a hit the shoulder follows through, and the hand goes round it.
     if(mass&&activeHand){
       f.subVectors(dest,o);const near=f.length(),room=.27*ramp(.58,.67,F)*(1-ramp(.88,1,F));
       if(near<room){f.z+=room-near;dest.copy(o).addScaledVector(f.normalize(),room)}
     }
     f.set(s*mix(mix(.289,.95,bent),1.25,over),mix(-.73,-.3,over),mix(mix(-1,-.45,bent),.15,over)).lerp(p.duet?axis.set(s*1.15,-.65,-.3):elbowOut,p.duet?stance:s>0&&p.tool==='rapier'?stance:s>0&&twohanded?gripped:0);if(p.slouch&&s>0)f.lerp(axis.set(.42,-1,.12),sat);
     if(p.hero&&healing)f.lerp(g.set(s*.85,-.75,.3),healing);
     if(close)f.lerp(g.set(s*.2,-1,.45),close*ramp(1.25,1.45,dest.y));
     if(falls)f.lerp(g.set(s*1.1,mix(-.4,.5,lying),mix(-.7,-.25,lying)),falls);
     if(given3)f.lerp(g.fromArray(R.hands[s<0?0:1].elbow).applyQuaternion(cq),given3);
     // The shoulder goes along with the arm: once to see where the arm wants to
     // go, then again from the lifted shoulder.
     const soft=p.hero?hit?0:1:p.duet||p.tool?0:1-ramp(0,.3,stance);
     limbs(cq,l.arm,l.elbow,l.hand,dest,f,armQ,p.hero?null:wishes[s<0?0:1],1,soft,jumped?0:delta);
     shrug(l.collar,s,g.copy(h).applyQuaternion(rq.copy(cq).invert()),(p.hero?.02:.012)*breath+(L?L[14]*leisure:0)+.03*max(0,stress)*speech+joining*mien.lift+.1*jolt+.07*hurtW+(p.hero?.05*load:0),s<0&&L?-.4*L[14]*leisure:0);
     collarQ.copy(cq).multiply(l.collar.quaternion);o.copy(b.chest.position).applyQuaternion(wq).add(b.waist.position).add(g.copy(l.collar.position).applyQuaternion(cq)).add(g.copy(l.arm.position).applyQuaternion(collarQ));
     limbs(collarQ,l.arm,l.elbow,l.hand,dest,f,armQ,p.hero&&s>0?null:grips[s<0?1:2],delta?1-Math.exp(-delta*7):1,soft,jumped?0:delta,true);
     if(p.hero&&s>0){fore[0].copy(h).multiplyScalar(-l.elbow.position.y).add(o);fore[1].copy(dest)}
     if(activeHand)b.flames.forEach(torch=>upright(torch,armQ));
     if(activeHand&&b.clapper)rel(b.clapper,armQ,spin(rq,1.5*lean.x+.05*sin(t*2.3),0,1.5*lean.z+.06*sin(t*1.9)));
     if(activeHand){
        b.cane.rotation.set(0,0,0);
     }else if(p.hero||(p.lamp||p.pail)&&s>0){
        // The lantern is a pendulum: it hangs back, overtakes and settles.
        const swingX=spring('lampX',-.3*armPhase+.22*run*cos(stride)-.29*phaseLean-.156*dodge+clamp(way.pushZ*.05,-.5,.6)+.5*jolt,42,3.6,delta);
        const swingZ=spring('lampZ',.12*step-.249*dodge*side-clamp(way.pushX*.045,-.45,.45)+way.turn*.05,42,3.6,delta);
        spin(rq,clamp(swingX,-.95,.95)+.03*cos(t*1.97),.223*sway+.331*phaseLean,clamp(swingZ,-.8,.8)+.04*cos(t*1.32));
        if(falls){const k=ramp(.27,.36,F);rq.slerp(aq.identity(),k)}
        rel(b.lamp,armQ,rq);
     }
   }
   if(p.lady&&p.duet)widen(max(stance*(1-sat)*(1-knees),0));
   joints.forEach((o,i)=>{if(i>1&&!legs.has(o))settle(i,o)});
   for(const l of b.sides)l.half.quaternion.identity().slerp(l.arm.quaternion,.5);
   if(p.hero)setDown(falls?fall.lamp.free(F):0);
   if(b.cap)headgear();
   if(b.mask)unmask(action,F);
   if(b.phial)prompter(action,F);else if(b.book)b.book.scale.setScalar(max(.001,1-ramp(.02,.4,max(stance,woven,jailed))));
   if(b.webs)spider(action,abs(variant),F,t);
   heavens?.update(action,abs(variant),F,t,delta,stance,knees);craft?.update(action,abs(variant),F,t,delta,stance,knees,bound,lasting,lasts*(1-stance));
   // What he fights with is only there while he fights.
   if(b.hold)b.hold.scale.setScalar(max(.001,p.lady&&p.duet==='plates'?0:b.rays&&action!=='down'?1-ramp(.8,1,knees):ramp(.05,.5,stance)*(action==='down'?1:1-ramp(.3,.6,knees))*(1-(b.rays?0:emptied(action,abs(variant),F)))));
   if(gun)letGo(action,F);
   if(b.pan)b.pan.scale.setScalar(max(.001,action==='flash'?ramp(.02,.16,F)*(1-ramp(.86,.98,F)):0));
   if(b.bell)toll(delta,bodily,hurtW,knees,action==='reel'?ramp(0,.1,F)*(1-ramp(.8,1,F)):0,rim);
   if(renewed)flipDrift=Math.atan2(sin(flipShown-flip),cos(flipShown-flip));
   flip+=flipDrift*fade;
   let drop=p.hero&&action==='roll'&&!tumble?rolled(F)*p.stature:0;if(renewed)dropDrift=dropShown-drop;drop=dropShown=drop+dropDrift*fade;
   flipShown=flip;lastKey=key;lastProgress=progress;
   breeze(delta,state);
   if(spark){spark.flash.value=max(flash*.8,spark.flash.value-delta*4);spark.glow.value=b.flames.length?(1.05+.25*b.flames.length)*(1+.13*sin(time*17+phase)*sin(time*7.1)+1.1*flare)*(1-ramp(.25,.6,max(knelt,doused))):0}
   if(p.hero)linen(delta,action==='heal'?ramp(.14,.68,F):0,run,tuck,time);
   if(coat)drape(delta,flip,middle,time,wish,tuck,drop);
   mesh.rotation.x=flip;mesh.position.set(0,middle*(1-cos(flip))+drop,-middle*sin(flip));
   // On the right side, the hips above the spot where the figure stands.
   mesh.rotation.z=PI/2*slept;if(slept){mesh.position.x+=.94*p.stature*slept;mesh.position.y+=.175*slept*shoulder*p.stature}
 }
 // In the cells: Felix rocks and hums, Lucan studies what his hands have become,
 // Miss Wren sits as if tea were about to be served, Miriam turns to the wall.
 function imprisoned(t,away){
  const k=jailed;
  if(p.dock==='souffleur'){b.chest.rotation.x+=k*(.2+.02*sin(t*1.7));b.chest.rotation.z+=.05*k*sin(t*.85);b.head.rotation.x+=k*(-.06+.03*sin(t*1.7+.6));b.head.rotation.z+=.09*k*sin(t*.85+.4);b.head.rotation.y*=1-.7*k}
  else if(p.dock==='mews'){b.chest.rotation.x+=.12*k;b.head.rotation.x+=k*(.4+.02*sin(t*.6));b.head.rotation.y=mix(b.head.rotation.y,.12*sin(t*.31),k*.85)}
  else if(p.dock==='gouvernante'){b.chest.rotation.x-=.09*k;b.head.rotation.x-=.05*k;b.head.rotation.z*=1-.6*k}
  else if(away){b.waist.rotation.y+=.3*away;b.chest.rotation.y+=.28*away;b.head.rotation.y+=away*(.62-.8*look);b.head.rotation.x+=.16*away}
 }
 function captive(s,height,t){
  const k=jailed,wait=1.4*sin(t*.31+.5*s);let place,fingers,roll;
  if(p.dock==='souffleur'){place=[s*.035,height+.13+.012*s,.46];fingers=[-s*.75,-.1,.65];roll=.9}
  else if(p.dock==='mews'){place=[s*.115,height+.36+.02*sin(t*.4+s),.36];fingers=[-s*.3,.35,.75];roll=1.25+.45*wait}
  else if(p.dock==='miriam'){place=[s<0?.15:-.13,s<0?1.2:1.13,s<0?.175:.205];fingers=[-s*.93,.2,-.2];roll=1.4}
  else{place=[s*.045,height+.1+.014*s,.29];fingers=[-s*.88,-.12,.42];roll=1.15}
  dest.lerp(f.set(place[0],place[1]+.004*sin(t*2.15),place[2]),k);armQ.slerp(aq.setFromUnitVectors(down,f.set(...fingers).normalize()).multiply(bq.setFromAxisAngle(down,s*roll)),k);
 }
 // Tied hands go with the back, busy ones stay where the work is.
 function lastingHand(s,a,k,t){
  f.set(a[0],a[1],a[2]);
  if(a[7]){f.sub(g.set(0,1.077,0)).applyQuaternion(cq).add(axis.copy(b.chest.position).applyQuaternion(wq)).add(b.waist.position)}
  else{f.y+=.007*sin(t*1.9);f.x+=.006*sin(t*2.7)*(lasting==='work'?1.6:1)}
  dest.lerp(f,k);f.set(a[3],a[4],a[5]).normalize();if(a[7])f.applyQuaternion(cq);
  armQ.slerp(aq.setFromUnitVectors(down,f).multiply(bq.setFromAxisAngle(down,s*a[6])),k);
 }
 // The cane is a walking stick: it is set down beside the left foot, the hand
 // passes over it, and it only leaves the ground to swing forward. Running he
 // lets it trail. To dress a wound the right hand goes round the left arm.
 const fore=[vec(.33,1.15,.23),vec(.12,1.255,.43)],around=[vec(),vec(),vec()],LENGTH=.863;
 function stick(F,run,healing,free,tap){
  const plant=free*(1-run);
  if(plant>.01){
   gait(way.phase+way.slip,run,true);
   const on=ramp(0,.29,walk),go=foot.z*on*max(0,way.dirZ),up=1.3*foot.lift*on+min(.07,abs(way.turn)*.035)*(1-on)+tap;
   f.set(dest.x-.045,.024+up,dest.z+.075*(1-on)+.03+.12*on);f.z=mix(f.z,.2+go,on);
   const dx=f.x-dest.x,dz=f.z-dest.z,y=f.y+sqrt(max(.2,LENGTH**2-dx*dx-dz*dz));
   dest.y=mix(dest.y,y,plant);q.lerp(g.set(dx,f.y-y,dz).normalize(),plant).normalize();
  }
  if(run*free>.01){const k=run*free;dest.x-=.02*k;dest.y+=.05*k;q.lerp(g.set(-.2,-.62,-.76),k).normalize()}
  if(healing){
   const [axis,out,over]=around,turn=tau*3*clamp((F-.13)/.58),pull=ramp(.72,.8,F)*(1-ramp(.86,1,F));
   axis.subVectors(fore[1],fore[0]).normalize();out.set(0,1,0).cross(axis).normalize();over.crossVectors(axis,out);
   f.lerpVectors(fore[0],fore[1],mix(.42,.62,clamp((F-.13)/.58))).addScaledVector(over,.105*cos(turn)+.03*pull).addScaledVector(out,-.115*sin(turn)-.14*pull);
   dest.lerp(f,healing);q.lerp(g.set(-.93,-.3-.12*cos(turn),.12+.12*sin(turn)),healing).normalize();
  }
 }
 // Once he lets go, the lantern stands beside him, whatever the hand does.
 const lampHome=b.lamp.position.clone(),handAt=vec(),handTurn=Q();
 function setDown(k){
  if(!k){b.lamp.position.copy(lampHome);return}
  trace(b.sides[1].hand,handAt,handTurn);handTurn.invert();
  b.lamp.position.copy(lampHome).lerp(f.set(fall.lamp.x,.427,fall.lamp.z).sub(handAt).applyQuaternion(handTurn),k);b.lamp.quaternion.slerp(handTurn,k);
 }
 // The bandage stays on until the next scene. The scarf blows out behind him.
 let dressed=0;
 function linen(dt,wound,run,tuck,time){
  dressed=dt?max(dressed,wound):wound;b.wrap.scale.set(1,.3+.7*dressed,1).multiplyScalar(dressed>.02?1:.001);
  const v=way.real?max(0,way.ahead):4.1*walk,air=min(1,v/5),flap=air*sin(time*13.5)+.25*sin(time*1.7);
  b.scarf[0].rotation.set(max(-.02,spring('scarfX',.03+.34*air*air+.1*flap+clamp(-way.pushZ*.02,-.2,.35)+.5*tuck,70,7,dt)),.55*air,spring('scarfZ',-way.turn*.09-clamp(way.pushX*.02,-.3,.3)+.05*air*sin(time*8.3),55,6,dt));
  b.scarf[1].rotation.set(max(-.3*air-.03,spring('scarfEnd',-.16*air*air+.3*air*sin(time*13.5-1.4)+clamp(-way.pushZ*.03,-.2,.5),60,5,dt)),0,spring('scarfTwist',-way.turn*.12+.12*air*sin(time*9.1-1),45,5,dt));
 }
 // The coat hangs from the hips, lies over the legs and answers to every start,
 // stop and turn. In a roll its own weight pulls it the other way.
 const coat=b.coat&&createCoat(b.coat),limbsNow=Array.from({length:4},(_,i)=>[0,0,0,0,0,0,...(i%2?[.07,.08]:[.094,.072])]),jointAt=vec(),jointQ=Q();
 let spun=0;
 function drape(dt,flip,middle,time,wish,tuck,drop){
  b.sides.forEach((l,i)=>{const [up,low]=[limbsNow[i*2],limbsNow[i*2+1]];
   trace(l.thigh,jointAt,jointQ);up[0]=jointAt.x;up[1]=jointAt.y;up[2]=jointAt.z;trace(l.knee,jointAt,jointQ);up[3]=low[0]=jointAt.x;up[4]=low[1]=jointAt.y;up[5]=low[2]=jointAt.z;trace(l.foot,jointAt,jointQ);low[3]=jointAt.x;low[4]=jointAt.y;low[5]=jointAt.z});
  const k=cos(flip),s=sin(flip),spin=dt?clamp((way.turn-spun)/dt,-40,40):0;spun=way.turn;
  coat.update(dt,limbsNow,{gy:-7*k,gz:7*s,uy:k,uz:-s,floor:(y,z)=>middle+drop+(y-middle)*k-z*s,wx:-way.side,wz:-(way.real?way.ahead:wish*4.1),ax:-.6*way.pushX,az:-.6*way.pushZ,turn:way.turn,spin:.5*spin,time,tuck});
 }
 // A flame stands upright whatever the stick does, and trails when it is swung.
 const blown=vec(),seen=vec(),lean=vec(),chain=vec(),chainQ=Q();
 const trace=(o,at,turn)=>{at.set(0,0,0);turn.identity();for(let n=o;n!==c.bones[0];n=n.parent){at.multiply(n.scale).applyQuaternion(n.quaternion).add(n.position);turn.premultiply(n.quaternion)}};
 let flameTime=0,flare=0;
 function upright(torch,hand){
  const i=b.flames.indexOf(torch),flick=.5+.5*sin(flameTime*13+i*2.1)*sin(flameTime*7.3+i);
  rel(torch,hand,spin(rq,lean.x+.06*sin(flameTime*9+i),0,lean.z+.05*sin(flameTime*11+i*3)));
  if(i===0)flare=wound;
  torch.scale.set(.9+.15*flick,(.88+.3*flick)*(1+.5*min(1,lean.length())),.9+.15*flick).multiplyScalar((1+.75*flare)*max(.001,1-ramp(.25,.6,max(knelt,doused))));
 }
 // In a fight a long skirt follows the legs: knees, toes and heels stay inside.
 const inside=vec(),insideQ=Q();
 function widen(k){
  let front=0,back=0,out=0;
  for(const l of b.sides)for(const [o,near,far,deep] of [[l.knee,.075,.07,.2],[l.foot,.17,.09,.26]]){
   trace(o,inside,insideQ);inside.sub(b.waist.position).applyQuaternion(insideQ.copy(b.waist.quaternion).invert());inside.y-=.101;
   const d=max(.25,-inside.y),r=deep/d;front=max(front,(inside.z+near)/d-r);back=max(back,(far-inside.z)/d-r);out=max(out,(abs(inside.x)+.065)/d-r*1.18)}
  front*=k;back*=k;for(const o of b.tails)o.rotation.x-=(front-back)*.5;
  b.tails[0].scale.set(1+out*k*3,1,1+(front+back)*1.7);b.tails[1].rotation.x-=(front+back)*.5;b.tails[1].rotation.z+=out*k*.8
 }
 // Beaten, the hand opens and the weapon falls beside him. Only Mag Ashdown leans on hers.
 const lies=vec(),liesQ=Q(),gun=b.hold||(p.duet==='lamp'||p.duet==='queen'?b.grasp:null),held0=gun?gun.position.clone():null;
 function letGo(action,F){
  // Whoever gives up has thrown it down before.
  const given=craft&&lasting==='surrender'&&lasts*(1-stance)>.02,k=given?1:action==='down'&&p.duet!=='queen'?ramp(.14,.5,F):0;if(given)F=1;
  if(p.duet==='lamp')held0.y=gun.position.y;
  if(!k){gun.position.copy(held0);gun.quaternion.identity();return}
  trace(gun.parent,lies,liesQ);liesQ.invert();
  // It turns over in the air, hits the ground with its point and settles.
  const fall=k*k,rest=ramp(.5,.72,F),hop=.05*abs(sin(PI*clamp((F-.5)/.22)))*(1-rest*.5);
  axis.set(-.52-.1*k,mix(lies.y-.07,.035,fall)+hop,given?-.02:.34+.12*k).sub(lies).applyQuaternion(liesQ);gun.position.copy(held0).lerp(axis,ramp(0,.35,k));
  tq.setFromUnitVectors(down,(given?before.set(-1,0,.12):before.set(-.45,-.12*(1-rest),1)).normalize()).multiply(chainQ.setFromAxisAngle(down,1.2*k+.25*(1-rest)*sin(F*19)));
  gun.quaternion.identity().slerp(liesQ.multiply(tq),ramp(0,.6,k));
 }
 // Threads: wings behind her that never hold still, and a lash out of each hand
 // that lies curled over her shoulder until the blow rolls it out.
 function spider(action,n,F,t){
  const k=ramp(0,1,webbed),thrust=action==='attack'?ramp(.3,.5,F)*(1-ramp(.55,.6,F)):0,flung=action==='voices'||action==='mask'||action==='toll'?ramp(.1,.5,F)*(1-ramp(.6,.95,F)):0;
  b.snips.forEach((o,i)=>{o.rotation.z=(i?-1:1)*(.05+.02*sin(t*2.3)+.3*thrust)});
  b.webs.forEach((o,i)=>{const s=i%2?1:-1,grown=ramp(i>1?.25:0,i>1?1:.8,k);o.scale.setScalar(max(.001,grown));o.rotation.set(.07*sin(t*1.1+i*1.9)-.16*flung,s*(.1*sin(t*.83+i*1.3)-.25*(1-grown)-.2*flung),s*(.06*sin(t*1.37+i*2.4)+(i>1?-.12:.18)*flung-.5*(1-grown)))});
  b.wound.scale.set(max(.001,mix(.86,1,k)*(k>.01?1:0)),max(.001,k>.01?1:0),max(.001,mix(.86,1,k)*(k>.01?1:0)));
  b.lash.forEach((chain,i)=>{
   const mine=action==='voices'&&n%2===i,both=action==='mask',out=action==='voices'?(n?1:ramp(0,.2,F))*(n<3?1:1-ramp(.8,1,F)):both?ramp(.08,.3,F)*(1-ramp(.75,.95,F)):0;
   chain[0].scale.setScalar(max(.001,out*(mine?mix(.55,1,ramp(.45,.56,F)):both?.7:.45)));
   const curl=mine?mix(.95,-.12*(1-ramp(.56,.75,F)),ramp(.46,.57,F)):both?-.1:.3;
   chain.forEach((o,j)=>{o.rotation.set((j?1:.4)*curl+.13*sin(t*5.2-j*1.1+i*2),0,.11*sin(t*4.1-j*1.3+i))});
  });
 }

 let doused=0;
 function breeze(dt,state){
  flameTime=state.time||0;doused=state.action==='down'?clamp(state.progress||0):0;
  if(!b.flames.length&&!b.clapper)return;
  trace(b.cane,seen,chainQ);seen.add(xform.position);if(dt){chain.subVectors(seen,blown).divideScalar(dt);const k=1-Math.exp(-dt*22);lean.x=mix(lean.x,clamp(-chain.z*.28,-1.2,1.2),k);lean.z=mix(lean.z,clamp(chain.x*.28,-1.2,1.2),k)}else lean.set(0,0,0);blown.copy(seen);
 }
 // The cap travels between the left hand and the head.
 const capAt=vec(),capQ=Q(),capTo=vec(),capToQ=Q(),worn=vec(),held=Q().setFromEuler(new T.Euler(-1.25,.1,1.45,'YXZ'));
 function headgear(){
  trace(b.sides[1].hand,capAt,capQ);capAt.add(worn.set(-.055,-.085,.045).applyQuaternion(capQ));capQ.multiply(held);
  trace(b.head,capTo,capToQ);capTo.add(worn.set(0,.203,0).multiply(b.head.scale).applyQuaternion(capToQ));
  const k=ramp(0,1,capped);b.cap.position.lerpVectors(capAt,capTo,k);b.cap.position.z+=.12*sin(PI*k);b.cap.quaternion.copy(capQ).slerp(capToQ,k);b.cap.scale.copy(b.head.scale);
 }
 // The mask sits on the face or hangs in the left hand. Beaten, he takes it off.
 const faceAt=vec(0,1.69-1.537,.1),dangling=Q().setFromEuler(new T.Euler(.25,1.5,.1,'YXZ'));
 function unmask(action,F){
  const k=ramp(0,1,masked*(1-(action==='down'?ramp(.3,.75,F):0)));
  trace(b.sides[1].hand,capAt,capQ);capAt.add(worn.set(-.03,-.115,.055).applyQuaternion(capQ));capQ.multiply(dangling);
  trace(b.head,capTo,capToQ);capTo.add(worn.copy(faceAt).multiply(b.head.scale).applyQuaternion(capToQ));
  b.mask.position.lerpVectors(capAt,capTo,k);b.mask.position.z+=.16*sin(PI*k);b.mask.quaternion.copy(capQ).slerp(capToQ,k);b.mask.scale.copy(b.head.scale);
 }
 // The bell stands by itself. It leans after her when she glides and swings with her blows.
 // It is too heavy to be carried: it walks on its rim, one edge after the other. Knocked
 // silly, it turns on that edge like a coin that is about to fall over.
 function toll(dt,bodily,pain,sunk,dizzy,rim){
  const x=spring('bellX',clamp(-way.ahead*.075-.16*bodily[1]+.05*pain+.012*sin(flameTime*1.1),-.24,.24),38,3.2,dt)+.13*dizzy*sin(flameTime*3.3),z=spring('bellZ',clamp(way.side*.075+.1*bodily[2],-.22,.22)+.012*sin(flameTime*.9),38,3.2,dt)+.6*rim+.13*dizzy*cos(flameTime*3.3);
  b.bell.position.set(b.waist.position.x*(1-sunk),1+.42*Math.hypot(sin(x),sin(z)),b.waist.position.z*(1-sunk)+.02);b.bell.rotation.set(x,.12*b.waist.rotation.y+1.9*rim,z,'YXZ');
 }
 // Book and phial take turns. When he goes down the phial drops and rolls away.
 const inHand=vec(),handQ=Q();
 function prompter(action,F){
  const k=ramp(.02,.4,max(stance,kindle)),lost=action==='down'?ramp(.12,.38,F):0,rolled=action==='down'?ramp(.3,1,F):0;
  b.book.scale.setScalar(max(.001,1-max(k,jailed)));b.phial.scale.setScalar(max(.001,k));b.lens.scale.setScalar(max(.001,ramp(.02,.12,kindle*(1-.8*rolled))));
  trace(b.sides[1].hand,inHand,handQ);inHand.add(worn.set(0,-.065,0).applyQuaternion(handQ));inHand.y+=.052;handQ.identity();
  if(action==='open')inHand.x+=.05;
  if(lost){worn.set(.42+.5*rolled,mix(inHand.y,.036,lost*lost),.42+.3*rolled);inHand.lerp(worn,lost);inHand.y=worn.y+.05*abs(sin(lost*PI*2))*(1-lost);handQ.setFromEuler(E.set(1.45*lost,.9*lost,-5.5*rolled,'YXZ'))}
  b.phial.position.copy(inHand);b.phial.quaternion.copy(handQ);
 }
 const browY=b.brows[0].position.y,smileY=b.smile.position.y;
 update(0);
 return {root:xform,update,get step(){return (way.falls+footing.landed+.5)*PI},lantern,weapon,weaponTip,...(b.cap?{cap(k){capped=clamp(k)}}:{}),...(b.mask?{mask(k){masked=clamp(k)}}:{}),...(b.webs?{web(k){webbed=clamp(k)}}:{}),...(b.hold&&heavens?{shadow:heavens.shadow,cloak:heavens.shadow,jars:heavens.jars}:{}),...(b.lights?{lights:heavens.lights}:{}),...(b.cage?{mantle(k){craft.has.mantle=clamp(+k)}}:{}),...(b.bottle?{bottle(on){craft.has.bottle=on?1:0}}:{}),...(b.flask?{flask(on){craft.has.flask=on?1:0}}:{}),...(p.duet===true||p.bell||b.lights?{glow(k){kindle=clamp(k);mesh.material.userData.glow.value=kindle}}:{}),...(p.ghost?{fade(k){mesh.material.userData.fade.value=clamp(k);mesh.visible=k>.004}}:{}),dispose(){mesh.skeleton.dispose();mesh.geometry.dispose()}};
}
export function createActor(id='player',whole=false){
 if(!Object.hasOwn(sets,id))throw new Error('Unsupported actor: '+id);
 const p={...sets[id],id:sets[id].as||id,hero:id==='player'};
 const c=new Cutter(),b=makeBones(c,p);
 outfit(c,p,b);
 visage(c,p,b);
 props(c,p,b);finishing(c,p,b);
 hang(c,b,{spine:true});
 const mesh=c.finish(p.ghost,p.duet===true||!!p.bell||!!b.lights||!!b.cage);if(p.strides)p.lady=false;if(b.lights)mesh.material.userData.glow.value=1;if(!whole)trim(id,mesh.geometry);
 return rig(c,p,b,mesh,id);
}
