import {sin,abs,mix,ramp} from './cast-mesh.js';
import {swayed} from './cast-blows.js';

// Everyone fights in a stance of his own, and nobody ever stands still in it.
// Numbers as in cast-foes.js: how far he stands higher, bends forward, turns to his
// left, tips his head down, moves ahead, stands on his toes, leans to his left.
// broad, split: how far the feet stand apart, sideways and one before the other.
// base: the stance. waves: [which number, how much, how quick, where it begins].
// hands: how the free hand and the armed hand wander, [right, left], each across, up,
// ahead, how quick. guard: where an armed hand waits, place and direction as in cast.js.
// tip: how the point of the weapon draws its circles, across, up, how quick.
// reel: how he staggers, see below.
const plain={broad:1,split:1,base:[0,0,0,0,0,0,0],waves:[],reel:'lurch'};
const bearing={
 // Boxes for the police: weight from one leg to the other, chin down.
 holt:{broad:1.1,split:1.05,base:[-.012,.06,-.05,.05,.01,0,0],waves:[[6,.055,2.5,0],[0,.011,5,.6],[2,.045,2.5,.9],[4,.018,2.5,1.8],[3,.02,5,1.2]],hands:[[.0,.014,.012,5],[.016,.02,.02,5]],tip:[.05,.05,2.5],reel:'lurch'},
 // A fencer hangs on a thread from the ceiling and dips towards you.
 crabb:{broad:.8,split:1.35,base:[.012,-.09,-.16,-.05,.0,.004,0],waves:[[4,.034,1.9,0],[0,.012,3.8,.4],[1,.018,1.9,2.4],[3,.02,1.3,0]],hands:[[.012,.018,.02,1.9],[.02,.02,.01,1.3]],tip:[.09,.09,3.8],reel:'back'},
 // The candlesticks are too heavy for them. They swing like boats with a load.
 zealot_a:{broad:1.15,split:.9,base:[-.03,.15,-.08,.08,0,0,0],waves:[[6,.075,1.1,0],[2,.06,1.1,1.2],[1,.03,2.2,.4],[3,.05,1.1,2.2]],guard:[-.33,1.05,.36,-.16,.8,.58],tip:[.06,.03,1.1],reel:'fold'},
 zealot_b:{broad:.95,split:1,base:[.004,.02,-.14,-.06,0,0,0],waves:[[6,.06,.83,0],[1,.035,.83,1.5],[3,.05,.41,0],[2,.07,.83,.7]],guard:[-.34,1.13,.33,-.26,.86,.44],tip:[.05,.05,.83],reel:'lurch'},
 // The warder of the bell keeps time with his whole body.
 chorwaechter:{broad:1.1,split:.95,base:[-.01,.06,-.06,.0,0,0,0],waves:[[6,.06,1.57,0],[0,.01,3.14,.5],[2,.07,1.57,.8],[3,.04,3.14,0]],guard:[-.36,1.1,.34,-.2,.86,.46],tip:[.1,.03,1.57],reel:'fold'},
 // Two hundred years of drill: straight, the club level before the chest, only the breath moves.
 rook_bare:{broad:.75,split:.8,base:[.02,-.035,-.1,-.03,0,0,0],waves:[[1,.012,1.7,0],[0,.004,1.7,.5],[3,.018,.9,0]],guard:[-.34,1.14,.38,.34,.72,.6],tip:[.015,.02,1.7],reel:'stiff'},
 // Never sure whether the voices are finished with him.
 souffleur:{broad:.85,split:.9,base:[.0,.07,.04,.03,-.01,0,0],waves:[[6,.03,1.9,0],[3,.05,1.3,0],[2,.05,.9,1]],odd:'shiver',hands:[[.014,.02,.014,2.3],[.018,.024,.016,2.9]],reel:'fold'},
 // Hums the bar she is in. One, two, three.
 miriam_bell:{base:[0,0,0,0,0,0,0],waves:[[6,.05,1.35,0],[3,.05,1.35,1.3],[2,.05,1.35,.6]],hands:[[.035,.045,.02,2.7],[.02,.03,.02,1.35]],reel:'lurch'},
 // Has no weight: it grows, thins out, bends in a wind that is not there.
 offizier:{broad:1,split:1.2,base:[.0,.0,-.14,-.02,0,0,0],waves:[[0,.024,1.15,0],[1,.06,1.15,1.1],[6,.08,.77,0],[3,.07,1.15,2],[2,.08,.77,1.4]],guard:[-.36,1.2,.3,-.1,.74,.66],tip:[.12,.12,1.5],reel:'back'},
 // A row of single pictures.
 fotografin:{base:[.0,.02,-.06,.0,0,0,0],waves:[],odd:'judder',reel:'back'},
 // A gentleman to the last button, even in somebody else's coat.
 mews:{broad:.75,split:.95,base:[.016,-.06,-.12,-.08,0,0,0],waves:[[6,.035,.95,0],[2,.05,.95,.9],[3,.03,.63,0],[1,.015,1.9,0]],hands:[[.012,.012,.01,.95],[.024,.03,.018,.95]],reel:'stiff'},
 // Miss Wren does not sway. Only the head goes over to one side, slowly, and stays there.
 gouvernante:{base:[.02,-.05,0,-.05,0,0,0],waves:[[1,.008,1.5,0]],odd:'cock',hands:[[.008,.012,.008,1.5],[.022,.026,.016,2.1]],reel:'stiff'},
 // He cannot wait to see what you are made of.
 starling:{broad:.9,split:1.05,base:[.004,.08,-.08,-.06,.012,0,0],waves:[[4,.028,1.6,0],[1,.03,1.6,1],[3,.045,.8,0],[2,.05,.8,1.2],[5,.006,1.6,1.4]],hands:[[.018,.026,.014,1.6],[.02,.03,.02,2.4]],reel:'back'},
 // It has never had feet before. It stands as if it hung from its rings.
 halbgott:{broad:.7,split:.7,base:[.038,-.07,.0,-.08,0,.01,0],waves:[[0,.014,.9,0],[6,.03,.45,0],[3,.04,.6,0]],hands:[[.02,.045,.012,.9],[.02,.045,.012,.9]],reel:'stiff'},
 // Small, crooked, on the jump: he looks behind him, there may be another one like you.
 harker:{broad:1.15,split:1.1,base:[-.05,.14,.0,-.06,0,0,0],waves:[[0,.013,4.2,0],[6,.045,2.1,0],[1,.02,4.2,1]],odd:'glance',hands:[[.012,.02,.02,2.1],[0,0,0,1]],reel:'spin'},
 // The whole street is his stage. He goes round his own hips and nods to the gallery.
 vale:{broad:.9,split:.9,base:[.008,-.05,-.04,-.04,0,0,0],waves:[[6,.07,1.8,0],[2,.09,1.8,1.6],[3,.045,3.6,.4],[0,.01,3.6,1.2]],hands:[[.03,.035,.016,3.6],[.04,.035,.024,1.8]],reel:'lurch'},
 // Thirty years on deck: wide, leaning back, rolling with a ship that is long gone.
 ashdown:{broad:1.3,split:.95,base:[-.012,-.08,-.06,-.06,0,0,0],waves:[[6,.065,1.25,0],[2,.04,1.25,.8],[0,.008,2.5,.5],[3,.025,1.25,1.5]],hands:[[.03,.034,.014,2.5],[.006,.008,.005,1.25]],reel:'back'},
 schmuggler:{broad:1.1,split:1,base:[-.02,.08,0,0,0,0,0],waves:[[6,.045,1.7,0],[2,.03,1.7,1]],reel:'lurch'}
};
bearing.schmuggler_b={...bearing.schmuggler,waves:[[6,.05,2,1],[3,.04,2,0]]};
for(const id in bearing)bearing[id]={...plain,...bearing[id]};
export const standing=id=>bearing[id]||plain;

