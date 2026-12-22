// Small pictures of the clues for the notebook, drawn from the same models.
// node qa/clue-pictures.mjs   writes data/clues/<clue>.webp
import {build} from 'esbuild';
import {launch} from './browser.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const source=`
import * as T from 'three';
import {Mold,Marks} from '../src/clue-craft.js';
import {print} from '../src/evidence.js';
import * as own from '../src/clue-models.js';
import {appendProp} from '../props-codex/index.js';
import {lamp} from '../src/iron.js';
import {frostGlass} from '../src/frost.js';
import {masonry} from '../src/carve.js';
import {grain,makeSky} from '../src/sky.js';
const W=420,H=280,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*3,H*3);document.body.append(r.domElement);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();const sky=makeSky(scene,r,grain());sky.visible=false;scene.environmentIntensity=.9;
const ground=document.createElement('canvas');ground.width=ground.height=512;{const c=ground.getContext('2d'),g=c.createRadialGradient(230,215,10,256,256,300);g.addColorStop(0,'#39424c');g.addColorStop(.5,'#1a232c');g.addColorStop(1,'#070c12');c.fillStyle=g;c.fillRect(0,0,512,512)}
const tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace;scene.background=tex;
const key=new T.DirectionalLight(0xffc98a,3.4),rim=new T.DirectionalLight(0x86b4ff,2.6),fill=new T.HemisphereLight(0x9db4d8,0x33291f,1.1);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;scene.add(key,key.target,rim,rim.target,fill);
const floor=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.55}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const cam=new T.PerspectiveCamera(24,W/H,.01,50),old=masonry(grain());
let now;
window.picture=(id,{model,codex,dir,crop=1,shift=[0,0,0],flat=false,exposure=1.25,centre,span})=>{
 if(now)scene.remove(now);now=new T.Group();scene.add(now);r.toneMappingExposure=exposure;
 if(id==='frosted_lamp'){const g=new Mold();const c=new Mold();lamp(c,[],0,0,true);c.make(old,now);frostGlass(now,0,0)}
 else if(id==='wall_scratches'){
  const g=new Mold();g.box(0,-.05,0,3,.1,.6,0x59595a);g.box(0,.0,-.36,3,.3,.14,0x4b4d50);g.at(0,0,0,0,own.crumbs);g.make(old,now);
  const m=new Marks();m.add('claw',0,.002,-.01,1.06,.53);m.build(now);
 }else if(id==='footprints'){
  const g=new Mold();g.box(0,-.05,0,4,.1,4,0x2c3b42);g.make(old,now);
  for(let i=0;i<5;i++){const s=i%2?1:-1,m=new T.Mesh(new T.PlaneGeometry(.224,.43),new T.MeshBasicMaterial({map:print(),color:0x5ce0ca,transparent:true,side:T.DoubleSide,opacity:.95}));m.rotation.x=-Math.PI/2;m.rotation.z=-.5+s*.12;m.scale.x=-s;const a=.5,u=s*.125,v=(1.6-i)*.36;m.position.set(u*Math.cos(a)-v*Math.sin(a),.004,u*Math.sin(a)+v*Math.cos(a));now.add(m)}
 }
 else{const g=new Mold();if(codex)appendProp(g,codex);else own[model](g);g.build(id,now)}
 const box=new T.Box3().setFromObject(now),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 if(centre){mid.set(...centre);size.set(...span)}
 mid.add(new T.Vector3(...shift));
 const R=size.length()/2*crop,d=R/Math.sin(12*Math.PI/180);
 cam.position.copy(mid).addScaledVector(new T.Vector3(...dir).normalize(),d);cam.lookAt(mid);cam.near=d*.05;cam.far=d*4;cam.updateProjectionMatrix();
 key.position.copy(mid).add(new T.Vector3(-1.2,2.2,1.1).multiplyScalar(R*2));key.target.position.copy(mid);rim.position.copy(mid).add(new T.Vector3(1.6,.9,-1.8).multiplyScalar(R*2));rim.target.position.copy(mid);
 const sc=key.shadow.camera;sc.left=sc.bottom=-R*2;sc.right=sc.top=R*2;sc.near=R*.5;sc.far=R*12;sc.updateProjectionMatrix();key.shadow.normalBias=R*.01;
 floor.visible=!flat;floor.position.set(mid.x,box.min.y-.0005,mid.z);floor.scale.setScalar(R*12);
 r.render(scene,cam);
 const out=document.createElement('canvas');out.width=W;out.height=H;const c=out.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(r.domElement,0,0,W,H);
 return out.toDataURL('image/webp',.8);
};
document.fonts.load('700 40px Cinzel').then(()=>window.ready=true);
`;
const views={
 frosted_lamp:{dir:[.5,-.08,1],flat:true,centre:[0,3.52,0],span:[.8,1,.7],exposure:1.5},
 wax_seal:{model:'seal',dir:[.15,1.5,1],crop:.72},
 dropped_pole:{model:'pole',dir:[.3,1.15,1],crop:.25,shift:[1.13,0,.03]},
 wall_scratches:{dir:[.12,1.1,1],flat:true,centre:[0,0,.03],span:[1,.2,.5],crop:.7,exposure:2.3},
 footprints:{dir:[-.1,1,1],flat:true,centre:[0,0,.05],span:[1,.1,1.1],crop:.86,exposure:1.1},
 wet_coat:{model:'coat',dir:[.32,.12,1],crop:.84,flat:true,exposure:2.1},
 gin_bottle:{model:'bottle',dir:[.25,.9,1],crop:.74,exposure:1.6},
 kit_coins:{model:'coins',dir:[-.3,1,1],crop:.33,shift:[-.4,0,.07],exposure:1.6},
 pawn_ledger:{codex:'pawn_ledger',dir:[.3,1.2,1],crop:.74},
 lamp_logbook:{codex:'lamp_logbook',dir:[.35,1.5,1],crop:.86}
};
const only=process.argv[2]?.split(',');
const {readFileSync}=await import('node:fs');
const font='data:font/woff2;base64,'+readFileSync('node_modules/@fontsource/cinzel/files/cinzel-latin-500-normal.woff2').toString('base64');
const js=(await build({stdin:{contents:source,resolveDir:'qa',loader:'js'},bundle:true,format:'iife',write:false,target:'es2022'})).outputFiles[0].text;
const b=await launch(),p=await b.newPage({viewport:{width:1100,height:740}});p.on('pageerror',e=>console.error(e.message));p.on('console',e=>e.type()==='error'&&console.error(e.text().slice(0,400)));
await p.setContent('<style>@font-face{font-family:Cinzel;src:url('+font+');font-weight:400 700}body{margin:0}</style><body></body>');
await p.addScriptTag({content:js});await p.waitForFunction(()=>window.ready);
mkdirSync('data/clues',{recursive:true});let total=0;
for(const [id,v] of Object.entries(views)){
 if(only&&!only.includes(id))continue;
 const url=await p.evaluate(([id,v])=>picture(id,v),[id,v]),data=Buffer.from(url.split(',')[1],'base64');writeFileSync('data/clues/'+id+'.webp',data);total+=data.length;
}
console.log(Math.round(total/1024)+' KiB');await b.close();
