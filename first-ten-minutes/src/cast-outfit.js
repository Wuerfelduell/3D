import {Quaternion} from 'three';
import {PI,sin,cos,tau,abs,max,min,sqrt,exp,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,ramp,vec,pronation} from './cast-mesh.js';
import {harbour,finishing,tools} from './cast-harbour.js';
import {dressHero,heroCane} from './cast-hero.js';

const boot=leather(0x2a2022),bootLight=leather(0x493533),lining=cloth(0x1f1a1c);
const ochre=leather(0x8c5636),nut=leather(0x5c361f),umber=leather(0x3a2519);
const silk=cloth(0xd9ceb2),cord=cloth(0xc39561),cordDark=cloth(0x7b5036),ink=cloth(0x17161b);
// cut: which pattern the tailor uses. Everything else is colour and build.
export const sets={
 player:{cut:'great',coat:0x4c3524,accent:0x3b281b,pants:0x25262e,hair:0x2a1c15,skin:0xd2a37f,hat:0x4f4e36,scarf:0x6a3a28,stature:1,cap:true,armed:true},
 holt:{cut:'vest',coat:0x27323f,accent:0x374554,pants:0x23252e,hair:0x8f9ca3,skin:0xdba682,scarf:0x15161c,sleeve:0xc3ae8a,stature:1.05,bulk:1.13,belly:.03,old:true,armed:true,yields:1},
 marlowe:{cut:'jacket',coat:0x3a2c2c,accent:0x4b3833,pants:0x2b2427,vest:0x4d3027,hair:0x85929c,skin:0xe2b38c,scarf:0xd8d8d2,stature:.963,lady:true,uniform:true},
 greta:{cut:'dress',coat:0x5a3a30,accent:0x6e4736,pants:0x3c2a29,hair:0x5a3520,skin:0xdca680,hat:0xa98d62,scarf:0xd9ceb2,stature:.91,lady:true},
 rook:{cut:'tunic',coat:0x25303f,accent:0x333f52,pants:0x20242f,hair:0xa47c4d,skin:0xe3b088,hat:0x212a39,scarf:0x232938,stature:.976,uniform:true,helmet:true},
 pimm:{cut:'jacket',coat:0x4d4038,accent:0x65503f,pants:0x383030,vest:0x5a4630,hair:0x8c5228,skin:0xe0b28a,scarf:0x7a3d26,stature:.9,lady:true},
 barnaby:{cut:'jacket',coat:0x4f473a,accent:0x635240,pants:0x3d342d,vest:0x46382c,hair:0x98a1a3,skin:0xc99a78,scarf:0x49372b,stature:.933,bulk:.95,old:true},
 pip:{cut:'jacket',coat:0x5e4536,accent:0x755743,pants:0x41312f,vest:0x4a4a3c,hair:0x8a4b26,skin:0xe8b48c,hat:0x4d5b66,scarf:0x7d3a30,stature:.772,cap:true,kid:true},
 kit:{cut:'loose',coat:0x4a4030,accent:0x5b4e39,pants:0x3a3028,vest:0x5a4030,hair:0x4d3020,skin:0xe4b28a,hat:0x514f38,scarf:0xcfc3a6,stature:.765,bulk:1.06,cap:true,kid:true},
 price:{cut:'tunic',coat:0x222c3c,accent:0x2e3b4e,pants:0x1c212d,hair:0x6a4630,skin:0xd9a078,hat:0x1e2736,scarf:0x232938,stature:1.0,bulk:1.12,belly:.034,uniform:true,helmet:true},
 halloway:{cut:'vest',coat:0x4a3027,accent:0x5e3e30,pants:0x2b2828,hair:0x7a6a55,skin:0xdcae84,scarf:0x17151a,sleeve:0xd8ccb0,stature:.985,bulk:.9,old:true},
 elias:{cut:'jacket',coat:0x565344,accent:0x6b664e,pants:0x33302c,vest:0x4a4a42,hair:0x8b7f70,skin:0xc99c7c,hat:0x3d4448,scarf:0x4f5f60,stature:.985,cap:true,old:true},
 // Case 2, around St. Ebba. grip: the side whose hand is closed. crane: how far the head hangs forward.
 ivy:{cut:'jacket',coat:0x37495a,accent:0x475e70,pants:0x46332a,vest:0x5a3a27,hair:0xac6c36,skin:0xe8b792,lips:0xad5c49,scarf:0x634426,stature:.925,lady:true,sides:28,grip:1,crane:.004,sink:.014,nod:.02,slim:.78},
 anselm:{cut:'cassock',coat:0x1f1c21,accent:0x2b272c,pants:0x1f1c21,hair:0xc6c2ad,skin:0xcda283,scarf:0x3d2b28,stature:.97,bulk:.95,old:true,sides:26,grip:1,crane:.022,sink:.014,nod:.05},
 moll:{cut:'loose',coat:0x4a3429,accent:0x563e31,pants:0x302b27,vest:0x46301f,hair:0x463930,beard:0x625e58,skin:0xc88e68,hat:0x565a3c,scarf:0x8b8465,linen:0x867a62,stature:1.005,bulk:1.17,belly:.03,cap:true,grip:-1,crane:.012,sink:.024,nod:.02},
 agnes:{cut:'dress',coat:0x2a2529,accent:0x3b3437,pants:0x2a2529,hair:0xd0ccbd,skin:0xdcae8c,hat:0x3a423f,lips:0x94604e,stature:.89,lady:true,old:true,grip:-1,crane:.04,sink:.03,nod:.2},
 hester:{cut:'night',coat:0xd8d2bd,accent:0xb9b096,pants:0xd8d2bd,hair:0xb07a42,skin:0xe6c9b2,lips:0xa3665a,scarf:0x5e4a3d,stature:.885,lady:true,trance:true,crane:.004,sink:.022,nod:.03,lean:.05,slim:.76}
};
// Awake she is the same girl with her own eyes, and somebody's blanket.
sets.hester_awake={...sets.hester,trance:false,wrapped:true,grip:2,face:'hester',nod:.02,lean:0};
// Case 3, at the canal docks. dock: which pattern in cast-harbour.js. as: built like that person.
Object.assign(sets,{
 fenwick:{dock:'fenwick',cut:'jacket',coat:0x402c2a,accent:0x523b36,pants:0x2b2829,vest:0x35332f,hair:0x91a1a7,beard:0x93a3a8,skin:0xdcb08c,scarf:0x1d1a20,stature:.972,bulk:.95,old:true,sides:28,crane:.014,sink:.012,nod:.04},
 miriam:{dock:'miriam',cut:'jacket',coat:0x5b646b,accent:0x6d777d,pants:0x3a3d44,vest:0x463834,hair:0xbcc2c4,skin:0xe6c3a4,lips:0xa35a4d,scarf:0xded6bf,stature:.95,lady:true,sides:26,grip:-1,duet:'conductor',yields:2,crane:.004,sink:.006,nod:.01,slim:.8},
 tobias:{dock:'tobias',cut:'loose',coat:0x4a352b,accent:0x594236,pants:0x2d2c30,hair:0x4a3022,skin:0xc98f68,hat:0x4c5338,linen:0xb9ac8c,stature:1.01,bulk:1.15,knit:true,grip:-1,crane:.01,sink:.018,nod:.03},
 nate:{dock:'nate',cut:'loose',coat:0x3f5661,accent:0x4b6470,pants:0x30434c,hair:0x33464e,skin:0x9dbabc,linen:0x7f8f88,stature:.965,bulk:.93,ghost:true,crane:.02,sink:.022,nod:.12},
 zealot_a:{dock:'habit',cut:'habit',coat:0x4c443a,accent:0x6b5f4c,pants:0x22262e,hair:0x2c2320,skin:0xc9a184,hat:0x574e42,stature:1.02,bulk:1,armed:true,hood:true,tool:'candlestick',candles:'three',yields:2,crane:.012,sink:.014,nod:.06},
 zealot_b:{dock:'habit',cut:'habit',coat:0x857b69,accent:0xa3957a,pants:0x2b2d33,hair:0xd3cbb4,skin:0xdcb596,lips:0x9c5a4c,hat:0x8f8571,stature:.945,bulk:1.04,lady:true,armed:true,tool:'candlestick',candles:'one',yields:2,crane:.006,sink:.01,nod:.02},
 rook_bare:{...sets.rook,dock:'patrol',cut:'great',coat:0x24272d,accent:0x3a3d42,hat:0x23262c,helmet:false,armed:true,tool:'truncheon',yields:1,face:'rook',wig:'rook_bare',grip:1,crane:.004,sink:.004,nod:.02},
 hester_bed:{...sets.hester_awake,seated:true},
 price_lamp:{...sets.price,as:'price',lamp:true,grip:1}
});
// Case 4. dock: which pattern in cast-north.js. mute: the mouth stays shut. scribe: the hands stay busy on a seat.
Object.assign(sets,{
 souffleur:{dock:'souffleur',cut:'vest',coat:0x4b3026,accent:0x5e4031,pants:0x34302e,hair:0x5f3a22,skin:0xe0b48c,scarf:0x7c5236,sleeve:0xc6b694,stature:.865,bulk:.92,sides:28,slight:true,duet:true,yields:2,crane:.012,sink:.01,nod:.04},
 diva:{dock:'diva',cut:'stage',coat:0x6b3a2c,accent:0x8a5640,pants:0x54302a,hair:0x43281f,skin:0xe6c3a0,lips:0x8e3a34,stature:.955,lady:true,slim:.8,sides:30,seated:true,scribe:true,mute:true,grip:2,crane:.004,sink:.004,nod:.01},
 maskenmacher:{dock:'maskenmacher',cut:'vest',coat:0xb0966e,accent:0xc2a981,pants:0x312d2f,hair:0x583624,skin:0xdcae86,scarf:0x27364a,sleeve:0xb0966e,stature:1.0,bulk:.95,sides:28,slight:true,mute:true,grip:-1,crane:.006,sink:.006,nod:.02},
 uhrmacherin:{dock:'uhrmacherin',cut:'dress',coat:0x44352b,accent:0x5a4636,pants:0x3b2f2a,hair:0x73899a,skin:0xe0b184,shawl:0x4c4a38,stature:.885,lady:true,old:true,sides:28,crane:.024,sink:.018,nod:.08},
 turmwaechter:{dock:'turmwaechter',cut:'vest',coat:0x45312a,accent:0x55403a,pants:0x36322c,hair:0x6d7058,skin:0xcda37c,scarf:0x743a2c,sleeve:0x8d937c,stature:1.03,bulk:.84,old:true,slight:true,sides:28,longarm:1.07,crane:.026,sink:.02,nod:.08},
 gaswerker:{dock:'gaswerker',cut:'vest',coat:0x8b7352,accent:0x9b8462,pants:0x37322b,hair:0x9aa39c,skin:0xcf9c70,sleeve:0x8b7352,stature:.975,bulk:1.12,old:true,helm:true,sides:28,crane:.01,sink:.014,nod:.03},
 // tool: a weapon of its own. cut and thrust: Crabb plays the villain with a real rapier.
 crabb:{dock:'crabb',cut:'vest',coat:0x272a33,accent:0x3c404c,pants:0x3d3c2c,hair:0x241b19,skin:0xd99474,hat:0x5e3b22,sleeve:0xc9b993,cloak:0x5b3b24,stature:1.01,bulk:.99,sides:24,helm:true,masked:true,armed:true,tool:'rapier',yields:1,crane:.004,sink:.004,nod:.02},
 lehrling:{dock:'lehrling',cut:'vest',coat:0x54483a,accent:0x66583f,pants:0x3b352f,hair:0x9a5a2c,skin:0xe9b68e,hat:0x565c49,sleeve:0xb5a482,stature:.765,kid:true,cap:true,pail:true,grip:1,sides:26,crane:.004,sink:.008,nod:.02},
 astronom:{dock:'astronom',cut:'great',coat:0x2b384c,accent:0x384a62,pants:0x2b2b33,hair:0xe4e0d2,beard:0xe6e2d4,skin:0xd8b092,stature:1.0,bulk:.97,old:true,sides:28,crane:.02,sink:.014,nod:.05}
});

 // Case 5, see cast-bells.js. duet: fights with both hands, by key poses.
Object.assign(sets,{
 miriam_bell:{...sets.miriam,dock:'miriam_bell',face:'miriam',wig:'hester',cut:'jacket',coat:0x474f3f,accent:0x5b6450,vest:0x3a2c2c,scarf:0xcfc6ac,bell:true,sides:26},
 chorwaechter:{dock:'habit',cut:'habit',coat:0xa3a598,accent:0xa58a5c,mantle:0x7b5d3e,pants:0x37322c,hair:0x4d4138,beard:0x6f665a,skin:0xcf9f7c,hat:0x6a4d33,stature:1.0,bulk:1.04,old:true,stole:true,armed:true,tool:'bellstick',yields:2,crane:.012,sink:.016,nod:.05},
 // crown: bald above the ears. rolled: sleeves turned up to the elbow. washed: the basket holds linen.
 brannock:{dock:'brannock',cut:'vest',coat:0xa8936c,accent:0xb7a27b,pants:0x352c26,hair:0x6f675c,beard:0x81776a,skin:0xcb8c64,sleeve:0xa8936c,stature:1.04,bulk:1.24,belly:.034,old:true,rolled:true,crown:true,sides:26,crane:.014,sink:.018,nod:.03},
 oda_vey:{dock:'oda_vey',cut:'dress',coat:0x2c3a4e,accent:0x3a4a60,pants:0x25262e,hair:0x54483f,skin:0xe4bd9c,lips:0x9c5c4e,shawl:0x6a4833,wig:'miriam',stature:.92,lady:true,sides:26,grip:1,crane:.014,sink:.014,nod:.06},
 lilian_echo:{dock:'lilian_echo',cut:'night',coat:0xa9bcbc,accent:0x8fa9aa,pants:0xa9bcbc,hair:0x3a4a55,skin:0xa8c2c4,lips:0x7a9a9c,wig:'hester',stature:.7,lady:true,kid:true,young:1.16,ghost:true,seated:true,slim:.74,sides:26,grip:2,crane:.004,sink:.006,nod:.05},
 nachtwaechter:{dock:'nachtwaechter',cut:'great',coat:0x4a4536,accent:0x5c5540,pants:0x26272c,hair:0xc9c7ba,skin:0xd29a74,hat:0x2b3646,scarf:0x7a4632,mantle:0x5a4130,stature:.965,bulk:1.1,old:true,helmet:true,lamp:true,grip:1,sides:26,crane:.018,sink:.018,nod:.04},
 waescherin:{dock:'waescherin',cut:'dress',coat:0xd6c8a6,accent:0x5a4a3e,pants:0x4c5560,hair:0x5a3a28,skin:0xd9a27c,hat:0xdccfae,sleeve:0xd6c8a6,apron:0x6b4a36,stature:.935,bulk:1.04,lady:true,rolled:true,kerchief:true,washed:true,grip:1,sides:28,crane:.008,sink:.01,nod:.02},
 kaminkehrer:{dock:'kaminkehrer',cut:'jacket',coat:0x2a2624,accent:0x38322d,pants:0x221f20,vest:0x3f3428,hair:0x5a3826,skin:0x7a5240,hat:0x33312a,scarf:0x7c4a34,stature:.985,bulk:.93,helm:true,sides:28,crane:.008,sink:.01,nod:.0},
 kind_streuner:{dock:'kind_streuner',cut:'loose',coat:0x47503a,accent:0x556046,pants:0x35302c,vest:0x9a8c70,hair:0x2b2f38,skin:0xdfae88,scarf:0x7a4a32,stature:.73,bulk:1.12,kid:true,young:1.07,grip:1,sides:28,crane:.008,sink:.014,nod:.03},
 kuenstler:{dock:'kuenstler',cut:'loose',coat:0xb39a72,accent:0xbfa780,pants:0x37322f,vest:0x5a4034,hair:0x5a3a26,beard:0x5f3f2a,skin:0xdaa880,hat:0x33506c,scarf:0x6a4030,stature:.99,bulk:.96,helm:true,grip:2,sides:28,crane:.012,sink:.012,nod:.04}
});

