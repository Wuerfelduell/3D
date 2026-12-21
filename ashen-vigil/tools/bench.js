// Median frame cost at one picture size, with the camera where it is in the fight.
(async () => {
  const w = game.world, r = w.renderer, gl = r.getContext(), px = new Uint16Array(4), out = {};
  game.manual = true; w.renderer.info.autoReset = true;
  const one = () => { const t = performance.now(); w.render(0.001); r.setRenderTarget(w.main); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.HALF_FLOAT, px); return performance.now() - t; };
  for (const s of window.SCALES || [0.7]) {
    w.setScale(s); for (let i = 0; i < 6; i++) one();
    const v = Array.from({ length: 60 }, one).sort((a, b) => a - b);
    out[w.size.join('x')] = { median: +v[30].toFixed(1), slow: +v[54].toFixed(1) };
  }
  return out;
})()
