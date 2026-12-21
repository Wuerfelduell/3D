import * as T from 'three';
import {Practice,encounter} from './duel-rules.js';
import {hud} from './duel-hud.js';
import {lights,foley} from './duel-fx.js';

const clamp=x=>Math.max(0,Math.min(x,1));
function smooth(a,b,v){
  const u=clamp((v-a)/(b-a));
  return u*u*(3-2*u);
}
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,speed,dt)=>mix(a,b,1-Math.exp(-speed*dt));
const READY=1.44;
const MAT=.006;
const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

// Both actors are moved on the mat, not in camera space. For each strike the
// planted distance is matched to the physical reach of the cane or truncheon.
function drive(player,holt,camera,fx,game){
  const pos=new T.Vector3(),aim=new T.Vector3();
  const projection={player:{},holt:{}};
  const calm=reduced();
  let elapsed=0,shake=0,hurt=3,defended=3,response='',step=0,turn=0;
  let focusX=-.08,focusZ=0,lens=5.34,yaw=-.48,lift=1.74,level=.94;
  let opening=true,drop=0;
  function impact(grade){
    hurt=0;
    shake=calm?0:grade==='core'?.064:grade==='gold'||grade==='riposte'?.045:.028;
  }
  function defend(how){
    response=how;
    defended=0;
    shake=calm?0:how==='parry'?.057:how==='hurt'?.043:.009;
  }
  function project(actor,dst,offset){
    pos.copy(actor.root.position);
    pos.y+=offset;
    pos.project(camera);
    dst.x=pos.x*.5+.5;
    dst.y=.5-pos.y*.5;
    pos.copy(actor.root.position);
    pos.y+=2.035;
    pos.project(camera);
    dst.crown=.5-pos.y*.5;
  }
  function update(dt,time) {
    const s=game;
    elapsed+=dt;hurt+=dt;defended+=dt;
    const u=s.fraction;
    const wind=s.phase==='warn',guard=s.phase==='guard',swing=s.phase==='strike',closing=s.phase==='victory';
    const feint=s.attack===encounter.attacks[2];
    let px=-READY,pz=.075,hx=READY,hz=-.075;
    let pa='ready',pp=0,pv=0,ha='ready',hp=0,hv=0;
    let pSpeed=0,hSpeed=0;
    const lean=Math.sin(elapsed*1.25)*.022;
    if(swing) {
      pa=s.riposte?'lunge':s.double?'attack':s.grade==='core'?'heavy':'attack';
      pp=u;
      pv=s.variant;
      const forward=smooth(.19,.57,u)*(1-smooth(.64,1,u));
      const back=smooth(.03,.24,u)*(1-smooth(.24,.43,u));
      px+=(s.riposte?1.14:1.41)*forward-.105*back;
      pz+=Math.sin(Math.PI*u)*.068;
      pSpeed=.84*Math.sin(Math.PI*u);
    } else if(s.phase==='bandage') {
      pa='heal';pp=u;
    }
    const afterBlow=defended<.68;
    if(guard||wind){
      const inCombo=guard&&s.blow>0;
      const recovery=inCombo?.14:0;
      const windup=guard?clamp((s.clock-recovery)/(s.duration-recovery)):0;
      const cutoff=feint?.8:inCombo?.38:.63;
      const commit=smooth(cutoff,1,windup);
      const windback=smooth(0,.37,windup)*(1-commit);
      const reach=feint||inCombo?1.38:1.14;
      const last=inCombo?1.14*(1-smooth(0,recovery,s.clock)):0;
      hx-=last+reach*commit-(feint?.31:.116)*windback;
      hSpeed=commit*(1-commit)*3.15;
      if(inCombo&&s.clock<recovery){
        ha='lunge';hp=mix(.58,1,s.clock/recovery);
      }else if(guard){
        ha=feint?'heavy':inCombo?'attack':'lunge';
        hv=inCombo?1:0;
        hp=.27*smooth(0,cutoff,windup)+.31*commit;
        if(feint)hp+=.062*Math.sin(windup*9.5)*Math.sin(Math.PI*windup);
        hp=clamp(hp);
      }
    }else if(s.phase==='recover'){
      const second=s.blow>0;
      hx-=(feint||second?1.38:1.14)*(1-smooth(.00,.49,s.clock));
      ha=feint?'heavy':second?'attack':'lunge';hv=second?1:0;
      hp=.58+.42*smooth(.0,.45,s.clock);
      if(hp>=1)ha='ready';
    }
    if(afterBlow||guard&&s.buffer){
      const queued=guard&&s.buffer;
      const current=queued||response;
      const span=current==='hurt'?.47:current==='parry'?.52:.64;
      const elapsedResponse=queued?Math.max(-.15,-s.remaining):defended;
      const t=elapsedResponse/span;
      if(t<1&&!swing&&!closing){
        pa=current;
        pp=current==='hurt'?clamp(t):clamp(.43+.57*t);
        if(current==='dodge'){
          const arc=smooth(-.21,.06,t)*(1-smooth(.15,1,t));
          px-=.43*arc;pz+=.52*arc;
          pSpeed=.82*arc;
        }else if(current==='parry'){
          // Plant the truncheon against the cane, short of the investigator.
          const lock=smooth(-.15,.07,t)*(1-smooth(.15,.80,t));
          px+=.048*lock;hx+=.277*lock;
        }else{
          px-=.24*smooth(.0,.17,t)*(1-smooth(.2,1,t));
        }
      }
    }
    if(hurt<.48&&s.foe>0){
      const pulse=smooth(.0,.08,hurt)*(1-smooth(.105,.47,hurt));
      ha='hurt';hp=clamp(hurt/.48);hx+=.29*pulse;
      hz-=.06*pulse;
    }
    if(s.foe===0){
      drop=Math.min(1,drop+dt*.96);
      ha='down';hp=drop;
      hx+=.36*smooth(0,.45,drop);
      if(closing){pa='victory';pp=smooth(0,.81,u)}
    }
    if(pa==='ready'){px+=lean;pz+=lean*.45}
    if(ha==='ready'){hx-=lean;hz+=lean*.32}
    player.root.position.set(px,MAT,pz);
    holt.root.position.set(hx,MAT,hz);
    const bearing=Math.atan2(hx-px,hz-pz);
    player.root.rotation.y=bearing;
    holt.root.rotation.y=bearing-Math.PI;
    step+=dt*13*pSpeed;turn+=dt*13*hSpeed;
    player.update(dt,{time,speed:pSpeed,stride:step,talk:false,look:0,vision:0,action:pa,progress:pp,variant:pv});
    holt.update(dt,{time,speed:hSpeed,stride:turn,talk:false,look:0,vision:0,action:ha,progress:hp,variant:hv});

    // Keep a readable silhouette on each side and stay on the same side of the
    // action line. Move closer to a committed blow, never across either body.
    const offence=swing?smooth(0,.53,u)*(1-smooth(.62,1,u)):0;
    const defence=guard?smooth(.09,.95,u):s.phase==='recover'?1-smooth(.03,.89,u):0;
    const end=closing?smooth(0,.71,u):0;
    const amount=calm?.22:1;
    const viewMotion=.034*Math.sin(elapsed*.61)*amount;
    const ax=(px+hx)*.47-.075+.31*end;
    const az=(pz+hz)*.43;
    const drift=-.295+viewMotion+.24*amount*offence+.13*defence-.09*end;
    const back=5.18-(offence*.60+defence*.41+.60*end)*amount;
    const high=1.63-(.28*offence+.20*defence+.31*end)*amount;
    focusX=ease(focusX,ax,7.8,dt);focusZ=ease(focusZ,az,8,dt);
    yaw=ease(yaw,drift,opening?1.5:5.7,dt);
    lift=ease(lift,high,6.7,dt);
    level=ease(level,.91-.16*end,5.75,dt);
    lens=ease(lens,back,6.8,dt);
    if(elapsed>.92)opening=false;
    const width=Math.max(.31,camera.aspect||1.6);
    const fov=2*Math.atan(Math.tan(T.MathUtils.degToRad(39.5)*.5)*Math.max(1,1.26/width));
    const deg=T.MathUtils.radToDeg(fov);
    if(Math.abs(camera.fov-deg)>.001){camera.fov=deg;camera.updateProjectionMatrix()}
    shake*=Math.exp(-dt*11);
    camera.position.set(focusX+lens*Math.sin(yaw),lift+viewMotion,focusZ+lens*Math.cos(yaw));
    aim.set(focusX+shake*Math.sin(elapsed*117),level+shake*Math.cos(elapsed*142),focusZ);
    camera.lookAt(aim);
    camera.updateMatrixWorld(true);
    project(player,projection.player,1.04);
    project(holt,projection.holt,1.21);
    fx.update(dt,swing&&pp>.30&&pp<.82,(ha==='heavy'||ha==='lunge'||ha==='attack')&&hp>.34&&hp<.81);
    return projection;
  }
  return {update,impact,defend};
}