// Case 6, see cast-ball.js. duet 'plates': a tripod leg, a pan of flash powder and both hands.
Object.assign(sets,{
 mews:{dock:'mews',cut:'vest',coat:0x4a3228,accent:0x5c4234,pants:0x2b2a2e,hair:0x1f2833,skin:0xe8c6a4,scarf:0x343d2e,sleeve:0xcdb894,stature:.985,bulk:.87,slight:true,rolled:true,sides:26,duet:'plates',yields:2,crane:.008,sink:.008,nod:.03},
 ashcombe:{dock:'ashcombe',cut:'dress',coat:0x5d7a90,accent:0x7f9aac,pants:0x4f6a80,hair:0xc3ccce,skin:0xe6c6a8,lips:0x9c5a50,stature:.94,lady:true,sides:26,seated:true,scribe:true,grip:-1,crane:.006,sink:.004,nod:.02},
 fotografin:{dock:'fotografin',plain:true,cut:'jacket',coat:0x474d33,accent:0x565c40,pants:0x3a3230,hair:0x27313c,skin:0xe4b994,lips:0xa35c4c,linen:0xd9ceb2,scarf:0x17161b,stature:.94,lady:true,sides:26,duet:'plates',yields:2,crane:.004,sink:.008,nod:.02,slim:.8},
 student:{dock:'student',cut:'jacket',coat:0x4f3a2d,accent:0x5f4838,pants:0x2f2d30,vest:0x3b3a34,hair:0x2f3a42,skin:0xe4b892,scarf:0x5a372a,stature:.975,bulk:.92,sides:28,crane:.01,sink:.01,nod:.03},
 kutscher:{dock:'kutscher',cut:'great',coat:0x3d4238,accent:0x4b5142,pants:0x2b2a2c,hair:0x6a6558,skin:0xd29a72,hat:0x3b3b30,scarf:0x6b4232,mantle:0x43493a,stature:1.0,bulk:1.08,old:true,helm:true,grip:-1,sides:24,crane:.016,sink:.018,nod:.04},
 wahrsagerin:{dock:'wahrsagerin',plain:true,cut:'dress',coat:0x4a2f2b,accent:0x6b4232,pants:0x33343c,hair:0xd3cdb4,skin:0x9d7354,lips:0x7c4438,hat:0x6a4232,shawl:0x6e4634,stature:.9,lady:true,old:true,kerchief:false,helm:true,sides:26,crane:.022,sink:.02,nod:.07},
 offizier:{dock:'offizier',cut:'great',coat:0x263246,accent:0x35435a,pants:0x20242f,hair:0x3a2a22,skin:0xd9ac88,hat:0x222d40,stature:1.04,bulk:1.02,sides:24,helm:true,armed:true,tool:'sabre',yields:1,crane:.002,sink:.002,nod:0}
});

// Case 7, see cast-kontor.js. trim: closer cut at the crotch. tail: other coat skirts than the cut has. slouch: how he sits in an armchair.
Object.assign(sets,{
 finch:{dock:'finch',cut:'vest',coat:0x5a4034,accent:0x6e5142,pants:0x3b3431,hair:0x46362d,beard:0x4a3529,skin:0xdcb08a,scarf:0x1b191e,sleeve:0xcfc3a2,tail:{hem:.885,flare:.205,gap:.09},stature:.935,bulk:.92,old:true,slight:true,crown:true,trim:true,grip:1,sides:28,crane:.018,sink:.014,nod:.06},
 erbe:{dock:'erbe',cut:'jacket',coat:0x43304a,accent:0x553d5c,pants:0x35323a,vest:0x5a4a2e,hair:0x74593a,skin:0xe3bc98,scarf:0xdccfae,grip:1,trim:true,tail:{hem:.6,flare:.275,gap:.26},stature:.995,bulk:.9,seated:true,slouch:true,sides:28,crane:.01,sink:.012,nod:.03},
 matrose:{dock:'matrose',cut:'loose',coat:0x252b31,accent:0x30383f,pants:0x2b2c33,hair:0x7c6a55,beard:0x948a76,skin:0xb9835f,hat:0x40525a,scarf:0x6a4634,linen:0x566069,tail:{hem:.72,flare:.262,gap:.12},stature:.985,bulk:1.12,knit:true,old:true,trim:true,grip:-1,sides:28,crane:.014,sink:.022,nod:.04},
 orrin:{dock:'orrin',cut:'loose',coat:0x2c4048,accent:0x35505a,pants:0x33302e,hat:0x5a3a30,hair:0x2a211c,beard:0x2c231e,skin:0xc08c68,linen:0x3a5560,scarf:0x3a5560,stature:1.02,bulk:1.2,knit:true,sides:28,crane:.012,sink:.02,nod:.06},
 enoch:{dock:'enoch',cut:'loose',coat:0x465a64,accent:0x55707a,pants:0x34444c,hair:0x6f8a90,beard:0x7f9a9e,skin:0x9dbabc,linen:0x9fb0aa,stature:.98,bulk:1.02,old:true,ghost:true,crane:.018,sink:.02,nod:.1},
 sufragette:{dock:'sufragette',cut:'jacket',coat:0x5c3d33,accent:0x6e4b3e,pants:0x453733,vest:0xc9bd9c,hair:0x4a2f24,skin:0xe2b48e,lips:0xa35a4a,hat:0x6b4634,scarf:0xe0d6bc,stature:.925,lady:true,helm:true,grip:1,sides:28,crane:.004,sink:.006,nod:.0},
 rattenfaenger:{dock:'rattenfaenger',cut:'loose',coat:0x5a4531,accent:0x4c3b2c,pants:0x3a352e,vest:0x4d4a38,linen:0x9a8d6c,hair:0x5f4630,skin:0xd3a27c,hat:0x3e4249,scarf:0x565a3e,tail:{hem:.42,flare:.3,gap:.2},stature:1.02,bulk:.86,cap:true,trim:true,grip:-1,sides:28,crane:.016,sink:.012,nod:.03}
});
// Case 7, St. Brigid's, see cast-brigid.js. duet 'shears': long shears, threads and both hands.
Object.assign(sets,{
 gouvernante:{dock:'gouvernante',cut:'dress',plain:true,coat:0x4d3550,accent:0x5d4462,pants:0x453048,hair:0x45383a,skin:0xe6c3a0,lips:0x9c5a50,scarf:0xd9d3c4,stature:.955,lady:true,sides:24,duet:'shears',yields:2,crane:.006,sink:.006,nod:.04},
 benji:{dock:'benji',cut:'night',coat:0x9c957c,accent:0x857c66,pants:0x857c66,hair:0x47302a,skin:0xdfb08a,stature:.655,bulk:1.08,kid:true,young:1.3,crane:.008,sink:.03,nod:.05},
 molly:{dock:'molly',cut:'dress',plain:true,coat:0x4f573d,accent:0x5f6749,pants:0x4a5139,apron:0x83835e,hair:0x742f27,skin:0xdcae88,lips:0xa4604e,stature:.705,bulk:1.1,lady:true,kid:true,young:1.24,sides:24,grip:0,crane:.006,sink:.024,nod:.04}
});

// Case 9, see cast-star.js. spare: carries so much that the cloth itself has to do with fewer triangles. duet 'lens': a burning glass, stolen voices, a borrowed shadow. duet 'stars': bare hands.
Object.assign(sets,{
 bram:{dock:'bram',cut:'vest',coat:0xc2b08a,accent:0xb09d78,pants:0x2f2723,hair:0x33211a,beard:0x35221a,skin:0xc98d66,sleeve:0xc2b08a,stature:1.13,bulk:1.32,belly:.03,rolled:true,crown:true,sides:26,crane:.022,sink:.02,nod:.05},
 starling:{...sets.astronom,dock:'starling',duet:'lens',yields:1,grip:-1,spare:true,sides:22},
 halbgott:{...sets.astronom,yields:1,dock:'halbgott',coat:0x1d5558,accent:0x2c7270,hair:0xf0eee4,beard:0xeceade,skin:0xd2b8a0,duet:'stars',stature:1.05,bulk:1.0,spare:true,sides:20,crane:.004,sink:0,nod:-.02},
 // In the cell nobody has anything in their hands. seated: the skirt is cut to sit down in.
 gouvernante_cell:{...sets.gouvernante,as:'gouvernante',duet:false,seated:true},
 miriam_cell:{...sets.miriam,as:'miriam',duet:false,grip:0,bare:true},
 // The three bounties. strides: a woman in trousers and boots.
 harker:{dock:'harker',cut:'loose',coat:0x565b68,accent:0x6b7180,pants:0x3d414c,hair:0x1d1e24,skin:0xcaa483,hat:0x424857,scarf:0x54302c,linen:0x6a645a,cap:true,tail:{hem:.5,flare:.285,gap:.2},stature:.98,bulk:.86,slight:true,grip:2,duet:'lamp',yields:2,spare:true,sides:22,crane:.024,sink:.024,nod:.06},
 vale:{dock:'vale',cut:'jacket',coat:0x2c3a20,accent:0x3c4b2a,pants:0x26222a,vest:0x5a4a22,hair:0x54301f,beard:0x4a2a1c,skin:0xe2bd98,hat:0x2a2a22,scarf:0xb98a2c,tail:{hem:.38,flare:.3,gap:.52},stature:1.05,bulk:.82,slight:true,helm:true,grip:-1,duet:'quack',yields:2,spare:true,sides:22,crane:.02,sink:.012,nod:.03},
 ashdown:{dock:'ashdown',cut:'loose',coat:0x2c3b40,accent:0x3a4c50,pants:0x2a2c26,vest:0x6e1f24,linen:0xd9d0ba,hair:0x2c1b16,skin:0xd6a581,lips:0x9a4a40,hat:0x343c2e,tail:{hem:.4,flare:.3,gap:.34},stature:1.045,bulk:.93,lady:true,strides:true,oilskin:true,helm:true,slim:.86,grip:-1,duet:'queen',yields:1,spare:true,sides:22,crane:.004,sink:.004,nod:0},
 schmuggler:{dock:'schmuggler',cut:'loose',coat:0x3a3a34,accent:0x47473f,pants:0x2b2c33,hair:0x33261e,beard:0x3a2a20,skin:0xc28e68,hat:0x4a5560,linen:0x6b4a38,tail:{hem:.76,flare:.245,gap:.14},stature:1.0,bulk:1.08,knit:true,duet:'dock',yields:2,spare:true,sides:22,crane:.014,sink:.018,nod:.05},
 schmuggler_b:{dock:'schmuggler',cut:'loose',coat:0x2c3946,accent:0x384754,pants:0x33302c,hair:0x6a4a2c,beard:0x7a5532,skin:0xd6a47e,hat:0x5a4632,linen:0x4c5a44,wig:'schmuggler',tail:{hem:.76,flare:.245,gap:.14},stature:.96,bulk:1.0,cap:true,duet:'dock',yields:2,spare:true,sides:22,crane:.014,sink:.018,nod:.05}
});

// Trousers that fall over a shoe instead of going into boots.
for(const id of ['holt','price','price_lamp','rook','rook_bare','halloway','barnaby','elias','fenwick','souffleur','maskenmacher','turmwaechter','kaminkehrer','mews','student','kuenstler','finch','erbe','astronom'])sets[id].shoes=true;
export const flesh=(p,k)=>{const q=shade(p.skin,k,.62,0,4);return {...q,g:q.g*.9,b:q.b*.78}};
const curve=rows=>{
 // Smooth through every row, so no tailoring line turns into a ridge.
 const n=rows.length,slope=(k,i)=>i<1||i>n-2?0:(rows[i+1][k]-rows[i-1][k])/(rows[i+1][0]-rows[i-1][0]);
 return (y,k)=>{let i=0;while(i<n-2&&rows[i+1][0]<y)i++;
  const [a,b]=[rows[i],rows[i+1]],h=b[0]-a[0],t=clamp((y-a[0])/h),u=t*t*(3-2*t),m=slope(k,i)*h,e=slope(k,i+1)*h;
  return a[k]+(b[k]-a[k])*u+m*t*(1-t)**2-e*t*t*(1-t)}};
//            height half-width front back
const man=curve([[.9,.176,.122,.128],[.97,.176,.124,.128],[1.05,.158,.117,.108],[1.14,.161,.122,.108],[1.24,.18,.135,.122],[1.33,.196,.141,.134],[1.41,.204,.133,.137],[1.45,.193,.114,.125],[1.48,.155,.09,.107],[1.507,.107,.071,.087],[1.535,.071,.06,.069],[1.56,.056,.055,.058]]);
const lady=curve([[.9,.19,.13,.14],[.97,.182,.126,.132],[1.055,.131,.1,.094],[1.13,.139,.108,.097],[1.22,.16,.136,.11],[1.3,.174,.15,.12],[1.38,.185,.137,.124],[1.44,.18,.109,.114],[1.478,.147,.082,.096],[1.506,.092,.064,.078],[1.53,.061,.054,.062],[1.555,.05,.049,.052]]);

// The torso as a surface: every lapel, strap, button and badge is laid on it.
export function form(p){
 const f=p.lady?lady:man,loose=p.cut==='great'?.012:p.cut==='loose'?.02:p.cut==='tunic'?.005:0;
 const at=(a,y,o=0)=>{
  const s=sin(a),k=cos(a),l=loose*(1-ramp(1.4,1.5,y));
  const belly=(p.belly||0)*exp(-(((y-1.1)/.12)**2))*max(0,k)**.8;
  return [s*(f(y,1)+l+o+belly*.5),y,(k>0?f(y,2):f(y,3))*k+(l+o)*k+belly+(p.old&&!p.belly?-.006:0)*0];
 };
 const normal=a=>[sin(a),0,cos(a)];
 return {at,normal};
}
const wrap=a=>a>PI?a-tau:a;
// A strip of cloth or leather laid over the body. Path: angle, height, half width.
export function strap(c,g,path,color,o=.006,thick=.004,n=18){
 const f=t=>{const u=t*(path.length-1),i=min(path.length-2,Math.floor(u)),r=u-i,w=r*r*(3-2*r)*.35+r*.65;return path[i].map((v,k)=>mix(v,path[i+1][k],w))};
 const rings=Array.from({length:n+1},(_,j)=>{
  const t=j/n,[a,y,w]=f(t),A=vec(...g.at(...f(min(1,t+.03)).slice(0,2))).sub(vec(...g.at(...f(max(0,t-.03)).slice(0,2)))).normalize();
  const N=vec(sin(a),.12,cos(a)).normalize(),X=vec().crossVectors(A,N).normalize(),q=vec(...g.at(a,y,o));
  return [[-1,-1.4],[-1,.6],[-.8,1],[.8,1],[1,.6],[1,-1.4]].map(([x,h])=>[...q.clone().addScaledVector(X,x*w).addScaledVector(N,h*thick).toArray(),abs(x)===1?.72:1]);
 });
 c.grid(n,5,(j,i)=>rings[j][i],color,false,false);
}
// A strap that lies flat over the shoulder: from [x, height] on the chest over the top at x to [x, height] on the back.
export function harness(c,g,s,front,top,back,color,w=.016,o=.012,thick=.004,n=16){
 let lo=1.42,hi=1.56;for(let k=0;k<20;k++){const y=(lo+hi)/2;if(g.at(PI/2,y)[0]>top)lo=y;else hi=y}
 // Points are spread by length along the strap, so the bend over the shoulder gets its share.
 const crest=lo-.0006,fine=Array.from({length:97},(_,j)=>{
  const t=2*j/96-1,[x0,y0]=t<0?front:back,h=1-(1-abs(t))**1.7,y=mix(crest,y0,h),x=mix(top,x0,h**1.15),a=Math.asin(min(1,x/g.at(PI/2,y)[0]));
  return vec(s*x,y,g.at(t<0?a:PI-a,y)[2])}),run=[0];
 for(let j=1;j<97;j++)run.push(run[j-1]+fine[j].distanceTo(fine[j-1]));
 const pts=Array.from({length:n+1},(_,j)=>{const d=run[96]*j/n;let k=1;while(k<96&&run[k]<d)k++;return fine[k-1].clone().lerp(fine[k],clamp((d-run[k-1])/max(1e-6,run[k]-run[k-1]),0,1))});
 const rings=pts.map((q,j)=>{
  const A=pts[min(n,j+1)].clone().sub(pts[max(0,j-1)]).normalize(),N=vec(0,-A.z,A.y).normalize();if(N.y<-.3||N.z*q.z<0&&abs(N.z)>.5)N.negate();N.x=s*.35*abs(N.y);N.normalize();
  const X=vec().crossVectors(A,N).normalize(),lift=o*(q.z>0?mix(1,.62,ramp(.55,.95,N.y)):mix(.5,.62,ramp(.2,.75,N.y)));
  return [[-1,-1.4],[-1,.6],[-.8,1],[.8,1],[1,.6],[1,-1.4]].map(([x,h])=>[...q.clone().addScaledVector(X,x*w).addScaledVector(N,lift+h*thick).toArray(),abs(x)===1?.72:1])});
 c.grid(n,5,(j,i)=>rings[j][i],color,false,false);
}
export function button(c,g,a,y,r=.009,t=brass,o=.006){const q=g.at(a,y,o);c.ball(...q,r,r,r*.6,t,7,4)}

