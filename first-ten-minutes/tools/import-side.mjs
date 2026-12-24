// The side jobs: a first set of the original's small commissions, taken over
// into places the 3D version already has. import.mjs reads this like one more
// case, see import5.mjs. SIDE.md says what was moved or reworded and why.
// Nothing in the original is changed.
const pack='packs/kg_nebenquests/';
// job: who offers it, what has to be over first, and the note on the board.
export const jobs={
 lost_watch:{who:'halloway',after:'case_01_closed',
  de:'„Pfandhaus Halloway. Eine Taschenuhr, seit einem Jahr nicht ausgelöst, Gravur: Für E., von G. Wer den Besitzer kennt, soll sie mitnehmen.\n\nIch zahle nichts dafür. Sie geht nicht einmal, und trotzdem höre ich sie.“',
  en:'“Halloway’s pawnshop. A pocket watch, unclaimed for a year, engraved: For E., from G. Whoever knows the owner may take it along.\n\nI’m not paying for this. It doesn’t even run, and still I hear it.”'},
 kg_nachtschicht:{who:'nachtwaechter',after:'case_05_closed',
  de:'„Suche jemanden, der nachts keine Angst hat. Ich habe seit der Glocke welche. Zahle ordentlich.\n\nTam Pruett, Nachtwache in der Gießerei. Bitte nicht bei Tag, da schlafe ich, wenn es geht.“',
  en:'“Looking for someone who isn’t afraid at night. Since the bell, I am. Fair pay.\n\nTam Pruett, night watch at the foundry. Not by day, please. That’s when I sleep, if I can.”'},
 kg_schornstein:{who:'kaminkehrer',after:'case_05_closed',
  de:'„Ein Schlot ruft meinen Lehrling beim Namen. Das tun Schlote sonst nicht.\n\nBen Sotheby, Kamine und Glück, am Kanalhafen. Bezahlung in bar, Ruß gibt es dazu.“',
  en:'“A chimney is calling my apprentice by name. Chimneys don’t usually do that.\n\nBen Sotheby, chimneys and luck, at the canal docks. Paid in cash, soot included.”'},
 kg_totenbild:{who:'fotografin',after:'case_06_closed',
  de:'„Ein Toter hat mich angesehen. Auf meiner Platte schläft er. Ich suche jemanden mit guten Augen, der daraus keine Geschichte macht.\n\nAda Whitlock, im Atelier.“',
  en:'“A dead man looked at me. On my plate he is asleep. I’m looking for someone with good eyes who won’t make a story of it.\n\nAda Whitlock, at the studio.”'},
 kg_letzte_fahrt:{who:'kutscher_tor',after:'case_06_closed',
  de:'„Fahrgast abzugeben. Sitzt seit drei Nächten in meiner Droschke, zahlt nicht, steigt nicht aus und macht das Polster nass.\n\nAbel Crouch, Droschkenstand am Nordtor.“',
  en:'“Passenger to give away. Has been sitting in my cab for three nights, won’t pay, won’t get out, and makes the seat wet.\n\nAbel Crouch, cab stand at the North Gate.”'},
 kg_landgang:{who:'matrose',after:'case_08_closed',
  de:'„Vermisst: Orrin, Matrose, breite Schultern, leises Mundwerk. Zuletzt gesehen am Einstieg zu den Gaskanälen. Er kann schwimmen, aber da unten hilft ihm das nicht.\n\nTobias Hale, Kanalhafen.“',
  en:'“Missing: Orrin, sailor, broad shoulders, quiet tongue. Last seen at the way down to the gas mains. He can swim, but that won’t help him down there.\n\nTobias Hale, canal docks.”'},
 kg_kodizill:{who:'erbe',after:'case_08_closed',not:['edmund_arrested'],
  de:'„Ein Umschlag, zwei Ansprüche, kein Appetit. Für eine unauffällige Prüfung zahle ich anständig.\n\nEdmund Thorne, im Kontor. Nicht vor Mittag.“',
  en:'“One envelope, two claims, no appetite. I pay decently for a discreet review.\n\nEdmund Thorne, at the counting house. Not before noon.”'}
};
// The bounties: posters on the other board. foe: the encounter, kind: what the fight is called here.
export const bounties={
 kopfgeld_laternendieb:{foe:'kopfgeld_laternendieb',kind:'harker',map:'ashgrove',after:'case_01_closed',prompt:['Moe Harker stellen','Confront Moe Harker']},
 kopfgeld_nachtkraemer:{foe:'kopfgeld_nachtkraemer',kind:'vale',map:'nordtor',after:'case_03_closed',prompt:['Dr. Vale stellen','Confront Dr. Vale']},
 kopfgeld_koenigin:{foe:'schmugglerkoenigin',kind:'ashdown',map:'docks',after:'case_04_closed',prompt:['Mag Ashdown stellen','Confront Mag Ashdown']}
};
const names=[...Object.keys(jobs),...Object.keys(bounties)].join(' '),packed=Object.keys(jobs).filter(k=>/^kg_/.test(k)),mine=/^kg_(retusche|rechnung|bestatter_vermerk|verfuegung|wren_brief|wren_fonds|kodizill_fonds|kodizill_zweck)$/;
const flags=(o,k,...v)=>{o[k]=[...new Set([...(o[k]||[]),...v])]};
const open=job=>({requires_flags:[jobs[job].after],hide_if_quests:[job],...(jobs[job].not?{hide_if_flags:jobs[job].not}:{})});
// What is worded differently here, because the place is another one: German, new German, new English.
const reworded=[
 ['„Frag erst Emil am Altmarkt,','„Frag erst Emil in der Ashgrove Lane, dann sieh dir die zugemauerte Pausenecke hier in der Gießerei an. Ich gehe meine Runde, wenn du weißt, was dort auf mich wartet.“','“Ask Emil in Ashgrove Lane first, then look at the walled-up break corner here in the foundry. I’ll do my round once you know what’s waiting for me there.”'],
 ['Ben dreht seinen Besen','Ben dreht seinen Besen zwischen den Händen. „Glockenspeise kann ich herauskratzen. Aber im alten Schlot der Gießerei ruft jemand die Namen meiner Kunden, und gestern hat er meinen Lehrling bestellt.“','Ben turns his broom between his hands. “Bell metal I can scrape out. But in the foundry’s old chimney someone calls the names of my customers, and yesterday he summoned my apprentice.”'],
 ['„Im Kehrbuch steht, wem','„Mein Kehrbuch liegt noch vor der Putztür, da steht drin, was hilft. Die Kerzen sind schon bezahlt, sie liegen daneben. Du kannst das Ding hinauslocken oder mit Gewalt austreiben.“','“My sweeping book is still lying by the soot door. It says what helps. The candles are paid for, they’re right beside it. You can coax the thing out or drive it out by force.”'],
 ['Ich gehe zum Altmarkt.','Ich gehe zur Gießerei.','I’ll go to the foundry.'],
 ['Ben hat sie für die kalte Putztür','Ben hat sie für die kalte Putztür in der Gießerei bereitgelegt. Drei kleine Flammen für eine Schicht, die längst vorbei ist.','Ben set them aside for the cold soot door in the foundry. Three small flames for a shift that ended long ago.'],
 ['Abel streicht seinem Pferd','Abel lehnt an seiner Droschke. Die Deichsel ist leer. „Seit dem Ball nehme ich nur noch gewöhnliche Leute mit. Leider sitzt da seit drei Nächten einer, der weder zahlt noch aussteigt. Das Pferd kommt deswegen nicht mehr aus dem Stall, und es ist sonst nicht empfindlich.“','Abel leans against his cab. There is no horse in the shafts. “Since the ball I only take ordinary people. Unfortunately, for three nights now someone has been sitting there who neither pays nor gets out. The horse won’t leave the stable because of him, and it isn’t usually fussy.”'],
 ['„Am Nordtor liegt sein alter','„Sein alter Fahrschein liegt drüben auf der Bank. Sieh am Friedhof von St. Ebba nach dem Namen darauf, dann entscheiden wir, was Ankommen heißt.“','“His old ticket is lying on the bench over there. Look up the name on it at the graveyard of St. Ebba, then we’ll decide what arriving means.”'],
 ['Abel lässt auf der Bank','Abel lässt auf der Bank niemanden schlafen, ohne nach dem Ziel zu fragen. „Ist wohl Berufserfahrung“, sagt er. Das Pferd kommt wieder aus dem Stall, sogar ohne Zucker.','Abel lets no one sleep on the bench without asking where they’re headed. “Occupational habit, I suppose,” he says. The horse comes out of the stable again, even without sugar.'],
 ['Du begleitest Abel auf','Für eine letzte Runde lässt sich das Pferd noch einmal einspannen, und du begleitest Abel nach St. Ebba. Am Tor öffnest du den Schlag und sagst: „Du bist da.“ Ein Paar nasser Fußspuren führt zum gemeinsamen Grab. Abel zahlt dir 20 Schilling und sieht nicht hin, bis sie getrocknet sind.','For one last ride the horse lets itself be harnessed again, and you accompany Abel to St. Ebba. At the gate you open the door and say: “You’re here.” A pair of wet footprints leads to the shared grave. Abel pays you 20 shillings and doesn’t look until they have dried.'],
 ['Wren wartet am beaufsichtigten','Miss Wren sitzt aufrecht auf der Pritsche ihrer Zelle, als wäre es ihr Arbeitszimmer. Über das Verfahren will sie nicht sprechen, über den Brenngeldfonds schon. Ihre Festnahme bleibt von dieser Auskunft unberührt.','Miss Wren sits upright on the cot in her cell as if it were her study. She won’t talk about the proceedings, but she will about the fuel fund. Her arrest is unaffected by this information.'],
 ['Ein Korkbrett neben','Ein Korkbrett unter dem Schild WANTED, voller Steckbriefe. Die meisten sind vergilbt und durchgestrichen. Was noch offen ist, trägt ein rotes Polizeisiegel.','A cork board below the sign WANTED, full of posters. Most are yellowed and crossed out. Whatever is still open bears a red police seal.'],
 ['GESUCHT: „Funzel“','GESUCHT: „Funzel“ Moe Harker. Laternendieb, Ashgrove Lane. Stiehlt Gasstrümpfe und lässt die Gassen im Dunkeln. 25 Schilling.','WANTED: “Glim” Moe Harker. Lamp thief, Ashgrove Lane. Steals gas mantles and leaves the alleys in darkness. 25 shillings.'],
 ['Dunn stempelt den','Dunn stempelt den Steckbrief und zählt dir 25 Schilling auf die Hand. „Die Laternen in der Ashgrove Lane brennen wieder, Sir. Meine Frau dankt dir.“','Dunn stamps the poster and counts 25 shillings into your hand. “The lamps in Ashgrove Lane are burning again, sir. My wife thanks you.”'],
 ['Ein Laternendieb, der','Ein Laternendieb, der in der Ashgrove Lane die Gasstrümpfe stiehlt. Die Gassen sind seitdem dunkel, und in dunklen Gassen passiert mehr als Diebstahl.','A lamp thief who steals the gas mantles in Ashgrove Lane. The alleys have been dark ever since, and more than theft happens in dark alleys.'],
 ['Stelle das Ziel (Altmarkt','Stelle Moe Harker am Ostende der Ashgrove Lane','Confront Moe Harker at the east end of Ashgrove Lane'],
 ['Stelle das Ziel (Nordtor','Stelle Dr. Vale am Nordtor','Confront Dr. Vale at the North Gate'],
 ['Stelle die Schmugglerkönigin','Stelle die Schmugglerkönigin am Kanalhafen','Confront the Smuggler Queen at the canal docks'],
 ['Hol dir das Kopfgeld','Hol dir das Kopfgeld am Brett im Revier','Collect the bounty at the board in the station'],
 ['Optional: Finde ihren','Wenn du magst: Frag den gefesselten Schmuggler nach ihrem Fluchtweg','If you like: ask the tied-up smuggler about her way out'],
 ['Moe Harker, der Mann','Moe Harker, der Mann vom Steckbrief, steht hinter der Absperrung unter der letzten Laterne und schraubt in aller Ruhe den Gasstrumpf ab. „Ach, der Neue von Marlowe. Willst du mich festnehmen? Dann komm rüber.“','Moe Harker, the man from the poster, stands beyond the barrier under the last lamp, calmly unscrewing the gas mantle. “Ah, Marlowe’s new one. Want to arrest me? Then come on over.”'],
 ['Ein flacher Kahn','Am Kai liegt ein Kahn voller Kisten, eine Laterne am Bug. Davor steht eine große Frau in Ölzeug, eine Narbe durch die Augenbraue, das Entermesser locker in der Hand.\n\n„Mag Ashdown. Marlowe hat einen hübschen Preis auf meinen Kopf gesetzt, hab ich gehört. Komm und hol ihn dir.“','A barge full of crates lies at the quay, a lantern at its bow. In front of it stands a tall woman in oilskins, a scar through her eyebrow, the cutlass held loosely in her hand.\n\n“Mag Ashdown. Marlowe has put a pretty price on my head, I hear. Come and get it.”'],
 ['Mag Ashdown lässt das','Mag Ashdown lässt das Entermesser fallen und hebt die Hände. Auf dem Kahn rührt sich niemand mehr. „Gut gekämpft, Ermittler. Sag Marlowe, ich will eine Zelle mit Fenster.“','Mag Ashdown drops her cutlass and raises her hands. On the barge, nobody stirs. “Well fought, investigator. Tell Marlowe I want a cell with a window.”'],
 ['Du kennst ihren Fluchtweg','Ihr Ruderboot treibt schon draußen. Ihre Leute haben es gesehen und hören nicht mehr auf ihren Pfiff.','Her rowing boat is already adrift. Her people have seen it and no longer answer her whistle.'],
 ['Der Schmuggler liegt','Zwischen den Kisten sitzt ein Schmuggler, verschnürt wie seine Ware. „Tobias hat mich erwischt. Mit einem Knoten, den sie sonst für Klaviere nehmen.“ Er hält still. „Schon gut. Was willst du?“','Between the crates sits a smuggler, tied up like his goods. “Tobias caught me. With a knot they usually keep for pianos.” He holds still. “All right. What do you want?”'],
 ['Wo legt die Königin','Wie kommt die Königin hier weg?','How does the queen get away from here?'],
 ['„Unter der dritten','„Nicht mit dem großen Kahn, der ist nur für die Zöllner. Sie hat immer ein Ruderboot am östlichen Steg. Wenn du das losmachst, sitzt sie fest, und ihre Leute wissen das.“ Er spuckt aus. „Sag ihr nicht, dass ich es war.“','“Not on the big barge, that’s only for the customs men. She always keeps a rowing boat at the eastern pier. Cast that off and she’s stuck, and her people know it.” He spits. “Don’t tell her it was me.”'],
 ['Verschwinde.','Bleib sitzen.','Stay put.']
];
const lost={
 kopfgeld_laternendieb:['Du kommst an der Absperrung wieder zu dir. Es ist dunkler als vorhin, und hinter dem Holz pfeift einer ein Lied.','You come to at the barrier. It is darker than before, and beyond the planks somebody is whistling a tune.'],
 kopfgeld_nachtkraemer:['Jemand hat dich auf die Bank gesetzt und dir ein Gratismuster in die Tasche gesteckt. Drüben verkauft Vale weiter.','Somebody has put you on the bench and slipped a free sample into your pocket. Across the square, Vale goes on selling.'],
 schmugglerkoenigin:['Zwei Hafenarbeiter ziehen dich aus dem Kanal. Vom Kahn herüber klatscht jemand, langsam und höflich.','Two dockers pull you out of the canal. From the barge comes applause, slow and polite.'],
 kg_schlotgeist:['Neben den Kohlen kommst du wieder zu dir, schwarz bis in die Lunge. Hinter der Putztür wird weitergezählt.','You come to beside the coal, black down to the lungs. Behind the soot door the roll call goes on.'],
 kg_kanalrettung:['Hustend kommst du an der Leiter wieder zu dir. Weiter hinten hustet Orrin auch noch. Das ist die gute Nachricht.','Coughing, you come to by the ladder. Further back, Orrin is still coughing too. That is the good news.']
};
const shop={
 laden:{de:'Fenwick zieht eine Schublade auf. „Das Revier bezahlt mir den Faden, nicht die Geduld. Verband sechs Schilling, Tonikum fünfzehn, Bannsalz zwölf. Das Salz ist vom Küster. Frag nicht.“',en:'Fenwick pulls open a drawer. “The station pays for my thread, not for my patience. Bandage six shillings, tonic fifteen, warding salt twelve. The salt is from the sexton. Don’t ask.”'},
 verband:{price:6,cap:5,ask:['Einen Verband, sechs Schilling.','A bandage, six shillings.'],de:'Fenwick rollt einen Verband ab, riecht daran und rollt ihn wieder auf. „Sauber. Bring ihn so zurück.“',en:'Fenwick unrolls a bandage, sniffs it and rolls it up again. “Clean. Bring it back that way.”'},
 tonikum:{price:15,cap:2,ask:['Ein Tonikum, fünfzehn Schilling.','A tonic, fifteen shillings.'],de:'„In einem Zug. Wer nippt, behält den Geschmack.“ Er zählt die Münzen nach, zweimal.',en:'“In one go. Those who sip keep the taste.” He counts the coins, twice.'},
 bannsalz:{price:12,cap:2,ask:['Bannsalz, zwölf Schilling.','Warding salt, twelve shillings.'],de:'Fenwick schiebt dir das Päckchen mit dem Bleistift über den Tisch. „Ich glaube nicht daran. Ich fasse es nur nicht an.“',en:'Fenwick pushes the packet across the table with his pencil. “I don’t believe in it. I just don’t touch it.”'}
};
const words={
 board:['Zwischen Fundmeldungen und Dienstplänen stecken Zettel, die kein Constable haben will. Wer sie abarbeitet, wird nicht befördert, aber meistens bezahlt.','Between lost-property slips and duty rosters hang notes that no constable wants. Whoever works through them won’t be promoted, but usually gets paid.'],
 empty:['Dienstpläne, Fundmeldungen, eine Karikatur von Constable Price. Ein neuer Zettel hängt gerade nicht dabei.','Duty rosters, lost-property slips, a caricature of Constable Price. There is no new note among them right now.'],
 take:['Den Zettel einstecken.','Pocket the note.'],back:['Wieder hinhängen.','Hang it back up.'],leave:['Das war alles.','That was all.'],
 sell:['Verkaufst du mir etwas?','Will you sell me something?'],enough:['Das reicht mir.','That will do.'],
 name:['Aushang','Notice board'],role:['Revier Kettlegate','Kettlegate Station'],posters:['Steckbriefe','Wanted posters'],smuggler:['Gefesselter Schmuggler','Tied-up smuggler'],smugglerRole:['Zwischen den Kisten','Between the crates'],
 boat:['Ruderboot der Königin','The queen’s rowing boat'],cast:['Leine losmachen','Cast off the line'],boatText:['Ein Ruderboot, am Steg vertäut, die Riemen griffbereit, im Bug eine Reisetasche. Du löst den Knoten. Die Strömung tut den Rest, ohne Eile.\n\nAuf dem Kahn drüben hebt einer den Kopf, sieht dem Boot nach und sagt nichts.','A rowing boat, moored at the pier, oars at the ready, a travelling bag in the bow. You undo the knot. The current does the rest, in no hurry.\n\nOver on the barge someone lifts his head, watches the boat go and says nothing.'],
 her:['Du steckst den Steckbrief ein. Darunter steht in Marlowes Schrift: „Lebend. Price will sie sehen.“','You pocket the poster. Below it, in Marlowe’s handwriting: “Alive. Price wants to see her.”'],
 adrift:['Mach ihr Ruderboot am östlichen Steg los','Cast off her rowing boat at the eastern pier'],
 door:['Kalte Putztür','Cold soot door'],doorRole:['Der alte Schlot der Gießerei','The foundry’s old chimney']
};
const english=Object.fromEntries([...reworded.map(r=>r.slice(1)),...Object.values(jobs).map(j=>[j.de,j.en]),...Object.values(lost),...Object.values(words),[shop.laden.de,shop.laden.en],
 ...['verband','tonikum','bannsalz'].flatMap(k=>[shop[k].ask,[shop[k].de,shop[k].en]]),...Object.values(bounties).map(b=>b.prompt)]);
