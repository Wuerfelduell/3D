// The people of case 5 as long as they have no pattern of their own: each borrows
// the build of somebody else (as) and brings its own colours. A row with the same
// name in cast-outfit.js wins over the one in here.
export const people5=sets=>({
 brannock:{...sets.moll,as:'moll',coat:0x5b3a26,accent:0x6d4a30,pants:0x2c2622,vest:0x3a2a22,hair:0x7c3f22,beard:0x8a4e2c,skin:0xc98860,hat:0x3b332c,scarf:0x7a3626,linen:0x8f8468,bulk:1.22,stature:1.03},
 oda_vey:{...sets.agnes,as:'agnes',coat:0x2d2b38,accent:0x474458,pants:0x2d2b38,hair:0x9ba1a6,hat:0x2a2833,skin:0xe0bb9c,stature:.92},
 lilian_echo:{...sets.hester,as:'hester',coat:0x9fc4c4,accent:0x7fa8a8,pants:0x9fc4c4,hair:0x5f8a90,skin:0xa8cccc,lips:0x7fa8a8,scarf:0x6fa0a4,stature:.68,trance:false,ghost:true},
 nachtwaechter:{...sets.elias,as:'elias',coat:0x2f3742,accent:0x3e4856,pants:0x23262c,vest:0x3a322c,hair:0x8d9398,hat:0x2a2f36,scarf:0x6a4a30,stature:.97,lamp:true,grip:1},
 waescherin:{...sets.greta,as:'greta',coat:0x35506a,accent:0x4a6780,pants:0x2c3a48,hair:0x6a4a34,hat:0xc9c0a4,scarf:0xd8d0b8,skin:0xd9a07c,stature:.94},
 kaminkehrer:{...sets.tobias,as:'tobias',coat:0x1f1d1f,accent:0x2c292a,pants:0x1b1a1d,hair:0x2a211c,skin:0xa87858,hat:0x1a191b,linen:0x5a544c,stature:.98,bulk:1.02},
 kind_streuner:{...sets.kit,as:'kit',coat:0x6a4038,accent:0x7c5046,pants:0x3a3434,vest:0x4a5048,hair:0xa8683a,skin:0xe6b892,hat:0x6a5a48,scarf:0x7a8a86,stature:.72},
 kuenstler:{...sets.barnaby,as:'barnaby',coat:0x3c4a5c,accent:0x4e5e72,pants:0x2e2c34,vest:0x6a4a3a,hair:0x3a2a22,skin:0xd8ab86,scarf:0x9a4a34,stature:.99,old:false},
 chorwaechter:{...sets.zealot_a,as:'zealot_a',coat:0xb5ae9a,accent:0xd2c9ae,pants:0x8c8575,hair:0xa9adb0,skin:0xc49a7a,hat:0xbdb49c,stature:1.03,bulk:1.06,old:true},
 miriam_bell:{...sets.miriam,as:'miriam',coat:0xb9b6a6,accent:0xcfcab6,pants:0x8f8c80,vest:0x7a7466,scarf:0x3f8f88,armed:true,tool:'truncheon',yields:2}
});
// Movements only case 5 has, built from the blows of the choir. Land between .52 and .68.
const swing=(a,b,c,t)=>[[0,.35,a,t[0]],[.345,.585,b,t[1]],[.585,.8,c,t[2]]];
const right=swing([-.66,1.41,-.15,-.86,.32,-.42],[-.19,1.28,.6,.26,.03,.96],[.24,1.24,.36,.95,-.04,-.16],[-.78,.5,.86]);
const left=swing([.2,1.36,.2,.86,.4,-.3],[-.16,1.29,.61,-.02,.0,1],[-.58,1.2,.32,-.95,.02,.24],[.72,-.12,-.6]);
const above=[[0,.35,[-.16,1.88,.06,.04,.72,-.68],-.2],[.36,.58,[-.13,1.43,.58,.1,-.2,.97],.28],[.58,.8,[-.07,1.0,.48,.12,-.86,.4],.34]];
// She beats time while she sings, higher with every bar, then cuts it off.
const song=[[0,.1,[-.34,1.5,.42,-.1,.9,.35],-.15],[.1,.2,[-.12,1.62,.46,.35,.85,.35],.12],[.2,.31,[-.46,1.7,.36,-.45,.85,.2],-.2],[.31,.42,[-.2,1.86,.34,.1,.95,.05],.05],[.44,.57,[-.36,1.24,.56,-.3,-.2,.93],.2],[.6,.8,[-.55,1.05,.3,-.8,-.4,.3],-.1]];
const toll=[[0,.2,[-.3,1.6,.3,-.2,.9,.3],-.3],[.2,.46,[-.42,1.95,-.05,-.3,.9,-.35],-.75],[.48,.6,[-.24,1.35,.6,.1,-.1,1],.5],[.62,.85,[-.1,1.05,.5,.4,-.7,.5],.6]];
const mask=[[0,.35,[-.1,1.35,.36,.7,.6,.2],.1],[.35,.56,[-.05,1.62,.3,.75,.6,.05],0],[.6,.85,[-.4,1.2,.4,-.5,.2,.8],-.2]];
export const moves5={miriam_bell:{attack:[right,left],voices:[left,right,above],song:[song],toll:[toll],mask:[mask]},chorwaechter:{song:[song]}};
export const sings5=new Set(['song','mask','voices']);
