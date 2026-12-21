import http from 'http';import fs from 'fs';import path from 'path';
const A=path.resolve(import.meta.dirname,'..'),T=path.resolve(A,'../../soulslike/node_modules/three');
const mt={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.json':'application/json'};
http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const three=u.startsWith('/three/');const root=three?T:A;const f=path.join(root,three?u.slice(7):u);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 s.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(s)}).listen(8741,'127.0.0.1');
