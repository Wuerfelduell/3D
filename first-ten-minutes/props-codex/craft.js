import {Vector3} from 'three';
import {color, PI} from '../src/carve.js';

export const iron=0x253343, brass=0xb48043, gold=0xe6bc75, hide=0x522f22,
  ink=0x192331, paper=0xd4ba8a, silver=0xabc0c8;

export function facet(g,a,b,c,hue,finish=0){
  const n=new Vector3().subVectors(new Vector3(...b),new Vector3(...a))
    .cross(new Vector3(...c).sub(new Vector3(...a))).normalize();
  const i=g.pos.length/3;
  for(const p of [a,b,c]) g.vertex(...p,n.x,n.y,n.z,color(hue),finish);
  g.indices.push(i,i+1,i+2);
}

// Thin embossed lines on a horizontal cover or stamp.
export function stroke(g,y,points,r,hue=gold){
  g.line(points.map(([x,z])=>[x,y,z]),r,hue,.85,4);
}
export function oval(g,x,y,z,w,d,r,hue=gold,n=16){
  // Continuous tube, including the seam between the last and first segment.
  const base=g.pos.length/3, sides=6;
  for(let i=0;i<n;i++){
    const a=2*PI*i/n, u=Math.cos(a), v=Math.sin(a);
    const normal=new Vector3(u/w,0,v/d).normalize();
    for(let j=0;j<sides;j++){
      const b=2*PI*j/sides, nx=normal.x*Math.cos(b),ny=Math.sin(b),nz=normal.z*Math.cos(b);
      g.vertex(x+w*u+r*nx,y+r*ny,z+d*v+r*nz,nx,ny,nz,color(hue),.9);
      const k=base+i*sides, l=base+(i+1)%n*sides, next=(j+1)%sides;
      g.indices.push(k+j,k+next,l+j,l+j,k+next,l+next);
    }
  }
}
