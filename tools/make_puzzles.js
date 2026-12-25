// Mines original puzzles from engine self-play. Not needed to run the app.
//   node tools/make_puzzles.js <seconds> <threads> [lowest rating to keep] > new.txt   then: node tools/merge_puzzles.js new.txt
// Output line: rating|themes|FEN before the opponent's move|opponent move, then the solution (UCI)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const createEngine = require('../src/engine.js'), createMotifs = require('../src/motifs.js');
const win = cp => 1 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp))));
if (isMainThread) {
  const secs = +process.argv[2] || 60, th = +process.argv[3] || 4, min = +process.argv[4] || 0, seen = new Set(), out = []; let left = th;
  for (let i = 0; i < th; i++) { const w = new Worker(__filename, { workerData: { secs, min, i } }); w.on('message', p => { const k = p.fen.split(' ')[0].replace(/\d/g, ''); if (seen.has(k)) return; seen.add(k); out.push(p); if (out.length % 50 === 0) process.stderr.write(out.length + ' '); });
    w.on('error', e => process.stderr.write('\n' + e.stack + '\n')); w.on('exit', () => { if (!--left) { out.sort((a, b) => a.r - b.r); console.log(out.map(p => [p.r, p.th.join(','), p.fen, p.mv.join(' ')].join('|')).join('\n')); } }); }
} else {
  const E = createEngine(18), M = createMotifs(E), end = Date.now() + workerData.secs * 1000, G = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return s / 3 - 1; };
  while (Date.now() < end) {
    E.load(E.START); const noise = workerData.min ? 15 + Math.random() * 90 : 25 + Math.random() * 170, depth = (workerData.min ? 3 : 2) + (Math.random() * 3 | 0); let last = 0;
    for (let ply = 0; ply < 130 && Date.now() < end; ply++) {
      if (E.result()) break;
      if (ply > 8) { const p = tryPuzzle(); if (p) { parentPort.postMessage(p); if (Math.random() < .5) break; } }
      const l = E.scoreAll(depth), pick = l.map(x => ({ m: x.m, s: x.s + G() * (ply < 6 ? 120 : noise) * 1.6 })).sort((a, b) => b.s - a.s)[0].m;
      E.mk(pick); last = pick;
    }
    function tryPuzzle() {
      const q = E.think({ depth: 7, multipv: 2 }); if (!ok(q, 0)) return null;
      if (Math.random() < (workerData.min ? 1 : .9)) { const e = E.scoreAll(1), c = E.B[E.mTo(e[0].m)]; if (e[0].m === q[0].m && c && E.see(e[0].m) > 150) return null; } // plain captures: keep a few
      const line = [], me = E.side; let n = 0, first = null, fin = false;
      for (let step = 0; step < 6; step++) {
        const l = E.think({ nodes: step ? 350000 : 700000, depth: 16, multipv: 2 }); if (!ok(l, step)) break; if (!step) first = l;
        if (step && Math.abs(first[0].s) > E.MATEB && l[0].s < E.MATEB) break;
        line.push(l[0].m); E.mk(l[0].m); n++; if (E.result()) { fin = true; break; }
        const r = E.think({ nodes: 250000, depth: 14 }); line.push(r[0].m); E.mk(r[0].m); n++; if (E.result()) break;
      }
      while (n--) E.un(); if (line.length % 2 === 0) line.pop(); if (!line.length) return null;
      const mate = first[0].s > E.MATEB; if (mate && !fin) return null;
      const T = M.themes(line); if (!mate && T.mat < 90) return null; // must win something visible by the end of the line
      if (T.set.has('hanging') && line.length === 1 && Math.random() < .6) return null;
      if (mate && line.length === 1 && Math.random() < .55) return null;
      let d = 1; for (; d < 12; d++) { const x = E.think({ depth: d }); if (x[0].m === line[0] && x[0].s > 120) break; }
      const S = T.set, len = (line.length + 1) / 2; let r = 330 + 105 * d + 170 * (len - 1);
      if (S.has('quiet')) r += 220; if (S.has('sacrifice')) r += 190; if (S.has('hanging')) r -= 120; if (S.has('discovered')) r += 60; if (mate && len === 1) r -= 60;
      const cap = E.B[E.mTo(line[0])]; if (cap && last && E.mTo(last) === E.mTo(line[0])) r -= 80; r = Math.max(400, Math.min(2300, Math.round(r / 10) * 10));
      if (r < workerData.min) return null;
      const uc = line.map(E.uci); E.un(); const fen = E.fen().split(' ').slice(0, 4).join(' '), o = E.uci(last); E.mk(last);
      return { r, th: [...S].filter(x => x !== 'quiet'), fen, mv: [o, ...uc] };
    }
    function ok(l, step) {
      if (!l[1]) return !!step && l[0] && l[0].s > 200 ; const a = l[0].s, b = l[1].s;
      if (a > E.MATEB) return E.MATE - a <= 7 && b < 600 && b < E.MATEB;
      return a >= 200 && win(a) - win(b) > (step ? .22 : .28) && b < 150;
    }
  }
}
