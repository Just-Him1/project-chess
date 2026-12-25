// The interactive board: drag or click to move, premoves, arrows, highlights, promotion picker, keyboard control.
// squares as one crisp shape, so edges stay sharp at any screen density
const SQUARES = '<svg class="sqs" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="' + Array.from({ length: 32 }, (_, i) => `M${(i % 4) * 2 + ((i >> 2) % 2 ? 0 : 1)} ${i >> 2}h1v1h-1z`).join('') + '"/></svg>';
class Board {
  // o: {flip, canMove(sq), targets(sq) -> [sq], onMove(from, to), locked}
  constructor(host, o) {
    this.o = o || {}; this.flip = !!this.o.flip; this.pc = new Map(); this.sel = -1; this.marks = {}; this.arrows = []; this.user = []; this.cur = 68; this.fen = '';
    const el = this.el = document.createElement('div'); el.className = 'board'; el.tabIndex = 0; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'Chess board. Use arrow keys to move the cursor and Enter to select.');
    el.innerHTML = SQUARES + '<div class="coords" aria-hidden="true"></div><div class="marks"></div><div class="pcs"></div><div class="dots"></div><svg class="arr" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="top"></div>';
    host.append(el); this.$m = $('.marks', el); this.$p = $('.pcs', el); this.$d = $('.dots', el); this.$a = $('.arr', el); this.$t = $('.top', el);
    el.addEventListener('pointerdown', e => this.down(e)); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('keydown', e => this.keys(e));
    this.coords();
  }
  xy(s) { const f = s & 7, r = s >> 4; return this.flip ? [7 - f, r] : [f, 7 - r]; }
  at(e) { const r = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return -1; return this.flip ? y * 16 + 7 - x : (7 - y) * 16 + x; }
  pos(el, s) { const [x, y] = this.xy(s); el.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  coords() { let h = ''; if (setg().coords) for (let i = 0; i < 8; i++) { const f = this.flip ? 7 - i : i, r = this.flip ? i + 1 : 8 - i; h += `<b class="${i % 2 ? 'l' : 'd'}" style="left:${i * 12.5 + 12.5}%;top:100%" data-f>${'abcdefgh'[f]}</b><b class="${i % 2 ? 'd' : 'l'}" style="left:0;top:${i * 12.5}%">${r}</b>`; } $('.coords', this.el).innerHTML = h; }
  setFlip(f) { if (this.flip === f) return; this.flip = f; this.coords(); for (const [s, e] of this.pc) { e.classList.add('na'); this.pos(e, s); } this.paint(); requestAnimationFrame(() => { for (const e of this.pc.values()) e.classList.remove('na'); }); }
  set(fen, o) { // o: {last:[f,t], anim}
    o = o || {}; const want = new Map(); let r = 7, f = 0; for (const ch of fen.split(' ')[0]) { if (ch === '/') { r--; f = 0; } else if (ch > '0' && ch < '9') f += +ch; else { want.set(r * 16 + f, (ch < 'a' ? 'w' : 'b') + ch.toUpperCase()); f++; } }
    const anim = o.anim !== false && setg().anim, gone = [], need = [], next = new Map();
    for (const [s, e] of this.pc) if (want.get(s) === e.dataset.p) next.set(s, e); else gone.push([s, e]);
    for (const [s, p] of want) if (!next.has(s)) need.push([s, p]);
    for (const [s, p] of need) {
      let best = -1, bd = 99; gone.forEach(([g, e], i) => { if (e && e.dataset.p === p) { const d = o.last && g === o.last[0] && s === o.last[1] ? -1 : Math.abs((g & 7) - (s & 7)) + Math.abs((g >> 4) - (s >> 4)); if (d < bd) { bd = d; best = i; } } });
      let el; if (best >= 0) { el = gone[best][1]; gone[best][1] = null; } else { el = document.createElement('div'); el.className = 'p na'; el.dataset.p = p; el.innerHTML = Art.piece(p); this.$p.append(el); if (o.last && s === o.last[1] && anim) { this.pos(el, o.last[0]); el.getBoundingClientRect(); } else this.pos(el, s); }
      if (this.dropped === s) { el.classList.add('na'); this.dropped = -1; } else el.classList.toggle('na', !anim);
      if (anim && !el.classList.contains('na')) { el.style.zIndex = 3; setTimeout(() => el.style.zIndex = '', 220); }
      this.pos(el, s); next.set(s, el);
    }
    for (const [, e] of gone) if (e) { if (anim) { e.classList.add('dead'); setTimeout(() => e.remove(), 150); } else e.remove(); }
    this.pc = next; this.fen = fen; this.last = o.last || null; this.sel = -1; if (!o.keep) this.user = [];
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const e of this.pc.values()) if (!e.classList.contains('drag')) e.classList.remove('na'); })); this.paint();
  }
  paint() {
    const m = {}; if (this.last) { m[this.last[0]] = 'last'; m[this.last[1]] = 'last'; } for (const s in this.marks) m[s] = (m[s] || '') + ' ' + this.marks[s]; if (this.sel >= 0) m[this.sel] = (m[this.sel] || '') + ' sel';
    for (const u of this.user) if (u[0] === u[1]) m[u[0]] = (m[u[0]] || '') + ' um'; if (this.kb) m[this.cur] = (m[this.cur] || '') + ' cur';
    this.$m.innerHTML = Object.entries(m).map(([s, c]) => { const [x, y] = this.xy(+s); return `<i class="${c}" style="left:${x * 12.5}%;top:${y * 12.5}%"></i>`; }).join('');
    let d = ''; if (this.sel >= 0 && setg().dots && this.o.targets) for (const t of new Set(this.o.targets(this.sel))) { const [x, y] = this.xy(t); d += `<i class="${this.pc.has(t) ? 'cap' : ''}" style="left:${x * 12.5}%;top:${y * 12.5}%"></i>`; } this.$d.innerHTML = d;
    const A = this.arrows.concat(this.user.filter(u => u[0] !== u[1]).map(u => [u[0], u[1], 'u']));
    this.$a.innerHTML = A.map(([f, t, c]) => { let [x, y] = this.xy(f), [X, Y] = this.xy(t); x += .5; y += .5; X += .5; Y += .5; const kn = Math.abs((x - X) * (y - Y)) === 2, w = .1; let px = x, py = y, path; if (kn) { if (Math.abs(X - x) > 1) { px = X; py = y; } else { px = x; py = Y; } } const L = Math.hypot(X - px, Y - py), ux = (X - px) / L, uy = (Y - py) / L, hx = X - ux * .3, hy = Y - uy * .3; const sx = kn ? x + Math.sign(px - x) * .32 : x + ux * .32, sy = kn ? y + Math.sign(py - y) * .32 : y + uy * .32; path = kn ? `M${sx} ${sy}L${px} ${py}L${hx} ${hy}` : `M${sx} ${sy}L${hx} ${hy}`; return `<g class="a-${c}"><path d="${path}" fill="none" stroke-width="${w * 1.7}" stroke-linejoin="round"/><path class="h" d="M${X} ${Y}L${hx - uy * .24 - ux * .06} ${hy + ux * .24 - uy * .06}L${hx + uy * .24 - ux * .06} ${hy - ux * .24 - uy * .06}z"/></g>`; }).join('');
    this.$t.innerHTML = this.badge ? (() => { const [x, y] = this.xy(this.badge[0]); return `<span class="bdg" style="left:${x * 12.5 + 12.5}%;top:${y * 12.5}%">${this.badge[1]}</span>`; })() : '';
  }
  deco(o) { this.marks = o.marks || {}; this.arrows = o.arrows || []; this.badge = o.badge || null; this.paint(); }
  down(e) {
    if (e.target.closest('.promo')) return; e.preventDefault(); this.kb = false; const s = this.at(e); if (s < 0) return;
    if (e.button === 2) { const up = ev => { window.removeEventListener('pointerup', up); const t = this.at(ev); if (t < 0) return; const i = this.user.findIndex(u => u[0] === s && u[1] === t); if (i >= 0) this.user.splice(i, 1); else this.user.push([s, t]); this.paint(); }; window.addEventListener('pointerup', up); return; }
    if (e.button || this.drag) return; if (this.user.length) this.user = [];
    if (this.closePromo) this.closePromo(); if (this.o.onTap && this.o.onTap(s)) return;
    const own = this.o.canMove && this.o.canMove(s), was = this.sel === s;
    if (this.sel >= 0 && this.sel !== s && this.o.targets(this.sel).includes(s)) { const f = this.sel; this.sel = -1; this.paint(); this.o.onMove(f, s); return; }
    if (!own) { this.sel = -1; this.paint(); return; }
    this.sel = s; this.paint(); const el = this.pc.get(s); if (!el) return; const r = this.el.getBoundingClientRect(), w = r.width / 8, x0 = e.clientX, y0 = e.clientY; let live = false; this.drag = true;
    const mv = ev => { if (!live && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; if (!live) { live = true; el.classList.add('na', 'drag'); } el.style.transform = `translate(${ev.clientX - r.left - w / 2}px,${ev.clientY - r.top - w * (ev.pointerType === 'touch' ? .95 : .5)}px) scale(${ev.pointerType === 'touch' ? 1.5 : 1.08})`; const t = this.at(ev); if (t !== this.over) { this.over = t; $$('.hov', this.$m).forEach(n => n.remove()); if (t >= 0) { const [x, y] = this.xy(t); this.$m.insertAdjacentHTML('beforeend', `<i class="hov" style="left:${x * 12.5}%;top:${y * 12.5}%"></i>`); } } };
    const up = ev => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); this.drag = false; this.over = -1; el.classList.remove('drag');
      if (!live) { if (was) { this.sel = -1; this.paint(); } return; }
      const t = ev.type === 'pointerup' ? this.at(ev) : -1; if (t >= 0 && t !== s && this.o.targets(s).includes(t)) { this.dropped = t; this.pos(el, t); this.sel = -1; this.paint(); const ok = this.o.onMove(s, t); if (ok === false) { this.dropped = -1; el.classList.remove('na'); this.pos(el, s); } } else { el.classList.remove('na'); this.pos(el, s); this.sel = was ? -1 : s; this.paint(); } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  keys(e) {
    if (!this.el.matches(':focus-visible') && !this.kb) return; const d = { ArrowUp: 16, ArrowDown: -16, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); this.kb = true; const n = this.cur + (this.flip ? -d : d); if (!(n & 136)) this.cur = n; this.paint(); const p = this.pc.get(this.cur), N = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' }; say(sn(this.cur) + (p ? ', ' + (p.dataset.p[0] === 'w' ? 'white ' : 'black ') + N[p.dataset.p[1]] : ', empty')); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); this.kb = true; const s = this.cur; if (this.sel >= 0 && this.sel !== s && this.o.targets(this.sel).includes(s)) { const f = this.sel; this.sel = -1; this.o.onMove(f, s); } else { this.sel = this.sel !== s && this.o.canMove && this.o.canMove(s) ? s : -1; } this.paint(); }
    else if (e.key === 'Escape') { this.sel = -1; this.paint(); }
  }
  promote(to, white, cb) { // ask which piece a pawn becomes
    const [x, y] = this.xy(to), top = y === 0, c = white ? 'w' : 'b', d = document.createElement('div'); d.className = 'promo'; d.style.left = x * 12.5 + '%'; d.style[top ? 'top' : 'bottom'] = 0;
    d.innerHTML = [...(top ? 'QNRB' : 'BRNQ')].map(k => `<button data-k="${k.toLowerCase()}" aria-label="${{ Q: 'Queen', N: 'Knight', R: 'Rook', B: 'Bishop' }[k]}">${Art.piece(c + k)}</button>`).join(''); this.el.append(d); this.closePromo = () => { d.remove(); this.closePromo = null; cb(null); };
    d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.remove(); this.closePromo = null; cb(b.dataset.k); }; $(top ? 'button' : 'button:last-child', d).focus({ preventScroll: true });
  }
  shake() { this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake'); }
}
// Legal-move helpers shared by every screen that has a board
const Legal = {
  targets(fen, s) { E.load(fen); return E.legal().filter(m => E.mFrom(m) === s).map(E.mTo); },
  own(fen, s, side) { E.load(fen); const p = E.B[s]; return !!p && p >> 3 === (side === undefined ? E.side : side); },
  // resolves a from/to pair to a UCI string, asking for the promotion piece when needed
  async pick(board, fen, f, t) { E.load(fen); const ms = E.legal().filter(m => E.mFrom(m) === f && E.mTo(m) === t); if (!ms.length) return null; if (ms.length === 1) return E.uci(ms[0]); const w = E.side === 0; if (setg().autoq) return sn(f) + sn(t) + 'q'; const k = await new Promise(r => board.promote(t, w, r)); return k ? sn(f) + sn(t) + k : null; },
};
const lastOf = u => u ? [sq(u.slice(0, 2)), sq(u.slice(2, 4))] : null;
function playUci(fen, u) { E.load(fen); const m = E.fromUci(u); if (!m) return null; const san = E.san(m); E.mk(m); return { u, san, fen: E.fen(), end: E.result(), check: E.inCheck() }; }
function miniBoard(fen, flip, last) { let h = '', r = 7, f = 0; const at = (r, f) => flip ? [7 - f, r] : [f, 7 - r]; if (last) for (const s of last) { const [x, y] = at(s >> 4, s & 7); h += `<i style="left:${x * 12.5}%;top:${y * 12.5}%"></i>`; } for (const ch of fen.split(' ')[0]) { if (ch === '/') { r--; f = 0; } else if (ch > '0' && ch < '9') f += +ch; else { const [x, y] = at(r, f); h += `<div style="left:${x * 12.5}%;top:${y * 12.5}%">${Art.piece((ch < 'a' ? 'w' : 'b') + ch.toUpperCase())}</div>`; f++; } } return `<div class="mini" aria-hidden="true">${SQUARES}${h}</div>`; }
