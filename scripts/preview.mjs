// Development-only UI preview. No site access or real Chrome storage.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { root } from './build.mjs';
const locale = process.env.FOCUS_PREVIEW_LOCALE === 'es' ? 'es' : 'en';
const messages = JSON.parse(await readFile(root + `_locales/${locale}/messages.json`, 'utf8'));
const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
const mock = `const listeners=[];const data={sync:{},local:{focusDiscoveredTimelines:[{id:'tab:research',label:'Research',enabled:true},{id:'tab:friends',label:'Friends',enabled:true}]}}; const area=name=>({get:async keys=>Object.fromEntries((Array.isArray(keys)?keys:[keys]).map(key=>[key,data[name][key]])),set:async values=>{const changes=Object.fromEntries(Object.entries(values).map(([key,newValue])=>[key,{newValue}]));Object.assign(data[name],values);listeners.forEach(f=>f(changes,name));},remove:async key=>{delete data[name][key];listeners.forEach(f=>f({[key]:{}},name));}}); const messages=${JSON.stringify(messages)};window.chrome={storage:{sync:area('sync'),local:area('local'),onChanged:{addListener:f=>listeners.push(f)}},runtime:{getManifest:()=>(${JSON.stringify(manifest)})},i18n:{getUILanguage:()=>${JSON.stringify(locale)},getMessage:(key,sub=[])=>{const a=Array.isArray(sub)?sub:[sub];return (messages[key]?.message||'').replace(/\\$(\\d)/g,(_,i)=>a[Number(i)-1]||'');}}};`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.md': 'text/plain' };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    if (path === '/__mock.js') { res.setHeader('Content-Type', 'text/javascript'); res.end(mock); return; }
    const relative = path === '/' ? 'src/options/index.html' : decodeURIComponent(path).slice(1);
    if (!/^(src\/|icons\/|PRIVACY.md$)/.test(relative)) throw new Error('Not found');
    const file = resolve(root, relative);
    if (!file.startsWith(resolve(root) + sep)) throw new Error('Not found');
    let body = await readFile(file);
    if (relative === 'src/options/index.html') body = Buffer.from(body.toString().replace('<head>', '<head><script src="/__mock.js"></script>').replace('<body>', '<body><p style="text-align:center;color:#d3efb0">LOCAL PREVIEW · synthetic data · not installed</p>'));
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.listen(8765, '127.0.0.1', () => console.log('Synthetic options preview: http://127.0.0.1:8765/src/options/index.html'));