// Neck: tendons, collar pit, and a dark shade under the jaw.
function throat(c,p,b){
 const neck=p.slim?p.slim:p.lady||p.kid?.86:p.belly?1.16:p.old?.95:1,fore=p.crane||0,sink=p.sink||0;
 c.grid(7,20,(j,i,u)=>{const a=u*tau,t=j/7,y=mix(1.465,1.6+(p.slim?.03:0),t),k=cos(a);
  const rx=neck*mix(.0565,.0505,ramp(0,.6,t)),rz=neck*mix(.055,.052,t),tendon=.0035*exp(-(((abs(wrap(a))-.55)/.22)**2))*(1-t);
  const apple=p.lady||p.kid?0:.004*exp(-((wrap(a)/.18)**2+((t-.52)/.13)**2));
  return [(rx+tendon)*sin(a),y-sink*t,(rz+tendon+apple)*k-.006+.008*t+fore*t,mix(.92,.52,ramp(.45,.9,t)*(k>-.2?1:.6)),b.head.index,ramp(.3,1,t)*.9]},flesh(p,.84));
 return neck;
}

function torso(c,p,b,g){
 if(p.cut==='night'||p.cut==='stage'){c.bind(b.chest);throat(c,p,b);return}
 const vest=p.vest?cloth(p.vest):p.outer,m=p.spare?12:16,n=p.sides||34;
 const open={vest:1.27,jacket:1.2,loose:1.12}[p.cut],edge=y=>open?.62*ramp(open-.02,1.5,y)**.8+.02:-1;
 const angle=i=>{const t=2*i/n-1;return PI*(.62*t+.38*t**3)};
 c.bind(b.chest);
 // Creases gather at the waist and run from the arms to the buttons.
 const crease=(a,y)=>.0022*sin(a*7+y*31)*exp(-(((y-1.07)/.07)**2))+.0024*sin(abs(a)*5-y*46)*exp(-(((y-1.31)/.1)**2))*ramp(.5,1,abs(a));
 const front=p.cut==='jacket'||p.cut==='loose';
 c.grid(m,n,(j,i)=>{
  const a=angle(i),y=mix(.985,open||p.id==='greta'?1.509:1.55,j/m),q=g.at(a,y,crease(a,y));
  const under=.2*exp(-((abs(abs(a)-PI/2)/.35)**2))*exp(-(((y-1.36)/.1)**2));
  q.push(1-under+crease(a,y)*55-.25*ramp(1.05,.985,y));
  // The lower edge belongs to the hips.
  q.push(b.waist.index,1-ramp(1.0,1.1,y));return q;
 },p.outer);
 // Shirt and waistcoat are laid into the opening.
 if(open){
  const panel=(low,top,k,o,t)=>c.grid(9,10,(j,i,u)=>{const y=mix(low,1.5085,j/9),q=g.at((2*u-1)*k(y),y,o+.0012*sin(y*90+u*5));q.push(1-.22*(2*u-1)**4);return q},t,false,false);
  const shirt=p.linen?cloth(p.linen):silk;panel(open-.015,1.5,y=>edge(y)+.03,p.dock&&!p.vest?.0075:.0026,p.vest?vest:shirt);
  if(p.vest){const e=y=>.02+.5*ramp(1.27,1.49,y)**.8;panel(1.275,1.5,e,.0062,shirt);for(const s of [-1,1])c.pipe(Array.from({length:8},(_,i)=>{const y=mix(1.275,p.id==='ivy'?1.46:1.49,i/7);return g.at(s*e(y),y,.006)}),.0032,shade(vest,.8),5,false)}
 }
 c.weld=false;
 const neck=throat(c,p,b);
 if(open){
  // Lapels roll out of the opening; the collar runs on behind the neck.
  const lap=p.cut==='vest'?.016:p.cut==='loose'?.062:.05,low=open-.01;
  for(const s of [-1,1]){
   const wide=y=>{const t=(y-low)/(1.5-low);return lap*(p.cut==='vest'?.9:t<.7?.16+1.15*t:.965-.75*(t-.7)/.3*.4)};
   c.grid(12,5,(j,i)=>{const y=mix(low,1.497,j/12),e=edge(y),w=wide(y)*(j===8&&p.cut!=='vest'?.72:1),t=i/5,r=.15;
    const q=g.at(s*(e+t*w/r),y+(p.cut==='vest'?0:t*w*.22),.0035+.0095*sin(PI*min(1,t*1.1+.12))*(p.cut==='vest'?.5:1));q.push(i===0?.7:i===5?1.12:1);return q},p.edge,false,s<0);
  }
  if(p.cut!=='vest')c.grid(4,26,(j,i,u)=>{const a=.62+u*(tau-1.24),h=[1.5,1.532,1.541,1.53,1.496][j],r=[.004,.012,.016,.024,.026][j];
   const q=g.at(a,1.505,r);q[1]=h-.012*max(0,cos(a));q.push([.6,.75,1.15,1,.85][j]);return q},p.edge,false,true);
  if(front)for(let j=0;j<4;j++)button(c,g,.02,1.06+j*.052,.0065,brass,.004);
 }
 // Shirt collar with two points.
 if(['vest','jacket'].includes(p.cut)&&p.id!=='marlowe'&&p.dock!=='miriam')for(const s of [-1,1])c.grid(3,12,(j,i,u)=>{
  const a=s*(.045+u*(PI-.045)),r=[.0,.004,.009,.0185][j],k=ramp(.75,0,abs(a)),h=[1.51,1.546,1.548,mix(1.52,1.487,k)][j],w=neck;
  return [(.058*w+r)*sin(a)+(j===3?s*.013*k:0),h-.012*max(0,cos(a)),(.057*w+r)*cos(a)-.004+(j===3?.004*k:0),[.6,.85,1.05,.95][j]]},silk,false,s>0);
}

function neckwear(c,p,b,g){
 if(p.dock&&p.dock!=='fenwick')return;
 c.bind(b.chest);
 const tie=cloth(p.scarf);
 if(p.id==='halloway'){
  const z=g.at(0,1.487,.016)[2];
  for(const s of [-1,1])c.body([[-.018,.004,.006],[-.012,.016,.007],[.0,.021,.008],[.012,.016,.007],[.018,.004,.006]].map(([y,r,d])=>[1.486+y,r,d,z,s*.026]),shade(tie,1.3),8);
  c.ball(0,1.486,z+.006,.0095,.0105,.008,tie,8,5);
 }else if(p.id==='marlowe'){
  // Cravat: soft folds held by a green stone.
  for(let k=0;k<3;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.057+.004*k)*sin(a),1.512+.014*k-.02*max(0,cos(a)),(.057+.004*k)*cos(a)-.002,.0125]}),.0125,shade(tie,.86+.07*k),6,false);
  for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.505],[s*.03,1.468],[s*.034,1.425],[s*.02,1.385-.01*abs(s)]].map(([x,y])=>vec(x,y,g.at(0,y,.012+.006*(1-abs(s)))[2])),.0135,shade(tie,.8+.1*(k%2)+.06*(1-abs(s))))}
  c.ball(0,1.483,g.at(0,1.483,.026)[2],.0105,.0125,.006,brass,10,6);c.ball(0,1.483,g.at(0,1.483,.03)[2],.0075,.0095,.005,shade(0x2b6f72,1.32,.19,.22),8,5);
 }else if(p.id==='moll')neckcloth(c,p,b,g);
 else if(p.cut==='loose'){
  // Kit's neckerchief, knotted loosely.
  for(let k=0;k<2;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.061+.006*k)*sin(a),1.512+.016*k-.026*max(0,cos(a)),(.06+.006*k)*cos(a)-.002,.0115]}),.0115,shade(tie,.8+.1*k),6,false);
  const z=g.at(0,1.47,.014)[2];c.ball(0,1.478,z,.014,.013,.011,tie,8,6);
  for(const s of [-1,1])strip(c,[vec(0,1.476,z),vec(s*.018,1.446,z+.004),vec(s*.03,1.405,z+.008)],.016,shade(tie,.9),t=>.5+.7*t-1.1*max(0,t-.8));
 }else if(['vest','jacket'].includes(p.cut)&&p.id!=='ivy'){
  strap(c,g,[[0,1.487,.011],[0,1.44,.017],[0,1.36,.022],[0,1.24,.024]],tie,.009,.003,10);
  const q=g.at(0,1.496,.013);c.body([[1.481,.0105,.009],[1.492,.0145,.0115],[1.514,.018,.013],[1.52,.012,.009]].map(([y,r,d])=>[y,r,d,q[2],0]),shade(tie,1.12),10);
 }
}
// A free-hanging flat piece of cloth.
export function strip(c,path,w,color,profile=()=>1){
 const n=6,rings=[];
 for(let j=0;j<=n;j++){const u=j/n*(path.length-1),i=min(path.length-2,Math.floor(u)),q=path[i].clone().lerp(path[i+1],u-i),A=path[i+1].clone().sub(path[i]).normalize(),X=vec().crossVectors(A,vec(0,.1,1)).normalize(),k=w*profile(j/n);
  rings.push([[-1,-.25],[-.4,.22],[.35,.05],[1,-.25]].map(([x,h])=>[...q.clone().addScaledVector(X,x*k).add(vec(0,0,h*k)).toArray(),abs(x)===1?.72:1.05]))}
 c.grid(n,3,(j,i)=>rings[j][i],color,false,false);c.grid(n,3,(j,i)=>{const q=[...rings[j][i]];q[2]-=.002;q[3]=.5;return q},color,false,true);
}

// Coat skirts swing from the waist and are pushed forward by the thighs.
function skirt(c,p,b,g){
 const o={...{great:{hem:.41,flare:.31,gap:.1},loose:{hem:.56,flare:.285,gap:.24},tunic:{hem:.79,flare:.238,gap:.03},jacket:{hem:.82,flare:.23,gap:.3},vest:{hem:.955,flare:.196,gap:.1}}[p.cut],...p.tail},m=o.hem<.7?8:4,n=o.hem<.7?p.spare?16:20:13;
 c.bind(b.waist);
 for(const s of [-1,1]){
  const tail=b.tails[s<0?0:1],leg=b.sides[s<0?0:1].thigh;
  const at=(j,u,d=0)=>{
   const w=j/m,y=mix(1.075,o.hem,w),gap=.008+o.gap*w**.8,a=gap+u*(PI-gap+.03*(1-w));
   // A short skirt leaves the waist softly, a long one swings out at once.
   const base=g.at(a,max(.97,y),-.0045+.0105*ramp(0,.26,w)+d),k=mix(w,ramp(0,1,w),.5)**(o.hem<.7?.95:1.25);
   const pleat=(sin(a*8+s*.7)+.55*sin(a*13+1.3+s))*w,rx=mix(abs(base[0]),(o.flare+(p.belly||0)*.4+d)*sin(a),k),rz=mix(base[2],(o.flare*.8+d)*cos(a)*(1+.1*w)+(p.belly||0)*.5*max(0,cos(a)),k);
   const f=1+.035*pleat*(o.hem<.7?1:.35),forward=max(0,cos(a)+.45)/1.45,hw=w**.8;
   // Over the thigh the cloth has to keep up with the leg, at the hem it lags.
   const push=o.hem<.7?ramp(.08,.42,w)*(.97-.2*ramp(.6,1,w))*min(1,forward*1.35):.52*hw*forward;
   return [s*rx*f,y+.012*pleat*w*w*.4+.018*w*(1-cos(a))*.3,rz*f-.012*w,1+.11*pleat-.16*(1-w)*.4,tail.index,min(1-push,.62*hw*(1-forward*.55)),leg.index,push];
  };
  (c.skirts??=[]).push({s,at});c.grid(m,n,(j,i,u)=>at(j,u),p.outer,false,s>0);
  c.grid(m,8,(j,i,u)=>{const q=at(j,u,-.007);q[3]*=.8;return q},lining,false,s<0);
  // Turned hem and front edge, so the cloth has thickness.
  c.pipe(Array.from({length:n+1},(_,i)=>{const q=at(m,i/n);return q}).map(q=>[q[0],q[1],q[2],.0042,1,...q.slice(4)]),.0042,shade(p.outer,.8),p.dock?3:4,false);
  c.pipe(Array.from({length:m+1},(_,j)=>{const q=at(j,0);return [q[0],q[1],q[2],.0042,1,...q.slice(4)]}),.0042,shade(p.outer,.85),p.dock?3:4,false);
 }
}
function gown(c,p,b){
 c.bind(b.waist);
 const hem=[[.1,.3,.26,.55],[.112,.302,.262,1],[.15,.3,.258,.95],[.3,.283,.238],[.48,.262,.212],[.66,.24,.186],[.82,.217,.162],...!['fotografin','ivy','miriam','miriam_bell'].includes(p.id)?[[.93,.201,.148],[1.0,.18,.138],[1.06,.139,.1055,.8]]:[[.93,.186,.134],[1.0,.158,.112],[1.06,.128,.094,.8]]];
 c.grid(9,44,(j,i,u)=>{const [y,rx,rz,l=1]=hem[j],a=u*tau,f=1-j/9,w=(sin(a*11+.3*j)+.5*sin(a*17-j*.2))*f**.7;
  return [rx*sin(a)*(1+.032*w),y+.006*w*f,(rz*(1+.05*w))*cos(a)-.014*f-.004,l*(.95+.17*w),b.tails[0].index,.9*f]},j=>j===2&&p.id!=='ivy'&&!p.plain?p.edge:p.breeches);
 // Apron or walking braid.
 if(p.apron||p.id==='greta'){
  const apron=cloth(p.apron||0x9b9079);
  // It lies on the skirt itself, folds included, so nothing comes through.
  const on=(a,y,o)=>{let n=1;while(n<8&&hem[n+1][0]<y)n++;const t=clamp((y-hem[n][0])/(hem[n+1][0]-hem[n][0]),0,1),J=n+t,rx=mix(hem[n][1],hem[n+1][1],t),rz=mix(hem[n][2],hem[n+1][2],t),f=1-J/9,w=(sin(a*11+.3*J)+.5*sin(a*17-J*.2))*f**.7;return [rx*sin(a)*(1+.032*w),y,(rz*(1+.05*w)+o)*cos(a)-.014*f-.004,.94+.17*w,b.tails[0].index,.9*f]};
  c.grid(9,14,(j,i,u)=>{const h=j/9,a=(u-.5)*mix(1.75,1.3,h),q=on(a,mix(.27,1.052,h),.011+.004*h);q[1]+=.01*sin(a*9)*(1-h);q[3]*=j?1:.75;return q},apron,false,false);
  c.quad([.05,.62,.222],[.1,.61,.2],[.096,.68,.193],[.048,.69,.21],cloth(0x6d6a45));
 }
}

export function trousers(c,p,b){
 c.bind(b.waist);
 c.grid(6,16,(j,i,u)=>{const a=u*tau,y=[.886,.894,.91,.944,.99,1.03,1.075][j],r=[.05,.115,.157,.172,.166,.158,.15][j],d=(cos(a)>0?[.02,.052,.084,.108,.115,.11,.104]:[.035,.07,.1,.117,.117,.11,.104])[j];const groin=1-[.6,.55,.42,.2,.05,0,0][j]*exp(-((sin(a)*r/.05)**2));return [r*sin(a),y,d*cos(a)*(cos(a)<0?1.08:1)*groin,[.62,.68,.8,.93,1,1,1][j]]},p.breeches);
 for(const l of b.sides){
  const x=l.s*.096,wide=p.cut==='great'||p.cut==='loose'?.92:p.belly?1.06:1;
  c.bind(l.thigh);
  // One leg, bent at the knee. The cloth hangs from the seat, breaks at the knee and
  // either sinks into the boot or falls over the shoe.
  const rows=[[.955,.088,.106,-.006,1],[.9,.091,.106,-.004,1],[.82,.087,.098,-.002,1],[.72,.08,.088,0,1],[.62,.0735,.081,.002,1],[.56,.0705,.0775,.004,1],[.51,.069,.0755,.005,1],[.46,.0665,.073,0,.96],
   ...p.shoes?[[.38,.0655,.0735,-.006,1],[.28,.0655,.0735,-.008,1],[.18,.067,.0765,-.004,1],[.105,.069,.083,.004,.9],[.082,.0705,.0875,.008,1.04],[.06,.071,.084,.005,.95],[.064,.05,.06,.003,.35]]:[[.4,.068,.0755,-.006,1],[.35,.0705,.078,-.009,1.02],[.318,.0725,.08,-.011,.98],[.296,.066,.073,-.011,.6],[.285,.05,.06,-.011,.4]]];
  c.grid(rows.length-1,p.spare?9:12,(j,i,u)=>{const [y,rx,rz,z,t]=rows[j],a=u*tau,k=cos(a),low=p.shoes?.11:.35;
   const f=(.0036*sin(a*2+y*62)+.003*sin(a*3-y*85))*(1.1*exp(-(((y-.49)/.075)**2))+1.4*exp(-(((y-low)/.05)**2))+.3)+.004*exp(-(((y-.86)/.05)**2))*max(0,k)*sin(a*3*l.s+1);
   return [x+(rx*wide+f)*sin(a)-(j===0?l.s*.006:0),y,(rz*wide+f)*k+z,t*(1+f*42)-.22*exp(-(((y-.9)/.05)**2))*(1-.5*abs(sin(a))),l.knee.index,1-ramp(.445,.575,y),b.waist.index,j<2?.45*(1-j*.6):0].map((v,q)=>q===5&&j<2?0:v)},p.breeches,true,true);
 }
}

