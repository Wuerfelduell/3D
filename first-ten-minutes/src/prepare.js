import * as T from 'three';
// Shaders are what a laptop waits for longest. Drawn straight away, each one is
// built when it is first seen, one after the other. Here all of them are asked
// for together, so the driver builds several at a time and the page stays alive.
const rest=ms=>new Promise(r=>setTimeout(r,ms)),PATIENCE=25000;
export function preparation(renderer,scene,camera,resolve,adopt){
 const seen=new WeakSet(),kinds=new Set(),scrap=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType});
 const drawable=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite;
 // The first material of each kind is never thrown away, and its shader with
 // it. Otherwise every fight would build the shaders of its effects again.
 function keep(root){
  root.traverse(o=>{
   if(!drawable(o))return;
   for(const m of [o.material].flat()){
    const kind=[m.type,!!m.map,m.vertexColors,m.side,m.transparent,m.customProgramCacheKey(),m.vertexShader,m.fragmentShader].join();
    if(!kinds.has(kind)){kinds.add(kind);m.dispose=()=>{}}
   }
  });
 }
 const built=()=>renderer.info.programs.every(p=>p.isReady());
 // Draws once, very small, with nothing left out: hidden things too, and what
 // is behind the camera. That brings shapes and textures to the graphics chip.
 function touch(){
  let fresh=false;const was=[];
  scene.traverse(o=>{if(drawable(o)&&!seen.has(o)){seen.add(o);fresh=true}if(!o.isLight)was.push([o,o.visible,o.frustumCulled])});
  if(!fresh)return;
  for(const [o] of was){o.visible=true;o.frustumCulled=false}
  renderer.shadowMap.needsUpdate=true;
  renderer.setRenderTarget(scrap);renderer.render(scene,camera);renderer.setRenderTarget(null);
  for(const [o,v,f] of was){o.visible=v;o.frustumCulled=f}
 }
 return {
  // Everything in the scene can be drawn without a pause afterwards.
  async all(){
   adopt(scene);keep(scene);resolve.prepare(scene,camera);
   for(const end=performance.now()+PATIENCE;!built()&&performance.now()<end;)await rest(16);
   touch();
  },
  // The same for a place nobody is in yet. Doesn't wait.
  ahead(root){adopt(root);keep(root);resolve.prepare(root,camera,scene)}
 };
}
