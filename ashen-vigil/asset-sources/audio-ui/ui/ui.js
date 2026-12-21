// Soulslike interface. No libraries. See ../README.md.
// Menu sounds: the root element fires a "ui-sound" CustomEvent whose detail is "ui_move" or "ui_confirm".
const RULE = `<svg class="rule" viewBox="0 0 760 14" preserveAspectRatio="none"><defs><linearGradient id="g-rule"><stop offset="0" stop-color="#b89a62" stop-opacity="0"/><stop offset=".5" stop-color="#d8bd85"/><stop offset="1" stop-color="#b89a62" stop-opacity="0"/></linearGradient></defs><path d="M0 6.5H362L380 1l18 5.5H760v1H398L380 13l-18-5.5H0z" fill="url(#g-rule)"/></svg>`;

// Eclipsed sun crossed by a downward sword.
const CREST = `<svg class="crest" viewBox="-100 -100 200 200"><defs><linearGradient id="g-steel" x1="0" x2="1"><stop offset="0" stop-color="#f4e8cc"/><stop offset=".5" stop-color="#b9a57c"/><stop offset=".5" stop-color="#6d5a38"/><stop offset="1" stop-color="#3b2f1c"/></linearGradient></defs>
<g fill="none" stroke="#b89a62"><circle r="56" stroke-width="2.5"/><circle r="50" stroke-width=".8"/></g><g fill="#b89a62">${
  Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15})" d="M-2.6-60L0-${i % 2 ? 74 : 90}L2.6-60z"/>`).join('')}</g>
