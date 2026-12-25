// Puzzle road, tournaments, the weak spot map, and your own names and photos for opponents.

// ---------- your own names and photos (kept on this device only) ----------
const safeName = s => String(s || '').replace(/[<>&"`\\]/g, '').trim().slice(0, 20), okPhoto = p => typeof p === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);
function applyCustom() { const d = D(), t = d.cup, c = d.custom || {}; d.road = clamp(d.road | 0, 0, 100); if (t && !(cupOf(t.ev) && Array.isArray(t.s) && t.s.length === 8 && t.s[0] === 'you' && t.s.slice(1).every(botOf) && Array.isArray(t.w) && t.w.length === 3 && t.r >= 0 && t.r < 3)) d.cup = null; BOTS.forEach(b => { b.base = b.base || b.name; b.name = safeName(c[b.id] && c[b.id].n) || b.base; }); Art.photos = {}; for (const k in c) if (c[k] && okPhoto(c[k].p)) Art.photos[k] = c[k].p; }
async function shrinkPhoto(file) { // crops to a square and keeps it small, so saved data stays light
  const u = URL.createObjectURL(file); try { const i = new Image(); await new Promise((y, n) => { i.onload = y; i.onerror = () => n(new Error('That file is not a picture this browser can open.')); i.src = u; }); const s = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) * .3, s, s, 0, 0, 200, 200); return c.toDataURL('image/jpeg', .85); } finally { URL.revokeObjectURL(u); }
}
function customise(id, then) {
  const b = botOf(id), c = D().custom[id] || {}; let photo = c.p || null;
  const d = dialog(`<h2>${b ? 'Edit ' + b.name : 'Your photo'}</h2><div class="cust"><span id="cf"></span><div class="col"><button class="btn" id="cu">Choose a photo</button><button class="btn ghost" id="cr">Use the drawing</button></div></div>${b ? `<label class="fld">Name<input id="cn" maxlength="20" value="${esc(c.n || '')}" placeholder="${b.base}" autocomplete="off"></label>` : ''}<p class="err" id="ce"></p><p class="dim sm">Saved on this device only. How ${b ? 'they play' : 'you play'} stays the same.</p><div class="row end"><button class="btn" data-x>Cancel</button><button class="btn pri" id="cs">Save</button></div>`, 'small');
  const show = () => { const k = Art.photos[id]; if (photo) Art.photos[id] = photo; else delete Art.photos[id]; $('#cf', d).innerHTML = Art.face(id); if (k) Art.photos[id] = k; else delete Art.photos[id]; }; show();
  $('#cu', d).onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = async () => { try { if (f.files[0]) { photo = await shrinkPhoto(f.files[0]); $('#ce', d).textContent = ''; show(); } } catch (e) { $('#ce', d).textContent = e.message; } }; f.click(); };
  $('#cr', d).onclick = () => { photo = null; show(); };
  $('#cs', d).onclick = () => { const n = b ? safeName($('#cn', d).value) : '', o = {}; if (n && n !== b.base) o.n = n; if (photo) o.p = photo; if (Object.keys(o).length) D().custom[id] = o; else delete D().custom[id]; Store.save(); applyCustom(); if (!Store.ok) toast('There was no room to save that photo.', 'close'); d.close(); then && then(); };
}

// ---------- puzzle road ----------
const ROAD = (() => { // 100 levels, easiest first, with a harder boss every tenth
  const l = PZ.slice().sort((a, b) => a.r - b.r || (a.id < b.id ? -1 : 1)), used = new Set(), n = l.length;
  return Array.from({ length: 100 }, (_, i) => { const boss = i % 10 === 9; let k = Math.min(n - 1, Math.round(i / 99 * (n * .9)) + (boss ? Math.round(n * .09) : 0)); while (used.has(k)) k = k + 1 < n ? k + 1 : 0; used.add(k); return l[k]; });
})();
const roadAt = () => Math.min(D().road, 99), isBoss = i => i % 10 === 9;
function roadMap(sec) { // ten levels as a winding path
  const now = D().road, P = [[60, 372], [185, 340], [318, 372], [450, 340], [535, 262], [430, 212], [300, 236], [168, 206], [90, 128], [262, 84]].map(([x, y]) => [x, y]), a = sec * 10;
  const curve = k => { let s = `M${P[0]}`; for (let i = 1; i < k; i++) { const [x, y] = P[i - 1], [X, Y] = P[i], m = (x + X) / 2; s += Math.abs(X - x) > 95 ? `C${m} ${y} ${m} ${Y} ${X} ${Y}` : `S${X + (X > 300 ? 34 : -34)} ${(y + Y) / 2} ${X} ${Y}`; } return s; };
  const done = clamp(now - a + 1, 0, 10);
  return `<svg class="road" viewBox="0 0 600 430" role="group" aria-label="Levels ${a + 1} to ${a + 10}"><path class="rb" d="${curve(10)}"/>${done > 1 ? `<path class="rd" d="${curve(done)}"/>` : ''}${P.map(([x, y], i) => { const n = a + i, st = n < now ? 'ok' : n === now ? 'on' : 'no', boss = isBoss(n), r = boss ? 40 : n === now ? 33 : 26, g = `<circle cx="${x}" cy="${y + 5}" r="${r}" class="sh"/><circle cx="${x}" cy="${y}" r="${r}"/>${boss ? `<use href="#p-wK" x="${x - 27}" y="${y - 29}" width="54" height="54"/>` : `<text x="${x}" y="${y + 7}">${n + 1}</text>`}`; return n <= now ? `<a href="#/puzzles/road-${n + 1}" class="lv ${st}" aria-label="Level ${n + 1}${boss ? ', boss' : ''}${n < now ? ', done' : ''}">${g}</a>` : `<g class="lv ${st}">${g}</g>`; }).join('')}</svg>`;
}
function roadDone(lvl) { const d = D(); if (lvl !== d.road) return false; d.road++; if (d.road >= 25) badge('road'); Store.save(); return true; }

