import * as T from 'three';
import {courses,interiors,SHOPS} from './relief.js';
export const PI=Math.PI, TAU=PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const rnd=seed=>()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const colors=new Map();
export function color(c){
 if(c?.isColor)return c;
 if(!colors.has(c))colors.set(c,new T.Color(c));
 return colors.get(c);
}
export const tint=(c,m)=>color(c).clone().multiplyScalar(m);
export function canvas(w,h,paint,repeat=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 paint(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=4;
 return tex;
}
export function quad(group,texture,x,y,z,w,h,ang=0,glow=false){
 texture.colorSpace=T.SRGBColorSpace;
 const mat=glow?new T.MeshBasicMaterial({map:texture,color:new T.Color(1.7,1.4,1.05),transparent:true,depthWrite:false}):
 new T.MeshPhongMaterial({map:texture,alphaTest:.38,side:T.DoubleSide});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ang;
 m.receiveShadow=true;group.add(m);return m;
}
// Static details are written straight into the district's buffers. 'finish'
// is the surface type: 0 matte, 1 brass, 2 to 9 internal light, -1 brick,
// -2 weathered timber along the longer side, 10+ a window with a room behind it.
const V=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),E=new T.Euler();
export class Carve{
 constructor(){this.pos=[];this.norm=[];this.colors=[];this.uv=[];this.finish=[];this.indices=[];this.swing=[];this.wind=null;this.m=new T.Matrix4();this.normal=new T.Matrix3()}
 transform(x,y,z,q,fn){
  const was=this.m;
  this.m=was.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(q).setPosition(x,y,z));
  this.normal.setFromMatrix4(this.m);fn(this);
  this.m=was;this.normal.setFromMatrix4(this.m);
 }
 at(x,y,z,angle,fn){this.transform(x,y,z,Q.setFromAxisAngle(Y,angle),fn)}
 rotate(x,y,z,rx,ry,rz,fn){this.transform(x,y,z,Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),fn)}
 // Everything written inside fn moves in the wind. 'wind' gives reach in metres
 // and phase for a point in the world.
 sway(wind,fn){const was=this.wind;this.wind=wind;fn(this);this.wind=was}
 vertex(x,y,z,nx,ny,nz,c,k=0,u=x,v=y,ao=1){
  const p=V.set(x,y,z).applyMatrix4(this.m);
  if(this.wind){const [a,b]=this.wind(p.x,p.y,p.z);this.swing.push(a,b)}else this.swing.push(0,0);
  this.pos.push(p.x,p.y,p.z);
  N.set(nx,ny,nz).applyMatrix3(this.normal);
  this.norm.push(N.x,N.y,N.z);this.colors.push(c.r*ao,c.g*ao,c.b*ao);
  this.finish.push(k);this.uv.push(u,v);
 }
 rect(a,b,c,d,col,finish=0,w=1,h=1,fade=1){
  const n=N.fromArray(b).sub(V.fromArray(a)).cross(V.fromArray(d).sub(new T.Vector3(...a))).normalize();
  const i=this.pos.length/3, cc=color(col),nx=n.x,ny=n.y,nz=n.z;
  this.vertex(...a,nx,ny,nz,cc,finish,0,0,fade);this.vertex(...b,nx,ny,nz,cc,finish,w,0,fade);
  this.vertex(...c,nx,ny,nz,cc,finish,w,h);this.vertex(...d,nx,ny,nz,cc,finish,0,h);
  this.indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 box(x,y,z,w,h,d,c,k=0,ao=.84){
  const x1=x-w/2,x2=x+w/2,y1=y-h/2,y2=y+h/2,z1=z-d/2,z2=z+d/2,i=this.pos.length/3,cc=color(c);
  const a=[x1,y1,z2],b=[x2,y1,z2],e=[x1,y2,z2],f=[x2,y2,z2],g=[x1,y1,z1],l=[x2,y1,z1],u=[x1,y2,z1],v=[x2,y2,z1];
  this.rect(a,b,f,e,cc,k,w,h,ao);this.rect(l,g,u,v,cc,k,w,h,ao);
  this.rect(b,l,v,f,cc,k,d,h,ao);this.rect(g,a,e,u,cc,k,d,h,ao);
  this.rect(e,f,v,u,cc,k,w,d);this.rect(g,l,b,a,cc,k,w,d);
  return i;
 }
 // One sheet of glass facing +z. 'room' is a cell of the painted interiors.
 pane(x,y,z,w,h,room,light){
  const a=w/2,b=h/2;this.rect([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],light,10+room);
 }
 // Turned timber, cast iron, finials and glass. Each row is [height,radius,depth?,shade?].
 turn(x,y,z,rows,c,k=0,sides=12,shift=0,soft=false){
  // soft: neighbouring bands share their normals, for cloth and other round things.
  const cc=color(c),slope=j=>{const [a,r]=rows[j-1],[b,s]=rows[j],l=Math.hypot(r-s,b-a)||1;return [(b-a)/l,(r-s)/l]};
  const lean=(j,own)=>{if(!soft||j<1||j>rows.length-2)return own;const p=slope(j),q=slope(j+1),l=Math.hypot(p[0]+q[0],p[1]+q[1])||1;return [(p[0]+q[0])/l,(p[1]+q[1])/l]};
  for(let j=1;j<rows.length;j++){
   const [a,r,t=r,aa=1]=rows[j-1],[b,s,u=s,ab=1]=rows[j],base=this.pos.length/3;
   const own=slope(j),[rx,dy]=lean(j-1,own),[ux,uy]=lean(j,own);
   for(let p=0;p<sides;p++){
    let an=p*TAU/sides+shift,sn=Math.sin(an),cs=Math.cos(an);
    this.vertex(x+r*sn,y+a,z+t*cs,sn*rx,dy,cs*rx,cc,k,r*an,a,aa);
    this.vertex(x+s*sn,y+b,z+u*cs,sn*ux,uy,cs*ux,cc,k,s*an,b,ab);
    const m=base+p*2,n=base+((p+1)%sides)*2;
    this.indices.push(m,n,n+1,m,n+1,m+1);
   }
  }
 }
 post(x,y,z,r,h,c,k=0,sides=8,top=r,cap=true){
  const rows=[[0,r,r,.73],[h,top]];if(cap)rows.push([h,0]);this.turn(x,y,z,rows,c,k,sides);
 }
 ball(x,y,z,r,c,k=0,sides=10,sy=r,sz=r){
  const cc=color(c),layers=Math.max(4,Math.ceil(sides*.65));
  for(let j=0;j<=layers;j++)for(let p=0;p<sides;p++){
   const phi=j*PI/layers-PI/2,a=p*TAU/sides,dx=Math.sin(a)*Math.cos(phi),dz=Math.cos(a)*Math.cos(phi),dy=Math.sin(phi),n=this.pos.length/3;
   this.vertex(x+r*dx,y+sy*dy,z+sz*dz,dx,dy,dz,cc,k,r*a,sy*phi,.85+.15*dy);
   if(j){let b=n-sides,m=p===sides-1?b-sides+1:b+1;this.indices.push(b,m,m+sides,b,m+sides,n)}
  }
 }
 rod(a,b,r,c,k=0,sides=6,top=r){
  const len=V.fromArray(b).sub(N.fromArray(a)).length(); if(len<.00001)return;
  this.transform(...a,Q.setFromUnitVectors(Y,V.normalize()),g=>g.post(0,0,0,r,len,c,k,sides,top,false));
 }
 line(arr,r,c,k=0,n=6){for(let i=1;i<arr.length;i++)this.rod(arr[i-1],arr[i],r,c,k,n)}
 ring(x,y,z,r,t,c,k=0,steps=24,from=0,to=TAU,ry=r){
  let a;for(let i=0;i<=steps;i++){
   const th=from+(to-from)*i/steps,b=[x+r*Math.cos(th),y+ry*Math.sin(th),z];
   if(i)this.rod(a,b,t,c,k,6);a=b;
  }
 }
 make(mat,parent,shadow=true){
  if(!this.pos.length)return;
  const g=new T.BufferGeometry();
  for(let [key,arr,n] of [['position',this.pos,3],['normal',this.norm,3],['color',this.colors,3],['uv',this.uv,2],['finish',this.finish,1],['swing',this.swing,2]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  g.setIndex(this.indices);g.computeBoundingSphere();
  let m=new T.Mesh(g,mat);m.castShadow=shadow;m.receiveShadow=true;parent?.add(m);return m;
 }
}
// The wind comes in gusts that run down the street, so what hangs side by side
// moves one after the other. A negative reach is cloth: it swings out of its own
// plane (its direction is in the phase), and its folds catch the light.
const BREEZE=`#include <beginnormal_vertex>
 vec2 stir=vec2(0.);
 if(swing.x!=0.){
  float gust=.62+.55*sin(wind*.43-position.x*.17+position.z*.09)*sin(wind*.29+position.x*.05+1.3);
  if(swing.x>0.)stir=swing.x*(.55+.75*gust)*vec2(sin(wind*1.35+swing.y)+.35*sin(wind*2.9+swing.y*2.3),.5*sin(wind*1.1+swing.y*1.7));
  else{
   float turn=floor(swing.y*.125)*.392699,s=swing.y-8.*floor(swing.y*.125),a=-swing.x*(.3+gust);vec2 out_=vec2(sin(turn),cos(turn));
   stir=out_*a*(.55*sin(wind*1.02+floor(position.x)*.7)+.5*sin(wind*1.9-s)+.22*sin(wind*3.3-2.*s));
   objectNormal.xz+=vec2(out_.y,-out_.x)*min(.5,a*2.6)*(cos(wind*1.9-s)+.8*cos(wind*3.3-2.*s));objectNormal=normalize(objectNormal);
  }
 }`;
export function masonry(noise){
 const brick=courses(512,{rows:16,cols:6,seed:367,round:3.4,edge:4.4,joint:1.4,uneven:.09,rough:.8,slope:82}),rooms=interiors();
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x656568}),clock=m.userData.clock={value:0};m.userData.noise=noise;
 m.onBeforeCompile=s=>{
  s.uniforms.brickMap={value:brick};s.uniforms.patina={value:noise};s.uniforms.rooms={value:rooms};s.uniforms.wind=clock;
  s.vertexShader='attribute float finish;attribute vec2 swing;uniform float wind; varying vec3 vSurface, vReal;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',BREEZE).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.xz+=stir;\n vSurface=vec3(uv,finish);vReal=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vSurface, vReal;uniform sampler2D patina,brickMap,rooms;uniform float wind;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float f=vSurface.z,pane=0.,damp=0.;
    vec2 slope=vec2(0.),q=vSurface.xy;
    vec3 room=vec3(0.);
    if(f>9.5){
     // The room sits behind the glass, so it slides against the frame.
     pane=1.;
     float k=floor(f-9.5),own=k;vec2 size=vec2(.5,.203125),base;
     if(k<${SHOPS-.5})base=vec2(mod(k,2.),floor(k*.5))*size;
     else{k-=${SHOPS}.;size=vec2(.125,.1953125);base=vec2(mod(k,8.),floor(k*.125))*size+vec2(0.,.609375);}
     vec3 ray=vReal-cameraPosition;
     vec2 shift=vec2(ray.x*sign(-ray.z),-ray.y)/max(.3,abs(ray.z));
     vec2 at=vec2(q.x,1.-q.y)*.74+.13+clamp(shift*vec2(k<5.5&&size.x>.3?.05:.13,.09),-.115,.115);
     float dirt=texture2D(patina,vReal.xy*.021).r;
     room=texture2D(rooms,base+at*size).rgb*(.72+.5*dirt);
     // Lamps breathe, and shopkeepers cross their shops.
     float who=floor(vReal.x*.125+.5)+floor(vReal.z*.05)*3.;
     room*=.95+.05*sin(wind*(2.1+mod(who,3.))+who*4.+sin(wind*5.3+who));
     // Somebody crosses the shop, stops for a while and turns. Upstairs a
     // figure comes to the window now and then, looks out and leaves again.
     float shop=step(f,15.5),odd=fract(sin(own*12.9+who*4.1)*437.5),walk=wind*mix(.021+.012*odd,.05,shop)+odd*7.+who*.37,way=fract(walk);
     float stay=mix(smoothstep(.62,.66,way)-smoothstep(.9,.94,way),1.,shop);
     float go=shop>.5?abs(way*2.-1.):0.;go=go+.055*sin(go*18.85);
     vec2 body=shop>.5?vec2((at.x-go*1.5+.25)*2.46,at.y+.008*abs(sin(walk*150.))):vec2((at.x-.5-mix(.55,.07*sin(wind*.6+odd*9.),stay))*.64,at.y*.95-.02);
     if(stay>.01&&abs(body.x)<.3){
      // Head and hat, neck, sloping shoulders, coat, one arm on something.
      float tall=odd*.05*shop,side=body.x*(odd>.5?1.:-1.);body.y-=tall;
      float shade=length((body-vec2(.006,.4))*vec2(1.22,1.))/.068;
      shade=min(shade,max(abs(body.x)/.032,abs(body.y-.47)/.07));
      shade=min(shade,max(abs(body.x)/(.075+.075*smoothstep(.49,.575,body.y)+.03*smoothstep(.75,1.,body.y)),step(body.y,.495)*3.));
      vec2 arm=vec2(side-.13-.13*smoothstep(.62,.72,body.y),body.y-.68);shade=min(shade,max(abs(arm.x)/.04,abs(arm.y)/.12));
      if(odd>.34)shade=min(shade,min(max(abs(body.x)/.105,abs(body.y-.362)/.012),max(abs(body.x)/.058,abs(body.y-(odd>.7?.3:.335))/(odd>.7?.062:.03))));
      room*=mix(mix(1.,.1,stay),1.,smoothstep(.9,1.07,shade));
     }
    }else{
     vec2 p=vReal.xy+vReal.z*vec2(.73,.38);
     float n=texture2D(patina,p*.035).r;vec3 pit=texture2D(patina,p*.23).rgb;
     float run=texture2D(patina,vec2(p.x*.043,vReal.y*.0021)).g;
     float weather=.89+.18*n+.09*pit.r;
     // Dressed stone and plaster are never quite smooth.
     if(f>-.5&&f<.42)slope=(pit.gb-.5)*.11;
     float grime=1.;
     if(f<-1.5){
      vec2 g=q.x>q.y?q.yx:q;
      float grain=texture2D(patina,vec2(g.x*.36,g.y*.012)+vReal.zx*.013).r,knot=texture2D(patina,vec2(g.x*.11,g.y*.021)+vReal.xz*.0071).b;
      weather*=.5+.62*grain+.24*knot;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4)))*vec3(.86,.97,1.),.34*knot);
     }else if(f<-.5){
      vec4 b=texture2D(brickMap,q*.345);slope=b.rg-.5;
      float body=smoothstep(.02,.4,b.b);
      diffuseColor.rgb*=mix(vec3(.63,.79,1.02),vec3(1.22,.98,.8),b.a);
      diffuseColor.rgb=mix(vec3(.052,.056,.064),diffuseColor.rgb*(.36+1.05*b.b),body);
      grime=.52+.48*smoothstep(.2,.62,run*.6+n*.4);
     }else if(f<.42)grime=.66+.34*smoothstep(.18,.56,run*.7+n*.3);
     // Rising damp and moss in the lowest metre.
     damp=(1.-smoothstep(.05,1.5,vReal.y+n*.8-.3))*step(f,.42)*step(-.4,vReal.y);
     weather*=grime*(1.-.42*damp);
     diffuseColor.rgb*=weather;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.04,.03),damp*(f<-.5?.6*smoothstep(.5,.72,n):.3*smoothstep(.35,.95,n)));
    }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(f<.42&&f>-1.5){vec3 up=viewMatrix[1].xyz;normal=normalize(normal+normalize(cross(up,normal)+vec3(1e-5))*slope.x*1.9+up*slope.y*1.9);}`)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength*=mix(.065,.95,clamp(f,0.,1.))+damp*.3;')
   .replace('#include <opaque_fragment>',`if(pane>.5){
     vec3 view=normalize(vViewPosition);
     float skin=1.-min(1.,abs(dot(normal,view)));skin*=skin*skin;
     vec2 tile=floor(q*vec2(6.,4.));float tilt=fract(sin(dot(tile,vec2(12.9,78.2))+f)*437.5);
     // vColor above one lights the lamp in the room, below it the room is asleep.
     outgoingLight=room*vec3(.95,1.16,1.12)*vColor*1.95+(vec3(.014,.023,.038)*(.45+tilt*.7+q.y*.5)+vec3(.07,.1,.14)*skin*(.5+tilt))*(1.-.8*min(1.,vColor.r));
    }else if(f>1.1){outgoingLight=diffuseColor.rgb*f*(.96+.04*sin(wind*6.7+vReal.x*3.+sin(wind*11.)))+outgoingLight*.1;}
    else if(f>.45){float rim=1.-min(1.,abs(dot(normal,normalize(vViewPosition))));outgoingLight+=diffuseColor.rgb*.45*rim*rim;}
    #include <opaque_fragment>`);
 };return m;
}
