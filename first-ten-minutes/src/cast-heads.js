import * as T from 'three';
import {slim,PI,sin,cos,tau,abs,max,min,sqrt,exp,clamp,mix,ramp,vec,shade,brass,gilt,bronze,pewter,cloth,leather,tweed,bulb} from './cast-mesh.js';
import {harbourWigs,headwear} from './cast-harbour.js';
import {kontor,nape} from './cast-kontor.js';
import {brigid} from './cast-brigid.js';
import {heroCap,heroHair,heroEar} from './cast-hero.js';

// One sculpted skin per head. Brow, sockets, nose, lips and chin are pushed out
// of the same surface, so light runs over them without seams. The numbers per
// person follow the original portraits.
const plain={cols:36,w:1,jaw:1,long:0,nose:1,wing:1,hump:0,cheek:1,gaunt:.4,brow:1,lips:1,mouth:1,soft:1,chin:1,eye:1,open:1,slope:0,thick:1,stubble:0,lines:0,corner:0,iris:0x59707a,blush:.5,ear:1};
const people={
 player:{long:-.005,w:.935,jaw:.9,nose:.9,wing:.84,cheek:1.1,gaunt:.55,brow:.75,slope:.0014,thick:1.35,lips:.78,mouth:.86,open:.96,iris:0x587a6e,eye:1.17,chin:.92,corner:-.0004,cols:38,bend:.0005,stubble:.24},
 holt:{w:1.08,jaw:1.17,nose:1.2,wing:1.25,hump:.4,brow:1.7,gaunt:.2,slope:.003,thick:1.6,lines:1,open:.74,iris:0x5b7688,blush:.9,lips:.8},
 marlowe:{w:.97,jaw:.9,cheek:1.3,gaunt:.7,brow:.6,slope:.0022,thick:.85,lines:.35,open:.86,iris:0x4d6470,lips:.9,eye:1.06,corner:-.0006,blush:.95},
 greta:{long:-.004,w:1,jaw:.88,nose:.86,wing:.9,brow:.35,slope:-.0026,thick:.75,open:1.03,iris:0x6d7a4c,lips:1.12,eye:1.1,blush:1,corner:.0012,gaunt:.1},
 kit:{long:-.011,w:1.03,jaw:.84,nose:.62,wing:.85,brow:.2,slope:-.001,thick:.8,open:1.14,iris:0x7c5a35,lips:.85,eye:1.22,blush:1,gaunt:0,cheek:.9,chin:.7,ear:1.12,corner:.001},
 pip:{long:-.01,w:1.03,jaw:.85,nose:.74,wing:.88,brow:.2,slope:-.002,thick:.8,open:1.12,iris:0x5e7a88,lips:.85,eye:1.2,blush:1.2,gaunt:0,cheek:.9,chin:.7,ear:1.12,corner:.0015},
 halloway:{age:.4,w:.93,jaw:.86,long:.006,nose:1.32,wing:.95,hump:1,cheek:1.6,gaunt:1.6,brow:1.2,slope:-.0022,thick:.9,lines:1,open:.78,iris:0x6a6f5c,lips:.6,corner:-.0014,blush:.85,chin:1.25},
 price:{w:1.07,jaw:1.2,nose:1.28,wing:1.35,hump:.3,cheek:1.1,gaunt:.1,brow:1.6,slope:.0012,thick:1.5,stubble:.55,lines:.6,open:.78,iris:0x6b5136,blush:1.3,lips:.8,chin:.8},
 rook:{w:.97,jaw:1,nose:.95,brow:.9,slope:.001,iris:0x5e7f94,stubble:.12,gaunt:.5},
 pimm:{w:.97,jaw:.88,nose:.9,wing:.88,brow:.3,slope:-.0012,thick:.75,iris:0x5f7a56,lips:1.05,eye:1.06,blush:1,corner:.0008},
 barnaby:{age:.6,w:1,jaw:.98,nose:1.25,wing:1.25,cheek:1.4,gaunt:1.2,brow:1.4,slope:-.003,thick:1.4,stubble:.7,lines:1,open:.7,iris:0x66777a,blush:1.4,corner:-.001},
 elias:{age:.6,w:.95,jaw:.95,nose:1.12,cheek:1.6,gaunt:1.7,brow:1.2,slope:-.0036,thick:1,stubble:.7,lines:.8,open:.78,iris:0x65757a,blush:.1,corner:-.0012},
 // Case 2. age: folds and spots, bend: a nose off the middle, cols: finer skin, bare: height of a receding hairline.
 ivy:{long:-.014,w:.95,jaw:.92,nose:.58,wing:.78,soft:1.1,brow:.25,slope:-.0014,thick:.9,open:1.02,iris:0x66794c,lips:1,eye:1.22,blush:1.05,gaunt:.05,cheek:1,chin:.75,corner:.0004,freckles:46,cols:40,bend:.0006,mouth:.88,bare:1.758},
 anselm:{long:.007,w:.95,jaw:.92,nose:1.32,wing:1.1,hump:.9,cheek:1.6,gaunt:1.7,brow:1.6,slope:-.0022,thick:2,lines:1.1,open:.76,iris:0x6d7f84,lips:.55,corner:-.0013,blush:.45,chin:1.2,ear:1.2,age:1,bare:1.783,cols:38,bend:.0016,shaggy:1},
 moll:{w:1.1,jaw:1.25,nose:1.3,wing:1.4,hump:.6,cheek:1.15,gaunt:.4,brow:1.8,slope:.0008,thick:1.7,stubble:1,lines:.9,open:.7,iris:0x5d4a36,lips:.75,corner:-.0011,blush:1.1,chin:1.15,ear:1.15,age:.7,cols:40,bend:-.0022,shaggy:.45},
 agnes:{w:.965,jaw:.92,long:.001,nose:1.02,wing:.98,hump:.3,cheek:1.35,gaunt:.85,brow:.5,slope:-.0034,thick:.75,lines:.9,open:.8,iris:0x62788a,lips:.72,corner:-.0008,blush:1,age:.85,cols:40,bend:-.0008,bare:1.772},
 hester:{long:-.019,w:.935,jaw:.93,nose:.5,wing:.72,soft:1.1,brow:.15,slope:-.0024,thick:.72,open:1.06,iris:0x2f8d88,lips:.95,eye:1.32,blush:.5,gaunt:0,cheek:.85,chin:.65,corner:.0002,cols:40,mouth:.76,ear:.92,bare:1.77},
 // Case 3, at the canal docks.
 fenwick:{w:.955,jaw:.95,long:.002,nose:1.22,wing:1.08,hump:.5,cheek:1.4,gaunt:1.1,brow:1.3,slope:-.001,thick:1.5,lines:.9,open:.82,iris:0x5f7480,lips:.7,corner:-.0006,blush:.95,chin:1,age:.75,stubble:1.7,cols:40,bend:.0008,bare:1.776,shaggy:.55},
 chorwaechter:{w:.98,jaw:.98,long:.002,nose:1.22,wing:1.15,hump:.6,cheek:1.35,gaunt:1.2,brow:1.4,slope:-.0004,thick:1.6,lines:1,open:.76,iris:0x6a7378,lips:.7,corner:-.0012,blush:.7,stubble:.5,age:.8,cols:30},
 miriam:{w:.94,jaw:.89,long:.001,nose:.9,wing:.84,hump:.15,cheek:1.3,gaunt:.65,brow:.45,slope:-.0006,thick:.72,lines:.4,open:.9,iris:0xa9c3cc,lips:.92,eye:1.1,corner:.0006,blush:.55,age:.42,cols:34,bare:1.772,chin:.9},
 tobias:{w:1.0,jaw:1.07,long:.005,nose:1.14,wing:1.2,hump:.35,cheek:1.1,gaunt:.35,brow:1.35,slope:-.0012,thick:1.4,open:.82,iris:0x5c4530,lips:.95,corner:-.0008,blush:.9,stubble:.62,cols:40,bend:.0014,chin:1.15,ear:1.08},
 nate:{w:.96,jaw:.98,long:-.003,nose:.98,wing:1,hump:.1,cheek:1.2,gaunt:1.1,brow:.8,slope:-.0036,thick:1.1,open:.96,iris:0x7fc4c2,lips:.85,eye:1.1,corner:-.001,blush:0,cols:40,bare:1.768},
 zealot_a:{w:.92,jaw:.94,long:.006,nose:1.28,wing:.98,hump:.7,cheek:1.5,gaunt:1.7,brow:1.4,slope:.0006,thick:1.1,lines:.7,open:.68,iris:0x6d7f84,lips:.6,corner:-.001,blush:.3,stubble:.35,chin:1.2,cols:38,bend:-.001},
 zealot_b:{w:.99,jaw:1.02,long:-.001,nose:1.04,wing:1.02,hump:.2,cheek:1.3,gaunt:.8,brow:.7,slope:-.0008,thick:.8,lines:.7,open:.86,iris:0x7f97a0,lips:.7,corner:-.0006,blush:.7,age:.55,cols:40,bare:1.774},
 // Case 5: the foundry, the children and the lanes.
 brannock:{w:1.12,jaw:1.24,long:.002,nose:1.42,wing:1.5,hump:.45,cheek:1.3,gaunt:.35,brow:1.9,slope:.0002,thick:.55,lines:1,open:.74,iris:0x6b5a44,lips:.8,corner:-.0006,blush:1.5,stubble:.5,ear:1.4,age:.9,cols:36,bend:.0016,shaggy:.35},
 oda_vey:{long:-.004,w:.955,jaw:.88,nose:.86,wing:.88,hump:.1,cheek:1.2,gaunt:.5,brow:.4,slope:-.0036,thick:.75,lines:.5,open:.9,iris:0x54707c,lips:.95,eye:1.12,corner:-.0008,blush:.8,age:.35,cols:34,bare:1.77,chin:.85},
 lilian_echo:{long:-.021,w:1.0,jaw:.86,nose:.46,wing:.72,soft:1.1,brow:.1,slope:-.0024,thick:.65,open:1.14,iris:0x2fa39a,lips:.85,eye:1.36,blush:.3,gaunt:0,cheek:.85,chin:.6,corner:.0002,cols:34,mouth:.72,ear:.9,bare:1.768},
 nachtwaechter:{w:1.05,jaw:1.08,long:-.003,nose:1.36,wing:1.35,hump:.35,cheek:1.4,gaunt:.6,brow:1.5,slope:-.0026,thick:1.7,lines:1,open:.72,iris:0x5f7480,lips:.7,corner:.0004,blush:1.8,age:.95,cols:34,shaggy:.7},
 waescherin:{long:-.005,w:.98,jaw:.9,nose:.92,wing:.95,brow:.4,slope:-.0018,thick:.9,lines:.15,open:1,iris:0x6a5236,lips:1.05,eye:1.08,corner:.0002,blush:1.35,gaunt:.25,cheek:1.1,cols:36},
 kaminkehrer:{w:.95,jaw:.95,long:.001,nose:.98,wing:1.15,brow:.8,slope:-.0012,thick:1.1,open:1.06,iris:0x4a3524,lips:1,eye:1.1,corner:.0014,blush:.2,gaunt:.8,cheek:1.3,cols:36},
 kind_streuner:{long:-.012,w:1.0,jaw:.82,nose:.64,wing:.85,brow:.3,slope:.0008,thick:.9,open:1.1,iris:0x4f6a78,lips:.85,eye:1.24,blush:.7,gaunt:.35,cheek:1,chin:.7,corner:-.0002,ear:1.08,cols:36},
 kuenstler:{w:.95,jaw:.95,long:.003,nose:1.12,wing:.98,hump:.4,cheek:1.3,gaunt:1,brow:.9,slope:-.0026,thick:1.2,lines:.3,open:.88,iris:0x5c4a30,lips:.85,eye:1.04,corner:-.0008,blush:.8,stubble:1,cols:34},
 // Case 6: the ball, the studio and the cabinet of mirrors.
 mews:{long:-.003,w:.945,jaw:.9,nose:.94,wing:.88,hump:.15,cheek:1.3,gaunt:.8,brow:.7,slope:.0006,thick:1.05,open:.94,iris:0x5c8494,lips:.8,eye:1.12,corner:-.0006,blush:.25,cols:36,bare:1.772,chin:.9},
 ashcombe:{w:.95,jaw:.9,long:.002,nose:1.0,wing:.88,hump:.3,cheek:1.4,gaunt:.8,brow:.5,slope:-.001,thick:.72,lines:.65,open:.82,iris:0x6d93a0,lips:.85,eye:1.08,corner:-.0007,blush:.6,age:.62,cols:34,bare:1.772,chin:.92},
 fotografin:{long:-.005,w:.955,jaw:.9,nose:.88,wing:.86,hump:.05,cheek:1.15,gaunt:.35,brow:.45,slope:-.0008,thick:.95,open:.98,iris:0x4c5a52,lips:.98,eye:1.16,corner:-.0002,blush:.8,cols:36,bare:1.768,chin:.88},
 student:{long:-.006,w:.97,jaw:.92,nose:.92,wing:.95,brow:.6,slope:-.0012,thick:1.15,open:1.0,iris:0x54707c,lips:.88,eye:1.14,corner:.0002,blush:.95,gaunt:.25,cheek:1.05,cols:36,bare:1.772,chin:.88,ear:1.08},
 kutscher:{w:1.04,jaw:1.14,long:.002,nose:1.42,wing:1.4,hump:.6,cheek:1.3,gaunt:.7,brow:1.7,slope:.0014,thick:1.6,lines:1,open:.74,iris:0x55656a,lips:.75,corner:-.001,blush:2.2,stubble:.6,age:.7,cols:34,chin:1.15,bend:.0012,shaggy:.4},
 wahrsagerin:{w:.99,jaw:.98,long:.001,nose:1.22,wing:1.15,hump:.5,cheek:1.5,gaunt:1.2,brow:1.0,slope:-.0006,thick:1.1,lines:1,open:.86,iris:0x3c2c20,lips:.85,eye:1.1,corner:-.0008,blush:.4,age:1,cols:34,bare:1.775},
 offizier:{w:1.0,jaw:1.08,nose:1.1,brow:1.2,slope:.001,thick:1.2,lines:.4,open:.85,iris:0x59707a,gaunt:.6,cols:28},
 // Case 4: theatre, tower and gas works.
 souffleur:{long:-.009,w:.985,jaw:.87,nose:.8,wing:.9,brow:.4,slope:-.0026,thick:1.05,open:1.06,iris:0x6a5236,lips:.82,eye:1.2,corner:-.0004,blush:1.05,gaunt:.15,cheek:.95,chin:.8,ear:1.08,cols:40,bare:1.77},
 diva:{long:-.002,w:.93,jaw:.88,nose:.88,wing:.86,hump:.12,brow:.45,slope:-.0008,thick:.7,lines:.15,open:.86,iris:0x54443a,lips:1.2,mouth:.95,eye:1.14,corner:-.0006,blush:.75,gaunt:.6,cheek:1.45,cols:40,bare:1.768,age:.12},
 maskenmacher:{w:.96,jaw:.95,long:.001,nose:1.02,wing:.95,hump:.15,brow:.85,slope:-.0008,thick:1.1,open:.9,iris:0x5a4a34,lips:.85,eye:1.05,corner:-.0004,blush:.8,gaunt:.55,cheek:1.15,cols:40,bare:1.77,stubble:.12},
 uhrmacherin:{w:.99,jaw:.9,long:-.006,nose:.98,wing:1,hump:.2,cheek:1.25,gaunt:.45,brow:.6,slope:.0006,thick:.85,lines:.8,open:.88,iris:0x4d7690,lips:.75,eye:1.08,corner:.0012,blush:1.15,age:.72,cols:40,bare:1.77},
 turmwaechter:{w:.9,jaw:.9,long:.009,nose:1.26,wing:1.05,hump:.65,cheek:1.65,gaunt:2,brow:1.25,slope:-.0032,thick:1.05,lines:1,open:.78,iris:0x6d7a6a,lips:.62,corner:-.0014,blush:.4,stubble:.35,chin:1.2,ear:1.15,age:.6,cols:40,bend:-.0012,bare:1.782},
 crabb:{w:1.0,jaw:1.04,nose:1.12,wing:1.15,hump:.35,cheek:1.2,gaunt:.4,brow:1.1,slope:-.0016,thick:1.2,lines:.6,open:.92,iris:0x56684f,lips:.9,corner:-.0006,blush:1.9,stubble:.35,cols:28,chin:1.1},
 lehrling:{long:-.012,w:1.02,jaw:.84,nose:.66,wing:.86,brow:.2,slope:-.0022,thick:.85,open:1.14,iris:0x5f6f4a,lips:.88,eye:1.22,blush:1.2,gaunt:0,cheek:.9,chin:.7,ear:1.2,freckles:40,cols:36},
 gaswerker:{w:1.05,jaw:1.1,nose:1.3,wing:1.35,hump:.4,cheek:1.3,gaunt:.5,brow:1.4,slope:-.001,thick:1.6,lines:1,open:.8,iris:0x5b6a70,lips:.75,corner:-.0006,blush:1.35,age:.65,cols:40,shaggy:.5,chin:1},
 astronom:{w:.97,jaw:.95,long:.006,nose:1.3,wing:1.1,hump:.6,cheek:1.5,gaunt:1.3,brow:1.6,slope:-.0004,thick:1.9,lines:1,open:.8,iris:0x7aa0b0,lips:.6,corner:-.0014,blush:.55,stubble:1.4,age:1,cols:40,bend:.0012,bare:1.782,shaggy:.9},
 // Case 9.
 starling:{w:.97,jaw:.95,long:.006,nose:1.3,wing:1.1,hump:.6,cheek:1.5,gaunt:1.3,brow:1.6,slope:-.0004,thick:1.9,lines:1,open:.8,iris:0x7aa0b0,lips:.6,corner:-.0014,blush:.55,stubble:1.4,age:1,cols:30,bend:.0012,bare:1.782,shaggy:.9},
 bram:{w:1.1,jaw:1.2,long:.002,nose:1.3,wing:1.35,hump:.3,cheek:1.2,gaunt:.5,brow:1.7,slope:-.0008,thick:1.7,lines:.7,open:.78,iris:0x4f4536,lips:.85,corner:-.0008,blush:1.1,stubble:.8,ear:.85,age:.4,cols:36,shaggy:.2},
 halbgott:{w:.96,jaw:.95,long:.006,nose:1.3,wing:1.08,hump:.6,cheek:1.6,gaunt:1.5,brow:1.6,slope:.0002,thick:1.8,lines:1,open:1.02,iris:0x3fe0d0,lips:.6,corner:-.0004,blush:.15,stubble:1.2,age:.9,cols:28,bend:.0012,bare:1.782,shaggy:.6},
 // Case 7: the office, the docks and the lane before the orphanage.
 finch:{w:1.0,jaw:.92,long:.001,nose:1.28,wing:1.12,hump:.45,cheek:1.3,gaunt:.8,brow:.9,slope:-.0034,thick:1.2,lines:1,open:1,iris:0x6a5a3c,lips:.72,eye:1.06,corner:-.0012,blush:1.1,age:.7,ear:1.25,cols:36},
 erbe:{w:.945,jaw:.93,long:.001,nose:.98,wing:.88,hump:.2,cheek:1.3,gaunt:.75,brow:.65,slope:-.0006,thick:1.05,open:.8,iris:0x5f7f6c,lips:1,eye:1.1,corner:-.001,blush:.35,stubble:.2,cols:38,bend:.0006},
 matrose:{w:1.06,jaw:1.12,long:.001,nose:1.36,wing:1.35,hump:.55,cheek:1.3,gaunt:.5,brow:1.8,slope:-.0008,thick:1.7,lines:1,open:.68,iris:0x5f8496,lips:.8,corner:-.0006,blush:1.5,stubble:.4,age:.95,cols:34,bend:-.0016,shaggy:.6},
 // The three bounties.
 harker:{w:.92,jaw:.9,long:.004,nose:1.12,wing:.95,hump:.4,cheek:1.4,gaunt:1.4,brow:1.1,slope:-.0004,thick:1.3,lines:.4,open:.98,iris:0x8a7a4a,lips:.7,eye:1.08,corner:-.0004,blush:.4,stubble:.6,cols:30},
 vale:{w:.92,jaw:.88,long:.012,nose:1.62,wing:.95,hump:.8,cheek:1.6,gaunt:1.3,brow:1.1,slope:-.0022,thick:1.2,lines:.8,open:1.0,iris:0x6f8a3a,lips:.6,mouth:1.25,eye:1.06,corner:.0016,blush:.9,stubble:.3,age:.25,chin:1.3,cols:30},
 ashdown:{long:.002,w:.96,jaw:.96,nose:.98,wing:.92,hump:.3,cheek:1.4,gaunt:.7,brow:.85,slope:.0012,thick:1.15,lines:.35,open:.84,iris:0x4f7a72,lips:1.1,eye:1.06,corner:-.0006,blush:.8,age:.12,cols:30},
 schmuggler:{w:1.05,jaw:1.12,nose:1.2,wing:1.2,hump:.4,cheek:1.2,gaunt:.4,brow:1.4,slope:.0006,thick:1.5,lines:.4,open:.82,iris:0x5a5648,lips:.9,corner:-.001,blush:1.1,stubble:1,cols:28},
 schmuggler_b:{w:1,jaw:1.02,long:.004,nose:1.02,wing:1.1,hump:.1,cheek:1.3,gaunt:.8,brow:1.1,slope:-.001,thick:1.2,lines:.2,open:.95,iris:0x5f7f90,lips:.9,corner:-.0006,blush:1.3,stubble:.7,cols:28},
 // The side jobs.
 orrin:{w:1.07,jaw:1.16,long:.0,nose:1.2,wing:1.2,hump:.35,cheek:1.25,gaunt:.35,brow:1.5,slope:-.002,thick:1.5,lines:.3,open:.86,iris:0x5a6a4c,lips:1,eye:1.0,corner:-.001,blush:1.1,stubble:.9,age:.15,cols:34},
 enoch:{w:.98,jaw:1.02,long:.001,nose:1.3,wing:1.2,hump:.4,cheek:1.3,gaunt:1.2,brow:1.2,slope:-.0032,thick:1.2,lines:.8,open:.92,iris:0x7fc4c2,lips:.8,eye:1.05,corner:-.001,blush:0,age:.8,cols:36},
 sufragette:{long:-.004,w:.95,jaw:.9,nose:.86,wing:.86,brow:.45,slope:.001,thick:.95,open:1,iris:0x5c4630,lips:1.05,eye:1.14,corner:.0003,blush:.95,gaunt:.2,cheek:1.2,cols:36,chin:.95},
 rattenfaenger:{w:.91,jaw:.89,long:.007,nose:1.26,wing:1.0,hump:.6,cheek:1.6,gaunt:1.9,brow:1.05,slope:-.0022,thick:1.2,lines:.75,open:.94,iris:0x7f8c54,lips:.72,eye:1.06,corner:.0008,blush:.6,stubble:.9,ear:1.12,age:.35,cols:34,bend:.0014},
 gouvernante:{long:-.001,w:.95,jaw:.885,nose:.9,wing:.84,hump:.1,cheek:1.2,gaunt:.4,brow:.4,slope:-.0018,thick:.75,lines:.08,open:.97,iris:0x5b6f86,lips:.98,eye:1.12,corner:.0014,blush:.95,age:.1,soft:1.08,cols:30,bare:1.77,chin:.86},
 benji:{long:-.015,w:1.03,jaw:.82,nose:.58,wing:.84,brow:.2,slope:-.0032,thick:1.05,open:1.12,iris:0x3f3226,lips:.85,mouth:.86,eye:1.27,blush:.75,gaunt:.15,cheek:.9,chin:.66,ear:1.2,corner:-.0006,cols:32},
 molly:{long:-.016,w:1.02,jaw:.83,nose:.56,wing:.8,brow:.15,slope:-.0022,thick:.95,open:1.0,iris:0x5a4a34,lips:.95,mouth:.8,eye:1.28,blush:.55,gaunt:.15,cheek:.9,chin:.64,ear:1.1,corner:-.001,freckles:40,cols:32}
};
// Smooth through every row: a kink here would show as a crease in the cheek.
const table=rows=>{
 const n=rows.length,slope=i=>i<1||i>n-2?0:(rows[i+1][1]-rows[i-1][1])/(rows[i+1][0]-rows[i-1][0]);
 return y=>{
  let i=0;while(i<n-2&&rows[i+1][0]<y)i++;
  const [a,b]=[rows[i],rows[i+1]],h=b[0]-a[0],t=clamp((y-a[0])/h),u=t*t*(3-2*t);
  return a[1]+(b[1]-a[1])*u+slope(i)*h*t*(1-t)**2-slope(i+1)*h*t*t*(1-t);
 };
};
const W=table([[1.565,.036],[1.572,.048],[1.583,.0545],[1.6,.0615],[1.619,.067],[1.64,.0722],[1.66,.0762],[1.68,.0755],[1.7,.0757],[1.73,.0785],[1.76,.073],[1.785,.053],[1.8,.028],[1.808,.004]]);
const F=table([[1.565,.077],[1.572,.0875],[1.583,.0905],[1.594,.0868],[1.605,.0878],[1.619,.0905],[1.64,.0885],[1.66,.0855],[1.68,.083],[1.696,.0875],[1.72,.0885],[1.75,.0805],[1.78,.056],[1.8,.026],[1.808,.004]]);
const B=table([[1.565,.05],[1.6,.074],[1.619,.084],[1.65,.095],[1.7,.108],[1.74,.107],[1.77,.09],[1.79,.062],[1.808,.004]]);
const ridge=table([[1.63,0],[1.637,.003],[1.642,.0155],[1.6465,.0238],[1.6515,.0245],[1.66,.0195],[1.672,.0135],[1.684,.008],[1.695,.0042],[1.71,0]]);
const G=(...a)=>exp(-a.reduce((s,v)=>s+v*v,0));
const EYE=[.0318,1.6815],MOUTH=1.619;
const faceRows=[1.565,1.568,1.573,1.5795,1.587,1.594,1.601,1.607,1.6115,1.6155,MOUTH,1.622,1.6255,1.63,1.6345,1.6385,1.6425,1.6465,1.651,1.656,1.6615,1.6675,1.6735,1.679,1.6845,1.69,1.6955,1.7015,1.71,1.723,1.74,1.758,1.775,1.79,1.801,1.808];

