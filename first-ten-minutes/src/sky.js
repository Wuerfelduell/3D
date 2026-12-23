import * as T from 'three';
import {speck} from './lightfield.js';


export function seeded(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

export function grain() {
  const rand=seeded(45783), data=new Uint8Array(256*256*4);
  for (let i=0;i<data.length;i++) data[i]=rand()*256;
  const map=new T.DataTexture(data,256,256);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipMapLinearFilter; map.magFilter=T.LinearFilter;
  map.generateMipmaps=true; map.needsUpdate=true;
  return map;
}

// Tiled octave noise. Keep the CPU copy so the sky also survives a context reset.
function clouds(){
 const next=seeded(83524),n=512,f=new Float32Array(n*n);
 let size=8;
 for(let a=.505;a>.004;a*=.509){
  const values=Float32Array.from({length:size*size},next);
  const step=n/size,at=(x,y)=>values[(x&(size-1))+(y&(size-1))*size];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let i=x/step|0,j=y/step|0,u=x/step-i,v=y/step-j;
   u=u*u*(3-2*u);v=v*v*(3-2*v);
   f[y*n+x]+=a*((1-v)*(at(i,j)*(1-u)+at(i+1,j)*u)+v*(at(i,j+1)*(1-u)+at(i+1,j+1)*u));
  }
  size*=2;
 }
 const map=new T.DataTexture(Uint8Array.from(f,t=>Math.min(255,t*255)),n,n,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;return map;
}
export function makeSky(scene,renderer,noise,baking=false){
  const sky=new T.Mesh(new T.SphereGeometry(154,48,32),new T.ShaderMaterial({
    uniforms:{skyMap:{value:clouds()},noiseTex:{value:noise},dawn:{value:0},gloom:{value:0},haze:{value:new T.Color(0x1b3138)},
     moonAt:{value:new T.Vector3(.862,.49,.148)},ember:{value:new T.Vector3(.62,.23,.085)},emberAt:{value:new T.Vector3(1,0,0)}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`varying vec3 dir;
      uniform sampler2D skyMap,noiseTex;uniform float dawn,gloom;uniform vec3 haze,moonAt,ember,emberAt;
     ${speck}     float noise(vec2 p){return texture2D(noiseTex,p/256.).r;}
     float smoke(vec2 p){return texture2D(skyMap,p*.125+vec2(.00033*dawn,0.)).r;}
     void main(){
      vec3 ray=normalize(dir);float el=asin(ray.y);
      vec3 moon=normalize(moonAt),d=ray-moon;
      float r=length(d),east=max(0.,dot(ray,emberAt));
      float low=exp(-max(0.,el)*4.2),band=exp(-abs(el-.03)*15.);
      // Night above, a cold blue belt, and the first ember of morning in the east.
      vec3 sky=mix(vec3(.007,.013,.034),vec3(.05,.105,.18),low);
      sky+=ember*band*pow(east,5.)+ember*vec3(.3226,.3913,.8235)*low*low*pow(east,3.);
      float y=max(.025,ray.y+.105);
      vec2 p=ray.xz*1.65/(y+.18);
      p+=.26*vec2(smoke(p*2.),smoke(p*2.+70.));
      float n=smoke(p+vec2(4.,8.)),n2=smoke(p*3.+vec2(3.2,-4.));
      float edge=smoke(p*1.03+vec2(4.,8.)),cloud=n*.78+n2*.22;
      float w=smoothstep(.36,.66,cloud),glow=exp(-r*4.6);
      vec3 dark=mix(vec3(.012,.017,.036),vec3(.035,.06,.095),low);
      vec3 light=mix(vec3(.13,.17,.25),ember*vec3(.8871,1.0435,1.4118),pow(east,4.)*low);
      vec3 billow=dark+(light*(.16+.3*low)+vec3(.42,.54,.72)*glow)*max(0.,(n-edge)*3.4+.5-w*.5);
      sky=mix(sky,billow,w*.95);
      float disc=smoothstep(.034,.0315,r),mark=smoke(vec2(d.z*moon.x-d.x*moon.z,d.y)*vec2(1.14,1.)*9.+3.);
      sky+=vec3(.17,.23,.34)*glow*(1.1-w*.5)+vec3(.35,.45,.6)*exp(-r*26.)*(1.-w*.6);
      sky=mix(sky,vec3(1.05,1.18,1.3)*(.62+.55*mark),disc*(1.-w*.72));
      sky=mix(sky,vec3(.105,.175,.225)+ember*vec3(.6774,.7391,.8235)*pow(east,5.),clamp(exp(-abs(el)*13.)*.55+max(-el*5.,0.),0.,1.));
      sky=mix(sky,haze,gloom);
      gl_FragColor=vec4(max(sky,vec3(.001))*speck(),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false; sky.renderOrder=50;
  if(baking){scene.add(sky);return sky}
  // Build a small specular environment with a dark ground hemisphere.
  function environment(){
  const envStage=new T.Scene();envStage.add(sky);
  const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({color:0x15181d}));
  ground.rotation.x=-Math.PI*.5;ground.position.y=-1;envStage.add(ground);
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(envStage,0,.1,180,{size:64}).texture;
  pmrem.dispose();ground.geometry.dispose();ground.material.dispose();
  scene.environmentIntensity=.84;
  scene.add(sky);
  }
  environment();
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
   const visible=sky.visible;sky.visible=true;environment();sky.visible=visible;
  });
  return sky;
}
