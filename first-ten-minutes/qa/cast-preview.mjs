import {build} from 'esbuild';
import {launch} from './browser.mjs';
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import './src/takes-page.js';import {createActor as person} from './src/cast.js';
import {createHound} from './src/hound.js';
const createActor=id=>id==='hound'?createHound():person(id);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1440,840);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.985;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1440/840,.04,46);
const key=new T.DirectionalLight(0xffdfb3,2.6);key.position.set(2.4,2.1,1.94);key.castShadow=true;
key.shadow.mapSize.set(1536,1536);key.shadow.camera.left=key.shadow.camera.bottom=-2.2;
key.shadow.camera.right=key.shadow.camera.top=2.2;key.shadow.bias=-.0002;key.shadow.normalBias=.003;
const rim=new T.DirectionalLight(0x9fcbff,4.2);rim.position.set(-1,1,-1.7);
scene.add(key,rim,new T.HemisphereLight(0xd0e7ff,0xa89073,.57));
const pm=new T.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.025).texture;
scene.environmentIntensity=.36;
scene.background=new T.Color(0x5c6773);
const ground=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:0x575258,roughness:.72}));
ground.rotation.x=-Math.PI*.5;ground.receiveShadow=true;scene.add(ground);
const actors={};
let stage=[];
function draw(poses,mode='full'){
 stage.forEach(o=>scene.remove(o));stage=[];
 const focus=mode==='head'?1.57:mode==='torso'?1.31:mode==='legs'?.5:mode==='hands'?1.0:.935;
 const dist=(mode==='head'||mode==='hands'?1.22:mode==='torso'||mode==='legs'?2.43:4.08)*Math.max(1,poses.length/3.4);
 const spacing=mode==='head'?.4:mode==='hands'?.52:mode==='torso'||mode==='legs'?.915:1.174;
 camera.position.set(0,focus+(mode==='full'?.28:.06)+(poses[0][4]?.above||0),dist);camera.lookAt(0,focus,0);
 poses.forEach(([id,angle,action,progress,extra],i)=>{
    const actor=actors[id+i]??=createActor(id);actor.cap?.(['idle',undefined].includes(action)?0:1);actor.glow?.(extra?.glow??(actor.lights?1:0));actor.web?.(extra?.web||0);actor.mask?.(extra?.mask??1);
    const {root}=actor;
    const s=root.children[0].scale.y;const gap=id==='hound'||poses.some(p=>p[0]==='hound')?2:1;
    if(actor.lantern&&!actor.lantern.children.length)actor.lantern.add(new T.PointLight(0xff8a30,.113,1.3));
    actor.update(0,{time:.78,action,progress,look:0,...extra});actor.update(0,{time:.78,action,progress,look:0,...extra});
    root.position.set((i-(poses.length-1)*.5)*spacing*gap,mode==='full'?0:(1-s)*focus,0);
    root.rotation.y=angle;
    scene.add(root);stage.push(root);
 });
 renderer.render(scene,camera);
 return renderer.info.render;
}
window.draw=draw;`,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.bin':'dataurl'}});
const b=await launch();
try{
 const page=await b.newPage({viewport:{width:1440,height:840}});
 page.on('pageerror',e=>console.error(e));page.on('console',e=>console.log(e.text().slice(-2700)));
 await page.setContent('<style>*{margin:0}</style>');
 await page.addScriptTag({content:text});
 const shots={
// The bounties.
   bnear1:[[['ashdown',.3,'whistle',.52],['ashdown',.3,'flask',.6],['ashdown',.5,'idle',0,{pose:'watch'}]],'head'],
   bnear2:[[['vale',.3,'powder',.47],['vale',.3,'brew',.6],['ashdown',-.5,'flask',.6]],'head'],
   bnear3:[[['ashdown',.9,'kicks',.56],['ashdown',-.9,'kicks',.6,{variant:3}],['harker',.4,'mast',.46]]],
   bhat:[[['vale',.0],['vale',1.3],['vale',2.9]],'head'],
   b1:[[['harker',.3],['vale',.3],['ashdown',.2],['schmuggler',.1],['schmuggler_b',-.2]]],
   b2:[[['harker',2.8],['vale',2.8],['ashdown',2.8],['schmuggler',2.8],['harker',-1.2]]],
   bheads:[[['harker',.35],['vale',.35],['ashdown',.35]],'head'],
   bheads2:[[['ashdown',-.6],['schmuggler',.3],['schmuggler_b',.3]],'head'],
   bposes:[[['harker',.6,'idle',0,{pose:'work'}],['vale',.4,'idle',0,{pose:'peddle'}],['ashdown',.6,'idle',0,{pose:'watch'}],['harker',.5,'idle',0,{pose:'caught'}],['vale',2.4,'idle',0,{pose:'caught'}]]],
   bposes2:[[['ashdown',.6,'idle',0,{pose:'caught'}],['schmuggler',.6,'idle',0,{pose:'bound'}],['schmuggler_b',2.5,'idle',0,{pose:'bound'}],['schmuggler',.8,'throw',.46],['schmuggler_b',.8,'throw',.58]]],
   bhark1:[[['harker',.7,'ready',0],['harker',.7,'hook',.46],['harker',.7,'hook',.57],['harker',.7,'trip',.46],['harker',.7,'trip',.57]]],
   bhark2:[[['harker',.7,'trip',.58,{variant:1}],['harker',.7,'mast',.43],['harker',.7,'mast',.6],['harker',.6,'glare',.47],['harker',.6,'glare',.6]]],
   bvale1:[[['vale',.6,'ready',0],['vale',.7,'powder',.46],['vale',.7,'powder',.56],['vale',.7,'powder',.56,{variant:1}],['vale',.7,'bottle',.46]]],
   bvale2:[[['vale',.7,'bottle',.57],['vale',.6,'brew',.6],['vale',.6,'crate',.47],['vale',.6,'crate',.6],['vale',.5,'down',1]]],
   bash1:[[['ashdown',.6,'ready',0],['ashdown',.7,'cutlass',.46],['ashdown',.7,'cutlass',.57],['ashdown',.7,'cutlass',.58,{variant:1}],['ashdown',.7,'kicks',.45]]],
   bash2:[[['ashdown',.8,'kicks',.58],['ashdown',.8,'kicks',.58,{variant:3}],['ashdown',.5,'whistle',.56],['ashdown',.5,'flask',.6],['ashdown',.7,'broadside',.46]]],
   bash3:[[['ashdown',.7,'broadside',.57],['ashdown',.5,'down',1],['ashdown',.5,'reel',.3],['ashdown',.5,'blind',.4],['ashdown',.5,'open',.5]]],
// Case 9.
   cells:[[['souffleur',.4,'idle',0,{pose:'cell'}],['mews',.4,'idle',0,{pose:'cell'}],['gouvernante_cell',.4,'idle',0,{pose:'cell'}],['miriam_cell',.2,'idle',0,{pose:'cell'}],['miriam_cell',.2,'idle',0,{pose:'cell',look:.4}]]],
   starpost:[[['bram',.25],['starling',.3,'harvest',.44],['halbgott',.15,'ready',0]]],
   starcloak:[[['starling',0,'mask',.76],['starling',.7,'mask',.76],['starling',-1.2,'mask',.76],['starling',3.1,'mask',.76]]],
   star1:[[['bram',.3],['bram',2.8],['halbgott',.3],['halbgott',2.8],['starling',.3,'ready',0]]],
   star2:[[['starling',.7,'attack',.46],['starling',.7,'attack',.58],['starling',.7,'attack',.46,{variant:1}],['starling',.7,'attack',.58,{variant:1}],['starling',.4,'down',1]]],
   star3:[[['starling',.7,'voices',.46],['starling',.7,'voices',.58],['starling',.7,'voices',.46,{variant:1}],['starling',.7,'voices',.58,{variant:3}],['starling',.4,'toll',.5]]],
   star4:[[['starling',.7,'song',.4],['starling',.7,'song',.58],['starling',.7,'harvest',.46],['starling',.7,'harvest',.6],['starling',.4,'mask',.76]]],
   star5:[[['halbgott',.4,'ready',0],['halbgott',.7,'attack',.46],['halbgott',.7,'attack',.58],['halbgott',.7,'burn',.6],['halbgott',.7,'burn',.6,{variant:2}]]],
   star6:[[['halbgott',.7,'voices',.46],['halbgott',.4,'toll',.5],['halbgott',.4,'toll',.6],['halbgott',.4,'hurt',.18],['halbgott',.4,'down',1]]],
   starglass:[[['starling',.2,'harvest',.46],['starling',-.5,'ready',0],['starling',.5,'song',.4]],'torso'],
   starheads:[[['bram',.35],['halbgott',.35],['halbgott',-.5]],'head'],
   starface:[[['starling',.35],['starling',-.6],['astronom',.35]],'head'],
   starheads2:[[['bram',2.4],['halbgott',2.6],['bram',-.9]],'head'],
   main:[[['player',.3],['player',3.04],['player',-1.42,'walk',0,{speed:.49,stride:-1.3}]]],
   close:[[['player',.44],['player',2.99],['player',-1.34]],'torso'],
   face:[[['player',.31],['marlowe',.09],['holt',-.48]],'head'],
   face2:[[['greta',.51],['pimm',-.3],['rook',-.38]],'head'],
   faces3:[[['barnaby',.54],['pip',-.23],['marlowe',-1.02]],'head'],
   case:[[['halloway',.2],['price',.1],['kit',-.2],['elias',-.3]]],
   casefaces:[[['halloway',.3],['price',.1],['kit',-.2],['elias',-.4]],'head'],
   heads1:[[['player',.35],['greta',-.35],['kit',.3]],'head'],
   heads2:[[['halloway',.35],['price',-.3],['holt',.3]],'head'],
   heads3:[[['marlowe',-.35],['player',1.45],['marlowe',2.4]],'head'],
   backs:[[['player',3.3],['greta',2.6],['price',3.5],['kit',2.8]]],
   everyone:[[['greta',.25],['kit',.1],['halloway',0],['price',-.15]]],
   roll:[[['player',1.3,'roll',.1],['player',1.3,'roll',.3],['player',1.3,'roll',.5],['player',1.3,'roll',.7]]],
   hound:[[['hound',1.3],['hound',.5]]],
   houndmoves:[[['hound',1.4,'',0,{kind:'pounce',wind:1}],['hound',1.4,'',0,{kind:'pounce',wind:1,strike:1}]]],
   houndmoves2:[[['hound',1.4,'',0,{kind:'snap',wind:1}],['hound',1.4,'',0,{kind:'snap',wind:1,strike:1}]]],
   houndmoves3:[[['hound',1.4,'',0,{speed:6,stride:.8}],['hound',1.4,'',0,{kind:'down',wind:1}]]],
   houndhead:[[['hound',.75]],'torso'],
   station:[[['holt',.32],['marlowe',.024],['rook',-.4]]],
   town:[[['pimm',.28],['greta',-.18],['barnaby',-.56]]],
   duel:[[['player',1.22,'attack',.58],['holt',-1.243,'parry',.45]]],
   running:[[['player',2.8,'run',0,{speed:1,stride:-.95}],['player',.55,'run',0,{speed:1,stride:.6}],['player',-1.21,'run',0,{speed:1,stride:2.9}]]],
   stance:[[['player',.66,'ready',0],['player',3.02,'ready',0],['holt',-.54,'ready',0]]],
   attack:[[['player',.57,'attack',.325],['player',.36,'attack',.6],['player',-.74,'attack',.781]]],
   docks1:[[['miriam',.3],['tobias',.15],['nate',-.05],['fenwick',-.3],['hester_bed',.2]]],
   docks2:[[['zealot_a',.3],['zealot_b',.1],['rook_bare',-.15],['price_lamp',-.3]]],
   docks3:[[['miriam',2.8],['tobias',3.4],['zealot_b',2.7],['rook_bare',3.5]]],
   docksheads1:[[['miriam',.4],['fenwick',-.35],['tobias',-.3]],'head'],
   docksheads2:[[['zealot_a',.35],['zealot_b',-.35],['rook_bare',-.35]],'head'],
   docksheads3:[[['miriam',2.3],['nate',-.3],['rook_bare',1.2]],'head'],
   choir1:[[['zealot_a',.6,'attack',.33],['zealot_a',.6,'attack',.58],['zealot_b',.6,'chorus',.33],['zealot_b',.6,'chorus',.58],['zealot_b',.6,'chorus',.58,{variant:2}]]],
   choir2:[[['zealot_a',.6,'delay',.3],['zealot_a',.6,'delay',.58],['zealot_b',.5,'ready',0],['zealot_b',.5,'down',1],['zealot_a',.5,'idle',0,{pose:'kneel'}]]],
   side1:[[['orrin',.4],['orrin',2.8],['orrin',.7,'idle',0,{pose:'sit'}],['enoch',.3],['enoch',-1.2]]],
   sideheads:[[['orrin',.35],['enoch',-.3],['orrin',1.4]],'head'],
   watch1:[[['rook_bare',.6,'attack',.33],['rook_bare',.6,'attack',.58],['rook_bare',.6,'feint',.2],['rook_bare',.6,'feint',.41],['rook_bare',.6,'feint',.58]]],
   watch2:[[['rook_bare',.6,'guard',1],['rook_bare',.6,'open',.4],['rook_bare',.6,'down',1],['rook_bare',.6,'idle',0,{pose:'sit'}],['zealot_b',.3,'idle',0,{pose:'sing'}]]],
   north1:[[['souffleur',.3],['diva',.35],['maskenmacher',-.1],['uhrmacherin',-.2]]],
   north2:[[['turmwaechter',.3],['gaswerker',.1],['astronom',-.25]]],
   north3:[[['souffleur',2.8],['diva',2.9],['maskenmacher',3.5],['uhrmacherin',2.6]]],
   north4:[[['turmwaechter',2.8],['gaswerker',3.5],['astronom',2.6]]],
   northheads1:[[['souffleur',.35],['diva',-.3],['maskenmacher',.3]],'head'],
   northheads2:[[['uhrmacherin',.35],['turmwaechter',-.35],['gaswerker',-.35]],'head'],
   northheads3:[[['astronom',.3],['astronom',2.4],['diva',2.4]],'head'],
   north5:[[['crabb',.35],['crabb',2.7],['crabb',-.4,'idle',0,{mask:0}],['lehrling',-.3],['lehrling',2.7]]],
   northheads4:[[['crabb',.35],['crabb',-.3,'idle',0,{mask:0}],['lehrling',-.3]],'head'],
   crabb1:[[['crabb',1.1,'ready'],['crabb',1.1,'attack',.34],['crabb',1.1,'attack',.58],['crabb',1.1,'attack',.34,{variant:1}],['crabb',1.1,'attack',.58,{variant:1}]]],
   crabb2:[[['crabb',1.1,'finale',.2],['crabb',1.1,'finale',.36],['crabb',1.1,'finale',.5],['crabb',1.1,'finale',.58],['crabb',.5,'down',1]]],
   bells1:[[['miriam_bell',.35,'idle',0,{glow:1}],['miriam_bell',2.7,'idle',0,{glow:1}],['chorwaechter',.3],['chorwaechter',2.8]]],
   bellheads1:[[['miriam_bell',.35,'idle',0,{glow:1}],['chorwaechter',-.3]],'head'],
   people51:[[['chorwaechter',.25],['miriam_bell',.2,'idle',0,{glow:1}],['brannock',.2],['oda_vey',-.1],['lilian_echo',-.45]]],
   echo:[[['lilian_echo',-.1],['lilian_echo',.8],['lilian_echo',2.6],['waescherin',.3]]],
   people52:[[['nachtwaechter',.25],['waescherin',.2],['kaminkehrer',.1],['kind_streuner',-.1],['kuenstler',-.3]]],
   people53:[[['brannock',2.7],['oda_vey',2.7],['nachtwaechter',2.7],['kind_streuner',2.7],['kuenstler',2.7]]],
   heads51:[[['brannock',.3],['oda_vey',.3],['lilian_echo',.35]],'head'],
   heads52:[[['nachtwaechter',.3],['waescherin',.3],['kaminkehrer',.3]],'head'],
   kontor1:[[['finch',.3],['erbe',.45],['matrose',.2],['sufragette',-.1],['rattenfaenger',-.3]]],
   kontor2:[[['finch',2.7],['erbe',2.5],['matrose',2.7],['sufragette',2.7],['rattenfaenger',2.7]]],
   kontorheads1:[[['finch',.3],['erbe',.3],['matrose',.3]],'head'],
   kontorheads2:[[['sufragette',.3],['rattenfaenger',.3],['finch',-1.2]],'head'],
   heads53:[[['kind_streuner',.3],['kuenstler',.3],['brannock',2.4]],'head'],
   ball1:[[['mews',.3],['ashcombe',.25],['fotografin',-.1],['student',-.25]]],
   ball2:[[['kutscher',.3],['wahrsagerin',.15],['offizier',-.1],['mews',-.3,'idle',0,{pose:'sit'}]]],
   ball3:[[['mews',2.7],['ashcombe',2.6],['fotografin',2.8],['student',3.5]]],
   ball4:[[['kutscher',2.7],['wahrsagerin',2.7],['offizier',2.7],['fotografin',.5,'flash',.52]]],
   ada1:[[['fotografin',.35],['fotografin',-.5],['mews',.5]],'torso'],
   oldheads:[[['ashcombe',.35],['kutscher',.1],['wahrsagerin',-.2]],'head'],
   backs:[[['lehrling',2.5],['mews',2.8],['mews',3.4],['maskenmacher',3.1]],'torso'],
   napes:[[['fotografin',2.7],['ashcombe',2.6],['mews',2.8],['student',3.4]],'torso'],
   napes1:[[['price',2.8],['pimm',2.8],['elias',2.8],['kuenstler',2.8],['crabb',2.8]],'head'],
   napes2:[[['rook_bare',2.8],['maskenmacher',2.8],['gaswerker',2.8],['lehrling',2.8],['brannock',2.8]],'head'],
   napes3:[[['fenwick',2.8],['diva',2.8],['miriam',2.8],['rattenfaenger',2.8],['finch',2.8]],'head'],
   crowns:[[['mews',.9,'idle',0,{above:.6}],['mews',.2],['mews',-.9],['student',0]],'head'],
   ballheads1:[[['mews',.35],['ashcombe',.35],['fotografin',-.35]],'head'],
   ballheads2:[[['student',.35],['kutscher',.35],['wahrsagerin',-.3]],'head'],
   mews1:[[['mews',.6,'attack',.46],['mews',.6,'attack',.58],['mews',.6,'attack',.46,{variant:1}],['mews',.6,'attack',.58,{variant:1}],['mews',.4,'flash',.5]]],
   mews2:[[['mews',.6,'voices',.42],['mews',.6,'voices',.58],['mews',.6,'voices',.58,{variant:1}],['mews',.4,'mask',.52],['mews',.4,'mask',.76]]],
   mews3:[[['mews',.6,'ready',0],['mews',.6,'delay',.44],['mews',.6,'delay',.6],['mews',.4,'down',1],['mews',.4,'idle',0,{pose:'kneel'}]]],
   offizier1:[[['offizier',.6,'attack',.34],['offizier',.6,'attack',.58],['offizier',.6,'attack',.58,{variant:1}],['offizier',.6,'delay',.44],['offizier',.6,'delay',.6]]],
   benji1:[[['benji',.3],['benji',2.7],['benji',.4,'idle',0,{pose:'sit'}],['benji',.2,'idle',0,{pose:'sleep'}],['benji',3.3,'idle',0,{pose:'sleep'}]]],
   molly1:[[['molly',.3],['molly',-.6],['molly',2.7],['benji',.2],['gouvernante',-.2]]],
   mollyheads:[[['molly',.3],['molly',-.9],['molly',2.6]],'head'],
   benjiheads:[[['benji',.3],['benji',-.8],['benji',2.6]],'head'],
   wren1:[[['gouvernante',.3],['gouvernante',-.5],['gouvernante',2.7],['gouvernante',.5,'idle',0,{pose:'weave'}],['gouvernante',.3,'ready',0,{web:1}]]],
   wren2:[[['gouvernante',.7,'attack',.46],['gouvernante',.7,'attack',.58],['gouvernante',.7,'attack',.46,{variant:1}],['gouvernante',.7,'attack',.58,{variant:1}],['gouvernante',.4,'song',.5]]],
   wren3:[[['gouvernante',.7,'voices',.42],['gouvernante',.7,'voices',.57],['gouvernante',.7,'voices',.57,{variant:1}],['gouvernante',.7,'voices',.57,{variant:2}],['gouvernante',.4,'mask',.56]]],
   wren4:[[['gouvernante',.4,'toll',.48,{web:1}],['gouvernante',.4,'toll',.6,{web:1}],['gouvernante',.4,'open',.5],['gouvernante',.4,'down',.3],['gouvernante',.4,'down',1]]],
   wrenheads:[[['gouvernante',.3],['gouvernante',-.9],['gouvernante',2.4]],'head'],
   bells2:[[['miriam',.6,'attack',.48],['miriam',.6,'attack',.58],['miriam',.6,'attack',.48,{variant:1}],['miriam',.6,'attack',.58,{variant:1}],['miriam',.3,'song',.5]]],
   bells3:[[['miriam',.6,'voices',.58],['miriam',.6,'voices',.58,{variant:1}],['miriam',.6,'voices',.58,{variant:2}],['miriam',.6,'voices',.58,{variant:3}],['miriam',.3,'mask',.4]]],
   bells4:[[['miriam_bell',.4,'toll',.48,{glow:1}],['miriam_bell',.4,'toll',.58,{glow:1}],['miriam_bell',.4,'down',1],['chorwaechter',.4,'song',.5],['chorwaechter',.8,'attack',.58]]],
   felix1:[[['souffleur',1.3,'ready',0,{glow:1}],['souffleur',1.3,'aria',.49,{glow:1}],['souffleur',1.3,'aria',.58,{glow:1}],['souffleur',1.3,'aria',.49,{variant:1,glow:1}],['souffleur',1.3,'aria',.58,{variant:1,glow:1}]]],
   felix2:[[['souffleur',.4,'choir',.45,{glow:1}],['souffleur',.4,'choir',.58,{glow:1}],['souffleur',.4,'choir',.34,{variant:1,glow:1}],['souffleur',.8,'high',.42,{glow:1}],['souffleur',.8,'high',.6,{glow:1}]]],
   felix3:[[['souffleur',1.3,'whisper',.45,{glow:1}],['souffleur',1.3,'whisper',.58,{glow:1}],['souffleur',.4,'open',.5,{glow:1}],['souffleur',.4,'hurt',.18,{glow:1}],['souffleur',.4,'down',1,{glow:.3}]]],
   end:[[['player',.53,'dodge',.47],['player',.16,'down',1],['holt',-.54,'down',1]]]
 };
 // Or a file with shots of one's own: {name:[[[id,angle,action,progress,extra],…],mode],…}
 const own=process.argv[2]?.endsWith('.json')?JSON.parse((await import('node:fs')).readFileSync(process.argv[2])):null;
 for(const [name,params] of Object.entries(own||shots)){
   if(!own&&process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   console.log(name,await page.evaluate(a=>draw(...a),params));
   await page.screenshot({path:'qa/cast-'+name+'.jpg',quality:90});
 }
}finally{await b.close()}