// Foreheads that carry folds need more rows than smooth ones.
const oldRows=[...faceRows,1.7165,1.7345].sort((a,b)=>a-b);

function sculpt(f){
 const bend=f.bend||0,age=f.age||0;
 const wide=y=>W(y)*f.w*mix(1,f.jaw,1-ramp(1.59,1.69,y));
 const relief=(x,y)=>{
  if(bend)x-=bend*G((y-1.655)/.016)*G(x/.02);
  const X=abs(x)-EYE[0]*f.w,n=.0056+.0042*(1-ramp(1.648,1.668,y))*f.wing*f.soft;
  return -.0092*G(X/.0155,(y-1.6835)/.0105)*(.75+.25*f.brow)+.0068*G(X/.0115,(y-EYE[1])/.0085)
   +.0042*f.brow*G(X/.021,(y-1.6985)/.0065)
   +.0047*f.cheek*G((abs(x)-.047)/.015,(y-1.657)/.0115)-.0052*f.gaunt*G((abs(x)-.047)/.0135,(y-1.627)/.0155)
   +ridge(y)*f.nose*exp(-((x/n)**2))+.0035*f.hump*G(x/.006,(y-1.671)/.0065)
   +.0088*f.wing*G((abs(x)-.0118*f.wing)/.0048,(y-1.6465)/.0052)
   +.0042*f.lips*G(x/(.0185*f.mouth),(y-1.6238)/.0036)+.0052*f.lips*G(x/(.0155*f.mouth),(y-1.6126)/.0043)-.0016*G(x/.0035,(y-1.6305)/.004)
   -.0022*G((abs(x)-.0235*f.mouth)/.006,(y-MOUTH)/.006)+.0045*f.chin*G(x/.0165,(y-1.5795)/.0095)
   -.0022*f.lines*G((abs(x)-.0255-.35*(1.644-y))/.0035)*ramp(1.606,1.616,y)*(1-ramp(1.64,1.65,y))
   // Bags under the eyes, hollow temples, jowls beside the chin.
   +(age?age*(.0021*G(X/.0125,(y-1.6675)/.0036)-.002*G(X/.014,(y-1.6605)/.0034)-.0045*G((abs(x)-.062)/.012,(y-1.71)/.016)+.0032*G((abs(x)-.036)/.0095,(y-1.5885)/.0085)-.0026*G((abs(x)-.0255)/.005,(y-1.592)/.01)+.0011*sin(y*546)*G(x/.036)*ramp(1.71,1.72,y)*(1-ramp(1.75,1.765,y))):0);
 };
 const shift=y=>-f.long*(1-ramp(1.57,1.68,y));
 // Point on the head: angle from the nose, height at the front, distance off the skin.
 const at=(a,y,off=0)=>{
  const s=sin(a),k=cos(a),w=wide(y);
  const x=s*(w+off),low=1-ramp(1.57,1.64,y);
  let z=k>0?F(y)*k**.86+off*k:B(y)*k+off*k;
  if(k>0)z+=relief(x,y)*ramp(0,.35,k);
  return [x,y+.043*low*(1-k)*.5*(k>0?1:1)+shift(y),z];
 };
 const front=(x,y)=>at(Math.asin(clamp(x/wide(y),-.99,.99)),y)[2];
 return {at,front,wide,shift};
}