export function sleeve(c,p,b,l){
 const s=l.s,x=s*.232,t=p.sleeve?cloth(p.sleeve):p.outer,roll=p.rolled||p.id==='holt';
 const w=p.lady?.8:p.cut==='great'?1.06:p.cut==='loose'?1.1:p.sleeve?(p.belly?1.09:p.slight?.92:1.02):p.belly?1.06:.98;
 // The shoulder slopes from the neck and rounds off over the joint, it does not puff.
 const rows=[[1.471,.001,.001],[1.468,.022,.028],[1.456,.043,.051],[1.436,.0575,.0665],[1.41,.0635,.074],[1.365,.0655,.0765],[1.31,.0635,.0725],[1.25,.0605,.0675],[1.2,.0585,.064],[1.165,.0585,.0625],[1.13,.058,.0615],[1.095,.0565,.06],[1.05,.0545,.058],[1,.0525,.0552],[.95,.0505,.0525],[.915,.05,.0515],[.89,.0505,.052],[.884,.0435,.0445],[.899,.001,.001]];
 c.bind(l.arm);const last=roll?13:rows.length-1;
 c.grid(last,p.spare?11:14,(j,i,u)=>{
  const [y,rx,rz]=rows[j],a=u*tau,near=exp(-(((y-1.145)/.075)**2)),cuff=exp(-(((y-.95)/.045)**2)),top=exp(-(((y-1.4)/.05)**2));
  const f=(.0042*sin(a*2+y*70)+.003*sin(a*3-y*97))*(near+cuff*.8+.3)+.0025*sin(a*4+y*40)*top;
  const puff=p.sleeve&&!roll?.009*exp(-(((y-1)/.07)**2)):0,k=j<2?.4:w;
  return [x-(j<6?s*(6-j)*.0094:0)+(rx*(j<4?mix(1,w,j/4):w)+(j>1?f+puff:0))*sin(a),y,(rz*(j<4?mix(1,w,j/4):w)+(j>1?f+puff:0))*cos(a),(1+f*34)*(j>16?.4:1)-.16*max(0,-s*sin(a))*top,l.elbow.index,1-ramp(1.085,1.2,y),b.chest.index,j<6?[.95,.85,.68,.48,.27,.1][j]:0].map((v,q)=>q===5&&j<6?0:v);
 },t,true,true);
 c.bind(l.elbow);
 const skin=flesh(p,.84);
 if(roll){
  const k=p.lady?.86:p.belly?1.1:1;c.body([[.8385+.088*k,.0276*k,.0271*k,.015-.013*k,x],[.85+.088*k,.0325*k,.0318*k,.009-.007*k,x],[.957,.0405,.04,.002,x],[.978,.0455,.0455,.002,x],[1.02,.05,.05,0,x]],skin,12,null,false);
  for(let k=0;k<3;k++)c.body([[.985+k*.014,.06,.062,0,x,.6],[.99+k*.014,.066,.067,0,x],[1.001+k*.014,.066,.068,0,x],[1.006+k*.014,.061,.063,0,x,.8]],shade(t,.94+.05*k),14);
  c.bind(l.arm);if(!p.rolled)for(let k=0;k<3;k++)if(s<0||true)for(const q of [-1,1])c.braid([0,.5,1].map(e=>{const a=s*PI/2+q*e*.62;return [x+(.0655*w+.0035)*sin(a),1.35-k*.022+e*.022,(.0755*w+.0035)*cos(a)]}),.0055,cloth(0x2f4b66),[s,0,0]);
 }else{
  if(p.cut==='great'||p.cut==='loose'){
   // Wide turned cuff with two buttons.
   const r=w*.0535;c.grid(4,16,(j,i,u)=>{const a=u*tau,[y,o,l]=[[.888,.004,.55],[.884,.012,.9],[.93,.0155,1.05],[.955,.0165,1.08],[.956,.006,.6]][j];return [x+(r+o)*sin(a),y+.004*sin(a*2),(r+o)*cos(a),l]},p.edge);
   for(const k of [0,1])c.ball(x+s*(r+.0165),.906+k*.028,-.012,.0045,.0068,.0068,brass,7,5);
  }else if(p.uniform){
   c.body([[.892,.05*w,.051*w,0,x,.6],[.894,.057*w,.058*w,0,x],[.943,.0585*w,.06*w,0,x],[.946,.054*w,.055*w,0,x,.7]],p.edge,14);
   c.band(x,.94,0,.0595*w,.061*w,.005,p.lady?bronze:gilt,14);for(let k=0;k<2;k++)c.ball(x+s*.059*w,.906+k*.017,0,.004,.0055,.0055,brass,6,4);
  }else if(p.sleeve){
   c.body([[.878,.036,.036,0,x,.6],[.88,.043,.043,0,x],[.908,.044,.044,0,x],[.912,.041,.041,0,x,.7]],shade(t,1.05),12);
   c.bind(l.arm);c.body([[1.232,.066*w,.0705*w,0,x,.7],[1.236,.0695*w,.074*w,0,x],[1.25,.07*w,.0745*w,0,x],[1.254,.0665*w,.071*w,0,x,.7]],umber,14);
  }else c.body([[.874,.034,.034,0,x,.6],[.877,.044*min(1,w),.045*min(1,w),0,x],[.892,.045*min(1,w),.046*min(1,w),0,x]],silk,12);
 }
 hand(c,p,l,s,x);
}
// Hands with four fingers and a thumb, either relaxed or closed round a grip.
// Whoever throws a weapon away has the same hand twice, closed and open.
export function hand(c,p,l,s,x,open=false){
 c.bind(open?l.open:l.shut||l.hand);
 const glove=p.uniform&&!p.lady?leather(0x1d1b20):flesh(p,.88),z=.015,k=p.lady?.86:p.kid?.96:p.belly?1.1:1;
 const hold=!open&&(p.armed&&s<0||s>0&&['marlowe','pimm','pip','greta'].includes(p.id)||p.grip===s||p.grip===2);
 // Knuckles and fingertips have more blood in them than the rest.
 const warm=(m,h)=>{const t=shade(glove,m);return p.uniform&&!p.lady||p.ghost?t:{...t,g:t.g*(1-h),b:t.b*(1-1.3*h)}};
 const P=(a,h,d,r=0)=>[x+a*k*s,.839+h*k,z+d*k,r*k];
 // Palm and wrist are one piece: the last rows belong to the forearm, so no ring opens when the hand bends.
 const palm=rows=>{const row=j=>rows[j];c.grid(rows.length-1,10,(j,i,u)=>{const [h,rx,d,e,o,w=0]=row(j),a=u*tau;return [x+s*o*k+rx*k*sin(a),.839+h*k,z+e*k+d*k*cos(a),j?1:.86,l.elbow.index,w]},glove);
  const [h,rx,d,e,o]=rows[0],n=c.v([x+s*o*k,.839+h*k,z+e*k,.86],glove),ring=Array.from({length:10},(_,i)=>c.v([x+s*o*k+rx*k*sin(i*tau/10),.839+h*k,z+e*k+d*k*cos(i*tau/10),.86],glove));for(let i=0;i<10;i++)c.indices.push(n,ring[(i+1)%10],ring[i])};
 const bones=[[.036,.0178,.0258,-.008,.001,.1],[.05,.0196,.0252,-.011,0,.38],[.067,.0232,.0258,-.012,0,.75],[.088,.0285,.028,-.013,0,1]];
 if(hold){
  palm([[-.038,.011,.027,-.004,.021],[-.026,.016,.035,-.003,.022],[.0,.0175,.037,-.003,.021],[.02,.018,.033,-.004,.015],...bones]);
  for(let i=0;i<4;i++){const h=.026-i*.0185,r=.0098-(i===3?.0014:0);
   c.pipe([[.024,h,.026,r],[.012,h+.001,.036,r*1.06],[-.008,h,.0355,r],[-.0245,h-.001,.022,r*.97],[-.026,h-.001,.004,r*.86],[-.016,h-.001,-.006,r*.6]].map(q=>P(...q)),.01,j=>warm((i%2?1:.93)*[.94,1,1.03,.97,.95,.8][j],[.02,.09,.03,.07,.05,0][j]),6)}
  c.pipe([[.004,.036,.012,.0125],[-.013,.03,.024,.0118],[-.0245,.014,.034,.0102],[-.021,.0,.043,.0065]].map(q=>P(...q)),.01,j=>warm(1.06,[0,.03,.05,.12][j]),6);
 }else{
// Relaxed: every finger a little more bent than the one before, the thumb on its own ball.
  palm([[-.043,.0065,.029,.002,-.007],[-.028,.0135,.0345,.002,-.003],[-.004,.0165,.0345,.001,0],[.018,.0168,.0295,-.003,.001],...bones]);
  for(let i=0;i<4;i++){const d=.0265-i*.0172,L=[.063,.071,.067,.052][i],r=[.0091,.0095,.0091,.0081][i],e=.75+.26*i,f=1.06-.03*i;
   c.pipe([[-.001,-.024,d,r*.95],[-.0045,-.036-L*.36,d*f*1.03,r*.98],[-.0045-.012*e,-.036-L*.7,d*f,r*.9],[-.0045-.029*e,-.036-L*(1-.05*e),d*f*.96,r*.62]].map(q=>P(...q)),.009,j=>warm((i%2?1:.96)*[.84,1.02,.97,1.05][j],[0,.09,.02,.11][j]),6)}
  c.pipe([[-.001,.032,.014,.0115],[-.007,.008,.033,.0142],[-.0155,-.016,.0435,.0104],[-.0245,-.035,.045,.0062]].map(q=>P(...q)),.01,j=>warm(1.05,[0,.03,.05,.12][j]),6);
 }
}

export function belt(c,p,b,g){
 c.bind(b.waist);
 const y=p.belly?1.03:1.048;
 c.grid(3,26,(j,i,u)=>{const q=g.at(u*tau,y+[-.019,-.018,.018,.019][j],[.006,.013,.013,.006][j]+(p.belly?.007:0));q.push([.6,1,1,.7][j]);return q},nut);
 const z=g.at(0,y,p.belly?.023:.016)[2];
 c.pipe([[-.024,-.022],[.024,-.022],[.024,.022],[-.024,.022],[-.024,-.022]].map(([u,v])=>[u,y+v,z]),.0036,brass,6,false);c.pipe([[-.022,y,z+.002],[.014,y,z+.004]],.0026,gilt,5);
}
export function epaulettes(c,p,b,plain){
 c.bind(b.chest);
 for(const s of [-1,1]){
  const at=(u,v)=>{const x=mix(.09,.205,u),y=mix(1.5235,1.4635,.55*u+.45*u*u)+.0045-.01*abs(v)*(1-.5*u);return [s*x,y,v*.027+.002]};
  c.grid(5,4,(j,i)=>at(j/5,i/2-1),plain,false,s>0);
  c.pipe([[0,-1],[.5,-1],[1,-1],[1.06,0],[1,1],[.5,1],[0,1]].map(([u,v])=>at(u,v)),.0028,gilt,3,true);
  const q=at(.12,0);c.ball(q[0],q[1]+.003,q[2],.0075,.004,.0075,gilt,8,5);
 }
}

function great(c,p,b,g){
 c.bind(b.chest);
 // Double-breasted front with an overlap and two rows of buttons.
 strap(c,g,[[-.1,1.49,.006],[-.17,1.4,.006],[-.17,1.2,.006],[-.1,1.0,.006]],shade(p.outer,.72),.001,.0035,12);
 for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*.42+.02,1.11+j*.075,.0105,brass,.005);
 // Broad lapels folded back below the scarf.
 for(const s of [-1,1])c.grid(8,5,(j,i)=>{const h=j/8,y=mix(1.3,1.5,h),t=i/5,w=.03+.42*ramp(0,.75,h)-.1*ramp(.8,1,h);
  const q=g.at(s*(.05+.05*h+t*w),y+t*.018*h,.004+.013*sin(PI*min(1,t+.12)));q.push([.65,.95,1,1.02,1.08,1.2][i]);return q},p.edge,false,s<0);
 // Storm collar, turned up against the rain.
 const col=(j,u)=>{const a=.5+u*(tau-1.0),k=1-cos(a),e=ramp(0,.14,min(u,1-u)),r=[.071,.089,.099,.109,.104,.085,.07][j],y=[1.492,1.512,1.55,1.585+.009*k,1.592+.009*k,1.555,1.5][j];
  return [r*1.02*sin(a)*(1+.02*sin(a*5)),mix(1.5,y,.35+.65*e)-.012*max(0,cos(a)),r*1.0*cos(a)-.01+.004*sin(a*3),[.6,.9,1,1.1,1.15,.5,.35][j]]};
 c.grid(6,26,(j,i,u)=>col(j,u),j=>j>4?umber:p.edge,false,true);
 // Half belt at the back with two buttons, and the seam above it.
 c.bind(b.waist);strap(c,g,[[PI-.62,1.055,.021],[PI,1.05,.022],[PI+.62,1.055,.021]],p.edge,.013,.0045,12);
 for(const s of [-1,1])button(c,g,PI+s*.42,1.053,.0105,brass,.02);
 c.bind(b.chest);strap(c,g,[[PI,1.09,.0022],[PI,1.3,.0022],[PI,1.485,.0022]],shade(p.outer,.6),.0015,.0015,10);
 // The case strap runs over the right shoulder, front and back.
 strap(c,g,[[1.35,1.492,.015],[.7,1.44,.0165],[.1,1.31,.0175],[-.55,1.19,.0175],[-1.25,1.06,.017]],nut,.017,.0032,22);
 strap(c,g,[[1.35,1.492,.015],[2.1,1.44,.0165],[2.8,1.3,.0175],[3.6,1.13,.0175],[4.1,1.03,.017]],nut,.012,.0032,22);
 const q=g.at(.42,1.375,.024);c.block(...q,.036,.036,.004,brass);c.block(q[0],q[1],q[2]+.002,.024,.024,.004,nut);
 // Scarf: two rough turns and a tail tucked into the coat.
 const scarf=cloth(p.scarf);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k,r=.0685+.007*sin(k*2)+.003*sin(a*3+k);return [r*sin(a),1.505+.021*k-.02*max(0,cos(a))+.006*sin(a+k*2),(r+.004)*cos(a)-.002,.0165+.003*sin(a*4+k*2),.85+.2*sin(a*5+k)]}),.017,shade(scarf,.84+.11*k),6,false);
 strap(c,g,[[-.06,1.5,.018],[-.1,1.45,.026],[-.03,1.38,.03],[.05,1.3,.027]],scarf,.02,.006,10);
 strap(c,g,[[.16,1.5,.014],[.12,1.45,.021],[.13,1.39,.023],[.1,1.35,.02]],shade(scarf,.8),.017,.005,8);
}

