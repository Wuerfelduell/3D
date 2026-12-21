// Combat rules: the player, the boss and how they hurt each other.
import * as THREE from 'three';
import { ARENA_RADIUS } from './world.js';

const V = () => new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const turn = (from, to, max) => from + clamp(wrap(to - from), -max, max);
const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const facing = (yaw, out) => out.set(Math.sin(yaw), 0, Math.cos(yaw));

/* ---------- player ---------- */

const SWINGS = {
  attack_1: { damage: 46, stamina: 19, poise: 22, hits: [[0.34, 0.5]], push: 1.1, next: 'attack_2', sound: 'swing' },
  attack_2: { damage: 52, stamina: 19, poise: 24, hits: [[0.32, 0.5]], push: 1.1, next: 'attack_1', sound: 'swing' },
  attack_heavy: { damage: 108, stamina: 34, poise: 60, hits: [[0.6, 0.8]], push: 1.8, next: 'attack_1', sound: 'swing_heavy' },
};
const REACH = 1.95, HALF_ARC = 1.15;

export class Player {
  static swings = SWINGS;
  constructor(game, fighter, data = {}) { this.game = game; this.f = fighter; this.gait = data.ground_speed_mps?.knight || {};
    for (const [k, w] of Object.entries(data.knight || {})) if (SWINGS[k] && w.length) SWINGS[k].hits = w;
    this.pos = fighter.root.position; this.radius = 0.4; this.vel = V(); this.trail = game.fx.trail([0.55, 0.75, 1.15]); this.reset(); }

  reset() {
    Object.assign(this, { hp: 100, stamina: 100, flasks: 4, state: 'move', t: 0, yaw: Math.PI, speed: 0, rest: 0, step: 0, hitsDone: 0, healed: false, blockAt: -1, dead: false, moved: 0, drained: false });
    this.pos.set(0, 0, 10); this.vel.set(0, 0, 0);
    this.f.play('idle', { fade: 0, restart: true });
  }

  go(state, clip = state, opts) { this.state = state; this.t = 0; this.hitsDone = 0; this.dodged = false; this.f.play(clip, { fade: 0.09, restart: true, ...opts }); }

  spend(n) {
    if (this.stamina <= 0) { this.game.sound('no_stamina', { limit: 0.4 }); return false; }
    this.stamina = Math.max(this.stamina - n, -12); this.rest = 0.55;
    return true;
  }

  get invulnerable() { return this.dead || (this.state === 'roll' && this.t > 0.04 && this.t < 0.46); }

  attack(name) {
    if (!this.spend(SWINGS[name].stamina)) return false;
    const b = this.game.boss;
    if (this.game.locked || (!b.dead && flat(this.pos, b.pos) < 4.2 && Math.abs(wrap(heading(this.pos, b.pos) - this.yaw)) < 1.2)) this.aim = heading(this.pos, b.pos);
    else this.aim = this.wish.lengthSq() > 0.01 ? Math.atan2(this.wish.x, this.wish.z) : this.yaw;
    this.go(name);
    this.game.sound(SWINGS[name].sound, { delay: Math.max(0, SWINGS[name].hits[0][0] - 0.1), at: this.pos });
    return true;
  }

  roll() {
    if (!this.spend(22)) return false;
    this.dir = this.wish.lengthSq() > 0.01 ? Math.atan2(this.wish.x, this.wish.z) : this.yaw;
    this.yaw = this.dir;
    this.go('roll', 'roll', { speed: this.f.duration('roll') / 0.7 });
    this.game.sound('roll', { at: this.pos });
    return true;
  }

  // Start whatever the player pressed last, if the current state allows it.
  act(input) {
    if (input.take('roll') && this.roll()) return true;
    if (input.take('heavy') && this.attack('attack_heavy')) return true;
    const chain = SWINGS[this.state]?.next || 'attack_1';
    if (input.take('attack') && this.attack(chain)) return true;
    if (input.take('drink')) {
      if (this.flasks > 0) { this.go('drink'); this.healed = false; this.game.sound('estus_drink'); return true; }
      this.game.ui.toast('No flasks left');
    }
    return false;
  }

