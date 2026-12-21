// Keyboard, mouse and gamepad. Presses are remembered briefly, so an input made
// slightly too early still comes out when the current move ends.
import * as THREE from 'three';

const KEYS = { Space: 'roll', KeyR: 'drink', KeyQ: 'lock', ShiftLeft: 'run', KeyF: 'block', Escape: 'pause' };
const PAD = { 1: 'roll', 5: 'attack', 7: 'heavy', 2: 'drink', 11: 'lock', 4: 'block', 9: 'pause' };
const BUFFER = 0.38;

export class Input {
  constructor(canvas) {
    this.down = new Set(); this.pressed = new Map(); this.look = { x: 0, y: 0 }; this.pad = new Set(); this.stick = { x: 0, y: 0 }; this.time = 0; this.active = false; this.wheel = 0; this.speed = 1; this.flip = 1;
    addEventListener('wheel', (e) => { if (this.active) this.wheel += Math.sign(e.deltaY) * 0.08; }, { passive: true });
    const press = (a) => { this.down.add(a); if (this.active || a === 'pause') this.pressed.set(a, this.time); };
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.down.add(e.code);
      if (KEYS[e.code]) press(KEYS[e.code]);
      if (this.active && ['Space', 'Tab', 'AltLeft'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.down.delete(e.code); if (KEYS[e.code]) this.down.delete(KEYS[e.code]); });
    addEventListener('mousedown', (e) => { if (!this.active) return; press(['attack', 'lock', 'heavy'][e.button] || 'none'); });
    addEventListener('mouseup', (e) => this.down.delete(['attack', 'lock', 'heavy'][e.button]));
    addEventListener('mousemove', (e) => { if (document.pointerLockElement === canvas) { this.look.x += e.movementX * 0.0024 * this.speed; this.look.y += e.movementY * 0.0021 * this.speed * this.flip; } });
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('blur', () => this.down.clear());
  }

  poll(dt) {
    this.time += dt;
    const p = navigator.getGamepads?.().find(Boolean);
    if (!p) return;
    for (const [i, a] of Object.entries(PAD)) {
      const on = p.buttons[i]?.pressed;
      if (on && !this.pad.has(a)) { this.pad.add(a); this.pressed.set(a, this.time); } else if (!on) this.pad.delete(a);
    }
    if (p.buttons[1]?.pressed && Math.hypot(p.axes[0], p.axes[1]) > 0.5) this.pad.add('run'); else this.pad.delete('run');
    const dead = (v) => (Math.abs(v) < 0.16 ? 0 : v);
    this.stick.x = dead(p.axes[0]); this.stick.y = dead(p.axes[1]);
    this.look.x += dead(p.axes[2]) * dt * 2.7 * this.speed; this.look.y += dead(p.axes[3]) * dt * 1.9 * this.speed * this.flip;
  }

  held(a) { return this.down.has(a) || this.pad.has(a); }
  take(a) { const t = this.pressed.get(a); if (t === undefined) return false; this.pressed.delete(a); return this.time - t < BUFFER; }
  clear() { this.pressed.clear(); }

  // Wanted direction in the world, relative to where the camera looks.
  move(yaw) {
    const k = (c) => (this.down.has(c) ? 1 : 0);
    const x = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft') + this.stick.x;
    const y = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - this.stick.y;
    const v = new THREE.Vector3(Math.sin(yaw) * y - Math.cos(yaw) * x, 0, Math.cos(yaw) * y + Math.sin(yaw) * x);
    return v.lengthSq() > 1 ? v.normalize() : v;
  }
}