const hash=n=>{const v=sin(n*91.7)*43758.5453;return v-Math.floor(v)},pick=n=>hash(n)*2-1;
// A number that jumps to a new value every so often and stays there: when, and how long the way takes.
const steps=(t,every,quick,seed)=>{const i=Math.floor(t/every);return mix(pick(i+seed-1),pick(i+seed),ramp(0,quick,t-i*every))};
const oddities={
 // Shudders that come and go.
 shiver(o,t,k){const w=ramp(.55,.8,hash(Math.floor(t/1.7)))*sin(Math.PI*(t/1.7%1));o[2]+=.022*k*w*sin(t*31);o[3]+=.03*k*w*sin(t*27)+.08*k*steps(t,2.3,.25,5);o[6]+=.03*k*steps(t,1.9,.3,17)},
 judder(o,t,k){o[1]+=.035*k*steps(t,.42,.05,3);o[2]+=.09*k*steps(t,.55,.05,11);o[3]+=.09*k*steps(t,.75,.06,23);o[6]+=.05*k*steps(t,.62,.05,37);o[0]+=.008*k*steps(t,.34,.05,41)},
 cock(o,t,k){const a=steps(t,3.4,1.1,7);o[6]+=.04*k*a;o[3]+=.05*k*abs(a);o[2]+=.05*k*steps(t,4.7,.9,19)},
 glance(o,t,k){const w=ramp(.62,.7,hash(Math.floor(t/2.6)))*sin(Math.PI*Math.min(1,t/2.6%1*2))**.5;o[2]-=.36*k*w;o[3]-=.05*k*w;o[6]+=.03*k*steps(t,.8,.15,13)}
};
// Adds the stance to what the body does. free: 1 while he waits, less while he strikes.
export function bear(id,o,time,free){
 const s=bearing[id];if(!s)return o;
 for(let n=0;n<7;n++)o[n]+=s.base[n]*(.35+.65*free);
 // Who shifts his weight as in the recording needs less of the drawn one.
 const own=swayed(id)?.6:1;for(const [n,much,quick,from] of s.waves)o[n]+=own*much*free*sin(quick*time+from);
 if(s.odd)oddities[s.odd](o,time,free);
 return o;
}