export function star(c,g,a,y,r=.02,o=.012){
 const q=g.at(a,y,o),N=vec(sin(a),0,cos(a)),X=vec(cos(a),0,-sin(a)),pt=(e,k,h)=>[q[0]+X.x*sin(e)*k+N.x*h,q[1]+cos(e)*k*1.08,q[2]+X.z*sin(e)*k+N.z*h];
 for(let i=0;i<12;i++){const e=i*PI/6,k=i%2?r*.8:r*1.3;c.face(pt(e,k,0),pt(e-PI/12,r*.55,.002),[...pt(e,r*.1,.006),.9],i%2?brass:gilt);c.face(pt(e+PI/12,r*.55,.002),pt(e,k,0),[...pt(e,r*.1,.006),1.15],i%2?brass:gilt)}
 c.ball(...pt(0,0,.004),r*.4,r*.42,r*.22,bronze,8,5);
}
function tunic(c,p,b,g){
 // Closed to the throat: stand collar, white edge, two rows of buttons.
 c.bind(b.chest);
 strap(c,g,[[-.07,1.5,.004],[-.13,1.3,.004],[-.1,1.0,.004]],shade(p.outer,.65),.001,.003,12);
 for(let j=0;j<5;j++)for(const s of [-1,1])button(c,g,s*(.3+.03*j),1.1+j*.07,.0095,brass,.005);
 const w=p.belly?1.14:1.12;
 c.grid(4,24,(j,i,u)=>{const a=.06+u*(tau-.12),r=[.066,.0665,.0665,.065,.058][j]*w,y=[1.49,1.51,1.543,1.546,1.53][j];return [r*sin(a),y-.013*max(0,cos(a)),r*cos(a)-.003,[.7,1,1.05,1.1,.5][j]]},p.edge,false,true);
 c.pipe(Array.from({length:19},(_,i)=>{const a=.07+i/18*(tau-.14);return [.063*w*sin(a),1.5485-.013*max(0,cos(a)),.063*w*cos(a)-.003]}),.0028,silk,4,false);
 for(const s of [-1,1])c.ball(s*.028,1.514,.0605*w,.006,.006,.003,gilt,6,4);
 star(c,g,.62,1.375,.017);
}
function holtGear(c,p,b,g){
 c.bind(b.chest);
 for(let j=0;j<4;j++)button(c,g,.0,1.045+j*.056,.0095,brass,.008);
 star(c,g,.62,1.36,.022,.01);
 for(const s of [-1,1]){strap(c,g,[[s*.32,1.17,.013],[s*.95,1.17,.013]],p.edge,.004,.003,6)}
 // Whistle chain
 c.pipe([[.05,1.2],[.25,1.155],[.45,1.16],[.62,1.18]].map(([a,y])=>g.at(a,y,.012)),.0024,gilt,5);
}
export function shawl(c,p,b,g){
 // Knitted shawl over both shoulders, crossed and pinned.
 const wool=tweed(p.shawl||0x6b4638),dark=shade(wool,.7);
 c.bind(b.chest);
 const at=(j,a,o=0)=>{const h=j/8,k=cos(a),s=abs(sin(a)),hem=mix(mix(1.17,1.225,s),1.205,max(0,k)**2)-.09*max(0,-k)**3,top=1.512-.075*max(0,k)**2,y=mix(top,hem,h**1.75);
  const arm=b.sides[sin(a)<0?0:1].arm.index,drape=((1-2*abs(sin(a*4.5+.6+h*.5))**.7)*.0085+.6*sin(a*14-h*2)*.0045)*h;
  const rx=mix(.066,.264,ramp(0,.5,h))+.006*h,f=g.at(a,min(y,1.5),.018)[2],z=mix(k*.066,f+k*(.026+.02*s),ramp(0,.4,h));
  return [sin(a)*(rx+drape+o),y+.014*(1-h)*s,z+k*(drape*1.3+o),(.92+drape*42)*(j===0?.7:1),arm,.62*ramp(.35,.95,h)*s**3]};
 c.grid(8,38,(j,i,u)=>at(j,u*tau),(j,i)=>j===7?dark:wool,true,true);
 // Its inside, seen from the front where it hangs down behind.
 c.grid(2,38,(j,i,u)=>{const q=at(4.4+1.8*j,u*tau,j===2?-.001:-.007);q[3]*=.7;return q},dark,true,false);
 // Fringe, a stitched green patch and the overlap in front.
 for(let i=0;i<44;i++){const a=i/44*tau,q=at(8,a),r=at(8,a+.05);c.face(q,r,[(q[0]+r[0])/2,q[1]-.032,(q[2]+r[2])/2,.8,q[4],q[5]],dark,true);c.face(q,r,[(q[0]+r[0])/2,q[1]-.032,(q[2]+r[2])/2,.8,q[4],q[5]],dark)}
 if(!['oda_vey','wahrsagerin'].includes(p.id)){const patch=cloth(0x5f6844);c.grid(3,3,(j,i)=>{const q=at(3.4+j*.75,-.98+i*.12,.004);return q},patch,false,true)}
 c.grid(7,3,(j,i)=>{const h=j/7,a=mix(.36,-.42,h)+ (i/3-.5)*.22,q=at(mix(0,8,h),a,.006+.006*sin(PI*i/3));return q},shade(wool,1.08),false,true);
 const q=g.at(.06,1.35,.045);c.ball(...q,.011,.011,.005,brass,9,5);c.ball(q[0],q[1],q[2]+.004,.006,.006,.004,shade(0x8e2d29,1.2,.3),7,4);
 // White collar
 if(!['oda_vey','wahrsagerin'].includes(p.id))c.grid(3,22,(j,i,u)=>{const a=u*tau,r=[.05,.0535,.063,.077][j],y=[1.5,1.54,1.541,1.514][j];return [r*sin(a),y-.02*max(0,cos(a)),r*cos(a),[.6,.95,1.05,.9][j]]},silk,true,true);
 return at;
}

export function basket(c,b,washing){
 c.bind(b.sides[1].hand);
 const x=.232,z=.05,cane=leather(0x8a6238),dark=leather(0x5b3c22);
 c.grid(6,24,(j,i,u)=>{const a=u*tau,h=j/6,r=mix(.098,.142,h**.7)+(i%2^j%2?.0035:-.0015);return [x+r*sin(a),.6+.118*h,z+r*.74*cos(a),(i%2^j%2?1.12:.66)*(j?1:.6)]},cane);
 c.grid(1,14,(j,i,u)=>[x+.13*j*sin(u*tau),.697,z+.096*j*cos(u*tau),.4],dark,true,true);
 for(const e of [0,1])c.pipe(Array.from({length:19},(_,i)=>{const a=i/18*tau;return [x+.145*sin(a),.718+.006*sin(a*12+e*PI),z+.108*cos(a)+.004*cos(a*12+e*PI)]}),.0062,e?cane:dark,4,false);
 c.pipe(Array.from({length:15},(_,i)=>{const a=PI*i/14;return [x+.138*cos(a),.715+.135*sin(a),z-.03*sin(a)]}),.0075,cane,6);
 if(washing){washing(x,z);return}
 const leaf=cloth(0x3f5636),leaf2=cloth(0x5a6c42),tones=[0xb8434a,0x8a2a3e,0xe9d9a8,0xa8659f,0xe6a58c,0xc94f4b,0xd9b04a,0xb8434a,0xe9d9a8,0x8f5fa0,0xc94f4b];
 for(let i=0;i<14;i++){const a=i*2.4,r=.045+.085*sqrt(i/14),X=x+r*sin(a),Z=z+r*.76*cos(a),y=.725+.02*sin(i*3);
  c.quad([x+r*.4*sin(a),.71,z+r*.3*cos(a)],[X+.02*cos(a),y,Z-.02*sin(a)],[x+(r+.055)*sin(a),y+.012,z+(r+.05)*.76*cos(a),1.2],[X-.02*cos(a),y,Z+.02*sin(a)],i%2?leaf:leaf2);
  c.quad([x+r*.4*sin(a),.71,z+r*.3*cos(a)],[X-.02*cos(a),y,Z+.02*sin(a)],[x+(r+.055)*sin(a),y+.012,z+(r+.05)*.76*cos(a),1.2],[X+.02*cos(a),y,Z-.02*sin(a)],shade(leaf,.6))}
 tones.forEach((t,i)=>{const a=i*2.4+.8,r=i?.03+.075*sqrt(i/11):0,X=x+r*sin(a),Z=z+r*.74*cos(a),y=.752+.028*(1-r/.11)+.008*sin(i*5),flower=cloth(t);
  // Three rings of petals, opening towards the outside.
  for(let k=0;k<2;k++)for(let n=0;n<5;n++){const e=n*tau/5+k*.6+i,R=k?.012:.021,q=[X+R*sin(e),y+(k?.012:0),Z+R*cos(e)];c.ball(...q,.0125,.0065,.0125,shade(flower,k?1.12:.78),4,2)}
  c.ball(X,y+.016,Z,.0065,.006,.0065,i%3===2?cloth(0xd9a63a):shade(flower,.6),5,2)});
}

export function outfit(c,p,b){
 p.outer=p.oilskin?shade(p.coat,1,.46,.04,1):p.cap?tweed(p.coat):cloth(p.coat);p.edge=cloth(p.accent);p.breeches=cloth(p.pants);p.warden=p.id==='holt';
 // The detective has clothes of his own, see cast-hero.js.
 if(p.hero){dressHero(c,p,b);return}
 const g=form(p);
 torso(c,p,b,g);
 // Those of case 2 rest their arms in their own way, see parish().
 const own='crane' in p;
 for(const l of b.sides){if(!p.bell)(p.cut==='night'?barefoot:boots)(c,p,l,l.s,l.s*.096);if(!own)sleeve(c,p,b,l)}
 if(p.bell||['night','cassock','habit'].includes(p.cut));else if(p.lady&&!p.strides)gown(c,p,b);else{trousers(c,p,b);skirt(c,p,b,g)}
 neckwear(c,p,b,g);
 if(p.cut==='great'&&!p.dock)great(c,p,b,g);
 if(p.cut==='tunic'){tunic(c,p,b,g);epaulettes(c,p,b,p.edge);belt(c,p,b,g)}
 if(p.id==='price'){
  c.bind(b.chest);
  strap(c,g,[[1.3,1.49,.015],[.7,1.42,.016],[0,1.28,.017],[-.7,1.14,.017],[-1.3,1.04,.016]],umber,.012,.003,20);strap(c,g,[[1.3,1.49,.015],[2.2,1.41,.016],[3.2,1.25,.017],[4.1,1.12,.017],[5,1.04,.016]],umber,.01,.003,20);
  // Bull's-eye lamp on the belt.
  c.bind(b.waist);const q=g.at(.75,1.0,.045);c.body([[.945,.03,.03],[.95,.034,.034],[1.012,.034,.034],[1.02,.024,.024],[1.034,.016,.016],[1.04,.006,.006]].map(r=>[...r,q[2],q[0]]),leather(0x26221f),12);
  c.ball(q[0]+.012,.982,q[2]+.03,.018,.018,.009,bulb(0xffb45a,1.6),10,6);c.pipe(Array.from({length:13},(_,i)=>[q[0]+.012+.02*sin(i*PI/6),.982+.02*cos(i*PI/6),q[2]+.031]),.0028,brass,5,false);
 }
 if(p.warden){holtGear(c,p,b,g);belt(c,p,b,g)}
 if(p.id==='halloway'){
  c.bind(b.chest);for(let j=0;j<5;j++)button(c,g,0,1.03+j*.052,.0068,brass,.006);
  c.pipe([[.02,1.16],[.2,1.115],[.42,1.108],[.62,1.135]].map(([a,y])=>g.at(a,y,.011)),.002,gilt,5);
  for(const s of [-1,1])strap(c,g,[[s*.4,1.135,.01],[s*.9,1.14,.01]],p.edge,.004,.003,6);
 }
 if(p.id==='marlowe'){c.bind(b.chest);star(c,g,.95,1.33,.013,.02)}
 if(p.id==='elias')blanket(c,p,b,g);
 if(p.id==='greta')shawl(c,p,b,g);
 if(p.id==='pip'||p.id==='pimm'){c.bind(b.chest);strap(c,g,[[1.3,1.48,.014],[.5,1.38,.015],[-.4,1.18,.015],[-1.3,1.03,.015]],nut,.02,.003,16);c.block(-.19,.94,.06,.07,.15,.17,nut);c.block(-.224,.965,.06,.012,.1,.176,ochre)}
 if(!p.armed)accessories(c,p,b);
 if(own)(p.dock?harbour:parish)(c,p,b,g);
}
function blanket(c,p,b,g){
 // The blanket the constables threw over his shoulders.
 const wool=tweed(0x7a6548);c.bind(b.chest);
 c.grid(7,34,(j,i,u)=>{const a=.35+u*(tau-.7),h=j/7,s=abs(sin(a)),w=(sin(a*8)+.5*sin(a*13))*.006*h;return [sin(a)*(mix(.075,.285,ramp(0,.5,h))+w),mix(1.525,1.05,h)+.02*(1-h)*s,mix(.07,.17+.02*h,ramp(0,.5,h))*cos(a)-.012+w,.9+w*30,b.sides[sin(a)<0?0:1].arm.index,.5*ramp(.4,1,h)*s**3]},j=>j===6?shade(wool,.6):wool,false,false);
}

function accessories(c,p,b){
 const page=cloth(0xc9b48c),left=b.sides[1];
 if(p.id==='marlowe'||p.id==='pimm'){
  // The inspector's file, or the archivist's ledger.
  c.bind(left.hand);
  const m=p.id==='marlowe',x=.232,y=.91,z=-.041,cover=m?leather(0x6a3a26):leather(0x4c2420),w=m?.178:.159;
  c.block(x,y,z,w,.229,.028,page);
  for(let j=0;j<2;j++)c.block(x,y,z+(2*j-1)*.018,w+.009,.24,.007,cover);
  c.pipe([[x-w*.5,y-.119,z],[x-w*.5,y+.119,z]],.021,cover,8);
  for(const e of [-1,1])for(const q of [-1,1])c.block(x+e*w*.46,y+q*.11,z+.022,.02,.022,.004,brass);
  c.block(x+.004,y+.045,z+.0225,.085,.05,.002,page);for(let j=-1;j<2;j++)c.block(x+.004,y+.045+j*.012,z+.0242,.06-.012*abs(j),.002,.001,ink);
  c.pipe([[x+w*.52,y,z-.022],[x+w*.53,y,z],[x+w*.5,y,z+.024],[x,y-.02,z+.024],[x-w*.5,y,z+.02]],.0024,cloth(0x8e2d29),4);
 }else if(p.id==='greta')basket(c,b);
 else if(p.id==='pip'){
  c.bind(left.hand);const x=.227,z=.049;c.pipe([[x,.691,z],[x,.998,z]],.03,page,12);c.pipe([[x,.8,z],[x,.822,z]],.0312,cordDark,12);for(let j=0;j<4;j++)c.pipe([[x,.914+j*.013,z],[x,.918+j*.013,z]],.0306,ink,10,false);
 }
}

// ---- Case 2 ----------------------------------------------------------------
// An arm that holds something is cut straight like all others, bent once to
// where it rests, and then belongs to the chest. `live` is the share of the
// rig's hand that still moves it, so a gesture in `talks` stirs it a little.
export function settle(c,p,l,from,{to,fingers,roll=0,pole=[1,-.73,-.5]},live=.25,guide=l.hand){
 const s=l.s,S=vec(s*(p.lady?.184:.212),1.441,0),A=.298,B=.304,d=vec(...to).sub(S),D=min(d.length(),A+B-.002),low=vec(0,-1,0);d.normalize();
 const u=vec(s*pole[0],pole[1],pole[2]);u.addScaledVector(d,-u.dot(d)).normalize();
 const t=(A*A+D*D-B*B)/(2*D),h=d.clone().multiplyScalar(t).addScaledVector(u,sqrt(max(0,A*A-t*t))).normalize(),k=d.clone().multiplyScalar(D).addScaledVector(h,-A).normalize();
 const q=()=>new Quaternion(),aq=q().setFromUnitVectors(low,h),bq=q().setFromUnitVectors(h,k).multiply(aq),hq=q().setFromUnitVectors(low,vec(...fingers).normalize()).multiply(q().setFromAxisAngle(low,s*roll));
 const E=S.clone().addScaledVector(h,A),H=vec(0,-B,.015).applyQuaternion(bq).add(E),x=s*.232;
 const turn=pronation(bq,hq);bq.multiply(q().setFromAxisAngle(vec(0,1,0),turn));
 const moves=new Map([[l.arm.index,[aq,vec(x,1.441,0),S]],[l.elbow.index,[bq,vec(x,1.143,0),E]],[l.hand.index,[hq,vec(x,.839,.015),H]]]);
 const v=vec(),o=vec(),sum=vec();
 for(let i=from;i<c.pos.length/3;i++){
  o.fromArray(c.pos,i*3);sum.set(0,0,0);let reach=0;
  for(let n=0;n<3;n++){const w=c.weights[i*4+n];if(!w)continue;const bone=c.skin[i*4+n],m=moves.get(bone);v.copy(o);
   if(m)v.sub(m[1]).applyQuaternion(m[0]).add(m[2]);sum.addScaledVector(v,w);
   reach+=w*(bone===l.hand.index?1:bone===l.elbow.index?.5+.5*clamp((1.143-o.y)/.304):bone===l.arm.index?.5*clamp((1.441-o.y)/.298):0)}
  sum.toArray(c.pos,i*3);const share=live*reach**1.5;
  c.skin.splice(i*4,4,c.home,guide.index,0,0);c.weights.splice(i*4,4,1-share,share,0,0);
 }
 return H;
}
// Skin between cuff and fist, for wrists that bend.
// Only the detective's mitts need one of their own, hand() brings its wrist along.
export function wrist(c,p,l){if(!p.hero)return;const x=l.s*.232;c.bind(l.elbow);c.body([[.835,.017,.02,.015,x],[.86,.0215,.0245,.01,x],[.885,.025,.0265,.004,x],[.91,.027,.028,0,x]],flesh(p,.86),9,null,false)}
// Moves everything sewn since `from` to its place: turned about the origin, then shifted.
export function place(c,from,[x,y,z],[rx,ry,rz]=[0,0,0]){
 const q=new Quaternion().setFromAxisAngle(vec(0,1,0),ry).multiply(new Quaternion().setFromAxisAngle(vec(1,0,0),rx)).multiply(new Quaternion().setFromAxisAngle(vec(0,0,1),rz)),v=vec();
 for(let i=from;i<c.pos.length/3;i++)v.fromArray(c.pos,i*3).applyQuaternion(q).add(vec(x,y,z)).toArray(c.pos,i*3);
 for(let i=from;i<c.pos.length/3;i++)if(c.slim[i*4+3])v.fromArray(c.slim,i*4).applyQuaternion(q).toArray(c.slim,i*4);
}
export const count=c=>c.pos.length/3;
// Mud, damp and wear: how(x,y,z) gives [strength 0..1, colour].
export function soil(c,from,how){
 for(let i=from;i<count(c);i++){const [k,t]=how(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]);if(k>0){const a=[t.r,t.g,t.b];for(let n=0;n<3;n++)c.colors[i*3+n]=mix(c.colors[i*3+n],a[n],clamp(k))}}
}
export const grain=(x,y,z)=>.5+.25*sin(x*61+sin(y*47)*2.1+z*23)+.25*sin(y*83+sin(z*59+x*31)*1.7);
// Woven stripes need hard edges, so every cell of the cloth has its own colour.
function checked(c,m,n,at,tone,flip=false){
 const P=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>at(j,i/n)));
 c.weld=true;for(let j=1;j<=m;j++)for(let i=0;i<n;i++)c.quad(P[j-1][i],P[j-1][i+1],P[j][i+1],P[j][i],tone(j,i),flip);c.weld=false;
}
const plaidTones=[0x33251f,0x3f4329,0x4a2c25,0x6b5f42].map(t=>tweed(t));
const plaid=(j,i)=>{const a=[0,1,1,0,2,0,1,3,1,0,2,0][i%12],b=[0,1,0,2,0,1,3,1,0,2][j%10],A=plaidTones[a],B=plaidTones[b];return {...A,r:(A.r+B.r)*.5,g:(A.g+B.g)*.5,b:(A.b+B.b)*.5}};

