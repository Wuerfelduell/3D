// Case 7 as plain numbers and names: places, doors, fights. Only data in here,
// so every other file can read it. CASE7.md explains the places.
const PI=Math.PI;
// New places, like the ones in plans.js.
export const plans7={
 // Thorne's office by the old market in the west, the coal cellar behind it in the east.
 kontor_thorne:{
  bounds:[3.3,3.3,27.7,13.7],step:x=>x<14.2?'wood':'stone',
  at:{exit:[6,13.6],finch:[11.1,9.4],erbe:[4.7,8.2],thorne_desk:[8.4,6.9],thorne_letter:[12.3,8.1],chute:[20.4,6.1],marble:[16,12.8],drowned:[20.6,10.2]},
  reach:{exit:2.2,thorne_desk:2.1,thorne_letter:1.9,chute:2.3,marble:1.7,drowned:3.4},
  high:{exit:1.9,thorne_desk:1.2,thorne_letter:1.55,chute:1.7,marble:.25,drowned:1.9},
  face:{finch:'left',erbe:'right'}
 },
 // St. Brigid at night: the common room in the west, the dormitory in the east.
 waisenhaus:{
  bounds:[3.3,3.3,27.1,15.7],step:()=>'wood',
  at:{brigid_out:[6.5,15.6],gouvernante:[9.6,8.7],molly:[21.6,12.4],tea_tin:[5,4.2],cellar_door:[3.9,12.2],gowns:[25.8,9.6],benji_bed:[25.2,5.9],dream_threads:[20.4,9.4]},
  reach:{brigid_out:2.1,tea_tin:2,cellar_door:2.1,gowns:2,benji_bed:2.1,dream_threads:4.2},
  high:{brigid_out:1.9,tea_tin:1.6,cellar_door:1.8,gowns:.9,benji_bed:1,dream_threads:2.3,molly:1.45},
  face:{gouvernante:'down',molly:'left'}
 },
 // The cellar of dreams: the loom in the north, the stairs in the south-west.
 traumkeller:{
  bounds:[3.4,3.4,20.6,16.6],step:()=>'stone',
  at:{loom_up:[5.6,16.4],weave:[12,10.4],wren:[12,7.6],webstuhl8:[12,6.9]},
  reach:{loom_up:2.1,weave:3.8,wren:3.4,webstuhl8:2.6},
  high:{loom_up:1.9,weave:2.3,wren:1.9,webstuhl8:2.1}
 }
};
// More people and things in places that exist already: {docks:{at:{},reach:{},high:{},face:{}}}.
export const extra7={docks:{at:{matrose:[21.2,9.4],nan_brigid:[50.2,12.3]},face:{matrose:'down',nan_brigid:'left'}}};
// The same for the lane (moved), the station (inside), and where they look (facing).
export const moved7={brigid_door:[30.58,31.3],sufragette:[33.5,29.6],rattenfaenger:[36.4,27.4]},inside7={},facing7={sufragette:'left',rattenfaenger:'left'};
// City map: where you arrive (x, z, direction), where the pin sits in percent.
export const arrivals7={kontor_thorne:[6,12.1,PI]},spots7={kontor_thorne:[48.54,62.96]};
// Doors straight from one place into the next, and those that open before your eyes.
export const doors7={
 brigid_door:{map:'waisenhaus',at:[6.5,14.1,PI]},brigid_out:{map:'ashgrove',at:[30.6,29.8,PI]},
 cellar_door:{map:'traumkeller',at:[5.6,15,2.5]},loom_up:{map:'waisenhaus',at:[4.9,12.2,PI/2]}
},opening7={};
// Fights: encounter and place, the opponent's moves, the ground, where the camera may stand.
const steps={map:'waisenhaus',at:[4.9,12.2,PI/2]};
export const rivals7={
 drowned:{encounter:'ertrunkener',map:'kontor_thorne',at:[16.2,10.8,PI/2],back:[12.6,10.8,PI/2]},
 weave:{encounter:'traumfaden',map:'traumkeller',at:[12,14,PI],lost:steps,back:[5.6,15,2.5],line:p=>p.z<13.4},
 wren:{encounter:'miss_wren',map:'traumkeller',at:[12,9.4,PI],lost:steps,back:[12,14.4,PI]}
};
export const arenas7={
 drowned:{arena:{x0:15.2,z0:6.6,x1:24.8,z1:13.3},start:[16.2,10.6,21.4,10]},
 weave:{arena:{x0:4.6,z0:7.2,x1:19.4,z1:15.6},start:[10.4,14.8,12,9.6]},
 wren:{arena:{x0:4.6,z0:7.2,x1:19.4,z1:15.6},start:[12,14.4,12,8.4]}
};
export const rooms7={drowned:{x0:14.7,x1:27.4,z0:5.6,z1:13.7},weave:{x0:3.6,x1:20.4,z0:6.2,z1:16.6},wren:{x0:3.6,x1:20.4,z0:6.2,z1:16.6}};
// First numbers, taken from case 5. The bots in qa/fight7.test.mjs decide the final ones.
export const foes7={
 // The drowned banker: slow, heavy, full of water that leaves the floor dry.
 drowned:{intro:true,hp:900,radius:.5,poise:240,speed:1.6,near:2.5,rest:[.45,1],dazzle:.7,trail:[.25,.7,.6],fall:3.4,moves:{
  surge:{damage:22,hits:[[1.1,1.24]],end:2.1,reach:2.4,arc:1,lunge:1.4,range:[0,6],weight:3,ring:{speed:5.5,max:6}},
  gurgle:{damage:12,hits:[[.8,.9],[1.2,1.3],[1.6,1.72]],end:2.5,reach:2.5,arc:1,lunge:1,range:[0,3.6],weight:2.6},
  drag:{damage:38,hits:[[1.9,2.06]],end:2.9,reach:2.45,arc:.75,lunge:3.2,range:[0,9],weight:1.8,lead:.36,heavy:true,vanish:[.3,.95],cool:7}
 }},
 // A shape of dream threads that breathes like a sleeping child.
 weave:{intro:true,hp:860,radius:.6,poise:250,speed:2,near:2.7,rest:[.45,1],howls:true,dazzle:.6,trail:[.65,.5,.95],high:2.3,fall:3.4,moves:{
  spin:{damage:10,hits:[[.8,.9],[1.15,1.25],[1.5,1.6],[1.85,1.96]],end:2.7,reach:2.6,arc:1,lunge:.9,range:[0,3.8],weight:2.6},
  lullaby:{damage:20,hits:[[2.7,2.86]],end:3.6,reach:4.6,arc:4,lunge:0,range:[0,6],weight:2,song:{from:.6,radius:5.8,drain:24},cool:10},
  tear:{damage:27,hits:[[1.3,1.46]],end:2.2,reach:2.6,arc:1,lunge:2.6,range:[0,5],weight:2.6},
  nightmare:{damage:40,hits:[[2,2.18]],end:3.1,reach:2.8,arc:1.1,lunge:4,range:[0,8],weight:2,lead:.4,heavy:true}
 }},
 // Miss Wren. She was never strong. The threads are.
 wren:{people:true,hp:980,radius:.4,poise:170,speed:2.1,near:2.5,rest:[.5,1.1],howls:true,dazzle:.45,fork:true,guards:'skin',trail:[.75,.6,1],fall:4.2,moves:{
  shears:{damage:16,hits:[[.8,.94],[1.3,1.46]],end:2.05,reach:2.4,arc:1,lunge:1.9,range:[0,4.2],weight:2.6,pose:'attack'},
  threads:{damage:9,hits:[[.7,.8],[1.05,1.15],[1.4,1.5],[1.75,1.86]],end:2.6,reach:2.7,arc:1,lunge:.9,range:[0,4],weight:2.4,pose:'voices'},
  lullaby:{damage:18,hits:[[2.9,3.05]],end:3.8,reach:5,arc:4,lunge:0,range:[0,7],weight:2,pose:'song',song:{from:.6,radius:7,drain:24},cool:12},
  canal:{damage:26,hits:[[2.1,2.22]],end:3.1,reach:0,arc:0,lunge:0,range:[0,12],weight:2,pose:'toll',heavy:true,ring:{speed:7,max:13},cool:8},
  shield:{damage:0,hits:[[1.1,1.2]],end:1.7,reach:0,arc:0,lunge:0,range:[0,9],weight:2.4,pose:'mask',skin:8,below:.85,cool:15}
 }}
};
// Opponents who stand there before the fight: place, half width, height. And things of this case in older places.
export const stands7={drowned:['kontor_thorne',.45,1.8],weave:['traumkeller',.6,2.1],wren:['traumkeller',.35,1.7]};
export const things7={};
// Facts of side stories that belong to this case in the notebook.
export const side7={};