// Ways to stagger. The feet go after the body, see `lurch` in cast.js, so all this
// becomes real steps. lurch: looks for his feet, first here, then there. fold: the
// air is gone. back: is carried away by the blow and comes round. stiff: tips like a
// ninepin. spin: turned round his own axis.
const row=(...keys)=>[[0,0,0,0,0,0,0,0],...keys,[1,0,0,0,0,0,0,0]];
export const reeling={
 lurch:row([.08,-.03,-.12,.2,.06,-.07,0,.13],[.25,-.06,.1,-.24,.24,.03,0,-.26],[.44,-.05,-.08,.24,.1,-.05,0,.26],[.62,-.08,.2,-.1,.3,.05,0,-.16],[.82,-.03,.1,.0,.12,0,0,.05]),
 fold:row([.08,-.01,.24,.12,.2,-.05,0,.05],[.25,-.13,.62,.06,.3,-.03,0,.06],[.42,-.1,.5,-.07,.42,-.02,0,-.05],[.6,-.14,.62,.04,.36,0,0,.05],[.82,-.05,.24,0,.1,0,0,0]),
 back:row([.08,.0,-.3,.22,-.26,-.09,0,.1],[.25,-.03,-.34,-.26,-.34,-.16,.01,-.16],[.44,-.03,-.1,.26,-.06,-.08,0,.17],[.62,-.09,.28,.04,.24,.05,0,-.05],[.82,-.03,.1,0,.06,.01,0,0]),
 stiff:row([.09,.012,-.12,.06,-.14,-.05,.01,.2],[.27,.004,-.05,-.12,-.05,0,.0,-.27],[.46,.01,-.08,.1,-.1,-.03,.006,.23],[.64,-.01,.03,-.05,.06,0,0,-.13],[.82,-.004,.03,0,.03,0,0,.05]),
 spin:row([.08,-.03,.08,.8,.08,-.05,0,.12],[.26,-.09,.24,-.62,.2,-.03,0,-.2],[.46,-.1,.34,.44,.26,0,0,.14],[.64,-.08,.24,-.24,.2,.02,0,-.1],[.82,-.03,.12,.05,.06,0,0,0])
};
// What the hands do meanwhile, for those who fight with both. Right, left: place,
// fingers, turn, as in cast.js. lurch stands in cast-foes.js.
const flat=[0,0,0,0,0,0],hand=(...v)=>v;
const ways={
 fold:[[0],[.08,hand(-.34,1.04,.4,-.1,-.1,.95,.4),hand(.12,1.2,.34,-.6,.2,.6,1.2),flat],[.25,hand(-.25,.74,.36,-.1,-.75,.62,.4),hand(.21,.73,.32,-.2,-.82,.5,.9),flat],[.42,hand(-.26,.8,.36,-.1,-.75,.62,.4),hand(.21,.79,.32,-.2,-.82,.5,.9),flat],[.6,hand(-.25,.73,.36,-.1,-.75,.62,.4),hand(.21,.72,.32,-.2,-.82,.5,.9),flat],[.82,hand(-.32,1.06,.36,.0,.1,.95,.4),hand(.32,1.08,.32,.1,.1,.95,1),flat],[1]],
 back:[[0],[.08,hand(-.5,1.42,.16,-.55,.5,.5,.4),hand(.46,1.5,.12,.4,.8,.3,1.2),flat],[.25,hand(-.6,1.16,-.04,-.85,-.1,.3,.4),hand(.55,1.62,.06,.5,.85,.05,1.2),flat],[.44,hand(-.5,1.52,.16,-.5,.7,.3,.4),hand(.62,1.14,.0,.85,-.1,.4,1.2),flat],[.62,hand(-.38,1.02,.42,-.15,-.1,.95,.4),hand(.36,1.16,.44,.05,.2,.95,1.2),flat],[.82,hand(-.3,1.12,.38,.0,.3,.95,.4),hand(.33,1.12,.36,.05,.2,.95,1),flat],[1]],
 stiff:[[0],[.09,hand(-.4,1.12,.24,-.35,.1,.9,.4),hand(.4,1.1,.2,.4,.0,.9,1),flat],[.27,hand(-.33,.94,.22,-.25,-.7,.6,.4),hand(.32,.94,.2,.25,-.7,.6,1),flat],[.46,hand(-.42,1.04,.18,-.45,-.4,.7,.4),hand(.33,.98,.24,.2,-.5,.8,1),flat],[.64,hand(-.32,.98,.28,-.15,-.4,.9,.4),hand(.14,1.36,.26,-.6,.7,.1,1.2),flat],[.82,hand(-.3,1.1,.34,.0,.3,.95,.4),hand(.28,1.16,.3,-.1,.3,.95,1),flat],[1]]
};
ways.spin=[[0],[.08,hand(-.44,1.24,.3,-.6,.2,.7,.4),hand(.2,1.3,.4,-.5,.5,.6,1.2),flat],[.26,hand(-.18,1.02,.5,.6,-.1,.7,.4),hand(.5,1.2,.0,.7,.1,.3,1.2),flat],[.46,hand(-.46,1.0,.26,-.7,-.2,.6,.4),hand(.18,1.36,.3,-.6,.7,.1,1.2),flat],[.64,hand(-.3,1.0,.42,.0,-.1,.95,.4),hand(.14,1.42,.28,-.55,.75,.05,1.2),flat],[.82,hand(-.28,1.08,.38,.05,.3,.95,.4),hand(.24,1.2,.34,-.1,.4,.9,1),flat],[1]];
const order=['lurch','fold','back','stiff','spin'];
export const staggers=lurch=>order.map(k=>k==='lurch'?lurch:structuredClone(ways[k]));
export const stagger=id=>order.indexOf(standing(id).reel);

