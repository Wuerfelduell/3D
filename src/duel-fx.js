import * as T from 'three';

const { AdditiveBlending, DoubleSide, BufferAttribute, BufferGeometry, Vector3 }=T;
const attr=(size,channels)=>new BufferAttribute(new Float32Array(size*channels),channels).setUsage(T.DynamicDrawUsage);
const clamp=x=>Math.max(0,Math.min(x,1));
const scratch1=new Vector3(),scratch2=new Vector3();

// Sample the physical weapon every frame. Two rows of triangles across the
// blade give a thin hot edge and a broad transparent wake. No camera sprites.
function makeTrail(group,actor,shade) {
  const capacity=28, rows=[];
  const geom=new BufferGeometry(),position=attr(capacity*3,3),color=attr(capacity*3,4);
  const indices=[];
  for(let i=0;i<capacity-1;i++){
    for(let n=0;n<2;n++){
      const b=i*3+n;
      indices.push(b,b+1,b+3,b+1,b+4,b+3);
    }
  }
  geom.setIndex(indices);
  geom.setAttribute('position',position);
  geom.setAttribute('color',color);
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:DoubleSide,depthWrite:false,blending:AdditiveBlending}));
  mesh.frustumCulled=false;
  mesh.visible=false;
  mesh.material.forceSinglePass=true;
  group.add(mesh);
  const tip=new Vector3(),near=new Vector3();
  return (dt,active)=>{
    for(const row of rows)row.t+=dt;
    while(rows.length&&rows[0].t>.158)rows.shift();
    if(active&&actor.weaponTip&&actor.weapon){
      actor.weaponTip.getWorldPosition(tip);
      actor.weapon.getWorldPosition(near);
      near.lerp(tip,.18);
      if(rows.length>=capacity)rows.shift();
      rows.push({tip:tip.clone(),near:near.clone(),t:0});
    }
    mesh.visible=rows.length>1;
    if(!mesh.visible)return;
    for(let i=0;i<rows.length;i++){
      const r=rows[i],u=1-r.t/.158;
      const lip=scratch1.lerpVectors(r.near,r.tip,.93);
      position.setXYZ(i*3,r.near.x,r.near.y,r.near.z);
      position.setXYZ(i*3+1,lip.x,lip.y,lip.z);
      position.setXYZ(i*3+2,r.tip.x,r.tip.y,r.tip.z);
      color.setXYZW(i*3,...shade,0);
      color.setXYZW(i*3+1,...shade,u*u*.34);
      color.setXYZW(i*3+2,...shade,u*.86);
    }
    geom.setDrawRange(0,(rows.length-1)*12);
    position.needsUpdate=color.needsUpdate=true;
  };
}

