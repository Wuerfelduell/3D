import * as T from 'three';
// Shaders are what a laptop waits for longest. Drawn straight away, each one is
// built when it is first seen, one after the other. Here all of them are asked
// for together, so the driver builds several at a time and the page stays alive.
const rest=ms=>new Promise(r=>setTimeout(r,ms)),PATIENCE=25000,TURN=7;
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
 // is behind the camera. That brings shapes and textures to the graphics chip,
 // a few things at a time, so the page keeps moving. The things whose turn it is
 // share a layer of their own with the lights. What only shows up close (LOD) is
 // drawn as well, or it would reach the chip in the middle of a walk.
 async function touch(){
  const fresh=[];scene.traverse(o=>{if(o.isLight)o.layers.enable(TURN);else if(drawable(o)&&!seen.has(o)){seen.add(o);fresh.push(o)}});
  for(let i=0;i<fresh.length;){
   const was=[],eye=camera.layers.mask;
   scene.traverse(o=>{if(!o.isLight){was.push([o,o.visible,o.frustumCulled,o.autoUpdate]);o.visible=true;o.frustumCulled=false;if(o.isLOD)o.autoUpdate=false}});
   camera.layers.set(TURN);renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(scrap);
   for(const end=performance.now()+20;i<fresh.length&&performance.now()<end;){
    const few=fresh.slice(i,i+=8);for(const o of few)o.layers.enable(TURN);
    renderer.render(scene,camera);for(const o of few)o.layers.disable(TURN);
    renderer.shadowMap.needsUpdate=true;
   }
   renderer.setRenderTarget(null);camera.layers.mask=eye;
   for(const [o,v,f,a] of was){o.visible=v;o.frustumCulled=f;if(o.isLOD)o.autoUpdate=a}
   await rest(0);
  }
 }
 return {
  // Everything in the scene can be drawn without a pause afterwards.
  async all(){
   adopt(scene);keep(scene);resolve.prepare(scene,camera);
   for(const end=performance.now()+PATIENCE;!built()&&performance.now()<end;)await rest(16);
   await touch();
  },
  // The same for a place nobody is in yet. Doesn't wait.
  ahead(root){adopt(root);keep(root);resolve.prepare(root,camera,scene)}
 };
}
