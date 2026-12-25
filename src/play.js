// Shared stage layout, playing against bots, two players, endgame drills.
const botOf = id => BOTS.find(b => b.id === id);
const TCS = [['0', 'No clock'], ['60+0', '1 min'], ['180+2', '3 | 2'], ['300+0', '5 min'], ['600+0', '10 min'], ['900+10', '15 | 10']];
let cur = null; // the active screen: {leave(), key(e)}
function stage(cls) {
  $('#main').innerHTML = `<div class="stage ${cls || ''}"><div class="bcol"><div class="strip" id="st"></div><div class="brow"><div class="evb" id="evb" hidden><i></i><b></b></div><div class="bw" id="bw"></div></div><div class="strip" id="sb"></div></div><aside class="panel" id="panel"></aside></div>`;
  return { bw: $('#bw'), panel: $('#panel'), top: $('#st'), bot: $('#sb') };
}
function setEval(cp, flip) { const e = $('#evb'); if (!e) return; e.hidden = !setg().evalbar || cp === null; if (e.hidden) return; e.classList.toggle('fl', !!flip); $('i', e).style.height = clamp(isMate(cp) ? (cp > 0 ? 100 : 0) : winPct(cp), 3, 97) + '%'; const b = $('b', e); b.textContent = isMate(cp) ? (mateIn(cp) ? 'M' + mateIn(cp) : '#') : (Math.abs(cp) / 100).toFixed(1); b.className = cp >= 0 ? 'w' : 'b'; }
function captured(fen, c) { // what colour c has taken, and its lead
  const n = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, v = { P: 1, N: 3, B: 3, R: 5, Q: 9 }, have = {}; let lead = 0; for (const ch of fen.split(' ')[0]) if (/[a-z]/i.test(ch)) { have[ch] = (have[ch] || 0) + 1; const k = v[ch.toUpperCase()] || 0; lead += (ch < 'a') === (c === 0) ? k : -k; }
  let h = ''; for (const k of 'PNBRQ') { const x = c === 0 ? k.toLowerCase() : k, miss = n[k] - (have[x] || 0); if (miss > 0) h += `<span class="${c === 0 ? 'cb' : 'cw'}">${Art.piece((c === 0 ? 'b' : 'w') + k).repeat(miss)}</span>`; } return h + (lead > 0 ? `<em>+${lead}</em>` : '');
}
const clockTxt = t => { t = Math.max(0, t); if (t < 10) return '0:0' + (Math.floor(t * 10) / 10).toFixed(1); const s = Math.ceil(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const SAYS = { brilliant: 'is brilliant', great: 'is a great move', best: 'is best', excellent: 'is excellent', good: 'is good', book: 'is a book move', forced: 'is forced', inaccuracy: 'is an inaccuracy', mistake: 'is a mistake', miss: 'is a miss', blunder: 'is a blunder' };
const verdict = (san, cls, x) => `<strong class="verdict">${clsIcon(cls)}<span>${san} ${SAYS[cls]}</span>${x || ''}</strong>`;
const clkHTML = t => [...clockTxt(t)].map(c => `<i${/\d/.test(c) ? '' : ' class="s"'}>${c}</i>`).join('');
function strip(o) { return `${Art.face(o.face)}<div class="who"><b>${esc(o.name)}${o.r ? ` <small>${o.r}</small>` : ''}</b><div class="caps">${o.caps || ''}</div></div>${o.think ? '<span class="think" aria-label="thinking"><i></i><i></i><i></i></span>' : ''}${o.clock !== undefined ? `<span class="clk ${o.on ? 'on' : ''} ${o.low ? 'low' : ''}" data-clk="${o.side}">${clkHTML(o.clock)}</span>` : ''}`; }
function moveList(h, view, startFen) { // two-column score sheet
  if (!h.length) return '<p class="dim pad">Moves will appear here.</p>'; let n = +startFen.split(' ')[5] || 1, black = startFen.split(' ')[1] === 'b', o = '';
  const cell = (m, i) => m ? `<button class="mv ${i === view ? 'on' : ''}" data-i="${i}">${esc(m.san)}${m.cls && (BAD.has(m.cls) || m.cls === 'brilliant' || m.cls === 'great') ? clsIcon(m.cls, 'sm') : ''}</button>` : '<span></span>';
  for (let i = 0; i < h.length;) { o += `<li><span class="n">${n++}</span>`; if (black && i === 0) { o += '<span class="mv dimm">…</span>' + cell(h[0], 0); i = 1; } else { o += cell(h[i], i) + cell(h[i + 1], i + 1); i += 2; } o += '</li>'; } return `<ol class="moves">${o}</ol>`;
}
const scrollMoves = () => { const l = $('.moves'), a = l && $('.on', l); if (!l) return; if (a) { const y = a.offsetTop - l.offsetTop; if (y < l.scrollTop || y > l.scrollTop + l.clientHeight - 34) l.scrollTop = y - l.clientHeight / 2; } else l.scrollTop = 1e6; };

// ---------- choosing a game ----------
let pickBot = null;
function nextBot() { return BOTS.find(b => !D().beat[b.id] && b.r >= D().rating - 60) || BOTS.find(b => !D().beat[b.id]) || BOTS[BOTS.length - 1]; }
const TIERS = [['Beginner', 0, 3], ['Intermediate', 3, 7], ['Advanced', 7, 10], ['Master', 10, 12]];
function pagePlay(arg) {
  if (arg === 'game' && G) return pageGame(); const L = D().last, S = stage('pickp'); pickBot = botOf(arg) || pickBot || botOf(L.bot) || nextBot();
  const board = new Board(S.bw, { canMove: () => false, targets: () => [] });
  const draw = top => {
    const b = pickBot, d = D(), live = d.live && !d.live.over ? d.live : null, sc = $('.pscroll'), y = sc && !top ? sc.scrollTop : 0, clk = L.tc === '0' ? undefined : +L.tc.split('+')[0], flip = L.color === 'b';
    board.setFlip(flip); board.set(START, { anim: false }); S.top.innerHTML = strip({ face: b.id, name: b.name, r: b.r, clock: clk, side: 1 }); S.bot.innerHTML = strip({ face: 'you', name: setg().name || 'You', r: d.rating, clock: clk, side: 0 });
    S.panel.innerHTML = `<div class="ptop"><b>Play bots</b></div>${live ? `<button class="resume" id="res">${Art.face(live.kind === 'bot' ? live.bot : 'you')}<span><b>Continue your game</b><small>${live.kind === 'bot' ? 'Against ' + botOf(live.bot).name : live.kind === 'drill' ? 'Endgame drill' : 'Two players'}, move ${Math.floor(live.h.length / 2) + 1}</small></span>${ic('next')}</button>` : ''}
      <div class="say">${Art.face(b.id)}<p class="bub">${b.say.hi}</p></div><div class="bn"><h2>${b.name} <span>${b.r}</span></h2><button class="edit" id="ed" aria-label="Edit ${b.name}">${ic('edit')}</button><p>${b.style}${b.by ? ` <span class="dim">Inspired by ${b.by}.</span>` : ''}</p></div>
      <div class="pscroll">${TIERS.map(([n, i, j]) => { const l = BOTS.slice(i, j); return `<section class="tier"><h3>${n}<small>${l.filter(x => d.beat[x.id]).length} of ${l.length} beaten</small></h3><div class="bots">${l.map(x => `<button class="bot ${x === b ? 'on' : ''}" data-bot="${x.id}" aria-pressed="${x === b}" aria-label="${x.name}, ${x.r}${d.beat[x.id] ? ', beaten' : ''}">${Art.face(x.id)}<small>${x.r}</small>${d.beat[x.id] ? `<i class="won">${ic('check')}</i>` : ''}</button>`).join('')}</div></section>`; }).join('')}</div>
      <div class="pfoot"><div class="pset"><div class="seg" role="group" aria-label="Your colour">${[['w', 'White'], ['r', 'Random'], ['b', 'Black']].map(([k, t]) => `<button data-col="${k}" aria-pressed="${k === L.color}">${t}</button>`).join('')}</div><select id="tc" aria-label="Clock">${TCS.map(([k, t]) => `<option value="${k}" ${k === L.tc ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <button class="tog" id="cc" role="switch" aria-checked="${setg().coach}"><span><b>Live coach</b></span><i></i></button><button class="btn pri big" id="go">Play</button><button class="btn ghost" id="two">Two players on this screen</button></div>`; $('.pscroll').scrollTop = y;
  };
  draw(1); S.panel.onchange = e => { if (e.target.id === 'tc') { L.tc = e.target.value; Store.save(); draw(); } };
  S.panel.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.bot) { pickBot = botOf(t.dataset.bot); draw(); $(`.bot[data-bot=${pickBot.id}]`).focus({ preventScroll: true }); if (innerWidth < 600) S.panel.scrollIntoView(); } else if (t.dataset.col) { L.color = t.dataset.col; Store.save(); draw(); }
    else if (t.id === 'cc') { setg().coach = !setg().coach; Store.save(); draw(); } else if (t.id === 'res') { G = D().live; go('play/game'); } else if (t.id === 'two') newGame({ kind: 'local', tc: L.tc }); else if (t.id === 'ed') customise(pickBot.id, draw); else if (t.id === 'go') startBot(pickBot.id);
  }; cur = { board };
}
async function startBot(id) { if (D().live && !D().live.over && D().live.h.length > 3 && !await confirmBox('Start a new game?', D().live.cup ? 'Leaving your tournament match counts as a loss, and you will be out of the event.' : 'Your unfinished game will be dropped. It will not affect your rating.', 'Start new')) return; const L = D().last; L.bot = id; const you = L.color === 'r' ? Math.random() * 2 | 0 : L.color === 'b' ? 1 : 0; newGame({ kind: 'bot', bot: id, you, tc: L.tc }); }

// ---------- a game in progress ----------
let G = null;
function newGame(o) {
  const old = D().live; if (old && !old.over && old.cup && old.h.length > 1) toast(cupResult(0), 'trophy'); // walking away from a tournament game forfeits it
  const tc = o.tc && o.tc !== '0' ? o.tc.split('+').map(Number) : null;
  G = { id: Date.now(), kind: o.kind, bot: o.bot || null, you: o.you || 0, tc, clk: tc ? [tc[0], tc[0]] : null, start: o.start || START, h: [], over: null, help: 0, drill: o.drill || null, chat: null, coach: o.kind === 'bot' && !o.cup && setg().coach, cup: o.cup || 0 };
  if (o.kind === 'bot') G.chat = { who: o.bot, t: botOf(o.bot).say.hi }; if (o.drill) G.chat = { who: 'coach', t: DRILLS.find(d => d.id === o.drill).tip };
  D().live = G; Store.save(); Sound.play('start'); if (location.hash === '#/play/game') pageGame(); else go('play/game');
}
const fenAt = i => i < 0 ? G.start : G.h[i].fen, gfen = () => fenAt(G.h.length - 1), turn = f => (f || gfen()).split(' ')[1] === 'b' ? 1 : 0;
function pageGame() {
  const S = stage('play'), g = G; let view = null, tok = 0, busy = false, wait = null, pre = null, before = null, beforeFor = '', tab = 0, hintN = 0, deco = {}, thinking = false, lastTick = performance.now(), lastSec = 0;
  const bot = g.kind === 'bot' ? botOf(g.bot) : g.kind === 'drill' ? { name: 'Defender', id: 'max', r: 0, skill: { d: 16, t: 350 }, open: 'any' } : null;
  const board = new Board(S.bw, { flip: !!g.you, canMove: s => !g.over && view === null && !wait && (bot ? Legal.own(gfen(), s, g.you) : Legal.own(gfen(), s)), targets: s => bot && turn() !== g.you ? preTargets(s) : Legal.targets(gfen(), s), onMove: (f, t) => { onMove(f, t); } });
  function preTargets(s) { const f = gfen().split(' '); f[1] = g.you ? 'b' : 'w'; f[3] = '-'; try { return Legal.targets(f.join(' '), s); } catch (e) { return []; } }
  const vi = () => view === null ? g.h.length - 1 : view, side = () => board.flip ? 1 : 0;
  async function onMove(f, t) {
    if (bot && (turn() !== g.you || busy)) { pre = [f, t]; paint(); return; }
    const u = await Legal.pick(board, gfen(), f, t); if (!u) { board.set(gfen(), { last: lastOf(g.h.length && g.h[g.h.length - 1].u), anim: false }); paint(); return; } mine(u);
  }
  function add(u, ms) { const fen = gfen(), r = playUci(fen, u); if (!r) return null; g.h.push({ u, san: r.san, fen: r.fen }); if (g.tc) { const c = turn(fen); g.clk[c] += g.tc[1]; } soundFor(r.san); say(r.san); hintN = 0; deco = {}; view = null; Store.save(); return r; }
  function mine(u) {
    const fen = gfen(), r = add(u); if (!r) return; pre = null; const i = g.h.length - 1, my = ++tok; if (g.chat && g.chat.act) g.chat = null; show(); if (finishIf(r)) return;
    if (!bot) { if (g.kind === 'local' && setg().rot) { board.setFlip(turn() === 1); } return ask(); }
    if (g.coach) grade(fen, u, i, my).then(stop => { if (my === tok && !stop) botMove(my); }); else botMove(my);
  }
  async function grade(fen, u, i, my) {
    busy = true; const b = beforeFor === fen && before ? await before : await Brain.ask('coach', { cmd: 'think', start: fen, opts: { time: 500, multipv: 2 } }); if (my !== tok || !b || !b.lines.length) { if (my === tok) busy = false; return; }
    const a = await Brain.ask('coach', { cmd: 'think', start: g.h[i].fen, opts: { time: 320, multipv: 1 } }); if (my !== tok || !a) return; busy = false;
    const j = Coach.judge(fen, u, b, a, i ? g.h[i - 1].drop || 0 : 0); if (i < 16 && Book.has(g.h[i].fen) && !['mistake', 'blunder', 'miss'].includes(j.cls)) j.cls = 'book';
    const m = g.h[i]; m.cls = j.cls; m.acc = Math.round(j.acc); m.drop = Math.round(j.drop); m.cp = turn(fen) ? -j.cp : j.cp; m.txt = Coach.explain(fen, u, j, b, a, true, g.h[i - 1]); m.best = j.best;
    g.chat = { who: 'coach', t: m.txt, cls: j.cls, san: m.san }; if ((j.cls === 'blunder' || (j.cls === 'mistake' && D().rating < 700)) && !g.over) { wait = 'blunder'; g.chat.act = 1; Sound.play('bad'); show(); return true; } show();
  }
  async function botMove(my) {
    thinking = true; paintStrips(); const t0 = performance.now(), fen = gfen(), ply = g.h.length; let book = null; if (g.kind === 'bot' && ply < 10 && g.start === START && Math.random() < .55 + bot.r / 5000) book = Book.pick(fen, bot.open, ply);
    const r = await Brain.ask('bot', { cmd: 'bot', start: g.start, moves: g.h.map(m => m.u), bot, book }); if (my !== tok || g.over || cur !== me) return; const pace = g.tc && g.clk[turn()] < 20 ? 150 : 450 + Math.random() * 450; await sleep(Math.max(0, pace - (performance.now() - t0))); if (my !== tok || g.over || cur !== me) return;
    thinking = false; if (!r) { toast('The bot had trouble moving. Please try again.'); return; } const x = add(r.uci); if (!x) return; chatter(x, r.uci); show(); if (finishIf(x)) return; ask(); if (pre) { const p = pre; pre = null; if (Legal.targets(gfen(), p[0]).includes(p[1])) { const f = gfen(); E.load(f); const pr = (E.B[p[0]] & 7) === 1 && (p[1] >> 4 === 0 || p[1] >> 4 === 7); setTimeout(() => { if (gfen() === f && !g.over) mine(sn(p[0]) + sn(p[1]) + (pr ? 'q' : '')); }, 90); } else show(); }
  }
  function chatter(x, u) { if (g.kind !== 'bot' || Math.random() > (g.coach ? .16 : .3)) return; if (/x/.test(x.san)) g.chat = { who: g.bot, t: bot.say.cap }; }
  // analyse quietly while you think, so feedback is instant
  function ask() { if (!g.over && g.coach && bot && turn() === g.you) { beforeFor = gfen(); before = Brain.ask('coach', { cmd: 'think', start: beforeFor, opts: { time: 900, multipv: 2 } }); before.then(b => { if (b && beforeFor === gfen() && view === null && b.lines[0] && !g.over) setEval(g.you ? -b.lines[0].cp : b.lines[0].cp, board.flip); }); } }
  function finishIf(r) { if (!r.end) { E.load(g.start); for (const m of g.h) E.mk(E.fromUci(m.u)); r.end = E.result(); } if (!r.end) return false; const mover = turn() ^ 1; finish(r.end === 'checkmate' ? mover : -1, r.end); return true; }
  function finish(winner, why) {
    if (g.over) return; tok++; thinking = false; wait = null; pre = null; Brain.cancel('bot'); g.over = { w: winner, why }; const d = D(), res = winner < 0 ? .5 : winner === g.you ? 1 : 0; let delta = null, extra = '';
    if (g.kind === 'bot') {
      const Ex = 1 / (1 + Math.pow(10, (bot.r - d.rating) / 400)), K = d.games.length < 20 ? 40 : 24; let x = K * (res - Ex); if (g.help && x > 0) x /= 2; const old = d.rating, rated = g.start === START; if (rated) { if (g.h.length > 5 || res === 1) d.rating = Math.max(100, Math.round(old + x)); delta = d.rating - old; d.peak = Math.max(d.peak, d.rating); d.hist.push([Date.now(), d.rating]); } if (d.hist.length > 400) d.hist.shift();
      const acc = myAcc(); d.games.unshift({ id: g.id, t: Date.now(), bot: g.bot, you: g.you, w: winner, why, start: g.start, m: g.h.map(m => m.u).join(' '), tc: g.tc, r: d.rating, d: delta, acc: acc || null }); if (d.games.length > 200) d.games.length = 200;
      if (res === 1 && rated) { const firstTime = !d.beat[g.bot]; d.beat[g.bot] = (d.beat[g.bot] || 0) + 1; badge('first'); if (g.coach && g.h.length > 20 && !g.h.some(m => m.cls === 'blunder')) badge('clean'); if (acc >= 90 && g.h.length > 20) badge('sharp'); if (bot.r >= old + 200) badge('giant'); if (BOTS.slice(0, 8).every(b => d.beat[b.id])) badge('all'); if (firstTime && g.bot !== 'max') extra = `<p class="tip">${ic('trophy')}<span>First time beating ${bot.name}. Next up: ${(BOTS[BOTS.indexOf(bot) + 1] || bot).name}.</span></p>`; }
      if (g.cup) extra = `<p class="tip">${ic('trophy')}<span>${cupResult(res)}</span></p>`;
      if (d.rating >= 1000) badge('r1000'); g.chat = { who: g.bot, t: res === 1 ? bot.say.lose : res === 0 ? bot.say.win : 'A draw. We should do that again.' };
    }
    let ok = res === 1; if (g.kind === 'drill') { const q = DRILLS.find(x => x.id === g.drill); ok = q.goal === 'draw' ? res >= .5 : res === 1; if (ok) { d.drills[g.drill] = 1; if (DRILLS.every(x => d.drills[x.id])) badge('drills'); } }
    activity(); if (g.kind === 'bot') { dayLog('games'); if (g.h.length > 7) setTimeout(() => { const x = d.games.find(q => q.id === g.id); if (x && (!G || G.over) && !Pending.size) getReview(x); }, 1200); } d.live = null; Store.save(); Sound.play(g.kind === 'local' ? 'win' : ok ? 'win' : res === .5 ? 'draw' : 'lose'); show(); setTimeout(() => { if (cur === me) endBox(res, delta, ok, extra); }, 650);
  }
  const myAcc = () => { const l = g.h.filter((m, i) => m.acc !== undefined).map(m => m.acc); return l.length > 3 ? Coach.accuracy(l) : 0; };
  const WHY = { checkmate: 'by checkmate', stalemate: 'by stalemate', material: 'not enough pieces to mate', fifty: 'by the 50-move rule', repetition: 'by repetition', time: 'on time', resign: 'by resignation' };
  function endBox(res, delta, ok, extra) {
    const d = D(), title = g.kind === 'local' ? (g.over.w < 0 ? 'Draw' : (g.over.w ? 'Black' : 'White') + ' wins') : g.kind === 'drill' ? (ok ? 'Drill complete' : 'Not this time') : res === 1 ? 'You win' : res === 0 ? `${bot.name} wins` : 'Draw', acc = myAcc();
    const c = {}; g.h.forEach(m => { if (m.cls) c[m.cls] = (c[m.cls] || 0) + 1; });
    const b = dialog(`<div class="end"><div class="ehead">${Art.portrait(g.kind === 'bot' ? g.bot : g.kind === 'drill' ? 'max' : 'you')}<div><h2>${title}</h2><p class="dim">${WHY[g.over.why] || ''}</p>${g.kind === 'bot' ? `<p class="q">“${res === 1 ? bot.say.lose : res === 0 ? bot.say.win : 'A fair result.'}”</p>` : ''}</div></div>
      ${delta !== null ? `<div class="stats"><div><b>${d.rating}</b><small>Rating <span class="${delta >= 0 ? 'up' : 'dn'}">${delta >= 0 ? '+' : '−'}${Math.abs(delta)}</span></small></div>${acc ? `<div><b>${acc}%</b><small>Accuracy</small></div>` : ''}<div><b>${Math.ceil(g.h.length / 2)}</b><small>Moves</small></div></div>` : ''}
      ${CLS_ORDER.some(k => c[k]) ? `<div class="cls">${CLS_ORDER.filter(k => c[k]).map(k => `<span>${clsIcon(k)}${c[k]}</span>`).join('')}</div>` : ''}${g.help && delta > 0 ? '<p class="dim sm">You used hints or take-backs, so the win counts for half the points.</p>' : ''}${extra}
      <div class="col">${g.kind === 'bot' ? `<button class="btn pri big" id="rv">${ic('chart')}Review this game</button>` : ''}<div class="row"><button class="btn" id="rm">${ic('redo')}${g.cup ? 'Bracket' : g.kind === 'drill' ? 'Try again' : 'Rematch'}</button><button class="btn" id="nw">${g.kind === 'drill' ? 'All drills' : 'New opponent'}</button></div></div></div>`, 'small');
    const on = (id, f) => { const x = $(id, b); if (x) x.onclick = () => { b.close(); f(); }; }; on('#rv', () => go('review/' + g.id)); on('#rm', again); on('#nw', () => go(g.kind === 'drill' ? 'learn/drills' : 'play'));
  }
  function again() { if (g.cup) return go('cup'); if (g.kind === 'drill') startDrill(g.drill); else newGame({ kind: g.kind, bot: g.bot, you: g.kind === 'bot' && D().last.color === 'r' ? g.you ^ 1 : g.you, tc: g.tc ? g.tc.join('+') : '0' }); }
  function takeback() {
    if (g.over || g.cup || !g.h.length) return; const my = ++tok; Brain.cancel('bot'); thinking = false; busy = false; wait = null; pre = null; if (bot) { if (turn() !== g.you) g.h.pop(); else if (g.h.length > 1) { g.h.pop(); g.h.pop(); } else return; g.help++; } else g.h.pop();
    g.chat = bot ? { who: 'coach', t: 'Move taken back. What was the problem with it? Look again before you choose.' } : null; view = null; hintN = 0; deco = {}; Store.save(); show(); ask(); if (bot && turn() !== g.you) botMove(my);
  }
  async function hint() {
    if (g.over || g.cup || view !== null || (bot && turn() !== g.you) || wait) return; const fen = gfen(); if (!before || beforeFor !== fen) { beforeFor = fen; before = Brain.ask('coach', { cmd: 'think', start: fen, opts: { time: 700, multipv: 2 } }); } const b = await before; if (!b || gfen() !== fen || !b.lines[0]) return; hintN++; g.help++; const u = b.lines[0].uci, [f, t] = lastOf(u); E.load(fen); const why = Coach.merit(u);
    if (hintN === 1) { deco = { marks: { [f]: 'hint' } }; g.chat = { who: 'coach', t: `Look at your **${M.NAME[E.B[f] & 7]}** on ${sn(f)}. Press Hint again to see the move.` }; } else { deco = { arrows: [[f, t, 'g']] }; g.chat = { who: 'coach', t: `**${E.san(E.fromUci(u))}**${why ? ` ${why}` : ' keeps your position healthy'}.` }; } show();
  }
  function threat() { if (view !== null || g.over || g.cup) return; const x = Coach.threats(gfen()); if (bot && turn() !== g.you) return; deco = { arrows: x.arrows }; g.chat = { who: 'coach', t: x.text }; show(); }
  // ---------- drawing ----------
  function show() { if (cur !== me) return; const i = vi(), m = g.h[i]; board.set(fenAt(i), { last: lastOf(m && m.u) }); paint(); panel(); }
  function paint() { const i = vi(), m = g.h[i], marks = Object.assign({}, deco.marks); if (pre) { marks[pre[0]] = 'pre'; marks[pre[1]] = 'pre'; } E.load(fenAt(i)); if (E.inCheck()) marks[E.K[E.side]] = (marks[E.K[E.side]] || '') + ' chk'; const at = m && m.cls ? m : null; let arrows = deco.arrows || []; if (wait === 'blunder' || (view !== null && m && BAD.has(m.cls) && m.best)) { if (view !== null) arrows = arrows.concat([[...lastOf(m.best), 'g']]); } board.deco({ marks, arrows, badge: at ? [lastOf(at.u)[1], clsIcon(at.cls)] : null }); const e = [...g.h.slice(0, i + 1)].reverse().find(x => x.cp !== undefined); if (g.coach) setEval(g.over && g.over.why === 'checkmate' && view === null ? (g.over.w ? -30000 : 30000) : e ? e.cp : 20, board.flip); paintStrips(); }
  function paintStrips() {
    const f = fenAt(vi()), t = turn(), info = c => { const you = bot && c === g.you, low = g.tc && g.clk[c] < 20; return strip({ face: !bot ? (c ? 'dark' : 'you') : you ? 'you' : g.kind === 'drill' ? 'max' : g.bot, name: bot ? (you ? setg().name || 'You' : bot.name) : c ? 'Black' : 'White', r: g.kind === 'bot' ? (you ? D().rating : bot.r) : 0, caps: g.start === START ? captured(f, c) : '', think: bot && c !== g.you && thinking, clock: g.tc ? g.clk[c] : undefined, on: !g.over && t === c, low, side: c }); };
    S.top.innerHTML = info(side() ^ 1); S.bot.innerHTML = info(side());
  }
  function panel() {
    const o = [...g.h].reverse().find(m => Book.name(m.fen)), name = g.kind === 'drill' ? DRILLS.find(d => d.id === g.drill).title : o ? Book.name(o.fen).name : g.h.length ? 'Unusual opening' : 'Starting position', c = g.chat;
    S.panel.innerHTML = `<div class="ptop">${ic(g.kind === 'drill' ? 'target' : 'book')}<b>${esc(name)}</b></div>
      ${c ? `<div class="bubble ${c.cls && BAD.has(c.cls) ? 'bad' : ''}">${Art.face(c.who)}<div class="bub">${c.cls ? verdict(c.san, c.cls) : ''}<p>${md(c.t)}</p>${c.act && wait ? `<div class="row"><button class="btn pri" data-a="tb">Take it back</button><button class="btn" data-a="keep">Play on</button><button class="btn ghost" data-a="why">Show me why</button></div>` : ''}</div></div>` : ''}
      ${moveList(g.h, vi(), g.start)}
      <div class="nav4"><button data-a="first" aria-label="First move">${ic('first')}</button><button data-a="prev" aria-label="Previous move">${ic('prev')}</button><button data-a="next" aria-label="Next move">${ic('next')}</button><button data-a="last" aria-label="Latest move">${ic('last')}</button></div>
      <div class="tools">${g.over ? `<button data-a="again">${ic('redo')}<span>${g.cup ? 'Bracket' : g.kind === 'drill' ? 'Retry' : 'Rematch'}</span></button>${g.kind === 'bot' ? `<button data-a="review">${ic('chart')}<span>Review</span></button>` : ''}<button data-a="new">${ic('plus')}<span>New game</span></button><button data-a="flip">${ic('flip')}<span>Flip</span></button>` : `${bot && !g.cup ? `<button data-a="hint">${ic('hint')}<span>Hint</span></button><button data-a="threat">${ic('eye')}<span>Threats</span></button>` : ''}${g.cup ? '' : `<button data-a="undo">${ic('undo')}<span>Take back</span></button>`}<button data-a="flip">${ic('flip')}<span>Flip</span></button><button data-a="resign">${ic('flag')}<span>${g.h.length < 2 ? 'Quit' : bot ? 'Resign' : 'End'}</span></button>`}</div>`; scrollMoves();
  }
  const jump = i => { const n = g.h.length - 1; i = clamp(i, -1, n); view = i === n ? null : i; deco = {}; show(); };
  async function act(a) {
    if (a === 'first') jump(-1); else if (a === 'prev') jump(vi() - 1); else if (a === 'next') jump(vi() + 1); else if (a === 'last') jump(1e9); else if (a === 'hint') hint(); else if (a === 'threat') threat(); else if (a === 'undo' || a === 'tb') takeback(); else if (a === 'flip') { board.setFlip(!board.flip); paint(); }
    else if (a === 'keep') { if (!wait) return; wait = null; g.chat = null; show(); botMove(tok); } else if (a === 'why') { const m = g.h[g.h.length - 1]; const r = await Brain.ask('coach', { cmd: 'think', start: m.fen, opts: { time: 300 } }); if (r && r.lines[0] && wait) { deco = { arrows: [[...lastOf(r.lines[0].uci), 'r']] }; paint(); } }
    else if (a === 'again') again(); else if (a === 'review') go('review/' + g.id); else if (a === 'new') go(g.kind === 'drill' ? 'learn/drills' : 'play');
    else if (a === 'resign') { if (g.h.length < 2 || !bot || g.kind === 'drill') { tok++; g.over = { w: -1, why: 'quit' }; D().live = null; Store.save(); G = null; go(g.cup ? 'cup' : g.kind === 'drill' ? 'learn/drills' : 'play'); } else if (await confirmBox('Resign this game?', `${bot.name} gets the win.`, 'Resign')) finish(g.you ^ 1, 'resign'); }
  }
  S.panel.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) act(b.dataset.a); else if (b.dataset.i) jump(+b.dataset.i); };
  S.bw.addEventListener('pointerdown', e => { if (view !== null) jump(1e9); if (pre && e.button === 2) { pre = null; paint(); } }, true);
  const tick = setInterval(() => { const n = performance.now(), dt = (n - lastTick) / 1000; lastTick = n; if (!g.tc || g.over || wait || busy || g.h.length < 1) return; const c = turn(); g.clk[c] -= Math.min(dt, 2); if (g.clk[c] <= 0) { g.clk[c] = 0; E.load(gfen()); const lone = E.PC[c ^ 1] === 1; finish(lone ? -1 : c ^ 1, lone ? 'material' : 'time'); return; } const e = $(`[data-clk="${c}"]`); if (e) { e.innerHTML = clkHTML(g.clk[c]); e.classList.toggle('low', g.clk[c] < 20); } const s = Math.ceil(g.clk[c]); if ((!bot || c === g.you) && s <= 10 && s !== lastSec) Sound.play('tick'); lastSec = s; }, 100);
  const me = cur = { board, leave() { clearInterval(tick); tok++; Brain.cancel('bot'); Brain.cancel('coach'); if (!g.over) Store.save(); }, key(k) { const a = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'first', ArrowDown: 'last', f: 'flip', h: 'hint', t: 'threat', u: 'undo' }[k]; if (a) { act(a); return true; } } };
  show(); if (!g.over) { if (bot && turn() !== g.you) botMove(++tok); else ask(); }
}
function startDrill(id) { const d = DRILLS.find(x => x.id === id); newGame({ kind: 'drill', drill: id, start: d.fen, you: d.side || 0 }); }
