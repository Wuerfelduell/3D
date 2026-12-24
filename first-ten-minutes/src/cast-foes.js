import {vec,sin,abs,mix,ramp} from './cast-mesh.js';
import {along} from './motion.js';
import {bear,reeling as reels,spent,staggers,standing} from './cast-bearing.js';

// How a whole body works in a fight: it loads, throws its weight into the blow,
// is carried on by it, and gives way when it is hit. The hands and the weapon
// keep their own paths in cast.js, so reach and timing are not touched here.
// Each row: progress, then how far he stands higher, bends forward, turns to
// his left, tips his head down, moves ahead, stands on his toes, leans to his left.
const still=[0,0,0,0,0,0,0];
const row=(...keys)=>[[0,...still],...keys,[1,...still]],flip=keys=>keys.map(([t,h,b,turn,head,go,toes,side])=>[t,h,b,-turn,head,go,toes,-side]);
const grow=(keys,k)=>keys.map(([t,...v])=>[t,...v.map(x=>x*k)]);
// Two hands on something far too heavy: everything goes along with it.
const heave=row([.18,-.03,-.06,-.12,-.03,-.03,0,-.05],[.36,-.055,-.13,-.27,-.06,-.07,0,-.1],[.45,-.065,-.16,-.34,-.08,-.085,0,-.12],[.56,-.05,.24,.24,-.12,.11,0,.05],[.7,-.1,.36,.46,.02,.12,0,.12],[.84,-.07,.2,.24,.03,.05,0,.06]);
const fell=row([.2,0,-.12,-.05,-.12,-.03,.015,0],[.42,.015,-.24,-.08,-.24,-.07,.035,0],[.56,-.08,.38,.08,-.2,.13,0,0],[.7,-.17,.56,.1,-.06,.13,0,.03],[.85,-.09,.3,.05,.04,.05,0,0]);
const choir={attack:[heave],
 // One long note. It swells from side to side, lifts him onto his toes, and then he throws it.
 song:[row([.1,0,-.05,-.12,-.06,0,0,-.05],[.21,.01,-.1,.13,-.1,-.01,.008,.06],[.33,.02,-.15,-.13,-.15,-.02,.02,-.06],[.48,.045,-.25,.05,-.25,-.05,.045,0],[.56,-.05,.2,0,-.1,.1,0,0],[.7,-.06,.23,0,-.04,.1,0,0],[.86,-.03,.1,0,0,.04,0,0])],chorus:[flip(heave),heave,fell],
 // Up early and held. The last stretch is the only warning, so it goes through the whole body.
 delay:[row([.13,.005,-.13,-.06,-.16,-.03,.012,0],[.34,.01,-.17,-.08,-.22,-.04,.018,0],[.45,.03,-.3,-.1,-.34,-.09,.045,0],[.565,-.1,.44,.1,-.24,.15,0,0],[.7,-.21,.64,.12,-.08,.15,0,.03],[.86,-.11,.34,.06,.04,.06,0,0])]};
// Learned on the drill ground: short, upright, the weight on the front foot.
const chop=row([.34,-.025,-.09,-.2,-.03,-.06,0,-.05],[.45,-.035,-.13,-.27,-.04,-.08,0,-.07],[.56,-.04,.18,.22,-.06,.13,0,.03],[.7,-.065,.22,.36,0,.13,0,.06],[.85,-.03,.1,.16,.02,.05,0,.03]);
// Rook is himself again at the end: he lifts his head and looks round for the street.
const awake=[[0,...still],[.13,-.02,-.24,-.14,-.32,-.12,0,-.08],[.42,-.03,.12,-.06,.12,-.02,0,-.03],[.66,-.045,.34,0,.34,.03,0,0],[.75,.012,.24,0,.2,.03,0,0],[.86,-.01,.24,.02,.26,.03,0,0],[1,.01,.02,.24,-.14,.02,0,.04]];
// Holt goes down on one knee, breathes out, and nods to you: well struck.
const nod=[...awake.slice(0,5),[.84,-.012,.2,.03,.1,.03,0,0],[.92,-.005,.12,.08,-.12,.02,0,.03],[1,0,.07,.1,-.05,.02,0,.03]];
const watch={down:[awake],attack:[chop,flip(chop),grow(fell,.72)],
 feint:[row([.1,-.03,-.13,-.24,-.03,-.06,.008,-.06],[.17,-.05,.13,.08,-.06,.07,0,0],[.25,-.07,-.05,.32,-.02,-.05,0,.08],[.4,-.085,-.12,.44,-.05,-.09,0,.11],[.57,-.05,.26,-.26,-.08,.15,0,-.05],[.72,-.1,.33,-.44,0,.14,0,-.1],[.86,-.05,.15,-.2,.02,.05,0,-.04])]};
