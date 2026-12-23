import {choose,tr,db} from './case.js';
import {crest} from './icons.js';
import {swings} from './fight-rules.js';
import {rivals} from './rivals.js';
import {words as words4} from './fight4.js';
import {words as words5} from './fight5.js';
import {words as words6} from './fight6.js';
import {words as words7} from './fight7.js';
import {words as words9} from './fight9.js';
import {words as wordsSide} from './fight-side.js';
export function fightHud(root,bout,lang,act){
 const t=(a,b)=>choose(lang,a,b),holt=bout.kind==='holt',warden=!!bout.def.salt,pair=!!bout.def.count,held=new Set();
 const lessons=[
  [t('Zuschlagen','Strike'),t('Geh mit WASD auf Holt zu und triff ihn dreimal mit E oder der linken Maustaste.','Walk up to Holt with WASD and hit him three times with E or the left mouse button.')],
  [t('Ausweichen','Dodge'),t('Holt holt aus. Drück die Leertaste kurz bevor der Schlag landet. Mit WASD bestimmst du die Richtung.','Holt winds up. Press Space just before the blow lands. WASD sets the direction.')],
  [t('Blocken und parieren','Block and parry'),t('Halte F oder die rechte Maustaste, um zu blocken. Wer erst im letzten Moment drückt, pariert.','Hold F or the right mouse button to block. Press it at the last moment to parry.')],
  [t('Schwerer Schlag','Heavy blow'),t('R schlägt langsam und hart zu. Das kostet viel Ausdauer.','R strikes slowly and hard. It costs a lot of stamina.')],
  [t('Verband','Bandage'),t('Drück I, um dich zu verbinden. Im echten Kampf brauchst du dafür Abstand.','Press I to bandage yourself. In a real fight, get some distance first.')],
  [t('Jetzt ernst','For real this time'),t('Leg Holt auf die Matte!','Put Holt on the mat!')]
 ];
 const words={
  dodge:t('Ausgewichen','Dodged'),parry:t('Pariert','Parried'),stagger:t('Offen! Schlag zu','Open! Strike now'),crit:t('Schwerer Treffer','Critical hit'),
  tired:t('Keine Ausdauer','Out of stamina'),empty:t('Kein Verband mehr','No bandages left'),healthy:t('Du bist unverletzt','You are unhurt'),nerveless:t('Zu wenig Nerven','Not enough composure'),
  blind:t('Geblendet','Blinded'),blindlore:t('Das Licht blendet ihn. Kit hatte recht','The light blinds it. Kit was right'),broken:t('Deckung durchbrochen','Guard broken'),
  vanish:t('Er ist im Nebel. Achte auf die Augen','It is in the fog. Watch for the eyes'),phase:t('Der Nebel wird dichter','The fog grows thicker'),wasted:'',
  salt:t('Das Salz bricht die Asche auf. Schlag zu','The salt breaks the ash open. Strike now'),spilt:t('Das Salz ging daneben','The salt missed'),nosalt:t('Kein Bannsalz mehr','No warding salt left'),
  rage:t('Die Risse im Gewand glühen','The cracks in the robe are glowing'),reform:t('Die Spieldose singt. Er setzt sich neu zusammen','The music box sings. It forms anew'),
  clang:t('Er pariert. Nur ein schwerer Schlag bricht die Deckung','He parries. Only a heavy blow breaks his guard'),cracked:t('Seine Deckung ist unten','His guard is down'),
  open:t('Er ringt nach Luft. Schlag zu','He is out of breath. Strike now'),openlore:t('Nach dem dritten Schlag, wie Holt sagte. Jetzt!','After the third blow, as Holt said. Now!'),rookphase:t('Rook schlägt schneller zu','Rook strikes faster'),
  chorus:t('Beide zugleich','Both at once'),fell:t('Eine Stimme verstummt. Die andere wird schneller','One voice falls silent. The other grows faster'),dazzle:t('Geblendet','Blinded'),
  ...words4(t),...words5(t),...words6(t),...words7(t),...words9(t),...wordsSide(t)
 };
 const name=tr(lang,db.encounters[rivals[bout.kind]?.encounter||'holt_training'].name);
 const names=pair?[t('Erste Stimme','First voice'),t('Zweite Stimme','Second voice')]:[name];
 const cap=(cmd,k,label,n='')=>'<button type="button" data-fight="'+cmd+'"><kbd>'+k+'</kbd><span>'+label+n+'</span></button>';
 root.innerHTML='<div class="fight"><div class="ft-red"></div><div class="ft-me">'+crest()+'<div><header>'+t('Ermittler','Investigator')+'</header><div class="ft-bar life"><i></i></div><div class="ft-bar wind"><i></i></div><div class="ft-bar mind"><i></i></div></div></div>'+
  (holt?'<div class="ft-lesson"><small></small><h3></h3><p></p></div>':'')+
  '<div class="ft-say" aria-live="polite"></div><div class="ft-foes'+(pair?' duo':'')+'">'+(pair?'<header>'+name+'</header>':'')+names.map(n=>'<div class="ft-foe"><header>'+n+'</header><div class="ft-bar"><b></b><i></i></div><div class="ft-bar poise"><i></i></div></div>').join('')+'</div>'+
  '<div class="ft-keys">'+cap('light','E',t('Schlag','Strike'))+cap('heavy','R',t('Schwer','Heavy'))+cap('dodge',t('Leertaste','Space'),t('Ausweichen','Dodge'))+cap('block','F',t('Blocken','Block'))+cap('heal','I','<span class="cure">'+t('Verband','Bandage')+'</span>',' <em></em>')+(pair?cap('target','Tab',t('Gegner wechseln','Switch foe')):'')+(holt?'':warden?cap('lamp','Q',t('Bannsalz','Warding salt'),' <em class="salt"></em>'):cap('lamp','Q',bout.lore&&['starling','halbgott'].includes(bout.kind)?t('Beim Namen rufen','Call by name'):bout.def.fork&&bout.lore&&bout.kind!=='wren'?t('Stimmgabel','Tuning fork'):bout.def.mirrors&&bout.lore?t('Spiegel','Mirror'):t('Laterne','Lantern')))+'</div></div>';
 const q=s=>root.querySelector(s),life=q('.life i'),wind=q('.wind i'),mind=q('.mind i'),foes=[...root.querySelectorAll('.ft-foe')].map(el=>({el,bar:el.querySelector('.ft-bar i'),ghost:el.querySelector('b'),poise:el.querySelector('.poise i'),trail:1})),cure=q('.cure'),say=q('.ft-say'),red=q('.ft-red'),bandages=q('em'),salt=q('.salt');
 let hold=0,hurt=0,swapped=false;
 const down=e=>{const b=e.target.closest('[data-fight]');if(!b)return;e.preventDefault();e.stopPropagation();const c=b.dataset.fight;if(c==='block')held.add('KeyF');else act(c)};
 const up=()=>held.delete('KeyF');
 root.addEventListener('pointerdown',down);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 function lesson(i){
  if(!holt)return;const [a,b]=lessons[i];
  q('.ft-lesson small').textContent=t('Übung ','Lesson ')+(i+1)+' / 6';q('.ft-lesson h3').textContent=a;q('.ft-lesson p').textContent=b;
  const el=q('.ft-lesson');el.classList.remove('new');void el.offsetWidth;el.classList.add('new');root.dataset.lesson=i;
 }
 lesson(0);root.dataset.fight=bout.kind;
 return {held,lesson,wound(){hurt=1},
  say(k){if(!words[k])return;say.textContent=words[k];say.className='ft-say show '+k;hold=['vanish','blindlore','phase','salt','rage','reform','clang','openlore','fell','rookphase'].includes(k)||k.endsWith('phase')||k.endsWith('_')?1.9:1.05},
  frame(dt){
   const {p}=bout,strong=!(bout.items.verband>0)&&bout.items.tonikum>0;
   life.style.width=p.hp+'%';wind.style.width=Math.max(0,p.stamina)+'%';mind.style.width=p.nerve+'%';
   foes.forEach((o,i)=>{
    const f=bout.foes[i],r=f.hp/f.max;o.trail=Math.max(r,o.trail-dt*.22);
    o.bar.style.width=r*100+'%';o.ghost.style.width=o.trail*100+'%';o.poise.style.width=(['stagger','open'].includes(f.state)?100:f.poise/bout.def.poise*100)+'%';
    if(pair){o.el.classList.toggle('aim',f===bout.f&&f.hp>0);o.el.classList.toggle('gone',f.hp<=0)}
   });
   bandages.textContent=strong?bout.items.tonikum:bout.items.verband||0;if(strong!==swapped){swapped=strong;cure.textContent=strong?t('Tonikum','Tonic'):t('Verband','Bandage')}if(salt)salt.textContent=bout.items.bannsalz||0;
   hold-=dt;if(hold<0)say.classList.remove('show');
   hurt=Math.max(0,hurt-dt*1.8);red.style.opacity=Math.max(hurt*.8,p.hp<30&&!bout.over?.34:0);
   root.dataset.over=bout.over;
  },
  dispose(){root.removeEventListener('pointerdown',down);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);root.replaceChildren();delete root.dataset.lesson;delete root.dataset.fight;delete root.dataset.over}
 };
}
