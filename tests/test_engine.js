// Run: node tests/test_engine.js   (no dependencies, takes a few seconds)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), S = path.join(__dirname, '..', 'src');
const createEngine = require(S + '/engine.js'), createMotifs = require(S + '/motifs.js'), choose = require(S + '/bot.js'), D = require(S + '/data.js');
const E = createEngine(18), M = createMotifs(E); let n = 0, bad = 0;
const check = (name, got, want) => { n++; const ok = got === want; if (!ok) bad++; console.log(ok ? 'ok   ' : 'FAIL ', name, ok ? '' : `got ${got}, want ${want}`); };
const full = f => { const p = f.split(' '); return [p[0], p[1] || 'w', p[2] || '-', p[3] || '-', p[4] || 0, p[5] || 1].join(' '); };
const play = l => { for (const u of l) { const m = E.fromUci(u); if (!m) return false; E.mk(m); } return true; };

// Move counts against published reference values (all promotions included)
for (const [name, fen, d, want] of [
  ['start position, depth 4', E.START, 4, 197281],
  ['castling and pins, depth 3', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
  ['en passant, depth 5', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 5, 674624],
  ['promotions, depth 4', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 4, 422333],
  ['tricky position, depth 3', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379],
]) { E.load(fen); const before = E.fen() + E.key + E.evaluate(); check(name, E.perft(d), want); check(name + ' restores the board', E.fen() + E.key + E.evaluate(), before); }

// Endings
const res = f => { E.load(f); return E.result(); };
check('stalemate', res('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), 'stalemate'); check('checkmate', res('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1'), 'checkmate');
check('bare kings draw', res('8/8/4k3/8/8/3K4/8/8 w - - 0 1'), 'material'); check('king and knight draw', res('8/8/4k3/8/8/3KN3/8/8 w - - 0 1'), 'material'); check('king and pawn play on', res('8/8/4k3/8/8/3KP3/8/8 w - - 0 1'), null);
check('fifty-move rule', res('8/8/4k3/8/8/3KR3/8/8 w - - 100 90'), 'fifty');
E.load(E.START); play('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'.split(' ')); check('threefold repetition', E.result(), 'repetition');
let err = ''; try { E.load('8/8/8/8/8/8/8/K7 w - - 0 1'); } catch (e) { err = e.message; } check('missing king is refused', err, 'Both kings are needed');

// Notation and exchanges
E.load('R6R/8/8/8/8/8/k6K/R7 w - - 0 1'); check('ambiguous moves are spelled out', E.san(E.fromUci('a8d8')), 'Rad8+');
E.load('4k3/8/2p5/3p4/8/8/3R4/3RK3 w - - 0 1'); check('exchange count: rook for a pawn loses', E.see(E.fromUci('d2d5')) < 0, true);
E.load('4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1'); check('exchange count: free queen', E.see(E.fromUci('e4d5')), 950);
E.load('r3k3/8/2N5/8/8/8/8/4K3 w - - 0 1'); E.mk(E.fromUci('c6b4')); E.un(); E.load('r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1'); check('fork is recognised', (M.after(E.sqi('b5'), E.sqi('c7')).fork || []).length, 2);

// Search
for (const [name, fen, want] of [['mate in 1', '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', 'Re8#'], ['mate in 2', '2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R4RK1 w - - 0 1', 'Qg6'], ['queen sacrifice', 'r1bq2rk/pp3pbp/2p1p1pQ/7P/3P4/2PB1N2/PP3PPR/2KR4 w - - 0 1', 'Qxh7+'], ['takes the free queen', '4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1', 'exd5']]) { E.load(fen); check('search: ' + name, E.san(E.think({ time: 4000, depth: 12 })[0].m), want); }

// Bots always return a legal move
for (const b of D.BOTS) { E.load('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'); const x = { ...b, skill: { ...b.skill, t: 100 } }, m = choose(E, x); check(`${b.name} plays a legal move`, E.legal().includes(m), true); }

// Openings and opening trainer
let o = 0; for (const x of D.OPENINGS.concat(D.LINES.map(l => ({ name: l.name, moves: l.line.split(' ') })))) { E.load(E.START); for (const s of x.moves) { const m = E.parse(s); if (!m || E.san(m) !== s) { console.log('  bad opening move', x.name, s); o++; break; } E.mk(m); } } check('every opening line is legal', o, 0);

// Lessons: every solution is legal and does what the text says
for (const c of D.COURSES) { let p = 0; c.steps.forEach((s, i) => { E.load(full(s.fen)); const fail = t => { p++; console.log('  ', c.id, i + 1, t); }; if (E.attacked(E.K[E.side ^ 1], E.side)) fail('impossible position');
  if (s.k === 'move') for (const u of s.sol) { const m = E.fromUci(u); if (!m) { fail('illegal ' + u); continue; } E.mk(m); if (s.mate && E.result() !== 'checkmate') fail(u + ' is not mate'); E.un(); }
  if (s.k === 'line') { if (!play(s.sol)) fail('illegal line'); if (s.sol.length % 2 === 0) fail('must end on your move'); if (c.id === 'mates' && E.result() !== 'checkmate') fail('not mate'); } if (s.k === 'quiz' && !(s.a < s.opts.length)) fail('bad answer'); }); check(`lessons: ${c.title}`, p, 0); }
for (const d of D.DRILLS) { E.load(d.fen); const s = E.think({ time: 400 })[0].s; check(`drill: ${d.title}`, d.goal === 'draw' ? Math.abs(s) < 60 : s > 200, true); }

// Puzzles: legal, end on the solver's move, and the promised mates are real
let pz = 0; const lines = fs.readFileSync(S + '/puzzles.txt', 'utf8').trim().split('\n'), seen = new Set(); for (const l of lines) { const [r, th, fen, mv] = l.split('|'), m = mv.split(' '); const why = seen.has(fen) ? 'duplicate' : (E.load(full(fen)), !play(m)) ? 'illegal' : m.length % 2 ? 'wrong length' : !(+r >= 400 && +r <= 2300) ? 'rating' : /mate/.test(th) !== (E.result() === 'checkmate') ? 'mate label' : /mate(\d)/.test(th) && +th.match(/mate(\d)/)[1] !== m.length / 2 ? 'mate count' : ''; seen.add(fen); if (why) { pz++; console.log('  puzzle', why, l); } } check(`all ${lines.length} puzzles are sound`, pz, 0);

let built = true; try { execFileSync(process.execPath, [path.join(__dirname, '..', 'tools', 'build.js'), '--check'], { stdio: 'pipe' }); } catch (e) { built = false; } check('index.html matches src/', built, true);
console.log(bad ? `FAILED (${bad} of ${n})` : `OK (${n} tests)`); process.exit(bad ? 1 : 0);
