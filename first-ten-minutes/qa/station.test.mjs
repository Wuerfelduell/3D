import test from 'node:test';
import {inside9} from '../src/plans9.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildStation} from '../src/station.js';

const map=JSON.parse(readFileSync(new URL('../data/case.json',import.meta.url))).maps.revier;
const {root,blocks,lamps,update}=buildStation();

test('Station meshes are finite and animated clock starts at dawn',()=>{
  let shadows=0;
  for(const node of root.children){
    const geometry=node.geometry;
    const pos=geometry.attributes.position;
    assert.ok(pos.count>0 && Number.isInteger(pos.count),node.name);
    for(const n of pos.array)if(!Number.isFinite(n))assert.fail('nonfinite '+node.name);
    if(geometry.index){
      for(const i of geometry.index.array)if(i>=pos.count)assert.fail('invalid index '+node.name);
      if(node.castShadow)shadows+=geometry.index.count/3
    }
  }
  assert.ok(lamps.every(a=>a.length===5&&a.every(Number.isFinite)));
  assert.ok(shadows>0);
  const second=root.getObjectByName('Dawn • second');
  const before=second.rotation.z;
  update(.02,1);assert.notEqual(before,second.rotation.z)
});

test('All station targets are within reach from the shared walkable area',()=>{
  const tile=1.30, step=tile/8,radius=.32,columns=30*8,rows=16*8;
  const walls=[...blocks];
  for(let y=0;y<map.rows.length;y++)for(let x=0;x<map.rows[y].length;x++){
    if('IBHT'.includes(map.rows[y][x]))walls.push([(x-.5)*tile,(y-.5)*tile,(x+.5)*tile,(y+.5)*tile]);
  }
  const people=map.npcs.map(({tile:[x,z]})=>[x*tile,z*tile]);
  const free=(x,z)=>!walls.some(([l,b,r,t])=>x>l-radius&&x<r+radius&&z>b-radius&&z<t+radius)
                    &&!people.some(([u,v])=>(x-u)**2+(z-v)**2<.58**2);
  const [tx,tz]=map.spawns.start;
  const index=(x,z)=>x+z*columns;
  const open=[[tx*8,tz*8]],seen=new Set([index(tx*8,tz*8)]);
  for(let j=0;j<open.length;j++){
    const [x,z]=open[j];
    for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
      const k=index(u,v);
      if(u<0||u>=columns||v<0||v>=rows||seen.has(k)||!free(u*step,v*step))continue;
      seen.add(k);open.push([u,v])
    }
  }
  for(const target of [...map.npcs,...map.interactables,{id:'arrival',tile:map.spawns.default}]){
    const [tx,tz]=target.tile||inside9[target.id].map(v=>v/tile);
    let d=Infinity;
    for(const [x,z] of open){
      const ds=(x*step-tx*tile)**2+(z*step-tz*tile)**2;
      if(ds<d)d=ds
    }
    const reach=target.id==='arrival'?.02:tile*(target.reach||20)/16;
    assert.ok(Math.sqrt(d)<=reach,target.id+' sits '+Math.sqrt(d).toFixed(2)+' m from a walkable spot, needs '+reach+' m or less')
  }
});
