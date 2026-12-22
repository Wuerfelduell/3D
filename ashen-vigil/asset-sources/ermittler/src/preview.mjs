// Pictures of the Ermittler without starting the game. Needs Playwright with Chromium.
//   node preview.mjs out.png '[["idle",0,180],["attack_1",0.4,30]]' [zoom] [height of the view centre]
// Each entry is clip, time from 0 to 1, camera angle in degrees (0 is the front).
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const [out,list,zoom='1',centre='.95',model='ermittler']=process.argv.slice(2);
const server=spawn('node',[fileURLToPath(new URL('../../../server.mjs',import.meta.url))],{env:{...process.env,PORT:'5191'}});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  await new Promise(r=>server.stdout.once('data',r));
  const page=await browser.newPage();
  page.on('console',m=>console.log(m.text()));page.on('pageerror',e=>console.log('error',e.message));
  await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/vendor/three/build/three.module.js","three/addons/":"/vendor/three/examples/jsm/"}}</script>'}));
  await page.goto('http://localhost:5191/blank');
  const data=await page.evaluate(async([shots,zoom,centre,model])=>{
    const T=await import('three'),{loadErmittler}=await import('/src/ermittler.js'),{loadFighter}=await import('/src/fighters.js');
    const W=360,H=460,cols=Math.min(5,shots.length),rows=Math.ceil(shots.length/cols);
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W*cols,H*rows);r.setScissorTest(true);
    r.shadowMap.enabled=true;r.toneMapping=T.ACESFilmicToneMapping;
    const s=new T.Scene();s.background=new T.Color(0x6f7474);
    const sky=new T.Scene();sky.background=new T.Color(0x9098a0);s.environment=new T.PMREMGenerator(r).fromScene(sky).texture;s.environmentIntensity=.45;
    const sun=new T.DirectionalLight(0xffd3a0,3);sun.position.set(-5,4,-5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;
    Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3});
    s.add(sun,new T.HemisphereLight(0x8fabcf,0x4a3626,.6));
    const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x6d675e}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;s.add(floor);
    const f=model==='ermittler'?await loadErmittler():await loadFighter(`/assets/characters/${model}.glb`,model);s.add(f.root);
    shots.forEach(([clip,t,angle],i)=>{
      f.mixer.stopAllAction();f.current=null;f.play(clip,{fade:0});f.mixer.update(f.duration(clip)*Math.min(t,.9999));s.updateMatrixWorld(true);
      const cam=new T.PerspectiveCamera(32,W/H,.1,60),a=angle*Math.PI/180,d=4.6/zoom;
      cam.position.set(Math.sin(a)*d,+centre+.4/zoom,Math.cos(a)*d);cam.lookAt(0,+centre,0);
      const x=i%cols*W,y=(rows-1-Math.floor(i/cols))*H;r.setViewport(x,y,W,H);r.setScissor(x,y,W,H);r.render(s,cam);
    });
    return r.domElement.toDataURL('image/png');
  },[JSON.parse(list),+zoom,centre,model]);
  writeFileSync(out,Buffer.from(data.split(',')[1],'base64'));
}finally{await browser.close();server.kill()}
