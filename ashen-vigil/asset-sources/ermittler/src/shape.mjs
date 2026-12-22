// Builds the shapes of the Ermittler and writes them to work/shape.json for finish.py.
import {mkdirSync,writeFileSync} from 'node:fs';
import {Cutter,cloth,leather,tweed} from './tailor.mjs';
import {outfit} from './outfit.mjs';
import {flatcap,visage} from './face.mjs';

const colours={
  coat:tweed(0x4b6a64), edge:cloth(0x2c4448), lining:cloth(0x6e3a2a), mantle:tweed(0x74704a),
  vest:cloth(0x6b4a34), scarf:cloth(0x7f4a35), trousers:cloth(0x3a3a40), glove:leather(0x54382a),
  skin:0xcc9b75, hair:0x3a2618, hat:0x77704c, cap:true,
};
const c=new Cutter();
outfit(c,colours);
// Nebelakten 3D puts the neck at 1.537 m, the knight's rig puts it a little lower.
const fit=(x,y,z)=>[x*1.08,1.546+(y-1.537)*1.08,z*1.08+.004];
c.moved(()=>visage(c,colours),fit);
// Wide cap, as in the 2D picture.
c.moved(()=>flatcap(c,colours),(x,y,z)=>fit(x*1.16,1.748+(y-1.738)*1.12,(z-.02)*1.13+.02));
const dir=new URL('./work/',import.meta.url);
mkdirSync(dir,{recursive:true});
writeFileSync(new URL('shape.json',dir),JSON.stringify(c.finish()));
console.log('triangles',c.indices.length/3,'corners',c.pos.length/3);
