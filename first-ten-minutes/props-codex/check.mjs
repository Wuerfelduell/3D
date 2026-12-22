import assert from 'node:assert/strict';
import {Carve} from '../src/carve.js';
import {appendProp,createProp,propIds} from './index.js';

const batch=new Carve();
let total=0;
for(const id of propIds){
  const mesh=createProp(id);
  const g=mesh.geometry;
  assert.ok(mesh.isMesh && !Array.isArray(mesh.material) && !mesh.castShadow,id);
  assert.ok(!mesh.material.transparent && !mesh.material.map,id);
  assert.ok(g.index.count>0 && g.index.count%3===0,id);
  for(const a of Object.values(g.attributes)){
    assert.equal(a.count,g.attributes.position.count,id);
    assert.ok(a.array.every(Number.isFinite),id);
  }
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count),id);
  g.computeBoundingBox();
  assert.ok(Math.abs(g.boundingBox.min.y)<.001,id);
  total+=g.index.count/3;
  batch.at(total,0,0,.25,()=>appendProp(batch,id));
  g.dispose();
}
assert.equal(batch.indices.length,3*total);
assert.ok(batch.indices.every(i=>i>=0 && i<batch.pos.length/3));
assert.throws(()=>createProp('constructor'),RangeError);
console.log(propIds.length,'models,',total,'triangles');