function head(c,p,b,f,g){
 const raw=shade(p.skin,.83,.6,0,4),skin={...raw,g:raw.g*.9,b:raw.b*.78},lipColor=shade(p.lips?p.lips:p.lady?0x9c4038:p.kid?0xa85846:0x8c4b3c);
 const n=f.cols||36,skinRows=f.age?oldRows:faceRows,near=f.cols?.31:.38,angle=i=>{const t=2*i/n-1;return PI*(near*t+(1-near)*t**3)};
 const tone=(x,y,z)=>{
  if(f.cols)y-=g.shift(y);
  const front=ramp(.02,.06,z),ax=abs(x);
  // Newer faces have lips with an outline instead of a soft stain.
  const across=ax/(.0238*f.mouth),bow=sqrt(max(0,1-across*across)),lip=f.cols?across<1?.85*front*(1-ramp(.62,1.12,y>MOUTH?(y-MOUTH)/(.0064*f.lips*bow*(1-.16*G(x/.0032))+.0007):(MOUTH-y)/(.0088*f.lips*bow+.0007))):0:clamp(1.5*G(x/(.021*f.mouth),(y-1.6232)/.0042)*(1-ramp(.02*f.mouth,.026*f.mouth,ax))+1.5*G(x/(.019*f.mouth),(y-1.6128)/.0045))*front*.85;
  const blush=(G((ax-.044)/.021,(y-1.65)/.017)*.75+G(x/.014,(y-1.648)/.012)*.75)*f.blush*front;
  const beard=f.stubble*(1-ramp(1.63,1.655,y+.25*max(0,.05-z)))*ramp(-.03,.03,z)*(1-lip);
  let l=1-.3*G((ax-.0318)/.016,(y-1.6875)/.0068)*front-.17*G((ax-.0318)/.015,(y-1.6715)/.004)*front*(.3+f.lines)
   -.3*G(x/.013,(y-1.6385)/.0034)*front-.13*G(x/.018,(y-1.602)/.004)*front-.2*f.lines*G((ax-.0275-.35*(1.644-y))/.003)*front*ramp(1.606,1.616,y)*(1-ramp(1.64,1.65,y));
  l*=y<1.575?.8:1;if(p.cap||p.helmet||p.helm||p.knit)l*=1-.32*ramp(1.7,1.725,y);if(p.hood)l*=(1-.45*ramp(1.672,1.735,y))*(1-.3*ramp(.045,.075,ax));
  l*=1-.1*f.gaunt*G((ax-.05)/.014,(y-1.627)/.016)*front;
  const o={...skin};
  o.r=mix(o.r,lipColor.r,lip);o.g=mix(o.g*(1-.24*blush),lipColor.g,lip);o.b=mix(o.b*(1-.25*blush),lipColor.b,lip);
  if(f.cols){
   // Nobody's skin has one colour: warmth, shadow and, later, spots.
   const m=sin(x*131+y*57)*sin(y*173-x*41+1.3)+.6*sin(x*311+2)*sin(y*287);l*=1+.035*m;o.g*=1-.03*m;o.b*=1-.045*m;
   const spot=f.age?f.age*ramp(.55,.95,sin(x*223+1.7)*sin(y*197+x*61))*ramp(1.68,1.72,y+.4*abs(x)):0;o.r*=1-.14*spot;o.g*=1-.24*spot;o.b*=1-.3*spot;
   if(f.age)l*=1-.13*f.age*G((ax-.031)/.013,(y-1.662)/.004)*front-.1*f.age*G((ax-.0255)/.004,(y-1.594)/.01)*front-.07*f.age*(.5-.5*sin(y*546))*G(x/.04)*ramp(1.71,1.72,y)*(1-ramp(1.75,1.765,y))*front;
  }
  if(p.beard)l*=1-.14*beard*(.5+.5*sin(x*733+y*311)*sin(y*911));
  const h=shade(p.beard||p.hair,.5);o.r=mix(o.r,h.r,beard*.55);o.g=mix(o.g,h.g,beard*.5);o.b=mix(o.b,h.b,beard*.45);
  o.r*=l;o.g*=l;o.b*=l;return o;
 };
 const top=p.cap||p.helmet||p.helm||p.knit||p.id==='greta'?skinRows.indexOf(1.758):skinRows.length-1,mouthRow=skinRows.indexOf(MOUTH);
 c.bind(b.head).weld=true;
 const part=(from,to,lower)=>{
  const pts=[];
  c.grid(to-from,n,(j,i)=>{
   const y=skinRows[from+j],q=g.at(angle(i),y);
   const x=q[0],bend=f.corner*(x/.02)**2*G(x/.03)*G((y-MOUTH)/.012)*(q[2]>0?1:0);q[1]+=bend;
   // The jaw hinges at the ear. Only the lips part; the cheeks stretch.
   const inside=1-ramp(.013*f.mouth,.0265*f.mouth,abs(x)),frontal=ramp(-.02,.05,q[2]);
   const pull=(1-ramp(1.6,1.638,y))*frontal;
   const w=lower?(y>=MOUTH?mix(.42*frontal,.96,inside*(q[2]>0?1:0)):mix(pull,.96*frontal,ramp(MOUTH,1.607,y))):y<=MOUTH?mix(.42*frontal,0,inside):pull*(1-inside*.8);
   pts.push([...q]);
   const corner=q[2]>0?.85*G((abs(x)-.021*f.mouth)/.0095,(y-MOUTH)/.012):0,pullJaw=clamp(w);
   return [...q,1,b.jaw.index,pullJaw,b.smile.index,min(corner,1-pullJaw)];
  },(j,i)=>tone(...pts[pts.length-1]));
 };
 part(0,mouthRow,true);part(mouthRow,top,false);
 c.weld=false;
 // Dark of the mouth and a hint of teeth, seen only while it speaks.
 c.grid(2,8,(j,i,u)=>{const x=(u-.5)*.044*f.mouth;return [x,MOUTH+g.shift(MOUTH)+.001+f.corner*(x/.02)**2-j*.0055,g.front(x,MOUTH)-.0045-.002*j,1,b.jaw.index,j/2]},j=>j?shade(0x3a1517):shade(0x4a2522,.8),false,true);
 // The upper teeth stay with the skull: an open mouth shows a pale edge, not a black bar.
 // On coarse pictures they would break into single white dots, so there they slip up behind the lip.
 if(!p.ghost)c.grid(1,8,(j,i,u)=>{const x=(u-.5)*.034*f.mouth,e=1-(2*u-1)**4;return slim([x,MOUTH+g.shift(MOUTH)+.0016-j*(.0036+.0008*e),g.front(x,MOUTH)-.0036+.0004*j,(p.old?.62:.78)*(.45+.55*e)*(j?1:.7)],0,-1,0,.0018,true)},shade(p.old?0xc4b090:0xd8cbb4,1,.3),false,true);
 c.grid(1,8,(j,i,u)=>{const x=(u-.5)*.043*f.mouth*(1-.12*j);return slim([x,MOUTH+g.shift(MOUTH)-.0008+f.corner*(x/.02)**2+j*.0016,g.front(x,MOUTH)+.0007,1,b.smile.index,.85*G((abs(x)-.021*f.mouth)/.0095)],0,j?.0008:-.0008,0,.0008)},shade(0x4a2320),false,false);
 // Ears: a shell with a raised rim and a lobe.
 for(const s of [-1,1]){
  const X=g.wide(1.665)*s,k=f.ear;if(p.hero){heroEar(c,p,s,X-s*.002,skin);continue}
  const rim=[[.001,1.684,-.001],[.010,1.697*k-1.697*(k-1),-.010],[.0155,1.694,-.021],[.0155,1.679,-.026],[.0115,1.664,-.0215],[.0065,1.651,-.011],[.001,1.648,-.003]];
  const path=new T.CatmullRomCurve3(rim.map(([x,y,z])=>vec(X+s*x*k,1.67+(y-1.67)*k,z))).getPoints(11).map(q=>q.toArray());
  c.ball(X+s*.0065*k,1.672,-.012,.0065,.019*k,.0125,shade({...skin,g:skin.g*.82,b:skin.b*.78},.82),9,6);
  c.pipe(path,.0036,shade({...skin,g:skin.g*.88},1),6);
  c.ball(X+s*.005,1.6515,-.006,.0045,.006,.005,shade(skin,.96),7,5);
  if(p.id==='marlowe'||p.id==='greta')c.ball(X+s*.0065,1.6445,-.004,.0034,.0042,.0034,brass,7,5);
 }
 if(p.kid)for(let i=0;i<22;i++){
  const x=(i%2?1:-1)*(.006+.05*((i*.618)%1)),y=1.6555+.012*sin(i*2.7),r=.0007+.0005*((i*.37)%1),q=(u,v)=>[x+u,y+v+g.shift(y),g.front(x+u,y+v)+.0005];
  c.quad(q(-r,0),q(0,-r),q(r,0),q(0,r),shade(p.skin,.5,.7));
 }
 // Nostrils
 for(const s of [-1,1])c.ball(s*.0068*f.wing,1.6418+g.shift(1.642),g.front(s*.0068,1.6425)-.0012,.0034,.0014,.0036,shade(0x4b231d),6,4);
}

