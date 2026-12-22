import {choose,tr,db} from './case.js';
import {crest} from './icons.js';
import {swings} from './fight-rules.js';
export function fightHud(root,bout,lang,act){
 const t=(a,b)=>choose(lang,a,b),holt=bout.kind==='holt',warden=bout.kind==='warden',held=new Set();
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
  rage:t('Die Risse im Gewand glühen','The cracks in the robe are glowing'),reform:t('Die Spieldose singt. Er setzt sich neu zusammen','The music box sings. It forms anew')
 };
 const name=tr(lang,db.encounters[holt?'holt_training':warden?'ash_warden':'fog_hound'].name);
 const cap=(cmd,k,label,n='')=>'<button type="button" data-fight="'+cmd+'"><kbd>'+k+'</kbd><span>'+label+n+'</span></button>';
 root.innerHTML='<div class="fight"><div class="ft-red"></div><div class="ft-me">'+crest()+'<div><header>'+t('Ermittler','Investigator')+'</header><div class="ft-bar life"><i></i></div><div class="ft-bar wind"><i></i></div><div class="ft-bar mind"><i></i></div></div></div>'+
  (holt?'<div class="ft-lesson"><small></small><h3></h3><p></p></div>':'')+
  '<div class="ft-say" aria-live="polite"></div><div class="ft-foe"><header>'+name+'</header><div class="ft-bar"><b></b><i></i></div><div class="ft-bar poise"><i></i></div></div>'+
  '<div class="ft-keys">'+cap('light','E',t('Schlag','Strike'))+cap('heavy','R',t('Schwer','Heavy'))+cap('dodge',t('Leertaste','Space'),t('Ausweichen','Dodge'))+cap('block','F',t('Blocken','Block'))+cap('heal','I',t('Verband','Bandage'),' <em></em>')+(holt?'':warden?cap('lamp','Q',t('Bannsalz','Warding salt'),' <em class="salt"></em>'):cap('lamp','Q',t('Laterne','Lantern')))+'</div></div>';
 const q=s=>root.querySelector(s),life=q('.life i'),wind=q('.wind i'),mind=q('.mind i'),foe=q('.ft-foe .ft-bar i'),ghost=q('.ft-foe b'),poise=q('.poise i'),say=q('.ft-say'),red=q('.ft-red'),bandages=q('em'),salt=q('.salt');
 let trail=1,hold=0,hurt=0;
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
  say(k){if(!words[k])return;say.textContent=words[k];say.className='ft-say show '+k;hold=['vanish','blindlore','phase','salt','rage','reform'].includes(k)?1.9:1.05},
  frame(dt){
   const {p,f}=bout,r=f.hp/f.max;
   life.style.width=p.hp+'%';wind.style.width=Math.max(0,p.stamina)+'%';mind.style.width=p.nerve+'%';
   trail=Math.max(r,trail-dt*.22);foe.style.width=r*100+'%';ghost.style.width=trail*100+'%';poise.style.width=(f.state==='stagger'?100:f.poise/bout.def.poise*100)+'%';
   bandages.textContent=bout.items.verband||0;if(salt)salt.textContent=bout.items.bannsalz||0;
   hold-=dt;if(hold<0)say.classList.remove('show');
   hurt=Math.max(0,hurt-dt*1.8);red.style.opacity=Math.max(hurt*.8,p.hp<30&&!bout.over?.34:0);
   root.dataset.over=bout.over;
  },
  dispose(){root.removeEventListener('pointerdown',down);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);root.replaceChildren();delete root.dataset.lesson;delete root.dataset.fight;delete root.dataset.over}
 };
}
