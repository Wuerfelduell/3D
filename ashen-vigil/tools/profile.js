// Paste into the page console: times each part of a frame on the graphics chip.
(async () => {
  const w = game.world, r = w.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  game.manual = true;
  const px = new Uint8Array(4);
  const time = async (fn, n = 12) => { fn(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < n; i++) { fn(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await 0; } return +((performance.now() - t) / n).toFixed(1); };
  const out = {};
  w.setScale(window.S || 0.7); out.size = w.size.join('x');
  out.gpu = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  out.full = await time(() => w.render(0.016));
  const su = r.shadowMap;
  out.main = await time(() => { su.needsUpdate = false; r.setRenderTarget(w.main); r.clear(); r.render(w.scene, w.camera); });
  out.mainPlusShadow = await time(() => { su.needsUpdate = true; r.setRenderTarget(w.main); r.clear(); r.render(w.scene, w.camera); });
  w.noMirror.forEach((o) => (o.visible = false));
  out.mainNoMist = await time(() => { su.needsUpdate = false; r.setRenderTarget(w.main); r.clear(); r.render(w.scene, w.camera); });
  w.noMirror.forEach((o) => (o.visible = true));
  out.mirror = await time(() => { w.floor.visible = false; r.setRenderTarget(w.mirror); r.clear(); r.render(w.scene, w.mirrorCamera); w.floor.visible = true; });
  out.update = await time(() => game.update(0.001));
  game.manual = false;
  return out;
})()
