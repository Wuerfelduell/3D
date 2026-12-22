import * as T from 'three';
import {seed} from './station-etching.js';

// The shafts and their projected mullion patterns are constructed from the
// same window corners. Direction matches the sun over the north-east roofs.
export function lightShop(group){
  const pos=[],uv=[],tone=[],kind=[],index=[],motes=[],scale=[],windows=[],rnd=seed(1008);
  function decal(mode,p1,p2,p3,p4,col,a){
    const i=pos.length/3,ink=new T.Color(col);
    pos.push(...p1,...p2,...p3,...p4);
    uv.push(0,0,1,0,1,1,0,1);
    for(let n=0;n<4;n++){tone.push(ink.r,ink.g,ink.b,a);kind.push(mode)}
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function contact(x,z,w,d,a=.67,y=.022){
    const l=x-w*.5,r=x+w*.5,n=z-d*.5,s=z+d*.5;
    decal(0,[l,y,s],[r,y,s],[r,y,n],[l,y,n],0x090604,a)
  }
  function pool(x,z,w,d,a=.25,y=.027,col=0xff9941){
    const l=x-w*.5,r=x+w*.5,n=z-d*.5,s=z+d*.5;
    decal(1,[l,y,s],[r,y,s],[r,y,n],[l,y,n],col,a)
  }
  function windowLight(x,y,z,w,h,turn,main=true){
    windows.push([x,y,z]);
    const c=Math.cos(turn),s=Math.sin(turn),floor=.024;
    const corner=(u,v,f)=>{
      const height=y+v*h;
      return [x+c*u*w-.615*height*f+s*.14,height*(1-f)+floor,z-s*u*w+height*f+c*.14]
    };
    const windowPt=(u,v)=>[x+c*u*w+s*.22,y+v*h,z-s*u*w+c*.22];
    decal(4,windowPt(-1.5,-1),windowPt(1.5,-1),windowPt(1.5,1),windowPt(-1.5,1),0xa2dbea,.16);
    if(!main)return;
    decal(2,corner(-.5,-.5,1),corner(.5,-.5,1),corner(.5,.5,1),corner(-.5,.5,1),0xb4ccf4,.5);
    const color=0xb9d0f6;
    for(const level of [-.42,-.19,.02,.28,.46]){
      decal(3,corner(-.57,level,0),corner(.57,level,0),corner(.72,level,1),corner(-.72,level,1),color,.054);
    }
    for(const u of [-.42,-.16,.16,.42]){
      decal(3,corner(u,-.52,0),corner(u,.52,0),corner(u,.55,1),corner(u,-.55,1),0xbcd4fa,.032);
    }
    for(let i=0;i<80;i++){
      const p=corner(rnd()-.5,rnd()-.5,rnd()*.98);
      motes.push(...p);scale.push(rnd()*1.25+.32)
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('rgba',new T.Float32BufferAttribute(tone,4));
    geo.setAttribute('kind',new T.Float32BufferAttribute(kind,1));geo.setIndex(index);
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      vertexShader:'attribute vec4 rgba;attribute float kind;varying vec4 col;varying float type;varying vec2 p;void main(){p=uv;type=kind;col=rgba;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:[
        'varying vec4 col;varying float type;varying vec2 p;',
        'void main(){vec2 v=abs(p*2.-1.);float k=length(v);float a;',
        'if(type<.5){a=pow(clamp(1.-pow(v.x,3.)-pow(v.y,3.),0.,1.),1.8);}',
        'else if(type<1.5){a=pow(clamp(1.-k,0.,1.),2.2);}',
        'else if(type<2.5){vec2 b=abs(fract(p*vec2(4.,3.))-.5);',
        'a=smoothstep(.01,.18,1.-max(v.x,v.y))*mix(.09,1.,1.-smoothstep(.405,.495,max(b.x,b.y)));',
        'a*=.4+.42*p.y;}',
        'else if(type<3.5){float l=pow(1.-p.y,.95);float spokes=smoothstep(.08,.38,abs(sin(p.x*12.566)));',
        'a=(1.-v.x*v.x*v.x)*l*mix(.36,1.,spokes)*(.55+.35*sin(44.*p.x)+.1*sin(112.*p.x));}',
        'else{a=pow(clamp(1.-k*k,0.,1.),2.3);}',
        // Light shafts thin out close to the eye, so they never veil a face.
        'if(type>2.5)a*=.3+.7*smoothstep(2.,7.,1./gl_FragCoord.w);',
        'gl_FragColor=vec4(col.rgb,col.a*a);',
        '#include <tonemapping_fragment>',
        '#include <colorspace_fragment>',
        '}'].join('\n')
    });
    const layers=new T.Mesh(geo,material);layers.name='Shafts, window light & contact shadows';layers.renderOrder=1;group.add(layers);
    const points=new T.BufferGeometry();
    points.setAttribute('position',new T.Float32BufferAttribute(motes,3));points.setAttribute('size',new T.Float32BufferAttribute(scale,1));
    const time={value:0};
    const dust=new T.Points(points,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},
      vertexShader:[
        'uniform float time;attribute float size;varying float a;',
        'void main(){float n=position.x*4.+position.y+position.z*5.;vec3 p=position;',
        'p+=vec3(.18*sin(n+time*.41),.15*cos(n+time*.29),.23*cos(n+time*.27));',
        'vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;',
        'gl_PointSize=clamp(11.*size/-mv.z,.65,3.8);a=(.35+.24*sin(time*1.3+n))*smoothstep(-16.,-3.,mv.z);}'
      ].join('\n'),
      fragmentShader:'varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;gl_FragColor=vec4(1.,.79,.45,a*(1.-smoothstep(.07,1.,dot(p,p))));}'
    }));
    dust.name='Dust in the morning light';dust.renderOrder=2;group.add(dust);
    return t=>{time.value=t}
  }
  return {windows,contact,pool,windowLight,finish}
}
