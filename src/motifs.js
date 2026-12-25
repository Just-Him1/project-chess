// Recognises tactical ideas on the board. Used by the coach, game review and the puzzle generator.
function createMotifs(E) {
  'use strict';
  const { B, PL, PC, K, VAL } = E, DIR = { 3: [15, -15, 17, -17], 4: [1, -1, 16, -16], 5: [1, -1, 16, -16, 15, -15, 17, -17] };
  const NAME = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
  const list = c => { const o = []; for (let i = 0; i < PC[c]; i++) o.push(PL[c * 16 + i]); return o; };
  const defended = s => E.attackers(s, B[s] >> 3).length > 0;
  // Best material the side to move can win by capturing on s (0 if nothing)
  function gainOn(s) { let g = 0, mv = 0; for (const m of E.legal()) if (E.mTo(m) === s && (B[s] || E.mFlag(m) === 1)) { const v = E.see(m); if (v > g) { g = v; mv = m; } } return { gain: g, m: mv }; }
  // Pieces of colour c that the other side could win right now by simple captures
  function loose(c) {
    const flip = E.side === c; if (flip) { if (E.inCheck()) return []; E.mkNull(); }
    const best = {}; for (const m of E.legal()) { const t = E.mTo(m); if (B[t] && (B[t] & 7) !== 6) { const v = E.see(m); if (v >= 80 && (!best[t] || v > best[t].gain)) best[t] = { sq: t, piece: B[t] & 7, gain: v, m }; } }
    if (flip) E.unNull(); return Object.values(best).sort((a, b) => b.gain - a.gain);
  }
  // Call after a move has been made: what does the piece on t (just moved from f) do?
  function after(f, t) {
    const p = B[t], c = p >> 3, ty = p & 7, foe = c ^ 1, out = { fork: null, pin: null, skewer: null, discovered: null, check: E.inCheck(), targets: [] };
    const safe = gainOn(t).gain < 80, tg = [];
    for (const s of list(foe)) if (E.hits(t, s)) { const v = B[s] & 7; if (v === 6 || VAL[v] > VAL[ty] + 50 || (v > 1 && !defended(s))) tg.push(s); }
    out.targets = tg; if (safe && tg.length > 1) out.fork = tg.sort((a, b) => VAL[B[b]] - VAL[B[a]]);
    if (DIR[ty] && safe) for (const d of DIR[ty]) {
      let q = t + d, a = -1; while (!(q & 136)) { if (B[q]) { if (B[q] >> 3 !== foe) break; if (a < 0) a = q; else {
        const x = B[a] & 7, y = B[q] & 7;
        if (y === 6 && x > 1) out.pin = { sq: a, to: q, abs: true }; else if (VAL[y] > VAL[x] + 100 && x > 1 && VAL[y] > VAL[ty]) out.pin = out.pin || { sq: a, to: q, abs: false };
        else if ((x === 6 || (VAL[x] > VAL[ty] && VAL[x] > VAL[y])) && y > 1 && (VAL[y] > VAL[ty] - 40 || !defended(q))) out.skewer = { sq: a, to: q };
        break; } } q += d; }
    }
    for (const s of list(c)) { // a line opened by the piece leaving f
      const st = B[s] & 7; if (s === t || !DIR[st]) continue;
      for (const d of DIR[st]) { let q = s + d, via = false; while (!(q & 136)) { if (q === f) via = true; if (B[q]) { if (via && B[q] >> 3 === foe) { const v = B[q] & 7; if (v === 6 || VAL[v] > VAL[st] + 50 || (v > 1 && !defended(q))) out.discovered = { from: s, sq: q }; } break; } q += d; } }
    }
    return out;
  }
  function mateKind(t) { // in a checkmate position, what pattern is it?
    const c = E.side, k = K[c], r = k >> 4, ty = B[t] & 7, back = c ? 7 : 0;
    if (ty === 2) { let blocked = true; for (const d of DIR[5]) { const q = k + d; if (!(q & 136) && (!B[q] || B[q] >> 3 !== c)) blocked = false; } if (blocked) return 'smothered'; }
    if ((ty === 4 || ty === 5) && r === back && t >> 4 === r) return 'backrank';
    return null;
  }
  // Themes for a whole line of moves, starting with the solver's first move (the position is before it)
  function themes(moves) {
    const set = new Set(), me = E.side; let mat = 0; const m0 = material(me);
    let n = 0; const phase = E.phase; if (phase <= 8) set.add('endgame');
    moves.forEach((m, i) => {
      const f = E.mFrom(m), t = E.mTo(m), mine = i % 2 === 0;
      if (mine) { const v = E.see(m); if (v < -80) set.add('sacrifice'); if (E.mPromo(m)) set.add('promotion'); if (i === 0 && B[t] && v >= 200 && !E.attackers(t, B[t] >> 3).length) set.add('hanging'); if (i === 0 && !B[t] && !E.mPromo(m)) { E.mk(m); if (!E.inCheck()) set.add('quiet'); E.un(); } }
      E.mk(m); n++;
      if (mine) { const a = after(f, t); if (a.fork) set.add('fork'); if (a.pin) set.add('pin'); if (a.skewer) set.add('skewer'); if (a.discovered) set.add('discovered'); if (E.result() === 'checkmate') { set.add('mate'); set.add('mate' + ((i >> 1) + 1)); const k = mateKind(t); if (k) set.add(k); } }
    });
    mat = material(me) - m0; while (n--) E.un(); return { set, mat };
  }
  function material(c) { let v = 0; for (const s of list(c)) if ((B[s] & 7) < 6) v += VAL[B[s]]; for (const s of list(c ^ 1)) if ((B[s] & 7) < 6) v -= VAL[B[s]]; return v; }
  return { NAME, list, defended, gainOn, loose, after, mateKind, themes, material };
}
if (typeof module !== 'undefined') module.exports = createMotifs;