// ---------- tournaments ----------
const CUPS = [{ id: 'club', name: 'Club Night', from: 0, tc: '0', blurb: 'A friendly field from Sam to Evelyn. No clocks.' }, { id: 'city', name: 'City Open', from: 2, tc: '600+0', blurb: 'Stronger opponents and ten minutes each.' }, { id: 'masters', name: 'Masters Cup', from: 5, tc: '900+10', blurb: 'The seven strongest, including The Engine.' }];
const cupOf = id => CUPS.find(c => c.id === id), ROUNDS = ['Quarter-final', 'Semi-final', 'Final'];
const cupPair = (c, r, m) => r ? [c.w[r - 1][m * 2], c.w[r - 1][m * 2 + 1]] : [c.s[m * 2], c.s[m * 2 + 1]];
const cupFoe = c => cupPair(c, c.r, 0)[1];
function cupStart(id) { const e = cupOf(id), l = BOTS.slice(e.from, e.from + 7).map(b => b.id), first = l.slice(0, 3).sort(() => Math.random() - .5)[0], rest = l.filter(x => x !== first).sort(() => Math.random() - .5); D().cup = { ev: id, s: ['you', first, ...rest], r: 0, w: [[], [], []], st: 'on', col: Math.random() * 2 | 0 }; Store.save(); }
function cupSim(c, r) { const n = 4 >> r; for (let m = 0; m < n; m++) if (!c.w[r][m]) { const [a, b] = cupPair(c, r, m), x = 1 / (1 + Math.pow(10, (botOf(b).r - botOf(a).r) / 400)); c.w[r][m] = Math.random() < x ? a : b; } }
function cupResult(res) { // called when a tournament game ends
  const d = D(), c = d.cup; if (!c || c.st !== 'on') return ''; if (res === .5) { c.col ^= 1; Store.save(); return 'Draws are replayed with colours swapped.'; }
  const foe = cupFoe(c); c.w[c.r][0] = res ? 'you' : foe; cupSim(c, c.r);
  if (!res) { c.st = 'out'; for (let r = c.r + 1; r < 3; r++) cupSim(c, r); Store.save(); return `You went out in the ${ROUNDS[c.r].toLowerCase()}. ${botOf(c.w[2][0]).name} won the event.`; }
  if (c.r === 2) { c.st = 'won'; d.cups[c.ev] = (d.cups[c.ev] || 0) + 1; badge('cup'); Store.save(); return `You won the ${cupOf(c.ev).name}!`; }
  c.r++; c.col ^= 1; Store.save(); return `You are through to the ${ROUNDS[c.r].toLowerCase()} against ${botOf(cupFoe(c)).name}.`;
}
async function cupPlay() { const c = D().cup, l = D().live; if (l && !l.over && l.cup) { G = l; go('play/game'); return; } if (l && !l.over && l.h.length > 3 && !await confirmBox('Start a new game?', 'Your unfinished game will be dropped. It will not affect your rating.', 'Start new')) return; newGame({ kind: 'bot', bot: cupFoe(c), you: c.col, tc: cupOf(c.ev).tc, cup: 1 }); }
function pageCup() {
  const c = D().cup, d = D(), slot = (id, win, lost) => `<div class="sl ${id === 'you' ? 'me' : ''} ${win ? 'win' : ''} ${lost ? 'lost' : ''}">${id ? `${Art.face(id)}<b>${id === 'you' ? esc(setg().name || 'You') : botOf(id).name}</b><small>${id === 'you' ? d.rating : botOf(id).r}</small>` : '<b class="dim">To be decided</b>'}</div>`;
  const live = d.live && !d.live.over && d.live.cup;
  $('#main').innerHTML = `<div class="page"><header class="ph"><h1>Tournaments</h1></header>${c ? `<section class="box cup"><div class="boxh"><h2>${cupOf(c.ev).name}</h2><span class="dim">${c.st === 'on' ? ROUNDS[c.r] : c.st === 'won' ? 'You won it' : `Won by ${botOf(c.w[2][0]).name}`}</span></div>
    <div class="brk">${[0, 1, 2].map(r => `<div class="rnd"><h3>${ROUNDS[r]}</h3><div class="ms">${Array.from({ length: 4 >> r }, (_, m) => { const [a, b] = cupPair(c, r, m), w = c.w[r][m]; return `<div class="mt">${slot(a, w && w === a, w && w !== a)}${slot(b, w && w === b, w && w !== b)}</div>`; }).join('')}</div></div>`).join('')}</div>
    <div class="row cupb">${c.st === 'on' ? `<button class="btn pri big" data-c="play">${live ? 'Continue your match' : `Play ${botOf(cupFoe(c)).name}`}</button><button class="btn" data-c="quit">Withdraw</button><p class="dim">No hints, coach or take-backs in tournament games.</p>` : `<button class="btn pri big" data-c="new">Enter another event</button><button class="btn" data-c="again">Play this one again</button>`}</div></section>`
    : `<p class="lead">Eight players, three rounds, one winner. Lose once and you are out. Draws are replayed.</p><div class="evs">${CUPS.map(e => `<section class="box ev"><div class="evf">${BOTS.slice(e.from, e.from + 7).map(b => Art.face(b.id)).join('')}</div><h2>${e.name}</h2><p class="dim">${e.blurb}</p><p>${ic('trophy')}${d.cups[e.id] ? `Won ${plural(d.cups[e.id], 'time')}` : 'Not won yet'}</p><button class="btn pri big" data-ev="${e.id}">Enter</button></section>`).join('')}</div>`}</div>`;
  $('#main').onclick = async e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.c; if (b.dataset.ev) { cupStart(b.dataset.ev); pageCup(); } else if (k === 'play') cupPlay(); else if (k === 'again') { cupStart(c.ev); pageCup(); } else if (k === 'new') { d.cup = null; Store.save(); pageCup(); } else if (k === 'quit' && await confirmBox('Withdraw from the event?', 'Your place in the bracket will be lost.', 'Withdraw')) { if (live) { d.live = null; G = null; } d.cup = null; Store.save(); pageCup(); } }; cur = {};
}

