// Deterministic, clock-driven version of Holt's six exercises. The UI, camera and
// actors all read one clock, so a pause freezes every part of a timed exchange.
import db from '../data/case.json' with {type:'json'};

export const encounter = db.encounters.holt_training;
export const lessons = db.lessons;
const MAX_HP = db.start.hp, ATK = db.items[db.start.weapon].atk;
const MULT = {core:1.6, gold:1.3, silver:1, early:.4, late:.4};
const cap = (n, max=1)=>Math.max(0, Math.min(n, max));
const centers = [.66, .72, .57, .70, .61, .78, .68, .59, .73];

export class Practice {
  constructor(items, event=()=>{}) {
    this.items=items;
    this.event=event;
    this.foe=encounter.hp;
    this.hp=MAX_HP;
    this.nerve=100;
    this.focus=1;
    this.lesson=0;
    this.round=0;
    this.dodgeTries=0;
    this.parryTries=0;
    this.turnUsed=false;
    this.phase='ready';
    this.clock=this.serial=this.shots=0;
    this.done=false;
    this.response=null;
  }
  get allowed() {
    if(this.phase==='aim')return ['hit'];
    if(this.phase==='warn'||this.phase==='guard')return this.lesson===1?['dodge']:this.lesson===2?['parry']:['dodge','parry'];
    if(this.phase!=='ready')return [];
    if(this.lesson===0)return ['attack'];
    if(this.lesson===3)return ['skill'];
    if(this.lesson===4)return ['item'];
    return ['attack',...(this.focus>=2?['skill']:[]),...(this.hp<MAX_HP&&this.items.verband>0&&!this.turnUsed?['item']:[])];
  }
  get fraction(){return this.duration?cap(this.clock/this.duration):0}
  get position(){return this.phase==='aim'?cap((this.clock-.12)/this.duration):this.stop}
  get remaining(){return this.duration-this.clock}
  // The finest mark must still appear for a frame on 24–30 Hz displays.
  get core(){return Math.max(this.gold*.2,.022/(this.aimSeconds||1))}
  get dodgeWindow(){return this.lesson===1?.14+.045*Math.min(2,this.dodgeTries):.14}
  get parryWindow(){return this.lesson===2?.08+.026*Math.min(2,this.parryTries):.08}
  get zone() {
    if(this.phase==='aim'||(this.phase==='strike'&&!this.riposte)){
      const d=Math.abs(this.position-this.center);
      return d<=this.core?'core':d<=this.gold?'gold':d<=this.gold*2.35?'silver':this.position<this.center?'early':'late';
    }
    if(this.phase==='guard'){
      const d=Math.abs(this.remaining);
      return d<=this.parryWindow?'core':d<=this.dodgeWindow&&this.lesson!==2?'gold':this.remaining>0?'early':'late';
    }
    return '';
  }
  set(phase,duration=0) {
    this.phase=phase;
    this.clock=0;
    this.duration=duration;
    this.serial++;
    this.cued=this.landed=false;
    this.event('phase',phase);
  }
  act(cmd) {
    if(this.done||!this.allowed.includes(cmd))return false;
    switch(this.phase) {
      case 'ready':
        if(cmd==='item'){
          this.turnUsed=true;
          this.set('bandage',1.22);
        } else {
          this.double=cmd==='skill';
          if(this.double)this.focus-=2;
          this.riposte=false;
          this.aim(0);
        }
        break;
      case 'aim':
        // Ignore the release / second half of a double click opening the bar.
        if(this.clock<.1)return false;
        this.strike(false);
        break;
      case 'warn':
        if(this.clock<.32)return false;
        this.guard(0);
        break;
      case 'guard': {
        if(this.buffer)return false;
        const window=cmd==='parry'?this.parryWindow:this.dodgeWindow;
        if(Math.abs(this.remaining)>window) {
          this.event('early',cmd);
          return false;
        }
        this.buffer=cmd;
        if(this.remaining<=0)this.resolve();
        break;
      }
    }
    return true;
  }
  aim(beat) {
    this.beat=beat;
    this.stop=0;
    this.center=centers[this.shots++%centers.length];
    // Wider gold for the two scripted exercises. Regular attacks use the source
    // duration, with a little extra tolerance at integrated-GPU frame rates.
    this.gold=this.lesson<5?.09:.065;
    this.aimSeconds=(beat?.75:.95)*(this.lesson<5?1.18:1);
    this.set('aim',this.aimSeconds);
  }
  strike(riposte){
    this.riposte=riposte;
    this.stop=this.position;
    this.grade=riposte?'riposte':this.zone;
    this.variant=riposte?2:this.double?this.beat:this.round%2;
    this.set('strike',riposte?.71:this.double?.66:.80);
  }
  hurtHolt(amount) {
    const actual=Math.min(amount,this.foe-(this.lesson<5?1:0));
    this.foe-=actual;
    return actual;
  }
  impact(){
    this.landed=true;
    const raw=this.riposte?ATK:ATK*MULT[this.grade]*(this.double?.85:1);
    const damage=this.hurtHolt(Math.max(1,Math.round(raw)));
    if(!this.double&&!this.riposte){
      const onTime=this.grade==='core'||this.grade==='gold';
      this.focus=cap(this.focus+(onTime?2:1),6);
      this.nerve=cap(this.nerve+2,100);
    }
    this.event('impact',{grade:this.grade,damage});
  }
  warn() {
    this.response=null;
    this.parriedAll=true;
    this.attack=encounter.attacks[this.lesson<5?0:(this.round+1)%encounter.attacks.length];
    const retry=this.lesson===1?this.dodgeTries:this.parryTries;
    this.set('warn',this.lesson===5?.78:retry?1.35:2.55);
  }
  guard(i) {
    this.blow=i;
    this.buffer=null;
    this.set('guard',(this.attack.hits[i]-(this.attack.hits[i-1]??0))/1000);
  }
  resolve(){
    const how=this.buffer||'hurt';
    this.response=how;
    let damage=0;
    if(how==='dodge')this.nerve=Math.max(0,this.nerve-3);
    if(how==='parry'){
      this.nerve=cap(this.nerve+2,100);
      this.focus=cap(this.focus+1,6);
      damage=this.hurtHolt(Math.round(ATK*.3));
    }else this.parriedAll=false;
    if(how==='hurt'){
      damage=Math.min(this.attack.damage,this.hp-1);
      this.hp-=damage;
    }
    this.event('defend',{how,damage});
    if(this.blow+1<this.attack.hits.length&&this.foe>0)this.guard(this.blow+1);
    else this.set('recover',this.parriedAll?.55:.85);
  }
  afterDefense(){
    if(this.lesson===1) {
      this.dodgeTries++;
      if(this.response==='dodge')this.lesson=2;
      this.warn();
    } else if(this.lesson===2) {
      this.parryTries++;
      if(this.response==='parry'||this.parryTries>=3){
        this.lesson=3;
        this.focus=Math.max(this.focus,2);
        this.set('ready');
      }else this.warn();
    } else {
      this.round++;
      this.turnUsed=false;
      this.set('ready');
    }
  }
  tick(dt) {
    if(this.done)return;
    this.clock+=Math.max(0,dt);
    const p=this.fraction;
    switch(this.phase){
      case 'aim':
        if(this.position>=this.center-this.gold&&!this.cued){
          this.cued=true;
          this.event('cue','beat');
        }
        // A missed pass simply winds the metronome again. Only the player's
        // actual input commits an attack, including outside of the gold.
        if(this.clock>=this.duration+.28){this.clock=0;this.cued=false}
        break;
      case 'strike':
        if(p>=.29&&!this.cued){this.cued=true;this.event('cue','swish')}
        if(p>=.58&&!this.landed)this.impact();
        if(p>=1){
          if(!this.foe)this.set('victory',2.45);
          else if(this.riposte)this.afterDefense();
          else if(this.double&&!this.beat)this.aim(1);
          else if(this.lesson===3){this.lesson=4;this.set('ready')}
          else {if(this.lesson===0)this.lesson=1; this.warn()}
        }
        break;
      case 'warn':
        if(p>=1)this.guard(0);
        break;
      case 'guard':
        if(this.remaining<=.25&&!this.cued){
          this.cued=true;
          this.event('cue','swish');
        }
        if(this.remaining<=0&&this.buffer)this.resolve();
        else if(this.remaining<=0&&this.lesson===1&&this.dodgeTries>=2){
          // Hold a teaching pose if the player needs time to find the key.
          this.clock=this.duration;
        }
        else if(this.remaining<-(this.lesson===2?this.parryWindow:this.dodgeWindow))this.resolve();
        break;
      case 'recover':
        if(p>=1){
          if(!this.foe)this.set('victory',2.45);
          else if(this.parriedAll)this.strike(true);
          else this.afterDefense();
        }
        break;
      case 'bandage':
        if(p>=.4&&!this.landed){
          this.landed=true;
          this.items.verband=Math.max(0,(this.items.verband??1)-1);
          const heal=Math.min(MAX_HP-this.hp,db.items.verband.heal);
          this.hp+=heal;
          this.event('heal',heal);
        }
        if(p>=1){this.lesson=5;this.set('ready')}
        break;
      case 'victory':
        if(p>=1){
          this.done=true;
          this.event('finish');
        }
    }
  }
}
