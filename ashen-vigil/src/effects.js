// Sparks, dust, weapon trails and shockwave rings.
import * as THREE from 'three';

const MAX = 420;

export class Effects {
  constructor(scene, pixel) {
    this.scene = scene;
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAX * 3); this.col = new Float32Array(MAX * 4); this.size = new Float32Array(MAX);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('c', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('s', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.p = Array.from({ length: MAX }, () => ({ life: 0, v: new THREE.Vector3() }));
    this.next = 0;
    // Premultiplied blending: alpha 0 glows, alpha above 0 covers, so sparks and dust share one draw.
    const points = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { px: pixel }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 c;attribute float s;uniform float px;varying vec4 k;void main(){k=c;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=s>0.?clamp(px*s/-v.z,1.5,160.):0.;}',
      fragmentShader: 'varying vec4 k;void main(){float f=smoothstep(.5,.0,length(gl_PointCoord-.5));gl_FragColor=k*f;}' }));
    points.frustumCulled = false; points.renderOrder = 3;
    scene.add(points);
    // Sparks leave short bright lines behind them.
    const lg = this.lines = new THREE.BufferGeometry();
    this.linePos = new Float32Array(MAX * 6); this.lineCol = new Float32Array(MAX * 6);
    lg.setAttribute('position', new THREE.BufferAttribute(this.linePos, 3).setUsage(THREE.DynamicDrawUsage));
    lg.setAttribute('color', new THREE.BufferAttribute(this.lineCol, 3).setUsage(THREE.DynamicDrawUsage));
    const streaks = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    streaks.frustumCulled = false; streaks.renderOrder = 3;
    scene.add(streaks);
    this.trails = []; this.rings = [];
  }

  emit(n, at, { speed = 5, up = 2, dir = null, spread = 1, life = 0.5, size = 0.03, color = [4, 1.7, 0.5], alpha = 0, gravity = 12, drag = 1, grow = 0, streak = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const j = this.next, q = this.p[j]; this.next = (j + 1) % MAX;
      q.v.randomDirection().multiplyScalar(speed * spread * (0.3 + Math.random() * 0.7));
      if (dir) q.v.addScaledVector(dir, speed * (0.4 + Math.random() * 0.8));
      q.v.y += up * Math.random();
      q.life = q.max = life * (0.5 + Math.random() * 0.7);
      Object.assign(q, { size: size * (0.6 + Math.random() * 0.8), color, alpha, gravity, drag, grow, streak });
      this.pos.set([at.x, at.y, at.z], j * 3);
    }
  }

  sparks(at, dir, n = 26) {
    this.emit(n, at, { dir, speed: 7.5, size: 0.02, life: 0.42, streak: 0.045, color: [5, 2.6, 0.9] });
    this.emit(1, at, { speed: 0, up: 0, size: 1.5, life: 0.11, color: [2.6, 1.5, 0.6], gravity: 0, grow: 0.8 });
    this.emit(6, at, { dir, speed: 1.6, size: 0.16, life: 0.3, color: [1.3, 0.55, 0.18], gravity: 1, drag: 4, grow: 1 });
  }
  blood(at, dir, n = 22) { this.emit(n, at, { dir, speed: 3.6, spread: 0.7, size: 0.05, life: 0.55, color: [0.2, 0.006, 0.004], alpha: 0.85 }); }
  dust(at, n = 14, k = 1) { this.emit(n, at, { speed: 2.4 * k, up: 1.1 * k, size: 0.45 * k, life: 1.1, color: [0.035, 0.038, 0.046], alpha: 0.2, gravity: -0.3, drag: 3, grow: 1.3 }); }
  heal(at) { this.emit(28, at, { speed: 0.8, up: 2, size: 0.035, life: 1, color: [3, 1.5, 0.35], gravity: -1.5 }); }

  trail(color, segments = 18) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(segments * 6), a = new Float32Array(segments * 2), edge = new Float32Array(segments * 2), idx = [];
    for (let i = 0; i < segments; i++) { edge[i * 2 + 1] = 1; if (i < segments - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 1)); g.setAttribute('e', new THREE.BufferAttribute(edge, 1)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color(...color) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float a,e;varying float k;varying float r;void main(){k=a;r=e;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying float k,r;void main(){float edge=smoothstep(.86,.97,r)*smoothstep(1.,.985,r);gl_FragColor=vec4(c*(k*k*k*edge*2.6+k*k*k*r*r*.16),1.);}' }));
    mesh.frustumCulled = false; mesh.renderOrder = 2;
    this.scene.add(mesh);
    const t = { mesh, pts: [], segments, add(b, tip, on) { this.pts.unshift({ b: b.clone(), t: tip.clone(), a: on ? 1 : 0 }); if (this.pts.length > segments) this.pts.pop(); } };
    this.trails.push(t);
    return t;
  }

  ring(at, { max = 9, speed = 11, color = [3.2, 0.9, 0.2] } = {}) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 72, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color(...color) }, k: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float r;varying float g;void main(){r=(length(position.xz)-.8)/.2;g=atan(position.z,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;uniform float k;varying float r,g;void main(){float n=.7+.3*sin(g*23.)*sin(g*37.+2.);gl_FragColor=vec4(c*k*n*smoothstep(0.,.85,r)*smoothstep(1.,.9,r),1.);}' }));
    mesh.position.set(at.x, 0.06, at.z);
    mesh.renderOrder = 2;
    this.scene.add(mesh);
    const ring = { mesh, r: 0.6, max, speed, hit: false, dead: false };
    this.rings.push(ring);
    return ring;
  }

  update(dt) {
    for (let j = 0; j < MAX; j++) {
      const q = this.p[j];
      if (q.life <= 0) { this.size[j] = 0; this.lineCol.fill(0, j * 6, j * 6 + 6); continue; }
      q.life -= dt;
      q.v.y -= q.gravity * dt; q.v.multiplyScalar(Math.max(0, 1 - q.drag * dt));
      const i = j * 3;
      this.pos[i] += q.v.x * dt; this.pos[i + 1] += q.v.y * dt; this.pos[i + 2] += q.v.z * dt;
      if (this.pos[i + 1] < 0.02) { this.pos[i + 1] = 0.02; q.v.y *= -0.35; q.v.x *= 0.7; q.v.z *= 0.7; }
      const k = Math.max(0, q.life / q.max), f = q.alpha ? k * q.alpha : 0;
      const m = q.alpha ? f : k;
      this.col.set([q.color[0] * m, q.color[1] * m, q.color[2] * m, f], j * 4);
      if (q.streak) {
        const l = j * 6, x = this.pos[i], y = this.pos[i + 1], z = this.pos[i + 2];
        this.linePos.set([x, y, z, x - q.v.x * q.streak, y - q.v.y * q.streak, z - q.v.z * q.streak], l);
        this.lineCol.set([q.color[0] * k, q.color[1] * k, q.color[2] * k, 0, 0, 0], l);
      } else this.lineCol.fill(0, j * 6, j * 6 + 6);
      this.size[j] = q.life > 0 ? q.size * (1 + q.grow * (1 - k)) : 0;
    }
    this.lines.attributes.position.needsUpdate = this.lines.attributes.color.needsUpdate = true;
    for (const n of ['position', 'c', 's']) this.geo.attributes[n].needsUpdate = true;
    for (const t of this.trails) {
      const p = t.mesh.geometry.attributes.position, a = t.mesh.geometry.attributes.a;
      let live = false;
      for (let i = 0; i < t.segments; i++) {
        const q = t.pts[Math.min(i, t.pts.length - 1)];
        if (!q) break;
        p.setXYZ(i * 2, q.b.x, q.b.y, q.b.z); p.setXYZ(i * 2 + 1, q.t.x, q.t.y, q.t.z);
        const k = q.a * (1 - i / (t.segments - 1)); if (k > 0) live = true;
        a.setX(i * 2, k); a.setX(i * 2 + 1, k);
      }
      t.mesh.visible = live; p.needsUpdate = a.needsUpdate = true;
    }
    for (const r of this.rings) {
      r.r += r.speed * dt;
      r.mesh.scale.set(r.r, 1, r.r);
      r.mesh.material.uniforms.k.value = Math.max(0, 1 - r.r / r.max);
      if (r.r >= r.max) { r.dead = true; this.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); }
    }
    this.rings = this.rings.filter((r) => !r.dead);
  }

  clear() {
    this.rings.forEach((r) => { r.max = 0; });
    this.trails.forEach((t) => { t.pts.length = 0; });
    this.p.forEach((q) => { q.life = 0; });
  }
}
