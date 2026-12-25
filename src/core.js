// Foundations: helpers, saved data, sound, engine workers.
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sleep = ms => new Promise(r => setTimeout(r, ms));
const ic = Art.icon, START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const fullFen = f => { const p = f.trim().split(/\s+/); return [p[0], p[1] || 'w', p[2] || '-', p[3] || '-', p[4] || '0', p[5] || '1'].join(' '); };
const today = (d) => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const plural = (n, w, m) => n + ' ' + (n === 1 ? w : m || w + 's');

// The rules engine for the page itself (searching happens in workers).
const E = createEngine(14), M = createMotifs(E), sq = E.sqi, sn = E.sqn;

// ---------- saved data ----------
const Store = (() => {
  const KEY = 'chess2', fresh = () => ({ v: 2, look: 4, road: 0, cup: null, cups: {}, custom: {}, rating: 400, goal: 1000, peak: 400, hist: [], pz: { r: 600, n: 0, ok: 0, streak: 0, best: 0, seen: {}, miss: [], due: {}, daily: {}, rush: {}, hist: [] }, beat: {}, steps: {}, drills: {}, lines: {}, lineDue: {}, masters: {}, vision: 0, day: { d: '', games: 0, pz: 0 }, games: [], days: {}, badges: {}, reviews: 0, live: null, set: { theme: 'auto', board: 'teal', pieces: 'flat', sound: true, coach: true, evalbar: true, coords: true, dots: true, anim: true, autoq: false, name: 'You' }, last: { bot: '', color: 'w', tc: '0' } });
  const merge = (a, b) => { for (const k in b) if (b[k] && a[k] && typeof b[k] === 'object' && typeof a[k] === 'object' && !Array.isArray(b[k])) merge(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; };
  const modern = (d, o) => { const v = o.look || 0, s = d.set; if (v < 4) { d.look = 4; if (s.board === (v ? 'club' : 'harbour')) s.board = 'teal'; if (s.pieces === (v ? 'club' : 'studio')) s.pieces = 'flat'; } return d; }; // move people off old default looks, keep real choices
  let d = fresh(), ok = true, isNew = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const o = JSON.parse(raw); d = modern(merge(d, o), o); isNew = false; }
    else { // bring progress over from version 1 (its data is left untouched)
      const o = JSON.parse(localStorage.getItem('chess') || 'null');
      if (o) { isNew = false; d.rating = d.peak = clamp(o.r | 0 || 400, 100, 3000); d.hist.push([Date.now(), d.rating]); const ids = ['biscuit', 'clover', 'otto', 'maple', 'bruno']; for (const k in o.beat || {}) if (ids[k - 1]) d.beat[ids[k - 1]] = 1; COURSES.forEach(c => c.steps.forEach((s, i) => { if (s.old && (o.done || {})[s.old]) (d.steps[c.id] = d.steps[c.id] || {})[i] = 1; })); d.moved = 1; }
    }
  } catch (e) { ok = false; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { if (d.games.length > 20) { d.games.length = 20; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e2) { ok = false; } } else ok = false; } };
  return { get d() { return d; }, save, isNew, get ok() { return ok; }, export: () => JSON.stringify(d), import(t) { const o = JSON.parse(t); if (!o || typeof o !== 'object' || typeof o.rating !== 'number' || !o.pz || !Array.isArray(o.games)) throw new Error('This is not a Project C.H.E.S.S. backup.'); d = modern(merge(fresh(), o), o); save(); }, reset() { d = fresh(); save(); } };
})();
const D = () => Store.d, setg = () => Store.d.set;
function activity(n) { const t = today(), d = D(); d.days[t] = (d.days[t] || 0) + (n || 1); const s = dayStreak(); if (s >= 3) badge('streak3'); if (s >= 7) badge('streak7'); Store.save(); }
// things done today, for the daily plan
function dayLog(k) { const t = today(), d = D(); if (d.day.d !== t) d.day = { d: t, games: 0, pz: 0 }; if (k) d.day[k]++; return d.day; }
// spaced repetition: box 0-4, next date in days
const GAPS = [1, 3, 7, 16, 35], addDays = n => { const x = new Date(); x.setDate(x.getDate() + n); return today(x); };
const duePuzzles = () => { const p = D().pz, t = today(); return p.miss.filter(i => PZ_BY[i] && (!p.due[i] || p.due[i][1] <= t)); };
const dueLines = () => { const d = D(), t = today(); return LINES.filter(l => d.lines[l.id] === 2 && d.lineDue[l.id] && d.lineDue[l.id][1] <= t); };
function dayStreak() { const d = D().days, x = new Date(); let n = 0; if (!d[today(x)]) x.setDate(x.getDate() - 1); while (d[today(x)]) { n++; x.setDate(x.getDate() - 1); } return n; }
function badge(id) { const d = D(); if (d.badges[id]) return; d.badges[id] = Date.now(); Store.save(); const b = BADGES.find(b => b[0] === id); if (b) toast(`<b>Milestone: ${esc(b[1])}</b><br>${esc(b[2])}`, b[3]); }

