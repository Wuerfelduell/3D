import {clamp,ramp} from './cast-mesh.js';

// The detective's own moves, as key poses over the progress of an action.
// A track runs through its key poses in one curve, without stopping at each.
export function track(keys){
 const n=keys.length,size=keys[0].length-1,out=Array(size),slope=(i,e)=>{
  if(i<1||i>n-2)return 0;const a=(keys[i][e]-keys[i-1][e])/(keys[i][0]-keys[i-1][0]),b=(keys[i+1][e]-keys[i][e])/(keys[i+1][0]-keys[i][0]);
  // Never beyond a key pose: hands would sink into the ground.
  return a*b<=0?0:2*a*b/(a+b);
 };
 return t=>{
  let i=0;while(i<n-2&&keys[i+1][0]<=t)i++;const a=keys[i],b=keys[i+1],d=b[0]-a[0],u=clamp((t-a[0])/d),v=u*u*(3-2*u);
  for(let e=1;e<=size;e++)out[e-1]=a[e]+(b[e]-a[e])*v+d*u*(1-u)*(slope(i,e)*(1-u)-slope(i+1,e)*u);
  return out;
 };
}

// How he goes down. The blow throws him back, the knees give way, for a moment
// he holds on to the cane, then he tips over and lies on the stones beside his
// lantern, which stays standing and goes on burning.
// Hips: height, ahead, to the side, then the turns of hips, back and head.
const body=track([
 [0,   .87,.0,.0,   .0,.19,.0,    .05,-.35,.0,   .05,.15,.0],
 [.1,  .85,-.13,-.02, -.2,.1,.03,  -.24,-.42,.07, -.3,-.12,.05],
 [.27, .6,-.21,-.02, -.05,.05,.04, .1,-.22,.05,   .2,.05,.0],
 [.35, .47,-.24,-.01, .1,.0,.05,   .42,-.1,.06,   .45,.1,-.05],
 [.42, .5,-.24,.0,   .08,-.02,.03, .32,-.08,.04,  .3,.08,-.04],
 [.58, .49,-.23,-.01, .14,-.04,.05, .46,-.02,.07, .52,.06,-.08],
 [.68, .44,-.24,-.02, .5,-.06,.08, .5,.05,.06,    .5,.1,-.12],
 [.8,  .18,-.38,-.02, 1.3,-.06,.12, .06,.1,.02,  -.1,.5,-.12],
 [.86, .185,-.4,-.02, 1.4,-.05,.14, -.03,.12,.0,    -.22,.72,-.1],
 [1,   .16,-.4,-.02, 1.43,-.05,.15, .02,.12,.0,   -.2,.82,-.1]]);
// Right hand and the way the cane points, left hand and the way its fingers point.
const hands=track([
 [0,   -.36,1.07,.36, -.21,.69,.73,  .46,1.2,.21, -.1,-.8,.6],
 [.1,  -.5,1.05,.1, -.7,.3,.65,     .6,1.06,.02, .5,-.8,.3],
 [.27, -.42,.84,.06, -.1,-.9,.42,    .46,.66,.02, .15,-1,.1],
 [.35, -.33,.8,.0, .02,-1,.16,       .4,.44,.0, .05,-1,.1],
 [.42, -.31,.83,.0, .02,-1,.12,      .4,.43,.0, .05,-1,.1],
 [.58, -.3,.82,.01, .02,-1,.12,      .4,.43,.02, .05,-1,.12],
 [.68, -.36,.66,.12, .3,-.8,.5,      .42,.4,.08, .05,-.9,.4],
 [.8,  -.44,.1,.33, .42,-.1,.9,      .4,.12,.24, .02,-.3,1],
 [.86, -.45,.06,.35, .42,-.03,.9,    .4,.065,.27, .0,-.1,1],
 [1,   -.45,.055,.35, .42,-.02,.9,   .4,.06,.27, .0,-.08,1]]);
// Each foot: to the side, ahead, height of the ankle, pitch, turned out.
const feet=[track([
 [0,   .2,-.2,.104,.1,.3],[.1, .2,-.3,.12,.35,.3],[.27, .16,-.52,.12,1.0,.1],[.35, .14,-.64,.095,1.38,.0],[.58, .14,-.64,.095,1.38,.0],[.68, .14,-.66,.1,1.36,.0],[.8, .17,-1.0,.13,1.42,.1],[.86, .19,-1.1,.09,1.5,.2],[1, .2,-1.13,.085,1.52,.25]]),
 track([
 [0,   .2,.1,.104,-.05,.3],[.1, .19,.02,.13,-.1,.3],[.27, .15,-.4,.13,.7,.1],[.35, .13,-.62,.095,1.38,.0],[.58, .13,-.62,.095,1.38,.0],[.68, .15,-.62,.1,1.36,.0],[.8, .24,-.84,.13,1.36,.2],[.86, .3,-.87,.09,1.42,.4],[1, .32,-.88,.085,1.44,.45]])];