  update(dt, input) {
    const g = this.game, b = g.boss;
    this.t += dt;
    this.wish = input.move(g.camYaw);
    this.rest -= dt;
    if (this.rest <= 0 && !this.dead) this.stamina = Math.min(100, this.stamina + dt * (this.state === 'block' ? 16 : 44));
    const target = V();
    const swing = SWINGS[this.state];

    if (this.dead) { /* stays down */ }
    else if (this.state === 'move' || this.state === 'block') {
      const amount = Math.min(1, this.wish.length());
      const wantBlock = input.held('block') && this.stamina > 0;
      if (!this.act(input)) {
        if (wantBlock && this.state !== 'block') { this.state = 'block'; this.t = 0; } else if (!wantBlock && this.state === 'block') this.state = 'move';
        if (this.stamina <= 0) this.drained = true; else if (this.stamina > 25) this.drained = false;
        const run = input.held('run') && amount > 0.3 && !this.drained && this.state === 'move';
        if (run && !g.waiting) { this.stamina = Math.max(0, this.stamina - 11 * dt); this.rest = Math.max(this.rest, 0.25); }
        const pace = run ? 6.2 : this.state === 'block' ? 1.7 : 3;
        target.copy(this.wish).multiplyScalar(pace);
        const locked = g.locked && !run;
        const goal = locked ? heading(this.pos, b.pos) : amount > 0.05 ? Math.atan2(this.wish.x, this.wish.z) : this.yaw;
        this.yaw = turn(this.yaw, goal, 11 * dt);
        let clip = 'idle', rate = 1;
        if (this.state === 'block' && amount < 0.1) clip = 'block';
        else if (amount > 0.08) {
          clip = run ? 'run' : 'walk'; rate = run ? 1 : 1.25 * amount;
          if (locked) {
            const rel = wrap(Math.atan2(this.wish.x, this.wish.z) - this.yaw);
            clip = Math.abs(rel) < 0.9 ? 'walk' : Math.abs(rel) > 2.25 ? 'walk_back' : rel > 0 ? 'strafe_left' : 'strafe_right';
          }
          // Match the feet to the ground where the art says how fast a clip walks.
          if (this.gait[clip]) rate = clamp((pace * amount) / this.gait[clip], 0.7, 1.9); else if (this.state === 'block') rate *= 0.7;
        }
        this.f.play(clip, { fade: 0.16, speed: rate });
      }
    } else if (this.state === 'roll') {
      const u = this.t / 0.7;
      target.copy(facing(this.dir, V())).multiplyScalar(u < 0.8 ? 8.4 * (1 - u * 0.62) : 2);
      this.vel.copy(target);
      if (u > 0.78 && this.act(input)) { /* chained */ } else if (u >= 1) this.go('move', 'idle', { fade: 0.14 });
    } else if (swing) {
      const [a, z] = swing.hits[Math.min(this.hitsDone, swing.hits.length - 1)];
      if (this.t < a) {
        this.yaw = turn(this.yaw, this.aim, 9 * dt);
        if (this.t > a - 0.22 && flat(this.pos, b.pos) > b.radius + 0.95) target.copy(facing(this.yaw, V())).multiplyScalar(swing.push * 3.4);
      }
      if (this.hitsDone < swing.hits.length && this.t >= a) {
        if (this.reaches(b)) { this.hitsDone++; b.hurt(swing, this); } else if (this.t > z) this.hitsDone++;
      }
      const end = this.f.duration(this.state);
      if (this.t > z && input.take('roll') && this.roll()) { /* escaped */ } else if (this.t > z + 0.1 && this.act(input)) { /* chained */ } else if (this.t >= end) this.go('move', 'idle', { fade: 0.15 });
    } else if (this.state === 'drink') {
      target.copy(this.wish).multiplyScalar(1.1);
      if (!this.healed && this.t > this.f.duration('drink') * 0.6) { this.healed = true; this.flasks--; this.hp = Math.min(100, this.hp + 48); g.fx.heal(V().copy(this.pos).setY(1.1)); }
      if (this.t >= this.f.duration('drink')) this.go('move', 'idle');
    } else if (this.state === 'hit') {
      if (this.t > this.lock * 0.7 && input.take('roll') && this.roll()) { /* escaped */ } else if (this.t >= this.lock) this.go('move', 'idle');
    }

    this.vel.lerp(target, 1 - Math.exp(-(this.state === 'hit' ? 5 : 13) * dt));
    const before = V().copy(this.pos);
    this.pos.addScaledVector(this.vel, dt);
    g.separate(this, b);
    this.moved += flat(before, this.pos);
    if (this.state !== 'roll' && !this.dead && this.moved > (this.vel.length() > 5 ? 1.5 : 1.05)) { this.moved = 0; g.sound('footstep', { at: this.pos }); }
    this.f.root.rotation.y = this.yaw;
    this.f.update(dt);
    const p = V(), q = V();
    if (this.f.weapon(p, q)) this.trail.add(p, q, !!swing && this.t > swing.hits[0][0] - 0.1 && this.t < swing.hits.at(-1)[1] + 0.06);
  }