// ---------- weak spot map ----------
function lostSquares(R, you) { // where each of your serious mistakes was punished, seen from your side of the board
  const o = []; for (const m of R.mv) if (m.side === you && BAD.has(m.cls) && m.cls !== 'inaccuracy') { const r = R.res[m.i + 1], u = r && r.lines[0] ? r.lines[0].uci : m.u; let s = u.slice(2, 4); if (you) s = s[0] + (9 - s[1]); o.push(s); } return o.slice(0, 16);
}
function weakMap() {
  const l = D().games.filter(g => g.sq).slice(0, 30), n = {}; l.forEach(g => g.sq.forEach(s => n[s] = (n[s] || 0) + 1)); const top = Object.entries(n).sort((a, b) => b[1] - a[1]), mx = top.length ? top[0][1] : 1; if (!top.length) return '';
  const king = top.reduce((a, [s, c]) => a + ('fgh'.includes(s[0]) && s[1] < 4 ? c : 0), 0) / top.reduce((a, x) => a + x[1], 0), mid = top.reduce((a, [s, c]) => a + ('cdef'.includes(s[0]) && '345'.includes(s[1]) ? c : 0), 0) / top.reduce((a, x) => a + x[1], 0);
  return `<section class="box weak"><div class="boxh"><h2>Weak spot map</h2><span class="dim">Last ${plural(l.length, 'reviewed game')}</span></div><div class="wk"><div class="mini heat" role="img" aria-label="Squares where your mistakes were punished most: ${top.slice(0, 3).map(x => x[0]).join(', ')}">${SQUARES}${top.map(([s, c]) => `<i style="left:${(s.charCodeAt(0) - 97) * 12.5}%;top:${(8 - s[1]) * 12.5}%;opacity:${(.3 + .65 * c / mx).toFixed(2)}">${c > 1 ? c : ''}</i>`).join('')}</div><div><p class="big">Most trouble on <b>${top.slice(0, 2).map(x => x[0]).join('</b> and <b>')}</b></p><p class="dim">${king > .34 ? 'A lot of this is around your king. Castle early and think twice before moving the pawns in front of it.' : mid > .4 ? 'Mostly in the centre. Count attackers and defenders there before you move.' : 'Spread around the board. Before each move, check what your piece stops defending.'}</p><p class="dim sm">Each mark is where a mistake was punished. Your side is at the bottom, whichever colour you played.</p><a class="btn" href="#/puzzles/theme-hanging">Practise hanging pieces</a></div></div></section>`;
}
