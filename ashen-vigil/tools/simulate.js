// Paste into the page console on ?bot: plays many fights without drawing them.
(async () => {
  game.manual = true;
  const saved = game.audio.play; game.audio.play = () => {};
  const { Bot } = await import('/src/bot.js');
  const rows = [];
  for (const skill of (window.SKILLS || [0, 0.5, 0.8, 0.95])) {
    let wins = 0, time = 0, left = 0; const N = 6; const moves = {}; let nan = 0, hits = 0;
    game.stats = { dodges: 0, parries: 0, staggers: 0 };
    for (let n = 0; n < N; n++) {
      game.input = new Bot(game, skill); game.reset(); game.mode = 'fight';
      let t = 0, last = '';
      while (t < 240 && !game.player.dead && !game.boss.dead) { game.update(1 / 60); t += 1 / 60; if (game.boss.state !== last) { last = game.boss.state; moves[last] = (moves[last] || 0) + 1; } if (!Number.isFinite(game.player.pos.x + game.boss.pos.x + game.camPos.x)) nan++; }
      game.timers.forEach(clearTimeout);
      if (game.boss.dead) wins++; time += t; left += game.boss.hp;
    }
    rows.push({ skill, wins: `${wins}/${N}`, seconds: Math.round(time / N), bossLeft: Math.round(left / N), ...game.stats, nan, moves });
    await new Promise((r) => setTimeout(r));
  }
  game.audio.play = saved; game.begin(); game.manual = false;
  return rows;
})()