// How they go down, for those with two free hands: rows as in cast.js. One knee, the
// left one, stays up; whoever kneels on both has the hands before him.
const knock=[.3,hand(-.46,1.2,.28,-.4,.3,.85,.8),hand(.46,1.22,.24,.4,.35,.85,1),[0,-.2,.08,-.26,-.05,0]];
export const falls={
 // He puts his arms over his head. In the street that has always helped.
 lamp:[[[0],[.28,hand(-.44,1.16,.3,-.5,.1,.8,.5),hand(.4,1.3,.3,.2,.6,.7,1.1),[-.02,-.16,.2,-.2,-.05,0]],[.6,hand(-.26,.8,.42,.1,-.5,.8,.5),hand(.24,.9,.4,-.1,-.2,.9,1),[-.03,.34,.1,.2,.02,0]],[1,hand(-.115,1.7,.0,.72,.45,-.35,.5,1),hand(.115,1.68,.03,-.72,.45,-.3,1,1),[-.07,.5,.06,.34,.02,0]]]],
 // Even now there is an audience: both hands up, and a face as if it had been an honest mistake.
 quack:[[[0],[.26,hand(-.56,1.5,.1,-.7,.6,.2,.8),hand(.5,1.56,.06,.6,.75,.1,1),[.0,-.24,-.1,-.26,-.06,.01]],[.62,hand(-.28,.62,.4,-.1,-.8,.5,.6),hand(.3,.86,.36,.1,-.4,.85,1),[-.04,.36,.06,.26,.02,0]],[1,hand(-.36,1.5,.24,-.22,.93,.24,1.5,1),hand(.36,1.54,.22,.22,.93,.24,1.5,1),[.0,.0,-.04,-.08,.0,0]]]],
 // The blade goes into a gap in the stones and holds her up. She looks at you while she gets her breath.
 queen:[[[0],[.28,hand(-.5,1.16,.2,-.6,.2,.6,.4),hand(.46,1.24,.12,.5,.2,.7,.9),[.0,-.22,.12,-.26,-.05,0]],[.64,hand(-.3,.8,.46,.02,-.95,.3,.4),hand(.24,.74,.34,-.1,-.7,.65,.6),[-.03,.34,.04,.3,.03,0]],[1,hand(-.28,.765,.46,.03,-.98,.13,.4),hand(.2,.665,.35,-.25,-.75,.55,.6),[.0,.12,-.06,-.1,.02,0]]]],
 // He looks for the star, not for you.
 lens:[[[0],knock,[.64,hand(-.28,.66,.42,-.1,-.7,.65,.5),hand(.2,.74,.34,-.3,-.6,.7,.6),[-.04,.34,.08,.3,.03,0]],[1,hand(-.21,.68,.35,.25,-.72,.6,.6),hand(.19,1.72,.42,-.05,.88,.46,1.3,1),[.012,-.06,.1,-.42,.0,0]]]],
 // It has left him. An old man looks at two empty hands.
 stars:[[[0],[.28,hand(-.5,1.36,.2,-.6,.5,.5,1.2),hand(.5,1.36,.2,.6,.5,.5,1.2),[.02,-.26,0,-.4,-.04,.03]],[.68,hand(-.3,.72,.38,-.1,-.5,.8,.9),hand(.26,.78,.36,.0,-.3,.9,.9),[-.03,.34,.02,.3,.02,0]],[1,hand(-.15,.84,.34,.12,.22,.95,1.5),hand(.17,.83,.36,-.12,.22,.95,1.5),[-.01,.2,.0,.36,.0,0]]]],
 // First the gentleman, then the picture of one: she covers her face while she fades.
 plates:[[[0],knock,[.6,hand(-.3,.56,.42,-.1,-.7,.65,.5),hand(.16,1.0,.32,-.5,.1,.7,1),[-.05,.4,.12,.24,.03,0]],[1,hand(-.3,.24,.44,-.1,-.55,.82,.5),hand(.05,1.3,.2,-.82,.42,.0,1.3,1),[-.05,.46,.12,.24,.03,0]]],
  [[0],knock,[.6,hand(-.2,1.1,.36,.4,.6,.6,.5),hand(.2,1.08,.38,-.4,.6,.6,1.1),[-.03,.26,.1,.2,.02,0]],[1,hand(-.05,1.6,.17,.45,.87,-.05,.5,1),hand(.06,1.58,.18,-.45,.87,-.05,1.1,1),[-.04,.36,.12,.3,.02,0]]]],
 // The arms open once more, as if somebody were running to her. Then she folds her hands, as she would have expected of others.
 shears:[[[0],[.3,hand(-.42,1.3,.42,-.3,.2,.95,1.1),hand(.42,1.3,.42,.3,.2,.95,1.1),[0,-.06,0,-.18,0,0]],[.68,hand(-.24,.72,.36,.2,-.55,.75,.8),hand(.24,.72,.36,-.2,-.55,.75,.9),[-.03,.2,.0,.2,0,0]],[1,hand(-.045,.655,.27,.8,-.25,.5,1),hand(.05,.635,.29,-.8,-.25,.5,1.3),[.0,.04,.0,.2,0,0]]]],
 // The voices are gone, and he holds his ears against the silence.
 fists:[[[0],[.3,hand(-.4,1.2,.3,-.4,.3,.85,.6),hand(.4,1.16,.3,.4,.2,.9,1),[0,-.14,.1,-.2,-.04,0]],[.62,hand(-.24,.72,.36,.2,-.6,.7,.4),hand(.24,.7,.34,-.2,-.6,.7,.9),[-.04,.3,.05,.25,0,0]],[1,hand(-.125,1.6,.03,.42,.86,-.2,.35,1),hand(.125,1.6,.03,-.42,.86,-.2,1.2,1),[-.07,.38,.06,.3,.0,0]]]]
};
// What the body does when it is over: it fetches breath, some rock, some shake.
const after={souffleur:[.05,1.3,.012],harker:[.03,2.2,.022],vale:[.02,2.4,.006],ashdown:[.05,2.2,0],starling:[.02,1.6,0],halbgott:[.022,1.1,0],mews:[.055,2.6,.01],gouvernante:[.012,1.2,0],rook_bare:[.03,1.7,0],crabb:[.045,2.3,0],holt:[.04,2.5,0]};
export function spent(id,o,time,k){
 const [deep,quick,shake]=after[id]||[.03,1.8,0],w=sin(quick*time);
 o[1]+=deep*k*w;o[0]+=.12*deep*k*w;o[3]-=.7*deep*k*sin(quick*time-.7);if(shake){o[2]+=shake*k*sin(time*23);o[3]+=shake*k*sin(time*19)}
 return o;
}
