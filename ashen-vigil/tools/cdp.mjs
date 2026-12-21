// Dev helper: runs JavaScript in the game window, or saves a picture. Needs --remote-debugging-port=9333.
import { writeFileSync, readFileSync } from 'node:fs';
const [cmd, arg] = process.argv.slice(2);
const page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((p) => p.type === 'page' && p.url.includes('5178'));
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
const send = (method, params) => new Promise((r) => { ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) r(d.result ?? d.error); }; ws.send(JSON.stringify({ id: 1, method, params })); });
if (cmd === 'shot') writeFileSync(arg, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
else { const r = await send('Runtime.evaluate', { expression: cmd === 'file' ? readFileSync(arg, 'utf8') : arg, awaitPromise: true, returnByValue: true }); console.log(JSON.stringify(r.result?.value ?? r)); }
ws.close();
