// Test player for ?bot. `skill` is the chance to react to an attack.
export class Bot {
  constructor(game, skill = 0.8) { this.g = game; this.skill = skill; this.queue = new Set(); this.hold = new Set(); this.seen = ''; this.active = true; this.look = { x: 0, y: 0 }; }
  poll() {
    const { player: p, boss: b, fx } = this.g, d = Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z), m = b.moves[b.state];
    this.queue.clear(); this.hold.clear();
    this.dir = d > 2.6 ? 1 : 0; this.side = 0;
    if (!this.g.locked) this.queue.add('lock');
    if (m && b.hitsDone < m.hits.length) {
      const id = b.state + b.hitsDone + b.from?.x, eta = (m.hits[b.hitsDone][0] - b.t) / b.rate;
      if (id !== this.seen) { this.seen = id; this.react = Math.random() < this.skill; }
      if (this.react && eta < 0.13 && eta > -0.1) { this.side = 1; this.dir = 0; this.queue.add('roll'); return; }
      if (eta < 0.75 && p.state === 'move') return;
    }
    for (const r of fx.rings) { const gap = Math.hypot(p.pos.x - r.mesh.position.x, p.pos.z - r.mesh.position.z) - r.r; if (!r.harmless && gap > 0.4 && gap < 1.4 && this.react) { this.dir = 1; this.queue.add('roll'); return; } }
    if (p.hp < 45 && p.flasks && (d > 5 || b.state === 'stagger')) this.queue.add('drink');
    else if (p.hp < 45 && p.flasks) this.dir = -1;
    else if (d < 2.9 && p.stamina > 45 && (b.state === 'stagger' || (m && b.hitsDone >= m.hits.length) || (!m && b.wait > 0.35))) this.queue.add(b.state === 'stagger' ? 'heavy' : 'attack');
  }
  held(a) { return this.hold.has(a); }
  take(a) { return this.queue.delete(a); }
  clear() {}
  move(yaw) {
    const v = this.g.tmp.clone().set(Math.sin(yaw) * this.dir - Math.cos(yaw) * this.side, 0, Math.cos(yaw) * this.dir + Math.sin(yaw) * this.side);
    return v;
  }
}