function eyes(c,p,b,f,g){
 // In trance the whole eye is one teal light.
 const lit=p.trance,white=lit?bulb(0x17a59c,.6):shade(0xd2c8ba,.72,.3),dark=lit?bulb(0x35d2c6,1):shade(0x17100f,1,.3),lash=shade(0x1c1210,1),raw=shade(p.skin,.84,.62,0,4),lid={...raw,g:raw.g*.87,b:raw.b*.75};
 const iris=lit?bulb(0x20bfb4,.85):shade(f.iris,.72,.22),R=.0142,hw=.0128*f.eye;
 for(const s of [-1,1]){
  const X=EYE[0]*f.w*s,Y=EYE[1],cz=g.front(X,Y)-R+.0036;
  const on=(dx,dy,r=R)=>[X+dx,Y+dy,cz+sqrt(max(0,r*r-dx*dx*.62-dy*dy))-.0008*max(0,dx*s/hw)];
  const up=t=>.0068*f.eye*f.open*(1-abs(t)**2.2)+.0011*t,down=t=>-.0044*f.eye*(.55+.45*f.open)*(1-t*t)+.0011*t;
  c.bind(b.eyes);
  c.grid(4,10,(j,i,u)=>{const t=(2*u-1);return [...on(t*hw,mix(down(t*s),up(t*s),j/4)),j===4?.3:j===3?.72:abs(t)>.9?.75:1]},white,false);
  const r=.0061*(.6+.4*f.eye),rings=[0,.4,.42,.8,1.04],ox=-.0006*s;
  c.bind(b.gaze);
  c.grid(4,16,(j,i,u)=>{
   const dx=ox+r*rings[j]*sin(tau*u),t=dx/hw*s;
   const dy=clamp(.0006+r*rings[j]*cos(tau*u),down(t)+.0002,up(t)-.0002);return [...on(dx,dy,R+.0006),cos(tau*u)<0?1.4:.5];
  },j=>j<2?dark:j===4?lit?iris:shade(f.iris,.16,.3):iris,true,false);
  c.bind(b.eyes);
  c.ball(X-.0021,Y+.0026,cz+R+.0002,.0014,.0014,.0008,bulb(0xfff2dc,.75),6,4);
  c.pipe(Array.from({length:10},(_,i)=>{const t=(i/9*2-1)*1.04;return [...on(t*hw,up(clamp(t*s,-1,1)),R+.0007),.0009+.0009*(1-t*t)+(p.lady?.0005:0)]}),.001,lash,5,false);
  if(p.lady)c.pipe([[...on(s*hw*.97,up(.97),R+.0007),.0011],[...on(s*hw*1.13,up(.9)+.0011,R-.0006),.0002]],.001,lash,4);
  c.bind(b.head);
  // Upper lid with its crease, lower lid rim.
  c.grid(3,10,(j,i,u)=>{const t=2*u-1;const e=on(t*hw*1.05,up(clamp(t*s,-1,1))+[.0002,.0022,.0044,.0062][j]*(1-.35*t*t),R+[.0009,.0013,.0006,-.0018][j]);return [...e,[.86,1,.92,.66][j]]},lid,false);
  c.pipe(Array.from({length:9},(_,i)=>{const t=(i/8*2-1);return [...on(t*hw,down(t*s)-.0006,R+.0001),.0011]}),.0011,shade(lid,.92),5,false);
  // Brow: short strokes that follow the bone.
  const hair=shade(p.hair,p.warden||p.id==='marlowe'?.42:p.old?.5:.45,.8,0,5),path=[[.0105,-.0012],[.02,.0012],[.032,.0036],[.043,.0034],[.0525,-.0006]].map(([x,y],i)=>{
   const yy=1.6985+y+f.slope*(i-1.6)*.8+(s>0?.0006:0),xx=x*f.w*s;return vec(xx,yy,g.front(xx,yy)+.0011)});
  c.bind(b.brows[s<0?0:1]);
  if(f.shaggy)for(let i=0;i<8;i++){const t=i/7,q=mix(.011,.053,t),x=q*f.w*s,y=1.698+.0045*sin(PI*min(1,t*1.3))+f.slope*(t*4-1.6)*.8+.003*sin(i*2.3),l=.015+.006*abs(sin(i*4.1)),up=(.35+.65*sin(i*1.9+s))*l*.7;
   strand(c,[[x,y,.001],[x+s*l*.45,y+up*.6,.0055*f.shaggy+.001],[x+s*l,y+up*.7-.002*t,.008*f.shaggy]].map(([X,Y,o])=>vec(X,Y,g.front(X,min(Y,1.71))+o)),.0044,.0012,shade(hair,1.05+.18*sin(i*3)),3,(q)=>vec(q.x*.5,.1,1),t=>1-.86*t**1.6)}
  strand(c,path,.0036*f.thick,.0016*(.6+.4*f.thick),hair,7,(q)=>vec(q.x*.6,.0,1),t=>.55+.6*sin(PI*(t*.75+.15))-.35*t);c.bind(b.head);
  if(f.lines>.5)for(const k of [0,1])c.pipe([[s*.0475*f.w,1.6805-k*.004,g.front(s*.0475*f.w,1.6805)],[s*.056*f.w,1.6812-k*.0075,g.front(s*.056*f.w,1.68)]],.0014,shade(lid,.8),4,false,true);
 }
}

// A flat tapered lock of hair. The texture runs along it like combed strands.
const centre=vec(0,1.69,-.008),A=vec(),N=vec(),X=vec();
export function strand(c,path,w,thick,color,seg=6,normal=null,profile=t=>.62+.5*sin(PI*min(1,t*1.25))-.6*t**3){
 const curve=new T.CatmullRomCurve3(path),v=sin(path[0].x*911+path[0].y*377)*7;
 const rings=[];
 for(let j=0;j<=seg;j++){
  const t=j/seg,q=curve.getPoint(t);curve.getTangent(t,A);
  if(normal)N.copy(normal(q));else N.copy(q).sub(centre);
  N.addScaledVector(A,-N.dot(A)).normalize();X.crossVectors(A,N);
  const k=max(.04,profile(t));
  rings.push([[-1,-.3],[-.38,.72],[.38,.76],[1,-.3]].map(([x,y])=>{const [a,b,d]=['x','y','z'].map(e=>X[e]*x*w*k+N[e]*y*thick*k);return slim([q.x+a,q.y+b,q.z+d,(abs(x)>.9?.8:1.03)*mix(.86,1.06,sin(PI*t))],a,b,d,w*k)}));
 }
 c.grid(seg,3,(j,i)=>rings[j][i],color,false,false,(j,i)=>[v+i*.333*w*14,v*.37+j/seg*.24]);
}

