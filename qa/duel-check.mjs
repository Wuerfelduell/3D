// Run from the project directory with Node; --no-render exercises the UI without WebGL.
import {chromium} from 'playwright';
import {build} from 'esbuild';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
const render=!process.argv.includes('--no-render');
const font=(name,w)=>'data:font/woff2;base64,'+read('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2').toString('base64');
const css='@font-face{font-family:Cinzel;src:url('+font('cinzel',500)+')}@font-face{font-family:Garamond;src:url('+font('eb-garamond',400)+')}body{margin:0}canvas,#duel{position:absolute;inset:0;width:100%;height:100%}'+read('src/duel.css','utf8');
const input=`import * as T from 'three';
import {createActor} from './src/cast.js';
import {createView} from './src/view.js';
import {buildYard} from './src/yard.js';
import {createDuel} from './src/duel.js';
const render=${render};
const root=document.getElementById('duel');
const v=render?createView(document.querySelector('canvas')):{camera:new T.PerspectiveCamera(45,innerWidth/innerHeight,.05,110),scene:new T.Scene()};
const {scene,camera}=v;
const player=createActor('player'),holt=createActor('holt');
scene.add(player.root,holt.root);
if(render){v.show(v.add(buildYard(v.material)));v.setHero(player);v.resize('high',false)}
const before=scene.children.length;
let game,items,elapsed,finishes;
function start(lang){
  finishes=0;elapsed=0;items={verband:3};
  game=createDuel({root,scene,camera,player,holt,lang,items,finish:()=>finishes++});
}
const surface=document.createElement('canvas');
document.body.insertBefore(surface,root);
const bearing=new T.Vector3();
function draw(){
  v.force();v.draw(.016,elapsed,bearing);
  surface.width=v.renderer.domElement.width;
  surface.height=v.renderer.domElement.height;
  surface.getContext('2d').drawImage(v.renderer.domElement,0,0);
}
document.addEventListener('keydown',e=>{game.key(e.code);e.preventDefault()});
const step=(count=1)=>{for(let i=0;i<count;i++){elapsed+=1/60;game.update(1/60,elapsed)}};
const until=(phase,zone)=>{
  let i=0;
  while((root.dataset.phase!==phase||zone&&root.dataset.window!==zone)&&i++<380)step();
  if(i>=380)throw Error('Did not reach '+phase+','+zone+' in '+JSON.stringify(root.dataset));
};
function snap(){if(render)draw();return {...root.dataset}}
function run(){
  const lessons=new Set();
  for(let i=0;i<60*90&&finishes===0;i++){
    const d=root.dataset;
    lessons.add(d.lesson);
    if(d.phase==='ready')game.key(d.focus>=2&&d.lesson==='6'?'KeyR':'KeyE');
    if(d.phase==='aim'&&d.window==='core')game.key('Space');
    if(d.phase==='guard'&&d.window==='core')game.key(d.lesson==='2'?'Space':'KeyF');
    step();
  }
  game.dispose();game.dispose();
  return {lessons:lessons.size,finishes,bandages:items.verband,extra:scene.children.length-before,elements:root.childNodes.length};
}
window.demo={step,until,snap,run,start};
start('de');`;
const {outputFiles:[{text}]}=await build({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,format:'iife',target:'es2022',write:false});
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:render?[]:['--disable-gpu']});
try {
 const errors=[];
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-800))});
 await page.setContent('<!doctype html><meta charset=utf-8><style>'+css+'</style><canvas></canvas><div id="duel"></div><script>'+text.replaceAll('</script','<\\/script')+'</script>',{timeout:80000});
 await page.evaluate(()=>document.fonts.ready);
 async function shot(id) {
  console.log(id,await page.evaluate(()=>demo.snap()));
  if(render)await page.screenshot({path:'qa/duel-'+id+'.jpg',quality:90,timeout:60000});
 }
 await shot('ready');
 await page.click('[data-cmd=attack]');
 await page.evaluate(()=>demo.until('aim','gold'));await shot('aim');
 await page.keyboard.press('e');
 await page.evaluate(()=>demo.step(31));await shot('swing');
 await page.evaluate(()=>{demo.until('guard');demo.step(19)});await shot('guard');
 await page.evaluate(()=>demo.until('guard','core'));
 await page.click('[data-cmd=dodge]');
 await page.evaluate(()=>demo.step(13));await shot('dodge');
 await page.evaluate(()=>demo.until('guard','core'));
 await page.keyboard.press('f');
 await page.evaluate(()=>demo.step(8));await shot('parry');
 await page.evaluate(()=>demo.until('ready'));await shot('skill');
 const result=await page.evaluate(()=>demo.run());
 console.log(result);
 assert.deepEqual(result,{lessons:3,finishes:1,bandages:2,extra:0,elements:0});
 await page.evaluate(()=>demo.start('en'));await shot('english');
 assert.deepEqual(await page.evaluate(()=>demo.run()),{...result,lessons:6});
 assert.deepEqual(errors,[]);
 console.log('Passed both keyboard and click paths in Chrome.');
} finally {await browser.close()}