// How cloth lies over neck, shoulder and upper arm, row by row down to the hip:
// height and reach at the side, height, depth in front and depth behind in the middle.
const lie=[[1.52,.071,1.494,.066,.068],[1.516,.124,1.474,.083,.09],[1.508,.183,1.447,.104,.111],[1.484,.23,1.41,.133,.13],[1.436,.256,1.36,.158,.142],[1.362,.272,1.3,.171,.15],[1.27,.284,1.23,.17,.156],[1.15,.296,1.14,.164,.162],[1.0,.308,1.0,.168,.172],[.8,.322,.8,.19,.196],[.6,.334,.6,.208,.216],[.4,.344,.4,.222,.232]];
export function over(p,t,a,o=0){
 const i=min(lie.length-2,Math.floor(max(0,t))),r=t-i,A=lie[i],B=lie[i+1],q=A.map((v,k)=>mix(v,B[k],r)),s=sin(a),k=cos(a),wide=p.lady?0:.034*ramp(.8,3,t);
 return [s*(q[1]+wide+o),mix(q[2]+(k<0?.02*(1-ramp(1,4,t)):0),q[0],s*s),k*((k>0?q[3]:q[4])+o)];
}
// Long wool scarf: three rough turns and two tails.
export function muffler(c,p,b,g){
 const wool=tweed(p.scarf);c.bind(b.chest);
 for(let k=-1;k<3;k++)c.pipe(Array.from({length:19},(_,i)=>{const a=tau*i/18+k,r=k<0?.084-.016*max(0,-cos(a)):.066+.009*sin(k*2+.6)+.004*sin(a*3+k);return [r*1.12*sin(a),1.496+.0215*k-(k<0?.034*max(-.4,cos(a)):.024*max(0,cos(a)))+.006*sin(a+k*2),(r+.004)*cos(a)-.002,.0185+.0035*sin(a*4+k*2),.82+.2*sin(a*5+k)]}),.018,shade(wool,.84+.12*k),7,false);
 strap(c,g,[[.1,1.485,.02],[.16,1.43,.03],[.1,1.34,.034],[.13,1.22,.033]],wool,.022,.007,12);
 strap(c,g,[[-.1,1.48,.018],[-.04,1.43,.026],[-.02,1.36,.03],[-.05,1.29,.028]],shade(wool,.78),.016,.006,10);
 for(let i=0;i<7;i++){const q=g.at(.13+(i-3)*.055,1.222,.024),r=g.at(.13+(i-3)*.055+.03,1.222,.024),e=[(q[0]+r[0])/2+.002*sin(i*3),1.19,q[2]+.002];c.face(q,r,e,shade(wool,.7),true);c.face(q,r,e,shade(wool,.8))}
}
// Ivy's travelling coat: a cape collar over the shoulders and long open skirts.
function travelcoat(c,p,b,g){
 c.bind(b.chest);
 const cape=(j,u,o=0)=>{const h=j/7,a=.36+.1*h+u*(tau-.72-.2*h),s=abs(sin(a)),w=(sin(a*11+1)+.6*sin(a*17))*.0045*ramp(.4,1,h),q=over(p,h*(5.35+.5*max(0,-cos(a))),a,.004+.008*h+w+o);
  return [...q,(.94+w*30)*(j===0?.6:1),b.sides[sin(a)<0?0:1].arm.index,sin(a)<0?.45*ramp(.45,1,h)*s**3:0]};
 c.grid(7,36,(j,i,u)=>cape(j,u),j=>j>6?p.edge:p.outer,false,true);
 c.grid(4,26,(j,i,u)=>{const q=cape(j*7/4,u,-.013);q[3]*=.6;return q},lining,false,false);
 for(const e of [0,-.017])c.pipe(Array.from({length:e?25:37},(_,i)=>{const q=cape(7,i/(e?24:36),.001);return [q[0],q[1]-e*.9,q[2],e?.0016:.0042,1,q[4],q[5]]}),.003,shade(p.edge,e?.62:.95),e?3:4,false);
 longskirts(c,p,b,g);
}
// Coat skirts to the calf, buttoned at the waist and open below.
export function longskirts(c,p,b,g,open=.3){
 c.bind(b.waist);
 for(const s of [-1,1]){
  const at=(j,u,d=0)=>{const w=j/7,y=mix(1.085,.4,w),a=.05+open*w+u*(PI-.05-open*w+.02*(1-w)),f=w**.8,pleat=(sin(a*8+s*.9)+.6*sin(a*13+s))*w,k=1+.034*pleat;
   return [s*mix(.142,.31,f**.9)*k*sin(a)+s*d*sin(a),y+.01*pleat*w*w,mix(cos(a)>0?.118:.112,.262,f**.95)*k*cos(a)-.008+d*cos(a),1+.13*pleat-.12*(1-w),b.tails[0].index,.85*w]};
  c.grid(7,17,(j,i,u)=>at(j,u),p.outer,false,s>0);
  c.grid(7,7,(j,i,u)=>{const q=at(j,u*.55,-.007);q[3]*=.75;return q},lining,false,s<0);
  c.pipe(Array.from({length:18},(_,i)=>{const q=at(7,i/17);return [q[0],q[1],q[2],.0042,1,q[4],q[5]]}),.0042,shade(p.outer,.75),4,false);
  c.pipe(Array.from({length:8},(_,j)=>{const q=at(j,0);return [q[0],q[1],q[2],.0042,1,q[4],q[5]]}),.0042,shade(p.edge,.95),4,false);
  // Pocket flap
  c.grid(1,4,(j,i,u)=>{const q=at(1.55+j*.55,.2+.2*u,.006+.002*j);q[3]=j?1.1:.75;return q},p.edge,false,s>0);
 }
 strap(c,g,[[PI-.7,1.102,.012],[PI,1.099,.013],[PI+.7,1.102,.012]],p.edge,.012,.004,10);for(const s of [-1,1])button(c,g,PI+s*.45,1.1,.009,brass,.014);
}

// A priest's robe: closed to the throat, small covered buttons down to the hem.
function cassock(c,p,b,g){
 const wool=p.outer,edge=shade(p.edge,1.1),rows=[[1.075,.163,.121],[1.03,.169,.124],[.95,.181,.134],[.8,.199,.152],[.62,.217,.172],[.44,.236,.192],[.26,.254,.212],[.13,.268,.228],[.085,.272,.232]];
 c.bind(b.waist);
 const at=(j,a,o=0)=>{const [y,rx,rz]=rows[j],f=j/8,w=(sin(a*9+.35*j)+.55*sin(a*15-j*.3))*f**.9*(1-.55*exp(-((wrap(a)/.4)**2))),leg=b.sides[sin(a)<0?0:1].thigh.index,push=.5*f*(1-.5*f)*ramp(-.2,.9,cos(a))*abs(sin(a))**.5;
  return [(rx*(1+.034*w)+o)*sin(a),y+.005*w*f,(rz*(1+.05*w)+o)*cos(a)-.012*f,.98+.16*w-(j===8?.3:0),b.tails[0].index,min(.6*f,1-push),leg,push]};
 c.grid(8,36,(j,i,u)=>at(j,u*tau),wool,true,true);
 c.grid(1,20,(j,i,u)=>{const q=at(8,u*tau,-.02*j);q[1]+=.012*j;q[3]=.35;return q},lining,true,true);
 // The placket and its row of buttons, up to the collar.
 const y0=[.95,.8,.62,.44,.26,.13];c.pipe([0,...y0.keys()].map((_,i)=>{const q=at(min(8,i+1),.055,.001);return [...q.slice(0,3),.0022,1,...q.slice(4)]}),.0022,shade(wool,.55),3,false);
 for(let k=0;k<11;k++){const t=1+k*.62,j=Math.floor(t),A=at(j,0,.003),B=at(j+1,0,.003),r=t-j;c.body([[-.0052,.003,.003],[0,.0062,.0045],[.0052,.003,.003]].map(([y,rx,rz])=>[mix(A[1],B[1],r)+y,rx,rz,mix(A[2],B[2],r),0]),edge,6,q=>[...q.slice(0,4),b.tails[0].index,mix(A[5],B[5],r),b.sides[1].thigh.index,0])}
 c.bind(b.chest);strap(c,g,[[.055,1.49,.0022],[.055,1.3,.0022],[.055,1.08,.0022]],shade(wool,.55),.0012,.0018,10);
 for(let k=0;k<11;k++){const q=g.at(0,1.462-k*.0365,.004);c.ball(...q,.0062,.0052,.0045,edge,5,2)}
 // Broad sash with one hanging end, and the rosary he keeps counting.
 c.bind(b.waist);const sash=cloth(0x2f262b);
 c.grid(4,28,(j,i,u)=>{const a=u*tau,q=g.at(a,[1.035,1.045,1.066,1.088,1.098][j],[.004,.0125,.0105,.0125,.004][j]+.0015*sin(a*6+j));q.push([.6,1.1,.85,1.1,.7][j]);return q},sash);
 strip(c,[vec(-.075,1.065,.128),vec(-.088,.9,.15),vec(-.094,.72,.172),vec(-.092,.56,.19)],.034,sash,t=>.7+.4*t);
 for(let i=0;i<8;i++){const x=-.124+i*.009;c.face([x,.562,.19],[x+.009,.562,.191],[x+.0045,.525,.192,.8],shade(sash,.8),false)}
 const beads=Array.from({length:16},(_,i)=>{const t=i/15;return [.075+.036*sin(PI*2*t)*(1-.2*t)+.02*t,1.05-.2*sin(PI*t)-.02*t,.137+.035*sin(PI*t)]});
 c.pipe(beads,.0012,umber,3,false);for(const q of beads)c.ball(...q,.0066,.0066,.0066,leather(0x5a3420),4,2);
 const [X,Y,Z]=[.103,.845,.176];c.block(X,Y-.026,Z,.007,.052,.005,brass);c.block(X,Y-.018,Z,.03,.007,.005,brass);
 // The band collar with its white tab.
 c.bind(b.chest);
 c.grid(4,24,(j,i,u)=>{const a=u*tau,r=[.071,.0705,.068,.0665,.06][j],y=[1.488,1.51,1.542,1.547,1.53][j];return [r*sin(a),y-.014*max(0,cos(a)),(r-.002)*cos(a)+.002,[.7,1,1.1,1.2,.4][j]]},p.edge,true,true);
 c.grid(2,6,(j,i,u)=>{const a=(u-.5)*.62;return [.0705*sin(a),[1.503,1.518,1.533][j]-.014,.0715*cos(a)+.002,1.06-.1*abs(u-.5)]},silk,false,false);
}
// His old cloak, thrown back over both shoulders so that the hands stay free.
function cloak(c,p,b,g){
 const wool=cloth(0x3b2a27),dark=cloth(0x231a1c);c.bind(b.chest);
 const m=12,opening=[.3,.32,.36,.42,.52,.72,.98,1.18,1.26,1.26,1.25,1.25],back=[.3,.32,.37,.54,.85,1.3,1.75,2.02,2.03,1.9,1.75,1.65];
 const at=(j,u,o=0)=>{const h=j/m,t=h*10.9,i=min(10,Math.floor(t)),a0=mix(back[i],back[i+1],t-i),a=mix(a0,tau-mix(opening[i],opening[i+1],t-i),u),f=ramp(.15,.65,h),edge=1-ramp(0,.05,min(u,1-u)),calm=.2+.8*ramp(.05,.22,u);
  // Deep pipes of cloth: broad backs, narrow valleys. Room for both elbows. On the left it is pushed behind the arm with the candle.
  const w=(1-2*abs(sin(a*5.5+.5+.5*sin(h*3)))**.6)*.016*f*calm+(sin(a*17+h*2))*.004*f*calm,room=.036*exp(-(((a-1.2)/.75)**2+((t-4)/1.5)**2))+.08*exp(-(((a-4.3)/.75)**2+((t-6.4)/3)**2)),q=over(p,t,a,.012+w+o+room),side=b.sides[0].arm.index,mine=sin(a)<0&&h<.62;
  q[2]+=.03*edge*f-.018*ramp(.5,1,h);
  return [...q,(1+w*17)*(j===0?.6:1),mine?side:b.waist.index,mine?.55*ramp(.2,.42,h)*(1-ramp(.45,.62,h))*abs(sin(a))**3:.8*ramp(.42,1,h)]};
 c.grid(m,32,(j,i,u)=>at(j,u),wool,false,true);
 c.grid(m,32,(j,i,u)=>{const q=at(j,u,-.009);q[3]*=.8;return q},dark,false,false);
 for(const u of [0,1])c.pipe(Array.from({length:m+1},(_,j)=>{const q=at(j,u);return [q[0],q[1],q[2],.006,1,q[4],q[5]]}),.006,shade(wool,.8),5,false);
 c.pipe(Array.from({length:33},(_,i)=>{const q=at(m,i/32);return [q[0],q[1],q[2],.005,1,q[4],q[5]]}),.005,shade(wool,.7),4,false);
 // Turned-down collar and the clasp at the throat.
 c.grid(3,26,(j,i,u)=>{const a=.42+u*(tau-.84),r=[.074,.086,.1,.112][j],y=[1.548,1.556,1.535,1.498][j];return [r*1.08*sin(a),y-.014*max(0,cos(a)),r*cos(a)-.004,[.6,1.1,1,.9][j]]},shade(wool,1.12),false,true);
 const [A,B]=[at(1.15,1),at(1.15,0)];for(const q of [A,B])c.ball(q[0],q[1],q[2]+.006,.01,.01,.006,shade(bronze,.5),9,4);
 c.pipe(Array.from({length:9},(_,i)=>{const t=i/8;return [mix(A[0],B[0],t),A[1]-.022*sin(PI*t),A[2]+.008+.036*sin(PI*t)]}),.0026,bronze,4,false);
}
// A brass chamberstick with a burning stump. Its glow is painted on whoever holds it.
function candle(c,l){
 const x=l.s*.232,z=.015,wax=shade(0xe6d3a4,1.05,.5,0,0,.22),n=l.hand.index;c.bind(l.hand);
 c.body([[.795,.004,.004],[.801,.014,.014],[.812,.009,.009],[.85,.0095,.0095],[.878,.012,.012],[.884,.026,.026]].map(r=>[...r,z,x]),brass,10);
 c.body([[.884,.024,.024],[.886,.05,.05],[.895,.057,.057],[.899,.058,.058],[.897,.053,.053],[.89,.045,.045],[.889,.012,.012]].map(r=>[...r,z,x]),j=>j===3?gilt:brass,13,null,false);
 c.body([[.889,.0165,.0165],[.906,.0175,.0175],[.91,.02,.02],[.911,.0145,.0145]].map(r=>[...r,z,x]),brass,12);
 c.body([[.905,.0145,.0145,z,x,.8],[.95,.0142,.0142,z,x,.95],[.978,.0138,.0138,z,x,1.25],[.986,.0125,.0125,z,x,1.7],[.982,.004,.004,z,x,1.9]],wax,10,(q,s,k,j,i)=>{if(j===3)q[1]+=.004*sin(i*2.1);return q},false);
 for(const [a,h,len] of [[.6,.98,.034],[2.4,.984,.05],[4.3,.98,.026],[5.4,.975,.04]])c.pipe([[x+.0135*sin(a),h,z+.0135*cos(a),.0028],[x+.0155*sin(a),h-len*.6,z+.0155*cos(a),.0026],[x+.0155*sin(a),h-len,z+.0155*cos(a),.004]],.003,shade(wax,1.05),5);
 c.pipe([[x,.982,z],[x+.001,.996,z+.001]],.0014,ink,4);
 // The flame leans with him and trembles when he speaks.
 return ()=>{
  const from=count(c);
  c.body([[.99,.0025,.0025,z,x],[.997,.0075,.0075,z,x],[1.008,.0092,.0092,z,x],[1.022,.0066,.0066,z,x],[1.036,.003,.003,z+.001,x+.001],[1.046,.0006,.0006,z+.001,x+.002]],j=>j<1?bulb(0x5a78c8,1.4):j<3?bulb(0xffc766,7):bulb(0xff8a2c,5),9);
  return from;
 };
}