// ---- Case 2: hair, bonnet, brows and lines of age ---------------------------
// Long hair is laid out in true proportions. Below the chin it lets go of the
// head and lies on the shoulders, whose pattern is cut wider than the head's.
function drape(c,b,from,p,top=1.585,low=1.47){
 const ratio=1.057/.815;
 for(let i=from;i<c.pos.length/3;i++){
  const w=1-ramp(low,top,c.pos[i*3+1]);if(!w)continue;
  c.pos[i*3]*=ratio/((1-w)*ratio+w);c.skin.splice(i*4,4,b.head.index,b.chest.index,0,0);c.weights.splice(i*4,4,1-w,w,0,0);
 }
}
// One long wavy tress through points in space.
function tress(c,path,w,thick,color,seg,wave=0,phase=0){
 const curve=new T.CatmullRomCurve3(path.map(q=>vec(...q))),n=path.length*3,out=[];
 for(let i=0;i<=n;i++){const t=i/n,q=curve.getPoint(t),k=wave*ramp(.12,.5,t);q.x+=k*sin(t*15+phase);q.z+=k*.7*cos(t*14+phase*1.3);out.push(q)}
 strand(c,out,w,thick,color,seg,null,t=>min(1,.45+t*3.2)*(1-.93*ramp(.74,1,t))*(.92+.14*sin(t*21+phase)));
}
// A plait: lobes of hair that cross from alternate sides, each tucked under the next.
export function plait(c,path,r,tone,count=19){
 const curve=new T.CatmullRomCurve3(path.map(q=>vec(...q))),X=vec(),Z=vec(),A=vec();
 const at=(t,x,z)=>{const q=curve.getPoint(clamp(t));curve.getTangent(clamp(t),A);Z.set(q.x*.7,.1,q.z+.02);Z.addScaledVector(A,-Z.dot(A)).normalize();X.crossVectors(A,Z);return q.addScaledVector(X,x).addScaledVector(Z,z)};
 for(let n=0;n<count;n++){
  const s=n%2?1:-1,t=(n-.4)/count,step=1/count,k=r*(1-.28*t)*(.8+.2*ramp(0,.15,t)),N=at(t+step,0,1).sub(at(t+step,0,0));
  strand(c,[at(t-step*.55,s*k*.62,-k*.15),at(t+step*.15,s*k*.86,k*.32),at(t+step*.95,s*k*.4,k*.66),at(t+step*1.75,-s*k*.22,k*.42),at(t+step*2.3,-s*k*.5,-k*.1)],k*.66,k*.5,tone(n),8,()=>N,u=>.5+.55*sin(PI*min(1,u*1.05)));
 }
}
// Closes the whorl on top, where the locks of the two sides and the back begin.
export function whorl(c,g,hair,n=18,lift=.014,ring=.019){
 const top=g.at(0,1.806).map((v,k)=>(v+g.at(PI,1.806)[k])/2);
 c.grid(3,n,(j,i,u)=>{const a=u*tau+j*.35,q=g.at(a,1.8,ring),t=[0,.4,.78,1][j];return [mix(q[0],top[0],t),mix(q[1]+.001,top[1]+lift,sin(t*PI/2)),mix(q[2],top[2],t),(.9+.22*sin(i*2.4))*(j===3?.8:1)]},hair);
}
const wigs={
 // Copper hair from a high parting, a heavy fringe, and the plait over her right shoulder.
 ivy({c,p,b,g,base,rnd,tint,lock}){
  for(let r=0;r<3;r++)for(let i=0;i<8;i++){const h=i/7,o=.004*r,d=.02*(rnd()-.5);
   lock([[.34-.1*h+d,mix(1.765,1.806,h),.006],[mix(-.02,-.5,h)+d,mix(1.772,1.812,h)-.012*r,.025+o],[mix(-.62,-1.2,h)+d,mix(1.742,1.79,h)-.016*r,.029+o],[mix(-1.12,-1.75,h),mix(1.7,1.75,h)-.014*r,.023+o],[mix(-1.45,-2.1,h),mix(1.655,1.7,h)-.01*r,.012]],.0138+.003*rnd(),tint(),.007,8)}
  for(let r=0;r<2;r++)for(let i=0;i<9;i++){const h=i/8,d=.03*(rnd()-.5);
   lock([[.3-.12*h+d,mix(1.768,1.806,h),.006],[mix(.72,.9,h)+d,mix(1.752,1.806,h)-.012*r,.022+.004*r],[mix(1.12,1.6,h),mix(1.712,1.77,h)-.014*r,.022+.004*r],[mix(1.75,2.2,h),mix(1.672,1.72,h),.021],[mix(2.6,2.9,h),mix(1.645,1.68,h),.018]],.0128+.003*rnd(),tint(),.007,8)}
  whorl(c,g,base);
  // Drawn round the back of the head to the root of the plait.
  for(let r=0;r<2;r++)for(let i=0;i<14;i++){const h=i/13,a=mix(1.3,4.5,h)+.13*r,d=.03*(rnd()-.5);
   lock([[a+d,1.802,.012],[a+.05,1.772,.027+.003*r],[mix(a,3.75,.35),1.72-.01*rnd(),.027+.003*r],[mix(a,3.95,.75),1.655,.021],[4.05+.05*rnd(),1.615,.022]],.0175,tint()*.94,.008,7)}
  for(let i=0;i<9;i++){const a=mix(1.75,3.7,i/8);lock([[a,1.668,.01],[mix(a,3.9,.4),1.642,.017],[mix(a,4,.8),1.622,.02],[4.1,1.61,.024]],.0125,tint()*.9,.007,6)}
  for(let i=0;i<5;i++)lock([[-1.5-.08*i,1.72-.016*i,.018],[-1.72-.06*i,1.685-.014*i,.022],[-2,1.645-.007*i,.022],[-2.2,1.615,.024]],.0125,tint(),.007,6);
  // Looser strands over the smooth ones break the outline.
  for(let i=0;i<12;i++){const h=rnd(),side=i%3?-1:1,y=mix(1.75,1.806,h);
   lock([[.28+.1*side,y+.006,.01],[side*(.55+.2*h),y+.01,.034+.006*rnd()],[side*(1.1+.3*h),y-.03-.02*rnd(),.036+.008*rnd()],[side*(1.55+.4*h),y-.075-.02*rnd(),.03],[side*(1.8+.5*h),y-.1-.02*rnd(),.04+.012*rnd()]],.0068,tint()*1.1,.0045,8)}
  // Short hair that never stays put.
  for(const [a,y,da,dy,o] of [[.3,1.79,.55,-.075,.02],[.5,1.78,.62,-.1,.022],[.95,1.735,.22,-.075,.02],[1.12,1.72,.1,-.085,.016],[1.2,1.71,-.02,-.1,.02],[-.2,1.775,-.42,-.06,.03],[-1,1.72,-.02,-.09,.018],[-1.12,1.71,.06,-.115,.014],[-1.2,1.7,.0,-.13,.02]])
   lock([[a,y,.012],[a+da*.45,y+dy*.35,o+.006],[a+da*.9,y+dy*.75,o],[a+da*1.15,y+dy,o+.009]],.0058,tint()*1.08,.0035,7);
  for(let i=0;i<7;i++){const a=rnd()*tau,y=1.795+.008*rnd();lock([[a,y,.012],[a+.25,y+.012,.026],[a+.55,y+.006,.034+.01*rnd()]],.004,tint()*1.1,.0025,5)}
  for(let i=0;i<6;i++){const a=2.5+i*.17;lock([[a,1.63,.012],[a+.05,1.6,.018],[a-.05,1.57-.02*rnd(),.016]],.007,tint(),.004,5)}
  const from=c.pos.length/3;
  plait(c,[[-.052,1.622,-.082],[-.082,1.592,-.05],[-.099,1.555,.005],[-.1,1.518,.062],[-.09,1.468,.118],[-.078,1.4,.158],[-.07,1.33,.172],[-.068,1.265,.176]],.0225,n=>shade(base,.86+.24*((n*.618)%1)));
  c.ball(-.068,1.262,.176,.0125,.009,.0115,cloth(0x37495a),9,5);
  for(let i=0;i<9;i++){const a=i*tau/9;tress(c,[[-.068,1.262,.176],[-.068+.014*sin(a),1.24,.178+.01*cos(a)],[-.066+.012*sin(a+.4),1.215,.18+.008*cos(a)],[-.064+.006*sin(a),1.19-.012*rnd(),.18]],.0075,.005,shade(base,tint()),5)}
  drape(c,b,from,p,1.6,1.5);
 },
 // Hair that has not seen a comb since the fire. It stands off to both sides.
 anselm({c,base,rnd,lock}){
  const tint=()=>rnd()<.3?.62+.2*rnd():.86+.3*rnd();
  // Close to the skull first, brushed backwards.
  for(const s of [-1,1])for(let i=0;i<9;i++){const h=i/8,y=mix(1.672,1.78,h),q=.012+.01*rnd();
   lock([[s*(1.14-.3*h),y,.003],[s*1.5,y+.01,q],[s*2,y+.012*(rnd()-.3),q*1.3],[s*2.6,y-.02*rnd(),q*1.5]],.0145,tint()*.86,.007,5)}
  // Then loose tufts, each a few hairs that share a root and curl apart.
  for(const s of [-1,1])for(let i=0;i<12;i++){
   const e0=s>0?.31:0,h=(i*.618+e0)%1,a=mix(1.12,2.7,(i*.377+e0*2)%1),y=mix(1.668,1.785,h),L=.05+.045*rnd(),lift=(h-.3)*(h>.75?.045:.07),turn=.3+.25*rnd();
   for(let k=0;k<3;k++){const l=L*(.75+.4*rnd()),e=(k-1)*.045+.03*(rnd()-.5),v=(k-1)*.016+.014*(rnd()-.5);
    lock([[s*a,y,.004],[s*(a+turn*.3+e*.4),y+lift*.45+v*.3,l*.42],[s*(a+turn*.7+e),y+lift+v,l*.78],[s*(a+turn*1.05+e*1.4),y+lift*1.15+v*1.7-.006,l*1.02],[s*(a+turn*1.3+e*1.8),y+lift*1.1+v*2.4-.02*rnd(),l*1.12]],.0082+.0038*rnd(),tint()*1.04,.0045,5)}}
  // Combed back over the crown, long since blown open again.
  for(let i=0;i<18;i++){const a=mix(-1.1,1.1,i/17)+.08*(rnd()-.5),l=.022+.036*rnd()*(i%3?1:1.6),y=1.777-.013*abs(a);
   lock([[a,y+.006*rnd(),.001],[a*1.12+.1*(rnd()-.5),1.795,.006+l*.5],[a*1.5+.25*(rnd()-.5),1.806,l+.004],[a*2.2+.4*(rnd()-.5),1.804,l*1.2+.008],[a*2.7,1.796,l*1.3+.006]],.011+.004*rnd(),tint()*1.05,.005,6)}
  for(let i=0;i<15;i++){const a=PI+(i-7)*.23,o=.02+.02*rnd();lock([[a,1.765,.012],[a+.05,1.72,o+.006],[a+.14*(rnd()-.5),1.67,o+.008],[a+.3*(rnd()-.5),1.622,o+.012],[a+.4*(rnd()-.5),1.59-.014*rnd(),o+.028]],.0128,tint()*.92,.007,5)}
  for(let i=0;i<11;i++){const a=PI+(i-5)*.48;lock([[a*.5+PI*.5,1.8075,.008],[a,1.8,.016+.008*rnd()],[a+.1,1.775,.024+.01*rnd()],[a+.2*(rnd()-.4),1.735,.022]],.0165,tint()*.95,.007,4)}
  for(let i=0;i<12;i++){const a=mix(-1.6,1.6,rnd()),l=.035+.035*rnd();lock([[a,1.785,.004],[a+.1,1.803,l*.7],[a+.35*(rnd()-.5),1.805,l+.02],[a+.8*(rnd()-.5),1.806,l*1.5+.02]],.0032,tint()*1.15,.002,5)}
  for(const s of [-1,1])for(let i=0;i<5;i++)lock([[s*(1.21-.05*i),1.7-.011*i,.003],[s*(1.16-.05*i),1.678-.013*i,.011],[s*(1.13-.04*i),1.657-.012*i,.012+.006*rnd()]],.0068,tint(),.004,4);
 },
 // Brown and grey tufts under the cap.
 moll({rnd,tint,lock,crop}){
  for(let r=0;r<2;r++)for(let i=0;i<20;i++){const a=mix(1.34,tau-1.34,(i+.5*r)/19.5),k=a>PI?a-tau:a,y=1.75-.05*r-.008*rnd(),e=.07+.025*rnd(),d=.16*(rnd()-.5);
   lock([[k,y,.008],[k+d*.3,y-e*.35,.012+.002*r],[k+d*.8,y-e*.75,.013+.002*r],[k+d*1.4,y-e*1.1,.008]],.0092+.003*rnd(),(.8+.3*rnd()),.003,6)}
  for(const s of [-1,1])for(let i=0;i<7;i++){const a=.62+i*.1;lock([[s*a,1.742,.008],[s*(a+.03),1.725,.016],[s*(a+.1*rnd()),1.706-.004*i,.016],[s*(a+.12*(rnd()-.3)),1.69-.007*i-.01*rnd(),.02]],.009,tint(),.005,5)}
  for(let i=0;i<6;i++){const a=-.55+i*.2;lock([[a,1.744,.008],[a+.05,1.733,.014],[a+.1,1.72-.008*rnd(),.012]],.0085,tint(),.004,4)}
  for(const s of [-1,1])for(let i=0;i<6;i++)lock([[s*(1.24-.04*i),1.692-i*.01,.002],[s*(1.2-.05*i),1.67-i*.01,.006],[s*(1.13-.06*i),1.652-i*.009,.001]],.009,tint()*(1.1+.3*i),.004,4);
  for(let i=0;i<12;i++){const a=PI+(i-5.5)*.2;lock([[a,1.67,.01],[a+.03,1.636,.016],[a+.1*(rnd()-.4),1.602,.012],[a+.2*(rnd()-.5),1.576-.012*rnd(),.02]],.012,tint(),.006,5)}
 },
 // White waves from a middle parting into a low knot, under a gathered bonnet.
 agnes({c,p,b,g,base,rnd,tint,lock}){
  for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<9;i++){const h=i/8,o=.004*r;
   lock([[s*(.03+.02*h)+.06,mix(1.757,1.8,h),.006],[s*mix(.42,.5,h),mix(1.752,1.8,h)-.008*r,(.021+o)*(1-.55*h)],[s*mix(.86,1.0,h),mix(1.722,1.785,h)-.01*r,(.025+o)*(1-.5*h)],[s*mix(1.2,1.5,h),mix(1.69,1.75,h)-.01*r,.022+o],[s*mix(1.75,2.05,h),mix(1.662,1.7,h),.017],[s*2.45,mix(1.63,1.655,h),.014]],.0118+.003*rnd(),tint()*1.02,.007,10)}
  for(const s of [-1,1])for(const [a,y,l] of [[1.12,1.705,.06],[1.2,1.7,.085]])lock([[s*a,y,.014],[s*(a+.05),y-l*.4,.02],[s*(a-.03),y-l*.8,.013],[s*(a+.08),y-l,.02]],.0045,1.1,.003,6);
  for(let i=0;i<9;i++){const a=PI+(i-4)*.26;lock([[a,1.606,.006],[a*.6+PI*.4,1.628,.012],[PI+(i-4)*.07,1.652,.02]],.013,tint(),.006,5)}
  const Y=1.634,Z=-.108;for(let i=0;i<13;i++){const a=i*tau/13;strand(c,[[0,.002],[.024,.022],[.04,.012],[.03,-.014]].map(([r,q],k)=>vec(r*cos(a+k*.55),Y+r*sin(a+k*.55),Z-q)),.0145,.008,shade(base,tint()*.95),6,q=>vec(q.x,q.y-Y,q.z-Z-.01))}
  bonnet(c,p,g);
 },
 // Long loose waves, parted off the middle, down to the ribs. Every tress starts at the parting.
 hester({c,p,b,g,base,rnd,tint,lock}){
  const light=p.bell||p.kid;whorl(c,g,base);
  const from=c.pos.length/3,skull=(a,y,o)=>g.at(a,y,o);
  // Under layer, so nobody looks through between the locks.
  c.grid(10,20,(j,i,u)=>{const h=j/10,a=mix(1.5,tau-1.5,u),y=mix(1.72,1.21,h),r=mix(.092,.144,ramp(0,.5,h));return [r*sin(a)*(1+.05*h),y+.022*sin(i*2.3)*h,mix(.112,.128,h)*cos(a)-.012-.024*h+.006*sin(i*1.9+j)*h,.8]},shade(base,.45),false,true,(j,i)=>[i*.16,j*.06]);
  for(let r=0;r<2;r++)for(let i=0;i<(light?10:15);i++){const u=(i+.5*r)/(light?9.5:14.5),a=mix(1.42,tau-1.42,u),s=sin(a),k=cos(a),K=min(k,-.55),l=1.05+.1*rnd()+.05*abs(s),o=1+.07*r,z=.012*r;
   tress(c,[[-.008+.02*s,1.812,-.02],[...skull(a,1.788,.026+z)],[...skull(a,1.72,.034+z)],[.116*s*o,1.62,.124*mix(k,K,.4)*o-.018],[.138*s*o,1.5,.132*K*o-.036],[.15*s*o,1.38,.136*K*o-.04],[.15*s*o,1.25,.14*K*o-.034],[.14*s,l,.144*K-.024]],light?.029:.0195,.0085,shade(base,tint()*(r?1.03:.9)),light?11:16,.017,u*5+r*1.2)}
  // From the parting in an arch over the temples and forward over both shoulders.
  for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<(light?6:8);i++){const h=i/(light?5:7),o=.007*r+.003*rnd(),l=1.1+.13*rnd()+.04*h,d=.01*(rnd()-.5);
   const P=[skull(-.09+s*(.02+.03*h),mix(1.774,1.808,h),.006),skull(s*mix(.32,.42,h)-.04*(1-h),mix(1.766,1.811,h),.02+o),skull(s*mix(.68,.9,h),mix(1.74,1.803,h),.028+o),skull(s*mix(1.02,1.34,h),mix(1.69,1.757,h),.028+o)];
   tress(c,[...P,[s*(mix(.099,.114,h)+o),1.62,mix(.044,.024,h)+o],[s*(mix(.094,.132,h)+o),1.54,mix(.07,.064,h)+o],[s*(mix(.076,.122,h)+d),1.45,mix(.122,.112,h)+o],[s*(mix(.064,.116,h)+d),1.34,mix(.162,.13,h)+o],[s*(mix(.058,.108,h)+d),1.22,mix(.168,.146,h)+o],[s*(mix(.054,.1,h)+d),l,mix(.162,.146,h)+o]],light?.024:.018,.0085,shade(base,tint()*(r?1.06:.9)),light?14:20,.017,h*1.8+s+r*1.1)}
  for(const s of [-1,1])tress(c,[skull(s*.5,1.755,.02),[s*.073,1.735,.066],[s*.09,1.68,.064],[s*.084,1.62,.07],[s*.074,1.55,.084],[s*.06,1.45,.132]],.0062,.004,shade(base,1.12),11,.008,s*2);
  // Over a blanket the hair needs more room than over linen.
  if(p.wrapped)for(let i=from;i<c.pos.length/3;i++){const k=1-ramp(1.44,1.57,c.pos[i*3+1]),X=c.pos[i*3],Z=c.pos[i*3+2],d=Math.hypot(X,Z)||1;c.pos[i*3]+=X/d*.022*k;c.pos[i*3+2]+=Z/d*.036*k}
  drape(c,b,from,p);
 }
};
function bonnet(c,p,g){
 const felt=cloth(p.hat),dark=shade(felt,.5),sheen=cloth(0x4a5d6c);
 // Worn far back: from above the parting past the ears to the nape, its crown gathered into pleats.
 const edge=a=>{const k=abs(a);return k<1.1?mix(1.797,1.752,ramp(.15,1.1,k)):k<2?mix(1.752,1.688,ramp(1.1,2,k)):mix(1.688,1.664,ramp(2,2.8,k))};
 const at=(a,j,o=0)=>{const h=j/9,k=cos(a),puff=sin(PI*min(1,h*1.1))**.7,pleat=(1-2*abs(sin(a*9+.4))**.7)*(1-ramp(.75,1,h)),q=g.at(a,min(mix(edge(a),1.807,h**.85),1.8065),.036+puff*(.012+.026*max(0,-k))+o+.0045*pleat*puff);
  q[1]+=.03*ramp(.15,1,h)*(1-.3*max(0,k));q[2]-=.018*puff+.012*h;q.push((j===0?.55:.95)+.2*pleat*puff);return q};
 // The last row closes the crown in one gathered point.
 const top=at(0,9).map((v,k)=>(v+at(PI,9)[k])/2);top[1]+=.004;top[3]=.8;
 c.grid(10,54,(j,i,u)=>j>9?top:at(u*tau-PI,j),felt);
 // A soft frill round the face and a band of dull blue silk behind it.
 const frill=(j,a,o)=>{const q=at(a,.1,j?.004:-.012),k=cos(a),w=sin(a*17)*.004*j,back=.4+.6*ramp(-.9,.5,k);q[0]*=1+(.034*j+w*4)*back;q[1]+=[-.006,.004,.011][j]*(k>.1?1:.3)+w*.25+o;q[2]+=j*(k>0?.007:-.008)+w*k*1.4;q[3]=[.5,1,1.2][j]+w*22;return q};
 for(const f of [false,true])c.grid(2,102,(j,i,u)=>{const q=frill(j,u*tau-PI,f?-.0012:0);if(f)q[3]*=.55;return q},felt,true,f);
 c.grid(2,44,(j,i,u)=>{const q=at(u*tau-PI,.75+j*.62,j===1?.0055:.001);q[3]=[.7,1.15,.8][j];return q},sheen);
 // A flat bow at the side and two ribbon ends down the neck.
 for(const e of [-1,1])for(let k=0;k<2;k++)strand(c,[vec(-.098,1.75,-.05),vec(-.112,1.75+e*.018,-.05-k*.008),vec(-.115,1.75+e*.036,-.066-k*.012)],.013,.004,shade(sheen,.9+.2*k),5,()=>vec(-1,0,-.3),t=>.35+.9*t-.5*t*t);
 c.ball(-.112,1.75,-.05,.008,.008,.008,sheen,7,4);
}
// Folds that only time makes: brow, eyes, mouth and throat, drawn as soft creases.
function creases(c,p,b,f,g){
 // Broad and close to the skin's own colour, half sunk into it: hair-fine dark lines fall apart into dots on a small screen.
 const line=shade({...shade(p.skin,.83,.7,0,4)},.79);line.g*=.91;line.b*=.87;c.bind(b.head);
 const draw=(pts,r=.0008,bone=null)=>c.pipe(pts.map(([x,y,k=1])=>[x,y+g.shift(y),g.front(x,y)-.0011*k,r*k+.0011*k,1,...(bone?[bone.index,.6]:[])]),r,line,3,false,true);
 const w=f.w,n=f.age>.8?4:2;
 for(let k=0;k<n;k++){const y=1.7165+k*.0115,e=.034-.004*k;draw(Array.from({length:9},(_,i)=>{const t=i/4-1;return [t*e*w+.002*sin(k*2),y+.0022*cos(t*4+k)+.003*(1-t*t)*(k%2?.6:1),.25+.75*(1-t*t)]}),.00085*f.age)}
 for(const s of [-1,1]){
  draw([[s*.0035,1.692,.3],[s*.0048,1.7,1],[s*.0042,1.709,.3]],.0009);
  for(let k=0;k<3;k++)draw([[s*.0475*w,1.682-k*.0035,.9],[s*.054*w,1.6835-k*.006,1],[s*.0605*w,1.6855-k*.0105,.2]],.0006*f.age);
  draw([[s*.018*w,1.6715,.2],[s*.026*w,1.667,1],[s*.036*w,1.6665,1],[s*.045*w,1.671,.2]],.0009*f.age);
  draw([[s*.02*w,1.665,.2],[s*.03*w,1.6605,.8],[s*.041*w,1.6625,.2]],.0006*f.age);
  draw([[s*.0275,1.6115,.2],[s*.0295,1.603,1],[s*.0285,1.594,.3]],.0009*f.age,b.jaw);
 }
}
const freckled=(c,p,b,f,g)=>{
 c.bind(b.head);
 for(let i=0;i<f.freckles;i++){const q=(i*.618)%1,e=(i*.377+.13)%1,x=(i%2?1:-1)*(.002+.056*q**.8),y=1.653+.017*e+.009*(1-q)-.004*(i%3===0),r=.0006+.0006*((i*.73)%1),at=(u,v)=>[x+u,y+v+g.shift(y),g.front(x+u,y+v)+.0004],t=shade(p.skin,.62-.12*((i*.29)%1),.7,0,4);t.g*=.8;t.b*=.65;
  c.quad(at(-r,0),at(0,-r),at(r,0),at(0,r),t)}
};

