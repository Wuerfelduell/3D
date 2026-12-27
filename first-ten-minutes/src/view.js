import * as T from 'three';
import {grain,makeSky} from './sky.js';
import {makeResolve} from './resolve.js';
import {surfaces} from './surface.js';
import {canvas,masonry,rnd,clamp} from './carve.js';
import {buildStreet} from './street.js';
import {dawn} from './dawn.js';
import {lightfield,lamplight} from './lightfield.js';
import {outline,nearest,see} from './thrift.js';
import {preparation} from './prepare.js';
import {fine} from './cast-mesh.js';
import {steps,Pace} from './pace.js';

// The colours of each place. Blue hour outside, lamplight and one cold window
// wall inside. lamps and up shape the baked lamplight, air the fog.
const moods={
 ashgrove:{fog:0x1f3346,low:0x30505a,east:0xb06a3c,density:.026,air:[.4,.13,.55,.5],sun:0x9dbcf0,sunlight:1.45,hemi:[0x7898d0,0x2c2a34,1.08],env:.46,lamps:2.9,up:3.1,lamp:1.25,exposure:1.27},
 yard:{fog:0x22344a,low:0x33505c,east:0xa8653c,density:.03,air:[.5,.13,.3,.5],sun:0xa3c0f2,sunlight:1.6,hemi:[0x7898d0,0x34303a,1.05],env:.45,lamps:3.1,up:3.1,lamp:1.3,exposure:1.18},
 revier:{fog:0x3c5058,low:0x4d5a58,east:0x53676a,density:.024,air:[1,.1,0,.1],sun:0xb9d2f5,sunlight:1.75,hemi:[0x9fb6d6,0x5a3f2c,.86],env:.4,lamps:1.5,up:0,lamp:1.2,exposure:1.14},
 hound:{fog:0x1b3138,low:0x35595c,east:0x2c4a4c,density:.047,air:[.62,.12,.1,.55],sun:0x9fc6d8,sunlight:.95,hemi:[0x6f98ac,0x24303a,.95],env:.34,lamps:2.7,up:3,lamp:1.25,exposure:1.2}
};
// Thin additive halos turn red in tone mapping unless they are paler than the flame.
const pale=new T.Color(0xffd9a0);
const wax=new T.Color(0xfff0d8);
const v=new T.Vector3(),forward=new T.Vector3(),aim=new T.Vector3(),gap=new T.Vector3();
function haloTexture(){
 return canvas(192,192,c=>{
  const g=c.createRadialGradient(96,96,0,96,96,96);
  for(let [r,alpha] of [[0,1],[.034,.945],[.097,.61],[.206,.302],[.41,.138],[.73,.039],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+alpha+')');
  c.fillStyle=g;c.fillRect(0,0,192,192);
 });
}
function glow(map,col,size,weight=.65){
 const clone=new T.Sprite(new T.SpriteMaterial({map,color:col,opacity:weight,transparent:true,blending:T.AdditiveBlending,depthWrite:false,rotation:0}));
 clone.scale.setScalar(size);return clone;
}
// Drizzle, dust and drifting ground fog. All of it is lit by the lamps nearby.
function atmosphere(w,noise){
 const r=rnd(w.room?45:91),u={time:{value:0},...lamplight.uniforms},wet=!w.room&&w.weather!=='ash';
 if(wet){
  // Fine rain. The drops fill a box that travels with the eye, so a few hundred
  // are enough. The last of them are the rings they leave on stone and water.
  const RAIN=620,RINGS=90,plane=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry(),seed=[];g.index=plane.index;g.setAttribute('position',plane.attributes.position);
  for(let i=0;i<RAIN+RINGS;i++)seed.push(r(),r(),r(),i<RAIN?r():-r()-.001);
  g.setAttribute('drop',new T.InstancedBufferAttribute(new Float32Array(seed),4));g.instanceCount=RAIN+RINGS;
  const canal=w.grounds?.find(([k])=>k==='water')?.[1][0]||(w.yard?[0,99,0,99,0]:[-27,16.54,120,23.46,-.69]);
  const rain=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...u,canal:{value:new T.Vector3(canal[1],canal[3],canal[4]||0)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec4 drop;uniform float time;uniform vec3 canal;varying vec2 q;varying vec4 ink;${lamplight.code}
    void main(){
     q=position.xy*2.;vec3 box=vec3(24.,9.,24.),wind=vec3(.9+.35*sin(time*.31),0.,.3);
     if(drop.w>=0.){
      float fast=5.6+2.4*drop.w;vec3 p=drop.xyz*box+wind*time;p.y-=fast*time;
      p=mod(p-cameraPosition,box)-box*.5;p.y+=2.2;p+=cameraPosition;
      vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(p+(vec3(0.,fast,0.)-wind)*.034,1.);float far=-a.z;
      vec2 d=normalize(b.xy/b.z-a.xy/a.z+vec2(1e-6));vec4 m=q.y>0.?b:a;m.xy+=vec2(-d.y,d.x)*q.x*max(.0032,far*.00085);
      vec3 lamp=lamplight(p);ink=vec4(vec3(.055,.075,.11)+lamp*.2,smoothstep(.7,2.2,far)*(1.-smoothstep(7.,12.,far))*step(0.,p.y+.7)*.62);
      gl_Position=projectionMatrix*m;
     }else{
      float beat=time*(1.15+drop.y*.5)-drop.w*31.,n=floor(beat),k=fract(beat);
      vec2 at=fract(drop.xy+vec2(n*.618,n*.3819+drop.z))*16.;at=mod(at-cameraPosition.xz,16.)-8.+cameraPosition.xz;
      float inside=step(canal.x,at.y)*step(at.y,canal.y);vec3 p=vec3(at.x,mix(.034,canal.z+.012,inside),at.y);
      vec4 m=viewMatrix*vec4(p+vec3(q.x,0.,-q.y)*(.02+k*mix(.075,.17,inside)),1.);
      ink=vec4(vec3(.09,.12,.17)+lamplight(p)*.28,-(1.-k)*(1.-smoothstep(5.,8.,-m.z))*mix(.3,.72,inside)-.0001);gl_Position=projectionMatrix*m;
     }
     if(abs(ink.a)<.003)gl_Position=vec4(2.,2.,2.,1.);
    }`,
   fragmentShader:`varying vec2 q;varying vec4 ink;void main(){float a;
    if(ink.a>0.)a=(1.-abs(q.x))*(.35+.65*smoothstep(1.,-.7,q.y))*ink.a;
    else{float d=length(q);a=-ink.a*(.4+.6*smoothstep(-.7,.9,q.y+.5*q.x))*(smoothstep(.4,.82,d)*(1.-smoothstep(.8,1.,d))+.3*(1.-smoothstep(.0,.26,abs(d-.36))));}
    gl_FragColor=vec4(ink.rgb*a,1.);}`}));
  rain.name='Drizzle';rain.frustumCulled=false;rain.renderOrder=3;rain.layers.set(1);w.root.add(rain);
 }else{
  const positions=[],params=[],count=w.room?550:1050;
  for(let i=0;i<count;i++){
   let x=w.room?r()*40:r()*64,y=r()*(w.room?6:9),z=w.room?r()*20:r()*28+5;
   if(w.span){const [x0,z0,x1,z1]=w.span;x=x0+x/(w.room?40:64)*(x1-x0);z=z0+(w.room?z/20:(z-5)/28)*(z1-z0)}
   positions.push(x,y,z);params.push(r(),r(),r());
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('param',new T.Float32BufferAttribute(params,3));
  const points=new T.Points(g,new T.ShaderMaterial({uniforms:{...u,ash:{value:w.weather==='ash'?1:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 param;uniform float time,ash;varying vec4 ink;${lamplight.code}void main(){
    vec3 p=position;float w=param.y*41.;
    p.x+=sin(time*.61+w)*.26+ash*.5*sin(time*.23+param.z*9.);p.z+=cos(time*.65+param.x*23.)*.32;
    p.y=mod(p.y+90.-time*(ash>.5?.3+.22*param.x:.124),ash>.5?9.:6.);
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(23.*(.4+param.z)/max(1.,-mv.z),1.,6.);
    // Flakes turn as they sink and catch the light for a moment. Dust glows only in it.
    float glint=.53+.37*sin(time*(1.6+ash*1.7*param.z)+param.y*91.);vec3 lamp=lamplight(p);
    ink=vec4(mix(vec3(.62,.5,.3),vec3(.5,.56,.6),ash)+lamp*mix(.9,.55,ash),(.22+param.x*.55)*(1.-smoothstep(1.,20.,-mv.z))*glint);
   }`,
   fragmentShader:`varying vec4 ink;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.085,.51,length(p))));}`}));
  points.name='Dust';points.frustumCulled=false;w.root.add(points);
 }
 if(!w.room){
  const count=w.yard?6:32,plane=new T.PlaneGeometry(1,1,4,1),a=new T.InstancedBufferGeometry();a.index=plane.index;a.attributes=plane.attributes;a.instanceCount=count;
  const clouds=[];
  // Drifting ground fog: [x, y, z, phase]. A place can lay its own.
  if(w.fumes)for(let i=0;i<count;i++)clouds.push(...w.fumes(i,r),r()*23.94);
  else for(let i=0;i<count;i++)clouds.push(w.yard?(r()-.5)*19:r()*96-8,w.yard?.4+r()*.25:.66+r()*.714,w.yard?(r()-.5)*18:(i%4?18.9+r()*2.9:8.6+r()*21),r()*23.94);
  a.setAttribute('fumes',new T.InstancedBufferAttribute(new Float32Array(clouds),4));
  const mist=new T.Mesh(a,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...u,grain:{value:noise},thick:{value:w.yard?.5:1}},
   vertexShader:`attribute vec4 fumes;varying vec3 v,hue;varying float far,ground;uniform float time,thick;${lamplight.code}
    void main(){
     // Each bank wanders on its own, swells and thins out, and takes the colour
     // of the lamp it drifts past.
     float s=fumes.w,breath=.5+.5*sin(time*(.09+.03*sin(s*3.))+s*2.);v=vec3(uv,s);vec3 p=fumes.xyz;p.x+=sin(time*.11+s)*2.7;p.z+=sin(time*.07+s*2.3)*.6;
     vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=position.xy*vec2(11.+2.4*breath,(2.7+.8*breath)*thick);
     vec3 at=cameraPosition+mv.xyz*mat3(viewMatrix);ground=at.y;
     far=smoothstep(2.,11.,-mv.z)*(.62+.5*breath)*mix(.4,1.,thick);hue=vec3(.092,.165,.205)+lamplight(vec3(at.x,clamp(at.y,1.5,2.7),at.z))*.085;
     gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 v,hue;varying float far,ground;uniform sampler2D grain;uniform float time;
    void main(){vec2 p=v.xy-.5;
     float n=texture2D(grain,vec2(p.x*.031+v.z+time*.0011,p.y*.014+v.z)).r;
     float f=n*.62+.38*texture2D(grain,vec2(p.x*.083-v.z-time*.0006,p.y*.031+n*.012+time*.0013)).g;
     // Torn along the top, lying close to the ground, thinning out before it cuts the floor.
     float s=smoothstep(.5,.06,length(p*vec2(1.,1.+.35*step(0.,p.y)))+(.5-f)*.34);
     gl_FragColor=vec4(hue*(.78+.5*f),s*far*.36*smoothstep(.24,.8,f)*smoothstep(.02,.5,ground));}`}));
  mist.name='Ground fog';mist.frustumCulled=false;w.root.add(mist);
 }
 return time=>{u.time.value=time};
}
export function createView(canvasNode){
 const renderer=new T.WebGLRenderer({canvas:canvasNode,antialias:false,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.047,193);
 see(camera);scene.fog=new T.FogExp2(0x899698,.021);
 const noise=grain(),sky=makeSky(scene,renderer,noise),resolve=makeResolve(renderer),material=masonry(noise),ground=surfaces(renderer,noise),field=lightfield(),flare=haloTexture();
 const sun=new T.DirectionalLight(0xffdaaa,3.54);
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.023;sun.shadow.bias=-.0002;
 Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:1,far:93});
 const hemi=new T.HemisphereLight(0xb8d4ff,0x896650,1.38);
 const points=Array.from({length:2},()=>new T.PointLight(0xffb050,6,7.2,1.5));
 const palm=new T.PointLight(0xffae51,2.1,3.05,1.7),lampglow=glow(flare,0xff9832,1.09,.86);
 scene.add(sun,sun.target,hemi,...points,palm,lampglow);
 const sunlight=new T.Vector3(35,21,6);
 const worlds={},capacity={high:1080,medium:810,low:570};
 let world,hero,changed=false,base=moods.ashgrove,force=true,viewport='auto',panel=true,frame=0,lastHeight=0,lean=false;
 const pace=new Pace(),ready=preparation(renderer,scene,camera,resolve,field.adopt);
 function add(w){
  if(!w.root)throw Error('World missing root');
  worlds[w.id]=w;
  // A lamp with a true in sixth place only brightens what is near: no halo, no draw call.
  w.flares=(w.lamps||[]).filter(l=>!l[5]).map(([x,y,z,lum,col])=>{
   const spread=(w.room?2.06:4.6)*clamp(Math.sqrt((lum??4)/4),.35,1);
   const glowball=glow(flare,col===0x76dcff?col:new T.Color(col||0xffb565).lerp(pale,.35),spread,w.room?.56:.71);
   w.root.add(glowball);
   return {x,y,z,lum:lum??4,col:col??0xffb565,glowball,d:0};
  });
  w.ranked=w.flares.slice();
  field.adopt(w.root);w.air=atmosphere(w,noise);if(w.id==='ashgrove')w.dawn=dawn(w,noise);ground.add(w);w.depths=outline(w.root);
  return w;
 }
 function tone(m){
  base=m;scene.fog.color.set(m.fog);scene.fog.density=m.density;scene.environmentIntensity=m.env;
  const axis=m.axis||[1,0,0],u=sky.material.uniforms;field.u.airAxis.value.set(...axis);u.emberAt.value.set(...axis);
  u.moonAt.value.set(...(m.moon||[.862,.49,.148]));u.ember.value.set(...(m.ember||[.62,.23,.085]));
  field.u.airLow.value.set(m.low);field.u.airEast.value.set(m.east);field.u.airShape.value.set(...m.air);field.u.fieldTone.value.set(m.lamps,m.up,m.fill??1,m.rim??.8);
  sun.color.set(m.sun);sun.intensity=m.sunlight;hemi.color.set(m.hemi[0]);hemi.groundColor.set(m.hemi[1]);hemi.intensity=m.hemi[2];
  renderer.toneMappingExposure=m.exposure;
 }
 function show(w){
  if(typeof w==='string')w=worlds[w];
  if(world===w)return;
  if(world)scene.remove(world.root);
  world=w;scene.add(w.root);const was=pace.at;pace.enter(w.id);if(pace.at!==was)resize();
  sky.visible=!w.room;field.adopt(scene);field.use(w);tone(w.mood||moods[w.id]||moods.ashgrove);
  sunlight.set(...(w.mood?.from||(w.room?[16,26,-26]:[35,21,6])));
  force=true;
 }
 // Thick cold fog for the hound. Zero restores the morning.
 function mood(k){
  if(!world||world.room)return;field.adopt(scene);
  sky.material.uniforms.gloom.value=k*.9;tone(k?moods.hound:world.mood||moods[world.id]);force=true;
 }
 // gently: while playing. Shadows and reflections keep their turn instead of all
 // being drawn anew in the very picture that also gets its new buffers.
 function resize(mode=viewport,isTitle=panel,gently=false){
  viewport=mode;panel=isTitle;
  const ratio=innerWidth/innerHeight,step=steps[pace.at],max=capacity[mode]||(isTitle?902:step[0]);
  camera.aspect=ratio;camera.updateProjectionMatrix();
  const lines=max=>Math.round(Math.min(innerHeight*devicePixelRatio,max,Math.sqrt(max*max*1.86/ratio))),h=lines(max),w=Math.round(h*ratio);
  // A canvas of a new size makes the browser wait for the graphics chip. On
  // "Automatic" it keeps the largest size, the picture fills its lower left
  // corner, and the page stretches that corner over the window, less one row of pixels, so
  // that the empty canvas beside it never blends in.
  const H=mode==='auto'?Math.max(h,lines(steps[0][0])):h,W=mode==='auto'?Math.round(H*ratio):w;
  const ms=mode==='high'||(isTitle&&mode!=='low');lean=mode==='low'||mode==='auto'&&step[1]>0;resolve.lean(lean&&!isTitle);
  if(canvasNode.width!==W||canvasNode.height!==H)renderer.setSize(W,H,false);
  renderer.setViewport(0,0,w,h);canvasNode.style.transform=W===w&&H===h?'':`scale(${W/(w-1)},${H/(h-1)})`;resolve.resize(w,h,ms);
  let mul=lean?.35:ms?.596:.456;
  fine.value=(ms?.7:1.36)/h;ground.resize(w*mul,h*mul);changed=false;if(!gently)force=true;lastHeight=h;pace.settle();
 }
 // Whoever stands nearest throws a shadow away from the lamps: the hero from two
 // of them, two others from the one nearest to them. What the next lamp would give is taken
 // off, so that a shadow fades out before another lamp takes its place.
 const folk=[],power=(a,p)=>a?a.lum/8*Math.max(0,1/(1+((a.x-p.x)**2+(a.z-p.z)**2)*.13)-.05):0;
 function cast(i,p,a,k){
  const w=ground.walker[i],dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||1,l=Math.min(3.4,1.75*d/Math.max(.5,a.y-1.75));
  w.set(p.x,p.z,dx/d*Math.max(.05,l),dz/d*Math.max(.05,l));ground.dusk.setComponent(i,Math.min(.62,k*1.5)*Math.min(1,d));
 }
 function walkers(p){
  ground.dusk.set(0,0,0,0);const lit=world.flares.filter(a=>a.y>1.6&&Math.abs(a.x-p.x)+Math.abs(a.z-p.z)<20);if(!lit.length)return;
  const rank=q=>lit.map(a=>[power(a,q),a]).sort((a,b)=>b[0]-a[0]),r=rank(p);
  for(let i=0;i<2&&r[i];i++)cast(i,p,r[i][1],r[i][0]-(r[2]?.[0]||0)*.8);
  folk.length=0;for(const n of world.npcs||[])if(n.actor?.root.visible)folk.push(n.actor.root.position);
  if(api.rivals)for(const n of api.rivals)if(n.root.visible)folk.push(n.root.position);
  folk.sort((a,b)=>a.distanceToSquared(p)-b.distanceToSquared(p));let i=2;
  for(const q of folk){if(i>3)break;const far=Math.hypot(q.x-p.x,q.z-p.z);if(far>14||q===p)continue;const o=rank(q);if(o[0])cast(i++,q,o[0][1],(o[0][0]-(o[1]?.[0]||0)*.7)*Math.min(1,(14-far)/4))}
 }
 function draw(dt,time,focus,vision=0,localHero=hero,portrait=false,adapt=true){
  // A new size comes right before a picture, so that none is shown half changed.
  if(changed)resize(viewport,panel,true);
  const eye=camera.position;
  camera.updateMatrixWorld();camera.getWorldDirection(forward);
  const player=localHero?.root.position||focus;
  world.update?.(dt,time);world.air(time);world.dawn?.(time);sky.material.uniforms.dawn.value=time;
  if(portrait){
   palm.position.copy(camera.position).addScaledVector(forward,.93);
   palm.position.y+=.34;palm.position.x+=forward.z*1.25;palm.position.z-=forward.x*1.25;
   palm.color.set(0xffcf9c);palm.intensity=7.4;palm.distance=5;lampglow.visible=false;
  }else if(localHero?.lantern&&localHero.root.visible){
   localHero.lantern.getWorldPosition(palm.position);
   lampglow.position.copy(palm.position).addScaledVector(forward,-.123);
   // The flame lights the coat from an arm's length, not from inside the cloth.
   v.set(palm.position.x-player.x,0,palm.position.z-player.z);palm.position.addScaledVector(v.normalize(),.34);
   palm.intensity=(1.74+.11*Math.sin(time*8.46))*(world.room?1.12:.9);palm.color.set(vision>.45?0x68fffa:0xffc68a);
   if(api.blaze){palm.intensity+=api.blaze*26;palm.color.set(0xffe2b0)}
   palm.distance=3.05+api.blaze*8;lampglow.scale.setScalar(.86+api.blaze*2.6);
   lampglow.material.color.copy(palm.color).lerp(pale,.5).lerp(wax,.45);lampglow.visible=true;
  }else {palm.intensity=0;lampglow.visible=false}
  // Faces need shape more than light: less from all sides in a talk.
  // Candles can go out all at once: dim is how much of the lamplight is left.
  const dim=api.dim;field.u.fieldTone.value.x=base.lamps*dim;field.u.fieldTone.value.y=base.up*dim;
  field.u.fieldTone.value.z=(base.fill??1)*(portrait?.25:1);hemi.intensity=base.hemi[2]*(portrait?.62:1);
  let idx=0;
  aim.copy(focus).addScaledVector(forward,2.646);
  for(const a of world.flares){
   v.set(a.x,a.y,a.z);
   a.d=v.distanceToSquared(aim);const off=world.room?.274:.484;
   // Keep the entire halo on the camera side of the glass, including when
   // examining the lamp from below. Offset along this lamp's own sightline.
   a.glowball.position.copy(v).lerp(eye,Math.min(.52,off/Math.max(.05,v.distanceTo(eye))));
   // The frozen lamp only shimmers. It must not outshine the ones that burn.
   a.glowball.material.opacity=(a.col===0x76dcff?.34:1)*clamp(eye.distanceTo(v)*.52-.265,0,1)*clamp((gap.subVectors(v,eye).dot(forward)-.6)*.45,0,1)*(world.room?.61:.844)*(.977+.023*Math.sin(time*5.61+idx))*dim;
   idx++;
  }
  if(force||frame%4===0)nearest(world.depths,eye);
  world.ranked.sort((a,b)=>a.d-b.d);
  for(let i=0;i<points.length;i++){
   const l=points[i],a=world.ranked[i];if(!a){l.intensity=0;continue}
   l.position.set(a.x,a.y-.16,a.z);l.color.set(a.col);l.intensity=a.lum*(a.col===0x76dcff?.5:1)*(world.room?1.05:base.lamp)*(portrait?.38:1)*clamp((200-a.d)/80,0,1)*dim;
  }
  walkers(player);
  if(force||frame%2===0){
   const b=world.room?1.5:3.2;
   sun.target.position.set(Math.round((focus.x+b*forward.x)*5)/5,0,Math.round((focus.z+b*forward.z)*5)/5);
   sun.position.copy(sun.target.position).add(sunlight);
  }
  renderer.shadowMap.needsUpdate=false;
  const stride=panel||portrait||!adapt?6:lean?3:2;
  ground.update(scene,camera,world,time,player,force||frame%stride===1);
  renderer.shadowMap.needsUpdate=force||frame%stride===0;
  resolve.draw(scene,camera,vision,time);
  frame++;force=false;
  if(adapt&&!panel&&viewport==='auto'&&dt>0&&dt<.19&&pace.frame(dt,api.steady))changed=true;
 }
 resize();
 const api={renderer,camera,material,scene,draw,resize,add,show,worlds,ground,
  force(){force=true},adopt:field.adopt,noise,blaze:0,dim:1,rivals:null,mood,get world(){return world},get height(){return lastHeight},ready:ready.all,ahead:ready.ahead,steady:false,
  setHero(h){hero=h},street(){return worlds.ashgrove||add(buildStreet(material))}};
 return api;
}
