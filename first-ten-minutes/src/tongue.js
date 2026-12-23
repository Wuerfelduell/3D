import {canvas} from './carve.js';
// Words that are painted into the world: letters, posters, labels. They are painted
// in the language of the page, and painted anew when somebody changes it.
const pairs=`Schlaf, Kind,|Sleep, child,|das Wasser wacht|the water watches|Schlaf, Kind|Sleep, child|Wiegenlied|Lullaby
Schlaf,|Sleep,|Kind,|child,|das|the|Was|wa|ser|ter|wacht,|watches,|schlaf|sleep|im|in|Lam|lan|pen|tern|schein.|light.
Leis|Soft|kommt|comes|die|the|Flut|tide|der|the|Nacht,|night,|trägt|brings|dich|you|Traum|dream|zu|to|mir|me|heim.|home.
für L., bis du|for L., until|wieder singst|you sing again|7 Jahre|aged 7|Komm zurück zu mir,|Come back to me,
Einnahmen|Income|aus Kerzen, das Stück 1 d.|from candles, 1 d. each|Ausgaben|Expenses|Wiederaufbau der Kapelle|Rebuilding the chapel
Kerzen 48|candles 48|Kerzen 31|candles 31|Kerzen 60|candles 60|Kerzen 54|candles 54|Kerzen 72|candles 72|Kerzen 39|candles 39|Kerzen 66|candles 66|Kerzen 80|candles 80|Kerzen 45|candles 45
Steine|stones|Kalk|lime|Holz|timber|Lehm|clay|Glas|glass|Dach|roof
Erste Nacht|First night|Zweite Nacht|Second night|Wache|Officer|Posten|Post|Gegenz.|Signed|Brücke|Bridge|Revier|Station|Hafen|Docks|Archiv|Archive
LIEFERSCHEIN|DELIVERY NOTE|Nach:|To:|BEZAHLT|PAID|40 Wachskerzen|40 wax candles|2 Kanister Lampenöl|2 cans of lamp oil|Lagerhaus 7|Warehouse 7|Kanalhafen|Canal Harbour
Für M.|For M.|Für M. V.|For M. V.|Alles bereit.|All ready.|1. das Licht|1. the light|2. das Kind|2. the child|3. die Glocke|3. the bell
ARBEITER|WORKERS|GESUCHT|WANTED|für Nachtschicht,|for night shift,|Lagerhaus 7.|Warehouse 7.|Guter Lohn in Silber.|Good pay in silver.|Fragen verboten.|No questions.|Nate ist nicht|Nate did not|zurückgekommen.|come back.
LUMEN-THEATER|LUMEN THEATRE|Heute|Tonight|Die Nachtigall|The Nightingale|von Kettlegate|of Kettlegate|mit Madame|with Madame|Vorstellung fällt|Performance cancelled|bis auf Weiteres aus.|until further notice.
ERSTER AKT|ACT ONE|ZWEITER AKT|ACT TWO|GRAF|COUNT|CHOR|CHOIR|leiser|softer|Bühneneingang|Stage door
Oktober|October|Glocke, Schule|bell, school|2 Räder|2 wheels|Kette, Hafen|chain, docks|Schiffsglocke|ship's bell|Türklopfer|door knocker|Anker|anchor
Pfannen|crucibles|Miete,|rent,|drei Nächte|three nights|in Silber|in silver|Zinn der Rost-|Rust Brothers'|brüder zurück|tin refused
Sie singen|They sing|nachts. Ich|at night. I|habe alle|have counted|gezählt.|them all.|Lilian fehlt|Lilian is|noch immer.|still missing.
Sieben Stimmen,|Seven voices,|eine für jedes|one for every|Jahr. Wenn die|year. When the|Glocke schlägt,|bell strikes,|wird Lilian|Lilian will|antworten.|answer.|Sie muss.|She must.
Mama|Mama|ich|me|In die Glocke!|Into the bell!
Maskenball|Masked ball|Miss A. Whitlock, Fotografie|Miss A. Whitlock, photography|Der junge Mann mit|The young man with|dem Stativ war charmant.|the tripod was charming.|Wer war er?|Who was he?|Hochzeiten|Weddings|Tiere, Tote|Pets, the dead
Soll|Debit|Haben|Credit|BANKIER · ALTER MARKT|BANKER · OLD MARKET|Pacht, Markt|lease, market|Kohlen|coal|nicht beglichen|not settled|Zinsen|interest|Pfand, Uhr|pawn, watch|Finch, Lohn|Finch, wages|Verkauf Ha|sale of Ha|Pfand|pawn|Pacht|lease
An die Leitung von|To the management of|Die Schuld ist nicht|The debt is not|beglichen. Räumung|settled. Eviction at|zum Monatsende.|the end of the month.|Du wirst schlafen,|You will sleep|wo du uns hinstellst.|where you put us.
Für ruhige|For quiet|Nächte.|nights.|BROT|BREAD|FÜR WAISEN|FOR ORPHANS|KEINE RÄUMUNG|NO EVICTION|VON ST. BRIGID|OF ST. BRIGID|Vor dem Kontor Thorne|Outside Thorne’s office|für Ada|for Ada
Neumond|New moon|Spiegel ausrichten.|Align the mirrors.|Zwölf Fass Blut|Twelve barrels of|für den Kreis.|blood, the circle.|Er wird kommen.|He will come.|Er kommt immer.|He always comes.
DIE ERNTE|THE HARVEST|DER HIMMEL|THE SKY|Licht|Light|Stimmen|Voices|Nordtor|North Gate|Glockenklang|Bell sound|Giesserei|Foundry|Schatten|Shadows|Träume|Dreams
Fünffache Unterschlagung von|Fivefold embezzlement|Beweismitteln. Schwere Körper-|of evidence. Grievous bodily|verletzung an Prof. L. Starling.|harm to Prof. L. Starling.|FÜNFZIG|FIFTY|SCHILLING|SHILLINGS|WACHE KETTLEGATE|KETTLEGATE POLICE
Die Ernte ist reif,|The harvest is ripe|wenn der neue|when the new|Ermittler kommt.|investigator comes.|Lass ihn gewinnen.|Let him win.|An F. D.|To F. D.|An L. M.|To L. M.|An I. W.|To I. W.|An M. V.|To M. V.
war an jedem Tatort|was at every scene|als Erster|the first|verwahrt die Beute in|keeps the loot in|seinem Schrank|his cabinet|frag ihn nach dem Stern|ask him about the star
3. KLASSE · EINFACH|3RD CLASS · SINGLE|Frag nach|Ask about|dem Licht.|the light.`.split(/\||\n/);
const english=new Map();for(let i=0;i<pairs.length;i+=2)english.set(pairs[i],pairs[i+1]);
let lang='de';const sheets=[];
export const word=t=>lang==='en'&&english.get(t)||t;
// Like canvas() in carve.js, for pictures with words on them.
export function painted(w,h,paint){
 const texture=canvas(w,h,c=>{for(const k of ['fillText','strokeText']){const draw=c[k];c[k]=(t,...a)=>draw.call(c,word(t),...a)}paint(c,w,h)});
 sheets.push({texture,paint,lang});return texture;
}
export function speak(to){
 lang=to;
 for(const s of sheets)if(s.lang!==lang){const el=s.texture.image,c=el.getContext('2d');s.lang=lang;c.reset?c.reset():c.clearRect(0,0,el.width,el.height);s.paint(c,el.width,el.height);s.texture.needsUpdate=true}
}
