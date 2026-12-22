import * as T from 'three';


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
    uniforms:{skyMap:{value:clouds()},noiseTex:{value:noise},dawn:{value:0},gloom:{value:0},haze:{value:new T.Color(0x4a5d62)}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`varying vec3 dir;
      uniform sampler2D skyMap,noiseTex;uniform float dawn,gloom;uniform vec3 haze;
     float noise(vec2 p){return texture2D(noiseTex,p/256.).r;}
     float smoke(vec2 p){return texture2D(skyMap,p*.125+vec2(.00033*dawn,0.)).r;}
     void main(){
      vec3 ray=normalize(dir);float el=asin(ray.y);
      vec3 sun=normalize(vec3(1.,.223,.153));
      vec3 d=ray-sun;
      float r=length(d),a=atan(d.y,d.z);
      float halo=exp(-r*3.2);
      float amb=exp(-abs(el-.08)*3.9);
      float sunward=exp(-r*1.41);
      vec3 sky=mix(vec3(.009,.021,.043),vec3(.22,.38,.48),amb);
      sky+=vec3(1.,.51,.19)*(.26*amb+halo*1.41);
      float y=max(.025,ray.y+.105);
      vec2 p=ray.xz*1.65/(y+.18);
      p+=.26*vec2(smoke(p*2.),smoke(p*2.+70.));
      float n=smoke(p+vec2(4.,8.));
      float n2=smoke(p*3.+vec2(3.2,-4.));
      float edge=smoke(p*1.03+vec2(4.,8.));
      float cloud=n*.78+n2*.22;
      float w=smoothstep(.33,.63,cloud);
      vec3 dark=mix(vec3(.025,.037,.060),vec3(.13,.14,.164),amb);
      dark*=.52+.48*(1.-smoothstep(.25,.68,cloud));
      vec3 light=mix(vec3(.34,.38,.45),vec3(1.5,.74,.32),sunward);
      vec3 billow=dark + light*(.075+.6*halo)*max(0.,(n-edge)*3.+.54-w*.56);
      sky=mix(sky,billow,w*.97);
      float shaft=noise(vec2(31.*a,.14))*.6+noise(vec2(117.*a,.47))*.24+noise(vec2(191.*a,.9))*.1;
      float fog=exp(-abs(el-.026)*11.);
      sky+=vec3(1.,.46,.17)*(halo*.37+halo*halo*(shaft*1.22+.17))*(1.15-cloud);
      vec3 horizon=mix(vec3(.283,.399,.454),vec3(1.29,.72,.38),sunward);
      sky=mix(sky,horizon,clamp(fog*.78+max(-el*5.,0.),0.,1.));
      float disc=.064-r;
      sky+=vec3(1.,.505,.16)*exp(-r*12.)*2.7+vec3(7.7,5.25,2.1)*smoothstep(-.002,.001,disc);
      float wisps=smoke(vec2(ray.x*6.+52.,ray.y*29.-ray.z*2.));
      sky=mix(sky,vec3(.76,.38,.17)*(.45+halo),smoothstep(.59,.78,wisps)*(1.-smoothstep(.045,.25,el))*.68);
      sky=mix(sky,haze,gloom);
      gl_FragColor=vec4(max(sky,vec3(.001)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false; sky.renderOrder=50;
  if(baking){scene.add(sky);return sky}
  // Build a small specular environment with a dark ground hemisphere.
  function environment(){
  const envStage=new T.Scene();envStage.add(sky);
  const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({color:0x443d39}));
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
