import * as T from 'three';
// Placeholder for the Ashen Warden.
export function createWarden(){
 const root=new T.Group(),body=new T.Mesh(new T.ConeGeometry(.62,1.7,14),new T.MeshStandardMaterial({color:0x4a4438,roughness:.9})),head=new T.Mesh(new T.SphereGeometry(.24,16,12),new T.MeshStandardMaterial({color:0x101418,emissive:0x35d8c8,emissiveIntensity:1.4}));
 body.position.y=1;head.position.y=2;body.castShadow=true;root.add(body,head);
 const weapon=new T.Object3D(),weaponTip=new T.Object3D();weapon.position.set(-.5,1.4,.3);weaponTip.position.set(0,0,1.2);weapon.add(weaponTip);root.add(weapon);
 return {root,weapon,weaponTip,eye:head,update(dt,{wind=0,strike=0,ash=0}={}){body.rotation.x=.5*strike-.3*wind;weapon.rotation.x=-1.4*wind+1.6*strike;root.scale.setScalar(Math.max(.02,1-ash*.98))},
  dispose(){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}};
}