// Agnes' shawl: large checks, a deep point at the back, held shut with one hand.
function plaidshawl(c,p,b,g){
 c.bind(b.chest);
 const at=(j,u,o=0)=>{const h=j/16,a=.05+u*(tau-.1),k=cos(a),A=min(a,tau-a),front=1-ramp(.12,.95,A),back=max(0,-k)**2.4,w=(sin(a*7+h*2)+.7*sin(a*12.5-h))*.0065*ramp(.2,.8,h);
  const q=over(p,h*(mix(6.9,4.9,front)+2.4*back),a,.014+.03*h*sin(a)**2+w+o);q[2]-=k<0?.034*back**.5*exp(-(((h-.3)/.2)**2))-.014*back*h:0;return [...q,(.95+w*24)*(j===0?.6:1)]};
 checked(c,16,72,at,(j,i)=>plaid(j,i),true);
 const dark=shade(plaidTones[0],.55);
 c.grid(6,36,(j,i,u)=>{const q=at(j*16/6,u,j===6?-.001:-.018);q[3]*=.8;return q},dark,false,false);
 for(let i=0;i<64;i++){const u=i/64,q=at(16,u),r=at(16,u+.0135),e=[(q[0]+r[0])/2*1.01,(q[1]+r[1])/2-.034-.006*sin(i*5),(q[2]+r[2])/2*1.01,.8];c.face(q,r,e,plaidTones[i%4===3?3:0],true);if(i%2)c.face(q,r,e,dark)}
 for(const e of [0,1])c.pipe(Array.from({length:9},(_,i)=>{const q=at(i*2,e);return [q[0],q[1],q[2],.006]}),.006,plaidTones[e?0:2],5,false);
}
// The two ends that hang from her hand.
function shawlends(c,[X,Y,Z]){
 for(const [dx,len,turn,k] of [[-.03,.2,-.25,0],[.028,.25,.18,3]]){
  const at=(j,u,o=0)=>{const h=j/7,w=mix(.014,.05,ramp(0,.8,h)),v=(u-.5)*2;return [X+dx*(.3+h)+turn*.1*h+v*w,Y-.015-len*h,Z+.004-.012*h+.008*sin(v*3+k)*h+o,.95+.18*sin(v*3+k)*h]};
  checked(c,7,6,at,(j,i)=>plaid(j+k,i+k+2),true);c.grid(3,2,(j,i,u)=>{const q=at(j*7/3,u,-.005);q[3]=.6;return q},plaidTones[0],false,false);
  for(let i=0;i<6;i++){const q=at(7,i/6),r=at(7,(i+1)/6);c.face(q,r,[(q[0]+r[0])/2,q[1]-.03,q[2],.8],plaidTones[i%3?0:3],true)}
 }
}
// A worn prayer book with a ribbon, lying against her.
function prayerbook(c,at,turn){
 const from=count(c),cover=leather(0x4b2a22),page=cloth(0xd2c39c);
 c.block(0,0,0,.118,.166,.026,page);for(const s of [-1,1])c.block(-.002,0,s*.0155,.128,.178,.005,cover);
 c.pipe([[-.063,-.089,0],[-.063,.089,0]],.0175,cover,8);for(const y of [-.05,0,.05])c.pipe([[-.064,y-.004,0],[-.064,y+.004,0]],.0195,shade(cover,.7),8,false);
 for(const y of [-1,1])c.block(.052,y*.079,.0165,.022,.02,.006,brass);c.block(0,.018,.019,.009,.06,.002,gilt);c.block(0,.028,.019,.034,.009,.002,gilt);
 strip(c,[vec(.018,-.08,.004),vec(.022,-.11,.008),vec(.016,-.135,.006)],.005,cloth(0x7a2a2a));place(c,from,at,turn);
}
// High ruffled collar with a jet brooch.
function widow(c,p,b,g){
 c.bind(b.chest);
 for(let k=0;k<2;k++)c.grid(2,60,(j,i,u)=>{const a=u*tau,w=sin(a*13+k)*.0024*j;return [(.0545+[.0,.007,.014][j]+w)*sin(a),1.528+.02*k+[0,.012,.006][j]-.02*max(0,cos(a)),(.055+[0,.007,.014][j]+w)*cos(a)+.006+.006*k,[.55,1,1.05][j]+w*55]},silk);
 c.grid(2,22,(j,i,u)=>{const a=u*tau;return [(.0575-.002*j)*sin(a),1.5+.018*j-.02*max(0,cos(a)),(.058-.002*j)*cos(a)+.004,.7+.12*j]},p.edge,true,true);
 const z=g.at(0,1.497,.012)[2];c.ball(0,1.499,z,.0125,.015,.005,gilt,10,5);c.ball(0,1.499,z+.0035,.0088,.011,.004,shade(0x1c2a30,1,.2,.2),8,4);
}

// Hester's nightgown, one gathered piece from the shoulders to the ankles.
function nightgown(c,p,b,g){
 const linen=cloth(p.coat),frill=shade(linen,1.12),thread=cloth(0x55676b);
 // Bare shoulders and collarbones first.
 c.bind(b.chest);
 c.grid(7,34,(j,i,u)=>{const a=u*tau,y=mix(1.39,1.553,j/7),q=g.at(a,y,-.002-.024*ramp(1.505,1.553,y)),d=abs(q[0]),bone=max(0,cos(a))*(.0055*exp(-(((y-1.478-.09*d)/.0075)**2))*ramp(.012,.03,d)*(1-ramp(.1,.14,d))-.004*exp(-(((y-1.497-.05*d)/.009)**2))*ramp(.01,.04,d));
  q[2]+=bone;q.push(1+bone*26-.08*ramp(1.5,1.55,y));return q},flesh(p,.84));
 const neck=a=>{const k=cos(a);return mix(1.482,k>0?1.434:1.462,abs(k)**(k>0?1.3:1.6))};
 const rows=[[.13,.288,.25],[.142,.289,.251],[.2,.283,.245],[.32,.27,.23],[.46,.254,.212],[.6,.238,.194],[.74,.222,.178],[.88,.206,.164],[1.0,.19,.15],[1.1,.172,.139],[1.17,.162,.134],[1.205,.156,.131]],m=rows.length+5;
 const at=(j,a,o=0)=>{
  const k=cos(a),s=sin(a);let y,x,z,w,f;
  if(j<rows.length){const [Y,rx,rz]=rows[j];f=1-j/rows.length;w=(sin(a*13+.25*j)+.6*sin(a*21-j*.35)+.5*sin(a*5+1))*.5;y=Y+.006*w*f;const q=.02+.075*f;x=(rx*(1+q*w)+o)*s;z=(rz*(1+q*1.25*w)+o)*k-.012*f;w*=.17+.15*f}
  else{const t=(j-rows.length+1)/6;y=mix(1.205,neck(a),t);f=0;const q=g.at(a,y,.0085+.004*sin(PI*t)+o+.0032*sin(a*30)*(1-.4*t));w=.11*sin(a*30)*(1-.3*t);x=q[0]*1.0;z=q[2]}
  const low=y<1.1;return [x,y,z,1+w-(j===0?.3:0),low?b.tails[0].index:b.chest.index,low?.95*f*ramp(1.1,1.0,y):ramp(1.1,1.2,y)]};
 c.bind(b.waist);c.grid(m,54,(j,i,u)=>at(j,u*tau),linen);
 c.grid(1,24,(j,i,u)=>{const q=at(0,u*tau,-.03*j);q[1]+=.01*j;q[3]=.4;return q},linen,true,true);
 // Ribbon under the bust, frill and drawn thread at the neck.
 c.bind(b.chest);c.grid(2,40,(j,i,u)=>{const q=at(rows.length-1,u*tau,.0045);q[1]+=(j-1)*.008;q[3]=[.8,1.1,.8][j];q[4]=q[5]=0;return q.slice(0,4)},thread);
 for(const [dx,l] of [[-.012,.13],[.016,.17]])strip(c,[vec(dx*.3,1.205,.146),vec(dx,1.205-l*.5,.156),vec(dx*2,1.205-l,.156)],.007,thread);
 for(const s of [-1,1])c.pipe([[0,1.206,.148],[s*.022,1.22,.151],[s*.03,1.207,.149],[0,1.204,.149]],.0035,thread,4);
 c.grid(2,64,(j,i,u)=>{const a=u*tau,q=at(m,a,[.002,.011,.015][j]+(i%2?.004:-.003)*j);q[1]+=[-.004,.013,.02][j];return [q[0],q[1],q[2],[.7,1.05,1.1][j]-(i%2?0:.2)]},frill,true,true===false);
 c.grid(2,64,(j,i,u)=>{const a=u*tau,q=at(m,a,[.0,.008,.012][j]+(i%2?.004:-.003)*j);q[1]+=[-.004,.013,.02][j];return [q[0],q[1],q[2],.6]},frill,true,true);
 c.pipe(Array.from({length:41},(_,i)=>{const q=at(m,i/40*tau,.006);return [q[0],q[1]-.008,q[2]]}),.0022,thread,3,false);
}
// A gathered puff at the shoulder, a frill at the elbow, and the bare arm.
function nightsleeve(c,p,b,l){
 const s=l.s,x=s*.232,linen=cloth(p.coat),skin=flesh(p,.86);
 c.bind(l.arm);if(!p.wrapped){
 const rows=[[1.497,.001,.001],[1.495,.03,.034],[1.48,.052,.056],[1.45,.064,.07],[1.405,.071,.079],[1.355,.07,.077],[1.3,.063,.069],[1.25,.057,.062],[1.215,.05,.054],[1.2,.052,.056],[1.17,.066,.07],[1.155,.068,.073]];
 const at=(j,a,o=0)=>{const [y,rx,rz]=rows[j],w=(sin(a*9+j*.4)+.6*sin(a*14+s))*(j<2?0:j<9?.0028:.005);return [x-(j<5?s*(5-j)*.0078:0)+(rx*.9+w+o)*sin(a),y+(j>9?.004*sin(a*9):0),(rz*.9+w+o)*cos(a),1+w*40-(j===8?.25:0),b.chest.index,j<6?[.95,.85,.68,.48,.27,.1][j]:0,l.elbow.index,j>6?.5*(1-ramp(1.13,1.24,y)):0]};
 c.grid(11,20,(j,i,u)=>at(j,u*tau),linen,true,true);
 c.grid(1,14,(j,i,u)=>{const q=at(11-j,u*tau,-.008);q[3]=.55;return q},linen);
 c.pipe(Array.from({length:15},(_,i)=>at(8,i/14*tau,.002).slice(0,3)),.0035,cloth(0x55676b),4,false)}
 // Upper arm, elbow, forearm, wrist
 const arm=[[1.24,.0385,.041],[1.2,.037,.0395],[1.16,.036,.039],[1.13,.0365,.039],[1.09,.0372,.0375],[1.04,.0365,.036],[.98,.0325,.032],[.92,.027,.027],[.88,.0232,.0245],[.85,.021,.024]];
 c.grid(arm.length-1,12,(j,i,u)=>{const a=u*tau,[y,rx,rz]=arm[j];return [x+rx*sin(a),y,rz*cos(a)+(y<.9?.012:.004)*ramp(1.05,.85,y),1-.1*exp(-(((y-1.145)/.02)**2))*max(0,-cos(a)),l.elbow.index,1-ramp(1.09,1.19,y)]},skin,true,true);
 hand(c,p,l,s,x);
}
export function barefoot(c,p,l,s,x){
 const skin=flesh(p,.86),rose={...skin,g:skin.g*.88,b:skin.b*.86},grime=shade(0x4a3f36,.7,.9,0,4);
 c.bind(l.knee);c.body([[.075,.0305,.036,-.004,x],[.1,.033,.0385,-.004,x],[.13,.0285,.034,-.006,x],[.18,.03,.036,-.008,x],[.25,.042,.047,-.012,x],[.32,.048,.054,-.014,x]],skin,12);
 for(const e of [-1,1])c.ball(x+e*.0315,.1,-.002,.008,.011,.011,shade(skin,1.02),7,4);
 c.bind(l.foot);
 // Heel to ball, then five toes.
 const foot=[[-.052,.012,.018,.02],[-.047,.024,.024,.026],[-.03,.0305,.034,.036],[.0,.031,.042,.046],[.035,.0315,.033,.036],[.07,.036,.0245,.027],[.1,.0405,.019,.021],[.125,.039,.0145,.016],[.138,.034,.011,.012]];
 c.grid(foot.length-1,14,(j,i,u)=>{const [z,w,h,y]=foot[j],a=u*tau,k=cos(a),in_=-s*.006*ramp(.0,.1,z);return [x+in_+w*sin(a)*(k<0?.93:1),max(.003,y+h*k*(k<0?.9:1)),z+.012,(.95+.06*k)-(y+h*k<.012?.25:0)]},skin,true,true);
 for(let i=0;i<5;i++){const t=i/4,X=x-s*(.0255-.0152*i)-s*.004,r=[.0125,.0088,.0083,.0078,.0072][i],z=.15-.0065*i-(i>2?.006*(i-2):0)-(i===0?.001:0);
  c.pipe([[X+s*.001*i,.0145,z-.022,r],[X,.0135,z-.004,r*.98],[X-s*.001,.0105,z+.014,r*.95],[X-s*.001,.0085,z+.022,r*.45]],r,i?skin:rose,7);
  c.ball(X-s*.001,.0105+r*.62,z+.0165,r*.6,r*.22,r*.55,shade(0xd9b9a4,.95,.4),6,3)}
 soil(c,count(c)-1,()=>[0,grime]);
}
// The blanket they put round her when she wakes, held together from inside.
function wrapcloth(c,p,b,g){
 const wool=tweed(p.scarf),dark=shade(wool,.5);c.bind(b.chest);
 const at=(j,u,o=0)=>{const h=j/11,open=.05+.62*(1-ramp(.02,.3,h))+.16*ramp(.55,1,h),a=open+u*(tau-2*open),k=cos(a),w=((1-2*abs(sin(a*4.5+.8))**.7)*.012+sin(a*11+h*3)*.005)*ramp(.15,.7,h);
  return [...over(p,.35+h*9.2,a,.012+.02*h+w+o),(1+w*17)*(j===0?.65:1),b.waist.index,.75*ramp(.5,1,h)]};
 c.grid(11,40,(j,i,u)=>at(j,u),j=>j===9?shade(wool,.55):j===10?shade(wool,1.2):wool,false,true);
 c.grid(6,24,(j,i,u)=>{const q=at(j*11/6,u,-.02);q[3]*=.8;return q},dark,false,false);
 // A thick folded edge round the neck, and both front edges.
 c.pipe(Array.from({length:23},(_,i)=>{const u=i/22,q=at(.7,u,.006);return [q[0],q[1]+.012,q[2],.017+.003*sin(i*1.7),.9+.12*sin(i*2.3)]}),.017,shade(wool,1.05),6);
 for(const e of [0,1])c.pipe(Array.from({length:12},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.008,1,q[4],q[5]]}),.008,shade(wool,.9),5,false);
}

