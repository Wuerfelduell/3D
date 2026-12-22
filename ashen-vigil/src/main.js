import * as THREE from 'three';
import { World } from './world.js';
import { Effects } from './effects.js';
import { loadFighter } from './fighters.js';
import { loadErmittler } from './ermittler.js';
import { Player, Boss, separate, contain } from './combat.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Bot } from './bot.js';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const canvas = $('view');
const BOSS_NAME = { de: 'Der Aschenwächter', en: 'The Ashen Warden' };
const STORE = 'ashen-vigil-settings';
const saved = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
const { clamp } = THREE.MathUtils;

async function loadUI(onSettings) {
  try {
    const { GameUI } = await import('../assets/audio-ui/ui/ui.js');
    return new GameUI($('ui'), { assetBase: './assets/audio-ui/', title: 'ASHEN VIGIL', lang: 'de', settings: saved(), onSettings });
  } catch (e) {
    console.warn('Interface not found:', e.message);
    const { PlainUI } = await import('./plain-ui.js');
    return new PlainUI($('ui'));
  }
}

class Game {
  constructor() {
    this.tmp = new THREE.Vector3();
    this.camYaw = Math.PI; this.camPitch = 0.2; this.free = { x: 0, y: 0, rest: 0 }; this.lockYaw = Math.PI; this.lockPitch = 0.2; this.side = 0.35; this.zoom = 1; this.camAt = new THREE.Vector3(); this.camPos = new THREE.Vector3(0, 3, 15);
    this.mode = 'title'; this.locked = false; this.waiting = true; this.freeze = 0; this.trauma = 0; this.slow = 1; this.flashLeft = 0;
    this.stats = { dodges: 0, parries: 0, staggers: 0 };
    this.timers = [];
  }