export function lights(scene,player,holt) {
  const group=new T.Group();
  scene.add(group);
  const playerTrail=makeTrail(group,player,[1.55,1.04,.46]);
  const holtTrail=makeTrail(group,holt,[.71,.96,1.16]);
  const limit=164, pool=Array.from({length:limit},()=>({p:new Vector3(),v:new Vector3(),ttl:0}));
  let start=0;
  const geom=new BufferGeometry(),pos=attr(limit,3),color=attr(limit,4),radius=attr(limit,1);
  geom.setAttribute('position',pos);
  geom.setAttribute('tint',color);
  geom.setAttribute('radius',radius);
  const points=new T.Points(geom,new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:AdditiveBlending,
    vertexShader:'attribute vec4 tint;attribute float radius;varying vec4 vTint;void main(){vTint=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(radius*projectionMatrix[1][1]*360./max(.7,-p.z),1.,96.);}',
    fragmentShader:'varying vec4 vTint;void main(){vec2 uv=gl_PointCoord*2.-1.;float d=max(0.,1.-dot(uv,uv));gl_FragColor=vec4(vTint.rgb,vTint.a*d*d*d);}'
  }));
  points.frustumCulled=false;
  points.visible=false;
  group.add(points);
  const lines=new BufferGeometry(),ends=attr(limit*2,3),glow=attr(limit*2,4);
  lines.setAttribute('position',ends);
  lines.setAttribute('color',glow);
  const tails=new T.LineSegments(lines,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:AdditiveBlending,depthWrite:false}));
  tails.visible=false;tails.frustumCulled=false;
  group.add(tails);

  // The ink-dark edge grounds each person while they circle under the lamps.
  const floorShades=[];
  const shadowMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 vUV;void main(){vUV=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUV;void main(){float a=max(0.,1.-dot(vUV,vUV));gl_FragColor=vec4(.008,.006,.005,.48*a*a);}'
  });
  const floorGeom=new T.PlaneGeometry(1.7,1.37);
  floorGeom.rotateX(-Math.PI/2);
  for(const actor of [player,holt]){
    const s=new T.Mesh(floorGeom,shadowMat);
    group.add(s);
    floorShades.push([actor,s]);
  }

  function bit(at,vx,vy,vz,t,radius,rgb,gravity=0,streak=false,shine=1){
    const b=pool[start++%limit];
    b.p.copy(at);
    b.v.set(vx,vy,vz);
    b.ttl=b.life=t;
    b.radius=radius;
    b.rgb=rgb;
    b.gravity=gravity;
    b.streak=streak;
    b.shine=shine;
  }
  const gold=[2.5,1.1,.27], ivory=[2.3,1.8,.85], blue=[.72,1.38,1.48], mint=[.49,1.56,1.12], rust=[1.49,.32,.11];
  const rand=Math.random;
  let pending;
  function burst(type,power=1){
    pending={type,power};
  }
  function release({type,power}){
    const P=player.root.position,H=holt.root.position;
    if(type==='heal'){
      for(let i=0;i<48;i++){
        const a=i/48*Math.PI*4, r=.24+rand()*.21;
        bit(scratch2.set(P.x+Math.cos(a)*r,P.y+.32+rand()*.7,P.z+Math.sin(a)*r),-.28*Math.sin(a),.7+rand()*.95,.28*Math.cos(a),.47+rand()*.72,.024+rand()*.044,mint);
      }
      return;
    }
    if(type==='dodge'||type==='step'){
      for(let i=0;i<16;i++){
        bit(scratch2.set(P.x+(rand()-.5)*.24,.032,P.z+(rand()-.5)*.3),rand()-.65,.24+rand()*.6,rand()-.55,.2+rand()*.36,.16+rand()*.20,ivory,.78,false,.036);
      }
      return;
    }
    const parry=type==='parry', hurt=type==='hurt';
    const point=scratch2.lerpVectors(P,H,hurt?.16:parry?.4:.84);
    point.y+=1.26;
    if(parry&&player.weapon&&player.weaponTip){
      player.weapon.getWorldPosition(point);
      point.lerp(player.weaponTip.getWorldPosition(scratch1),.31);
    }else{
      const tip=hurt?holt.weaponTip:player.weaponTip;
      if(tip){
        tip.getWorldPosition(scratch1);
        point.y=Math.max(1.09,Math.min(1.48,scratch1.y));
        point.z=scratch1.z;
      }
    }
    point.z+=.14;
    const tint=hurt?rust:parry?blue:gold;
    const count=Math.floor((parry?38:hurt?12:19)*power);
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2+rand()*.5;
      const v=.9+rand()*3.6;
      bit(point,Math.cos(a)*v,(Math.sin(a)+.21)*v,(rand()-.45)*2.1,.14+rand()*.44,.027+rand()*.076,rand()>.42?tint:ivory,8.5,true,1.13);
    }
    for(let i=0;i<4;i++)bit(point,rand()-.5,rand()-.5,rand()-.5,.084+.024*i,.46+.11*i,tint,0,false,.62);
  }
  function update(dt,playerTrailActive,holtTrailActive){
    // Both skeletons are now at this frame's contact pose, even at low FPS.
    if(pending){release(pending);pending=null}
    for(const [actor,s] of floorShades){s.position.copy(actor.root.position);s.position.y=.012}
    playerTrail(dt,playerTrailActive);
    holtTrail(dt,holtTrailActive);
    let n=0,l=0;
    for(const b of pool){
      if(b.ttl<=0||b.p.y<0)continue;
      b.ttl-=dt;
      b.v.y-=b.gravity*dt;
      b.p.addScaledVector(b.v,dt);
      const u=clamp(b.ttl/b.life);
      const a=u*b.shine;
      pos.setXYZ(n,b.p.x,b.p.y,b.p.z);
      radius.setX(n,b.radius*(.65+.35*u));
      color.setXYZW(n,...b.rgb,a);
      n++;
      if(!b.streak)continue;
      const end=scratch1.copy(b.p).addScaledVector(b.v,-.045*u);
      ends.setXYZ(l,b.p.x,b.p.y,b.p.z);
      glow.setXYZW(l++,...b.rgb,a*1.6);
      ends.setXYZ(l,end.x,end.y,end.z);
      glow.setXYZW(l++,...b.rgb,0);
    }
    points.visible=n>0;
    tails.visible=l>0;
    if(n){geom.setDrawRange(0,n);pos.needsUpdate=color.needsUpdate=radius.needsUpdate=true}
    if(l){lines.setDrawRange(0,l);ends.needsUpdate=glow.needsUpdate=true}
  }
  function dispose() {
    group.removeFromParent();
    const cache=new Set();
    group.traverse(o=>{if(o.geometry)cache.add(o.geometry);if(o.material)cache.add(o.material)});
    for(const item of cache)item.dispose();
  }
  return {update,burst,dispose};
}