// Moll's spade: ash shaft, socket, and a blade that has been in clay all week.
function spade(c,l){
 const x=l.s*.232,z=.015,Y=.839,ash=leather(0x6d4a30),steel=shade(0x6f8391,1,.42,.5,1),clay=cloth(0x5b4630);c.bind(l.hand);
 const shaft=[[-.235,.0135],[-.1,.0145],[.1,.0148],[.3,.0152],[.47,.0165],[.5,.018]];
 c.body(shaft.map(([h,r],i)=>[Y+h,r,r,z+.004*sin(i*1.3),x+.002*sin(i*2),.92+.1*(i%2)]),ash,8);
 // D-shaped grip
 c.pipe([[x-.0,Y-.235,z],[x-.028,Y-.262,z],[x-.046,Y-.3,z],[x-.046,Y-.334,z]],.0085,ash,6);c.pipe([[x,Y-.235,z],[x+.028,Y-.262,z],[x+.046,Y-.3,z],[x+.046,Y-.334,z]],.0085,ash,6);
 c.pipe([[x-.056,Y-.334,z],[x+.056,Y-.334,z]],.0125,shade(ash,.8),8);
 c.body([[Y+.41,.0195,.0195,z,x],[Y+.5,.0215,.0205,z,x],[Y+.56,.026,.014,z,x],[Y+.6,.012,.006,z,x]],shade(steel,.7),8);
 for(const h of [.43,.47])c.ball(x,Y+h,z+.02,.005,.005,.004,iron,5,3);
 // The blade: dished, rolled treads, worn to a round point.
 const at=(j,u,o)=>{const t=j/7,v=2*u-1,w=[.092,.095,.094,.092,.088,.078,.056,.018][j],y=[0,.02,.07,.125,.18,.23,.265,.283][j]*1.05-.02*(j===7?0:abs(v)**3*(t>.6?1.6:0));return [x+v*w,Y+.505+y,z-.02*v*v+.016*(1-t)-.03*t*t+o]};
 const dirt=(j,u)=>clamp(ramp(.3,1,j/7)*1.1*(.45+grain(u*1.3,j*.13,.2))-.1);
 const tone=k=>(j,i,u)=>{const d=dirt(j,u),a=shade(steel,k*(.8+.4*grain(u*2,j*.31,k)));return {...a,r:mix(a.r,clay.r*k,d),g:mix(a.g,clay.g*k,d),b:mix(a.b,clay.b*k,d),rough:mix(a.rough,.95,d),metal:mix(a.metal,0,d)}};
 c.grid(7,8,(j,i,u)=>at(j,u,.0028),tone(1),false,true);c.grid(7,8,(j,i,u)=>at(j,u,-.0028),tone(.85),false,false);
 c.pipe([...Array.from({length:8},(_,j)=>at(j,0,0)),...Array.from({length:8},(_,j)=>at(7-j,1,0))],.0036,shade(steel,1.25),4,false);
 for(const v of [0,1])c.pipe([at(0,v,0),at(0,v?.62:.38,0)],.007,shade(steel,.9),6);
}

// A labourer's neckcloth, wound twice, and the open shirt collar above it.
function neckcloth(c,p,b,g){
 const rag=cloth(p.scarf),linen=cloth(p.linen);
 for(let k=0;k<2;k++)c.pipe(Array.from({length:19},(_,i)=>{const a=tau*i/18+k*.7;const f=max(0,cos(a))**2;return [(.089+.006*k+.003*sin(a*4+k))*sin(a),mix(1.515,1.468,f)+.02*k+.004*sin(a*2+k),mix((.08+.006*k)*cos(a),g.at(0,1.468+.02*k,.008)[2],f),.0165+.003*sin(a*5+k),.85+.22*sin(a*6+k*2)]}),.016,shade(rag,.82+.16*k),7,false);
 const q=g.at(-.12,1.455,.024);c.ball(...q,.018,.0155,.014,rag,9,6);
 for(const [dx,l,w] of [[-.034,.075,.02],[.004,.105,.023]])strip(c,[vec(q[0],q[1],q[2]),vec(q[0]+dx*.6,q[1]-l*.5,q[2]+.006),vec(q[0]+dx,q[1]-l,q[2]+.004)],w,shade(rag,.92),t=>.55+.7*t-1.2*max(0,t-.82));
 for(const s of [-1,1])c.grid(2,7,(j,i,u)=>{const a=s*(.22+u*1.5),r=[.062,.072,.09][j];return [r*1.12*sin(a),[1.545,1.552,mix(1.5,1.53,u)][j]-.018*max(0,cos(a)),r*cos(a)+.002,[.65,1.1,.95][j]]},linen,false,s>0);
}
// Ash, clay and rain on hems and boots, each to his own ground.
const grounds={
 ivy:[0x2c241f,.34,.7],anselm:[0x6a635d,.36,.6],moll:[0x5a4730,.7,.95],agnes:[0x4a3d31,.36,.75],hester:[0x6d6256,.32,.75]
};
export function trail(c,p){
 const [tint,top,k]=grounds[p.dock||p.face||p.id]||[0x2d2a28,.36,.7],t=cloth(tint);
 soil(c,0,(x,y,z)=>[k*(1-ramp(0,top*(.55+.75*grain(x,y*.35,z)),y))*(.2+.9*ramp(.25,.8,grain(x*1.7,y*1.3,z*1.7))),t]);
}

function parish(c,p,b,g){
 const [right,left]=b.sides;c.home=b.chest.index;
 const arm=(l,pose,live,held)=>{const from=count(c);if(p.cut==='night')nightsleeve(c,p,b,l);else{sleeve(c,p,b,l);wrist(c,p,l)}const late=held?.(l);const at=settle(c,p,l,from,pose,live);return {from,late,at}};
 if(p.id==='ivy'){
  arm(left,{to:[.028,1.3,.215],fingers:[-.75,.62,-.1],roll:1.5,pole:[.55,-.73,-.6]},.22);sleeve(c,p,b,right);
  muffler(c,p,b,g);travelcoat(c,p,b,g);
 }else if(p.id==='anselm'){
  cassock(c,p,b,g);sleeve(c,p,b,right);
  let flame;arm(left,{to:[.155,1.2,.33],fingers:[0,-1,0],roll:.5,pole:[.5,-1,-.05]},.12,l=>{flame=candle(c,l);flame=flame()});
  // The flame itself also hangs on the coat tails and the jaw, so it is never still.
  for(let i=flame;i<count(c);i++){const k=ramp(1.29,1.35,c.pos[i*3+1]);c.skin.splice(i*4,4,b.chest.index,b.tails[1].index,b.jaw.index,0);c.weights.splice(i*4,4,1-.7*k,.5*k,.2*k,0)}
  cloak(c,p,b,g);
 }else if(p.id==='moll'){
  arm(right,{to:[-.135,1.27,.29],fingers:[.2,-.5,.84],roll:.2,pole:[1.4,-.73,-.35]},.16,l=>spade(c,l));sleeve(c,p,b,left);
  // Clay on cuffs and shoulder, where he wipes his hands and carries the spade.
  const clay=cloth(0x5c4630);soil(c,0,(x,y,z)=>[.55*exp(-(((y-.9)/.05)**2))*(x>.15?1:0)*ramp(.45,.8,grain(x*2,y,z*2))+.5*exp(-(((x+.2)/.07)**2+((y-1.47)/.06)**2))*ramp(.35,.8,grain(x*3,y*2,z*3)),clay]);
 }else if(p.id==='agnes'){
  widow(c,p,b,g);plaidshawl(c,p,b,g);
  const {at}=arm(right,{to:[-.012,1.325,.222],fingers:[.75,.5,.1],roll:1.45,pole:[.6,-.8,-.6]},.16);let from=count(c);c.bind(b.chest);shawlends(c,at.toArray());
  for(;from<count(c);from++){const w=.16*ramp(1.05,1.3,c.pos[from*3+1]);c.skin[from*4+1]=right.hand.index;c.weights[from*4]=1-w;c.weights[from*4+1]=w}
  arm(left,{to:[.065,1.17,.235],fingers:[-.95,.12,-.05],roll:1.5,pole:[.6,-.8,-.7]},.14);c.bind(b.chest);prayerbook(c,[.07,1.185,.2],[-.12,.12,.06]);
 }else{
  nightgown(c,p,b,g);
  if(p.wrapped){for(const l of b.sides)arm(l,{to:[l.s*.04,1.315+.024*l.s,.235],fingers:[-l.s*.62,.75,-.05],roll:1.45,pole:[.3,-1,-.1]},.12);wrapcloth(c,p,b,g)}
  else for(const l of b.sides)arm(l,{to:[l.s*(.325+.012*l.s),.945+.02*l.s,.21+.03*l.s],fingers:[l.s*.22,-.85,.5],roll:.95,pole:[.7,-.4,-1]},.4);
 }
 trail(c,p);
 if(p.id==='anselm')glow(c,[.155,1.37,.335]);
}
// Candlelight cannot be a lamp of its own, so it is painted: warm, and gone after two hand widths.
function glow(c,[x,y,z]){
 for(let i=0;i<count(c);i++){const d=Math.hypot(c.pos[i*3]-x,c.pos[i*3+1]-y,c.pos[i*3+2]-z),k=exp(-((d/.27)**2))*ramp(-.02,.12,c.pos[i*3+2]);if(k<.02||c.trim[i*4+3]>.1)continue;
  c.trim[i*4+3]+=.55*k;c.colors[i*3]*=1+.5*k;c.colors[i*3+1]*=1+.16*k;c.colors[i*3+2]*=1-.25*k}
}

function embroidery(c,x,y,z,r,front=true){
 const s=front?1:-1,n=[0,0,s];
 const pt=(a,f=1,d=0)=>[x+r*sin(a)*f,y+r*cos(a)*f,z+s*d];
 c.pipe(Array.from({length:19},(_,i)=>pt(i*tau/18)),r*.056,brass,4,false);
 for(let i=0;i<8;i++){
   let a=tau*i/8;c.face(pt(a-.074,1.03),pt(a,1.32),pt(a+.074,1.03),gilt,front);
 }
 for(let side of [-1,1]) c.braid(Array.from({length:7},(_,i)=>[x+(i-3)*r*.273,y+side*r*.406*sin(PI*i/6),z+s*r*.039]),r*.05,gilt,n);
 c.ball(x,y,z+s*.003,.22*r,.22*r,.11*r,gilt,8,4);
 c.ball(x,y,z+s*.006,.10*r,.12*r,.051*r,coal,6,3);
}

// A boot with a soft ankle, or a shoe under trousers that fall over it.
function boots(c,p,l,s,x){
 const thin=p.lady?.88:p.shoes?.95:1,black=p.uniform?leather(0x1b1a20):p.kid?leather(0x3d2c22):p.shoes?leather(0x241c1b):boot,sole=shade(black,.62);
 if(!p.shoes&&(!p.lady||p.strides)){
  c.bind(l.knee);
  // The shaft sags over the ankle, wider at the calf and higher in front.
  const shaft=[[.1,.05,.056,.002,.7],[.135,.0515,.06,0,.95],[.158,.049,.0565,-.001,.68],[.182,.0545,.0635,-.003,1],[.24,.0605,.0715,-.009,1.02],[.3,.066,.0765,-.012,1.06]];
  c.grid(5,10,(j,i,u)=>{const a=u*tau,[y,rx,rz,z,t]=shaft[j],k=cos(a);return [x+(rx+.002*sin(a*3+j*2))*sin(a),y+(j===5?.008*k:.005*sin(a*2+j)*(j<4?1:0)),rz*k+z,t]},black);
  c.grid(2,10,(j,i,u)=>{const a=u*tau,k=cos(a),r=[.0675,.0695,.0575][j];return [x+r*sin(a),[.29,.316,.313][j]+.008*k,r*1.13*k-.012,[.8,1.1,.4][j]]},j=>j?bootLight:umber);
 }
 c.bind(l.foot);
 c.body([[.0005,.012,.012,-.03,x],[0,.05*thin,.045,-.03,x],[.03,.052*thin,.05,-.029,x]],coal,10,null,false);
 // Drawn in at the waist of the foot, the ball wide, the toe a little inward.
 const last=(u,rx,front,back)=>{const a=u*tau,k=cos(a),e=max(0,k)**1.4;return [x+s*.005*e+(rx*thin-.0085*e)*sin(a),k>0?front*k:back*k]};
 const shoe=[[.0085,.004,.15,.05,.45],[.006,.055,.186,.07,.5],[.027,.0625,.196,.074,.75],[.037,.0635,.196,.074,1.15],[.041,.058,.187,.068,.6],[.064,.058,.183,.068,1],[.086,.0545,.15,.066,1],[.106,.0505,.105,.063,1],[.13,.049,.076,.06,.98],[.166,.0485,.058,.057,.8]];
 c.grid(shoe.length-1,12,(j,i,u)=>{const [y,rx,f,r,t]=shoe[j],[X,Z]=last(u,rx,f,r);return [X,y+(j<5&&Z>.1?.01*ramp(.12,.2,Z):0),Z,t]},j=>j<3?coal:j<5?sole:black);
}

export function props(c,p,b){
 if(p.lamp)carriagelamp(c,b);
 if(p.tool)tools[p.tool](c,p,b);
 if(!p.armed||p.tool)return;
 if(p.hero){heroCane(c,p,b);carriagelamp(c,b);return}
 const x=-.232,z=.015;
 c.bind(b.cane);
 const wood=leather(0x42281b),end=.113;
 c.body([[end,.009,.009,z,x],[end+.004,.014,.014,z,x],[end+.107,.015,.015,z,x],[.635,.021,.021,z,x],[.722,.022,.022,z,x],[.748,.019,.019,z,x],[.903,.019,.019,z,x]],(j)=>j<2?brass:j===2?bronze:j===3?wood:j===4?brass:umber,10);
 for(let j=0;j<6;j++)c.band(x,.753+.024*j,z,.021,.021,.005,ochre,7);
 c.body([[end,.025,.025,z,x],[end+.019,.038,.038,z,x],[end+.051,.043,.043,z,x],[.466,.033,.033,z,x],[.586,.025,.025,z,x],[.633,.023,.023,z,x]],wood,10);
 for(let j=0;j<3;j++)c.band(x,end+.044+.019*j,z,.045,.045,.007,bronze,10);
 c.ball(x,.904,z,.028,.031,.03,brass,8,4);
}
// Missing-lantern motif carried on the detective's own traveling lamp.
function carriagelamp(c,b){
 const z=.015;c.bind(b.lamp);
 const X=.232;
 const cage=leather(0x3b2920);
 const arc=Array.from({length:10},(_,i)=>[X+.075*cos(PI*i/9),.752+.096*sin(PI*i/9),z]);
 c.pipe(arc,.005,brass,6);
 for(let s of [-1,1])c.ball(X+.075*s,.746,z,.009,.015,.015,bronze,6,4);
 c.body([[.454,.059,.059,z,X],[.46,.079,.079,z,X],[.468,.089,.089,z,X],[.486,.082,.082,z,X],[.494,.069,.069,z,X],[.51,.075,.075,z,X]],j=>j%2?brass:cage,8);
 c.body([[.504,.061,.061,z,X],[.522,.071,.071,z,X],[.681,.071,.071,z,X],[.69,.062,.062,z,X]],j=>j===2?bulb(0xff991f,3.8):bulb(0xffbc53,6.6),8);
 for(let j=0;j<8;j++){
    const a=j*PI/4;
    let u=sin(a)*.075,w=cos(a)*.075;
    c.pipe([[X+u,.491,z+w,.008],[X+u,.511,z+w,.006],[X+u,.67,z+w,.005],[X+u,.694,z+w,.008]],.006,cage,4);
    c.ball(X+u,.685,z+w,.008,.01,.008,gilt,5,3);
    const v=a+PI/4;
    c.pipe([[X+u,.528,z+w],[X+.075*sin(v),.658,z+.075*cos(v)]],.0025,bronze,3,false);
 }
 c.body([[.678,.073,.073,z,X],[.695,.091,.091,z,X],[.702,.092,.092,z,X],[.719,.071,.071,z,X],[.742,.044,.044,z,X],[.754,.043,.043,z,X],[.765,.023,.023,z,X],[.783,.011,.011,z,X]],j=>[0,2,5,7].includes(j)?brass:cage,8);
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   c.ball(X+.048*sin(a),.735,z+.048*cos(a),.009,.006,.009,bulb(0xffa126,1.9),4,3);
 }
 c.ball(X,.78,z,.014,.014,.014,gilt,6,4);
}
