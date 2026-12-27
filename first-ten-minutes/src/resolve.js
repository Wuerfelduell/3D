import * as T from 'three';

// Colours brighter than white, without the alpha channel nobody reads: half the
// memory traffic of four half floats. 'speck' in lightfield.js hides its steps.
export const light={format:T.RGBFormat,type:T.UnsignedInt101111Type};

export function makeResolve(renderer){
  const sceneMap=new T.WebGLRenderTarget(1,1,{...light,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  // The glow is soft, so an eighth of the picture's size is enough for it.
  const glowMap=new T.WebGLRenderTarget(1,1,{...light,depthBuffer:false});
  // Where things meet, less of the sky gets in. Worked out from the depth of the
  // picture at half its size: red is the shade, green the distance.
  sceneMap.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const shadeMap=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,format:T.RGFormat,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter});
  const u={shade:{value:shadeMap.texture},deep:{value:.72},vision:{value:0},lean:{value:0}, time:{value:0}, world:{value:sceneMap.texture},shine:{value:glowMap.texture},px:{value:new T.Vector2()}};
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D world,shine,shade; uniform float vision,time,deep;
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
      if(deep>0.){
       // Four reads at the corners of the small pixels average exactly sixteen of them.
       vec2 s=1./vec2(textureSize(shade,0)),q=(floor(v/s-.5)+1.)*s;
       float dark=(texture2D(shade,q+s).r+texture2D(shade,q-s).r+texture2D(shade,q+vec2(-s.x,s.y)).r+texture2D(shade,q+vec2(s.x,-s.y)).r)*.25;
       // Lamps and lit windows stay as bright as they are.
       col*=mix(vec3(1.),mix(vec3(.02,.03,.055),vec3(1.),dark),deep*(1.-smoothstep(.45,.8,intensity(center))));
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
  const corner={depth:{value:sceneMap.depthTexture},lens:{value:new T.Vector4()},px:u.px};
  const nook=new T.Mesh(pass.geometry,new T.ShaderMaterial({
    uniforms:corner,depthWrite:false,depthTest:false,vertexShader:pass.material.vertexShader,
    fragmentShader:`
    varying vec2 v;uniform highp sampler2D depth;uniform vec4 lens;uniform vec2 px;
    vec3 spot(vec2 at){float d=textureLod(depth,at,0.).r,z=lens.z*lens.w/(lens.w-d*(lens.w-lens.z));return vec3((at*2.-1.)*lens.xy*z,-z);}
    void main(){
      vec3 p=spot(v);float far=-p.z;
      if(far>24.){gl_FragColor=vec4(1.);return;}
      vec2 s=px*2.;
      vec3 a=spot(v+vec2(s.x,0.))-p,b=p-spot(v-vec2(s.x,0.)),c=spot(v+vec2(0.,s.y))-p,d=p-spot(v-vec2(0.,s.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      const float R=.6;
      vec2 reach=min(vec2(.5*R/far)/lens.xy,vec2(.16));
      // Sixteen turns in a square of four by four. The final pass averages just such a square.
      vec2 g=mod(floor(gl_FragCoord.xy),4.),h=floor(g*.5);g-=h*2.;
      float turn=.3927*(4.*mod(2.*g.x+3.*g.y,4.)+mod(2.*h.x+3.*h.y,4.)),sum=0.;
      for(int i=0;i<8;i++){
       float k=(float(i)+.35+.04*turn)/8.4,an=turn+float(i)*2.399;
       vec3 q=spot(v+vec2(cos(an),sin(an))*reach*k)-p;
       float l=dot(q,q),f=max(0.,1.-l/(R*R));
       sum+=f*f*f*max(0.,dot(q,n)-.012-.0022*far)/(l+.008);
      }
      gl_FragColor=vec4(mix(max(0.,1.-sum*R*.62),1.,smoothstep(12.,24.,far)),far/24.,0.,1.);
    }`
  }));
  nook.frustumCulled=false;
  const screen=new T.Camera();let built=false;
  return {
    // How dark corners get. 0 leaves the whole step out.
    deep(k){u.deep.value=k},
    lean(on){u.lean.value=on?1:0},
    resize(w,h,quality){
      const samples=quality?4:0;
      if(samples!==sceneMap.samples){
        sceneMap.dispose();
        sceneMap.samples=samples;
      }
      sceneMap.setSize(w,h);glowMap.setSize(Math.ceil(w/8),Math.ceil(h/8));shadeMap.setSize(Math.ceil(w/2),Math.ceil(h/2));u.px.value.set(1/w,1/h);
    },
    // Asks for every shader below a node at once, hidden things included.
    prepare(scene,camera,onto=null){
      renderer.setRenderTarget(sceneMap);
      renderer.compile(scene,camera,onto);
      renderer.setRenderTarget(null);
      if(!built){built=true;renderer.compile(pass,screen);renderer.setRenderTarget(glowMap);renderer.compile(shine,screen);renderer.setRenderTarget(shadeMap);renderer.compile(nook,screen);renderer.setRenderTarget(null)}
    },
    draw(scene,camera,vision=0,time=0){u.vision.value=vision; u.time.value=time;
      renderer.setRenderTarget(sceneMap);renderer.render(scene,camera);
      if(u.deep.value>0){
       const m=camera.projectionMatrix.elements;corner.lens.value.set(1/m[0],1/m[5],camera.near,camera.far);
       renderer.setRenderTarget(shadeMap);renderer.render(nook,screen);
      }
      renderer.setRenderTarget(glowMap);renderer.render(shine,screen);
      renderer.setRenderTarget(null);renderer.render(pass,screen);
    }
  };
}
