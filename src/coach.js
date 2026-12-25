// Turns engine numbers into plain-language feedback.
const CLS = {
  brilliant: { n: 'Brilliant', s: '!!', c: '#1fb8a2' }, great: { n: 'Great', s: '!', c: '#4f94d8' }, best: { n: 'Best', s: '★', c: '#5aa845' }, excellent: { n: 'Excellent', s: '✓', c: '#6fae5b' }, good: { n: 'Good', s: '✓', c: '#7f9f77' }, book: { n: 'Book', s: '≡', c: '#a98660' }, forced: { n: 'Forced', s: '→', c: '#8b98a0' },
  inaccuracy: { n: 'Inaccuracy', s: '?!', c: '#e0a800' }, mistake: { n: 'Mistake', s: '?', c: '#ea8330' }, miss: { n: 'Missed win', s: '✕', c: '#e0607e' }, blunder: { n: 'Blunder', s: '??', c: '#d93a32' },
};
const CLS_ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'forced', 'inaccuracy', 'mistake', 'miss', 'blunder'], BAD = new Set(['inaccuracy', 'mistake', 'miss', 'blunder']);
const clsIcon = (c, x) => `<i class="ci ${x || ''}" style="background:${CLS[c].c}" title="${CLS[c].n}">${CLS[c].s}</i>`;

