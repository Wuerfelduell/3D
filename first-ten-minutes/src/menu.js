import {choose,tr,db,facts,sources,mainStep,nextStep,certain,meets,refuted} from './case.js';
import {chapter,destinations,partOf,partOfLink,lastCase,following,endingSlot} from './case2.js';
import {rivals} from './rivals.js';
import {spots4} from './plans4.js';
import {spots5} from './plans5.js';
import {spots6} from './plans6.js';
import {spots7} from './plans7.js';
import {spots9} from './plans9.js';
import {notes4,results4} from './case4.js';
import {notes5,results5} from './case5.js';
import {notes6,results6} from './case6.js';
import {notes7,results7} from './case7.js';
import {notes9,results9} from './case9.js';
import {coins,earned,listed,notesSide,running,tracked} from './side.js';
import {icon,crest} from './icons.js';
import atlas from '../data/Kettlegate.png';
import {pictures} from './clue-pictures.js';
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
// Where the places lie on the city map, in percent.
const spots={revier:[40,48.88],ashgrove:[55.83,72.59],ebba:[67,43],docks:[19.17,75.56],...spots4,...spots5,...spots6,...spots7,...spots9};
const starters=['','','second','third','fourth','fifth','sixth','seventh','','ninth'];
const keys=(a,b,extra='')=>'<span class="guide '+extra+'"><kbd>'+a+'</kbd>'+b+'</span>';
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const button=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+body+'</button>';
const primary=(act,label)=>button(act,label,'primary');
const round=(act,glyph,label)=>button(act,icon(glyph),'round','title="'+label+'" aria-label="'+label+'"');
const rule='<div class="separator"></div>';
const cap=s=>'<div class="label">'+s+'</div>';
const prose=s=>'<div class="prose '+(s.length>435?'compact':'')+'">'+s+'</div>';
const next=(act,label)=>button(act,label+icon('arrow'),'action');
const pane=(type,body,wide=false)=>'<section class="wash '+type+' fade'+(wide?'':' center')+'"><article class="interactive rise">'+body+'</article></section>';
export function paint(g){
 const s=g.s,lang=g.lang,t=(a,b)=>choose(lang,a,b),l=s=>tr(lang,s);
 const shown=g.mode==='title'&&g.saved?g.saved:s,part=g.mode==='result'?g.closing:g.mode==='ending'?Math.min(partOfLink(g.end),chapter(shown)):chapter(shown),titles={1:t('Die erloschene Laterne','The extinguished lamp'),2:t('Asche von St. Ebba','The Ashes of St. Ebba'),3:t('Der Chor singt woanders','The choir sings elsewhere'),4:t('Die gestohlenen Stimmen','The stolen voices'),5:t('Der Chor in der Glocke','The choir in the bell'),
  6:t('Der dreizehnte Gast','The thirteenth guest'),
  7:t('Ertrunken im Trockenen','Drowned on Dry Land'),8:t('Die Schlafwandler von St. Brigid','The Sleepwalkers of St. Brigid'),
  9:t('Der Sternsammler','The Star Collector')};
 const en=lang==='en',resume=t('Fortsetzen','Continue'),start=t('Neues Spiel','New game'),menu=t('Hauptmenü','Main menu'),more=t('Weiter','Continue'),close=t('Schließen','Close'),hint=t('Hinweis','Hint'),talk=t('Sprechen','Talk'),caseTitle=titles[part],notebook=t('Notizbuch','Notebook'),number=n=>t('Fall ','Case ')+roman[n-1],fall=number(part),objective=nextStep(s,lang),spirit=t('Geistsicht','Spirit Sight'),approach=t('Zum Ziel','Follow lead'),play=g.mode==='play',home=g.mode==='title';
 const sound=g.audio.enabled,job=tracked(s),named=job&&(/^kopfgeld/.test(job)?'':t('Nebenauftrag','Side job')+' &nbsp; · &nbsp; ')+l(db.quests[job].title),heading=job?named:objective.jobs?t('Nebenaufträge','Side jobs'):fall+' &nbsp; · &nbsp; '+caseTitle;
 g.tools.innerHTML=home||play?
  (home?button('lang',(en?'<span>DE</span><i>/</i><b>EN</b>':'<b>DE</b><i>/</i><span>EN</span>'),'round lang','title="Deutsch / English" aria-label="Deutsch / English"'):'')+
  round('sound',sound?'volume':'mute',sound?t('Ton ausschalten','Mute'):t('Ton einschalten','Unmute'))+
  round('full','full',t('Vollbild','Full screen'))+round('pause','settings',t('Einstellungen','Settings')):'';
 g.tools.hidden=g.paused;
 g.hud.hidden=!play;g.ui.innerHTML='';
 g.modal.hidden=!g.paused;g.fightNode.hidden=g.mode!=='fight';
 document.body.dataset.mode=g.mode;document.body.dataset.location=g.mode==='fight'?(rivals[g.kind]?.map||'yard'):home?'ashgrove':s.map;
 document.body.dataset.dialogue=g.mode==='talk'?g.convo.ref:'';
 document.body.dataset.goal=objective.target||'';
 document.body.dataset.clues=s.clues.length;document.body.dataset.links=s.links.length;
 document.documentElement.lang=lang;
 const html=content=>g.ui.innerHTML=content;
 const finds=list=>{
  const each=list.map(k=>(pictures[k]?'<img class="exhibit" src="'+pictures[k]+'" alt="">':'')+'<div class="loot">'+icon('book')+l(db.clues[k].name)+'</div>');
  return each.length>1?'<div class="finds">'+each.map(o=>'<figure>'+o+'</figure>').join('')+'</div>':each.join('');
 };
 const stats=()=>'<div class="stats">'+[[s.clues.length,t('Hinweise','Clues')],[s.links.length,t('Schlüsse','Deductions')],[s.honor,t('Ansehen','Standing')],[time(s.seconds),t('Spielzeit','Time')]].map(([v,n])=>'<div><b>'+v+'</b><small>'+n+'</small></div>').join('')+'</div>';
 switch(g.mode){
  case 'title':{
   const saves=g.saved;
   html('<section class="wash title fade"><div class="mast rise">'+crest()+'<h1>Nebelakten</h1><div class="subtitle">Kettlegate</div></div>'+
     '<div class="actions rise">'+cap(fall)+'<h3>'+caseTitle+'</h3>'+
     (saves?primary('continue',resume)+button('new',icon('note')+start,'action pale'):primary('new',start))+
     '<div class="straight"><span>'+t('Direkt zu Fall','Straight to case')+'</span>'+starters.map((k,n)=>k&&n<=lastCase?button(k,n===7&&lastCase>7?'VII · VIII':roman[n-1],'jump','title="'+number(n)+': '+titles[n]+'" aria-label="'+t('Direkt zu ','Straight to ')+number(n)+': '+titles[n]+'"'):'').join('')+button('side',icon('note'),'jump','title="'+t('Nebenaufträge','Side jobs')+'" aria-label="'+t('Direkt zu den Nebenaufträgen','Straight to the side jobs')+'"')+'</div>'+
     '</div><div class="edge">'+button('help',icon('hint')+t('Steuerung','Controls'),'action pale')+'</div><div class="corner">'+t('Fall I bis '+roman[lastCase-1],'Cases I to '+roman[lastCase-1])+'</div></section>');break;
  }
  case 'confirm':html(pane('paper-note',cap(g.wish==='side'?t('Nebenaufträge','Side jobs'):number(Math.max(1,starters.indexOf(g.wish||'-')))+' &nbsp;·&nbsp; '+titles[Math.max(1,starters.indexOf(g.wish||'-'))])+'<h2>'+start+'</h2>'+prose(t('Damit ersetzt du den Spielstand dieser 3D-Fassung.','This will replace your save for this 3D version.'))+primary('start',start)+button('cancel',t('Zurück','Back'),'action pale')));break;
  case 'intro':{
   const paragraphs=l(db.start.intro_fall).split('\n\n');
   html('<section class="wash intro fade"><article class="interactive rise">'+cap(fall+' &nbsp;·&nbsp; '+caseTitle)+'<h2>'+l(db.start.intro_title)+'</h2>'+prose(paragraphs[g.page])+next('advance',g.page===2?t('Zu Marlowe','Meet Marlowe'):more)+'</article>'+button('skip',keys('Esc',t('Überspringen','Skip')),'skip')+'</section>');break;
  }
  case 'talk':{
   const {id,key,node,text,choices,found}=g.convo,npc=db.np[id]||{name:'Spieldose',role:db.maps.crypt.name};
   let body=l(text);
   if(node.hint)body+='\n\n'+mainStep(s,lang).hint;
   if(node.rank){const rank=db.ranks.filter(o=>s.honor>=o.min).at(-1);body+='\n\n'+l(rank.name)+'  ·  '+s.honor+'\n'+l(rank.text)}
   if(node.purse)body+='\n\n'+t('Du hast ','You have ')+coins(s.money||0,lang)+'.';
   let items=choices.map((o,i)=>button('reply-'+i,'<span>'+l(o.text)+'</span><kbd>'+(i+1)+'</kbd>','choice'+(g.cursor===i?' selected':''),'data-next="'+(o.next||'end')+'"')).join('');
   if(!items)items=next('reply-0',more);
   const loot=finds(found)+(g.convo.gain?'<div class="loot">'+icon('check')+earned(g.convo.gain,lang)+'</div>':'');
   html('<section class="wash scene-panel fade"><div class="conversation interactive rise">'+cap(l(npc.role))+'<h2>'+l(npc.name)+'</h2>'+rule+prose(body)+loot+'<div class="choices">'+items+'</div><div class="footnote">'+keys('↑ ↓',t('Auswählen','Choose'))+keys('E',t('Antworten','Reply'))+'</div></div></section>');break;
  }
  case 'travel':{
   const dest=g.course,open=destinations(s),label=k=>t({revier:'Zum ',ebba:'Zur ',docks:'Zum ',nordtor:'Zum ',sternwarte:'Zur ',giesserei:'Zur ',
    ballsaal:'Zum ',atelier:'Zum ',
    kontor_thorne:'Zum ',
    krater:'Zum ',gueterbahnhof:'Zum ',
    }[k]||'Nach ','Go to ')+l(db.maps[k].name);
   const pin=k=>'<button class="pin '+(k===dest?'dest ':'')+k+'" data-act="'+(open.includes(k)?'to-'+k:'close')+'" style="left:'+spots[k][0]+'%;top:'+spots[k][1]+'%"><i class="pin-dot"></i><span class="tag">'+l(db.maps[k].name).replace(/ (am Altmarkt|at the Old Market)$/,'')+'</span></button>';
   html('<section class="wash travel fade center"><article class="interactive rise">'+cap(t('Stadtkarte','City map'))+'<h2>Kettlegate</h2><div class="map"><img src="'+atlas+'" alt="Kettlegate">'+Object.keys(spots).filter(k=>k===s.map||open.includes(k)).map(pin).join('')+'</div>'+primary('depart',label(dest))+'<nav class="ways">'+open.filter(k=>k!==dest).map(k=>button('to-'+k,label(k),'action pale')).join('')+'</nav>'+button('close',keys('Esc',t('Bleiben','Stay')),'action pale')+'</article></section>');break;
  }
  case 'play':{
   const guards=objective.target==='book'?keys('J',notebook):g.stage?.point(objective.target)?.hidden&&!g.vision?keys('Q',spirit):keys('G',approach);
   g.hud.innerHTML='<div class="top-left">'+crest()+'<div class="status"><header>'+t('Ermittler','Investigator')+'<span>'+t('Ruf','Standing')+' '+s.honor+(s.money?' &nbsp;·&nbsp; '+coins(s.money,lang):'')+'</span></header><div class="meter"><i style="width:'+s.hp/40*100+'%"></i></div><div class="meter soul"><i id="soul"></i></div></div></div>'+
    button('hint',cap(heading)+objective.text,'objective','title="'+hint+'"')+
    button('go','<b></b><i></i>','mark','id="mark" hidden')+button('act','','interact','id="interact" hidden')+
    '<div class="bottombar">'+button('walkhint',keys('WASD',t('Gehen','Move')),'hide-narrow guide')+button('camerahint',keys('↔',t('Kamera','Camera')),'hide-narrow guide')+
    button('vision',keys('Q',spirit),'guide q')+button('journal',keys('J',notebook),'guide')+button('go',keys('G',approach),'guide')+(running(s).length?button('follow',keys('N',job?t('Zum Fall','To the case'):t('Nebenauftrag','Side job')),'guide'):'')+button('hint',keys('H',hint),'guide hide-narrow')+'</div>';
   g.meter=g.hud.querySelector('#soul');g.interact=g.hud.querySelector('#interact');g.mark=g.hud.querySelector('#mark');g.lastName=null;
   g.mark.title=approach;g.interact.title=t('Untersuchen oder ansprechen','Inspect or talk');
   g.hud.classList.toggle('seer',g.vision);
   break;
  }
  case 'read':{
   const spot=g.reading,a=spot.clue?db.clues[spot.clue]:spot,gained=finds(spot.found||[]);
   const content=cap(spot.clue?l(a.source):l(db.maps[s.map].name))+'<h2>'+l(a.name||a.title)+'</h2>'+rule+prose(l(a.text))+
     (spot.clue?'<div class="loot">'+icon('book')+t('Im Notizbuch vermerkt','Recorded in your notebook')+'</div>':gained)+(spot.note?'<p class="subtle">'+l(spot.note)+'</p>':'')+primary('close',more);
   if(spot.clue||['crane_note','hymns','playbill','clockface','wall','shards','scope','charts','toys','tin',
    'plates',
    'marble',
    'krater_rim','steckbrief','zettel9','nachtzug',
    ].includes(spot.id)||spot.near||spot.found?.length||spot.lock&&spot.note==='')html('<section class="wash scene-panel fade"><div class="conversation interactive rise">'+content+'</div></section>');else html(pane('paper-note',content));break;
  }
  case 'journal':{
   const list=facts(s),sel=list[g.cursor],empty=!list.length;
   const mine=job||part,helper=g.pin?t('Wähle jetzt den zweiten Fakt.','Now choose the second fact.'):list.length<2?t('Sammle Hinweise in der Welt und in Gesprächen.','Collect clues in the streets and in conversations.'):t('Wähle zwei Fakten, die zusammengehören.','Pick two facts that might be connected.');
   const rows=list.map((id,i)=>{
    const count=sources(s,id).length;
    return button('fact-'+id,'<div class="roman">'+(roman[i]||i+1)+'</div><div class="itemtext">'+l(db.facts[id].text)+'<small>'+(refuted(s,id)?t('Widerlegt','Refuted'):count===1?t('1 Quelle · Vermutung','1 source · Suspected'):t('2 Quellen · Wahrscheinlich','2 sources · Likely'))+'</small></div>'+icon(g.pin===id?'check':'link'),'fact'+(g.cursor===i?' selected':'')+(g.pin===id?' marked':'')+(refuted(s,id)?' refuted':''),'data-fact="'+id+'"');
   }).join('');
   const links=s.links.filter(id=>partOfLink(db.deductions.find(a=>a.id===id))===mine).map(id=>{
    const d=db.deductions.find(a=>a.id===id);
    return button('link-'+id,icon('link')+'<span>'+l(d.name)+'<small>'+ (certain(s,id)?t('Gesichert','Confirmed'):t('Weitere Quelle nötig','Needs corroboration'))+'</small></span>','linkrow');
   }).join('');
   const items=empty?prose(l(db.quests[job||'case_0'+part].summary)):sources(s,sel).map(k=>{
    const clue=db.clues[k];return '<div class="source">'+(pictures[k]?'<img class="exhibit" src="'+pictures[k]+'" alt="">':'')+cap(l(clue.source))+'<h3>'+l(clue.name)+'</h3>'+prose(l(clue.text))+'</div>';
   }).join('');
   const clues=s.clues.filter(k=>partOf(db.clues[k].fact)===mine).length,made=s.links.filter(id=>partOfLink(db.deductions.find(a=>a.id===id))===mine).length;
   // The jobs are pages of their own: what is done, and what comes next.
   const tabs=running(s).length?'<nav class="tabs">'+[['',fall],...running(s).map(k=>[k,l(db.quests[k].title)])].map(([k,n])=>button('follow-'+(k||'case'),n,'tab'+((job||'')===k?' on':''))).join('')+'</nav>':'';
   const steps=job&&s.quests[job]?'<div class="steps">'+cap(t('Schritte','Steps'))+db.quests[job].steps.map(o=>{const done=meets(s,o.done);return '<div class="stepline'+(done?' done':'')+'">'+icon(done?'check':'pin')+'<span>'+l(o.text)+'</span></div>'}).join('')+'</div>':'';
   const pinName=g.pin===sel?t('Auswahl aufheben','Clear selection'):g.pin?t('Fakten verbinden','Connect facts'):t('Fakt auswählen','Select fact');
   html('<section class="wash journal interactive fade'+(tabs?' tabbed':'')+'"><header><div><span class="caps">'+(job?named.replace(/ ?&nbsp; ?/g,' '):fall+' · '+caseTitle)+'</span><h2>'+notebook+'</h2></div><span class="counter">'+clues+' '+(clues===1?t('Hinweis','Clue'):t('Hinweise','Clues'))+' &nbsp; · &nbsp; '+made+' '+(made===1?t('Schluss','Deduction'):t('Schlüsse','Deductions'))+'</span>'+round('close','close',close)+'</header>'+tabs+'<div class="pages"><section class="facts">'+steps+(job&&empty?'':cap(t('Fakten','Facts')))+(empty?(job?'':'<p style="margin-top:1rem">'+helper+'</p>'):rows)+
   (links?'<div class="links">'+cap(t('Schlüsse','Deductions'))+links+'</div>':'')+'</section><section class="leaf">'+items+
   (empty?'':button('fact-'+sel,icon('link')+pinName,'action'))+'<div class="links">'+cap(t('Nächster Schritt','Next step'))+'<p>'+objective.text+'</p></div></section></div><footer><span>'+(job&&empty?'':helper)+'</span>'+(tabs?button('follow',keys('N',t('Umblättern','Turn page')),'action'):'')+button('hint',keys('H',hint),'action')+button('close',keys('J',close),'action')+'</footer></section>');
   g.ui.querySelector('.fact.selected')?.scrollIntoView({block:'nearest'});g.ui.querySelector('.tab.on')?.scrollIntoView({block:'nearest',inline:'center'});break;
  }
  case 'link':{
   const d=g.link;
   html(pane('paper-note',crest()+cap(t('Schlussfolgerung','Deduction'))+'<h2>'+l(d.name)+'</h2>'+prose(l(d.text))+'<div class="loot" style="justify-content:center">'+icon('link')+(g.gained?((d.honor??2)?t('Ansehen +','Standing +')+(d.honor??2):t('Neuer Schluss','New deduction')):t('Im Notizbuch','In your notebook'))+'</div>'+primary('close',more)));break;
  }
  case 'hound':case 'lost':case 'won':{
   const foe=g.rival||'hound',won=g.mode==='won',lost=g.mode==='lost',has=f=>s.flags.includes(f);
   const {key,place,note,gain}={
    hound:{key:'fog_hound',place:t('Das Heulen am Kanal','The howling by the canal'),gain:t('Ansehen +5 · Bannsalz','Standing +5 · Warding salt'),
     note:has('hound_lore')?null:t('Du weißt noch nicht, was ihn schwächt. Kit am Ostende kennt das Ding.','You do not know its weakness yet. Kit at the east end has seen the thing.')},
    warden:{key:'ash_warden',place:l(db.maps.crypt.name),gain:t('Ansehen +4','Standing +4'),
     note:has('box_destroyed')?null:t('Auf dem Altar spielt noch die Spieldose. Solange sie klingt, setzt er sich wieder zusammen.','The music box is still playing on the altar. While it sings, he will form anew.')},
    zealots:{key:'choir_zealots',place:l(db.maps.warehouse.name),gain:'',
     note:has('training_done')?null:t('Du hast Sergeant Holts Übungskampf ausgelassen. Er zeigt dir, wann ein Gegner die Deckung offen lässt.','You skipped Sergeant Holt’s sparring. He shows you when an opponent leaves himself open.')},
    rook:{key:'rook_fight',place:l(db.maps.warehouse.name),gain:'',
     note:has('rook_lore')?null:t('Rook hält die Deckung dicht. Sergeant Holt kennt ihn am besten, aber niemand hat ihn gefragt.','Rook keeps a tight guard. Sergeant Holt knows him best, but nobody asked him.')}
   }[foe]||{key:rivals[foe].encounter,place:l(db.maps[rivals[foe].map].name),gain:'',note:null,...({...notes4,...notes5,...notes6,...notes7,...notes9,...notesSide})[foe]?.(s,t)},e=db.encounters[key];
   html('<section class="wash scene-panel fade"><div class="conversation interactive rise">'+cap(place)+'<h2>'+l(e.name)+'</h2>'+rule+prose(l(won?e.win_text:lost?e.lose_text||e.intro:e.intro)+(won||lost&&rivals[foe].story||!note&&!e.weak_text?'':'\n\n'+(note||l(e.weak_text))))+
    (won?(gain?'<div class="loot">'+icon('check')+gain+'</div>':'')+primary('advance',more):lost&&rivals[foe].story?primary('advance',more):primary(lost?'retry':'fight',lost?t('Noch einmal','Try again'):t('Kämpfen','Fight'))+(lost&&rivals[foe].story?'':button('explore',lost?t('Später wiederkommen','Come back later'):t('Noch nicht','Not yet'),'action pale')))+
    '</div></section>');break;
  }
  case 'ending':{
   const end=g.end,h=end.honor;
   html('<section class="wash scene-panel fade"><div class="conversation interactive rise">'+cap(fall+' &nbsp;·&nbsp; '+caseTitle)+'<h2>'+l(end.title)+'</h2>'+rule+prose(l(end.text))+'<div class="loot">'+icon('note')+t('Ansehen ','Standing ')+(h>0?'+':'−')+Math.abs(h)+'</div>'+primary('advance',more)+'</div></section>');break;
  }
  case 'result':{
   const again=n=>t(' „Direkt zu Fall '+roman[n-1]+'“ im Hauptmenü gibt dir noch eine Chance.',' “Straight to Case '+roman[n-1]+'” in the main menu gives you another chance.');
   if(part>2){
    const last=part===lastCase,id=s[endingSlot('case_0'+part)],more=({3:()=>[t('Das Lumen-Theater am Nordtor wartet auf dich.','The Lumen Theatre at the North Gate is waiting for you.'),id==='c3_perfect'?'':(id==='c3_good'?t('Die Glocke ist fort. Wer beweisen kann, wo sie steht, kann sie Vey nehmen.','The bell is gone. Whoever can prove where it stands can take it from Vey.'):t('Holt war unschuldig.','Holt was innocent.'))+again(3)],...results4(s,t,again),...results5(s,t,again),...results6(s,t,again),...results7(s,t,again),...results9(s,t,again)})[part](),then=following(part),direct=s.flags.includes('from_0'+then),new_='case_0'+then;
    html(pane('result',crest()+cap(direct?number(then):t('Ende von ','End of ')+number(part)+(part===7?t(' und VIII',' and VIII'):''))+'<h2>'+(last?more[2]:titles[then])+'</h2>'+
     prose((last?'':l(db.quests[new_].summary)+'\n\n')+more[0]+(more[1]&&!direct?'\n\n'+more[1]:''))+
     (direct?'':stats())+primary('explore',last?t('Weiter erkunden','Keep exploring'):t('Weiter mit ','Continue with ')+number(then))+button('title',menu,'action pale')));break;
   }
   if(part===2){
    const saved=s.flags.includes('hester_saved');
    html(pane('result',crest()+cap(s.flags.includes('from_03')?t('Fall III','Case III'):t('Ende von Fall II','End of Case II'))+'<h2>'+titles[3]+'</h2>'+
     prose(l(db.quests.case_03.summary)+'\n\n'+t('Dr. Fenwick wartet im Krankenzimmer des Reviers.','Dr. Fenwick is waiting in the station’s infirmary.')+(s.ending2==='c2_perfect'?'':'\n\n'+(saved?t('Vey hat die Spieldose noch. Du hättest sie zerstören können.','Vey still has the music box. You could have destroyed it.'):t('Hester hätte gerettet werden können.','Hester could have been saved.')+again(2))))+
     (s.flags.includes('from_03')?'':stats())+primary('explore',t('Weiter mit Fall III','Continue with Case III'))+button('title',menu,'action pale')));break;
   }
   const good=s.ending==='c1_good';
   const direct=s.flags.includes('from_02');
   html(pane('result',crest()+cap(direct?t('Fall II','Case II'):t('Ende von Fall I','End of Case I'))+'<h2>'+titles[2]+'</h2>'+
    prose(l(db.quests.case_02.summary)+'\n\n'+t('Die Spur führt zur Ruine von St. Ebba.','The trail leads to the ruins of St. Ebba.')+(good?'':'\n\n'+t('Elias hätte überleben können. Ein neues Spiel gibt dir noch eine Chance.','Elias could have survived. A new game gives you another chance.')))+
    (direct?'':stats())+primary('explore',t('Weiter mit Fall II','Continue with Case II'))+button('title',menu,'action pale')));break;
  }
 }
 if(g.paused){
  const setting=(act,name,value)=>'<div class="lineup">'+name+button(act,value+' &nbsp;›','action')+'</div>';
  const volume=v=>({1:t('Laut','Loud'),.5:t('Mittel','Medium'),.25:t('Leise','Quiet')})[v]||t('Aus','Off');
  const labels={auto:t('Automatisch','Automatic'),high:t('Hoch','High'),medium:t('Mittel','Medium'),low:t('Flüssig','Performance')};
  const controls=g.mode==='fight'?[['WASD',t('Bewegen','Move')],['Shift',t('Laufen','Sprint')],['E',t('Schlag, auch linke Maustaste','Strike, or left mouse button')],['R',t('Schwerer Schlag','Heavy blow')],[t('Leertaste','Space'),t('Ausweichen','Dodge')],['F',t('Blocken und parieren, auch rechte Maustaste','Block and parry, or right mouse button')],['I',t('Verband','Bandage')],...(g.kind==='zealots'?[['Tab',t('Gegner wechseln','Switch opponent')]]:[]),['Q',['warden','schlotgeist'].includes(g.kind)?t('Bannsalz werfen','Throw warding salt'):t('Laterne','Lantern')]]:[['WASD',t('Bewegen','Move')],['Shift',t('Laufen','Sprint')],['E',t('Interagieren, auch Mausklick','Interact, or click')],['↑↓←→',t('Kamera','Camera')],['Q',spirit],['J',notebook],['G',approach],['N',t('Fall oder Nebenauftrag','Case or side job')],['H',hint]];
  g.modal.innerHTML=pane('pause','<div class="lineup"><h2>'+(home?t('Einstellungen','Settings'):t('Pause','Paused'))+'</h2>'+round('resume','close',close)+'</div>'+
    '<div class="controls">'+controls.map(q=>keys(...q)).join('')+'</div><p class="subtle">'+(g.mode==='fight'?t('Der Gegner holt sichtbar aus. Weich aus, kurz bevor der Schlag landet, und schlag danach zu.','Every blow is announced. Dodge just before it lands, then strike back.'):t('Zieh mit der Maus, um dich umzusehen. Mit dem Mausrad änderst du den Abstand.','Drag to look around. Scroll to adjust the camera distance.'))+'</p>'+
    '<div class="settings">'+(g.mode==='fight'?'':setting('lang','Sprache / Language',en?'English':'Deutsch'))+setting('quality',t('Grafik','Graphics'),labels[g.quality])+setting('sound',t('Ton','Sound'),sound?t('Ein','On'):t('Aus','Off'))+(sound?setting('music',t('Musik','Music'),volume(g.audio.level.music))+setting('world',t('Geräusche','Effects'),volume(g.audio.level.world)):'')+setting('full',t('Vollbild','Full screen'),document.fullscreenElement?t('Verlassen','Exit'):t('Öffnen','Enter'))+'</div>'+
    (home?'':'<p class="subtle">'+(g.storageOK?t('Dein Fortschritt wird lokal gespeichert.','Progress is saved on this device.'):t('Speichern ist in diesem Browser gesperrt.','Local saving is unavailable in this browser.'))+'</p>')+
    primary('resume',home?t('Zurück','Back'):resume)+(home?'':button('title',menu,'action pale')));
 }
}
export {keys};
