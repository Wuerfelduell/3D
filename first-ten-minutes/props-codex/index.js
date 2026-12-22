import {MeshPhongMaterial} from 'three';
import {Carve} from '../src/carve.js';
import {coat,lamp} from './silhouettes.js';
import {seal,pole,scratches,prints,coins} from './street.js';
import {ledger,logbook,key} from './desk.js';
import {bottle,medkit,lantern,spazierstock,verband,tonikum,bannsalz} from './inventory.js';

const builders=Object.freeze({
  frosted_lamp:lamp, wax_seal:seal, dropped_pole:pole, wall_scratches:scratches,
  footprints:prints, wet_coat:coat, gin_bottle:bottle, kit_coins:coins,
  pawn_ledger:ledger, lamp_logbook:logbook, lamp_key:key,
  spazierstock, verband, tonikum, bannsalz, medkit, lantern
});

export const propIds=Object.freeze(Object.keys(builders));
const fallback=new MeshPhongMaterial({vertexColors:true,shininess:30});

export function appendProp(g,id){
  if(!Object.hasOwn(builders,id)) throw new RangeError('Unknown prop '+id);
  builders[id](g);
}

export function createProp(id,material=fallback){
  const g=new Carve();
  appendProp(g,id);
  const mesh=g.make(material,null,false);
  mesh.name=id;
  return mesh;
}
