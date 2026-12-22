// How large and how rich the picture is on "Automatic": [lines, lighter effects].
export const steps=[[937,0],[859,0],[781,0],[720,0],[650,0],[650,1],[590,1],[540,1]];
const SLOW=20.5,HEAVY=29,FAST=17.9,FRAMES=54,WAIT=10,LONGEST=160;
// Smooth means close to 60 pictures a second. Slower than that, the picture gets
// simpler. It gets richer again after a while, and if that was too much, the
// next try waits twice as long. A new place starts with fresh hope.
export class Pace{
 constructor(at=3){this.at=at;this.clock=this.tried=0;this.wait=WAIT;this.settle()}
 // Pictures right after a change say nothing about the speed.
 settle(){this.count=this.span=0;this.damp=24}
 fresh(){this.wait=WAIT;this.next=this.clock+3;this.settle()}
 // One more picture took dt seconds. True when the step has changed.
 // steady: don't get richer now, for example in a fight.
 frame(dt,steady=false){
  this.clock+=dt;if(this.damp){this.damp--;return false}
  this.span+=dt;if(++this.count<FRAMES)return false;
  const ms=this.span*1000/this.count,was=this.at;this.count=this.span=0;
  if(ms>SLOW){
   this.at=Math.min(steps.length-1,this.at+(ms>HEAVY?2:1));
   if(this.tried&&this.clock-this.tried<9)this.wait=Math.min(LONGEST,this.wait*2);
   this.tried=0;this.next=this.clock+this.wait;
  }else if(ms<FAST&&!steady&&this.at&&this.clock>=(this.next||0)){this.at--;this.tried=this.clock;this.next=this.clock+3}
  return this.at!==was;
 }
}
