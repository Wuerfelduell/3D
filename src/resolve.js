import * as T from 'three';

export function makeResolve(renderer){
  const sceneMap=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
  const u={vision:{value:0}, time:{value:0}, world:{value:sceneMap.texture},px:{value:new T.Vector2()}};
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D world; uniform float vision,time;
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
      vec3 adj=(texture2D(world,v+dir*.43).rgb+texture2D(world,v-dir*.43).rgb)*.5;
      float lum=intensity(adj);
      float w=(lum>hi+.035||lum<lo-.035)?.08:.71;
      vec3 col=mix(center,adj,w*smoothstep(.068,.43,hi-lo));
      vec2 uv=v-.5;
      float vignette=dot(uv,uv);
      col*=1.025-.77*vignette;
      col=mix(col,vec3(.018,.04,.063),.04);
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
  const screen=new T.Camera();
  return {
    resize(w,h,quality){
      const samples=quality?4:0;
      if(samples!==sceneMap.samples){
        sceneMap.dispose();
        sceneMap.samples=samples;
      }
      sceneMap.setSize(w,h);u.px.value.set(1/w,1/h);
    },
    prepare(scene,camera){
      renderer.setRenderTarget(sceneMap);
      renderer.compileAsync(scene,camera);
      renderer.setRenderTarget(null);
    },
    draw(scene,camera,vision=0,time=0){u.vision.value=vision; u.time.value=time;
      renderer.setRenderTarget(sceneMap);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(pass,screen);
    }
  };
}
