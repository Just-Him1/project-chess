// Renders the pictures in src/art/ with headless Chrome.   node tools/art/render.js [name filter] [quality 0-1] [folder]   Needs Google Chrome and a graphics chip.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), scenes = require('./scenes.js');
const only = new RegExp(process.argv[2] || '.'), q = +process.argv[3] || 1, OUT = process.argv[4] || path.join(__dirname, '..', '..', 'src', 'art'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (!process.argv[2]) delete scenes['icon-knight'];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chess-art-')), bin = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' }), pf = path.join(dir, 'DevToolsActivePort');
  try {
    for (let i = 0; i < 100 && !fs.existsSync(pf); i++) await sleep(100); await sleep(150); const port = fs.readFileSync(pf, 'utf8').split('\n')[0], t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const wait = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; const send = (method, params = {}) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    const ev = async x => { const r = (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description); return r.result.value; };
    await send('Page.enable'); await send('Page.navigate', { url: 'file://' + path.join(__dirname, 'render.html') }); await sleep(800); await ev('init()'); fs.mkdirSync(OUT, { recursive: true });
    for (const n in scenes) if (only.test(n)) { const o = { ...scenes[n] }; o.spp = Math.max(16, Math.round(o.spp * q) & ~1); const u = await ev(`render(${JSON.stringify(o)})`), b = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, n + (/png/.test(o.type || '') ? '.png' : '.webp')), b); console.log(n, (b.length / 1024).toFixed(1) + ' KB'); }
  } finally { ch.kill(); await sleep(300); fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(e => { console.error(e.message); process.exit(1); });