const Coach = (() => {
  const pn = s => M.NAME[E.B[s] & 7], other = '‹opp›';
  // fen: position before the move. before/after: engine results for the positions before and after it.
  // Returns {cls, drop, acc, cp (mover's view), best}
  function judge(fen, uci, before, after, prevDrop) {
    const b = before.lines[0], sec = before.lines[1], same = b.uci === uci; let cp;
    if (!after || !after.lines.length) cp = after && after.end === 'checkmate' ? 30000 : 0; else cp = -after.lines[0].cp;
    if (same && cp < b.cp) cp = isMate(b.cp) || !isMate(cp) ? b.cp : cp; const top = Math.max(b.cp, cp), wb = winPct(top), wp = winPct(cp), drop = Math.max(0, wb - wp); let cls;
    E.load(fen); const m = E.fromUci(uci), n = E.legal().length, cap = E.B[E.mTo(m)], see = E.see(m), stat = E.see(E.fromUci(b.uci));
    if (after && after.end === 'checkmate') cls = 'best'; else if (n === 1) cls = 'forced'; else if (isMate(b.cp) && b.cp > 0 && cp > 0 && !isMate(cp) && mateIn(b.cp) <= 3 && winPct(cp) < 97) cls = 'miss';
    else if (drop <= 1.2 || same) cls = 'best'; else if (drop <= 3) cls = 'excellent'; else if (drop <= 6) cls = 'good'; else if (drop <= 12) cls = 'inaccuracy'; else if (drop <= 22) cls = 'mistake'; else cls = 'blunder';
    if ((cls === 'mistake' || cls === 'blunder') && prevDrop > 10 && wb > 70 && wp > 42) cls = 'miss';
    if (cls === 'best' && same && sec && !(after && after.end)) {
      const gap = wb - winPct(sec.cp);
      if (see <= -150 && !M.loose(E.side).some(x => x.sq === E.mFrom(m)) && wp > 48 && winPct(sec.cp) < 88 && !E.mPromo(m)) cls = 'brilliant';
      else if (gap > 14 && !(cap && see >= 150) && wp > 30) cls = 'great';
    }
    return { cls, drop, acc: moveAcc(drop), cp, best: b.uci };
  }
  let kind = 'other'; // what went wrong in the last bad move explained: mate, hang, tactic, missed, other
  const joinP = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  const mid = s => Math.abs((s & 7) - 3.5) + Math.abs((s >> 4) - 3.5);
  // What is good about playing u in the current position? Leaves the position unchanged. sbj: "your"/"their" owner of the target side
  function merit(u, prev) {
    const m = E.fromUci(u); if (!m) return ''; const f = E.mFrom(m), t = E.mTo(m), p = E.B[f] & 7, cap = E.mFlag(m) === 1 ? 1 : E.B[t] & 7, see = E.see(m), c = E.side, back = c ? 7 : 0, ply = E.phase; let r = '';
    const mine = M.loose(c), hung = mine.find(x => x.sq === f && x.gain >= 150);
    E.mk(m); const res = E.result(), a = res ? null : M.after(f, t);
    if (res === 'checkmate') r = 'is checkmate';
    else if (res) r = 'ends the game in a draw';
    else if (a.fork) r = 'forks ' + joinP(a.fork.slice(0, 3).map(s => 'the ' + pn(s)));
    else if (cap && prev && /x/.test(prev.san) && prev.u.slice(2, 4) === u.slice(2, 4)) r = 'takes back on ' + sn(t);
    else if (cap > 1 && see >= 80) r = 'wins ' + (cap === 1 ? 'a pawn' : `the ${M.NAME[cap]}`);
    else if (a.discovered) r = `uncovers an attack on the ${pn(a.discovered.sq)}`;
    else if (a.skewer) r = `skewers the ${pn(a.skewer.sq)} and the ${pn(a.skewer.to)}`;
    else if (E.mPromo(m)) r = 'promotes a pawn';
    else if (cap && see >= 80) r = 'wins ' + (cap === 1 ? 'a pawn' : `the ${M.NAME[cap]}`);
    else if (a.pin) r = `pins the ${pn(a.pin.sq)} to the ${pn(a.pin.to)}`;
    else if (hung) r = `saves the ${M.NAME[p]}`;
    else if (E.mFlag(m) === 2) r = 'gets the king safe and activates a rook';
    else if (E.inCheck()) r = 'gives check and keeps the initiative';
    else if (a.targets.length && M.gainOn(t).gain < 80) r = `attacks the ${pn(a.targets[0])}`;
    else if (cap) r = `trades ${p === cap ? M.NAME[p] + 's' : 'the ' + M.NAME[p] + ' for the ' + M.NAME[cap]}`;
    else if ((p === 2 || p === 3) && f >> 4 === back) r = 'develops a new piece';
    else if (p === 1 && ply > 16 && [51, 52, 67, 68].includes(t)) r = 'fights for the centre';
    else if (p === 4 && ply > 6) { let own = false; for (let q = 0; q < 8; q++) if (E.B[q * 16 + (t & 7)] === (c ? 9 : 1)) own = true; if (!own) r = 'puts the rook on an open file'; }
    else if (p === 6 && ply <= 8 && mid(t) < mid(f)) r = 'brings the king into the game'; else if (p === 1 && ply <= 8) r = 'pushes a pawn towards promotion';
    if (!r && mine.length) { const now = M.loose(c), d = mine.find(x => x.gain >= 150 && !now.some(y => y.sq === x.sq)); if (d) r = `protects the ${pn(d.sq)} on ${sn(d.sq)}`; }
    E.un(); return r;
  }
  // Text for a judged move. you = the mover is the player.
  function explain(fen, uci, j, before, after, you, prev) {
    E.load(fen); const m = E.fromUci(uci), san = E.san(m), c = E.side, t = E.mTo(m), f = E.mFrom(m), bm = E.fromUci(j.best), bs = E.san(bm), your = you ? 'your' : 'the', They = you ? 'They' : 'You', name = `**${san}**`;
    if (!BAD.has(j.cls)) {
      if (j.cls === 'book') { E.mk(m); const o = Book.name(E.fen()); E.un(); return `${name} is a known opening move${o ? ` (${o.name})` : ''}.`; }
      if (j.cls === 'forced') return `${name} was the only legal move.`;
      const w = merit(uci, prev); const lead = j.cls === 'brilliant' ? `${name}! A real sacrifice, and it works.` : j.cls === 'great' ? `${name} was the only strong move here.` : '';
      if (lead) return lead + (w ? ` It ${w}.` : ''); if (w) return `${name} ${w}.${j.cls === 'good' ? ` ${bs === san ? '' : `**${bs}** was a touch stronger.`}` : ''}`;
      return { best: `${name} is the best move here.`, excellent: `${name} is almost as good as it gets.`, good: `${name} is fine. **${bs}** was a touch stronger.` }[j.cls];
    }
    let why = ''; kind = 'other'; const missM = merit(j.best, prev); E.load(fen); const looseBefore = M.loose(c).map(x => x.sq);
    const defendedByMover = s => E.hits(f, s); const def = M.list(c).filter(s => s !== f && defendedByMover(s)); E.mk(m);
    const r = after && after.lines[0];
    if (j.cls === 'miss' && missM) { why = ''; kind = 'missed'; }
    else if (r && r.cp > MB && (kind = 'mate')) why = `it allows checkmate${mateIn(r.cp) > 1 ? ` in ${mateIn(r.cp)}` : ''}, starting with **${E.san(E.fromUci(r.uci))}**`;
    else if (r) {
      const rm = E.fromUci(r.uci), rt = E.mTo(rm), rs = E.san(rm), cap = E.B[rt] & 7, see = E.see(rm);
      if (cap && see >= 80) { kind = 'hang'; const v = M.NAME[cap]; why = rt === t ? `the ${v} can be taken there with **${rs}**` : def.includes(rt) ? `${your} ${M.NAME[E.B[t] & 7]} was guarding the ${v} on ${sn(rt)}, and now **${rs}** takes it` : looseBefore.includes(rt) ? `the ${v} on ${sn(rt)} was already under attack, and **${rs}** takes it` : `it leaves the ${v} on ${sn(rt)} hanging to **${rs}**`; }
      else { const rf = E.mFrom(rm); E.mk(rm); if (!E.result()) { const a = M.after(rf, rt); if (a.fork || a.skewer || a.discovered || a.pin) kind = 'tactic'; if (a.fork) why = `it walks into **${rs}**, a fork of ${joinP(a.fork.slice(0, 3).map(s => 'the ' + pn(s)))}`; else if (a.skewer) why = `it allows the skewer **${rs}**`; else if (a.discovered) why = `it allows **${rs}**, uncovering an attack on the ${pn(a.discovered.sq)}`; else if (a.pin) why = `it lets ${you ? 'them' : 'the other side'} pin the ${pn(a.pin.sq)} with **${rs}**`; else if (a.targets.some(s => (E.B[s] & 7) < 6)) why = `**${rs}** comes next and hits the ${pn(a.targets.find(s => (E.B[s] & 7) < 6))}`; } E.un(); if (!why) why = `**${rs}** is a strong answer`; }
    }
    E.un(); const better = bs !== san ? ` **${bs}** was better${missM ? `: it ${missM}` : ''}.` : '';
    const mate = before.lines[0].cp > MB; if (kind === 'other' && (mate || /^(wins|forks|skewers|uncovers)/.test(missM))) kind = 'missed'; const head = { inaccuracy: `${name} is a little loose`, mistake: `${name} is a mistake`, blunder: `${name} is a blunder`, miss: `${name} misses a chance` }[j.cls];
    // the verdict is shown as a headline, so the sentence goes straight to the reason
    if (why.startsWith('it ')) return `${name} ${why.slice(3)}.` + (mate ? ` **${bs}** ${mateIn(before.lines[0].cp) === 1 ? 'was checkmate' : `forces mate in ${mateIn(before.lines[0].cp)}`}.` : better);
    return head + (why ? `: ${why}.` : '.') + (mate ? ` **${bs}** ${mateIn(before.lines[0].cp) === 1 ? 'was checkmate' : `forces mate in ${mateIn(before.lines[0].cp)}`}.` : better);
  }
  // Things to notice before moving: what is the opponent threatening?
  function threats(fen) {
    E.load(fen); if (E.inCheck()) { const k = E.K[E.side]; return { text: 'You are in check. Move, block or capture.', arrows: E.attackers(k, E.side ^ 1).map(s => [s, k, 'r']) }; }
    const mate = []; E.mkNull(); for (const m of E.legal()) { E.mk(m); if (E.result() === 'checkmate') mate.push(m); E.un(); } E.unNull();
    if (mate.length) return { text: `Careful: they threaten **checkmate** on ${sn(E.mTo(mate[0]))}.`, arrows: mate.slice(0, 2).map(m => [E.mFrom(m), E.mTo(m), 'r']) };
    const l = M.loose(E.side); if (l.length) return { text: l.length > 1 ? `They are attacking ${joinP(l.slice(0, 3).map(x => `your ${M.NAME[x.piece]} on ${sn(x.sq)}`))}.` : `They want to take your **${M.NAME[l[0].piece]}** on ${sn(l[0].sq)}.`, arrows: l.slice(0, 3).map(x => [E.mFrom(x.m), x.sq, 'r']) };
    return { text: 'No direct threats. Improve your worst piece.', arrows: [] };
  }
  const accuracy = l => { if (!l.length) return 0; const a = l.reduce((s, x) => s + x, 0) / l.length, h = l.length / l.reduce((s, x) => s + 1 / Math.max(x, 4), 0); return Math.round((a + h) / 2); };
  return { get kind() { return kind; }, judge, explain, merit, threats, accuracy };
})();
