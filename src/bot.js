// How each bot picks a move: weaker bots look less far ahead, misjudge positions and sometimes get careless.
function chooseBotMove(E, bot, book) {
  const legal = E.legal(), k = bot.skill, G = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s / 6 - .5) * 2.83; }; // roughly normal, sd 0.67
  if (legal.length < 2) return legal[0] || 0;
  if (book) { const m = E.fromUci(book); if (m) return m; }
  if (k.d > 8) { const o = { depth: k.d, time: k.t || 350 }; const l = E.think(o); return l[0].m; }
  const list = E.scoreAll(k.d, { time: 2500 }), top = list[0].s, side = E.side, foe = side ^ 1;
  if (top > E.MATEB && Math.random() > k.b * 1.2) return list[0].m; // most bots see a mate they have found
  if (Math.random() < k.b) { // careless: a natural-looking move without checking the reply
    const seen = list.map(x => ({ m: x.m, s: (E.B[E.mTo(x.m)] ? 60 + E.VAL[E.B[E.mTo(x.m)]] / 6 : 0) + (E.mPromo(x.m) === 5 ? 400 : 0) + Math.random() * 160 + centre(E, x.m) * 5 })).sort((a, b) => b.s - a.s);
    return seen[0].m;
  }
  let best = 0, bs = -1e9; const queenOut = E.ply < 14;
  for (const x of list) {
    const m = x.m, f = E.mFrom(m), t = E.mTo(m), p = E.B[f] & 7; let s = Math.max(-2500, Math.min(2500, x.s)) + G() * k.n * 1.5;
    if (bot.take && E.B[t]) s += bot.take; if (bot.trade && E.B[t] && Math.abs(E.VAL[E.B[t]] - E.VAL[E.B[f]]) < 60) s += bot.trade;
    if (bot.check || (bot.timid && !E.B[t])) { E.mk(m); if (bot.check && E.inCheck()) s += bot.check; E.un(); if (bot.timid && (side ? t >> 4 < 4 : t >> 4 > 3)) s -= 18; }
    if (queenOut && p === 5) s -= 25; if (queenOut && p === 6 && E.mFlag(m) !== 2) s -= 45; if (E.mFlag(m) === 2) s += 35;
    if (E.mPromo(m) && E.mPromo(m) !== 5) s -= 300;
    if (s > bs) { bs = s; best = m; }
  }
  // do not walk into an obvious repetition when winning
  if (top > 250) { E.mk(best); const rep = E.reps() > 1; E.un(); if (rep) { const alt = list.find(x => { E.mk(x.m); const r = E.reps() > 1; E.un(); return !r && x.s > 150; }); if (alt) best = alt.m; } }
  return best;
  function centre(E, m) { const t = E.mTo(m), a = t & 7, b = t >> 4; return 7 - Math.abs(a - 3.5) - Math.abs(b - 3.5); }
}
if (typeof module !== 'undefined') module.exports = chooseBotMove;
