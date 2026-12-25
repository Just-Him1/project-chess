// Chess engine: rules, move generation, evaluation and search.
// Self-contained on purpose: the UI turns this function's source into a Web Worker.
// Board: 0x88 mailbox. Pieces: white 1-6 (P N B R Q K), black 9-14.
// Move: from | to<<7 | promo<<14 | flag<<17   (flag 1 = en passant, 2 = castle, 3 = double push)
function createEngine(ttBits) {
  'use strict';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const MATE = 30000, MATEB = 29000, INF = 31000, MAXPLY = 96;
  const VAL = [0, 100, 320, 330, 500, 950, 20000, 0, 0, 100, 320, 330, 500, 950, 20000, 0];
  const KN = [33, 31, 18, 14, -33, -31, -18, -14], D8 = [1, -1, 16, -16, 15, -15, 17, -17], BD = [15, -15, 17, -17], RD = [1, -1, 16, -16];
  const DIRS = [null, null, KN, BD, RD, D8, D8];

  // ---------- piece-square tables (rank 8 first) ----------
  const MGV = [0, 82, 337, 365, 477, 1025, 0], EGV = [0, 94, 281, 297, 512, 936, 0], PHV = [0, 0, 1, 1, 2, 4, 0];
  const PMG = [null,
    [0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
    [-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
    [-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
    [32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
    [-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
    [-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14]];
  const PEG = [null,
    [0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0],
    [-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64],
    [-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17],
    [13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20],
    [-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41],
    [-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43]];
  const TMG = new Int32Array(16 * 128), TEG = new Int32Array(16 * 128), PH = new Int32Array(16);
  for (let t = 1; t < 7; t++) { PH[t] = PH[t + 8] = PHV[t]; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const s = r * 16 + f, w = (7 - r) * 8 + f, b = r * 8 + f;
    TMG[t << 7 | s] = MGV[t] + PMG[t][w]; TEG[t << 7 | s] = EGV[t] + PEG[t][w];
    TMG[(t + 8) << 7 | s] = -(MGV[t] + PMG[t][b]); TEG[(t + 8) << 7 | s] = -(EGV[t] + PEG[t][b]);
  } }

  // ---------- hashing ----------
  let seed = 1070372;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const ZL = new Int32Array(16 * 128), ZH = new Int32Array(16 * 128), ZCL = new Int32Array(16), ZCH = new Int32Array(16), ZEL = new Int32Array(128), ZEH = new Int32Array(128);
  for (let i = 0; i < 2048; i++) { ZL[i] = rnd(); ZH[i] = rnd(); }
  for (let i = 0; i < 16; i++) { ZCL[i] = rnd(); ZCH[i] = rnd(); }
  for (let i = 0; i < 128; i++) { ZEL[i] = rnd(); ZEH[i] = rnd(); }
  const ZSL = rnd(), ZSH = rnd();
  const TBITS = ttBits || 18, TMASK = (1 << TBITS) - 1;
  let TT = null; const tt = () => TT || (TT = new Int32Array((TMASK + 1) * 3));
  const PMASK = (1 << 13) - 1; let PT = null;

  // ---------- state ----------
  const B = new Int8Array(128), PL = new Uint8Array(32), IX = new Uint8Array(128), PC = new Int32Array(2), K = new Int32Array(2);
  const CR = new Int8Array(128).fill(15); CR[4] = 12; CR[0] = 13; CR[7] = 14; CR[116] = 3; CR[112] = 7; CR[119] = 11;
  let S = 0, C = 0, EP = -1, HM = 0, FM = 1, lo = 0, hi = 0, pl = 0, ph2 = 0, mg = 0, eg = 0, phase = 0, sp = 0;
  const HW = 12, H = new Int32Array(3000 * HW);

  function put(s, p) {
    const c = p >> 3, k = p << 7 | s; B[s] = p; IX[s] = PC[c]; PL[c * 16 + PC[c]++] = s;
    lo ^= ZL[k]; hi ^= ZH[k]; mg += TMG[k]; eg += TEG[k]; phase += PH[p];
    if ((p & 7) === 1) { pl ^= ZL[k]; ph2 ^= ZH[k]; }
  }
  function del(s) {
    const p = B[s], c = p >> 3, k = p << 7 | s, i = IX[s], last = PL[c * 16 + --PC[c]];
    PL[c * 16 + i] = last; IX[last] = i; B[s] = 0;
    lo ^= ZL[k]; hi ^= ZH[k]; mg -= TMG[k]; eg -= TEG[k]; phase -= PH[p];
    if ((p & 7) === 1) { pl ^= ZL[k]; ph2 ^= ZH[k]; }
  }
  function mov(f, t) {
    const p = B[f], c = p >> 3, k = p << 7 | f, q = p << 7 | t; B[f] = 0; B[t] = p; IX[t] = IX[f]; PL[c * 16 + IX[f]] = t;
    lo ^= ZL[k] ^ ZL[q]; hi ^= ZH[k] ^ ZH[q]; mg += TMG[q] - TMG[k]; eg += TEG[q] - TEG[k];
    if ((p & 7) === 1) { pl ^= ZL[k] ^ ZL[q]; ph2 ^= ZH[k] ^ ZH[q]; }
  }
  // the hash and scores are restored from the history, so undo only touches the board and lists
  function rput(s, p) { const c = p >> 3; B[s] = p; IX[s] = PC[c]; PL[c * 16 + PC[c]++] = s; }
  function rdel(s) { const c = B[s] >> 3, i = IX[s], last = PL[c * 16 + --PC[c]]; PL[c * 16 + i] = last; IX[last] = i; B[s] = 0; }
  function rmov(f, t) { const p = B[f]; B[f] = 0; B[t] = p; IX[t] = IX[f]; PL[(p >> 3) * 16 + IX[f]] = t; }

  const sqi = s => (s.charCodeAt(1) - 49) * 16 + s.charCodeAt(0) - 97, sqn = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  const mFrom = m => m & 127, mTo = m => (m >> 7) & 127, mPromo = m => (m >> 14) & 7, mFlag = m => (m >> 17) & 3;

  function load(fen) {
    B.fill(0); PC[0] = PC[1] = 0; lo = hi = pl = ph2 = mg = eg = phase = sp = 0; K[0] = K[1] = -1;
    const p = fen.trim().split(/\s+/); let r = 7, f = 0;
    for (const ch of p[0]) {
      if (ch === '/') { r--; f = 0; } else if (ch >= '1' && ch <= '8') f += +ch; else {
        const i = 'PNBRQK'.indexOf(ch.toUpperCase()) + 1; if (!i || r < 0 || f > 7) throw new Error('Bad FEN');
        const c = ch === ch.toLowerCase() ? 1 : 0, s = r * 16 + f++; if (PC[c] >= 16) throw new Error('Too many pieces');
        put(s, i + c * 8); if (i === 6) K[c] = s;
      }
    }
    if (K[0] < 0 || K[1] < 0) throw new Error('Both kings are needed');
    S = p[1] === 'b' ? 1 : 0; C = 0;
    const cs = p[2] || '-';
    if (cs.includes('K') && B[4] === 6 && B[7] === 4) C |= 1; if (cs.includes('Q') && B[4] === 6 && B[0] === 4) C |= 2;
    if (cs.includes('k') && B[116] === 14 && B[119] === 12) C |= 4; if (cs.includes('q') && B[116] === 14 && B[112] === 12) C |= 8;
    EP = -1; if (p[3] && p[3] !== '-') { const e = sqi(p[3]), o = S ? 16 : -16; if (B[e + o] === (S ? 1 : 9) && epUseful(e)) EP = e; }
    HM = +p[4] || 0; FM = +p[5] || 1;
    lo ^= ZCL[C]; hi ^= ZCH[C]; if (S) { lo ^= ZSL; hi ^= ZSH; } if (EP >= 0) { lo ^= ZEL[EP]; hi ^= ZEH[EP]; }
  }
  function epUseful(e) { const o = S ? 16 : -16, me = S ? 9 : 1; return (!((e + o + 1) & 136) && B[e + o + 1] === me) || (!((e + o - 1) & 136) && B[e + o - 1] === me); }
  function fen() {
    let o = ''; for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = B[r * 16 + f]; if (!p) e++; else { if (e) o += e; e = 0; const c = 'PNBRQK'[(p & 7) - 1]; o += p > 8 ? c.toLowerCase() : c; } } if (e) o += e; if (r) o += '/'; }
    return o + (S ? ' b ' : ' w ') + ((C & 1 ? 'K' : '') + (C & 2 ? 'Q' : '') + (C & 4 ? 'k' : '') + (C & 8 ? 'q' : '') || '-') + ' ' + (EP >= 0 ? sqn(EP) : '-') + ' ' + HM + ' ' + FM;
  }

  // ---------- attacks ----------
  function attacked(s, by) {
    const o = by << 3; let q;
    if (by) { if ((!((q = s + 15) & 136) && B[q] === 9) || (!((q = s + 17) & 136) && B[q] === 9)) return true; }
    else if ((!((q = s - 15) & 136) && B[q] === 1) || (!((q = s - 17) & 136) && B[q] === 1)) return true;
    for (let i = 0; i < 8; i++) { q = s + KN[i]; if (!(q & 136) && B[q] === 2 + o) return true; }
    for (let i = 0; i < 8; i++) {
      const d = D8[i], sl = i < 4 ? 4 : 3; q = s + d; if (q & 136) continue; if (B[q] === 6 + o) return true;
      while (!(q & 136)) { const v = B[q]; if (v) { if (v === sl + o || v === 5 + o) return true; break; } q += d; }
    }
    return false;
  }
  const inCheck = () => attacked(K[S], S ^ 1);
  // squares of all pieces of `by` that attack s (direct attackers only)
  function attackers(s, by) {
    const out = [];
    for (let i = 0; i < PC[by]; i++) { const f = PL[by * 16 + i]; if (f !== s && hits(f, s)) out.push(f); }
    return out;
  }
  function hits(f, s) {
    const p = B[f], t = p & 7, d = s - f;
    if (t === 1) return p > 8 ? d === -15 || d === -17 : d === 15 || d === 17;
    if (t === 2) return KN.includes(d); if (t === 6) return D8.includes(d);
    for (const x of DIRS[t]) { let q = f + x; while (!(q & 136)) { if (q === s) return true; if (B[q]) break; q += x; } }
    return false;
  }

  // ---------- move generation ----------
  const MV = new Int32Array(300 * 230), MS = new Int32Array(300 * 230);
  function gen(n, caps) {
    const sd = S, dir = sd ? -16 : 16, base = sd << 4, cnt = PC[sd];
    for (let i = 0; i < cnt; i++) {
      const f = PL[base + i], t = B[f] & 7;
      if (t === 1) {
        const r = f >> 4, pr = r === (sd ? 1 : 6), to = f + dir;
        if (!B[to]) {
          if (pr) { const m = f | to << 7; MV[n++] = m | 5 << 14; if (!caps) { MV[n++] = m | 2 << 14; MV[n++] = m | 4 << 14; MV[n++] = m | 3 << 14; } }
          else if (!caps) { MV[n++] = f | to << 7; if (r === (sd ? 6 : 1) && !B[to + dir]) MV[n++] = f | (to + dir) << 7 | 3 << 17; }
        }
        for (let k = -1; k < 2; k += 2) {
          const q = to + k; if (q & 136) continue; const v = B[q];
          if (v) { if (v >> 3 !== sd) { const m = f | q << 7; if (pr) { MV[n++] = m | 5 << 14; if (!caps) { MV[n++] = m | 2 << 14; MV[n++] = m | 4 << 14; MV[n++] = m | 3 << 14; } } else MV[n++] = m; } }
          else if (q === EP) MV[n++] = f | q << 7 | 1 << 17;
        }
      } else if (t === 2 || t === 6) {
        const D = t === 2 ? KN : D8;
        for (let k = 0; k < 8; k++) { const q = f + D[k]; if (q & 136) continue; const v = B[q]; if (v ? v >> 3 !== sd : !caps) MV[n++] = f | q << 7; }
        if (t === 6 && !caps && C) {
          const b = sd ? 112 : 0, c = C >> (sd ? 2 : 0), e = sd ^ 1;
          if ((c & 3) && f === b + 4 && !attacked(f, e)) {
            if ((c & 1) && !B[b + 5] && !B[b + 6] && !attacked(b + 5, e)) MV[n++] = f | (b + 6) << 7 | 2 << 17;
            if ((c & 2) && !B[b + 1] && !B[b + 2] && !B[b + 3] && !attacked(b + 3, e)) MV[n++] = f | (b + 2) << 7 | 2 << 17;
          }
        }
      } else {
        const D = DIRS[t];
        for (let k = 0; k < D.length; k++) { const d = D[k]; let q = f + d; while (!(q & 136)) { const v = B[q]; if (!v) { if (!caps) MV[n++] = f | q << 7; } else { if (v >> 3 !== sd) MV[n++] = f | q << 7; break; } q += d; } }
      }
    }
    return n;
  }
  function mk(m) {
    const f = m & 127, t = (m >> 7) & 127, pr = (m >> 14) & 7, fl = (m >> 17) & 3, p = B[f], cs = fl === 1 ? t + (S ? 16 : -16) : t, cap = B[cs], h = sp * HW;
    H[h] = m; H[h + 1] = cap; H[h + 2] = C; H[h + 3] = EP; H[h + 4] = HM; H[h + 5] = lo; H[h + 6] = hi; H[h + 7] = pl; H[h + 8] = ph2; H[h + 9] = mg; H[h + 10] = eg; H[h + 11] = phase; sp++;
    if (cap) del(cs); mov(f, t); if (pr) { del(t); put(t, pr + (S << 3)); }
    if (fl === 2) { if (t > f) mov(t + 1, t - 1); else mov(t - 2, t + 1); }
    if ((p & 7) === 6) K[S] = t;
    if (EP >= 0) { lo ^= ZEL[EP]; hi ^= ZEH[EP]; EP = -1; }
    const nc = C & CR[f] & CR[t]; if (nc !== C) { lo ^= ZCL[C] ^ ZCL[nc]; hi ^= ZCH[C] ^ ZCH[nc]; C = nc; }
    HM = (p & 7) === 1 || cap ? 0 : HM + 1; if (S) FM++;
    S ^= 1; lo ^= ZSL; hi ^= ZSH;
    if (fl === 3) { const e = (f + t) >> 1; if (epUseful(e)) { EP = e; lo ^= ZEL[e]; hi ^= ZEH[e]; } }
    if (attacked(K[S ^ 1], S)) { un(); return false; }
    return true;
  }
  function un() {
    const h = --sp * HW, m = H[h], cap = H[h + 1], f = m & 127, t = (m >> 7) & 127, pr = (m >> 14) & 7, fl = (m >> 17) & 3;
    S ^= 1; if (S) FM--;
    if (fl === 2) { if (t > f) rmov(t - 1, t + 1); else rmov(t + 1, t - 2); }
    if (pr) { rdel(t); rput(t, 1 + (S << 3)); }
    rmov(t, f); if (cap) rput(fl === 1 ? t + (S ? 16 : -16) : t, cap);
    if ((B[f] & 7) === 6) K[S] = f;
    C = H[h + 2]; EP = H[h + 3]; HM = H[h + 4]; lo = H[h + 5]; hi = H[h + 6]; pl = H[h + 7]; ph2 = H[h + 8]; mg = H[h + 9]; eg = H[h + 10]; phase = H[h + 11];
  }
  function mkNull() { const h = sp * HW; H[h] = 0; H[h + 3] = EP; H[h + 4] = HM; H[h + 5] = lo; H[h + 6] = hi; sp++; if (EP >= 0) { lo ^= ZEL[EP]; hi ^= ZEH[EP]; EP = -1; } HM = 0; S ^= 1; lo ^= ZSL; hi ^= ZSH; }
  function unNull() { const h = --sp * HW; S ^= 1; EP = H[h + 3]; HM = H[h + 4]; lo = H[h + 5]; hi = H[h + 6]; }
  const SCR = 280 * 230;
  function legal() { const e = gen(SCR, false), a = []; for (let i = SCR; i < e; i++) a.push(MV[i]); return a.filter(m => mk(m) && (un(), true)); }
  function perft(d, b) { b = b || 0; if (!d) return 1; const s = b * 230, e = gen(s, false); let n = 0; for (let i = s; i < e; i++) if (mk(MV[i])) { n += perft(d - 1, b + 1); un(); } return n; }

  // ---------- draws ----------
  function reps() { let n = 1; for (let i = sp - 4; i >= 0 && i >= sp - HM; i -= 2) if (H[i * HW + 5] === lo && H[i * HW + 6] === hi) n++; return n; }
  function isRep() { for (let i = sp - 4; i >= 0 && i >= sp - HM; i -= 2) if (H[i * HW + 5] === lo && H[i * HW + 6] === hi) return true; return false; }
  function insufficient() {
    const a = PC[0], b = PC[1]; if (a + b > 4) return false; if (a + b === 2) return true;
    const minor = c => { for (let i = 0; i < PC[c]; i++) { const t = B[PL[c * 16 + i]] & 7; if (t !== 6 && t !== 2 && t !== 3) return false; } return true; };
    if (!minor(0) || !minor(1)) return false; if (a + b === 3) return true;
    if (a !== 2 || b !== 2) return false;
    const bs = []; for (let c = 0; c < 2; c++) for (let i = 0; i < 2; i++) { const s = PL[c * 16 + i]; if ((B[s] & 7) === 2) return false; if ((B[s] & 7) === 3) bs.push(((s >> 4) + s) & 1); }
    return bs[0] === bs[1];
  }
  function result() {
    if (!legal().length) return inCheck() ? 'checkmate' : 'stalemate';
    if (insufficient()) return 'material'; if (HM >= 100) return 'fifty'; if (reps() >= 3) return 'repetition'; return null;
  }

  // ---------- evaluation ----------
  const PASS_M = [0, 2, 4, 10, 25, 55, 100, 0], PASS_E = [0, 10, 16, 32, 60, 105, 175, 0], MOBM = [0, 0, 4, 4, 2, 1, 0], MOBE = [0, 0, 3, 4, 4, 3, 0], MOB0 = [0, 0, 4, 6, 7, 13, 0], KAT = [0, 0, 20, 20, 40, 80, 0];
  const RK = new Int32Array(20), Rk = new Int32Array(20), KSAFE = new Int32Array(64);
  for (let i = 0; i < 64; i++) KSAFE[i] = Math.min(500, i * i * 0.55 + i * 2);
  let pm = 0, pe = 0, wf = 0, bf = 0;
  function pawns() { // sets pm, pe (white view) and the pawn file masks, cached by pawn hash
    if (!PT) PT = new Int32Array((PMASK + 1) * 6);
    const h = (pl & PMASK) * 6; if (PT[h] === pl && PT[h + 1] === ph2 && PT[h + 5]) { pm = PT[h + 2]; pe = PT[h + 3]; wf = PT[h + 4] & 255; bf = PT[h + 4] >> 8; return; }
    pm = pe = wf = bf = 0; RK.fill(9); Rk.fill(-1); const cw = [0, 0, 0, 0, 0, 0, 0, 0], cb = [0, 0, 0, 0, 0, 0, 0, 0], mw = [-1, -1, -1, -1, -1, -1, -1, -1], mb = [9, 9, 9, 9, 9, 9, 9, 9];
    for (let i = 0; i < PC[0]; i++) { const s = PL[i]; if (B[s] === 1) { const f = s & 7, r = s >> 4; cw[f]++; wf |= 1 << f; if (r < RK[f + 1]) RK[f + 1] = r; if (r > mw[f]) mw[f] = r; } }
    for (let i = 0; i < PC[1]; i++) { const s = PL[16 + i]; if (B[s] === 9) { const f = s & 7, r = s >> 4; cb[f]++; bf |= 1 << f; if (r > Rk[f + 1]) Rk[f + 1] = r; if (r < mb[f]) mb[f] = r; } }
    for (let i = 0; i < PC[0]; i++) { const s = PL[i]; if (B[s] !== 1) continue; const f = s & 7, r = s >> 4;
      if (Rk[f] <= r && Rk[f + 1] <= r && Rk[f + 2] <= r) { const sup = hasP(s - 17, 1) || hasP(s - 15, 1) || hasP(s - 1, 1) || hasP(s + 1, 1); pm += PASS_M[r] + (sup ? 8 : 0); pe += PASS_E[r] + (sup ? 14 : 0); }
      if (!((f && cw[f - 1]) || (f < 7 && cw[f + 1]))) { pm -= 13; pe -= 12; } }
    for (let i = 0; i < PC[1]; i++) { const s = PL[16 + i]; if (B[s] !== 9) continue; const f = s & 7, r = s >> 4;
      if (RK[f] >= r && RK[f + 1] >= r && RK[f + 2] >= r) { const sup = hasP(s + 17, 9) || hasP(s + 15, 9) || hasP(s - 1, 9) || hasP(s + 1, 9); pm -= PASS_M[7 - r] + (sup ? 8 : 0); pe -= PASS_E[7 - r] + (sup ? 14 : 0); }
      if (!((f && cb[f - 1]) || (f < 7 && cb[f + 1]))) { pm += 13; pe += 12; } }
    for (let f = 0; f < 8; f++) { if (cw[f] > 1) { pm -= 9 * (cw[f] - 1); pe -= 20 * (cw[f] - 1); } if (cb[f] > 1) { pm += 9 * (cb[f] - 1); pe += 20 * (cb[f] - 1); } }
    PT[h] = pl; PT[h + 1] = ph2; PT[h + 2] = pm; PT[h + 3] = pe; PT[h + 4] = wf | bf << 8; PT[h + 5] = 1;
  }
  const hasP = (s, p) => !(s & 136) && B[s] === p;
  const kdist = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  const cdist = s => { const f = s & 7, r = s >> 4; return Math.max(3 - f, f - 4) + Math.max(3 - r, r - 4); };
  function evaluate() { // centipawns, from the side to move
    pawns(); let m = mg + pm, e = eg + pe;
    for (let c = 0; c < 2; c++) {
      const sg = c ? -1 : 1, base = c << 4, own = c ? bf : wf, opp = c ? wf : bf, ek = K[c ^ 1], ep1 = c ? 1 : 9; let bishops = 0, ka = 0, kn = 0, sm = 0, se = 0;
      for (let i = 0; i < PC[c]; i++) {
        const s = PL[base + i], t = B[s] & 7; if (t === 1 || t === 6) continue;
        const D = DIRS[t]; let mob = 0, z = 0;
        for (let k = 0; k < D.length; k++) {
          const d = D[k]; let q = s + d;
          while (!(q & 136)) { const v = B[q], df = (q & 7) - (ek & 7), dr = (q >> 4) - (ek >> 4); if (df * df <= 1 && dr * dr <= 1) z++; if (v) { if (v >> 3 !== c) mob++; break; } mob++; if (t === 2) break; q += d; }
        }
        sm += (mob - MOB0[t]) * MOBM[t]; se += (mob - MOB0[t]) * MOBE[t];
        if (z) { kn++; ka += KAT[t] * (z > 2 ? 2 : 1); }
        if (t === 3) bishops++;
        else if (t === 4) { const b = 1 << (s & 7); if (!(own & b)) { if (!(opp & b)) { sm += 26; se += 10; } else { sm += 12; se += 7; } } }
        if (t < 5 && t > 1) { const fw = c ? -16 : 16; if (hasP(s + fw + 1, ep1) || hasP(s + fw - 1, ep1)) { sm -= t === 4 ? 30 : 22; se -= t === 4 ? 24 : 18; } } // attacked by a pawn
      }
      if (bishops > 1) { sm += 24; se += 46; }
      if (kn > 1) sm += KSAFE[Math.min(63, (ka * kn) >> 4)];
      const k = K[c], up = c ? -16 : 16, kr = c ? 7 - (k >> 4) : k >> 4; // pawn shield
      if (kr < 2) for (let d = -1; d < 2; d++) { const q = k + up + d; if (q & 136) continue; const pn = c ? 9 : 1; if (B[q] === pn) sm += 13; else if (!((q + up) & 136) && B[q + up] === pn) sm += 7; else if (!(own >> (q & 7) & 1)) sm -= 14; }
      if (PC[c ^ 1] === 1 && phase >= 2) { se += cdist(ek) * 22 + (14 - 2 * kdist(K[0], K[1])) * 7; } // chase a bare king
      m += sg * sm; e += sg * se;
    }
    const p = phase > 24 ? 24 : phase; let v = (m * p + e * (24 - p)) / 24;
    if (phase <= 2 && !wf && !bf && phase < 2) v = v / 8; // a lone minor piece cannot win
    if (HM > 40) v = v * (120 - HM) / 80;
    return ((S ? -v : v) | 0) + 10;
  }

  // ---------- static exchange evaluation ----------
  function lva(s, c) { // least valuable attacker of s for side c, or -1
    let best = -1, bv = 1e9; for (let i = 0; i < PC[c]; i++) { const f = PL[c * 16 + i], p = B[f]; if (!p || p >> 3 !== c || f === s) continue; const v = VAL[p]; if (v < bv && hits(f, s)) { bv = v; best = f; if (v === 100) break; } } return best;
  }
  const GA = new Int32Array(40);
  function see(m) { // net material result of a move when both sides keep capturing on the target square
    const f = m & 127, t = (m >> 7) & 127, fl = (m >> 17) & 3, pr = (m >> 14) & 7; if (fl === 2) return 0;
    const rem = []; let c = B[f] >> 3, n = 0, on = pr ? VAL[pr] : VAL[B[f]];
    GA[0] = (fl === 1 ? 100 : VAL[B[t]]) + (pr ? VAL[pr] - 100 : 0);
    const bt = B[t]; rem.push(f, B[f]); B[t] = pr ? pr + (c << 3) : B[f]; B[f] = 0;
    let es = -1; if (fl === 1) { es = t + (c ? 16 : -16); rem.push(es, B[es]); B[es] = 0; }
    c ^= 1;
    for (;;) {
      const a = lva(t, c); if (a < 0) break;
      const av = VAL[B[a]]; if (av === 20000) { const sv = B[a]; B[a] = 0; const safe = lva(t, c ^ 1) < 0; B[a] = sv; if (!safe) break; }
      n++; GA[n] = on - GA[n - 1]; on = av; rem.push(a, B[a]); B[a] = 0; c ^= 1; if (n > 30) break;
    }
    while (n > 0) { if (GA[n] > -GA[n - 1]) GA[n - 1] = -GA[n]; n--; }
    for (let i = rem.length - 2; i >= 0; i -= 2) B[rem[i]] = rem[i + 1]; B[t] = bt; return GA[0];
  }

  // ---------- search ----------
  let nodes = 0, stop = false, tEnd = 0, nMax = 0, seldepth = 0;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const KILL = new Int32Array(MAXPLY * 2 + 8), HIST = new Int32Array(16 * 128), CMV = new Int32Array(16 * 128), PV = new Int32Array(MAXPLY * MAXPLY + MAXPLY), PVL = new Int32Array(MAXPLY + 2), LMR = new Int32Array(64 * 64), EVS = new Int32Array(MAXPLY + 4);
  for (let d = 1; d < 64; d++) for (let n = 1; n < 64; n++) LMR[d * 64 + n] = (0.8 + Math.log(d) * Math.log(n) / 2.3) | 0;
  const tick = () => { if ((++nodes & 1023) === 0 && (now() > tEnd || nodes > nMax)) stop = true; };
  function order(s, e, hm, ply) {
    const pmv = sp ? H[(sp - 1) * HW] : 0, cm = pmv ? CMV[B[(pmv >> 7) & 127] << 7 | (pmv >> 7) & 127] : 0;
    for (let i = s; i < e; i++) {
      const m = MV[i], c = (m >> 17 & 3) === 1 ? 1 : B[(m >> 7) & 127]; let v;
      if (m === hm) v = 1 << 28;
      else if (c || (m >> 14 & 7)) { const p = B[m & 127] & 7; v = VAL[c] * 16 - VAL[p] / 8; if ((m >> 14 & 7) === 5) v += 12000; else if (m >> 14 & 7) v -= 4e6; if (c && VAL[c & 7] < VAL[p] - 50 && see(m) < 0) v -= 2e6; else v += 2e6; }
      else if (m === KILL[ply * 2]) v = 900001; else if (m === KILL[ply * 2 + 1]) v = 900000; else if (m === cm) v = 899999;
      else v = HIST[B[m & 127] << 7 | (m >> 7) & 127];
      MS[i] = v;
    }
  }
  function pick(i, e) { let b = i, v = MS[i]; for (let j = i + 1; j < e; j++) if (MS[j] > v) { v = MS[j]; b = j; } const m = MV[b]; if (b !== i) { MV[b] = MV[i]; MS[b] = MS[i]; MV[i] = m; MS[i] = v; } return m; }

  function qs(a, b, ply, qd) {
    tick(); if (stop) return 0; if (ply > seldepth) seldepth = ply; PVL[ply] = 0;
    if (ply >= MAXPLY - 2) return evaluate();
    const chk = attacked(K[S], S ^ 1) && qd < 6; let best = -INF, st = 0;
    if (!chk) { st = best = evaluate(); if (st >= b) return st; if (st > a) a = st; } else if (isRep()) return 0;
    const s = ply * 230, e = gen(s, !chk); order(s, e, 0, ply); let any = false;
    for (let i = s; i < e; i++) {
      const m = pick(i, e);
      if (!chk) { const c = (m >> 17 & 3) === 1 ? 1 : B[(m >> 7) & 127]; if (st + VAL[c] + 180 + ((m >> 14 & 7) ? 800 : 0) < a) continue; if (MS[i] < 0) break; }
      if (!mk(m)) continue; any = true; const v = -qs(-b, -a, ply + 1, qd + 1); un(); if (stop) return 0;
      if (v > best) { best = v; if (v > a) { a = v; savePV(ply, m); if (v >= b) return v; } }
    }
    return chk && !any ? -MATE + ply : best;
  }
  function savePV(ply, m) { const o = ply * MAXPLY, n = PVL[ply + 1]; PV[o] = m; for (let i = 0; i < n; i++) PV[o + 1 + i] = PV[o + MAXPLY + i]; PVL[ply] = n + 1; }

  function search(d, a, b, ply, nul) {
    if (stop) return 0; PVL[ply] = 0;
    if (HM >= 100 || isRep() || (PC[0] + PC[1] < 5 && insufficient())) return 0;
    if (a < -MATE + ply) a = -MATE + ply; if (b > MATE - ply - 1) b = MATE - ply - 1; if (a >= b) return a;
    const chk = attacked(K[S], S ^ 1); if (chk) d++;
    if (d <= 0) return qs(a, b, ply, 0);
    tick(); if (stop) return 0; if (ply >= MAXPLY - 2) return evaluate();
    const pv = b - a > 1, T = TT, h = (lo & TMASK) * 3; let hm = 0;
    if (T[h] === hi && T[h + 1]) {
      hm = T[h + 1]; const x = T[h + 2], td = (x >> 2) & 127, fl = x & 3; let v = x >> 16;
      if (td >= d && !pv) { if (v > MATEB) v -= ply; else if (v < -MATEB) v += ply; if (fl === 3 || (fl === 1 && v >= b) || (fl === 2 && v <= a)) return v; }
    }
    const st = chk ? -INF : evaluate(); EVS[ply] = st; const imp = !chk && ply > 1 && st > EVS[ply - 2];
    if (!pv && !chk && b < MATEB && b > -MATEB) {
      if (d <= 6 && st - 75 * (d - (imp ? 1 : 0)) >= b) return st;
      if (d <= 2 && st + 250 * d < a) { const v = qs(a, b, ply, 0); if (v < a) return v; }
      if (d >= 3 && nul && st >= b && phase > 2 && nonPawn(S)) {
        const R = 3 + (d >> 2) + (st - b > 200 ? 1 : 0); mkNull(); const v = -search(d - 1 - R, -b, -b + 1, ply + 1, false); unNull(); if (stop) return 0; if (v >= b) return v > MATEB ? b : v;
      }
    }
    if (d >= 5 && !hm) d--;
    const s = ply * 230, e = gen(s, false), a0 = a; order(s, e, hm, ply); let n = 0, best = -INF, bm = 0;
    for (let i = s; i < e; i++) {
      const m = pick(i, e), quiet = !B[(m >> 7) & 127] && !(m >> 14 & 7) && (m >> 17 & 3) !== 1, sc = MS[i];
      if (n && !pv && !chk && best > -MATEB) {
        if (quiet && d <= 5 && n > (3 + d * d) >> (imp ? 0 : 1) && n > 3) continue;
        if (quiet && d <= 5 && st + 90 + 90 * d <= a) continue;
        if (!quiet && sc < 0 && d <= 3 && !(m >> 14 & 7) && see(m) < -80 * d) continue;
      }
      const pk = B[m & 127] << 7 | (m >> 7) & 127;
      if (!mk(m)) continue; n++; let v;
      if (n === 1) v = -search(d - 1, -b, -a, ply + 1, true);
      else {
        let r = 0;
        if (d >= 3 && n > (pv ? 4 : 2) && (quiet || sc < 0) && !chk) { r = LMR[(d > 63 ? 63 : d) * 64 + (n > 63 ? 63 : n)]; if (pv) r--; if (!imp) r++; if (sc >= 899999) r--; if (attacked(K[S], S ^ 1)) r--; if (r > d - 2) r = d - 2; if (r < 0) r = 0; }
        v = -search(d - 1 - r, -a - 1, -a, ply + 1, true);
        if (v > a && r) v = -search(d - 1, -a - 1, -a, ply + 1, true);
        if (v > a && v < b) v = -search(d - 1, -b, -a, ply + 1, true);
      }
      un(); if (stop) return 0;
      if (v > best) { best = v; bm = m; if (v > a) { a = v; savePV(ply, m); if (v >= b) {
        if (quiet) { if (KILL[ply * 2] !== m) { KILL[ply * 2 + 1] = KILL[ply * 2]; KILL[ply * 2] = m; } const bo = d * d > 400 ? 400 : d * d; HIST[pk] += bo * 8 - (HIST[pk] * bo >> 11);
          for (let j = s; j < i; j++) { const q = MV[j]; if (!B[(q >> 7) & 127] && !(q >> 14 & 7)) { const k = B[q & 127] << 7 | (q >> 7) & 127; HIST[k] -= bo * 8 + (HIST[k] * bo >> 11); } }
          const p = sp ? H[(sp - 1) * HW] : 0; if (p) CMV[B[(p >> 7) & 127] << 7 | (p >> 7) & 127] = m; }
        break; } } }
    }
    if (!n) return chk ? -MATE + ply : 0;
    let v = best; if (v > MATEB) v += ply; else if (v < -MATEB) v -= ply;
    T[h] = hi; T[h + 1] = bm; T[h + 2] = v << 16 | (d > 127 ? 127 : d) << 2 | (best >= b ? 1 : best > a0 ? 3 : 2);
    return best;
  }
  const nonPawn = c => { for (let i = 0; i < PC[c]; i++) { const t = B[PL[c * 16 + i]] & 7; if (t > 1 && t < 6) return true; } return false; };
  function begin(o) { tt(); nodes = 0; stop = false; seldepth = 0; tEnd = now() + (o.time || 1e9); nMax = o.nodes || 1e12; KILL.fill(0); for (let i = 0; i < HIST.length; i++) HIST[i] >>= 3; }
  // Iterative deepening. o: {depth, time, nodes, multipv, only:[moves], info(lines, depth)}. Returns lines, best first, scores from the side to move.
  function think(o) {
    begin(o); const all = o.only || legal(), k = Math.min(o.multipv || 1, all.length), t0 = now(); let lines = all.slice(0, k).map(m => ({ m, s: 0, pv: [m], d: 0 })); if (!all.length) return [];
    let ordm = all.slice(); if (T0move()) { const x = T0move(), i = ordm.indexOf(x); if (i > 0) { ordm.splice(i, 1); ordm.unshift(x); } }
    for (let d = 1; d <= (o.depth || 60); d++) {
      const res = [], used = new Set();
      for (let p = 0; p < k; p++) {
        let bm = 0, bs = -INF, pv = null, prev = lines[p] && lines[p].d ? lines[p].s : 0, w = d >= 5 && Math.abs(prev) < 5000 ? 30 : INF, a = Math.max(-INF, prev - w), b = Math.min(INF, prev + w);
        for (;;) {
          let al = a, n = 0; bm = 0; bs = -INF;
          for (const m of ordm) {
            if (used.has(m)) continue; mk(m); let v;
            if (!n) v = -search(d - 1, -b, -al, 1, true);
            else { v = -search(d - 1 - (n > 8 && d > 5 ? 1 : 0), -al - 1, -al, 1, true); if (v > al) v = -search(d - 1, -b, -al, 1, true); }
            un(); if (stop) break; n++;
            if (v > bs) { bs = v; bm = m; if (v > al) { al = v; pv = [m]; for (let i = 0; i < PVL[1]; i++) pv.push(PV[MAXPLY + i]); if (v >= b) break; } }
          }
          if (stop) break; if (bs <= a && a > -INF) { a = -INF; continue; } if (bs >= b && b < INF) { b = INF; continue; } break;
        }
        if (stop) { if (p === 0 && bm && pv && pv[0] === bm && bs > lines[0].s - 40 && d > 1) { lines = [{ m: bm, s: bs, pv, d }].concat(lines.filter(l => l.m !== bm)).slice(0, k); } break; }
        used.add(bm); res.push({ m: bm, s: bs, pv: pv || [bm], d }); const i = ordm.indexOf(bm); ordm.splice(i, 1); ordm.splice(p, 0, bm);
      }
      if (stop) break; res.sort((x, y) => y.s - x.s); lines = res;
      if (o.info) o.info(lines, d, nodes, now() - t0);
      if (all.length === 1 && !o.full && d >= 6) break; if (Math.abs(lines[0].s) > MATEB && MATE - Math.abs(lines[0].s) <= d - 2 && k === 1) break;
      if (o.soft && now() - t0 > o.soft) break;
    }
    lines.nodes = nodes; lines.time = now() - t0; return lines;
  }
  function T0move() { const h = (lo & TMASK) * 3; return TT[h] === hi ? TT[h + 1] : 0; }
  // Exact score for every legal move at a fixed depth (used by the weaker bots).
  function scoreAll(d, o) {
    begin(o || {}); let ms = legal(), res = ms.map(m => ({ m, s: 0 }));
    for (let k = 1; k <= d; k++) { const r = []; for (const x of res) { mk(x.m); const v = k === 1 ? -qs(-INF, INF, 1, 0) : -search(k - 1, -INF, INF, 1, true); un(); if (stop) return res; r.push({ m: x.m, s: v }); } res = r.sort((a, b) => b.s - a.s); }
    return res;
  }

  // ---------- notation ----------
  const uci = m => sqn(m & 127) + sqn((m >> 7) & 127) + ((m >> 14 & 7) ? '.pnbrq'[m >> 14 & 7] : '');
  const fromUci = u => legal().find(m => uci(m) === u) || 0;
  function san(m) {
    const f = m & 127, t = (m >> 7) & 127, p = B[f] & 7, fl = m >> 17 & 3, cap = B[t] || fl === 1; let o;
    if (fl === 2) o = t > f ? 'O-O' : 'O-O-O';
    else if (p === 1) o = (cap ? 'abcdefgh'[f & 7] + 'x' : '') + sqn(t) + ((m >> 14 & 7) ? '=' + '.PNBRQ'[m >> 14 & 7] : '');
    else { let d = ''; const r = legal().filter(x => x !== m && ((x >> 7) & 127) === t && B[x & 127] === B[f]); if (r.length) { const sf = r.some(x => (x & 7) === (f & 7)), sr = r.some(x => ((x & 127) >> 4) === (f >> 4)); d = !sf ? 'abcdefgh'[f & 7] : !sr ? '' + ((f >> 4) + 1) : sqn(f); } o = '.PNBRQK'[p] + d + (cap ? 'x' : '') + sqn(t); }
    if (mk(m)) { if (inCheck()) o += legal().length ? '+' : '#'; un(); } return o;
  }
  const clean = s => s.replace(/[+#?!]/g, '').replace(/0/g, 'O').replace('e.p.', '').trim();
  function parse(s) { const c = clean(s); const l = legal(); return l.find(m => clean(san(m)) === c) || l.find(m => clean(san(m)).replace('=', '') === c) || l.find(m => uci(m) === s.toLowerCase()) || 0; }
  function sanLine(ms) { const o = []; let n = 0; for (const m of ms) { if (!legal().includes(m)) break; o.push(san(m)); mk(m); n++; } while (n--) un(); return o; }

  return { START, MATE, MATEB, VAL, B, PL, PC, K, load, fen, legal, perft, mk, un, gen, attacked, attackers, hits, inCheck, see, evaluate, think, scoreAll, uci, fromUci, san, parse, sanLine, result, reps, insufficient, sqi, sqn, mFrom, mTo, mPromo, mFlag, mkNull, unNull,
    get side() { return S; }, get ply() { return sp; }, get half() { return HM; }, get ep() { return EP; }, get castling() { return C; }, get key() { return lo + ':' + hi; }, get nodes() { return nodes; }, get phase() { return phase; }, clearTT() { if (TT) TT.fill(0); } };
}
if (typeof module !== 'undefined') module.exports = createEngine;
