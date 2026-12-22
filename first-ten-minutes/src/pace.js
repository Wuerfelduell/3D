// How large and how rich the picture is on "Automatic": [lines, lighter effects].
export const steps=[[937,0],[859,0],[781,0],[720,0],[650,0],[650,1],[590,1],[540,1]];
const SLOW=20.5,HEAVY=29,FAST=17.9,LATE=.025,FRAMES=54,WAIT=25,LONGEST=240;
// Smooth means close to 60 pictures a second. Slower than that, the picture gets
// simpler. It gets richer again after a while if no picture comes late, and if
// that was too much, the next try waits three times as long. Every place
// remembers what suited it.
export class Pace{
 constructor(at=3){this.at=at;this.clock=0;this.known=new Map();this.enter('')}
 // Pictures right after a change say nothing about the speed.
 settle(){this.count=this.span=this.late=0;this.damp=24}
 enter(place){
  const old=this.known.get(place);this.place=old||{at:this.at,wait:WAIT};this.at=this.place.at;
  if(!old)this.known.set(place,this.place);
  this.tried=0;this.next=this.clock+(old?this.place.wait:3);this.settle();
 }
 // One more picture took dt seconds. True when the step has changed.
 // steady: don't get richer now, for example in a fight.
 frame(dt,steady=false){
  this.clock+=dt;if(this.damp){this.damp--;return false}
  this.span+=dt;if(dt>LATE)this.late++;if(++this.count<FRAMES)return false;
  const ms=this.span*1000/this.count,smooth=ms<FAST&&this.late<2,was=this.at,p=this.place;this.count=this.span=this.late=0;
  if(ms>SLOW){
   this.at=Math.min(steps.length-1,this.at+(ms>HEAVY?2:1));
   if(this.tried&&this.clock-this.tried<12)p.wait=Math.min(LONGEST,p.wait*3);
   this.tried=0;this.next=this.clock+p.wait;
  }else if(smooth&&!steady&&this.at&&this.clock>=this.next){this.at--;this.tried=this.clock;this.next=this.clock+5}
  p.at=this.at;return this.at!==was;
 }
}
