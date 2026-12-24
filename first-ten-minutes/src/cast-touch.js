// A hand at the own face. The spots are measured on the finished head, beard and
// all, so that the finger pads really lie on it, and they turn with the head.
import {Matrix4,Quaternion,Vector3} from 'three';

// Seen from the head joint, for the left hand: from where to look for the skin,
// in which direction and how far at most it lies (loose strands of hair stand
// out further), where the fingers point, how far they stroke.
const spots={
 chin:{at:[.014,.048,.03],out:[.12,-.3,1],fingers:[-.62,.8,.05],rub:[0,.009,0],deep:.13},
 cheek:{at:[.03,.095,.02],out:[.85,-.1,.62],fingers:[-.16,.92,-.32],rub:[0,.006,.004],deep:.071},
 temple:{at:[.02,.158,.012],out:[.8,.05,.62],fingers:[-.32,.87,-.36],rub:[0,.004,.003],deep:.064},
 brow:{at:[.012,.172,.02],out:[.2,.12,1],fingers:[-.84,.5,.08],rub:[.011,0,0],deep:.076},
 cap:{at:[.03,.2,.02],out:[.62,.1,.78],fingers:[-.3,.9,-.25],rub:[0,0,0],deep:.13},
 neck:{at:[.0,.0,-.01],out:[.62,.0,-.8],fingers:[-.8,.3,-.5],rub:[0,.012,0],deep:.076}
};
const away=new Vector3(),from=new Vector3(),point=new Vector3(),X=new Vector3(),Y=new Vector3(),Z=new Vector3(),basis=new Matrix4(),turn=new Quaternion();

/** Finds the skin of a head for one side (-1 right hand, 1 left) and one spot. */
export function feel(c,head,side,name,size=1){
 const {at,out,fingers,rub,deep:most}=spots[name],own=new Set([head.index]),flip=([x,y,z])=>new Vector3(side*x,y,z);
 head.traverse(o=>o.isBone&&own.add(o.index));
 from.copy(flip(at));away.copy(flip(out)).normalize();let deep=0;
 for(let i=0;i<c.pos.length;i+=3){
  const n=i/3*4;if(!own.has(c.skin[n])||c.weights[n]<.5)continue;
  point.set(c.pos[i],c.pos[i+1]-1.537,c.pos[i+2]).sub(from);const t=point.dot(away);
  if(t>deep&&t<most&&point.addScaledVector(away,-t).lengthSq()<.0004)deep=t;
 }
 const skin=from.clone().addScaledVector(away,(deep||.8*most)+.003),d=flip(fingers).normalize(),palm=away.clone().negate();
 palm.addScaledVector(d,-palm.dot(d)).normalize();
 // The hand hangs down with its palm to the body: from there into this position.
 X.copy(palm).multiplyScalar(-side);Y.copy(d).negate();Z.crossVectors(X,Y);
 return {skin,rub:flip(rub),q:new Quaternion().setFromRotationMatrix(basis.makeBasis(X,Y,Z)),pad:new Vector3(-side*.0165*size,-.082*size,0)};
}
/** Where wrist and hand have to be. head: place, turn and scale of the head now. */
export function lay({skin,rub,q,pad},stroke,place,rotation,scale,wrist,hand){
 hand.copy(rotation).multiply(q);
 return wrist.copy(skin).addScaledVector(rub,stroke).multiply(scale).applyQuaternion(rotation).add(place).sub(point.copy(pad).applyQuaternion(turn.copy(hand)));
}
