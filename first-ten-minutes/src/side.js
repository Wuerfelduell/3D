// The side jobs: notes on the board at the station, people who ask for help, a
// little money. Any number of them can run beside the case. The player follows
// either the case or one job, s.side, and N or the notebook switches between them.
import {db,tr,choose,has,meets} from './case.js';
import {partOf,partOfLink,lastCase} from './case2.js';
import {way} from './case5.js';
import {directions} from './ways.js';
import {seventhCase} from './case7.js';
const sees=(s,map,id)=>{const m=db.maps[map],o=[...m.npcs,...m.interactables].find(o=>o.id===id);return !!o&&meets(s,o.visible_if)};
// Who gives a job, and for every step of its quest where to go: [place, target,
// hint in German, hint in English], or a function of the state.
const wren=s=>sees(s,'waisenhaus','gouvernante')?['waisenhaus','gouvernante','Miss Wren ist in der Stube. Frag sie nach dem Brenngeldfonds.','Miss Wren is in the common room. Ask her about the fuel fund.']:
 ['zellen','zelle_wren','Miss Wren sitzt in der dritten Zelle des Gangs. Frag sie nach dem Brenngeldfonds.','Miss Wren is in the third cell along the corridor. Ask her about the fuel fund.'];
const poster=['revier','kopfgeldbrett','Die Tafel WANTED hängt an der Nordwand des Reviers, weiter im Osten.','The WANTED board is on the north wall of the station, further to the east.'];
const pay=['revier','kopfgeldbrett','Die Tafel WANTED hängt an der Nordwand des Reviers. Dort wird das Kopfgeld ausgezahlt.','The WANTED board is on the north wall of the station. That is where the bounty is paid.'];
export const jobs={
 lost_watch:{from:['ashgrove','halloway','Der Pfandleiher steht vor seiner Tür am Südufer. Frag nach Dingen, die nie abgeholt wurden.','The pawnbroker stands at his door on the south bank. Ask about things that were never collected.'],steps:[
  ['ashgrove','greta','Greta kennt jeden in der Straße. Zeig ihr die Uhr.','Greta knows everyone in the lane. Show her the watch.'],
  s=>s.flags.includes('elias_rescued')?['revier','elias','Elias ruht sich in der Mitte des Reviers aus.','Elias is resting in the middle of the station.']:['ashgrove','greta','Greta steht links vor ihrem Laden.','Greta is outside her shop on the left.']]},
 kg_nachtschicht:{from:['giesserei','nachtwaechter','Tam Pruett steht in der Gießerei rechts vom Tor.','Tam Pruett is in the foundry, to the right of the gate.'],steps:[
  ['ashgrove','kuenstler','Emil malt mit seiner Staffelei am Nordufer, kurz vor der Brücke.','Emil is painting at his easel on the north bank, just before the bridge.'],
  ['giesserei','kg_pausennische','Ein Bogen an der Südwand der Gießerei, östlich von Tam. Die Ziegel darin sind heller.','An arch in the south wall of the foundry, east of Tam. The bricks inside it are paler.'],
  ['giesserei','nachtwaechter','Tam wartet auf deinen Rat. Eine Bank oder ein Eimer Farbe, beides hilft.','Tam is waiting for your advice. A bench or a bucket of paint, either will help.']]},
 kg_schornstein:{from:['docks','kaminkehrer','Ben Sotheby steht vorne am Kai.','Ben Sotheby is on the near side of the quay.'],steps:[
  ['giesserei','kg_kehrbuch','Es liegt auf einer Kiste vor der Putztür, an der Westwand der Gießerei.','It lies on a crate by the soot door, at the west wall of the foundry.'],
  ['giesserei','kg_schlot','Mit den Kerzen geht es leise. Mit Gewalt geht es auch, dann hilft Bannsalz.','With the candles it can be done quietly. It can be done by force, too, and then warding salt helps.'],
  ['docks','kaminkehrer','Ben wartet vorne am Kai.','Ben is waiting on the near side of the quay.']]},
 kg_totenbild:{from:['atelier','fotografin','Ada Whitlock steht in ihrem Atelier.','Ada Whitlock is in her studio.'],steps:[
  ['atelier','kg_abzug','Der Abzug liegt auf dem Leuchttisch an der Nordwand.','The print lies on the light table by the north wall.'],
  ['ballsaal','kg_retuschauftrag','Die Rechnung liegt auf dem Wandtisch unter dem Spiegel, im Osten des Saals.','The bill lies on the wall table below the mirror, in the east of the hall.'],
  ['revier','kg_tern_wunsch','Eine Schublade des Schranks SEALED steht offen, gleich neben dem Aushang.','A drawer of the SEALED cabinet is open, right beside the notice board.'],
  [null,'book','Verbinde im Notizbuch die offenen Augen mit Terns Wunsch.','In the notebook, connect the open eyes with Tern’s wish.'],
  ['atelier','fotografin','Ada soll wissen, was Tern wollte. Was mit dem Bild geschieht, liegt an dir.','Ada should know what Tern wanted. What becomes of the picture is up to you.']]},
 kg_letzte_fahrt:{from:['nordtor','kutscher_tor','Abel Crouch lehnt an seiner Droschke, mitten auf dem Platz.','Abel Crouch is leaning against his cab in the middle of the square.'],steps:[
  ['nordtor','kg_fahrschein','Er liegt auf der Bank südlich der Droschke.','It lies on the bench south of the cab.'],
  ['ebba','kg_bell_register','Der Kasten mit dem Register hängt am Torpfeiler, im Süden des Friedhofs.','The case with the register hangs on the gate pillar, in the south of the graveyard.'],
  ['nordtor','kutscher_tor','Abel wartet bei der Droschke. Der Fahrgast auch.','Abel is waiting by the cab. So is the passenger.']]},
 kg_landgang:{from:['docks','matrose','Hale flickt sein Netz vorne am Kai.','Hale is mending his net on the near side of the quay.'],steps:[
  ['gaskanaele','kg_orrin_auftrag','Der Zettel liegt auf der Kiste, nicht weit von der Leiter.','The slip lies on the crate, not far from the ladder.'],
  ['gaskanaele','kanalgeist','Er versperrt den Durchgang nach Osten. Seine Wolke brennt, wenn deine Laterne sie im richtigen Moment trifft.','It blocks the passage to the east. Its cloud burns if your lantern catches it at the right moment.'],
  ['docks','matrose','Hale wartet am Kai. Was aus dem Vermittler wird, entscheidest du.','Hale is waiting on the quay. What becomes of the agent is up to you.']]},
 kg_kodizill:{from:['kontor_thorne','erbe','Edmund Thorne sitzt im Sessel an der Westwand des Kontors.','Edmund Thorne sits in the armchair by the west wall of the counting house.'],steps:[
  ['kontor_thorne','kg_kodizill_original','Der blaue Umschlag liegt auf dem Tischchen neben Edmunds Sessel.','The blue envelope lies on the little table beside Edmund’s armchair.'],
  ['waisenhaus','kg_kodizill_kopie','Das Hausbuch liegt auf dem Pult an der Nordwand der Stube.','The house book lies on the lectern by the north wall of the common room.'],
  wren,
  [null,'book','Verbinde im Notizbuch den Hausfonds mit Wrens Auslegung.','In the notebook, connect the house fund with Wren’s reading of it.'],
  ['kontor_thorne','erbe','Edmund wartet auf dein Ergebnis. Wer davon erfährt, entscheidest du.','Edmund is waiting for your findings. Who hears of them is up to you.']]},
 // The bounties hang on a board of their own. Whoever takes a poster down has the job.
 kopfgeld_laternendieb:{from:poster,steps:[
  ['ashgrove','harker','Harker steht hinter der Absperrung am Ostende der Straße, unter der letzten Laterne.','Harker is beyond the barrier at the east end of the lane, under the last lamp.'],pay]},
 kopfgeld_nachtkraemer:{from:poster,steps:[
  ['nordtor','vale','Vales Stand ist nicht weit von der Litfaßsäule, links vor dem Theater.','Vale’s stand is not far from the advertising column, to the left of the theatre.'],pay]},
 kopfgeld_koenigin:{from:poster,steps:[
  ['docks','schmuggler','Er sitzt gefesselt zwischen den Kisten im Osten des Kais. Du kannst die Königin auch gleich stellen, dann hat sie ihre Leute im Rücken.','He sits tied up between the crates in the east of the quay. You can also face the queen right away, but then she has her people behind her.'],
  ['docks','kg_ruderboot','Das Boot liegt neben dem östlichen Steg. Die Leine hängt am Poller.','The boat lies beside the eastern pier. The line is tied to the bollard.'],
  ['docks','ashdown','Mag Ashdown steht vor ihrem Kahn, mitten am Kai.','Mag Ashdown stands in front of her barge, in the middle of the quay.'],pay]}
};
const list=Object.keys(jobs),notes=db.dialogues.aushang.nodes.brett.choices,posters=db.dialogues.kopfgeldbrett.nodes.start.choices;
export const isBounty=id=>jobs[id]?.from===poster;
// Notes and posters that hang there now: the time has come, and nobody has taken the job.
export const listed=s=>list.filter(k=>isBounty(k)?!s.quests[k]&&meets(s,posters.find(o=>o.next===k)):meets(s,notes.find(o=>o.next==='zettel_'+k)));
export const running=s=>list.filter(k=>s.quests[k]==='active');
// What the player follows instead of the case: a running job, or a note in the pocket.
export const tracked=s=>s.side&&(s.quests[s.side]==='active'||listed(s).includes(s.side))?s.side:null;
export const isJob=id=>Object.hasOwn(jobs,id);
export const title=(id,lang)=>tr(lang,db.quests[id].title);
export const coins=(n,lang)=>choose(lang,n+' Schilling',n===1?'1 shilling':n+' shillings');
// A step in another place starts with the way there. Nothing, if there is no way.
function at(s,lang,map,target,text,hint){
 if(!map||s.map===map)return {target,text,hint};
 const w=way(s,map);if(!w)return null;
 const {ways,exits,through}=directions((de,en)=>choose(lang,de,en));
 if(w.door){const [text,hint]=through[w.door.id]||[tr(lang,w.door.prompt),choose(lang,'Dort geht es weiter.','That is the way on.')];return {target:w.door.id,text,hint}}
 return {target:'exit',text:ways[w.to]||tr(lang,db.maps[w.to].name),hint:exits[s.map]||choose(lang,'Geh zum Ausgang. Dort öffnest du die Stadtkarte.','Go to the way out. Open the city map there.'),to:w.to};
}
// How far a running job has come: the first step that is still open.
export const stage=(s,id)=>db.quests[id].steps.findIndex(o=>!meets(s,o.done));
export function sideStep(s,lang='de'){
 const id=tracked(s);if(!id)return null;
 const job=jobs[id],plan=(where,text)=>{const [map,target,de,en]=typeof where==='function'?where(s):where;return at(s,lang,map,target,text,choose(lang,de,en))};
 if(s.quests[id]!=='active')return plan(job.from,isBounty(id)?choose(lang,'Nimm den Steckbrief ab','Take down the poster'):choose(lang,'Sprich mit ','Talk to ')+tr(lang,db.np[job.from[1]].name));
 const i=stage(s,id);return i<0?null:plan(job.steps[i],tr(lang,db.quests[id].steps[i].text));
}
// Whoever chose the jobs on the title screen is led to them first, until Marlowe's next file is open.
export const leisure=s=>s.flags.includes('from_side')&&!s.flags.includes('briefed_0'+lastCase);
// When every case is closed, the board is what is left to do.
export function idleStep(s,lang='de'){
 const open=listed(s);
 if(open.length&&open.every(isBounty))return {jobs:true,...at(s,lang,'revier','kopfgeldbrett',choose(lang,'Sieh dir die Steckbriefe im Revier an','Look at the wanted posters at the station'),choose(lang,poster[2],poster[3]))};
 if(open.length)return {jobs:true,...at(s,lang,'revier','aushang',choose(lang,'Sieh auf den Aushang im Revier','Look at the notice board at the station'),choose(lang,'Die Tafel hängt an der Nordwand, neben dem Schrank SEALED. Dort suchen Leute Hilfe.','The board is by the north wall, beside the SEALED cabinet. People are looking for help there.'))};
 if(running(s).length)return {jobs:true,target:null,text:choose(lang,'Nimm einen Nebenauftrag wieder auf','Pick up a side job again'),hint:choose(lang,'Drück N, um einem Nebenauftrag zu folgen.','Press N to follow a side job.')};
 return null;
}
// The next thing to follow in the round: the case, then every job.
export function follow(s){
 const all=[null,...list.filter(k=>s.quests[k]==='active'||k===tracked(s))],i=all.indexOf(tracked(s));
 s.side=all[(i+1)%all.length];return all.length>1;
}
// What a line of a talk has just brought, in the words of the notebook.
export function earned(o,lang){
 const out=[],t=(a,b)=>choose(lang,a,b);
 if(o.job)out.push(t('Auftrag erledigt','Job done'));
 if(o.honor&&o.job)out.push(t('Ansehen ','Standing ')+(o.honor>0?'+':'−')+Math.abs(o.honor));
 if(o.money>0)out.push('+'+coins(o.money,lang));
 for(const [k,n] of Object.entries(o.items||{}))out.push(tr(lang,db.items[k].name)+(n>1?' × '+n:''));
 return out.join(' · ');
}
// Notes and posters nobody has mentioned yet. Said once, after a case or on the way
// into the station. What to say about them: nothing, if there is nothing new.
export function news(s,lang='de'){
 const fresh=listed(s).filter(k=>!s.flags.includes('zettel_'+k)),bounties=fresh.filter(isBounty).length,t=(a,b)=>choose(lang,a,b);for(const k of fresh)s.flags.push('zettel_'+k);
 if(!fresh.length)return null;
 if(!bounties)return t('Am Aushang neben dem Archiv hängen neue Zettel. Dort suchen Leute Hilfe.','New notes hang on the board by the archive. People are looking for help.');
 if(bounties===fresh.length)return t('Unter WANTED hängt ein neuer Steckbrief. Auf Lebende steht Geld.','There is a new poster on the WANTED board. There is money for the living.');
 return t('Am Aushang neben dem Archiv hängen neue Zettel, und unter WANTED hängt ein neuer Steckbrief.','New notes hang on the board by the archive, and there is a new poster on the WANTED board.');
}
// Before a fight: what the player should know, and what a win brings.
export const notesSide={
 schlotgeist:(s,t)=>({place:t('Der alte Schlot der Gießerei','The foundry’s old chimney'),note:(s.items.bannsalz>0?t('Bannsalz reißt den Ruß auf.','Warding salt tears the soot open.'):t('Bannsalz würde den Ruß aufreißen. Dr. Fenwick im Revier verkauft welches.','Warding salt would tear the soot open. Dr. Fenwick at the station sells some.'))+(s.items.kg_kerzenbund>0?t(' Mit Bens Kerzen ginge es auch ohne Kampf.',' With Ben’s candles it could be done without a fight.'):'')}),
 harker:(s,t)=>({gain:t('Gasglühstrumpf · Das Kopfgeld gibt es am Brett im Revier','Gas mantle · The bounty is paid at the board in the station'),
  note:t('Greift er nach dem Glühstrumpf an seinem Gürtel, geh aus dem Licht. Danach steht er selbst im Dunkeln.','When he reaches for the mantle on his belt, get out of the light. After that he is in the dark himself.')}),
 vale:(s,t)=>({gain:t('Tonikum · Das Kopfgeld gibt es am Brett im Revier','Tonic · The bounty is paid at the board in the station'),
  note:t('Seine Fläschchen zerbrechen dort, wo du stehst. Bleib nicht im Rauch. Und trinkt er selbst, dann schlag zu.','His bottles break where you are standing. Do not stay in the smoke. And when he drinks himself, strike.')}),
 // With her boat adrift, the encounter has its own words for it.
 ashdown:(s,t)=>({gain:t('Das Kopfgeld gibt es am Brett im Revier','The bounty is paid at the board in the station'),
  note:s.flags.includes('kahn_los')?null:t('Zwei ihrer Leute warten auf dem Kahn. Sie hören auf ihren Pfiff, solange sie glauben, dass sie hier wegkommt.','Two of her people are waiting on the barge. They answer her whistle for as long as they believe she can get away.')}),
 kanalgeist:(s,t)=>({note:t('Leuchte ihn mit Q an, wenn er Gas ansaugt. Dann brennt er, und du stehst besser nicht daneben.','Shine your lantern on it with Q while it draws in gas. It will burn, and you had better not stand beside it.')})
};
// What happens besides at a line of a talk, by who speaks and which line.
export const talksSide={
 'aushang/brett':g=>g.audio.play('paper'),
 'kopfgeldbrett/start':g=>g.stage.poster('start'),
 ...Object.fromEntries(Object.keys(jobs).filter(isBounty).flatMap(k=>[['','paper'],['_take','paper'],['_pay','clue']].map(([end,sound])=>['kopfgeldbrett/'+k+end,g=>{g.stage.poster(k);g.audio.play(sound)}]))),
 'kg_schlot/kg_schornstein_ritual':g=>g.audio.play('candles'),
 'fenwick/kauf_verband':g=>g.audio.play('clue'),'fenwick/kauf_tonikum':g=>g.audio.play('clue'),'fenwick/kauf_bannsalz':g=>g.audio.play('clue')
};
// The evening after a well solved seventh case, for starting with the jobs directly.
export function sideStart(){
 const s=seventhCase(),number=x=>typeof x==='number'&&x<9,after=lastCase>7?['chapter_09']:[];
 return Object.assign(s,{location:[12.9,5.6],yaw:Math.PI-.2,stage:'free',honor:182,money:20,ending8:'c8_perfect',items:{...s.items,verband:4,tonikum:1,bannsalz:1},
  flags:[...new Set([...s.flags.filter(f=>!/^from_0/.test(f)),'briefed_07','travel_kontor_thorne','chapter_07','briefed_08','ertrunkener_defeated','case_78_showdown','traumfaden_defeated','wren_beaten','case_07_closed','case_08_closed','wren_arrested','benji_found','epilogue78_seen','epilogue7_seen',...after,'from_side'])],
  clues:Object.keys(db.clues).filter(k=>number(partOf(db.clues[k].fact))),links:db.deductions.filter(d=>number(partOfLink(d))&&(d.honor??2)>0).map(d=>d.id),
  quests:{...s.quests,case_06:'done',case_07:'done',case_08:'done'},finish:lastCase===7});
}