// ---------- toasts and dialogs ----------
function toast(html, icon) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = (icon ? ic(icon) : '') + '<div>' + html + '</div>'; $('#toasts').append(t); setTimeout(() => t.classList.add('out'), 3800); setTimeout(() => t.remove(), 4200); }
const say = t => { const l = $('#live'); if (l) l.textContent = t; };
function dialog(html, cls) {
  const d = document.createElement('dialog'); d.className = cls || ''; d.innerHTML = `<button class="x" data-x aria-label="Close">${ic('close')}</button>` + html; document.body.append(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.addEventListener('close', () => d.remove()); d.tabIndex = -1; d.showModal(); d.focus({ preventScroll: true }); return d;
}
const confirmBox = (title, text, yes) => new Promise(r => { let ok = false; const d = dialog(`<h2>${title}</h2><p>${text}</p><div class="row end"><button class="btn" data-x>Cancel</button><button class="btn pri" id="cy">${yes}</button></div>`, 'small'); $('#cy', d).onclick = () => { ok = true; d.close(); }; d.addEventListener('close', () => r(ok)); });

// ---------- sound (synthesised) ----------
const Sound = (() => {
  let ac = null, noise = null;
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const n = ac.sampleRate * .2; noise = ac.createBuffer(1, n, ac.sampleRate); const c = noise.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); return ac; };
  const knock = (t, f, g, len) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len); const n = ac.createBufferSource(), b = ac.createBiquadFilter(), h = ac.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.value = f * 6; b.Q.value = 1.2; h.gain.setValueAtTime(g * .9, t); h.gain.exponentialRampToValueAtTime(.0008, t + .045); n.connect(b).connect(h).connect(ac.destination); n.start(t); n.stop(t + .06); };
  const tone = (t, f, g, len, type) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(.0008, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len); };
  const P = { move: t => knock(t, 210, .32, .09), capture: t => { knock(t, 150, .42, .12); knock(t + .035, 320, .22, .06); }, castle: t => { knock(t, 210, .3, .09); knock(t + .11, 180, .3, .1); }, check: t => { knock(t, 210, .3, .09); tone(t + .02, 880, .07, .16); }, good: t => { tone(t, 659, .1, .16); tone(t + .09, 988, .1, .26); }, bad: t => { tone(t, 220, .1, .16, 'sine'); tone(t + .1, 175, .1, .24, 'sine'); }, win: t => [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .1, f, .1, .34)), lose: t => [392, 330, 262].forEach((f, i) => tone(t + i * .15, f, .09, .36, 'sine')), draw: t => { tone(t, 440, .08, .22); tone(t + .15, 440, .08, .3); }, tick: t => knock(t, 900, .08, .03), star: t => { tone(t, 880, .09, .12); tone(t + .06, 1319, .09, .2); }, start: t => { tone(t, 440, .07, .14); tone(t + .1, 660, .07, .22); } };
  return { play(n) { if (!setg().sound || !P[n]) return; try { const c = ctx(); if (c) P[n](c.currentTime + .005); } catch (e) { } } };
})();
const soundFor = (san, over) => Sound.play(/#/.test(san) || over ? 'capture' : /\+/.test(san) ? 'check' : /O-O/.test(san) ? 'castle' : /x/.test(san) ? 'capture' : 'move');

// ---------- engine workers ----------
function workerMain(createEngine, chooseBotMove) {
  const E = createEngine(18), out = l => ({ depth: l[0] ? l[0].d : 0, lines: l.map(x => ({ uci: E.uci(x.m), cp: x.s, pv: x.pv.map(E.uci) })) });
  return (q, post) => {
    try {
      E.load(q.start); for (const u of q.moves || []) { const m = E.fromUci(u); if (!m) throw new Error('Illegal move ' + u); E.mk(m); }
      if (q.cmd === 'bot') return post({ id: q.id, done: { uci: E.uci(chooseBotMove(E, q.bot, q.book)) } });
      const o = Object.assign({}, q.opts); if (q.live) { let last = 0; o.info = (l, d, n, t) => { if (t - last > 90 || d > 12) { last = t; post({ id: q.id, info: Object.assign(out(l), { nodes: n, time: t }) }); } }; }
      const l = E.think(o); post({ id: q.id, done: Object.assign(out(l), { nodes: l.nodes, time: l.time }) });
    } catch (e) { post({ id: q.id, done: null, error: String(e && e.message || e) }); }
  };
}
const Brain = (() => {
  const W = {}; let url = null, seq = 0, noWorker = false, local = null;
  const src = () => `const h=(${workerMain})(${createEngine},${chooseBotMove});onmessage=e=>h(e.data,m=>postMessage(m));`;
  function spawn(name) { if (!url) url = URL.createObjectURL(new Blob([src()], { type: 'text/javascript' })); const w = new Worker(url), s = W[name] = { w, job: null, q: [] }; w.onmessage = e => { const j = s.job; if (!j || e.data.id !== j.id) return; if (e.data.info) { j.info && j.info(e.data.info); return; } s.job = null; if (e.data.error) console.error('engine: ' + e.data.error); j.res(e.data.done); pump(s); }; w.onerror = () => { noWorker = true; const js = (s.job ? [s.job] : []).concat(s.q); s.job = null; s.q = []; delete W[name]; js.forEach(j => ask(name, j.msg, j.info).then(j.res)); }; return s; }
  const pump = s => { if (s.job || !s.q.length) return; s.job = s.q.shift(); s.w.postMessage(s.job.msg); };
  function ask(name, msg, info) {
    const id = ++seq; msg = Object.assign({ id, live: !!info }, msg);
    if (!noWorker) { try { const s = W[name] || spawn(name); return new Promise(res => { s.q.push({ id, msg, info, res }); pump(s); }); } catch (e) { noWorker = true; } }
    if (!local) local = workerMain(createEngine, chooseBotMove); // browsers without workers: think briefly on the page
    if (msg.opts) msg.opts = Object.assign({}, msg.opts, { time: Math.min(msg.opts.time || 400, 400) });
    return new Promise(res => setTimeout(() => local(msg, m => { if (m.info) info && info(m.info); else res(m.done); }), 20));
  }
  function cancel(name) { const s = W[name]; if (!s || (!s.job && !s.q.length)) return; s.w.terminate(); delete W[name]; const js = (s.job ? [s.job] : []).concat(s.q); js.forEach(j => j.res(null)); }
  return { ask, cancel, get threads() { return noWorker ? 1 : clamp((navigator.hardwareConcurrency || 4) - 2, 1, 4); } };
})();

// ---------- scores ----------
const MB = 29000, isMate = cp => Math.abs(cp) > MB, mateIn = cp => Math.ceil((30000 - Math.abs(cp)) / 2);
const winPct = cp => 100 / (1 + Math.exp(-0.00368208 * clamp(cp, -1200, 1200)));
const fmt = cp => isMate(cp) ? (cp < 0 ? '-' : '') + 'M' + mateIn(cp) : (cp >= 5 ? '+' : cp <= -5 ? '−' : '') + (Math.abs(cp) / 100).toFixed(1);
const moveAcc = drop => clamp(103.1668 * Math.exp(-0.04354 * drop) - 3.1669, 0, 100);

// ---------- openings ----------
const Book = (() => {
  const names = {}, next = {}; const k = () => E.fen().split(' ').slice(0, 4).join(' ');
  for (const src of [OPENINGS, LINES.map(l => ({ moves: l.line.split(' ') }))]) for (const o of src) { E.load(START); o.moves.forEach((s, i) => { const m = E.parse(s), key = k(); const u = E.uci(m); (next[key] = next[key] || {})[u] = (next[key][u] || 0) + 1; E.mk(m); if (o.name && i === o.moves.length - 1 && !names[k()]) names[k()] = { eco: o.eco, name: o.name }; }); }
  const key = f => f.split(' ').slice(0, 4).join(' ');
  return { name: f => names[key(f)], has: f => !!(names[key(f)] || next[key(f)]), next: f => next[key(f)],
    pick(f, style, ply) { // a book move for a bot
      const n = next[key(f)]; if (!n) return null; let l = Object.entries(n);
      if (ply === 0) { const w = { e4: 'e2e4', d4: 'd2d4', gambit: 'e2e4' }[style]; if (w && Math.random() < .85) return w; l = l.filter(x => ['e2e4', 'd2d4', 'c2c4', 'g1f3'].includes(x[0])); }
      if (style === 'gambit' && ply < 6) { const g = l.filter(x => ['f2f4', 'd2d4', 'c2c3', 'b2b4', 'f1c4'].includes(x[0])); if (g.length && ply && Math.random() < .6) l = g; }
      let t = l.reduce((s, x) => s + Math.sqrt(x[1]), 0) * Math.random(); for (const x of l) if ((t -= Math.sqrt(x[1])) <= 0) return x[0]; return l[0][0];
    } };
})();

// ---------- PGN ----------
const PGN = {
  write(g) { const h = Object.entries(g.tags).map(([a, b]) => `[${a} "${String(b).replace(/["\\]/g, '')}"]`).join('\n'); let o = '', p = g.start.split(' ')[1] === 'b' ? 1 : 0, n = +g.start.split(' ')[5] || 1; g.sans.forEach((s, i) => { if (p === 0) o += n + '. '; else if (!i) o += n + '... '; o += s + ' '; if (p) n++; p ^= 1; }); return h + '\n\n' + o + (g.tags.Result || '*') + '\n'; },
  read(t) {
    const tags = {}; t = t.replace(/^\s*\[(\w+)\s+"([^"]*)"\]\s*$/gm, (_, a, b) => { tags[a] = b; return ''; }).replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' '); let p; do { p = t; t = t.replace(/\([^()]*\)/g, ' '); } while (p !== t);
    const start = tags.FEN ? fullFen(tags.FEN) : START, ucis = []; E.load(start);
    for (const w of t.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/)) { if (!w || /^(1-0|0-1|1\/2-1\/2|\*|\.+)$/.test(w)) continue; const m = E.parse(w); if (!m) throw new Error(`I could not read the move “${w}” (after ${plural(ucis.length, 'move')}).`); ucis.push(E.uci(m)); E.mk(m); }
    return { tags, start, ucis };
  } };