export function createDuel({root,scene,camera,player,holt,lang='de',items={},audio,finish}) {
  const snapshot=[player.root,holt.root,camera].map(node=>[node,node.position.clone(),node.quaternion.clone()]);
  const fov=camera.fov;
  let disposed=false,complete=false;
  const sound=foley(audio);
  const fx=lights(scene,player,holt);
  const game=new Practice(items,onEvent);
  const staging=drive(player,holt,camera,fx,game);
  const overlay=hud(root,game,lang,run);
  function onEvent(kind,e) {
    if(disposed)return;
    switch(kind){
      case 'phase':
        overlay.phase();
        if(e==='victory'||e==='guard')sound.sound(e);
        break;
      case 'cue':
        sound.sound(e);
        break;
      case 'early':
        overlay.early(e);
        break;
      case 'impact':
        staging.impact(e.grade);
        sound.sound(e.grade==='core'||e.grade==='riposte'?'master':'impact');
        overlay.announce(e.grade,e.damage);
        fx.burst('impact',e.grade==='core'?1.68:e.grade==='early'||e.grade==='late'?.54:1);
        break;
      case 'defend':
        staging.defend(e.how);
        overlay.announce(e.how,e.damage);
        fx.burst(e.how);
        sound.sound(e.how);
        break;
      case 'heal':
        sound.sound('heal');
        fx.burst('heal');
        overlay.announce('heal',e);
        break;
      case 'finish':
        complete=true;
        break;
    }
  }
  function run(cmd){return !disposed&&game.act(cmd)}
  function key(code){
    if(disposed||game.done)return false;
    const ok=code==='KeyE'||code==='Enter'||code==='NumpadEnter'||code==='Space';
    if(game.phase==='aim')return ok&&run('hit');
    if(game.phase==='warn'||game.phase==='guard'){
      if(code==='Space')return run('dodge');
      if(code==='KeyF')return run('parry');
      if(game.phase==='warn'&&ok)return run(game.allowed[0]);
    }
    if(game.phase!=='ready')return false;
    if(ok)return run(game.allowed[0]);
    if(code==='Digit1')return run('attack');
    if(code==='KeyR'||code==='Digit2')return run('skill');
    if(code==='KeyI'||code==='Digit3')return run('item');
    return false;
  }
  function update(dt,time) {
    if(disposed||complete)return;
    const step=Math.min(.09,Math.max(0,dt));
    game.tick(step);
    if(complete){finish();return}
    const projection=staging.update(step,time);
    overlay.frame(step,projection);
  }
  function dispose() {
    if(disposed)return;
    disposed=true;
    sound.dispose();fx.dispose();overlay.dispose();
    for(const [object,pos,q] of snapshot){object.position.copy(pos);object.quaternion.copy(q)}
    camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  update(0,0);
  return {update,key,dispose};
}
