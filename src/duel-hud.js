import {encounter,lessons} from './duel-rules.js';
import db from '../data/case.json' with {type:'json'};
import translations from '../data/en.json' with {type:'json'};

const emblem='<svg viewBox="0 0 56 56" fill="none" stroke="currentColor"><circle cx="28" cy="28" r="22.3"/><path d="M28 0L32 4H24ZM28 56L24 52H32ZM0 28L4 24V32ZM56 28L52 32V24Z" fill="currentColor" stroke="none"/><circle cx="28" cy="28" r="19.6" stroke-dasharray=".9 2.4"/><path d="M11 28Q28 8 45 28Q28 48 11 28Z M28 10V46M14 28H42"/><circle cx="28" cy="28" r="8" fill="#12191e" stroke-width="1.25"/><path d="M28 21L31 28L28 35L25 28Z" fill="currentColor"/></svg>';
const emblems={
  attack:'M6 22L20 8M9 19L5 15M9 19L13 23M18 10L20 3L24 1L23 6L20 8M4 20L8 24',
  skill:'M4 19L19 4L24 2L22 7L7 22M4 15L13 24M8 4L24 20M6 8L3 2L9 5M15 24L24 15',
  item:'M6 9L17 4L23 17L11 23Z M8 13L19 8M10 18L21 13M14 11L16 16M12 14L18 12',
  dodge:'M22 4L8 13L22 22M14 4L2 13L14 22',
  parry:'M13 2L23 6V12Q23 19 13 24Q3 19 3 12V6Z M13 6V19M7 10H19',
  hit:'M2 13H24M13 2V24M8 13L13 8L18 13L13 18Z'
};
const ring='<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="60" cy="60" r="31" opacity=".72" stroke-width=".58"/><circle cx="60" cy="60" r="28" stroke-width=".52" stroke-dasharray=".7 2.23"/><path stroke-width="1.1" d="M60 22V31 M60 89V98 M22 60H31 M89 60H98"/><circle class="dq-circle" cx="60" cy="60" r="54" stroke-width="1.3"/><path d="M60 27L57.5 31L60 35L62.5 31Z M60 85L57.5 89L60 93L62.5 89Z M27 60L31 57.5L35 60L31 62.5Z M85 60L89 57.5L93 60L89 62.5Z" fill="currentColor" stroke="none"/></svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const percent=n=>(100*n).toFixed(2)+'%';
const icon=cmd=>'<svg aria-hidden="true" viewBox="0 0 26 26" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"><path d="'+emblems[cmd]+'"/></svg>';

