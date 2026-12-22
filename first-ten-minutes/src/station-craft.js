// Static mesh writer. Sizes are in metres. Carvings, frames, furniture and
// lettering share a material and are assembled in coarse culling regions.
import * as T from 'three';
import {etch} from './station-etching.js';

export function makeShop(group){
  const {rect,texture}=etch();
  const surface=new T.MeshPhongMaterial({map:texture,vertexColors:true,specular:0x887459,shininess:30});
  // Rain runs down the outside of the tall windows, the only faces that glow with
  // a strength of 1.3. Each strip of glass has its own drop and its own pace.
  const rain={value:0};
  surface.onBeforeCompile=s=>{
    s.uniforms.rain=rain;
    s.vertexShader='attribute vec2 alloy; varying vec2 vAlloy; varying vec2 vGlass;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlloy=alloy;vGlass=vec2(position.x+position.z,position.y);');
    s.fragmentShader='varying vec2 vAlloy;varying vec2 vGlass;uniform float rain;\n'+s.fragmentShader
      .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength*=vAlloy.x;')
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float glow=vAlloy.y;
        if(abs(glow-1.3)<.02){
          for(float k=0.;k<2.;k++){
            float x=vGlass.x*(9.+5.*k)+.32*sin(vGlass.y*(3.1+k)+k)+.12*sin(vGlass.y*11.),strip=floor(x),odd=fract(sin(strip*91.7+k*17.)*437.5),side=x-strip-.5;
            float run=fract(vGlass.y*(.34+.2*odd)+rain*(.05+.16*odd*odd)+odd*7.);
            glow+=(side*7.+.65)*smoothstep(.34,.05,abs(side))*smoothstep(0.,.012,run)*exp(-run*(3.+4.*odd))*step(.35,odd);
          }
        }
        totalEmissiveRadiance+=diffuseColor.rgb*glow;`);
  };
  surface.customProgramCacheKey=()=> 'station-etched-3';
  let transform=new T.Matrix4(),local='hall',shadow=false,bag;
  const stack=[],parts=new Map(),pal=new Map();
  const tmp=new T.Matrix4(),euler=new T.Euler(0,0,0,'YXZ');
  function push(x=0,y=0,z=0,turn=0,nod=0,tilt=0){
    stack.push(transform);tmp.makeRotationFromEuler(euler.set(nod,turn,tilt));tmp.setPosition(x,y,z);
    transform=transform.clone().multiply(tmp)
  }
  function pop(){transform=stack.pop()}
  function region(name,casts=false){
    local=name;shadow=casts;
    let key=local+(shadow?'-cast':'');
    if(!parts.has(key))parts.set(key,{shadow,stream:new Float32Array(13*2048),count:0,ids:[]});
    bag=parts.get(key);
  }
  function cast(on){region(local,on)}
  region('hall');
  function paint(m){
    if(pal.has(m))return pal.get(m);
    let [t,k,shine=.08,em=.025]=Array.isArray(m)?m:[m,'plain'];
    const ink=new T.Color(t),uv=rect[k]||rect.plain||[0,0,1,1];
    let params=[ink.r,ink.g,ink.b,...uv,shine,em];pal.set(m,params);return params;
  }
  function vertex(x,y,z,nx,ny,nz,u,v,c,q=1){
    const t=transform.elements;
    let b=bag.stream;
    const i=bag.count++*13;
    if(i===b.length){
      const bigger=new Float32Array(b.length*2);
      bigger.set(b);b=bag.stream=bigger;
    }
    b[i  ]=t[0]*x+t[4]*y+t[8]*z+t[12];
    b[i+1]=t[1]*x+t[5]*y+t[9]*z+t[13];
    b[i+2]=t[2]*x+t[6]*y+t[10]*z+t[14];
    b[i+3]=t[0]*nx+t[4]*ny+t[8]*nz;
    b[i+4]=t[1]*nx+t[5]*ny+t[9]*nz;
    b[i+5]=t[2]*nx+t[6]*ny+t[10]*nz;
    b[i+6]=c[0]*q;b[i+7]=c[1]*q;b[i+8]=c[2]*q;
    b[i+9]=c[3]+u*c[5];b[i+10]=c[4]+v*c[6];b[i+11]=c[7];b[i+12]=c[8];
  }
  function panel(a,b,c,d,material,shade=1){
    let paintData=paint(material);
    const i=bag.count,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    const r=1/(Math.sqrt(x*x+y*y+z*z)||1);x*=r;y*=r;z*=r;
    vertex(...a,x,y,z,0,0,paintData,shade);vertex(...b,x,y,z,1,0,paintData,shade);
    vertex(...c,x,y,z,1,1,paintData,shade);vertex(...d,x,y,z,0,1,paintData,shade);
    bag.ids.push(i,i+1,i+2,i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,m){
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z+d*.5,k=z-d*.5;
    const i=bag.count,c=paint(m),low=Math.max(.6,1-h*.15);
    vertex(l,b,f,0,0,1,0,0,c,low);vertex(r,b,f,0,0,1,1,0,c,low);
    vertex(r,t,f,0,0,1,1,1,c);vertex(l,t,f,0,0,1,0,1,c);
    vertex(r,b,k,0,0,-1,0,0,c,low);vertex(l,b,k,0,0,-1,1,0,c,low);
    vertex(l,t,k,0,0,-1,1,1,c);vertex(r,t,k,0,0,-1,0,1,c);
    vertex(r,b,f,1,0,0,0,0,c,low);vertex(r,b,k,1,0,0,1,0,c,low);
    vertex(r,t,k,1,0,0,1,1,c);vertex(r,t,f,1,0,0,0,1,c);
    vertex(l,b,k,-1,0,0,0,0,c,low);vertex(l,b,f,-1,0,0,1,0,c,low);
    vertex(l,t,f,-1,0,0,1,1,c);vertex(l,t,k,-1,0,0,0,1,c);
    vertex(l,t,f,0,1,0,0,0,c);vertex(r,t,f,0,1,0,1,0,c);
    vertex(r,t,k,0,1,0,1,1,c);vertex(l,t,k,0,1,0,0,1,c);
    vertex(l,b,k,0,-1,0,0,0,c,.65);vertex(r,b,k,0,-1,0,1,0,c,.65);
    vertex(r,b,f,0,-1,0,1,1,c,.65);vertex(l,b,f,0,-1,0,0,1,c,.65);
    for(let n=i;n<i+24;n+=4)bag.ids.push(n,n+1,n+2,n,n+2,n+3)
  }
  function face(x,y,z,w,h,m){
    const a=bag.count,c=paint(m),l=x-w*.5,r=x+w*.5,d=y-h*.5,t=y+h*.5;
    vertex(l,d,z,0,0,1,0,0,c);vertex(r,d,z,0,0,1,1,0,c);
    vertex(r,t,z,0,0,1,1,1,c);vertex(l,t,z,0,0,1,0,1,c);
    bag.ids.push(a,a+1,a+2,a,a+2,a+3)
  }
  function flat(x,y,z,w,h,m){
    push(x,y,z,0,-Math.PI/2);face(0,0,0,w,h,m);pop()
  }
  function disc(x,y,z,r,m,n=24){
    const a=bag.count,c=paint(m);
    vertex(x,y,z,0,0,1,.5,.5,c);
    for(let j=0;j<n;j++){
      const sin=Math.sin(j*2*Math.PI/n),cos=Math.cos(j*2*Math.PI/n);
      vertex(x+cos*r,y+sin*r,z,0,0,1,.5+.5*cos,.5+.5*sin,c);
      bag.ids.push(a,a+j+1,a+1+(j+1)%n)
    }
  }
  function frustum(x,y,z,r,t,h,m,n=10,caps=true){
    const a=bag.count,c=paint(m),dy=(r-t)/h,k=1/Math.sqrt(1+dy*dy);
    for(let j=0;j<=n;j++){
      const sin=Math.sin(j*2*Math.PI/n),cos=Math.cos(j*2*Math.PI/n);
      vertex(x+sin*r,y-h*.5,z+cos*r,k*sin,k*dy,k*cos,j/n,0,c,.87);
      vertex(x+sin*t,y+h*.5,z+cos*t,k*sin,k*dy,k*cos,j/n,1,c);
      const b=a+j*2;
      if(j<n)bag.ids.push(b,b+2,b+3,b,b+3,b+1);
    }
    if(!caps)return;
    for(let l of [-1,1]){
      const b=bag.count,R=l>0?t:r;
      if(R<=0)continue;
      for(let j=0;j<n;j++){
        const sin=Math.sin(j*2*Math.PI/n),cos=Math.cos(j*2*Math.PI/n);
        vertex(x+l*sin*R,y+l*h*.5,z+cos*R,0,l,0,.5+.5*sin,.5+.5*cos,c,l>0?1:.6);
        if(j>1)bag.ids.push(b,b+j-1,b+j)
      }
    }
  }
  function cyl(x,y,z,r,h,m,n=10){frustum(x,y,z,r,r,h,m,n)}
  function oval(x,y,z,r,t,d,m,n=10,lat=6){
    const a=bag.count,c=paint(m);
    for(let j=0;j<=lat;j++){
      const theta=(j/lat-.5)*Math.PI,s=Math.sin(theta),co=Math.cos(theta);
      for(let i=0;i<=n;i++){
        const dx=co*Math.sin(i/n*Math.PI*2),dz=co*Math.cos(i/n*Math.PI*2),k=1/Math.sqrt(dx*dx/r/r+s*s/t/t+dz*dz/d/d);
        vertex(x+dx*r,y+s*t,z+dz*d,k*dx/r,k*s/t,k*dz/d,i/n,j/lat,c,.9+s*.1);
        const b=a+(n+1)*j+i;
        if(j<lat&&i<n)bag.ids.push(b,b+1,b+n+2,b,b+n+2,b+n+1)
      }
    }
  }
  function align(a,b){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    push(a[0]+x/2,a[1]+y/2,a[2]+z/2,Math.atan2(x,z),Math.atan2(Math.hypot(x,z),y));
    return Math.hypot(x,y,z)
  }
  function beam(a,b,w,d,m){const h=align(a,b);box(0,0,0,w,h,d,m);pop()}
  function pipe(a,b,r,m,n=7){const h=align(a,b);frustum(0,0,0,r,r,h,m,n,false);pop()}
  function arch(x,y,z,r,w,d,m,n=24,from=0,to=Math.PI){
    const z1=z-d*.5,z2=z+d*.5,l=r-w*.5,h=r+w*.5;
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
      const c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),S=Math.sin(b);
      const v1=[x+c*l,y+s*l,z2],v2=[x+c*h,y+s*h,z2],v3=[x+C*h,y+S*h,z2],v4=[x+C*l,y+S*l,z2];
      const v5=[v1[0],v1[1],z1],v6=[v2[0],v2[1],z1],v7=[v3[0],v3[1],z1],v8=[v4[0],v4[1],z1];
      panel(v1,v2,v3,v4,m);panel(v5,v8,v7,v6,m);panel(v2,v6,v7,v3,m);panel(v1,v4,v8,v5,m,.72)
    }
  }
  const finalize=(lamps,windows)=>{
    let tris=0;
    // Clip the fixed light lists to 4 m bins once. Keep all lights whose
    // radius can reach any point in the bin, including its far corners.
    const bins=[];
    for(let z=0;z<7;z++)for(let x=0;x<12;x++){
      const near=(a,range)=>{
        const dx=Math.max(0,Math.abs(a[0]-(x*4-2))-2);
        const dz=Math.max(0,Math.abs(a[2]-(z*4-2))-2);
        return dx*dx+dz*dz<=range;
      };
      bins.push({bulbs:lamps.filter(a=>near(a,22)),panes:windows.filter(a=>near(a,39))});
    }
    for(const [name,b] of parts){
      if(!b.ids.length)continue;
      const geo=new T.BufferGeometry();
      const p=b.stream.subarray(0,b.count*13);
      // Vertex AO and warm indirect pools from the fixed brass lamps remain
      // visible as the real-time shadow and point lights follow the detective.
      for(let i=0;i<p.length;i+=13){
        const x=p[i],y=p[i+1],z=p[i+2];
        if(p[i+12]>.8)continue;
        const {bulbs,panes}=bins[((x+4)>>2)+12*((z+4)>>2)];
        let amber=0,cold=0;
        for(let l=0;l<bulbs.length;l++){
          const a=bulbs[l],dx=a[0]-x,dy=a[1]-y,dz=a[2]-z,ds=dx*dx+dy*dy+dz*dz;
          if(ds>22)continue;
          const direction=Math.max(0,(dx*p[i+3]+dy*p[i+4]+dz*p[i+5])/Math.sqrt(.01+ds));
          amber+=(a[3]||3)*(.17+.49*direction)/(1.1+ds)*(1-ds/22)
        }
        for(let l=0;l<panes.length;l++){
          const a=panes[l],dx=a[0]-x,dy=a[1]-y,dz=a[2]-z,ds=dx*dx+dy*dy+dz*dz;
          if(ds>39)continue;
          const direction=Math.max(0,(dx*p[i+3]+dy*p[i+4]+dz*p[i+5])/Math.sqrt(.01+ds));
          cold+=(1.1+3.1*direction)/(1+ds)*(1-ds/39)
        }
        const ao=(.52+.48*Math.min(1,Math.max(0,y*1.6)))*(1-.39*Math.max(0,(y-5.5)/2));
        p[i+6]*=ao*(1+amber*1.9+cold*.54);p[i+7]*=ao*(1+amber*.75+cold*.84);p[i+8]*=ao*(1+amber*.22+cold*1.32);
        p[i+12]+=Math.min(.38,amber*.19+cold*.10);
      }
      const stream=new T.InterleavedBuffer(p,13);
      for(const [key,n,offset] of [['position',3,0],['normal',3,3],['color',3,6],['uv',2,9],['alloy',2,11]]){
        geo.setAttribute(key,new T.InterleavedBufferAttribute(stream,n,offset))
      }
      geo.setIndex(b.ids);
      geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,surface);mesh.name='Station • '+name;mesh.castShadow=b.shadow;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;
      group.add(mesh);tris+=b.ids.length/3;
      parts.delete(name)
    }
    if(stack.length)throw Error('Station transform stack mismatch '+stack.length);
    return tris
  };
  return {rain,push,pop,region,cast,panel,box,face,flat,disc,frustum,cyl,oval,beam,pipe,arch,finalize}
}
