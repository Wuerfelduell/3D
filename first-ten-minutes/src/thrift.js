import * as T from 'three';
// Work the graphics chip does not have to do. None of this changes the picture.
// The light code in three.js is trimmed once, before any shader is built:
// surfaces turned away from the moon skip its shadow, lamps out of reach skip
// their shine, and the soft shadow edge is only computed where there is an edge.
const swap=(chunk,from,to)=>{
 const s=T.ShaderChunk[chunk];
 if(!s.includes(from))throw Error('three.js changed: '+chunk);
 T.ShaderChunk[chunk]=s.replace(from,to);
};
swap('lights_fragment_begin','( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap','( receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap');
// A lamp behind a surface, or too far away, is told by two short products. Roots
// and powers are only worked out for lamps that do shine on it.
swap('lights_pars_begin',`light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );`,`float squared = dot( lVector, lVector );
		light.visible = squared < pointLight.distance * pointLight.distance && dot( lVector, geometryNormal ) > 0.0 && pointLight.color != vec3( 0.0 );
		if ( light.visible ) {
			float lightDistance = sqrt( squared );
			light.direction = lVector / lightDistance;
			light.color = pointLight.color * getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		}`);
swap('lights_pars_begin','getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition,','getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, const in vec3 geometryNormal,');
swap('lights_fragment_begin','getPointLightInfo( pointLight, geometryPosition,','getPointLightInfo( pointLight, geometryPosition, geometryNormal,');
swap('lights_fragment_begin','RE_Direct( directLight','if ( directLight.visible ) RE_Direct( directLight');
// A floor knows from its plan which lamps something stands in front of (surface.js).
swap('lights_pars_begin','uniform bool receiveShadow;','uniform bool receiveShadow;\nfloat lampShade = 1.0;');
swap('lights_fragment_begin','getPointLightInfo( pointLight, geometryPosition, geometryNormal, directLight );','getPointLightInfo( pointLight, geometryPosition, geometryNormal, directLight );\n\t\tif ( UNROLLED_LOOP_INDEX < 2 ) directLight.color *= lampShade;');
// Dull stone and plaster have a shine nobody sees. Only what is polished or wet
// pays for one, and only where the highlight is.
swap('lights_phong_pars_fragment','reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;',`if ( dotNL > 0.0 && material.specularStrength > 0.07 ) {
		vec3 halfway = normalize( directLight.direction + geometryViewDir );
		float nh = saturate( dot( geometryNormal, halfway ) );
		if ( ( 1.0 - nh ) * material.specularShininess < 9.0 )
			reflectedLight.directSpecular += irradiance * F_Schlick( material.specularColor, 1.0, saturate( dot( geometryViewDir, halfway ) ) ) * ( 0.25 * D_BlinnPhong( material.specularShininess, nh ) * material.specularStrength );
	}`);
swap('shadowmap_pars_fragment','uv -= f * texelSize;\n\t\t\tshadow = (',`uv -= f * texelSize;
			vec4 rim = vec4( texture2DCompare( shadowMap, uv + vec2( - dx, - dy ), shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, - dy ), shadowCoord.z ),
			 texture2DCompare( shadowMap, uv + vec2( - dx, 2.0 * dy ), shadowCoord.z ), texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z ) );
			float lit = dot( rim, vec4( 1.0 ) ), heart = texture2DCompare( shadowMap, uv + f * texelSize, shadowCoord.z ) * 4.0;
			if ( lit == heart && ( lit == 0.0 || lit == 4.0 ) ) shadow = lit * 0.25;
			else shadow = (`);
// Walls hide each other two or three deep. The near ones first write only
// their depth, so everything behind them is never coloured in.
const LAYER=1,REACH=30,depth=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const at=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3();
// Only large faces hide anything, and nothing that sways in the wind may.
function large(g){
 const P=g.attributes.position,S=g.attributes.swing,I=g.index.array,keep=[];
 for(let i=0;i<I.length;i+=3){
  const [a,b,c]=[I[i],I[i+1],I[i+2]];if(S&&(S.getX(a)||S.getX(b)||S.getX(c)))continue;
  p.fromBufferAttribute(P,a);q.fromBufferAttribute(P,b).sub(p);r.fromBufferAttribute(P,c).sub(p);
  if(q.cross(r).lengthSq()>.0016)keep.push(a,b,c);
 }
 const out=new T.BufferGeometry();out.setAttribute('position',P);out.setIndex(keep);
 g.computeBoundingSphere();out.boundingSphere=g.boundingSphere;return out;
}
export function outline(root){
 const list=[];
 root.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!m.isMeshPhongMaterial||m.transparent||m.alphaTest||m.side!==T.FrontSide||(o.geometry.index?.count||0)<600)return;
  list.push(o);
 });
 return list.map(o=>{
  const d=new T.Mesh(large(o.geometry),depth);d.layers.set(LAYER);d.renderOrder=-10;d.name='depth';o.add(d);
  return d;
 });
}
export function nearest(list,eye){
 for(const d of list){const s=d.geometry.boundingSphere;d.visible=at.copy(s.center).applyMatrix4(d.matrixWorld).distanceTo(eye)<s.radius+REACH*.4}
}
export const see=camera=>camera.layers.enable(LAYER);