export const fall={
 // How far this has taken over from what he did before.
 weight:F=>ramp(0,.09,F),lying:F=>ramp(.64,.84,F),kneeling:F=>ramp(.16,.34,F),
 body,hands,foot:(i,F)=>feet[i](F),
 // From here on the lantern stands on the ground by itself, a step to his left.
 lamp:{x:.47,z:.02,free:F=>ramp(.6,.7,F)}
};

// His three blows. The cane is chambered by .38, meets its mark from .52 on,
// where the rules let it land, passes the middle at .55 at full speed and is
// caught again after .76. The second blow comes back from the left, where the
// first one ended. Hand: place, then where the cane points.
const guard=[-.362,1.065,.361,-.211,.686,.733];
const swing=(...keys)=>track([[0,...guard],...keys,[1,...guard]]);
const first=swing(
 [.3,  -.45,1.67,.05, -.73,.63,-.2],
 [.38, -.46,1.7,.0, -.7,.62,-.34],
 [.55, -.194,1.396,.57, .193,-.224,.968],
 [.76, .15,1.095,.43, .82,-.34,.12],
 [.86, .17,1.06,.38, .84,-.42,-.02]);
const second=swing(
 [.3,  .13,1.36,.29, .8,.42,-.36],
 [.38, .12,1.37,.26, .77,.4,-.48],
 [.55, -.21,1.285,.585, .2,.03,.97],
 [.77, -.56,1.25,.36, -.94,.06,.3],
 [.87, -.6,1.22,.27, -.98,.1,.05]);
const heavy=swing(
 [.32, -.19,1.9,.08, -.09,.72,-.6],
 [.41, -.185,1.95,.02, -.08,.55,-.82],
 [.55, -.153,1.478,.56, .154,-.245,.976],
 [.78, -.09,1.05,.475, .12,-.84,.42],
 [.87, -.09,1.02,.45, .13,-.9,.3]);
// What the body does with it: turn of the shoulders, then hips (forward, round,
// sideways), back (forward, sideways), head (down, sideways), height, weight to
// the side and ahead, and the way of the lantern that keeps the balance.
const rest=Array(14).fill(0),mass=(...keys)=>track([[0,...rest],...keys,[1,...rest]]);
const weights=[
 mass([.3,  -.68, -.04,-.1,.04,  -.06,.1,   .02,-.06, -.01,-.02,-.02, -.04,.04,.06],
  [.38, -.74, -.03,.05,.05, -.08,.11,  .0,-.06,  -.02,-.02,-.02, -.04,.04,.07],
  [.55, .38,  .05,.2,-.03,  .14,-.06,  -.14,.04, -.035,.015,.03, .05,-.02,-.06],
  [.72, .84,  .07,.12,-.05, .2,-.13,   -.24,.12,  -.04,.03,.04,   .06,-.03,-.1],
  [.84, .74,  .05,.06,-.03, .15,-.09,  -.18,.07, -.025,.02,.025, .04,-.02,-.06]),
 mass([.3,  .6,   .02,.2,-.03,  .04,-.08,  .0,.04,  -.03,.02,-.01,  .05,-.02,-.12],
  [.38, .66,  .02,.1,-.04,  .04,-.09,  .0,.05,  -.04,.02,-.01,  .06,-.02,-.14],
  [.55, -.08, .04,-.42,.02, .06,.05,   -.04,-.03, -.05,-.01,.03, -.04,.02,.06],
  [.72, -.66, .03,-.36,.04, .04,.12,   -.03,-.08, -.04,-.03,.03, -.08,.05,.16],
  [.84, -.56, .02,-.14,.03, .03,.08,   -.02,-.05, -.02,-.02,.02, -.05,.03,.1]),
 mass([.32, -.5,  -.07,-.06,.03, -.12,.06, .06,-.03, .012,-.01,-.03, -.05,.08,.1],
  [.41, -.56, -.1,.06,.03,  -.17,.06,  .08,-.03, .02,-.01,-.045, -.05,.1,.12],
  [.55, .3,   .1,.18,-.02,  .12,-.04,  -.2,.02, -.03,.01,.04,   .04,-.02,-.04],
  [.72, .62,  .16,.1,-.03,  .24,-.08,  -.42,.06,  -.07,.02,.05,   .08,-.06,-.12],
  [.85, .52,  .12,.05,-.02, .2,-.06,   -.34,.04, -.055,.015,.035, .05,-.04,-.08])];
