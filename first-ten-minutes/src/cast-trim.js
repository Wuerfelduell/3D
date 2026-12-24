import {hidden} from './cast-hidden.js';

// Drops the triangles that qa/hidden.mjs never saw from any side in any pose:
// scalp under a cap, shirt under a coat, the back of buttons. The list only
// fits the exact mesh it was made from, so any other mesh is left whole.
const A=35,WIDE=88;
export function trim(id,geometry){
 const [count,runs]=hidden[id]||[],index=geometry.index;
 if(count!==index.count/3)return false;
 const kept=[];let at=0,show=true,run=0;
 for(let i=0;i<runs.length;i++){
  const v=runs.charCodeAt(i)-A-(runs.charCodeAt(i)>92?1:0);run+=v;if(v===WIDE)continue;
  if(show)for(let k=at*3;k<(at+run)*3;k++)kept.push(index.getX(k));
  at+=run;run=0;show=!show;
 }
 geometry.setIndex(kept);return true;
}
// Back from the runs to one mark per triangle.
export function decode(runs){
 const seen=[];let show=1;
 for(let i=0,run=0;i<runs.length;i++){
  const v=runs.charCodeAt(i)-A-(runs.charCodeAt(i)>92?1:0);run+=v;if(v===WIDE)continue;
  while(run>0){seen.push(show);run--}
  show=1-show;
 }
 return seen;
}
export function encode(seen){
 const char=v=>String.fromCharCode(v+A>=92?v+A+1:v+A);let out='',show=true,run=0;
 const push=()=>{let r=run;while(r>=WIDE){out+=char(WIDE);r-=WIDE}out+=char(r)};
 for(const s of seen){if(!!s!==show){push();run=0;show=!show}run++}
 push();return out;
}