<circle r="49" fill="#080607"/><path d="M-6-46H6V62L0 96L-6 62z" fill="url(#g-steel)" stroke="#080607" stroke-width="2"/>
<path d="M-34-52Q-18-46 0-49Q18-46 34-52L31-41Q16-38 0-39Q-16-38-31-41z" fill="#cdb380" stroke="#080607" stroke-width="2"/>
<path d="M-3.6-50V-78H3.6V-50z" fill="#5b4527" stroke="#080607"/><circle cy="-84" r="6.5" fill="#cdb380" stroke="#080607" stroke-width="2"/></svg>`;

const FLASK = `<svg viewBox="0 0 40 52"><path class="liquid" d="M7 33Q20 28 33 33Q33 47 20 47Q7 47 7 33z" fill="#e8872a"/><path class="liquid" d="M10 35Q20 31 30 35Q29 38 20 38Q11 38 10 35z" fill="#ffd37a"/>
<path d="M15 6H25V18Q36 22 36 34Q36 50 20 50Q4 50 4 34Q4 22 15 18z" fill="#a9c0b01f" stroke="#cdb98e" stroke-width="1.8"/><path d="M13 3H27V8H13z" fill="#8a6c3c" stroke="#0a0808"/><path d="M9 30Q10 24 15 22" fill="none" stroke="#fff8" stroke-width="1.6"/></svg>`;

const LOCK = `<svg viewBox="-17 -17 34 34"><circle r="2.6" fill="#fff6e0"/><g fill="#fff6e0" stroke="#000" stroke-width=".6">${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M-3.4-15.5H3.4L0-8z"/>`).join('')}</g></svg>`;

const TEXT = {
  de: {
    start: 'Arena betreten', settings: 'Einstellungen', paused: 'Pause', resume: 'Weiter', restart: 'Kampf neu starten', back: 'Zurück',
    died: 'DU BIST GESTORBEN', retry: 'Noch einmal', won: 'FEIND BEZWUNGEN', again: 'Erneut kämpfen',
    mouseSensitivity: 'Mausempfindlichkeit', invertY: 'Y-Achse umkehren', sfxVolume: 'Geräusche', musicVolume: 'Musik', quality: 'Bildqualität',
    language: 'Sprache', hints: 'Tastenhinweise', on: 'An', off: 'Aus', auto: 'Automatisch', low: 'Niedrig', medium: 'Mittel', high: 'Hoch', de: 'Deutsch', en: 'English',
    parry: 'Pariert', crit: 'Kritischer Treffer', stagger: 'Gegner taumelt', 'No flasks left': 'Keine Flaschen mehr',
    keys: { move: ['WASD', 'Bewegen'], look: ['Maus', 'Kamera'], run: ['Umschalt', 'Rennen'], roll: ['Leertaste', 'Rolle'], attack: ['Linksklick', 'Angriff'],
      heavy: ['Rechtsklick', 'Schwerer Angriff'], block: ['F', 'Blocken'], lock: ['Q', 'Ziel erfassen'], flask: ['R', 'Flasche'], pause: ['Esc', 'Pause'] },
  },
  en: {
    start: 'Enter the arena', settings: 'Settings', paused: 'Paused', resume: 'Resume', restart: 'Restart the fight', back: 'Back',
    died: 'YOU DIED', retry: 'Try again', won: 'FOE VANQUISHED', again: 'Fight again',
    mouseSensitivity: 'Mouse sensitivity', invertY: 'Invert Y axis', sfxVolume: 'Sound effects', musicVolume: 'Music', quality: 'Picture quality',
    language: 'Language', hints: 'Key hints', on: 'On', off: 'Off', auto: 'Automatic', low: 'Low', medium: 'Medium', high: 'High', de: 'Deutsch', en: 'English',
    parry: 'Parried', crit: 'Critical hit', stagger: 'Enemy staggered',
    keys: { move: ['WASD', 'Move'], look: ['Mouse', 'Camera'], run: ['Shift', 'Run'], roll: ['Space', 'Roll'], attack: ['Left click', 'Attack'],
      heavy: ['Right click', 'Heavy attack'], block: ['F', 'Block'], lock: ['Q', 'Lock on'], flask: ['R', 'Flask'], pause: ['Esc', 'Pause'] },
  },
};
const HINTS = ['attack', 'heavy', 'roll', 'run', 'block', 'lock', 'flask', 'pause'];
const DEFAULTS = { mouseSensitivity: 1, invertY: false, sfxVolume: 1, musicVolume: 1, quality: 'auto', language: 'de', hints: true };
const RANGE = { mouseSensitivity: [.3, 2, .05], sfxVolume: [0, 1, .05], musicVolume: [0, 1, .05] };
const CHOICE = { invertY: [false, true], quality: ['auto', 'low', 'medium', 'high'], language: ['de', 'en'], hints: [true, false] };
const ORDER = ['mouseSensitivity', 'invertY', 'sfxVolume', 'musicVolume', 'quality', 'language', 'hints'];

const act = name => `<button class="nav" data-a="${name}" data-t="${name}"></button>`;
const row = k => RANGE[k]
  ? `<label class="row"><span data-t="${k}"></span><input class="nav" type="range" data-k="${k}" min="${RANGE[k][0]}" max="${RANGE[k][1]}" step="${RANGE[k][2]}"><output></output></label>`
  : `<button class="row nav" data-k="${k}"><span data-t="${k}"></span><i>‹</i><output></output><i>›</i></button>`;
const EMBERS = Array.from({ length: 14 }, (_, i) =>
  `<i class="ember" style="left:${(i * 61.8) % 100}%;--x:${((i * 37) % 24) - 12}vw;--d:${7 + (i * 1.7) % 6}s;--w:-${(i * 2.3) % 12}s"></i>`).join('');

const clamp = v => Math.min(1, Math.max(0, +v || 0));

// Drops unknown or broken stored values, so an old save cannot break the page.
function cleanSettings(s) {
  const out = { ...DEFAULTS };
  for (const k of ORDER) {
    const v = s?.[k];
    if (RANGE[k]) { if (Number.isFinite(v)) out[k] = Math.min(RANGE[k][1], Math.max(RANGE[k][0], v)); } else if (CHOICE[k].includes(v)) out[k] = v;
  }
  return out;
}

export class GameUI {
  constructor(rootElement, { assetBase = '', title = 'ASHEN VIGIL', lang = 'de', settings = {}, onSettings = null } = {}) {
    let l = document.querySelector('link[data-game-ui]');
    if (!l) {
      l = document.createElement('link');
      l.rel = 'stylesheet'; l.dataset.gameUi = '';
      l.href = new URL('ui.css', import.meta.url).href;
      document.head.append(l);
    }
    this.assetBase = assetBase; // kept for the contract; this version loads no images
    this.onSettings = onSettings;
    this.settings = cleanSettings({ language: lang, ...settings });
    const el = this.el = document.createElement('div');
    el.className = 'gui';
    if (!l.sheet) { // stay hidden until styled, otherwise every screen flashes once on load
      el.style.display = 'none';
      l.addEventListener('load', () => { el.style.display = ''; this.menu?.querySelector('.sel')?.focus({ preventScroll: true }); }, { once: true });
    }
    el.innerHTML = `
      <div class="layer hud">
        <div class="low"></div>
        <div class="vitals">
          <div class="bar hp"><div class="track"><div class="ghost"></div><div class="fill"></div></div></div>
          <div class="bar sp"><div class="track"><div class="fill"></div><div class="flash"></div></div></div>
        </div>
        <div class="flask"><div class="slot">${FLASK}</div><div><b>0</b><small><kbd>R</kbd></small></div></div>
        <div class="boss"><div class="name"></div><div class="bar hp"><div class="track"><div class="ghost"></div><div class="fill"></div><div class="notch"></div></div></div></div>
        <div class="hints"></div>
        <div class="lock">${LOCK}</div>
        <div class="announce" role="status"></div>
      </div>
      <div class="toast" role="status"></div>
      <div class="layer menu pause"><div class="box"><h2 data-t="paused"></h2>${RULE}<div class="acts">${act('resume')}${act('settings')}${act('restart')}</div><div class="keys"></div></div></div>
      <div class="layer menu end death"><div class="band"></div><div class="word" data-t="died"></div><div class="acts">${act('retry')}</div></div>
      <div class="layer menu end victory"><div class="band"></div><div class="word" data-t="won"></div><div class="acts">${act('again')}</div></div>
      <div class="layer menu title">${EMBERS}<div class="head">${CREST}<h1></h1>${RULE}</div><div class="acts">${act('start')}${act('settings')}</div><div class="keys"></div></div>
      <div class="layer menu pause settings"><div class="box"><h2 data-t="settings"></h2>${RULE}<div class="rows">${ORDER.map(row).join('')}</div><div class="acts">${act('back')}</div></div></div>`;
    const $ = s => el.querySelector(s);
    $('h1').textContent = title;
    this.n = {
      hud: $('.hud'), low: $('.low'), flask: $('.flask'), flaskN: $('.flask b'), sp: $('.sp'), spFill: $('.sp .fill'),
      hpFill: $('.vitals .hp .fill'), hpGhost: $('.vitals .hp .ghost'),
      boss: $('.boss'), bossName: $('.boss .name'), bossFill: $('.boss .fill'), bossGhost: $('.boss .ghost'),
      lock: $('.lock'), toast: $('.toast'), hints: $('.hints'), announce: $('.announce'),
      title: $('.title'), pause: $('.pause:not(.settings)'), settings: $('.settings'), death: $('.death'), victory: $('.victory'),
    };
    this.v = { hp: 1, sp: 1, boss: 1 };
    this.menu = null; this.from = null; this.timers = {};
    for (const b of el.querySelectorAll('.nav')) {
      b.disabled = true;
      b.addEventListener('pointerenter', () => this.#pick(b));
      b.addEventListener('focus', () => this.#pick(b));
    }
    for (const c of el.querySelectorAll('[data-k]')) {
      const k = c.dataset.k;
      if (RANGE[k]) c.addEventListener('input', () => this.#change(k, +c.value));
      else c.addEventListener('click', () => this.#step(c, 1));
    }
    this.onKey = e => this.#key(e);
    addEventListener('keydown', this.onKey, true);
    this.#renderSettings();
    this.setLanguage(this.settings.language);
    rootElement.append(el);
  }

  #t(key) { return TEXT[this.settings.language][key] ?? key; }
  #sound(name) { this.el.dispatchEvent(new CustomEvent('ui-sound', { detail: name, bubbles: true })); }

  #key(e) {
    if (!this.menu) return;
    if (e.code === 'Escape' && this.menu === this.n.settings) { // one step back, without the game also closing the pause
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) this.#leaveSettings();
      return;
    }
    const items = [...this.menu.querySelectorAll('.nav:enabled')];
    if (!items.length) return;
    const i = items.findIndex(b => b.classList.contains('sel')), cur = items[i];
    if (/^(ArrowUp|ArrowDown|Tab|KeyW|KeyS)$/.test(e.code)) {
      e.preventDefault();
      const d = e.code === 'ArrowUp' || e.code === 'KeyW' || e.shiftKey ? -1 : 1;
      this.#pick(items[i < 0 ? 0 : (i + d + items.length) % items.length]);
    } else if (/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(e.code) && cur?.dataset.k) {
      e.preventDefault();
      const d = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1, k = cur.dataset.k;
      if (RANGE[k]) { cur.value = +cur.value + d * RANGE[k][2]; this.#change(k, +cur.value); } else this.#step(cur, d);
    }
  }

  #pick(b, quiet = false) {
    if (b.disabled || b.classList.contains('sel')) return;
    const old = this.menu?.querySelector('.sel');
    old?.classList.remove('sel'); b.classList.add('sel'); b.focus({ preventScroll: true });
    if (!quiet) this.#sound('ui_move');
  }

  #open(node, actions, delay = 0, first = null) {
    this.n.toast.classList.remove('on');
    this.announcing?.cancel();
    if (this.menu && this.menu !== node) this.#close(this.menu);
    this.menu = node; node.actions = actions; node.classList.add('on');
    const items = [...node.querySelectorAll('.nav')], acts = node.querySelector('.acts');
    clearTimeout(this.timers.menu);
    const arm = () => {
      acts.classList.add('ready');
      for (const b of items) {
        b.disabled = false;
        if (b.dataset.a) b.onclick = () => this.#act(node, b);
      }
      this.#pick(items.find(b => b.dataset.a === first) ?? items[0], true);
    };
    // End screens wait, so a last attack click or roll cannot skip them.
    if (delay) { acts.classList.remove('ready'); items.forEach(b => { b.disabled = true; }); this.timers.menu = setTimeout(arm, delay); } else arm();
  }

  #act(node, b) {
    if (b.disabled) return; // one press only, so a double click cannot start two games
    if (b.dataset.a === 'back') return this.#leaveSettings();
    this.#sound('ui_confirm');
    if (b.dataset.a === 'settings') { this.from = node; return this.#swap(node, () => this.#open(this.n.settings, {})); }
    this.#close(node);
    node.actions[b.dataset.a]?.();
  }

  #leaveSettings() {
    const from = this.from; this.from = null;
    this.#sound('ui_back');
    this.#swap(from, () => this.#open(from, from.actions, 0, 'settings'));
  }

  // Changes between a menu and its settings page at once, so the two pages never show through each other.
  #swap(node, change) {
    const pair = [node, this.n.settings];
    pair.forEach(n => n.classList.add('swap'));
    change();
    void node.offsetWidth; // apply the change before transitions come back
    pair.forEach(n => n.classList.remove('swap'));
  }

  #close(node) {
    node.classList.remove('on');
    node.querySelectorAll('.nav').forEach(b => { b.disabled = true; b.blur(); b.classList.remove('sel'); });
    if (this.menu === node) { this.menu = null; clearTimeout(this.timers.menu); }
  }

  // Closes a menu, and the settings page if it was opened from that menu.
  #dismiss(node) {
    if (this.from === node) { this.from = null; this.#close(this.n.settings); }
    this.#close(node);
  }

  #step(control, d) {
    const k = control.dataset.k, list = CHOICE[k];
    this.#sound('ui_move');
    this.#change(k, list[(list.indexOf(this.settings[k]) + d + list.length) % list.length]);
  }

  #change(k, value) {
    const v = RANGE[k] ? Math.round(value * 100) / 100 : value;
    if (v === this.settings[k]) return;
    this.settings[k] = v;
    if (k === 'language') this.setLanguage(v); else this.#renderSettings();
    this.onSettings?.({ ...this.settings });
  }

  #renderSettings() {
    for (const c of this.el.querySelectorAll('[data-k]')) {
      const k = c.dataset.k, v = this.settings[k], out = c.closest('.row').querySelector('output');
      if (RANGE[k]) {
        const [lo, hi] = RANGE[k];
        c.value = v; c.style.setProperty('--v', `${(v - lo) / (hi - lo) * 100}%`);
        out.textContent = k === 'mouseSensitivity' ? v.toLocaleString(this.settings.language, { minimumFractionDigits: 2 }) : `${Math.round(v * 100)} %`;
      } else out.textContent = this.#t(v === true ? 'on' : v === false ? 'off' : v);
    }
    this.n.hints.classList.toggle('on', this.settings.hints);
  }

  setLanguage(lang) {
    this.settings.language = TEXT[lang] ? lang : 'de';
    const key = id => { const [k, v] = this.#t('keys')[id]; return `<span><kbd>${k}</kbd>${v}</span>`; };
    this.el.lang = document.documentElement.lang = this.settings.language;
    for (const n of this.el.querySelectorAll('[data-t]')) n.textContent = this.#t(n.dataset.t);
    for (const n of this.el.querySelectorAll('.keys')) n.innerHTML = Object.keys(TEXT.en.keys).map(key).join('');
    this.n.hints.innerHTML = HINTS.map(key).join('');
    this.#renderSettings();
  }
  setHints(visible) { this.settings.hints = !!visible; this.#renderSettings(); }

  #bar(key, value, fill, ghost) {
    const v = clamp(value), old = this.v[key];
    if (v === old) return;
    this.v[key] = v;
    fill.style.transform = `scaleX(${v})`;
    if (ghost) { ghost.classList.toggle('snap', v > old); ghost.style.transform = `scaleX(${v})`; }
  }

  showTitle(onStart) { this.n.hud.classList.remove('on'); this.#open(this.n.title, { start: () => { this.hideTitle(); onStart?.(); } }); }
  hideTitle() { this.#dismiss(this.n.title); this.n.hud.classList.add('on'); }
  showPause(onResume, onRestart) { this.#open(this.n.pause, { resume: onResume, restart: onRestart }); }
  hidePause() { this.#dismiss(this.n.pause); }

  setPlayerHealth(v) {
    this.#bar('hp', v, this.n.hpFill, this.n.hpGhost);
    this.n.low.classList.toggle('on', this.v.hp > 0 && this.v.hp <= .25);
  }
  setStamina(v) {
    const was = this.v.sp;
    this.#bar('sp', v, this.n.spFill);
    if (this.v.sp === 0 && was > 0) this.n.sp.classList.add('empty');
    else if (this.v.sp > .15) this.n.sp.classList.remove('empty');
  }
  setFlasks(count) {
    const c = Math.max(0, count | 0);
    if (c === this.v.flasks) return;
    this.v.flasks = c; this.n.flaskN.textContent = c; this.n.flask.classList.toggle('none', c === 0);
  }

  showBoss(name) { this.n.bossName.textContent = name; this.n.boss.classList.add('on'); }
  setBoss(v) { this.#bar('boss', v, this.n.bossFill, this.n.bossGhost); }
  hideBoss() { this.n.boss.classList.remove('on'); }

  showDeath(onRetry) { this.#end(this.n.death, 'retry', onRetry); }
  showVictory(onAgain) { this.#end(this.n.victory, 'again', onAgain); }
  #end(node, name, cb) { this.setLockOn(false); this.n.hud.classList.remove('on'); this.#open(node, { [name]: () => { this.n.hud.classList.add('on'); cb?.(); } }, 2600); }

  toast(text) {
    const n = this.n.toast; n.textContent = this.#t(text); n.classList.add('on');
    clearTimeout(this.timers.toast); this.timers.toast = setTimeout(() => n.classList.remove('on'), 2200);
  }
  /** kind: 'parry' | 'crit' | 'stagger'. Without text, the word for that kind in the current language is shown. */
  announce(text, kind) {
    const n = this.n.announce; n.textContent = text || this.#t(kind); n.dataset.kind = kind;
    this.announcing?.cancel();
    this.announcing = n.animate([
      { opacity: 0, transform: 'translate(-50%,0) scale(1.35)' },
      { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .1, easing: 'ease-out' },
      { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .65 },
      { opacity: 0, transform: 'translate(-50%,-14px) scale(1)' }], { duration: kind === 'stagger' ? 1500 : 1100 });
  }
  setLockOn(visible, x, y) {
    if (visible !== this.v.lock) { this.v.lock = visible; this.n.lock.classList.toggle('on', !!visible); }
    if (visible) this.n.lock.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }

  dispose() { removeEventListener('keydown', this.onKey, true); Object.values(this.timers).forEach(clearTimeout); this.announcing?.cancel(); this.el.remove(); }
}
