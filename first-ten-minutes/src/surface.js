import * as T from 'three';
import {canvas,rnd,clamp} from './carve.js';
import {courses} from './relief.js';
import {light} from './resolve.js';
// Floor boards: slope, brightness and recess depth in one texture, with
// longitudinal grain, nail marks and staggered end joints.
function boards(){
 const timber=true;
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
// What stands in front of a lamp throws a soft shadow on the floor. Drawn once per
// place into the green of the plan: how much of all lamplight still arrives there.
function lampShadows(world,plan,ox,oz,scale){
 const W=plan.width,H=plan.height,ctx=plan.getContext('2d'),image=ctx.getImageData(0,0,W,H),all=new Float32Array(W*H).fill(.03),free=new Float32Array(W*H).fill(.03);
 const R=world.room?8:11,el=document.createElement('canvas'),S=el.width=el.height=Math.ceil(R*2*scale),c=el.getContext('2d',{willReadFrequently:true}),near=(a,b,x)=>Math.max(a-x,0,x-b);
 for(const [x,y,z,lum=4] of world.lamps||[]){
  if(y<.5)continue;
  const i0=Math.round((x-R-ox)*scale),j0=Math.round((z-R-oz)*scale);c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(0,0,S,S);c.fillStyle='#000';
  for(const [a,b,p,q,h=1] of world.blocks){
   // Not what the lamp hangs on, and nothing too low to matter.
   if(h<.25||near(a,p,x)+near(b,q,z)>R||near(a,p,x)<.3&&near(b,q,z)<.3)continue;
   const k=h>y-.12?14:Math.min(14,y/(y-h)),pts=[[a,b],[p,b],[p,q],[a,q]].flatMap(([u,w])=>[[u,w],[x+(u-x)*k,z+(w-z)*k]]);
   // Railings let most of the light through.
   c.globalAlpha=h>1.1&&h<1.25&&Math.min(p-a,q-b)<.7?.3:.92;
   pts.sort((u,w)=>u[0]-w[0]||u[1]-w[1]);const hull=[];
   for(const list of [pts,pts.slice().reverse()]){const base=hull.length;for(const t of list){while(hull.length>=base+2){const [u,w]=hull.slice(-2);if((w[0]-u[0])*(t[1]-u[1])-(w[1]-u[1])*(t[0]-u[0])>0)break;hull.pop()}hull.push(t)}hull.pop()}
   c.beginPath();for(const [u,w] of hull)c.lineTo((u-ox)*scale-i0,(w-oz)*scale-j0);c.fill();
  }
  const m=c.getImageData(0,0,S,S).data;
  for(let j=Math.max(0,-j0);j<S&&j+j0<H;j++)for(let i=Math.max(0,-i0);i<S&&i+i0<W;i++){
   const u=(i-S/2)/scale,w=(j-S/2)/scale,d=u*u+w*w,s=lum/8*(world.room?1/(1+d*.55):1/(1+d*.13))*Math.max(0,1-d/(R*R));if(s<=0)continue;
   const at=(j+j0)*W+i+i0;all[at]+=s;free[at]+=s*m[(j*S+i)*4]/255;
  }
 }
 // A small blur is the penumbra.
 const r=Math.round(scale*.13),row=new Float32Array(Math.max(W,H));let v=free.map((n,i)=>n/all[i]);
 for(const [n,m,a,b] of [[H,W,W,1],[W,H,1,W]])for(let j=0;j<n;j++){
  let sum=0;for(let i=-r;i<=r;i++)sum+=v[j*a+Math.min(m-1,Math.max(0,i))*b];
  for(let i=0;i<m;i++){row[i]=sum/(2*r+1);sum+=v[j*a+Math.min(m-1,i+r+1)*b]-v[j*a+Math.max(0,i-r)*b]}
  for(let i=0;i<m;i++)v[j*a+i*b]=row[i];
 }
 for(let i=0;i<W*H;i++)image.data[i*4+1]=Math.round(255*v[i]);
 ctx.putImageData(image,0,0);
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
 });lampShadows(world,t.image,ox,oz,scale);t.flipY=false;t.needsUpdate=true;
 return [t,new T.Vector4(ox,oz,scale/w,scale/h)];
}
export function surfaces(renderer,noise){
 const cam=new T.PerspectiveCamera(),ref=new T.WebGLRenderTarget(600,340,light);
 let size=null;
 const tex=courses(1024,{rows:14,cols:8,seed:89824,wave:4,round:13,edge:9,joint:1.5,uneven:.32,rough:1.25,slope:100,lean:.3}),wood=boards(),vp=new T.Matrix4(),clock={value:0},heel={value:new T.Vector2()},walker={value:Array.from({length:4},()=>new T.Vector4())},dusk={value:new T.Vector4()},foot={value:new T.Vector3(-99,-99,-10)};
 const forward=new T.Vector3(),look=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
 function add(world){
  const group=new T.Group();world.root.add(group);world.surfaces=group;
  const [ink,box]=aoMap(world);
  const gutters=world.room||world.yard||world.grounds?'0.':'max(1.-abs(p.y-13.7)*1.7,max(1.-abs(p.y-7.65)*1.9,1.-abs(p.y-26.45)*1.9))';
  function patch(kind,regions){
   const m=new T.MeshPhongMaterial({color:0xffffff,specular:0x5b5757,shininess:59});
   m.customProgramCacheKey=()=>kind+gutters.length;
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{relief:{value:kind==='wood'?wood:tex},grain:{value:noise},mirrorTex:{value:ref.texture},refVP:{value:vp},mapAO:{value:ink},aoBox:{value:box},walker,dusk,heel,foot,clock});
    s.vertexShader='varying vec3 floorP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n floorP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=`varying vec3 floorP;
     uniform sampler2D relief,grain,mirrorTex,mapAO;
     uniform vec4 aoBox,walker[4],dusk;
     uniform mat4 refVP;
     uniform float clock; uniform vec2 heel; uniform vec3 foot;
     #define ${kind.toUpperCase()}_PASS
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=floorP.xz;
     vec2 plan=texture2D(mapAO,(p-aoBox.xy)*aoBox.zw).rg;float ao=plan.r;
     #ifndef WATER_PASS
      // People stand in the light as well: a long soft shadow away from each lamp.
      lampShade=plan.g;
      for(int i=0;i<4;i++)if(dusk[i]>.01){
       vec2 a=p-walker[i].xy,b=walker[i].zw;float t=clamp(dot(a,b)/dot(b,b),0.,1.);
       lampShade*=1.-dusk[i]*(1.-.6*t)*(1.-smoothstep(.1+.05*t,.27+.24*t,length(a-b*t)));
      }
     #endif
     ao*=.38+.62*smoothstep(.03,.54,distance(p,heel));
     vec2 n;float wet=1.;
     vec3 stone;
     float high=1.;
     #ifdef WATER_PASS
      // Two sheets of small waves slide across each other, and a slow swell
      // bends with them, so no two crests are parallel.
      vec3 fine=texture2D(grain,p*vec2(.047,.118)+vec2(.009,-.021)*clock).rgb-.5;
      vec3 broad=texture2D(grain,vec2(p.x*.9+p.y*.32,p.y*.9-p.x*.3)*vec2(.017,.061)-vec2(.003,.027)*clock+fine.xy*.012).rgb-.5;
      vec2 rip=fine.xy+.75*broad.xy;
      n=.125*rip;
      // The small waves melt into a sheen before they are finer than a pixel.
      float close=exp(-.0022*dot(cameraPosition-floorP,cameraPosition-floorP)),swell=p.x*1.3+p.y*4.6+clock*1.45+broad.z*9.,cross_=p.x*3.7-p.y*2.3+clock*1.9+fine.z*6.;
      n+=close*(vec2(.011,.034)*sin(swell)+vec2(-.024,.016)*sin(cross_));
      float crest=smoothstep(.7,1.5,sin(swell)*.6+sin(cross_)*.45+fine.z*1.4)*close;
      // Where it laps against the wall it is lighter and never still.
      float lap=smoothstep(.5,.66,ao)*(1.-smoothstep(.7,.93,ao))*smoothstep(-.12,.3,fine.x+.32*sin(clock*1.1+p.x*.7+broad.y*8.));
      stone=vec3(.013,.05,.057)+vec3(.022,.042,.05)*crest+vec3(.05,.075,.085)*lap;
     #else
      float wax=texture2D(grain,p*.0034).r;vec3 grit=texture2D(grain,p*.27).rgb;float fleck=grit.b;
      vec4 flag=texture2D(relief,p/${kind==='wood'?'4.2':'4.6'});
      n=flag.rg-.5;
      #ifdef WOOD_PASS
       high=flag.a;
       wet=.34+.29*wax;
       stone=vec3(.34,.15,.062)*flag.b*(.84+.25*wax);
       n*=.32;
      #elif defined(SAND_PASS)
       // Trodden sand and sawdust, dry.
       vec3 drift=texture2D(grain,p*vec2(.21,.33)).rgb,bits=texture2D(grain,p*1.7).rgb;
       n=.09*(drift.rg-.5)+.13*(bits.rg-.5);wet=-.2;
       stone=mix(vec3(.24,.145,.045),vec3(.4,.265,.085),drift.b)*(.68+.62*bits.b)*(.8+.4*wax);
       stone=mix(stone,vec3(.42,.3,.15),smoothstep(.71,.8,bits.g)*.5);
      #else
       high=smoothstep(.02,.42,flag.b);
       // Water stands in hollows and in the gutters beside the kerbs.
       float low=texture2D(grain,p*.0061+.37).g;
       float gutter=${gutters};
       float pool=smoothstep(.57,.66,low*.7+wax*.24+.02+gutter*.24-flag.b*.07);
       wet=max(.42+.4*smoothstep(.3,.72,wax),pool);
       stone=mix(vec3(.07,.086,.112),vec3(.134,.115,.104),smoothstep(.2,.95,flag.a))*(.34+1.3*flag.b)*(.72+.56*fleck);
       stone=mix(vec3(.017,.02,.024),stone,high);
       stone=mix(stone,vec3(.031,.052,.027),(1.-high)*smoothstep(.45,.62,low)*.85);
       stone*=1.-.45*pool;
       high=max(high,pool);
       n=(n*.62+(grit.rg-.5)*.05)*(1.-pool*.9);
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
      float amt=(.05+.3*fres+.34*wet*wet)*(.14+.86*high);
      #ifdef WOOD_PASS
       amt*=.72;
      #endif
      #ifdef SAND_PASS
       amt*=.3;
      #endif
      vec2 blur=vec2(.0013,.0036)*(1.79-wet);
     #endif
     vec3 echo;
     #ifdef STONE_PASS
      // Damp stone draws every light out into a long streak, standing water keeps it clear.
      float reach=mix(.058,.009,smoothstep(.72,1.,wet))*(.7+.6*flag.a);
      vec2 a=vec2(.0012,reach*.3),b=vec2(-.0016,reach);
      if(distance(cameraPosition,floorP)>17.)echo=(textureLod(mirrorTex,at+a*1.4,0.).rgb+textureLod(mirrorTex,at-a*1.4,0.).rgb)*.5;
      else{
       echo=(textureLod(mirrorTex,at+a,0.).rgb+textureLod(mirrorTex,at-a,0.).rgb)*.33;
       echo+=(textureLod(mirrorTex,at+b,0.).rgb+textureLod(mirrorTex,at-b,0.).rgb)*.17;
      }
     #else
      echo=texture2D(mirrorTex,at).rgb*.44;
      echo+=(texture2D(mirrorTex,at+blur).rgb+texture2D(mirrorTex,at-blur).rgb)*.28;
     #endif
     outgoingLight=(outgoingLight*(1.-wet*.25)+min(echo,vec3(4.5))*amt)*max(.15,ao);
     #include <opaque_fragment>`);
   };
   for(let [a,b,c,d,y=0] of regions){
    const floor=new T.Mesh(new T.PlaneGeometry(c-a,d-b),m);
    floor.position.set((a+c)*.5,y,(b+d)*.5);floor.rotation.x=-Math.PI*.5;floor.receiveShadow=true;floor.renderOrder=1;group.add(floor);
   }
  }
  // A place can bring its own floors: [kind, [[x0, z0, x1, z1, y]]].
  if(world.grounds)for(const [kind,regions] of world.grounds)patch(kind,regions);
  else if(world.room)patch('wood',[[-3,-4,43,26]]);
  else if(world.yard)patch('stone',[[-22,-20,22,20]]);
  else {
   patch('stone',[[-27,-2,120,16.58],[-27,23.42,120,40],[35.32,16.56,42.68,23.44],[84.3,16.56,91.7,23.44]]);
   patch('water',[[-27,16.54,120,23.46,-.69]]);
  }
 }
 return {
  add,walker:walker.value,dusk:dusk.value,step(x,z,t){foot.value.set(x,z,t)},
  // The old reflection stays in use until the next one is drawn.
  resize(w,h){size=[Math.round(w),Math.round(h)]},
  update(scene,camera,world,t,p,refresh){
   clock.value=t;heel.value.set(p.x,p.z);world.visitor=p;if(!refresh)return;if(size){ref.setSize(...size);size=null}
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
