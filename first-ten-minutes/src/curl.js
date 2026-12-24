import {sin,cos} from './cast-mesh.js';

// A way that rolls up at its end, like smoke, a wave or a flame that never quite caught.
// It follows `path(v)` up to `cut`, then turns towards `out` in a spiral of radius `roll`.
export function rolled(path,out,{cut=.65,roll=.1,turn=4.6}={}){
 const P=path(cut),Q=path(cut-.03),d=[0,1,2].map(k=>P[k]-Q[k]),l=Math.hypot(...d)||1;
 return v=>{if(v<=cut)return path(v);const t=(v-cut)/(1-cut),a=t*turn,r=roll*(1-.72*t);return [0,1,2].map(k=>P[k]+out[k]*(roll-r*cos(a))+d[k]/l*r*sin(a))};
}
