// Bare interface with the same methods as assets/audio-ui/ui/ui.js, used if that file is missing.
export class PlainUI {
  constructor(root) {
    root.innerHTML = `<div style="position:absolute;left:40px;top:32px"><i id="php"></i><i id="pst"></i><b id="pfl"></b></div><div id="pb" style="position:absolute;left:25%;right:25%;bottom:60px;display:none"><span></span><i style="width:100%"></i></div><button id="pm" style="position:absolute;left:50%;top:55%;transform:translate(-50%,-50%);display:none;pointer-events:auto;font:28px Georgia;padding:14px 34px;color:#e8d9b5;background:#000a;border:1px solid #b89a62;white-space:pre-line"></button><div id="pl" style="position:absolute;width:8px;height:8px;margin:-4px;border-radius:9px;background:#fff"></div><style>#ui i{display:block;height:12px;width:320px;margin:5px 0;transform-origin:left;background:#8d1c14}#ui #pst{background:#4c7a3a;width:240px}</style>`;
    this.q = (s) => root.querySelector(s);
  }
  #menu(text, fn) { const m = this.q('#pm'); m.style.display = 'block'; m.textContent = text; m.onclick = () => { m.style.display = 'none'; fn(); }; }
  showTitle(fn) { this.#menu('ASHEN VIGIL\nEnter the arena', fn); } hideTitle() { this.hidePause(); }
  showPause(fn) { this.#menu('Resume', fn); } hidePause() { this.q('#pm').style.display = 'none'; }
  setPlayerHealth(v) { this.q('#php').style.transform = `scaleX(${v})`; } setStamina(v) { this.q('#pst').style.transform = `scaleX(${v})`; } setFlasks(n) { this.q('#pfl').textContent = `Flasks ${n}`; }
  showBoss(n) { this.q('#pb').style.display = 'block'; this.q('#pb span').textContent = n; } setBoss(v) { this.q('#pb i').style.transform = `scaleX(${v})`; } hideBoss() { this.q('#pb').style.display = 'none'; }
  showDeath(fn) { this.#menu('YOU DIED\nTry again', fn); } showVictory(fn) { this.#menu('FOE VANQUISHED\nFight again', fn); }
  toast() {} announce() {} setLockOn(v, x, y) { const l = this.q('#pl'); l.style.display = v ? 'block' : 'none'; l.style.transform = `translate(${x}px,${y}px)`; }
}