function hair(c,p,b,f,g){
 const base=shade(p.hair,.8,.74,0,5),deep=shade(base,.5);
 let seed=p.id.length*7919+p.id.charCodeAt(1)*131;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 c.bind(b.head);
 const under=p.cap||p.helmet||p.helm||p.knit||p.kerchief||p.id==='greta',bald=p.id==='halloway';
 // Hairline: brow, temple, sideburn, behind the ear, nape.
 const line=a=>{const k=abs(a);
  if(p.crown)return k<1.45?1.7:mix(1.69,1.612,ramp(1.7,2.3,k));
  if(f.bare)return k<.8?f.bare-.004*k:k<1.35?mix(f.bare-.003,1.71,ramp(.8,1.35,k)):k<1.7?mix(1.71,1.69,ramp(1.35,1.7,k)):mix(1.69,1.612,ramp(1.78,2.3,k));
  if(bald)return k<.7?1.795:k<1.3?mix(1.795,1.69,ramp(.7,1.3,k)):k<1.6?1.69:mix(1.69,1.622,ramp(1.75,2.2,k));
  return k<.75?1.742:k<1.12?mix(1.742,1.705,ramp(.75,1.12,k)):k<1.5?mix(1.705,p.lady?1.69:1.668,ramp(1.12,1.4,k)):k<1.78?1.7:mix(1.7,1.612,ramp(1.78,2.3,k))};
 if(!bald||true)c.grid(7,30,(j,i,u)=>{const a=u*tau-PI,y=mix(line(a),under?1.77:p.crown?mix(1.7001,1.735,ramp(1.4,1.9,abs(a))):1.8079,j/7);return [...g.at(a,y,p.crown&&abs(a)<1.5?-.012:abs(a)>1.6&&j<2?.0014*j-.002*(1-j):j?.0048:.0004),j?1:.8]},deep,true,false,(j,i)=>[i*.13,j*.05]);
 // Holt bows his head in the fight: close the hair over the crown, too.
 if(p.warden)c.grid(4,18,(j,i,u)=>{const k=1-j/4;return [...g.at(u*tau-PI,1.8079-.014*k*k,.0075),.84+.09*((i*5+j)%3)]},deep,true,false,(j,i)=>[i*.13,.4+j*.05]);
 // And over the very top of everybody else who wears no hat: wherever the locks part, there is hair below and not skin.
 else if(!p.crown&&!under&&!bald&&!p.bald)c.grid(3,16,(j,i,u)=>{const a=u*tau;return [...g.at(a,mix(1.783+.012*ramp(.2,1,cos(a)),1.8135,j/3),.0068),.85]},deep,true,false);
 const lock=(pts,w=.011,t=1,thick=.005,seg=6)=>strand(c,pts.map(([a,y,o])=>vec(...g.at(a,y,o))),w,thick,shade(base,t),seg);
 const tint=()=>.78+.42*rnd();
 // Short back and sides, combed down.
 const crop=(rows,len,w,o=.007,from=1.2)=>{for(let r=p.helmet?1:0;r<rows;r++){const n=11;for(let i=0;i<n;i++){
  const a=mix(from,tau-from,(i+.5*(r%2))/(n-.5)),k=a>PI?a-tau:a,y=1.735-r*.034+.006*rnd(),e=max(line(k)-.004,y-len*(.8+.5*rnd()));
  lock([[k,y,o],[k+.03,mix(y,e,.5),o+.004],[k+.1*(rnd()-.5),e,o-.003]],w*(.85+.4*rnd()),tint(),.005,4)}}};
 const wig=harbourWigs(p.wig||p.id)||wigs[p.wig||p.face||p.id];if(wig)return wig({c,p,b,f,g,base,rnd,tint,lock,crop});
 if(p.id==='player'||p.id==='elias'){
  crop(3,.052,.0125);
  // A restless fringe under the peak and longer locks before the ears.
  for(let i=0;i<9;i++){const a=-.8+i*.2,d=.022+.018*rnd();lock([[a-.12,1.748,.009],[a-.02,1.73,.015],[a+.1,1.73-d*.6,.011],[a+.18+.1*rnd(),1.722-d,.004]],.0095,tint(),.005,5)}
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.02+i*.12),1.735,.01],[s*(1.06+i*.12),1.705,.013],[s*(1.0+i*.13),1.672-.008*i,.01],[s*(.98+i*.17),1.652-.006*rnd(),.012]],.0095,tint(),.005,5);
  for(let i=0;i<9;i++){const a=PI+(i-4)*.21;lock([[a,1.67,.01],[a+.03,1.638,.013],[a+.09*(rnd()-.4),1.604,.012],[a+.2*(rnd()-.5),1.572-.014*rnd(),.014]],.011,tint(),.005,5)}
 }else if(p.kid){
  // Curls that push out from under the cap.
  for(let i=0;i<30;i++){const a=mix(.62,tau-.62,i/29),k=a>PI?a-tau:a,l=.018+.024*rnd()+(abs(k)>1.7?.03:0),y=1.727+.01*rnd(),d=(rnd()-.5)*.3;
   lock([[k,y,.012],[k+d,y-l*.45,.024+.008*rnd()],[k+d*1.3,y-l*.95,.022],[k+d*.4,y-l*1.25,.008],[k-d*.5,y-l*1.05,.02]],.0115,tint(),.0065,7)}
  for(let i=0;i<7;i++){const a=-.72+i*.23;lock([[a,1.745,.01],[a+.13,1.727,.017],[a+.2,1.712-.006*rnd(),.012],[a+.08,1.704,.006]],.009,tint(),.005,6)}
 }else if(p.helmet){
  crop(3,.042,.012,.005);
  for(const s of [-1,1])for(let i=0;i<3;i++)lock([[s*(1.16+i*.1),1.72,.006],[s*(1.13+i*.1),1.69,.008],[s*(1.12+i*.1),1.66-.006*i,.004]],.009,tint(),.004,4);
 }else if(p.kerchief||p.id==='greta'){
  // Loose waves escape the kerchief at both temples and the neck.
  for(const s of [-1,1])for(let i=0;i<7;i++){const a=.42+i*.13,l=.02+i*.012;
   lock([[s*(a-.3),1.765,.012],[s*a,1.742-i*.003,.017],[s*(a+.14),1.722-l*.5,.019],[s*(a+.06+.1*rnd()),1.7-l*.8,.014],[s*(a+.2*rnd()),1.695-l*1.25,.014]],.0115,tint(),.006,7)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.24;lock([[a,1.66,.012],[a+.06,1.625,.017],[a-.05,1.592,.012],[a+.05,1.565-.02*rnd(),.018]],.013,tint(),.006,6)}
 }else if(p.id==='marlowe'||p.id==='pimm'){
  const part=-.42;
  // Swept from a side parting over the ear into a knot at the back.
  for(let i=0;i<15;i++){const h=i/14,a0=part+.05-h*.2,y0=mix(1.752,1.802,h),side=1;
   lock([[a0,y0,.006],[mix(.25,.9,h*.6),mix(1.746,1.803,h),.026],[mix(.95,1.7,h),mix(1.715,1.79,h),.022],[mix(1.7,2.3,h),mix(1.687,1.765,h),.018],[mix(2.5,2.8,h),mix(1.68,1.735,h),.016]],.0125,tint(),.008,8)}
  for(let i=0;i<10;i++){const h=i/9;
   lock([[part-.04-h*.12,mix(1.75,1.8,h),.006],[mix(-.95,-1.4,h),mix(1.732,1.79,h),.018],[mix(-1.55,-2,h),mix(1.695,1.765,h),.019],[mix(-2.45,-2.75,h),mix(1.68,1.735,h),.015]],.013,tint(),.008,7)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.26;lock([[a,1.62,.006],[a*.6+PI*.4,1.65,.013],[PI+(i-4)*.05,1.695,.017]],.014,tint(),.006,5)}
  const y=p.id==='marlowe'?1.712:1.775,z=p.id==='marlowe'?-.142:-.118;
  for(let i=0;i<13;i++){const a=i*tau/13;strand(c,[[0,.004],[.024,.02],[.041,.012],[.03,-.012]].map(([r,q],k)=>vec(r*cos(a+k*.55),y+r*sin(a+k*.55),z-q)),.014,.008,shade(base,tint()),6,q=>vec(q.x,q.y-y,q.z-z-.01))}
  c.pipe([[-.05,y+.026,z-.004,.0012],[.052,y-.016,z-.012,.002]],.002,brass,6);c.ball(.054,y-.017,z-.012,.0055,.0055,.0055,pewter,8,5);
  lock([[.5,1.737,.014],[.98,1.715,.02],[1.13,1.68,.015],[1.05,1.654,.012]],.0075,1.05,.005,7);
 }else{
  // Swept back in heavy grey waves, thinner for Halloway and the lamplighter.
  if(!bald)for(let i=0;i<13;i++){const a=-.9+i*.15,q=.02+.014*rnd(),d=.34*(rnd()-.35);
   lock([[a,1.744-.016*abs(a)+.012*(rnd()-.6),.002],[a*1.05+d,1.768,q],[a*1.2+d,1.795,q*.9],[a*1.9,1.803,q],[PI+(a>0?-1:1)*(1.35-abs(a)*.6),1.775,.014]],.0155,tint(),.009,8)}
  if(bald)for(let i=0;i<7;i++){const a=-.75+i*.25;lock([[a,1.788,.001],[a*1.4,1.8,.007],[a*2.4,1.8,.008],[PI-(PI-abs(a)*2.9)*.4*(a<0?-1:1),1.765,.009]],.012,tint(),.004,6)}
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7,y=mix(1.692,1.768,h),q=(p.warden?.016:.006)+(p.warden?.008:.003)*rnd();
   lock([[s*(1.16-.18*h),y-.006,.003],[s*1.45,y+.006*rnd(),q],[s*1.95,y+.012*(rnd()-.4),q],[s*2.5,y-.02*rnd(),q*.9],[s*(2.75+.25*rnd()),y-.034+.034*rnd(),q*1.5]],p.warden?.0135:.0115,tint(),p.warden?.008:.0045,7)}
  // Not further round than this: from the front one looks into their open side, a row of dots by the jaw.
  for(let i=0;i<13;i++){const a=PI+(i-6)*.165;lock([[a,1.74-.02*(i%2),.013],[a+.04,1.7,.017],[a,1.655,.013],[a+.1*(rnd()-.5),1.612-.012*rnd(),.014]],.0145,tint(),.007,6)}
  if(p.warden)for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.27-.05*i),1.7-.014*i,.003],[s*(1.22-.06*i),1.676-.014*i,.007],[s*(1.17-.06*i),1.658-.014*i,.002]],.0085,tint(),.005,4);
 }
 // Moustaches: Holt's silver one, Price's walrus.
 if(p.warden||p.id==='price'){
  const m=p.warden?1.15:1.2,drop=p.warden?.004:.009;
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7,y=1.6355-h*.009,x1=.037+.006*sin(h*PI)+(p.warden?.006:0);
   strand(c,[[.0015,y,.0055],[.014,y-.0005-.003*h,.0095],[.026,y-.004-.005*h,.0085],[x1,y-.011-drop+(p.warden?.004:0)-.004*h,.0035]].map(([x,yy,o])=>vec(s*x,yy+g.shift(yy),g.front(s*x,max(yy,1.61))+o*m-(x<.01?ridge(yy)*f.nose*.75:0))),p.warden?.0055:.0064,.004,shade(base,tint()*1.08),6,q=>vec(q.x*.5,-.15,1))}
  if(!p.warden)for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.27-.07*i),1.692-i*.011,.002],[s*(1.2-.1*i),1.672-i*.01,.0055],[s*(1.1-.13*i),1.652-i*.0075,.001]],.0095,tint(),.004,4);
 }
 if(p.id==='barnaby'||p.id==='elias'){
  c.bind(b.jaw);
  for(let i=0;i<24;i++){const a=-1.25+2.5*i/23,y=1.6-.006*cos(a)-.004*rnd();lock([[a,y+.004,0],[a*.95,y-.014,.006],[a*.9,y-.028,.005]],.0075,tint()*.7,.004,3)}
 }
}

