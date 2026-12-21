// Dev helper: freezes the fight at a named boss move for a picture. Set window.POSE = [state, seconds, phase].
(async () => {
  const [state, at, phase = 1] = window.POSE; game.manual = true;
  game.reset(); game.mode = 'fight'; game.world.fade = 0; game.wake();
  game.player.pos.set(0.6, 0, -3.6); game.boss.pos.set(0, 0, -7); game.boss.phase = phase; game.world.emberHeat.value = phase - 1; game.world.mood = phase - 1;
  game.player.update(0.01, game.input);
  game.boss.startAttack(state);
  game.input = { poll() {}, take: () => false, held: () => false, clear() {}, look: { x: 0, y: 0 }, move: () => game.tmp.clone().set(0, 0, 0) };
  game.player.hp = 1e6;
  for (let t = 0; t < at; t += 1 / 60) { game.update(1 / 60); }
  game.player.hp = 74; game.world.hurt = 0; game.hud();
  game.world.render(1 / 60);
  return [game.boss.state, game.boss.t, game.world.renderer.info.render.triangles];
})()