  reaches(b) {
    return !b.dead && b.height < 1.6 && flat(this.pos, b.pos) < REACH + b.radius && Math.abs(wrap(heading(this.pos, b.pos) - this.yaw)) < HALF_ARC;
  }

  // Returns true when the blow landed or was blocked, false when it was dodged.
  hurt(damage, from, { heavy = false } = {}) {
    const g = this.game;
    if (this.invulnerable) { if (!this.dead && !this.dodged) { this.dodged = true; g.stats.dodges++; } return false; }
    const away = V().subVectors(this.pos, from).setY(0).normalize();
    const chest = V().copy(this.pos).setY(1.2);
    if (this.state === 'block' && Math.abs(wrap(heading(this.pos, from) - this.yaw)) < 1.2) {
      const point = chest.clone().addScaledVector(away, -0.5);
      if (this.t < 0.2) {
        g.sound('parry', { at: this.pos }); g.fx.sparks(point, UP, 44); g.lightFlash(point, 90); g.stop(0.12); g.shake(0.25); g.stats.parries++; g.ui.announce('', 'parry');
        g.boss.addPoise(85);
        return true;
      }
      this.stamina -= damage * (heavy ? 1.25 : 0.9); this.rest = 0.8;
      this.hp -= damage * 0.18; this.vel.addScaledVector(away, heavy ? 7 : 4);
      g.fx.sparks(point, away, 20); g.shake(0.2);
      if (this.stamina <= 0) { this.stamina = 0; g.sound('guard_break', { at: this.pos }); this.lock = 1; this.go('hit', 'hit', { speed: 0.6 }); } else g.sound('block', { at: this.pos });
    } else {
      this.hp -= damage; this.vel.copy(away).multiplyScalar(heavy ? 9 : 5);
      this.lock = heavy ? 0.75 : 0.45;
      this.go('hit', 'hit', { speed: this.f.duration('hit') / this.lock });
      g.fx.blood(chest, away); g.shake(heavy ? 0.55 : 0.32); g.stop(0.07); g.world.hurt = 1;
      g.sound('hit_flesh', { at: this.pos }); g.sound('player_hurt', { at: this.pos });
    }
    if (this.hp <= 0) { this.hp = 0; this.dead = true; this.go('dead', 'death'); g.playerDied(); }
    return true;
  }
}

/* ---------- boss ---------- */

// `hits` are times in the clip; `lunge` is how far the boss may travel to close the gap.
const MOVES = {
  attack_slash: { damage: 23, hits: [[0.9, 1.12]], reach: 4.0, arc: 1.25, lunge: 1.8, range: [0, 4.6], weight: 3 },
  attack_combo: { damage: 19, hits: [[0.6, 0.86], [1.62, 1.95], [2.28, 2.5]], reach: 4.0, arc: 1.25, lunge: 1.5, range: [0, 4.4], weight: 2.4 },
  attack_thrust: { damage: 27, hits: [[0.9, 1.12]], reach: 4.9, arc: 0.42, lunge: 4.4, range: [3, 8.5], weight: 3 },
  attack_slam: { damage: 34, hits: [[1.26, 1.42]], reach: 4.1, arc: 0.6, lunge: 1.4, range: [0, 5], weight: 2, heavy: true, wave: 7.5, impact: 1.3 },
  attack_leap: { damage: 33, hits: [[1.34, 1.5]], reach: 2.9, arc: 3.2, lunge: 13, range: [3.8, 14], weight: 2.2, heavy: true, wave: 6.5, impact: 1.35 },
};