function glasses(c,p,b,f,g){
 c.bind(b.head);
 const z=g.front(EYE[0],1.68)+.014,wire=p.id==='halloway'?gilt:brass,bold=p.id==='souffleur'?2.6:1;
 for(const s of [-1,1]){
  c.pipe(Array.from({length:19},(_,j)=>{const a=tau*j/18;return [s*(.0325+(bold>1?.0198:.0185)*cos(a)),1.676+(bold>1?.0192:.0155)*sin(a),z-.004*cos(a)-.002]}),.00095*bold,wire,5,false);
  c.pipe([[s*.051,1.679,z-.006],[s*.066,1.681,.052],[s*.079,1.683,.002],[s*.0815,1.676,-.012]],.0009,bronze,4);
 }
 c.pipe([[-.0145,1.678,z],[-.006,1.6825,z+.004],[.006,1.6825,z+.004],[.0145,1.678,z]],.001*bold,wire,5);
}

function flatcap(c,p){
 // Eight panels gathered under a button, the crown sagging over the band.
 const hat=tweed(p.hat),dark=shade(hat,.55),kid=p.kid,patch=tweed(0x6d4632),size=p.pail?1.27:kid?1.12:1.02;
 const back=kid?.02:0,tip=(x,y,z)=>[x,y+.004+(kid?.012:.004)-(kid?-.02:.1)*(z+.01)-.05*x,z-back*.6];
 c.grid(3,24,(j,i,u)=>{const a=tau*u,r=[.089,.0925,.0925,.09][j],y=[1.716,1.718,1.737,1.744][j];return [...tip(r*sin(a),y,r*1.13*cos(a)-.004),[.45,.6,.75,.6][j]]},dark);
 // Peak: curved down at the sides, stitched edge, dark underside.
 const peak=(j,u,o)=>{const t=2*u-1,a=t*1.08,e=j/4,r=.09+e*(.052*(1-.32*t*t));return [r*sin(a)*.98,1.733+(kid?.017:.004)-(kid?0:.1)*cos(a)*(r*1.1)*.3-.011*e*e-.019*e*abs(t)**2+o,r*1.12*cos(a)-.004]};
 c.grid(4,16,(j,i,u)=>[...peak(j,u,.0035),j===4?.8:1],shade(hat,.88),false,true);
 c.grid(4,8,(j,i,u)=>[...peak(j,u,-.0015),.4+.1*j],dark,false);
 c.pipe(Array.from({length:17},(_,i)=>peak(4,i/16,.001)),.0032,shade(hat,.72),5);
 const rows=[[1.737,.092,.7],[1.739,.112,.68],[1.748,.1275,.9],[1.762,.131,1.03],[1.778,.1235,1.05],[1.794,.098,1.06],[1.805,.06,1.07],[1.81,.02,1.02],[1.811,.003,1]];
 const crown=(j,a,o=0)=>{const [y,r,l]=rows[j],q=abs(sin(a*4+PI/8*0)),sag=ramp(1,3,j)*(1-ramp(5,8,j));
  const R=(r*size+o)*(1+.022*q*sag)*(1+.03*sin(a*3+1.2)*sag);
  return [...tip(R*sin(a),y+o*.8-.008*sag*(1-cos(a))*.5+.004*sin(a*2+.6)*sag+.004*q*ramp(4,6,j),R*1.1*cos(a)-.008),l*(.88+.14*q)]};
 c.grid(rows.length-1,kid?32:28,(j,i,u)=>crown(j,tau*u),(j,i)=>kid&&((i>=4&&i<8)||(i>=20&&i<24))&&j>2&&j<6?patch:hat);
 for(let k=0;k<8;k++)c.pipe(rows.slice(1,8).map((_,j)=>{const q=crown(j+1,k*PI/4,.0004);return q.slice(0,3)}),.0016,shade(hat,.6),3,false);
 const button=tip(0,1.813,-.008);c.ball(...button,.0095,.0045,.0095,dark,9,5);
}