  async init() {
    this.world = new World(canvas);
    this.audio = new Audio();
    const data = fetch('./assets/characters/hits.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    const [, knight, warden, hits, ui] = await Promise.all([this.world.init(), query.get('hero') === 'ermittler' ? loadErmittler() : loadFighter('./assets/characters/knight.glb', 'knight'), loadFighter('./assets/characters/boss.glb', 'boss'), data, loadUI((s) => this.apply(s)), this.audio.load()]);
    this.ui = ui;
    this.world.scene.add(knight.root, warden.root);
    this.world.lightByFire(this.world.scene);
    this.fx = new Effects(this.world.scene, this.world.pixel);
    this.player = new Player(this, knight, hits);
    this.boss = new Boss(this, warden, hits);
    this.input = query.has('bot') ? new Bot(this, Number(query.get('bot') || 0.8)) : new Input(canvas);
    this.apply(ui.settings || {}, false);
    $('ui').addEventListener('ui-sound', (e) => { this.audio.resume(); this.sound(e.detail); });
    canvas.addEventListener('click', () => { if (this.mode === 'fight') this.grab(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && this.mode === 'fight' && !query.has('bot')) this.pause(); });
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && !e.repeat && this.mode === 'pause' && performance.now() - this.pausedAt > 250) { this.sound('ui_back'); this.resume(); } });
    this.reset();
    this.update(0.001);
    this.world.renderer.compile(this.world.scene, this.world.camera);
  }

  // Settings from the menu. They are stored in the browser profile next to the game.
  apply(s, store = true) {
    this.settings = s;
    if (store) try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { console.warn('Settings not saved:', e.message); }
    this.input.speed = s.mouseSensitivity ?? 1; this.input.flip = s.invertY ? -1 : 1;
    this.audio.volumes(s.sfxVolume ?? 1, s.musicVolume ?? 1);
    window.pace?.limits(s.quality);
    if (!this.waiting && this.mode !== 'over') this.ui.showBoss(this.bossName());
  }
  bossName() { return BOSS_NAME[this.settings.language] || BOSS_NAME.de; }

  /* ----- flow ----- */

  title() {
    this.mode = 'title';
    this.ui.showTitle(() => { this.audio.resume(); this.audio.fade('title_theme', 0, 1.5); this.begin(); });
    addEventListener('pointerdown', () => { this.audio.resume(); if (this.mode === 'title') this.audio.fade('title_theme', 1, 1); }, { once: true });
  }

  reset() {
    this.timers.forEach(clearTimeout); this.timers = [];
    this.fx.clear(); this.player.reset(); this.boss.reset();
    Object.assign(this, { locked: false, waiting: true, freeze: 0, slow: 1, trauma: 0, camYaw: Math.PI, camPitch: 0.17 });
    this.world.desat = 0; this.world.hurt = 0; this.world.emberHeat.value = 0;
    this.ui.hideBoss(); this.input.clear();
    this.hud();
  }

  begin() {
    this.reset();
    this.world.fade = 1;
    this.mode = 'fight'; this.input.active = true;
    this.audio.duck(false); this.audio.restartFight(); this.audio.fade('arena_loop', 1, 2);
    this.sound('sword_draw', { delay: 0.3 });
    this.grab();
  }

  grab() {
    // Raw mouse movement, without Windows pointer acceleration, where the browser offers it.
    if (query.has('bot') || document.pointerLockElement) return;
    Promise.resolve(canvas.requestPointerLock({ unadjustedMovement: true })).catch(() => Promise.resolve(canvas.requestPointerLock()).catch(() => {})); }
  release() { this.input.active = false; if (document.pointerLockElement) document.exitPointerLock(); }

  pause() {
    this.mode = 'pause'; this.pausedAt = performance.now(); this.release(); this.audio.duck(true);
    this.ui.showPause(() => this.resume(), () => { this.ui.hidePause(); this.begin(); });
  }

  resume() { this.ui.hidePause(); this.mode = 'fight'; this.input.active = true; this.input.clear(); this.audio.duck(false); this.grab(); }

  later(seconds, fn) { this.timers.push(setTimeout(fn, seconds * 1000)); }

  wake() {
    this.waiting = false; this.locked = true;
    this.boss.wake(); this.ui.showBoss(this.bossName()); this.audio.fade('boss_phase1', 1, 1);
  }

  phaseTwo() { this.audio.fade('boss_phase1', 0, 1.5); this.audio.fade('boss_phase2', 1, 1.5); this.world.emberHeat.value = 1; }

  playerDied() {
    this.locked = false; this.mode = 'over'; this.slow = 0.45;
    this.audio.fade('boss_phase1', 0, 0.5); this.audio.fade('boss_phase2', 0, 0.5);
    this.later(1.3, () => { this.release(); this.sound('you_died'); this.ui.hideBoss(); this.ui.showDeath(() => this.begin()); });
  }

  bossDied() {
    this.locked = false; this.mode = 'over'; this.slow = 0.3; this.stop(0.18);
    this.audio.fade('boss_phase1', 0, 1); this.audio.fade('boss_phase2', 0, 1);
    this.later(3.4, () => { this.release(); this.sound('victory'); this.ui.hideBoss(); this.ui.showVictory(() => this.begin()); });
  }

  /* ----- feedback ----- */

  sound(name, o = {}) { this.audio.play(name, { ear: this.world.camera, ...o }); }
  stop(t) { this.freeze = Math.max(this.freeze, t); }
  shake(k) { this.trauma = Math.min(1, this.trauma + k); }
  lightFlash(at, power) { const l = this.world.flash; l.position.copy(at); l.intensity = power; }
  separate(p, b) { separate(p, b); }
  contain(a) { contain(a); }

  hud() {
    this.ui.setPlayerHealth(this.player.hp / 100); this.ui.setStamina(clamp(this.player.stamina / 100, 0, 1)); this.ui.setFlasks(this.player.flasks); this.ui.setBoss(this.boss.hp / this.boss.maxHp);
  }

  /* ----- frame ----- */

  update(real) {
    const w = this.world, p = this.player, b = this.boss;
    this.input.poll(real);
    if (this.mode === 'fight') {
      if (this.input.take('pause') && !query.has('bot')) { this.pause(); return; }
      if (this.input.take('lock')) { if (!this.waiting) this.locked = !this.locked; this.sound('lock_on'); }
      if (this.waiting && Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z) < 14.5) this.wake();
    }
    let dt = real;
    if (this.freeze > 0) { this.freeze -= real; dt = real * 0.04; }
    this.slow = Math.min(1, this.slow + real * 0.28);
    dt *= this.slow;
    const steps = Math.max(1, Math.ceil(dt / 0.018));
    for (let i = 0; i < steps; i++) { p.update(dt / steps, this.input); b.update(dt / steps); }
    this.fx.update(dt);
    this.camera(real);
    w.focus.lerpVectors(p.pos, b.pos, 0.4);
    w.feet.value[0].set(p.pos.x, p.pos.z, 0.55); w.feet.value[1].set(b.pos.x, b.pos.z, b.height > 0.1 ? 1.6 : 0.95);
    // In front of the chest, so the glow lights the floor and the knight more than the boss's own cape.
    w.bossLight.position.set(b.pos.x + Math.sin(b.yaw) * 1.9, 1.1, b.pos.z + Math.cos(b.yaw) * 1.9); w.bossLight.intensity = b.glow * 2.2;
    w.flash.intensity *= Math.exp(-14 * real);
    w.hurt = Math.max(p.hp > 0 && p.hp < 30 ? 0.28 : 0, w.hurt - real * 1.6);
    w.fade = Math.max(0, w.fade - real * 0.8);
    w.desat += ((p.dead ? 1 : 0) - w.desat) * Math.min(1, real * 1.5);
    this.hud();
    const at = this.tmp.copy(b.pos).setY(1.9 + b.height).project(w.camera);
    this.ui.setLockOn(this.locked && at.z < 1, (at.x * 0.5 + 0.5) * innerWidth, (0.5 - at.y * 0.5) * innerHeight);
  }

  camera(dt) {
    const c = this.world.camera, p = this.player, b = this.boss, look = this.input.look;
    const ease = (k) => 1 - Math.exp(-k * dt);
    let distance = 4.7;
    if (this.mode === 'title') {
      const t = this.world.time.value * 0.05 + 2.75;
      this.camPos.set(Math.sin(t) * 7.6, 1.15, -8 + Math.cos(t) * 7.6);
      c.position.copy(this.camPos); c.lookAt(b.pos.x, 2.1, b.pos.z);
      this.camAt.copy(p.pos).setY(1.5);
      return;
    }
    if (this.locked && !b.dead) {
      const gap = Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z), to = Math.atan2(b.pos.x - p.pos.x, b.pos.z - p.pos.z);
      const free = this.free;
      this.lockYaw += Math.atan2(Math.sin(to - this.lockYaw), Math.cos(to - this.lockYaw)) * ease(gap < 1.8 ? 3 : 7);
      this.lockPitch += (clamp(0.3 - gap * 0.012, 0.15, 0.28) - this.lockPitch) * ease(4);
      // The mouse can always look around, also while locked on. It drifts back once left alone.
      if (Math.abs(look.x) + Math.abs(look.y) > 0.0005) free.rest = 0.7; else free.rest -= dt;
      free.x = clamp(free.x - look.x, -1.5, 1.5); free.y = clamp(free.y + look.y, -0.35, 0.7);
      if (free.rest <= 0) { free.x *= Math.exp(-3 * dt); free.y *= Math.exp(-3 * dt); }
      this.camYaw = this.lockYaw + free.x; this.camPitch = clamp(this.lockPitch + free.y, -0.25, 1.1);
      distance = 5.1;
    } else { this.camYaw -= look.x; this.camPitch = clamp(this.camPitch + look.y, -0.25, 1.15); this.lockYaw = this.camYaw; this.lockPitch = this.camPitch; this.free.x = this.free.y = 0; }
    this.zoom = clamp(this.zoom + (this.input.wheel || 0), 0.7, 1.4); this.input.wheel = 0;
    distance *= this.zoom;
    // Over the shoulder while locked on, so the knight does not cover the boss.
    this.side += ((this.locked ? 0.95 : 0.35) - this.side) * ease(4);
    look.x = look.y = 0;
    this.camAt.lerp(this.tmp.copy(p.pos).setY(1.55), ease(22));
    const f = new THREE.Vector3(Math.sin(this.camYaw) * Math.cos(this.camPitch), -Math.sin(this.camPitch), Math.cos(this.camYaw) * Math.cos(this.camPitch));
    this.camPos.copy(this.camAt).addScaledVector(f, -distance).addScaledVector(new THREE.Vector3(-f.z, 0, f.x).normalize(), this.side);
    // Stay inside the ring of pillars and above the floor.
    const r = Math.hypot(this.camPos.x, this.camPos.z);
    if (r > 18.4) { this.camPos.x *= 18.4 / r; this.camPos.z *= 18.4 / r; this.camPos.y += Math.min(1.6, (r - 18.4) * 0.5); }
    this.camPos.y = Math.max(0.4, this.camPos.y);
    c.position.copy(this.camPos);
    c.lookAt(this.tmp.copy(this.camAt).addScaledVector(f, 3).addScaledVector(new THREE.Vector3(-f.z, 0, f.x).normalize(), this.side * 0.6).setY(this.camAt.y - Math.sin(this.camPitch) * 3 + (this.locked ? 0.35 : 0.1)));
    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    const s = this.trauma * this.trauma, t = performance.now() * 0.001;
    c.position.x += Math.sin(t * 61) * s * 0.22; c.position.y += Math.sin(t * 73 + 2) * s * 0.22; c.rotateZ(Math.sin(t * 57 + 1) * s * 0.03);
  }
}