// A heavy man who knows how much weight he has, and only uses half of it.
const holt={down:[nod],attack:[grow(heave,.8),grow(heave,.9)],
 lunge:[row([.2,-.05,-.04,-.16,-.04,-.07,0,0],[.36,-.09,-.08,-.34,-.08,-.13,0,-.04],[.46,-.1,-.1,-.4,-.1,-.15,0,-.05],[.57,-.08,.34,.2,-.26,.22,0,.02],[.72,-.09,.3,.18,-.12,.22,0,.02],[.87,-.04,.12,.08,0,.08,0,0])]};
// A shadow has no weight, only length: it draws itself out before the cut, tips into
// it further than a man could stand, and sways back when it is over.
const shade={attack:[row([.2,.015,-.1,-.24,-.04,-.05,.012,-.09],[.38,.03,-.2,-.46,-.06,-.1,.025,-.16],[.46,.035,-.24,-.54,-.08,-.12,.03,-.18],[.56,-.05,.34,.36,-.16,.19,0,.08],[.7,-.09,.42,.52,-.06,.2,0,.15],[.86,-.02,.12,.2,.05,.06,0,.05]),
  row([.2,.02,-.16,.06,-.1,-.04,.02,.05],[.38,.04,-.3,.1,-.24,-.09,.045,.08],[.46,.045,-.34,.11,-.28,-.1,.05,.09],[.57,-.09,.46,-.08,-.2,.19,0,-.04],[.71,-.15,.6,-.1,-.04,.19,0,-.05],[.87,-.05,.2,-.04,.05,.06,0,0])],
 // It comes up out of the floor long and thin, hangs over you, and falls.
 delay:[row([.16,.03,-.1,-.05,-.1,-.03,.02,-.05],[.34,.055,-.24,-.1,-.24,-.05,.05,-.08],[.45,.08,-.38,-.12,-.36,-.1,.08,-.1],[.565,-.12,.5,.12,-.24,.18,0,.03],[.7,-.22,.7,.14,-.06,.18,0,.05],[.86,-.09,.3,.06,.05,.07,0,0])]};
// He gives way backwards, the knees hit the boards, then the head sinks.
const kneel=[[0,...still],[.13,-.02,-.24,.14,-.32,-.12,0,.08],[.42,-.03,.1,.06,.12,-.02,0,.03],[.7,-.045,.3,0,.28,.03,0,0],[.79,.012,.2,0,.16,.03,0,0],[1,-.015,.27,0,.36,.03,0,0]];
// The fencer has his own footwork in cast.js, here he only learns to reel and recoil.
const styles={zealot_a:choir,chorwaechter:choir,zealot_b:choir,rook_bare:watch,holt,crabb:{},souffleur:{},miriam_bell:{},offizier:shade,fotografin:{},mews:{},starling:{},halbgott:{},harker:{},vale:{},ashdown:{},schmuggler:{},schmuggler_b:{}},out=[...still];
export const trained=id=>Object.hasOwn(styles,id);
// Whoever carries a flame or a blade needs the shader below. Felix and Miriam shine by themselves,
// the shadow and the negative of case 6 have shades.js.
export const candlelit=id=>trained(id)&&!['holt','souffleur','miriam_bell','offizier','fotografin','halbgott','harker'].includes(id);
// Two people fight with both hands, see `fists` in cast.js for how to read this. Knocked
// silly, one hand goes to the head and the other looks for something to hold on to.
// Dazzled, one arm covers the eyes and the other feels its way.
const brow=[-.13,1.6,.15,.55,.8,-.1,.4,1],reeling=(hold,free)=>[[0],[.07,hold,free[0],[-.03,.05,0,.1,-.02,0]],[.26,hold,free[1],[-.05,.02,0,.04,0,0]],[.45,hold,free[2],[-.03,.06,0,.12,0,0]],[.64,hold,free[3],[-.05,.02,0,.05,0,0]],[.84,free[4],free[5],[-.02,.07,0,-.12,0,0]],[1]];
const swap=([x,y,z,a,b,c,roll,chest])=>[-x,y,z,-a,b,c,roll,chest];
const rail=[[.52,1.32,.1,.75,.3,.5,1.25],[.58,1.0,.2,.6,-.5,.6,1.25],[.45,1.46,-.02,.7,.6,.2,1.25],[.54,1.08,.28,.5,-.25,.8,1.25]];
const dim=[-.03,1.57,.27,.96,.2,.04,.5],feel=[[.3,1.22,.58,-.05,.5,.85,1.25],[.5,1.14,.46,.35,.35,.85,1.25],[.16,1.24,.62,-.25,.5,.85,1.25],[.38,1.12,.55,.1,.4,.9,1.25]];
const groping=(cover,free)=>[[0],[.12,cover,free[0],[-.03,-.1,-.2,.1,-.03,0]],[.34,cover,free[1],[-.05,-.04,-.34,.12,0,0]],[.56,cover,free[2],[-.04,.02,-.1,.14,.03,0]],[.76,cover,free[3],[-.05,-.03,-.26,.1,.02,0]],[1]];
export const dazed={
 fists:{reel:staggers(reeling(brow,[...rail,[-.2,1.34,.3,.2,.6,.75,.9],[.3,1.26,.32,.05,.2,1,1.25]])),blind:[groping(dim,feel)]},
 batons:{reel:staggers([reeling(rail[0],rail)].map(keys=>keys.map(([t,,free,body],i)=>!free?[t]:i===5?[t,[-.28,1.24,.36,.1,.5,.85,.4],[.3,1.2,.3,.1,.4,.9,.8],body]:[t,[...swap(free).slice(0,6),.4],[...swap(brow).slice(0,6),1.2,1],body]))[0]),
  blind:[groping(dim,feel)].map(keys=>keys.map(([t,cover,free,body])=>free?[t,[...swap(free).slice(0,6),.4],[...swap(cover).slice(0,6),1.2],body]:[t]))}};
