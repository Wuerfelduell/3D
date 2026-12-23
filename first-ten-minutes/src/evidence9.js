import * as T from 'three';
import {Orbit} from './clue-craft9.js';
import {Contact} from './clue-craft2.js';
import {lights} from './evidence2.js';
import {canvas} from './carve.js';
import {shot} from './evidence3.js';
import {lenses,slippers,letters,blotter,chart,starLedger,rim,posters,ticket} from './clue-models9.js';
// Physical traces of the ninth case and the close-ups that show them. The
// positions belong to plans9.js and CASE9.md.
const PI=Math.PI;
export const places={lenses9:[14.2,.78,4.6],slippers:[12.2,0,17.9],letters9:[5.76,.862,5.44],blotter9:[5.14,.872,5.95],karte9:[3.5,1.9,8.6],ledger9:[6.17,1.52,16.8],scope9:[9.6,1.55,11.9],krater_rim:[29.6,0,23.4],steckbrief:[22,1.6,19.38],zettel9:[15.2,.8,13.2]};
const desk=.82,wall=PI/2-.29,shelf=2.45;
export const views={
 lenses9:shot([14.35,1.78,6.35],[14.2,.86,4.62],42),letters9:shot([6.44,1.74,6.08],[5.76,.93,5.43],25,.34),blotter9:shot([5.87,1.62,6.62],[5.09,.93,5.9],27,.36),karte9:shot([5.95,1.84,9.15],[3.5,1.88,8.6],34,.36),
 ledger9:shot([6.95,1.6,15.78],[6.17,1.52,16.8],33),scope9:shot([8.65,1.72,13.1],[9.6,1.55,11.9],40,.3),krater_rim:shot([29.05,1.15,25.2],[29.6,.06,23.4],36),
 steckbrief:shot([22,1.62,17.3],[22,1.58,19.38],46,.33),zettel9:shot([15.25,1.42,13.72],[15.22,.8,13.23],24,.36)
};
function put(root,id,[x,y,z],angle,far,fn,shadow=true){
 const g=new Orbit(),lod=new T.LOD();fn(g);lod.position.set(x,y,z);lod.rotation.y=angle;
 lod.addLevel(g.build(id,null,shadow),0);lod.addLevel(new T.Object3D(),far);lod.name=id;root.add(lod);return lod;
}
// The ledger between the worlds: pages of cold light, and one star after the other lights up.
export function ghostBook(){
 const g=new Orbit();starLedger(g);const u={time:{value:0},force:{value:0},map:{value:g.material.map}},m=new T.Mesh(g.build('ledger9',null,false).geometry,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 q;varying vec3 p;void main(){q=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float time,force;varying vec2 q;varying vec3 p;void main(){vec3 c=texture2D(map,q).rgb;float l=dot(c,vec3(.33)),row=floor((.15-p.y)/.055),on=smoothstep(.62,.95,l)*step(.14,p.x),turn=pow(.5+.5*cos(time*1.4-row*1.25),6.);
   float edge=smoothstep(.0,.03,.28-abs(p.x))*smoothstep(.0,.03,.185-abs(p.y));gl_FragColor=vec4((vec3(.24,.72,.84)*l*l*2.3+vec3(.9,1.,.96)*on*(.55+1.6*turn))*edge*(.9+.1*sin(time*2.1))*force,1.);}`}));
 m.name='ledger9';m.renderOrder=4;m.visible=false;return {mesh:m,u};
}
// What the telescope shows: the star, and what it has eaten, still going round it.
export function eyepiece(){
 // Five small lights: flame, voice, bell, shadow, dream.
 const map=canvas(640,128,c=>{c.strokeStyle=c.fillStyle='#fff';c.lineWidth=5;c.lineCap='round';const at=(i,fn)=>{c.save();c.translate(64+i*128,64);fn();c.restore()};
  at(0,()=>{c.beginPath();c.moveTo(4,-48);c.bezierCurveTo(12,-20,34,-4,26,22);c.bezierCurveTo(20,46,-20,46,-26,22);c.bezierCurveTo(-30,4,-18,-6,-16,-24);c.bezierCurveTo(-8,-18,2,-24,4,-48);c.fill()});
  at(1,()=>{for(let i=-3;i<4;i++){const h=[34,20,30,12][Math.abs(i)];c.beginPath();c.moveTo(i*9,-h/2);c.lineTo(i*9,h/2);c.stroke()}for(const s of [-1,1])for(const q of [38,50]){c.beginPath();c.arc(s*-6,0,q,s>0?-.5:PI-.5,s>0?.5:PI+.5);c.stroke()}});
  at(2,()=>{c.beginPath();c.moveTo(-34,28);c.quadraticCurveTo(-20,18,-20,-10);c.quadraticCurveTo(-18,-36,0,-38);c.quadraticCurveTo(18,-36,20,-10);c.quadraticCurveTo(20,18,34,28);c.closePath();c.fill();c.beginPath();c.arc(0,38,8,0,7);c.fill()});
  at(3,()=>{c.beginPath();c.arc(0,0,38,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();for(let i=0;i<18;i++){const a=i*PI/9,q=i%2?25:32;c.lineTo(-6+q*Math.cos(a),4+q*Math.sin(a))}c.fill()});
  at(4,()=>{c.lineWidth=2.6;for(let i=0;i<7;i++){c.save();c.rotate(i*PI/7);c.beginPath();c.ellipse(0,0,42,17,0,0,7);c.stroke();c.restore()}})});
 const u={time:{value:0},map:{value:map}},m=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float time;varying vec2 q;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
   void main(){vec2 p=q/.44;float r=length(p);vec3 c=vec3(.012,.014,.035);
    // Clouds drawn out in one direction, stars behind them.
    vec2 s=mat2(.86,.5,-.5,.86)*p;float n=0.,k=1.;vec2 w=s*vec2(1.6,6.)+time*.01;for(int i=0;i<4;i++){vec2 f=floor(w),t=smoothstep(0.,1.,fract(w));n+=k*mix(mix(h(f),h(f+vec2(1,0)),t.x),mix(h(f+vec2(0,1)),h(f+1.),t.x),t.y);k*=.5;w*=2.1;}
    c+=mix(vec3(.008,.014,.04),vec3(.018,.05,.07),smoothstep(.8,1.4,n))*smoothstep(.7,1.35,n);vec2 g=floor(p*34.);float e=h(g);vec2 o=fract(p*34.)-.5-(vec2(h(g+7.),h(g+3.))-.5)*.6;c+=vec3(.8,.9,1.)*step(.93,e)*smoothstep(.16,0.,length(o))*(.4+.6*sin(time*(1.+e*2.)+e*90.));
    // The star.
    float a=.92+.08*sin(time*1.7),z=.44*a;vec2 d=abs(p),v=abs(mat2(.7071,.7071,-.7071,.7071)*p);float l=max(smoothstep(.055,0.,d.x+.06*d.y/z*.5)*smoothstep(z,0.,d.y),smoothstep(.055,0.,d.y+.06*d.x/z*.5)*smoothstep(z,0.,d.x))+.7*max(smoothstep(.034,0.,v.x)*smoothstep(z*.5,0.,v.y),smoothstep(.034,0.,v.y)*smoothstep(z*.5,0.,v.x));
    c+=vec3(1.,.98,.9)*(l*1.7+smoothstep(.13,.05,r)*2.)+vec3(.35,.75,.85)*.018/(r*r+.05);
    for(int i=0;i<5;i++){float b=float(i),t=b*1.2566+time*.11+.4,R=.69+.05*sin(time*.4+b*2.);vec2 y=(p-R*vec2(cos(t),sin(t)))/.17;float glow=exp(-dot(y,y)*1.1);c+=vec3(.25,.6,.66)*glow*.16;if(abs(y.x)<.98&&abs(y.y)<.98){float m=texture2D(map,vec2((b+.5+.5*y.x)/5.,.5+.5*y.y)).a;c+=vec3(.85,1.,.96)*m*(.9+.4*sin(time*1.3+b*1.9));}}
    // The dark tube around the picture, a thin rim of brass light.
    float f=smoothstep(1.,.985,r);c=c*f*(1.-.45*smoothstep(.6,1.,r))+vec3(.5,.34,.14)*smoothstep(.03,0.,abs(r-1.015))*(.35+.65*smoothstep(-.4,1.,p.y));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}));
 m.name='scope9';m.renderOrder=60;m.frustumCulled=false;m.visible=false;return {mesh:m,u};
}
const twinkle='float s=max(0.,1.-d*2.),c=max(0.,1.-abs(q.x)*abs(q.y)*220.)*s;gl_FragColor=vec4(vec3(.7,1.,.96)*(s*s*.4+c*c)*max(0.,a)*force,1.);';
function observatory(world){
 const root=new T.Group(),p=places;world.root.add(root);
 put(root,'lenses9',p.lenses9,0,22,lenses);put(root,'slippers',p.slippers,0,18,slippers);put(root,'letters9',p.letters9,desk,14,letters,false);put(root,'blotter9',p.blotter9,desk,14,blotter,false);put(root,'karte9',p.karte9,wall,30,chart);
 const book=ghostBook();book.mesh.position.set(...p.ledger9);book.mesh.rotation.y=shelf;root.add(book.mesh);
 const eye=eyepiece(),[from,to]=views.scope9;eye.mesh.position.set(...p.scope9);eye.mesh.lookAt(...from);root.add(eye.mesh);
 const m=new Contact();m.add(p.lenses9[0]-.36,p.lenses9[1]+.0012,p.lenses9[2]-.02,.78,.46,.05,.8);m.add(p.lenses9[0]+.38,p.lenses9[1]+.0014,p.lenses9[2],.64,.44,-.12,.8);m.add(p.slippers[0],.011,p.slippers[2],.36,.4,0,.8);m.add(p.blotter9[0],p.blotter9[1]+.0012,p.blotter9[2],.46,.36,desk,.7);m.build(root);
 return (state,vision,time,dt=0,reading=null)=>{
  root.visible=state.flags.includes('briefed_09');const k=Math.max(vision,reading==='ledger9'?1:0);book.mesh.visible=k>.01;book.u.force.value=k;book.u.time.value=time;
  eye.mesh.visible=reading==='scope9';eye.u.time.value=time;
 };
}
function hill(world){
 const root=new T.Group(),p=places,at=put(root,'krater_rim',p.krater_rim,0,40,rim);world.root.add(root);
 // Sparks on the glass, and a few that rise as if something called them.
 const glint=lights(at,9,30,`p=vec3((position.x-.5)*1.1,.05+.12*position.y,(position.z-.5)*.8);a=pow(max(0.,sin(time*(.8+position.y)+position.x*30.)),9.);`,twinkle,30),rise=lights(at,14,12,`float t=fract(position.z*7.+time*(.05+.05*position.y));p=vec3((position.x-.5)*.9+.05*sin(time+position.y*20.),.04+t*1.1,(position.y-.5)*.7-.2*t);a=sin(t*3.14159)*.6;`,twinkle,14);
 const m=new Contact();m.add(p.krater_rim[0],.012,p.krater_rim[2],1.1,.9,0,.85);m.build(root);
 return (state,vision,time)=>{glint.u.time.value=rise.u.time.value=time;glint.u.force.value=1;rise.u.force.value=.5+.5*vision};
}
function yard(world){
 const root=new T.Group(),p=places;world.root.add(root);put(root,'steckbrief',p.steckbrief,PI,40,posters,false);const slip=new T.Group();root.add(slip);put(slip,'zettel9',p.zettel9,.12,36,ticket);
 const m=new Contact();m.add(p.zettel9[0],.012,p.zettel9[2],1.05,.9,.12,.85);m.build(slip);
 return (state,vision,time,dt=0,reading=null)=>{slip.visible=reading==='zettel9'||state.flags.includes('c9_wrong')};
}
export function buildTraces(world,material){
 const make={sternwarte:observatory,krater:hill,gueterbahnhof:yard}[world.id];return make?make(world):()=>{};
}
