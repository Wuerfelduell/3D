// Copies finished art and sound into the game. Usage: node tools/sync-assets.mjs [assets folder]
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const game = fileURLToPath(new URL('..', import.meta.url));
const from = process.argv[2] || join(game, '..', 'soulslike-assets');
for (const f of ['characters/knight.glb', 'characters/boss.glb', 'characters/hits.json', 'ermittler/ermittler.glb', 'arena/sky.jpg', 'arena/tiles.jpg', 'arena/arena-look.js', 'arena/ruins', 'arena/schwellenring', 'audio-ui/manifest.json', 'audio-ui/audio', 'audio-ui/ui']) {
  const src = join(from, f), dst = join(game, 'assets', f.replace('ermittler/', 'characters/'));
  if (!existsSync(src)) { console.log('missing', f); continue; }
  mkdirSync(dirname(dst), { recursive: true });
  cpSync(src, dst, { recursive: true, filter: (p) => !p.endsWith('.tmp') });
  console.log('copied ', f);
}
