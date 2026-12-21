// Compares frame cost of a few settings, interleaved so background load affects all of them alike.
(async () => {
  const w = game.world, r = w.renderer, gl = r.getContext(), buf = new Uint16Array(4); game.manual = true;
  const [w0, h0] = w.size;
  const one = () => { const t = performance.now(); w.render(0.001); r.setRenderTarget(w.main); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.HALF_FLOAT, buf); return performance.now() - t; };
  const L = w.fireLights, mirror = (k) => w.mirror.setSize(Math.round(w0 * k), Math.round(h0 * k));
  const cases = { now: [() => {}, () => {}], fires3: [() => { L[3].visible = false; }, () => { L[3].visible = true; }], fires2: [() => { L[3].visible = L[2].visible = false; }, () => { L[3].visible = L[2].visible = true; }], mirrorThird: [() => mirror(0.3), () => mirror(0.42)], noShadowPass: [() => { r.shadowMap.enabled = true; w.moon.shadow.autoUpdate = false; }, () => { w.moon.shadow.autoUpdate = true; }] };
  const out = Object.fromEntries(Object.keys(cases).map((k) => [k, []]));
  for (let n = 0; n < 6; n++) for (const [k, [on, off]] of Object.entries(cases)) { on(); one(); one(); for (let i = 0; i < 5; i++) out[k].push(one()); off(); }
  game.manual = false;
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +v.sort((a, b) => a - b)[v.length >> 1].toFixed(1)]));
})()