export function hud(root,game,lang,run) {
  const t=(de,en)=>lang==='en'?en:de;
  const local=(de,en=de)=>t(de,translations[de]||en);
  const title=lessons.map(l=>local(l.title,'The bout'));
  const keys={attack:'E',skill:'R',item:'I',hit:'E',dodge:t('Leertaste','Space'),parry:'F'};
  const names={
    attack:title[0],skill:local(encounter.attacks[1].name,'Double strike'),item:local(db.items.verband.name,'Bandage'),hit:t('Zuschlagen','Strike'),
    dodge:title[1],parry:title[2]
  };
  const labels={
    core:t('Meisterhaft','Masterful'),gold:t('Präzise','Precise'),silver:t('Treffer','Hit'),early:t('Zu früh','Early'),late:t('Zu spät','Late'),
    parry:t('Pariert','Parried'),dodge:t('Ausgewichen','Dodged'),riposte:t('Gegenschlag','Riposte'),hurt:t('Getroffen','Hit'),
    heal:t('Verbunden','Bandaged')
  };
  root.innerHTML=[
    '<div class="dq" aria-label="'+t('Übungskampf','Training bout')+'">',
    '<div class="dq-screen"></div><div class="dq-flare"></div>',
    '<div class="dq-hud"><div class="dq-seal">'+emblem+'</div><div class="dq-stats">',
    '<div class="dq-line"><span>'+t('Ermittler','Investigator')+'</span><span class="dq-hp"></span></div>',
    '<div class="dq-life"><i></i></div><div class="dq-nerve"><i></i></div>',
    '<div class="dq-focus">'+repeat(6,()=>'<i></i>')+'<span>'+t('Konzentration','Focus')+'</span></div></div></div>',
    '<div class="dq-foe"><div class="dq-line"><span>'+encounter.name+'</span><span class="dq-foehp"></span></div><div class="dq-life"><i></i></div><div class="dq-tell"></div></div>',
    '<div class="dq-head"><div class="dq-index"></div><div class="dq-title"></div><div class="dq-path">'+repeat(6,()=>'<i></i>')+'</div></div>',
    '<div class="dq-target" hidden>'+ring+'<span></span></div>',
    '<div class="dq-report" aria-live="polite"></div>',
    '<div class="dq-foot"><div class="dq-hint" aria-live="polite"></div>',
    '<div class="dq-track" hidden><div class="dq-meter"><i class="dq-silver"></i><i class="dq-gold"></i><i class="dq-core"></i><b class="dq-hand"></b></div></div>',
    '<div class="dq-cmd"></div></div><div class="dq-award" hidden>'+emblem+'<span>'+t('Übung bestanden','Training complete')+'</span></div></div>'
  ].join('');
  const el=key=>root.querySelector('.dq-'+key);
  const hp=el('hp'),foehp=el('foehp'),nerve=el('nerve').firstChild;
  const bars=root.querySelectorAll('.dq-life i'),focus=root.querySelectorAll('.dq-focus i');
  const index=el('index'),heading=el('title'),path=root.querySelectorAll('.dq-path i'),hint=el('hint'),commands=el('cmd'),tell=el('tell');
  const track=el('track'),hand=el('hand'),target=el('target'),circle=el('circle'),report=el('report'),flare=el('flare');
  const badge=target.querySelector('span'),award=el('award');
  let toast=null,period=0,flash=0,urgency=0,warning='',prevZone='';
  const data=root.dataset;
  function refresh() {
    const s=game;
    hp.textContent=s.hp+' / '+db.start.hp;
    foehp.textContent=s.foe+' / '+encounter.hp;
    nerve.style.transform='scaleX('+(s.nerve/100)+')';
    bars[0].style.transform='scaleX('+(s.hp/db.start.hp)+')';
    bars[1].style.transform='scaleX('+(s.foe/encounter.hp)+')';
    focus.forEach((f,i)=>f.classList.toggle('lit',i<s.focus));
    data.foe=s.foe;
    data.hp=s.hp;
    data.focus=s.focus;
  }
  function button(cmd) {
    const k=game.phase==='ready'&&game.lesson<5?'E':keys[cmd];
    const cost=cmd==='skill'?'<span class="dq-cost">◆ ◆</span>':cmd==='item'?'<span class="dq-cost">× '+game.items.verband+'</span>':'';
    return '<button type="button" class="dq-btn" data-cmd="'+cmd+'">'+icon(cmd)+'<span>'+names[cmd]+'</span>'+cost+'<kbd>'+k+'</kbd></button>';
  }
  function lessonHint() {
    const s=game;
    switch(s.phase) {
      case 'ready':
        if(s.lesson===0)return t('Wähle den Angriff. Triff im goldenen Bereich, am besten im roten Kern.','Choose Attack. Strike in the gold zone and aim for its red centre.');
        if(s.lesson===3)return t('Zwei Punkte Konzentration für zwei Schläge. Triff beide im Takt.','Spend two focus points on two strikes. Time each one separately.');
        if(s.lesson===4)return t('Lege Holts Verband an. Er heilt bis zu 12 Leben und kostet keinen Zug.','Apply Holt’s bandage. It restores up to 12 health without using your turn.');
        return t('Leg Holt auf die Matte. Pariere alle Schläge für einen Gegenschlag.','Put Holt on the mat. Parry every blow to earn a riposte.');
      case 'aim':
        if(s.double)return (s.beat?t('Zweiter Schlag','Second strike'):t('Erster Schlag','First strike'))+t('  ·  Triff im Gold.','  ·  Hit the gold.');
        return t('Drücke E oder die Leertaste, sobald der Zeiger im Gold steht.','Press E or Space when the pointer reaches the gold.');
      case 'warn':
      case 'guard':
        if(s.lesson===1)return s.dodgeTries>=2?t('Drücke beim Aufleuchten die Leertaste. Holt hält seinen Schlag zurück.','Press Space on the flash. Holt will hold his blow for you.'):t('Drücke die Leertaste, wenn sich beide Ringe decken. Ausweichen kostet Nerven.','Press Space as the two rings align. Dodging costs nerve.');
        if(s.lesson===2)return t('Drücke F genau beim Einschlag. Eine Parade bringt dir Konzentration zurück.','Press F just as the rings meet. A parry restores focus.');
        return s.attack.hits.length>1?t('Zwei Treffer. Achte auf den zweiten Ring.','Two blows. Watch for the second ring.'):s.attack===encounter.attacks[2]?t('Finte! Warte auf den Ring.','Feint! Wait for the ring.'):t('Weiche aus oder pariere, wenn sich die Ringe decken.','Dodge or parry when the rings meet.');
      case 'recover':
        if(s.response==='parry')return t('Parade gelungen. Du setzt zum Gegenschlag an.','You parried the attack. Time to strike back.');
        if(s.response==='hurt'&&s.lesson===2&&s.parryTries>=2)return t('Holt nickt. „Dafür braucht es Übung. Weiter.“','Holt nods. “That one takes practice. On we go.”');
        return '';
      case 'strike':
        return s.riposte?labels.riposte:'';
      case 'bandage':
        return names.item;
      default:return '';
    }
  }
  function phase() {
    const s=game;
    refresh();
    data.phase=s.phase;
    data.lesson=s.lesson+1;
    data.window=prevZone='';
    data.beat=(s.phase==='guard'?s.blow:s.phase==='aim'?s.beat:0)+1;
    index.textContent=t('Übung ','Exercise ')+String(s.lesson+1).padStart(2,'0')+' / 06';
    heading.textContent=title[s.lesson];
    path.forEach((p,i)=>{
      p.classList.toggle('done',i<s.lesson);
      p.classList.toggle('now',i===s.lesson);
    });
    urgency=0;
    warning='';
    hint.textContent=lessonHint();
    commands.innerHTML=s.allowed.map(button).join('');
    target.hidden=s.phase!=='guard';
    badge.textContent=s.lesson===1?keys.dodge:s.lesson===2?keys.parry:s.phase==='guard'?((s.blow+1)+' / '+s.attack.hits.length):'';
    tell.textContent=s.phase==='warn'||s.phase==='guard'?local(s.attack.name):'';
    const meter=s.phase==='aim'||s.phase==='strike'&&!s.riposte&&s.fraction<.58;
    track.hidden=!meter;
    if(meter){
      track.style.setProperty('--pos',percent(s.center));
      track.style.setProperty('--core',percent(s.core*2));
      track.style.setProperty('--golden',percent(s.gold*2));
      track.style.setProperty('--silver',percent(s.gold*4.7));
    }
    award.hidden=s.phase!=='victory';
  }
  function announce(kind,amount=0) {
    refresh();
    const isPlayer=['dodge','hurt','heal'].includes(kind);
    toast=isPlayer?'player':'holt';
    period=.86;
    flash=kind==='hurt'?.5:['core','parry','riposte'].includes(kind)?.27:0;
    flare.dataset.colour=kind;
    report.dataset.colour=kind;
    report.textContent=labels[kind]+(amount?(kind==='heal'?'  +':'  −')+amount:'');
    if(game.phase==='strike')track.hidden=true;
  }
  function early() {
    if(game.buffer)return;
    urgency=.36;
    warning=t('Noch zu früh. Warte, bis die Ringe sich treffen.','A little early. Wait for the two rings to meet.');
    hint.textContent=warning;
  }
  function frame(dt,projection) {
    const s=game;
    if(s.zone!==prevZone)data.window=prevZone=s.zone;
    if(!track.hidden)hand.style.left=percent(s.position);
    if(!target.hidden) {
      target.style.left=percent(projection.player.x);
      target.style.top=percent(projection.player.y);
      circle.setAttribute('r',Math.max(21,31+27*s.remaining/s.duration).toFixed(2));
      if(s.lesson===1&&s.dodgeTries>=2&&s.remaining===0)badge.textContent=t('Jetzt','Now');
    }
    if(period>0&&toast){
      period=Math.max(0,period-dt);
      const screen=projection[toast];
      const side=toast==='player'?-1:1;
      report.style.left=percent(Math.max(.18,Math.min(.82,screen.x+side*.053)));
      report.style.top=percent(Math.max(.183,screen.crown-.043*(1-period/.86)));
      report.style.opacity=String(Math.min(1,period*4));
    }
    if(flash>0){flash=Math.max(0,flash-dt*1.72);flare.style.opacity=String(flash)}
    if(urgency>0){
      urgency=Math.max(0,urgency-dt);
      if(!urgency&&hint.textContent===warning)hint.textContent=lessonHint();
    }
  }
  function click(e) {
    if(e.button&&e.button!==0)return;
    e.stopPropagation();
    const b=e.target.closest('[data-cmd]');
    if(b)run(b.dataset.cmd);
    else if(game.phase==='aim')run('hit');
    else if(game.phase==='guard')run(game.lesson===2?'parry':'dodge');
  }
  root.addEventListener('click',click);
  phase();
  return {phase,announce,early,frame,dispose(){
    root.removeEventListener('click',click);
    for(const k of ['phase','lesson','window','beat','foe','hp','focus'])delete data[k];
    root.replaceChildren();
  }};
}
