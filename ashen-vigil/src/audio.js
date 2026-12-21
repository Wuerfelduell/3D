// Plays the sounds listed in manifest.json. The game stays silent if it is missing.
const BASE = './assets/audio-ui/';

export class Audio {
  constructor() { this.buffers = new Map(); this.sounds = {}; this.last = {}; this.music = {}; this.pending = new Set(); }

  async load() {
    try {
      const res = await fetch(BASE + 'manifest.json');
      if (!res.ok) return;
      this.sounds = (await res.json()).sounds;
    } catch (e) { console.warn('Sound list:', e.message); return; }
    this.ctx = new AudioContext();
    const c = this.ctx;
    this.master = c.createGain();
    const limit = c.createDynamicsCompressor();
    this.master.connect(limit).connect(c.destination);
    this.effects = c.createGain(); this.tunes = c.createGain();
    this.effects.connect(this.master); this.tunes.connect(this.master);
    await Promise.all(Object.values(this.sounds).flatMap((s) => s.files).map(async (f) => {
      try { this.buffers.set(f, await c.decodeAudioData(await (await fetch(BASE + f)).arrayBuffer())); } catch (e) { console.warn(f, e.message); }
    }));
  }

  volumes(effects, music) { if (this.ctx) { this.effects.gain.value = effects; this.tunes.gain.value = music; } }

  resume() { this.ctx?.resume(); }

  // `from` is the sound's position and `ear` the camera, used for panning and distance.
  play(name, { at = null, ear = null, delay = 0, limit = 0.045, gain = 1 } = {}) {
    const s = this.sounds[name], c = this.ctx;
    if (!s || c.state !== 'running' || c.currentTime + delay - (this.last[name] ?? -9) < limit) return;
    this.last[name] = c.currentTime + delay;
    const buffer = this.buffers.get(s.files[Math.floor(Math.random() * s.files.length)]);
    if (!buffer) return;
    const node = c.createBufferSource(), g = c.createGain();
    node.buffer = buffer;
    node.playbackRate.value = s.kind === 'sfx' && !name.startsWith('ui') ? 0.96 + Math.random() * 0.08 : 1;
    let level = s.volume * gain, out = g;
    if (at && ear) {
      const dx = at.x - ear.position.x, dz = at.z - ear.position.z, d = Math.hypot(dx, dz) || 1, e = ear.matrixWorld.elements;
      if (s.positional) level *= Math.min(1, 7 / Math.max(d, 1));
      const pan = c.createStereoPanner();
      pan.pan.value = Math.max(-0.7, Math.min(0.7, ((dx * e[0] + dz * e[2]) / d) * 0.7));
      out = g.connect(pan);
    }
    g.gain.value = level;
    node.connect(g); out.connect(this.effects);
    node.start(c.currentTime + delay);
    this.pending.add(node);
    node.onended = () => this.pending.delete(node);
  }

  // Loops start silent and are faded, so the two boss tracks stay in step.
  loop(name) {
    const s = this.sounds[name];
    if (!s || this.music[name]) return this.music[name];
    const buffer = this.buffers.get(s.files[0]);
    if (!buffer) return null;
    const node = this.ctx.createBufferSource(), g = this.ctx.createGain();
    node.buffer = buffer; node.loop = true; g.gain.value = 0;
    node.connect(g).connect(this.tunes); node.start();
    return (this.music[name] = { node, g, volume: s.volume });
  }

  fade(name, level, seconds = 1.5) {
    const m = this.loop(name);
    if (!m) return;
    const t = this.ctx.currentTime;
    m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(level * m.volume, t + seconds);
  }

  // Restarts both boss tracks from the top together.
  restartFight() {
    for (const n of ['boss_phase1', 'boss_phase2']) { this.music[n]?.node.stop(); delete this.music[n]; }
    this.loop('boss_phase1'); this.loop('boss_phase2');
  }

  duck(on) { if (this.ctx) this.master.gain.linearRampToValueAtTime(on ? 0.35 : 1, this.ctx.currentTime + 0.2); }
}