export class Boss {
  constructor(game, fighter, data = {}) {
    const hits = data.boss || {}; this.gait = data.ground_speed_mps?.boss || {};
    this.game = game; this.f = fighter; this.pos = fighter.root.position; this.radius = 0.85; this.maxHp = 900;
    this.moves = Object.fromEntries(Object.entries(MOVES).map(([k, m]) => [k, { ...m, hits: hits[k]?.length ? hits[k] : m.hits }]));
    this.trail = game.fx.trail([0.75, 0.17, 0.035], 14);
    this.vel = V();
    this.reset();
  }

  reset() {
    Object.assign(this, { hp: this.maxHp, poise: 0, state: 'sleep', t: 0, yaw: 0, phase: 1, wait: 0.8, side: 1, dead: false, last: '', height: 0, glow: 0.5, moved: 0, hitsDone: 0, flinch: 0 });
    this.pos.set(0, 0, -8); this.vel.set(0, 0, 0);
    this.f.play('idle', { fade: 0, restart: true });
    this.f.setGlow(0.5);
  }

  go(state, clip = state, opts) { this.state = state; this.t = 0; this.hitsDone = 0; this.f.play(clip, { fade: 0.18, restart: true, ...opts }); }
  wake() { this.go('intro'); this.game.sound('boss_roar', { delay: this.f.duration('intro') * 0.62, at: this.pos }); }
  get rate() { return this.phase === 2 ? 1.17 : 1; }

  addPoise(n) {
    if (this.dead || ['stagger', 'phase2', 'intro'].includes(this.state)) return;
    this.poise += n;
    if (this.poise >= 150) {
      this.poise = 0; this.go('stagger'); this.game.sound('stagger', { at: this.pos }); this.game.stats.staggers++; this.opened = true; this.game.ui.announce('', 'stagger');
    }
  }

  hurt(swing, by) {
    const g = this.game, open = this.state === 'stagger';
    if (this.dead || this.state === 'phase2' || this.state === 'intro') return;
    const damage = Math.round(swing.damage * (open ? 1.6 : 1) * (0.94 + Math.random() * 0.12));
    this.hp = Math.max(0, this.hp - damage);
    const away = V().subVectors(this.pos, by.pos).setY(0).normalize();
    const at = V(), base = V();
    if (!by.f.weapon(base, at)) at.copy(by.pos).setY(1.3);
    at.lerp(V().copy(this.pos).setY(clamp(at.y, 0.9, 2)), 0.45);
    const heavy = swing.poise > 50;
    g.fx.sparks(at, away.clone().negate(), heavy ? 40 : 24); g.fx.blood(at, away, heavy ? 22 : 12);
    g.lightFlash(at, heavy ? 60 : 34); g.stop(heavy || open ? 0.11 : 0.055); g.shake(heavy ? 0.3 : 0.14);
    if (open && this.opened) { this.opened = false; g.ui.announce('', 'crit'); }
    g.sound(open ? 'riposte' : 'hit_boss_armor', { at: this.pos }); if (heavy) g.sound('hit_heavy', { at: this.pos });
    this.flinch = 1;
    if (this.hp <= 0) {
      this.dead = true; this.height = 0; this.go('dead', 'death');
      g.sound('boss_death', { at: this.pos }); g.bossDied();
    } else if (this.phase === 1 && this.hp < this.maxHp * 0.5) {
      this.phase = 2; this.poise = 0; this.height = 0; this.go('phase2');
      g.sound('phase2_roar', { at: this.pos }); g.phaseTwo();
    } else this.addPoise(swing.poise);
  }

