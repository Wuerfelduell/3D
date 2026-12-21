// Starts the local server and opens the game in its own full-screen window.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const env = process.env, port = 5178;
const browser = [
  [env.ProgramFiles, 'Google/Chrome/Application/chrome.exe'], [env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'],
  [env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'], [env.ProgramFiles, 'Microsoft/Edge/Application/msedge.exe'],
].filter(([a]) => a).map((p) => join(...p)).find(existsSync);
if (!browser) { console.error('Chrome or Edge is needed to play.'); process.exit(1); }

spawn(process.execPath, [join(here, 'server.mjs'), '--auto-stop'], { cwd: here, detached: true, stdio: 'ignore', windowsHide: true, env: { ...env, PORT: port } }).unref();
const url = `http://localhost:${port}/`;
let ready = false;
for (let i = 0; i < 50 && !ready; i++) {
  ready = await fetch(url, { method: 'HEAD' }).then((r) => r.ok, () => false);
  if (!ready) await new Promise((r) => setTimeout(r, 100));
}
if (!ready) { console.error('The game server did not start.'); process.exit(1); }
if (process.argv.includes('--server-only')) process.exit(0);
const [query = '', ...flags] = process.argv.slice(2);
spawn(browser, [`--app=${url}${query}`, '--start-fullscreen', `--user-data-dir=${join(here, '.profile')}`, '--no-first-run', '--no-default-browser-check', '--disable-features=Translate', ...flags], { detached: true, stdio: 'ignore' }).unref();
