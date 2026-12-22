import * as T from 'three';
import {canvas,rnd,clamp} from './carve.js';
// A wrap-safe, beveled cobble relief. Store tangent normal XY, stone brightness
// and recess depth in one texture. The boards use the same shader with a
// separate set of longitudinal grain, nail marks and staggered end joints.
function relief(timber){
 const W=768,rand=rnd(timber?3624:89824),sample=new Float32Array(W*W),data=new Uint8Array(W*W*4);
 const rows=timber?18:16,cols=timber?2:9;
 const frac=t=>t-Math.floor(t),sat=n=>Math.min(Math.max(n,0),1);
 for(let row=0;row<rows;row++){
  const h=W/rows, offset=rand(),w=W/cols;
  const stones=Array.from({length:cols},()=>[.63+.32*rand(),rand()*10-5,rand()*.9]);
  for(let y=Math.round(row*h);y<Math.round((row+1)*h);y++)for(let x=0;x<W;x++){
   const vy=(y+.5)/h-row,ux=(x+.5)/w+offset,cell=stones[Math.floor(ux)%cols],i=y*W+x;
   const a=(frac(ux)-.5)*w,b=(vy-.5)*h;
   const u=Math.abs(a)-(w*.5),v=Math.abs(b)-(h*.5);
   const grit=rand(),warp=Math.sin(x*.115+y*.18)+.45*Math.sin(x*.31-y*.21);
   const radius=timber?.23:7.3+cell[1];
   const qx=u+radius,qy=v+radius;
   const d=radius-(Math.hypot(Math.max(0,qx),Math.max(0,qy))+Math.min(0,Math.max(qx,qy)))-(timber?0:(grit*.7+warp*.9));
   let relief=sat((d-(timber?.1:1.04))/(timber?2:5.74));
   const phase=x*.02+cell[1]*.7;
   const noise=Math.sin(phase*3.93+y*.29)+Math.sin(x*.09-y*.072)+Math.sin(x*.032+1.4*phase);
   const grain=timber?Math.sin((b+Math.sin(phase*1.53)*1.5+Math.sin(x*.048)*.48)*1.175)+Math.cos(b*3.52+Math.sin(phase)*5):noise;
   const nail=timber&&Math.hypot(u+9,v+7.6)<1.9;
   const s=cell[0]*(.89+(grit-.5)*.19+grain*.052+noise*.036);
   sample[i]=nail?0:relief*(.79+cell[2]*.263+grain*.018+noise*.008+grit*.013);
   data[i*4+2]=Math.floor(255*sat(s*(.55+.45*relief)*(nail?.16:1)));
   data[i*4+3]=Math.floor(255*sat(timber?relief:relief*.65+.35*sat(d*.075)));
  }
 }
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const i=y*W+x,h=(u,v)=>sample[((v+W)%W)*W+(u+W)%W];
  data[i*4]=clamp(Math.round(128+(h(x-1,y)-h(x+1,y))*112),0,255);
  data[i*4+1]=clamp(Math.round(128+(h(x,y-1)-h(x,y+1))*112),0,255);
 }
 const t=new T.DataTexture(data,W,W);t.wrapS=t.wrapT=T.RepeatWrapping;
 t.generateMipmaps=true;t.anisotropy=4;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
 return t;
}
function aoMap(world){
 const w=world.room?768:1300,h=512,scale=world.room?18:12;
 const ox=world.room?-2:-10,oz=world.room?-3:0;
 const t=canvas(w,h,c=>{
  c.fillStyle='white';c.fillRect(0,0,w,h);
  c.save();c.scale(scale,scale);c.translate(-ox,-oz);c.globalCompositeOperation='multiply';
  for(let [a,b,x,z] of world.shades||world.blocks){
   const s=world.room?.48:.73;
   c.save();c.shadowColor='#080a0b';c.shadowBlur=s*scale;c.fillStyle='#484440';c.globalAlpha=.74;
   c.fillRect(a,b,Math.max(.18,x-a),Math.max(.19,z-b));c.restore();
  }
  for(const [x,z,r,alpha=.72] of world.blots||[]){
   const grad=c.createRadialGradient(x,z,0,x,z,r);
   grad.addColorStop(0,'rgba(8,7,5,'+alpha+')');grad.addColorStop(1,'rgba(3,3,3,0)');
   c.fillStyle=grad;c.fillRect(x-r,z-r,r*2,r*2);
  }
  c.restore();
 });t.flipY=false;t.needsUpdate=true;
 return [t,new T.Vector4(ox,oz,scale/w,scale/h)];
}
export function surfaces(renderer,noise){
 const cam=new T.PerspectiveCamera(),ref=new T.WebGLRenderTarget(600,340,{type:T.HalfFloatType});
 const tex=relief(false),wood=relief(true),vp=new T.Matrix4(),clock={value:0},heel={value:new T.Vector2()},foot={value:new T.Vector3(-99,-99,-10)};
 const forward=new T.Vector3(),look=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
 function add(world){
  const group=new T.Group();world.root.add(group);world.surfaces=group;
  const [ink,box]=aoMap(world);
  function patch(kind,regions){
   const m=new T.MeshPhongMaterial({color:0xffffff,specular:0x5b5757,shininess:59});
   m.customProgramCacheKey=()=>kind;
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{relief:{value:kind==='wood'?wood:tex},grain:{value:noise},mirrorTex:{value:ref.texture},refVP:{value:vp},mapAO:{value:ink},aoBox:{value:box},heel,foot,clock});
    s.vertexShader='varying vec3 floorP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n floorP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=`varying vec3 floorP;
     uniform sampler2D relief,grain,mirrorTex,mapAO;
     uniform vec4 aoBox;
     uniform mat4 refVP;
     uniform float clock; uniform vec2 heel; uniform vec3 foot;
     #define ${kind.toUpperCase()}_PASS
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=floorP.xz;
     float ao=texture2D(mapAO,(p-aoBox.xy)*aoBox.zw).r;
     ao*=.38+.62*smoothstep(.03,.54,distance(p,heel));
     vec2 n;float wet=1.;
     vec3 stone;
     float high=1.;
     #ifdef WATER_PASS
      vec2 rip=texture2D(grain,p*vec2(.045,.127)+vec2(.009,-.022)*clock).xy-.5;
      rip+=.55*(texture2D(grain,p*vec2(.013,.079)-vec2(.001,.036)*clock).xy-.5);
      n=.13*rip;
      n.y+=.043*sin(p.x*3.54+p.y*7.+clock*2.);
      stone=vec3(.014,.054,.06);
     #else
      float wax=texture2D(grain,p*.0029).r*.52+texture2D(grain,p*.0094).b*.31+texture2D(grain,p*.0266).g*.17;
      vec4 flag=texture2D(relief,p/${kind==='wood'?'4.2':'3.94'});
      high=flag.a;n=(flag.rg-.5);
      #ifdef WOOD_PASS
       wet=.34+.29*wax;
       stone=vec3(.34,.15,.062)*flag.b*(.84+.25*wax);
       n*=.32;
      #else
       wet=smoothstep(.316,.756,wax);
       stone=mix(vec3(.114,.112,.116),vec3(.204,.191,.17),wax)*flag.b;
       stone*=.74+.26*flag.a;
       n*=.76-wet*.5;
       float age=clock-foot.z;
       float wave=distance(p,foot.xy);
       n.y+=cos(wave*59.-age*44.)*.02*(1.-smoothstep(.028,.158,abs(wave-age*.9)))*(1.-smoothstep(.18,.62,age));
      #endif
     #endif
     diffuseColor.rgb=stone;`)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(mat3(viewMatrix)*vec3(n.x,1.,n.y));')
    .replace('#include <opaque_fragment>',`
     vec3 eyeRay=normalize(cameraPosition-floorP);
     vec4 h=refVP*vec4(floorP,1.);
     vec2 at=h.xy/h.w*.5+.5;
     vec2 off=(mat3(viewMatrix)*vec3(n.x,.0,n.y)).xy;
     float fres=pow(max(0.,1.-eyeRay.y),3.0);
     #ifdef WATER_PASS
      at+=vec2(off.x*.057,n.y*.278+off.y*.166);
      float amt=.49+fres*.28;
      vec2 blur=vec2(.0009,.0026);
     #else
      at+=vec2(off.x*.123,(n.y*.52+n.x*.33+off.y)*.295);
      float amt=(.061+.238*fres+.22*wet)*(.18+.82*high);
      #ifdef WOOD_PASS
       amt*=.72;
      #endif
      vec2 blur=vec2(.0013,.0036)*(1.79-wet);
     #endif
     vec3 echo=texture2D(mirrorTex,at).rgb*.44;
     echo+=(texture2D(mirrorTex,at+blur).rgb+texture2D(mirrorTex,at-blur).rgb)*.28;
     outgoingLight=(outgoingLight*(1.-wet*.25)+min(echo,vec3(4.5))*amt)*max(.15,ao);
     #include <opaque_fragment>`);
   };
   for(let [a,b,c,d,y=0] of regions){
    const floor=new T.Mesh(new T.PlaneGeometry(c-a,d-b),m);
    floor.position.set((a+c)*.5,y,(b+d)*.5);floor.rotation.x=-Math.PI*.5;floor.receiveShadow=true;group.add(floor);
   }
  }
  if(world.room)patch('wood',[[-3,-4,43,26]]);
  else if(world.yard)patch('stone',[[-22,-20,22,20]]);
  else {
   patch('stone',[[-27,-2,120,16.58],[-27,23.42,120,40],[35.32,16.56,42.68,23.44],[84.3,16.56,91.7,23.44]]);
   patch('water',[[-27,16.54,120,23.46,-.69]]);
  }
 }
 return {
  add,step(x,z,t){foot.value.set(x,z,t)},
  resize(w,h){ref.setSize(Math.round(w),Math.round(h))},
  update(scene,camera,world,t,p,refresh){
   clock.value=t;heel.value.set(p.x,p.z);if(!refresh)return;
   world.surfaces.visible=false;
   camera.getWorldDirection(forward);cam.position.copy(camera.position);cam.position.y*=-1;
   forward.y*=-1;look.addVectors(cam.position,forward);
   cam.up.set(0,-1,0);cam.lookAt(look);cam.projectionMatrix.copy(camera.projectionMatrix);
   cam.updateMatrixWorld();const pr=cam.projectionMatrix.elements;
   pr[0]*=.89;pr[5]*=.935;
   // Oblique near plane keeps underground geometry out of the street reflection.
   plane.normal.set(0,1,0);plane.constant=.007;plane.applyMatrix4(cam.matrixWorldInverse);
   clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
   q.set((Math.sign(clip.x)+pr[8])/pr[0],(Math.sign(clip.y)+pr[9])/pr[5],-1,(1+pr[10])/pr[14]);
   clip.multiplyScalar(2/clip.dot(q));pr[2]=clip.x;pr[6]=clip.y;pr[10]=clip.z+1;pr[14]=clip.w;
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   renderer.setRenderTarget(ref);renderer.render(scene,cam);renderer.setRenderTarget(null);
   world.surfaces.visible=true;
  }
 };
}