const reword=o=>{for(const [k,v] of Object.entries(o))if(typeof v==='string'){const r=reworded.find(r=>v.startsWith(r[0]));if(r)o[k]=r[1]}else if(v&&typeof v==='object')reword(v);return o};
// Who sits in the cells of case 9, and when Miss Wren can be asked about the fund there.
const cells=[['zelle_felix','felix_arrested'],['zelle_mews','mews_arrested'],['zelle_wren','wren_arrested'],['zelle_vey','vey_arrested']];
const held=['wren_arrested','case_78_showdown'].map(f=>({requires_quests_active:['kg_kodizill'],requires_flags:[f]}));
const trophies=['gasgluehstrumpf','fernrohr_messing','polizeimarke_gold','mantel_oelzeug','entermesser'];
let more,extra,spots,talks;
export default {
 file:'packs/kg_nebenquests/case',
 // The pack beside the main files.
 load(read){
  more={quests:read(pack+'quests'),encounters:read(pack+'encounters'),items:read(pack+'items')};extra=read(pack+'dialog_zusaetze');spots=read(pack+'platzierung');talks=read(pack+'dialogues');
  for(const q of Object.values(more.quests)){delete q.reward;for(const s of q.steps)delete s.target}
  // The bounties come from the file of the city's opponents and the big list of quests.
  const city=read('stadtgegner'),all=read('quests');
  for(const [k,{foe}] of Object.entries(bounties)){
   const q=more.quests[k]=structuredClone(all[k]),e=more.encounters[foe]=structuredClone(city.encounters[foe]);delete q.wanted;
   for(const x of ['loot','sheet','armor'])delete e[x];e.on_win={sets_flags:['won_'+foe]};
  }
  // Two steps the player may leave out: whoever wins without them has not failed at anything.
  const won={requires_flags:['won_schmugglerkoenigin']},{steps}=more.quests.kopfgeld_koenigin;
  steps[0].done={any:[steps[0].done,won]};steps.splice(1,0,{text:words.adrift[0],done:{any:[{requires_flags:['kahn_los']},won]}});
  more.encounters.schmugglerkoenigin.weak_if={requires_flags:['kahn_los']};
  more.encounters.kopfgeld_laternendieb.on_win.gives_items={gasgluehstrumpf:1};more.encounters.kopfgeld_nachtkraemer.on_win.gives_items={tonikum:1};
  for(const k of trophies)more.items[k]=city.items[k];
  for(const o of [more.items.kg_kerzenbund,extra,talks,...Object.keys(bounties).map(k=>more.quests[k]),...Object.values(bounties).map(b=>more.encounters[b.foe])])reword(o);
  // The pay is in the text of every ending, but in the game it is a number of its own.
  for(const [k,[de]] of Object.entries(lost))more.encounters[k].lose_text=de;
 },
 get more(){return more},
 story(c){
  const pick=(o,keep)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>keep(k,v))),clues=pick(c.clues,k=>mine.test(k)),facts=pick(c.facts,k=>Object.values(clues).some(v=>v.fact===k));
  return {clues,facts,deductions:c.deductions.filter(d=>['kg_totenbild_schluss','kg_kodizill_schluss'].includes(d.id)),endings:{}};
 },
 dialogues:['kopfgeld'],
 include:{
  kopfgeldbrett:'start '+Object.keys(bounties).flatMap(k=>[k,k+'_take',k+'_pay']).join(' '),schmuggler:'start route',
  halloway:'watch',greta:'watch watch_alive watch_dead',elias:'watch',fenwick:'laden kauf_verband kauf_tonikum kauf_bannsalz',
  nachtwaechter:'angebot annehmen stand nachher bank farbe'.replace(/\w+/g,'kg_nachtschicht_$&'),kuenstler:'kg_fenster_maler',
  kaminkehrer:'angebot annehmen stand nachher bezahlt_friedlich bezahlt_kampf'.replace(/\w+/g,'kg_schornstein_$&'),kg_schlot:'kg_schornstein_ort kg_schornstein_ritual kg_schornstein_kampf',
  fotografin:'angebot annehmen stand nachher original retusche'.replace(/\w+/g,'kg_totenbild_$&'),
  kutscher_tor:'start '+'angebot annehmen stand nachher ankunft wahrheit'.replace(/\w+/g,'kg_letzte_fahrt_$&'),
  matrose:'angebot annehmen stand nachher anzeige ausloesen'.replace(/\w+/g,'kg_landgang_$&'),
  erbe:'angebot annehmen stand nachher offen vergleich'.replace(/\w+/g,'kg_kodizill_$&'),
  gouvernante:'kg_wren_anspruch',zelle_wren:'kg_wren_besuch_start kg_wren_anspruch',
  aushang:'brett '+Object.keys(jobs).map(k=>'zettel_'+k).join(' ')
 },
 people(npcs){
  npcs.kutscher_tor=npcs.kutscher;
  npcs.aushang={name:words.name[0],role:words.role[0]};npcs.kg_schlot={name:words.door[0],role:words.doorRole[0]};
  npcs.kopfgeldbrett={name:words.posters[0],role:words.role[0]};npcs.schmuggler={name:words.smuggler[0],role:words.smugglerRole[0]};
 },
 talks(raw){
  raw.schmuggler=raw.schmuggler_verhoer;reword(raw.schmuggler);reword(raw.kopfgeldbrett);
  raw.kopfgeldbrett.nodes.kopfgeld_koenigin_take.text=words.her[0];
  for(const n of Object.values(raw.kopfgeldbrett.nodes)){delete n.wanted;delete n.wanted_caught}
  // Once someone is caught, the board only offers the money.
  for(const c of raw.kopfgeldbrett.nodes.start.choices)if(bounties[c.next])flags(c,'hide_if_flags','won_'+bounties[c.next].foe);
  // Greta's first words are about the night of the lamp. Later she has others.
  for(const k of ['watch_alive','watch_dead'])for(const c of raw.greta.nodes[k].choices)c.next='after';
  raw.kutscher_tor=structuredClone(raw.kutscher);raw.kg_schlot=talks.kg_schlot;
  // The cells of case 9 are open for the fund, too. What their people know about the star waits for that case.
  for(const [id,arrest] of cells){const n=raw[id].start.find(n=>n.node==='start');n.requires_flags=['briefed_09',arrest]}
  Object.assign(raw.zelle_wren.nodes,talks.kg_wren_besuch.nodes);raw.zelle_wren.start.unshift({node:'kg_wren_besuch_start',requires_quests_active:['kg_kodizill'],hide_if_flags:['kg_wren_befragt']});
  for(const [id,from] of Object.entries({nachtwaechter:'nachtwaechter',kuenstler:'kuenstler',kaminkehrer:'kaminkehrer',fotografin:'fotografin',kutscher_tor:'kutscher',matrose:'matrose',erbe:'erbe',gouvernante:'gouvernante'})){
   const {choices_add,nodes_add}=structuredClone(extra[from]),start=raw[id].nodes.start,own=c=>packed.some(k=>String(c.next).startsWith(k))||['kg_fenster_maler','kg_wren_anspruch'].includes(c.next);
   Object.assign(raw[id].nodes,nodes_add);start.choices.splice(-1,0,...choices_add.filter(own));
  }
  for(const id of ['nachtwaechter','kaminkehrer','fotografin','kutscher_tor','matrose','erbe'])for(const n of Object.values(raw[id].nodes)){
   // Looking back at what was decided is left to the notebook.
   if(n.choices)n.choices=n.choices.filter(c=>!/_rueckblick$/.test(c.next));
   for(const c of n.choices||[]){
    // The offers stay open after the chapter, and a job that is done has its flag.
    if(c.hide_if_flags)c.hide_if_flags=c.hide_if_flags.filter(f=>f!=='kapitel1_done');if(c.hide_if_flags&&!c.hide_if_flags.length)delete c.hide_if_flags;
    if(c.requires_quests_done){flags(c,'requires_flags',...c.requires_quests_done.map(q=>q+'_done'));delete c.requires_quests_done}
    const job=packed.find(k=>c.next===k+'_angebot');if(job&&jobs[job].not)flags(c,'hide_if_flags',...jobs[job].not);
   }
  }
  // Taking a job said the same words twice, once more after "Den nächsten Schritt besprechen". Now the first page goes on by itself.
  for(const id of ['nachtwaechter','kaminkehrer','fotografin','kutscher_tor','matrose','erbe'])for(const [k,n] of Object.entries(raw[id].nodes))if(/_annehmen$/.test(k)){
   const stand=raw[id].nodes[k.replace(/annehmen$/,'stand')];if(stand.text===n.text)n.choices=structuredClone(stand.choices);
  }
  // The smelling salts have no use here. His tonic has.
  raw.elias.nodes.watch.gives_items={tonikum:1};
  const {start}=raw.fenwick.nodes,sale=['verband','tonikum','bannsalz'],nodes=raw.fenwick.nodes;
  start.choices.splice(-1,0,{text:words.sell[0],next:'laden'});
  nodes.laden={text:shop.laden.de,purse:true,choices:[...sale.map(k=>({text:shop[k].ask[0],next:'kauf_'+k,requires_money:shop[k].price,below:{[k]:shop[k].cap}})),{text:words.enough[0],next:'start'}]};
  for(const k of sale)nodes['kauf_'+k]={text:shop[k].de,purse:true,each:true,takes_money:shop[k].price,gives_items:{[k]:1},choices:nodes.laden.choices};
  raw.aushang={start:'brett',nodes:{brett:{text:words.empty[0],texte:[{any:Object.keys(jobs).map(open),text:words.board[0]}],
   choices:[...Object.keys(jobs).map(k=>({text:k==='lost_watch'?'Die Uhr ohne Besitzer':more.quests[k].title,next:'zettel_'+k,...open(k)})),{text:words.leave[0]}]},
   ...Object.fromEntries(Object.entries(jobs).map(([k,j])=>['zettel_'+k,{text:j.de,choices:[{text:words.take[0],tracks:k},{text:words.back[0],next:'brett'}]}]))}};
 },
 quests:names,encounters:'kg_schlotgeist kg_kanalrettung '+Object.values(bounties).map(b=>b.foe).join(' '),items:'taschenuhr kg_kerzenbund '+trophies.join(' '),
 spots:{revier:'aushang kopfgeldbrett kg_tern_wunsch',ashgrove:'harker',docks:'ashdown kg_ruderboot',giesserei:'kg_pausennische kg_kehrbuch kg_putztuer',atelier:'kg_abzug',ballsaal:'kg_retuschauftrag',nordtor:'kg_fahrschein vale',ebba:'kg_bell_register',gaskanaele:'kg_orrin_auftrag kanalgeist',kontor_thorne:'kg_kodizill_original',waisenhaus:'kg_kodizill_kopie'},
 aside:{},
 place(id,map){
  const from={giesserei:['kg_pausennische','kg_kehrbuch','kg_putztuer']}[id],keys=this.spots[id]?.split(' ')||[];
  for(const p of spots)if(p.interactable){
   const o=structuredClone(p.interactable);if(!(from?from.includes(o.id):p.map===id&&(keys.includes(o.id)||o.id==='kg_orrin_rettung')))continue;
   Object.assign(o,{tile:p.tile,visible_if:p.visible_if,near:true});delete o.footer;
   if(o.dialogue){o.talk=true;o.visible_if.hide_if_flags=['kg_schornstein_ruhig']}
   if(o.kind==='combat')o.id='kanalgeist';
   map.interactables.push(o);
  }
  for(const [k,b] of Object.entries(bounties))if(b.map===id)map.interactables.push({id:b.kind,kind:'combat',encounter:b.foe,prompt:b.prompt[0],tile:[0,0],near:true,visible_if:{requires_quests_active:[k],hide_if_flags:['won_'+b.foe]}});
  if(id==='docks'){
   const open={requires_quests_active:['kopfgeld_koenigin'],hide_if_flags:['won_schmugglerkoenigin']};
   map.npcs.push({id:'schmuggler',figure:'schmuggler',tile:[0,0],facing:'down',visible_if:open});
   map.interactables.push({id:'kg_ruderboot',kind:'read',title:words.boat[0],prompt:words.cast[0],text:words.boatText[0],done_flag:'kahn_los',effects:{},tile:[0,0],near:true,visible_if:{...open,requires_flags:['koenigin_route'],hide_if_flags:[...open.hide_if_flags,'kahn_los']}});
  }
  // Whoever has a job to give is still there when the case is over.
  const also=(who,...more)=>{const n=map.npcs.find(n=>n.id===who);if(!n)throw Error('Nobody called '+who+' in '+id);n.visible_if={any:[n.visible_if,...more]}},over=job=>({requires_flags:[jobs[job].after],...(jobs[job].not?{hide_if_flags:jobs[job].not}:{})});
  if(id==='revier'){
   map.interactables.push({id:'aushang',dialogue:'aushang',talk:true,kind:'dialogue',title:words.name[0],prompt:words.name[0],tile:[9,12],visible_if:{requires_flags:['case_01_closed']}});
   map.interactables.push({id:'kopfgeldbrett',dialogue:'kopfgeldbrett',talk:true,kind:'dialogue',title:words.posters[0],prompt:words.posters[0],tile:[16,2],visible_if:{requires_flags:['case_01_closed']}});
   const door=map.interactables.find(o=>o.id==='cells_door');door.visible_if={any:[door.visible_if,...held]};
  }
  if(id==='zellen')also('zelle_wren',held[1]);
  if(id==='giesserei')also('nachtwaechter',over('kg_nachtschicht'));
  if(id==='docks')also('kaminkehrer',over('kg_schornstein'));
  if(id==='ashgrove')also('kuenstler',{requires_quests_active:['kg_nachtschicht']});
  if(id==='kontor_thorne')also('erbe',over('kg_kodizill'));
  if(id==='nordtor')map.npcs.push({id:'kutscher_tor',figure:'kutscher',tile:[0,0],facing:'down',visible_if:over('kg_letzte_fahrt')});
 },
 english
};
