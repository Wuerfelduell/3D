// Fixed views of the places of case 4 to 6 that have their own files, and the load they cause.
// node qa/places4.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places4',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: fov and trap / dial / gas / valve.
const views={
 t_house:['theater',[18,1.75,5.4],[18,2.3,20]],t_back:['theater',[18,1.75,14],[17.4,2.4,3]],t_in:['theater',[4,1.75,12.4],[18,1.8,9]],t_masks:['theater',[8.2,1.7,9.6],[3.6,1.3,5.6]],t_diva:['theater',[26.6,1.7,11.4],[32,1.1,8.6]],
 t_trap:['theater',[20.2,1.8,11.6],[18,.1,9.2],{trap:1}],t_wide:['theater',[29,3,13],[12,2,6]],t_box:['theater',[17,1.6,11.4],[18.4,.3,15]],
 c_dial:['uhrturm',[15,1.75,19],[15,3.4,3]],c_works:['uhrturm',[12.8,1.75,9.4],[7.5,2.3,3]],c_east:['uhrturm',[13,1.75,9],[22,2.4,3.4]],c_bench:['uhrturm',[9.4,1.75,14.8],[4,1.2,19]],c_south:['uhrturm',[15,1.75,6],[17,1.8,21]],c_cot:['uhrturm',[8.6,1.7,8.6],[3,1.2,5]],c_flash:['uhrturm',[21,1.75,17],[14,3,4],{dial:2}],
 n_in:['nordtor',[5,1.75,12.6],[30,4.6,10]],n_theater:['nordtor',[17,1.75,17.6],[15,3.4,5]],n_tower:['nordtor',[32,1.75,20],[34,7,5]],n_gate:['nordtor',[42,1.75,13.6],[56,3.2,13]],n_back:['nordtor',[50,1.75,12],[20,3,13]],n_hole:['nordtor',[37.6,1.75,16.6],[41.4,.6,19.8]],n_south:['nordtor',[24,1.75,9],[26,2.4,26]],n_cat:['nordtor',[14.6,1.7,23.6],[14,1.1,26.1]],n_fair:['nordtor',[24.8,1.75,17.4],[24,2.3,25]],n_far:['nordtor',[17.5,1.75,12],[25,2.2,25]],n_high:['nordtor',[4,13,27],[32,3,8]],
 g_in:['gaskanaele',[4,1.75,7],[24,1.7,8]],g_hall:['gaskanaele',[17,1.75,11.6],[23,1.7,3]],g_east:['gaskanaele',[27,1.75,8.4],[41,1.5,7.4]],g_back:['gaskanaele',[28,1.75,6],[8,1.7,8]],g_clean:['gaskanaele',[18,1.75,8],[23,1.6,3],{gas:0,valve:1}],
 s_in:['sternwarte',[11,1.75,17.4],[11,2.8,8]],s_desk:['sternwarte',[9.4,1.75,10.6],[4.6,1.4,4.6]],s_back:['sternwarte',[7,1.75,5],[13,2,18]],s_dome:['sternwarte',[13.4,1.5,16.4],[9.6,5.6,6]],
 v_in:['haus_vey',[7.2,1.75,13.6],[8,1.5,4]],v_west:['haus_vey',[11,1.75,8],[3.4,1.2,10.4]],v_north:['haus_vey',[7.4,1.7,8.8],[10.4,1.3,3]],v_piano:['haus_vey',[8.4,1.7,9.2],[4,1,13.6]],v_door:['haus_vey',[10,1.75,10],[20,1.4,9]],v_child:['haus_vey',[15,1.75,13.6],[20.4,1.2,4]],v_ring:['haus_vey',[15,1.75,7.2],[22,1.3,14]],v_toys:['haus_vey',[17.4,1.7,8.2],[14.6,1.2,3.4]],
 b_in:['ballsaal',[17,1.9,18.2],[16,2.7,3]],b_table:['ballsaal',[12.4,1.7,9.6],[16,1.4,3.6]],b_west:['ballsaal',[13,1.8,13],[2,2.2,8.6]],b_east:['ballsaal',[20,1.8,14.4],[31,2,6.4]],b_desk:['ballsaal',[27.8,1.75,8],[28.8,1.7,3]],b_door:['ballsaal',[14.6,1.8,7.2],[17.6,2.2,19]],b_up:['ballsaal',[19.6,1.6,14.2],[17,4.6,10.6]],
 a_in:['atelier',[7.2,1.8,13.9],[7.4,1.7,3]],a_glass:['atelier',[11,1.8,6.4],[2,2,9.6]],a_mews:['atelier',[8.4,1.75,12.6],[15.6,1.5,8.4]],a_table:['atelier',[12.6,1.75,6.6],[11.2,1.2,2.6]],a_dark:['atelier',[17,1.8,11.6],[22,1.4,3]],a_bath:['atelier',[20.6,1.7,5.4],[20.6,1.2,2.6]],a_out:['atelier',[25.6,1.8,6],[17,1.5,13]],
 k_in:['krater',[5.2,1.9,33.8],[20,3.6,14]],k_night:['krater',[5.2,1.9,33.8],[20,5.6,14],{night:1}],k_house:['krater',[20.4,1.8,23.4],[22,4.2,7]],k_beam:['krater',[23,1.7,24.6],[23.4,8.2,7],{night:1}],k_pit:['krater',[28,1.8,23.2],[37,-.2,23.4]],k_city:['krater',[20,1.8,27],[34,-1,42]],k_wood:['krater',[17,1.8,20],[5,2.6,12]],k_back:['krater',[22,1.8,15.4],[10,1.6,31]],k_dawn:['krater',[17,1.8,24],[34,3,15],{night:1,dawn:1}],k_burst:['krater',[20,1.8,27],[24,10,4],{night:1,burst:.62}],k_high:['krater',[4,17,46],[24,1,14]],k_left:['krater',[5.1,1.9,34],[8.6,1.6,22]],k_door:['krater',[21,1.7,17.6],[22,1.8,13]],
 y_in:['gueterbahnhof',[15.4,1.8,18.8],[15,1.7,8]],y_map:['gueterbahnhof',[6,1.9,18.6],[17,1.5,9]],y_empty:['gueterbahnhof',[16.8,1.8,10.6],[7,2.2,5],{train:0,steam:0}],y_door:['gueterbahnhof',[13.2,1.75,10.6],[16.4,1.5,6.6]],y_engine:['gueterbahnhof',[13.6,1.8,9.6],[3.6,1.7,6.8]],y_east:['gueterbahnhof',[15.4,1.8,9.9],[34,1.8,8.4]],y_roll:['gueterbahnhof',[13,1.8,9.9],[34,2,6.6],{train:.66}],y_south:['gueterbahnhof',[20,1.8,14.6],[22,1.5,19.6]],y_shed:['gueterbahnhof',[24.6,1.8,14.4],[31.4,1.7,15]],y_gate:['gueterbahnhof',[12,1.8,14.8],[4.6,1.4,19]],y_front:['gueterbahnhof',[3.8,1.8,9.6],[8,1.9,6.4],{train:.72}],y_high:['gueterbahnhof',[-2,11,24],[18,0,8]]
};
const files={theater:['theater','buildTheater'],uhrturm:['clocktower','buildClocktower'],nordtor:['nordtor','buildNordtor'],gaskanaele:['gasworks','buildGasworks'],sternwarte:['observatory','buildObservatory'],haus_vey:['house-vey','buildHouse'],ballsaal:['ballroom','buildBallroom'],atelier:['studio','buildStudio'],krater:['crater','buildCrater'],gueterbahnhof:['goodsyard','buildGoodsYard']};
const have=Object.entries(files).filter(([,[f]])=>existsSync('src/'+f+'.js'));
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;const made=map;if('night' in o||'dawn' in o)map+=JSON.stringify(o);if(!view.worlds[map]){const t=performance.now(),w=makers[made](view.material);w.night?.(o.night||0);w.daybreak?.(o.dawn||0);w.burst?.(o.burst||0);ms=performance.now()-t;view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);w.trap?.(o.trap??0);w.dial?.(o.dial??1);w.gas?.(o.gas??1);w.valve?.(o.valve??0);w.train?.(o.train??1);w.steam?.(o.steam??1);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
