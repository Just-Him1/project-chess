// Plays neighbouring bots against each other to check that the ladder is in the right order.
//   node tools/bot_ladder.js <games per pair> <threads> [last bot index] [first bot index]
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), path = require('path');
const { BOTS } = require('../src/data.js');
if (isMainThread) {
  const N = +process.argv[2] || 20, th = +process.argv[3] || 4, last = +process.argv[4] || BOTS.length - 1, first = +process.argv[5] || 0, jobs = [], res = {};
  for (let i = first; i < last; i++) for (let g = 0; g < N; g++) jobs.push([i, i + 1, g]);
  for (let t = 0; t < th; t++) { const w = new Worker(__filename, { workerData: 1 }); const next = () => jobs.length ? w.postMessage(jobs.pop()) : w.terminate(); w.on('message', ([a, s, n]) => { const r = res[a] || (res[a] = { s: 0, n: 0, m: 0 }); r.s += s; r.n++; r.m += n; next(); }); next(); }
  process.on('exit', () => { for (const i in res) { const r = res[i], p = Math.min(.99, Math.max(.01, r.s / r.n)); console.log(`${BOTS[+i + 1].name} (${BOTS[+i + 1].r}) v ${BOTS[i].name} (${BOTS[i].r}): ${(100 * p).toFixed(0)}% over ${r.n} games, about ${Math.round(-400 * Math.log10(1 / p - 1))} Elo stronger, ${Math.round(r.m / r.n / 2)} moves`); } });
} else {
  const createEngine = require('../src/engine.js'), choose = require('../src/bot.js'), E = createEngine(17);
  parentPort.on('message', ([a, b, g]) => { // returns the score of the stronger bot b
    E.load(E.START); for (let i = 0; i < 4; i++) { const l = E.scoreAll(1).slice(0, 8); E.mk(l[Math.random() * l.length | 0].m); }
    let r = null, n = 0; while (!(r = E.result()) && n < 240) { const bot = BOTS[(E.side === 0) === (g % 2 === 0) ? b : a]; E.mk(choose(E, bot)); n++; }
    let s = .5; if (r === 'checkmate') { const winner = E.side ^ 1; s = (winner === 0) === (g % 2 === 0) ? 1 : 0; } else if (!r) { const e = E.evaluate() * (E.side ? -1 : 1) * (g % 2 ? -1 : 1); s = e > 400 ? 1 : e < -400 ? 0 : .5; }
    parentPort.postMessage([a, s, n]);
  });
}
