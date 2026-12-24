// Run: node tests/test_engine.js   (no dependencies)
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const engine = script.split('let me=0')[0]; // everything before the UI
const E = new Function(engine + `;return{load,gen,mk,un,LM,an,att,nm,sqi,LS,K,turn:()=>S,state:()=>B.join()+S+C+EP+HM+K}`)();
let n = 0, bad = 0;
const check = (name, got, want) => { n++; const ok = got === want; if (!ok) bad++; console.log(ok ? 'ok   ' : 'FAIL ', name, ok ? '' : `got ${got}, want ${want}`); };
const perft = d => { if (!d) return 1; let c = 0; for (const m of E.gen(0)) { if (!E.mk(m)) continue; c += perft(d - 1); E.un(); } return c; };
const inCheck = () => !!E.att(E.K[E.turn()], E.turn() ^ 1);
const mv = s => E.LM().find(m => (m & 255) === E.sqi(s.slice(0, 2)) && ((m >> 8) & 255) === E.sqi(s.slice(2)));

// Move counts against published reference values
for (const [name, fen, d, want] of [
  ['start position, depth 4', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 4, 197281],
  ['castling and pins, depth 3', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
  ['en passant, depth 4', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238],
]) { E.load(fen); const before = E.state(); check(name, perft(d), want); check(name + ' restores board', E.state(), before); }
// Reference is 44; this engine only makes queen and knight promotions, so 42
E.load('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'); check('promotions', perft(1), 42);

E.load('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'); check('stalemate: no moves', E.LM().length, 0); check('stalemate: not check', inCheck(), false);

// Lessons: every solution is legal and does what the text says
for (const l of E.LS) {
  E.load(l.fen); const m = mv(l.s); check(`lesson ${l.id} solution is legal`, !!m, true); if (!m) continue;
  E.mk(m); if (l.id > 2) check(`lesson ${l.id} is checkmate`, inCheck() && !E.LM().length, true);
  if (l.id === 2) check('lesson 2 gives check', inCheck(), true);
}
// Search
E.load('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1'); check('search finds mate in 1', E.nm(E.an(3, 5000, E.LM())[0].m), 'Re8');
E.load('4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1'); check('search takes the free queen', E.nm(E.an(3, 5000, E.LM())[0].m), 'exd5');
console.log(bad ? `FAILED (${bad} of ${n})` : `OK (${n} tests)`); process.exit(bad ? 1 : 0);