// blow swings back after a hit, -1 to 1. side says from where it came.
export function weigh(id,{action,variant=0,F=0,time=0,blow=0,side=1,busy=false}){
 const own=styles[id],parts=own[action],keys=parts?parts[abs(variant)%parts.length]:action==='down'?kneel:null;
 if(keys)along(keys,F,7,(k,n)=>k[n+1],out);else out.fill(0);
 // The held candlestick trembles in his hands.
 if(action==='delay'){const k=ramp(.12,.2,F)*(1-ramp(.44,.48,F));out[2]+=.014*k*sin(time*29);out[6]+=.012*k*sin(time*23)}
 // Knocked silly, everyone in his own way, and to the side from which it came.
 if(action==='reel'){along(reels[standing(id).reel],F,7,(k,n)=>k[n+1],out);out[2]*=side;out[6]*=side;const k=ramp(0,.1,F)*(1-ramp(.8,1,F));out[3]+=.03*k*sin(F*31);out[1]+=.02*k*sin(F*23)}
 // Light in his eyes: he turns his face away behind his arm.
 if(action==='blind'){const k=ramp(0,.12,F)*(1-ramp(.75,1,F));out[0]=-.05*k;out[1]=-.12*k;out[2]=-.42*k;out[3]=.12*k+.03*k*sin(time*19);out[4]=-.1*k;out[6]=-.12*k}
 // Whoever strikes has no time for his own ways, and whoever lies down has only his breath.
 const lying=action==='down'||action==='fallen';
 if(!lying)bear(id,out,time,parts||busy?1-.8*ramp(0,.2,F)*(1-ramp(.78,1,F)):action==='reel'||action==='blind'?.25:1);
 if(blow){const w=abs(blow);out[0]-=.09*w;out[1]-=.55*blow;out[2]+=.62*blow*side;out[3]-=.35*blow;out[4]-=.24*blow;out[6]+=.4*blow*side}
 if(lying)spent(id,out,time,ramp(.7,1,F));
 return out;
}

// The cloth of everyone else, lit by the candle he carries, and a blow lights up
// along the edges. One shader for all fighters, everyone has his own flame.
export function fighter(mesh,torch){
 const cloth=mesh.material,m=cloth.clone(),u={flame:{value:vec(0,-9,0)},glow:{value:0},flash:{value:0}};
 m.name='Kettlegate · fighter';m.userData={};m.customProgramCacheKey=()=>'fighter';
 m.onBeforeCompile=shader=>{
  cloth.onBeforeCompile(shader);Object.assign(shader.uniforms,u);
  shader.vertexShader='uniform vec3 flame;varying vec3 vFlame;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vFlame=(viewMatrix*vec4(flame,1.)).xyz-mvPosition.xyz;');
  shader.fragmentShader='uniform float glow,flash;varying vec3 vFlame;\n'+shader.fragmentShader
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    if(glow>0.){
     float near2=dot(vFlame,vFlame);vec3 toFlame=vFlame/sqrt(near2+1e-5);
     float lit=clamp(.18+.82*dot(normal,toFlame),0.,1.)*glow/(near2+.09);
     reflectedLight.directDiffuse+=vec3(1.,.56,.22)*lit*BRDF_Lambert(diffuseColor.rgb);
     // Eyes, brass and sweat catch the flame.
     float shine=pow(clamp(dot(normal,normalize(toFlame+normalize(vViewPosition))),0.,1.),mix(90.,9.,roughnessFactor));
     reflectedLight.directSpecular+=vec3(1.,.62,.28)*shine*lit*mix(vec3(.035),diffuseColor.rgb,metalnessFactor);
    }`)
   .replace('#include <opaque_fragment>',`
    float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight+=vec3(1.1,.7,.36)*flash*(.03+rim*rim*rim*.9);
    #include <opaque_fragment>`);
 };
 mesh.material=m;
 if(torch)mesh.onBeforeRender=()=>u.flame.value.setFromMatrixPosition(torch.matrixWorld);
 return u;
}