function police(c,p){
 // Tall cork helmet: narrow brim, ribbed band, star plate, rose on top.
 const wool=cloth(p.hat),trim=leather(0x18161b),old=p.id==='price';
 const lean=q=>{q[1]+=.004-.1*q[2];return q};
 const brim=[[.094,1.728,.45],[.118,1.7225,.55],[.124,1.7235,1],[.122,1.7275,1],[.0985,1.7365,.9]];
 c.grid(4,24,(j,i,u)=>{const a=tau*u,[r,y,l]=brim[j],k=1+.13*max(0,cos(a))**2+.09*max(0,-cos(a))**2;return lean([r*sin(a),y-.008*abs(cos(a))*(j>0&&j<4?1:0),r*1.13*k*cos(a)-.005,l])},j=>j<2?trim:wool);
 c.pipe(Array.from({length:29},(_,i)=>{const a=tau*i/28,k=1+.13*max(0,cos(a))**2+.09*max(0,-cos(a))**2;return lean([.1235*sin(a),1.7255-.008*abs(cos(a)),.1235*1.13*k*cos(a)-.005])}),.0023,old?brass:trim,3,false);
 const dome=[[1.735,.0985],[1.752,.0985],[1.78,.0975],[1.808,.091],[1.834,.0775],[1.852,.059],[1.865,.036],[1.87,.014],[1.8705,.002]];
 c.grid(8,20,(j,i,u)=>{const a=tau*u,[y,r]=dome[j];return lean([r*sin(a),y,r*1.12*cos(a)-.007,1+.05*cos(a*4)*(j>1?1:0)])},wool);
 for(const [y,r,t] of [[1.744,.1005,brass],[1.7505,.1003,trim],[1.757,.1003,brass]])c.pipe(Array.from({length:23},(_,i)=>lean([r*sin(tau*i/22),y,r*1.12*cos(tau*i/22)-.007])),y===1.7505?.0035:.0013,t,3,false);
 for(const a of [0,PI/2,PI,PI*1.5])c.pipe(dome.slice(2,8).map(([y,r])=>lean([(r+.0006)*sin(a),y,(r+.0006)*1.12*cos(a)-.007])),.0016,shade(wool,.7),4,false);
 const cap=y=>lean([0,y,-.007]);c.ball(...cap(1.872),.0165,.0045,.0165,brass,12,5);c.ball(...cap(1.879),.0095,.0095,.0095,gilt,10,6);
 // Eight-pointed star.
 const Y=1.795,Z=z=>.095+z,pt=(a,r,z)=>[r*sin(a),Y+r*1.08*cos(a),Z(z)-.16*r*cos(a)];
 for(let k=0;k<16;k++){const a=k*PI/8,r=k%2?.0225:.0305,e=PI/16;c.face(pt(a,r,.006),pt(a-e,.012,.0095),[...pt(a,.004,.0125),.95],k%2?brass:gilt);c.face(pt(a+e,.012,.0095),pt(a,r,.006),[...pt(a,.004,.0125),1.12],k%2?brass:gilt)}
 c.ball(0,Y,Z(.0115),.0105,.0115,.0035,shade(0x27406b,1.2,.25,.3,1),12,5);c.pipe(Array.from({length:13},(_,i)=>pt(tau*i/12,.0108,.0135)),.0012,gilt,4,false);
}

function kerchief(c,p,g){
 const linen=cloth(p.hat),dark=shade(linen,.7);
 // Drawn from the brow over the crown and knotted behind the ear.
 const edge=a=>{const k=abs(a);return k<1.5?mix(1.768,1.695,ramp(.35,1.5,k)):mix(1.695,1.628,ramp(1.5,2.5,k))};
 const at=(a,j,o=0)=>{const y=mix(edge(a),1.808,(j/8)**.9),fold=sin(a*9+j*.9)*.0022+sin(a*4-j*.6)*.003;const q=g.at(a,min(y,1.8065),.021+o+fold*(j<8?1:0)-.005*(j===0?1:0));q[1]+=.012*ramp(3,8,j);q.push(j===0?.6:.93+fold*55);return q};
 c.grid(8,30,(j,i,u)=>at(u*tau-PI,j),linen);
 for(const [j,o,t] of [[.35,.0012,cloth(0x8a5a35)],[.62,.0012,cloth(0x5e6a48)]])c.pipe(Array.from({length:31},(_,i)=>at(i/30*tau-PI,j,o).slice(0,3)),.0017,t,3,false);
 c.ball(-.052,1.642,-.098,.019,.016,.017,dark,9,6);
 for(const [dx,dy,dz,w] of [[-.03,-.075,-.035,.02],[-.052,-.05,-.012,.017],[.004,-.085,-.03,.017]]){
  const a=vec(-.052,1.642,-.1);strand(c,[a,a.clone().add(vec(dx*.5,dy*.2,dz*.8)),a.clone().add(vec(dx,dy,dz))],w,.004,linen,5,()=>vec(-.4,.1,-1),t=>.4+.75*t-.35*max(0,t-.8)*3);
 }
}

export function visage(c,p,b){
 const f={...plain,...people[p.face||p.id]},g=sculpt(f),from=c.pos.length/3;
 head(c,p,b,f,g);eyes(c,p,b,f,g);if(p.hero){heroHair(c,p,b,g);heroCap(c,p);return}hair(c,p,b,f,g);
 if(['pimm','halloway','fenwick','souffleur','mews','student','finch'].includes(p.id))glasses(c,p,b,f,g);
 if(p.cap)flatcap(c,p);
 if(p.helmet)police(c,p);
 if(!kontor[p.dock]&&!brigid[p.dock])nape(c,p,b,g);
 if(p.dock)headwear(c,p,b,f,g);
 if(p.kerchief||p.id==='greta')kerchief(c,p,g);
 if(f.age)creases(c,p,b,f,g);
 if(f.freckles)freckled(c,p,b,f,g);
 if(p.crane)carry(c,p,b,from);
}
// A head that hangs forward but still looks at you. The joint is turned before
// the skin is tied to it, so the turn stays whatever the rig does with it later.
function carry(c,p,b,from){
 for(let i=from;i<c.pos.length/3;i++){const k=1-(c.skin[i*4+1]===b.chest.index?c.weights[i*4+1]:0);c.pos[i*3+2]+=p.crane*k;c.pos[i*3+1]-=(p.sink||0)*k}
 const q=new T.Quaternion().setFromEuler(new T.Euler(p.nod||0,0,p.lean||0)),back=q.clone().invert();
 b.head.position.z+=p.crane;b.head.position.y-=p.sink||0;b.head.quaternion.copy(q);for(const o of b.head.children)o.position.applyQuaternion(back);
}
