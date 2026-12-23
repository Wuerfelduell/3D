import {rivals4} from './plans4.js';
import {rivals5} from './plans5.js';
import {rivals6} from './plans6.js';
import {rivals7} from './plans7.js';
import {rivals9} from './plans9.js';
import {rivalsSide} from './plans-side.js';
// Who fights where, and where you find yourself afterwards.
export const rivals={hound:{encounter:'fog_hound',map:'ashgrove',at:[55.6,11.2,Math.PI*.5]},
 warden:{encounter:'ash_warden',map:'crypt',at:[13,16.4,Math.PI],lost:{map:'ebba',at:[33.1,11.9,Math.PI]}},
 zealots:{encounter:'choir_zealots',map:'warehouse',at:[15,15,Math.PI],lost:{map:'docks',at:[30.4,10.8,-1.9]}},
 rook:{encounter:'rook_fight',map:'warehouse',at:[11.2,9.4,-2.6],lost:{map:'docks',at:[30.4,10.8,-1.9]}},
 ...rivals4,...rivals5,...rivals6,...rivals7,...rivals9,...rivalsSide};
