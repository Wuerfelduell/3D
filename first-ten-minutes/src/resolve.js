import * as T from 'three';

// Colours brighter than white, without the alpha channel nobody reads: half the
// memory traffic of four half floats. 'speck' in lightfield.js hides its steps.
export const light={format:T.RGBFormat,type:T.UnsignedInt101111Type};

export function makeResolve(renderer){
  const sceneMap=new T.WebGLRenderTarget(1,1,{...light,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  // The glow is soft, so an eighth of the picture's size is enough for it.
  const glowMap=new T.WebGLRenderTarget(1,1,{...light,depthBuffer:false});
  const u={vision:{value:0},lean:{value:0}, time:{value:0}, world:{value:sceneMap.texture},shine:{value:glowMap.texture},px:{value:new T.Vector2()}};
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D world,shine; uniform float vision,time;
    uniform vec2 px;
    float intensity(vec3 col){float x=dot(col,vec3(.29,.57,.14));return x/(x+.35);}
    void main(){
      vec3 center=texture2D(world,v).rgb;
      float a=intensity(texture2D(world,v+px*vec2(-.61,.61)).rgb);
      float b=intensity(texture2D(world,v+px*vec2(.61,.61)).rgb);
      float d=intensity(texture2D(world,v+px*vec2(-.61,-.61)).rgb);
      float e=intensity(texture2D(world,v+px*vec2(.61,-.61)).rgb);
      float lo=min(min(a,b),min(d,e)),hi=max(max(a,b),max(d,e));
      vec2 edge=vec2(d+e-a-b,b+e-a-d);
      vec2 dir=px*clamp(edge/(min(abs(edge.x),abs(edge.y))+.07),-2.6,2.6);
      vec3 col=center;
      if(hi-lo>.068){
       vec3 adj=(textureLod(world,v+dir*.43,0.).rgb+textureLod(world,v-dir*.43,0.).rgb)*.5;
       float lum=intensity(adj);
       float w=(lum>hi+.035||lum<lo-.035)?.08:.71;
       col=mix(center,adj,w*smoothstep(.068,.43,hi-lo));
      }
      vec2 uv=v-.5;
      float vignette=dot(uv,uv);
      vec3 bloom=texture2D(shine,v).rgb;
      col+=bloom*vec3(1.05,.93,.82);
      // Blue in the shadows, amber in the light.
      float tone=intensity(col);
      col*=mix(vec3(.86,.99,1.17),vec3(1.07,1.,.9),smoothstep(.08,.62,tone));
      col*=1.03-.85*vignette;
      if(vision>.001){
        float l=dot(col,vec3(.282,.597,.121));
        float e=clamp((hi-lo)*2.,0.,1.);
        vec3 seer=mix(col,vec3(.16,.684,.85)*l,.77)+vec3(.088,.46,.54)*e;
        seer+=vec3(.02,.155,.138)*pow(max(0.,col.g-col.r),1.25);
        float iris=.28+.058*sin(time*1.64);
        seer*=1.-smoothstep(.085,iris+.18,vignette)*.72;
        col=mix(col,seer,vision);
      }
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  pass.frustumCulled=false;
  const shine=new T.Mesh(pass.geometry,new T.ShaderMaterial({
    uniforms:{world:u.world,px:u.px,lean:u.lean},depthWrite:false,depthTest:false,vertexShader:pass.material.vertexShader,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D world;uniform float lean;uniform vec2 px;
    void main(){
      // Glow from the small copies of the picture.
      vec2 q=px*22.;vec3 soft=vec3(0.),wide=vec3(0.);
      if(lean>.5)soft=wide=(min(textureLod(world,v+q*vec2(1.,.6),5.2).rgb,6.)+min(textureLod(world,v-q*vec2(1.,.6),5.2).rgb,6.))*2.;
      else{
      soft+=min(textureLod(world,v+q*vec2(.38,.92),4.).rgb,6.)+min(textureLod(world,v+q*vec2(-.92,.38),4.).rgb,6.)+min(textureLod(world,v+q*vec2(-.38,-.92),4.).rgb,6.)+min(textureLod(world,v+q*vec2(.92,-.38),4.).rgb,6.);
      q*=3.6;
      wide+=min(textureLod(world,v+q*vec2(.7,.7),5.6).rgb,6.)+min(textureLod(world,v+q*vec2(-.7,.7),5.6).rgb,6.)+min(textureLod(world,v+q*vec2(-.7,-.7),5.6).rgb,6.)+min(textureLod(world,v+q*vec2(.7,-.7),5.6).rgb,6.);
      }
      // The threshold works on brightness. Cut per colour, only red would be left at the rim.
      soft*=.25;wide*=.25;
      float s0=max(soft.r,max(soft.g,soft.b)),w0=max(wide.r,max(wide.g,wide.b));
      vec3 bloom=mix(vec3(s0),soft,.8)*max(0.,1.-.42/max(.01,s0))*.15+mix(vec3(w0),wide,.8)*max(0.,1.-.2/max(.01,w0))*.13;
      gl_FragColor=vec4(bloom,1.);
    }`
  }));
  shine.frustumCulled=false;
  const screen=new T.Camera();let built=false;
  return {
    lean(on){u.lean.value=on?1:0},
    resize(w,h,quality){
      const samples=quality?4:0;
      if(samples!==sceneMap.samples){
        sceneMap.dispose();
        sceneMap.samples=samples;
      }
      sceneMap.setSize(w,h);glowMap.setSize(Math.ceil(w/8),Math.ceil(h/8));u.px.value.set(1/w,1/h);
    },
    // Asks for every shader below a node at once, hidden things included.
    prepare(scene,camera,onto=null){
      renderer.setRenderTarget(sceneMap);
      renderer.compile(scene,camera,onto);
      renderer.setRenderTarget(null);
      if(!built){built=true;renderer.compile(pass,screen);renderer.setRenderTarget(glowMap);renderer.compile(shine,screen);renderer.setRenderTarget(null)}
    },
    draw(scene,camera,vision=0,time=0){u.vision.value=vision; u.time.value=time;
      renderer.setRenderTarget(sceneMap);renderer.render(scene,camera);
      renderer.setRenderTarget(glowMap);renderer.render(shine,screen);
      renderer.setRenderTarget(null);renderer.render(pass,screen);
    }
  };
}
