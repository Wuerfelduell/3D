import {build} from 'esbuild';
import {gzipSync} from 'node:zlib';
import {readFileSync as file,writeFileSync as write} from 'node:fs';
import {extname} from 'node:path';
const read=p=>file(p,'utf8');
const font=(name,w)=>'data:font/woff2;base64,'+file('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2').toString('base64');
const css=(read('src/style.css')+'\n'+read('src/fight.css')).replace('FONT_HEAD',font('cinzel',500)).replace('FONT_BODY',font('eb-garamond',400));
const licenses=['three/LICENSE','@fontsource/cinzel/LICENSE','@fontsource/eb-garamond/LICENSE'].map(p=>read('node_modules/'+p)).join('\n\n');
// One page that opens from the disk. Sounds and pictures are packed already and
// stand in it once, as they are. The program is squeezed to a third, and the
// page unpacks it when it opens. Imports give a data address, as ever.
const kinds={'.png':'image/png','.webp':'image/webp','.ogg':'application/ogg','.bin':'application/octet-stream'},media=new Map();
const pack={name:'media',setup(b){b.onLoad({filter:/\.(png|webp|ogg|bin)$/},({path})=>{
 if(!media.has(path))media.set(path,[media.size,'data:'+kinds[extname(path)]+';base64,'+file(path).toString('base64')]);
 return {contents:'export default $media['+media.get(path)[0]+']'};
})}};
const {outputFiles:[{text}]}=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2022',write:false,minify:true,plugins:[pack],legalComments:'inline'});
const start=`(async()=>{try{
const raw=atob(document.getElementById('game').textContent),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
const s=document.createElement('script');s.textContent=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();document.body.append(s)
}catch(e){console.error(e);document.getElementById('status').textContent='Bitte aktualisiere deinen Browser · Please update your browser'}})()`;
const game=`</script>\n<script>var $media=${JSON.stringify([...media.values()].map(m=>m[1]))}</script>\n<script type="text/plain" id="game">${gzipSync(text,{level:9}).toString('base64')}</script>\n<script>${start}`;
const html=read('src/index.html').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>game.replace('</script>\n<script>',''))+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->';
const output=process.argv.includes('--preview')?'qa/preview.html':'Nebelakten-3D.html';
write(output,html);console.log(output,Math.ceil(Buffer.byteLength(html)/1024)+' KiB, sounds, pictures and movements',Math.ceil([...media.values()].reduce((n,m)=>n+m[1].length,0)/1024)+', program',Math.ceil(text.length/1024),'unpacked');