/* ---------- picture size follows the frame rate ---------- */

class Pace {
  constructor(world) { this.w = world; this.sum = 0; this.n = 0; this.good = 0; this.ceiling = 1; this.fixed = Number(query.get('scale')) || 0; this.limits(game.settings.quality); if (this.fixed) world.setScale(this.fixed); }
  // The picture size moves inside these limits to hold the frame rate.
  limits(quality) {
    [this.min, this.max] = { low: [0.4, 0.55], medium: [0.5, 0.75], high: [0.8, 1] }[quality] || [0.45, 1];
    this.ceiling = this.max; this.good = 0;
    if (!this.fixed) this.w.setScale(clamp(this.w.scale, this.min, this.max));
  }
  frame(ms) {
    if (ms > 250) return;
    this.sum += ms; this.n++;
    if (this.sum < 1200) return;
    const avg = this.sum / this.n; this.sum = this.n = 0; this.avg = avg;
    if (query.has('fps')) { $('fps').style.display = 'block'; $('fps').textContent = `${(1000 / avg).toFixed(0)} fps  ${this.w.size.join('x')}  ${this.w.renderer.info.render.calls} draws`; }
    if (this.fixed) return;
    if (avg > 22 && this.w.scale > this.min) { this.good = 0; this.ceiling = this.w.scale - 0.05; this.w.setScale(Math.max(this.min, this.w.scale - (avg > 32 ? 0.15 : 0.08))); }
    else if (avg < 17.3 && ++this.good > 4 && this.w.scale + 0.06 <= this.ceiling) { this.good = 0; this.w.setScale(this.w.scale + 0.06); }
  }
}

setInterval(() => fetch('./index.html', { method: 'HEAD' }).catch(() => {}), 20000); // tells the server the game is still open

const game = (window.game = new Game());
try {
  await game.init();
  const pace = (window.pace = new Pace(game.world));
  $('loading').style.opacity = 0; $('loading').style.pointerEvents = 'none';
  game.title();
  if (query.has('bot')) { game.ui.hideTitle(); game.begin(); }
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const ms = now - last; last = now;
    if (game.manual) return;
    pace.frame(ms);
    const dt = clamp(ms / 1000, 0.001, 0.05);
    if (game.mode !== 'pause') game.update(dt);
    game.world.render(game.mode === 'pause' ? 0 : dt);
  };
  requestAnimationFrame(frame);
} catch (e) {
  console.error(e);
  $('loading').textContent = `Could not start: ${e.message}`;
}