// Short, tuned metal and hardwood resonances. The parent owns the mix and mute.
export function foley(audio){
  let bus,noise;
  function sound(id) {
    const ac=audio?.ctx;
    if(!ac||!audio.master||ac.state!=='running')return;
    if(!bus){
      bus=ac.createGain();
      bus.gain.value=.56;
      bus.connect(audio.master);
      noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.5),ac.sampleRate);
      const ch=noise.getChannelData(0);
      for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
    }
    function play(freq,end,peak,duration,delay=0,mode='sine',rise=.003) {
      const t=ac.currentTime+delay;
      const env=ac.createGain();
      env.gain.setValueAtTime(.0001,t);
      env.gain.exponentialRampToValueAtTime(peak,t+rise);
      env.gain.exponentialRampToValueAtTime(.0001,t+duration);
      env.connect(bus);
      let src,tune;
      if(mode==='noise'){
        src=ac.createBufferSource();
        src.buffer=noise;
        const filter=ac.createBiquadFilter();
        filter.type='bandpass';filter.Q.value=1.1;
        tune=filter.frequency;
        src.connect(filter);filter.connect(env);
      } else {
        src=ac.createOscillator();
        src.type=mode;
        tune=src.frequency;src.connect(env);
      }
      tune.setValueAtTime(freq,t);
      tune.exponentialRampToValueAtTime(end,t+duration);
      src.start(t);src.stop(t+duration+.01);
    }
    switch(id){
      case 'swish':
        play(430,3600,.17,.24,0,'noise',.082);
        play(180,71,.042,.28,.036,'triangle',.064);
        break;
      case 'beat':
        play(935,865,.042,.12);
        play(1460,1410,.029,.073);
        break;
      case 'guard':
        play(162,73,.13,.34);
        play(409,344,.035,.28,0,'triangle');
        break;
      case 'hurt':
      case 'impact':
      case 'master':
        play(1100,460,.27,.12,0,'noise');
        play(230,56,.19,.28);
        play(469,110,.083,.15,.003,'triangle');
        play(124,48,.14,.38,.015);
        if(id==='master'){play(890,870,.093,.37); play(1780,1734,.057,.25)}
        break;
      case 'parry':
        play(3500,1800,.21,.091,0,'noise');
        play(127,63,.12,.19);
        for(const [i,f] of [861,1300,1732,2816].entries())play(f,f*.989,.115/(i+1),.68-i*.092);
        break;
      case 'dodge':
        play(2450,270,.14,.35,0,'noise',.03);
        play(650,290,.09,.16,.17,'noise');
        break;
      case 'heal':
        play(1370,4300,.084,.36,0,'noise',.09);
        play(435,435,.07,.52);
        play(651,650,.043,.6,.16);
        break;
      case 'victory':
        for(const [i,f] of [146.8,220,293.66,440,587.33].entries())play(f,f,.093/(1+i*.36),1.68,i*.094,'triangle',.016);
        break;
    }
  }
  return {sound,dispose(){bus?.disconnect();bus=null;noise=null}};
}