export const blow=(action,variant)=>action==='heavy'?{hand:heavy,body:weights[2]}:action==='attack'?variant%2?{hand:second,body:weights[1]}:{hand:first,body:weights[0]}:null;

// A roll touches the ground all the way: hands, shoulders, back, seat, feet.
// How much lower or higher the curled-up body has to be to lie on it.
const ground=track([[0,0],[.06,-.03],[.12,-.02],[.19,.06],[.25,.1],[.33,.12],[.38,.05],[.43,-.08],[.48,-.22],[.53,-.33],[.58,-.33],[.64,-.27],[.7,-.19],[.76,-.1],[.82,-.055],[.88,-.09],[.95,-.05],[1,0]]);
export const rolled=F=>ground(F)[0];

// A hit: the head snaps away from it, then he folds up over the place where it
// struck, catches himself and comes up again. Back (forward, round, sideways),
// hips forward, head (down, round), height, and how far the lantern drops.
const none=Array(8).fill(0);
export const struck=track([[0,...none],
 [.13, -.1,.26,.13, -.02, -.16,.3, -.02,.02],
 [.36, .3,-.06,.02, .12, .06,.05, -.075,-.09],
 [.58, .26,-.08,-.03, .1, -.12,.0, -.06,-.07],
 [.8,  .08,-.02,-.01, .03, -.06,.0, -.02,-.02],
 [1,...none]]);

// What he does when nothing happens for a while, one thing at a time. Hips
// (forward, round, sideways), back and head likewise, weight to the side, the
// cane lifted off the ground, the lantern's way, and both shoulders lifted.
const still=Array(15).fill(0),while_=(...keys)=>track([[0,...still],...keys,[1,...still]]);
export const pastimes=[
 // Taps twice with the cane and looks down at it.
 while_([.14, .0,-.03,.0, .05,-.06,.01, .16,-.2,.02, -.01,.055, 0,0,0, .0],[.24, .0,-.03,.0, .05,-.06,.01, .19,-.22,.02, -.012,0, 0,0,0, .0],[.36, .0,-.03,.0, .05,-.06,.01, .19,-.22,.02, -.012,.05, 0,0,0, .02],[.46, .0,-.03,.0, .05,-.05,.01, .18,-.2,.02, -.012,0, 0,0,0, .0],[.66, .0,.0,.0, .0,.0,.0, .0,.12,.0, .0,0, 0,0,0, .0]),
 // Loosens the neck and rolls his shoulders.
 while_([.2, .02,.0,.0, .06,.0,.03, .1,.05,.2, .0,0, 0,.02,0, .16],[.42, -.03,.0,.0, -.13,.0,.0, -.14,.0,.02, .0,0, .02,.0,-.04, .1],[.62, .0,.0,.0, -.07,.0,-.03, .06,-.05,-.2, .0,0, .0,.0,-.02, -.05],[.8, .0,.0,.0, .0,.0,.0, .02,.0,-.04, .0,0, 0,0,0, -.03]),
 // Did somebody follow him? He looks back over the shoulder with the lantern.
 while_([.18, .0,.1,.0, .0,.2,.0, .02,.55,.0, .015,0, .06,.05,-.05, .02],[.34, .0,.22,.02, -.02,.4,.02, .0,.74,.04, .02,0, .1,.12,-.12, .04],[.6, .0,.22,.02, -.02,.41,.02, -.03,.8,.03, .02,0, .1,.14,-.12, .03],[.78, .0,.03,.0, .0,.04,.0, .02,-.12,.0, .0,0, .02,.03,.0, .0]),
 // Leans on the cane and looks up into the fog.
 while_([.24, .03,.05,.05, .02,.04,-.03, -.12,.1,.03, -.05,0, .0,-.01,0, .06],[.5, .03,.06,.055, .0,.05,-.03, -.27,.16,.05, -.055,0, .0,-.01,0, .07],[.74, .03,.05,.05, .02,.02,-.03, -.12,-.14,.0, -.05,0, .0,-.01,0, .05]),
 // Lifts the lantern before his face to see how the flame is burning.
 while_([.22, .0,.03,.0, .02,.1,.0, .1,.2,-.03, .01,0, -.1,.24,.12, .03],[.5, .0,.03,.0, .02,.12,.0, .12,.24,-.06, .01,0, -.12,.27,.13, .03],[.66, .0,.03,.0, .02,.11,.0, .1,.22,-.02, .01,0, -.11,.25,.12, .02])];
