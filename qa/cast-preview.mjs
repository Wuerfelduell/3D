import {build} from 'esbuild';
import {chromium} from 'playwright';
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createActor} from './src/cast.js';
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
 const focus=mode==='head'?1.57:mode==='torso'?1.31:.935;
 const dist=mode==='head'?1.22:mode==='torso'?2.43:4.08;
 const spacing=mode==='head'?.478:mode==='torso'?.915:1.174;
 camera.position.set(0,focus+(mode==='full'?.28:.06),dist);camera.lookAt(0,focus,0);
 poses.forEach(([id,angle,action,progress,extra],i)=>{
    const actor=actors[id+i]??=createActor(id);
    const {root}=actor;
    const s=root.children[0].scale.y;
    if(actor.lantern&&!actor.lantern.children.length)actor.lantern.add(new T.PointLight(0xff8a30,.113,1.3));
    actor.update(0,{time:.78,action,progress,look:0,...extra});
    root.position.set((i-(poses.length-1)*.5)*spacing,mode==='full'?0:(1-s)*focus,0);
    root.rotation.y=angle;
    scene.add(root);stage.push(root);
 });
 renderer.render(scene,camera);
 return renderer.info.render;
}
window.draw=draw;`,resolveDir:process.cwd()},bundle:true,write:false});
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
 const page=await b.newPage({viewport:{width:1440,height:840}});
 page.on('pageerror',e=>console.error(e));page.on('console',e=>console.log(e.text().slice(-2700)));
 await page.setContent('<style>*{margin:0}</style>');
 await page.addScriptTag({content:text});
 const shots={
   main:[[['player',.3],['player',3.04],['player',-1.42,'walk',0,{speed:.49,stride:-1.3}]]],
   close:[[['player',.44],['player',2.99],['player',-1.34]],'torso'],
   face:[[['player',.31],['marlowe',.09],['holt',-.48]],'head'],
   face2:[[['greta',.51],['pimm',-.3],['rook',-.38]],'head'],
   faces3:[[['barnaby',.54],['pip',-.23],['marlowe',-1.02]],'head'],
   station:[[['holt',.32],['marlowe',.024],['rook',-.4]]],
   town:[[['pimm',.28],['greta',-.18],['barnaby',-.56]]],
   duel:[[['player',1.22,'attack',.58],['holt',-1.243,'parry',.45]]],
   running:[[['player',2.8,'run',0,{speed:1,stride:-.95}],['player',.55,'run',0,{speed:1,stride:.6}],['player',-1.21,'run',0,{speed:1,stride:2.9}]]],
   stance:[[['player',.66,'ready',0],['player',3.02,'ready',0],['holt',-.54,'ready',0]]],
   attack:[[['player',.57,'attack',.325],['player',.36,'attack',.6],['player',-.74,'attack',.781]]],
   end:[[['player',.53,'dodge',.47],['player',.16,'down',1],['holt',-.54,'down',1]]]
 };
 for(const [name,params] of Object.entries(shots)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   console.log(name,await page.evaluate(a=>draw(...a),params));
   await page.screenshot({path:'qa/cast-'+name+'.jpg',quality:90});
 }
}finally{await b.close()}