  choose(d, angle) {
    let total = 0;
    const list = Object.entries(this.moves).filter(([k, m]) => d >= m.range[0] && d <= m.range[1] && (k !== 'attack_leap' || this.phase === 2 || d > 8)).map(([k, m]) => {
      let w = m.weight * (k === this.last ? 0.25 : 1);
      if (this.phase === 2 && (m.wave || k === 'attack_combo')) w *= 1.6;
      if (Math.abs(angle) > 0.9 && m.arc < 1) w *= 0.3;
      total += w; return [k, w];
    });
    let r = Math.random() * total;
    for (const [k, w] of list) if ((r -= w) <= 0) return k;
    return list[0]?.[0];
  }

  startAttack(name) {
    this.last = name; this.landed = this.struck = false;
    this.from = this.pos.clone();
    this.go(name, name, { speed: this.rate });
    const m = this.moves[name];
    this.game.sound(m.wave ? 'boss_windup' : 'boss_grunt', { at: this.pos, delay: m.wave ? Math.max(0, m.hits[0][0] / this.rate - 1.4) : 0 });
    for (const [a] of m.hits) this.game.sound('boss_swing', { delay: Math.max(0, a / this.rate - 0.12), at: this.pos });
  }

  update(dt) {
    const g = this.game, p = g.player, d = flat(this.pos, p.pos), to = heading(this.pos, p.pos), angle = wrap(to - this.yaw);
    this.t += dt * (this.moves[this.state] ? this.rate : 1);
    this.poise = Math.max(0, this.poise - 2.2 * dt);
    const target = V();
    const m = this.moves[this.state];
    const near = 2.5;

    if (this.state === 'sleep' || this.dead) { /* still */ }
    else if (['intro', 'phase2', 'stagger'].includes(this.state)) {
      if (this.state === 'phase2' && !this.burst && this.t > this.f.duration('phase2') * 0.54) {
        this.burst = true; g.fx.ring(this.pos, { max: 9, speed: 12 }).harmless = true; g.shake(0.8); g.lightFlash(V().copy(this.pos).setY(2), 160); g.sound('ember_burst', { at: this.pos }); g.fx.emit(70, V().copy(this.pos).setY(1.6), { speed: 7, up: 5, size: 0.05, life: 1.6, gravity: 3 });
      }
      if (this.t >= this.f.duration(this.state)) { this.burst = false; this.wait = 0.35; this.go('stalk', 'idle'); }
    } else if (m) {
      const [a, z] = m.hits[Math.min(this.hitsDone, m.hits.length - 1)];
      // Tracks the player while winding up, then commits, so a late roll works.
      if (this.t < a - 0.2 && this.hitsDone < m.hits.length) this.yaw = turn(this.yaw, to, (this.hitsDone ? 1.7 : 2.7) * dt);
      const lead = this.state === 'attack_leap' ? 0.62 : 0.32;
      if (this.t > a - lead && this.t < a && d > near) target.copy(facing(this.yaw, V())).multiplyScalar(Math.min(m.lunge, d - near + 0.2) / lead * this.rate);
      if (this.state === 'attack_leap') this.height = this.t > a - 0.7 && this.t < a ? Math.sin(((this.t - a + 0.7) / 0.7) * Math.PI) * 1.6 : 0;
      if (this.hitsDone < m.hits.length && this.t >= a) {
        if (m.wave && !this.landed && this.t >= m.impact) {
          this.landed = true;
          {
            const at = m.arc > 3 ? this.pos : V().copy(this.pos).addScaledVector(facing(this.yaw, V()), 2.4);
            g.fx.ring(at, { max: m.wave * (this.phase === 2 ? 1.3 : 1) }).from = this; g.fx.dust(at, 26, 1.6); g.fx.emit(36, V().copy(at).setY(0.1), { speed: 5, up: 6, size: 0.035, life: 0.9 });
            g.shake(0.6); g.lightFlash(V().copy(at).setY(0.8), 110); g.sound('slam_impact', { at: this.pos });
          }
        }
        if (!this.struck && d < m.reach && Math.abs(angle) < m.arc && !p.dead && p.hurt(m.damage * (this.phase === 2 ? 1.1 : 1), this.pos, m)) { this.struck = true; } else if (this.t > z) { this.hitsDone++; this.struck = false; }
      }
      if (this.t >= this.f.duration(this.state) * 0.97) {
        this.wait = (this.phase === 2 ? 0.45 : 0.8) + Math.random() * (this.phase === 2 ? 0.6 : 1);
        if (Math.random() < 0.5) this.side *= -1;
        this.go('stalk', 'idle', { fade: 0.25 });
      }
    } else { // stalk: approach, circle, then strike
      this.wait -= dt;
      this.yaw = turn(this.yaw, to, 3.1 * dt);
      if (p.dead) this.f.play('idle', { fade: 0.4 });
      else {
        // Punishes healing from a distance.
        const eager = p.state === 'drink' && d < 9;
        if ((this.wait <= 0 || eager) && Math.abs(angle) < 1) { const k = this.choose(d, angle); if (k && (d < 4.6 || Math.random() < (eager ? 1 : 0.9) * dt * 2.2)) { this.startAttack(k); } }
        if (this.state === 'stalk') {
          if (d > 3.4) { target.copy(facing(this.yaw, V())).multiplyScalar(d > 7 ? 3.6 : 2.5); this.f.play('walk', { fade: 0.25, speed: clamp((d > 7 ? 3.6 : 2.5) / (this.gait.walk || 2.1), 0.8, 1.9) }); }
          else if (this.wait > 0.2) { target.copy(facing(this.yaw + this.side * Math.PI / 2, V())).multiplyScalar(1.4); this.f.play('strafe', { fade: 0.25, speed: this.side }); }
          else this.f.play('idle', { fade: 0.25 });
        }
      }
    }

    // A leap sets its own speed; walking eases in and out.
    if (m && target.lengthSq() > 0) this.vel.copy(target); else this.vel.lerp(target, 1 - Math.exp(-9 * dt));
    this.pos.addScaledVector(this.vel, dt);
    g.contain(this);
    this.moved += this.vel.length() * dt;
    if (this.moved > 1.35 && !this.height) { this.moved = 0; g.sound('boss_step', { at: this.pos }); g.shake(0.035); g.fx.dust(this.pos, 3, 0.6); }
    // Stand-in and final clips both carry the leap height themselves.
    this.f.root.rotation.y = this.yaw;
    this.flinch = Math.max(0, this.flinch - dt * 5);
    this.f.root.rotation.x = -this.flinch * 0.035;
    this.f.update(dt);
    const goal = this.dead ? 0.05 : m && this.t < m.hits.at(-1)[1] ? 1.9 : this.phase === 2 ? 1.35 : 0.55;
    this.glow += (goal - this.glow) * Math.min(1, dt * 5);
    this.f.setGlow(this.glow);
    const q = V(), r = V();
    if (this.f.weapon(q, r)) this.trail.add(q, r, !!m && m.hits.some(([a, z]) => this.t > a - 0.14 && this.t < z + 0.08));

    for (const ring of g.fx.rings) {
      if (ring.harmless || ring.hit || p.dead) continue;
      const rd = flat(ring.mesh.position, p.pos);
      if (Math.abs(rd - ring.r) < 0.45 && rd > 1.2) ring.hit = p.hurt(12, ring.mesh.position, { heavy: true });
    }
  }
}

/* ---------- shared movement rules ---------- */

export function contain(a) {
  const r = Math.hypot(a.pos.x, a.pos.z), max = ARENA_RADIUS - a.radius;
  if (r > max) { a.pos.x *= max / r; a.pos.z *= max / r; }
}

export function separate(p, b) {
  const min = p.radius + b.radius, d = flat(p.pos, b.pos);
  if (!b.dead && b.height < 0.5 && d < min) {
    const x = d > 1e-3 ? (p.pos.x - b.pos.x) / d : 1, z = d > 1e-3 ? (p.pos.z - b.pos.z) / d : 0;
    p.pos.x = b.pos.x + x * min; p.pos.z = b.pos.z + z * min;
  }
  contain(p);
}
