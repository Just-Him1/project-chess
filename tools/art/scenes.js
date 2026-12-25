// Every picture in the app. Colours are linear light, not hex.
// matte ivory and deep green-black, so the set belongs with the green around it
const BOX = [5, .74, .64, .44], EBONY = [5, .022, .046, .037];
const SCALE = { 1: 1.0, 2: 1.0, 3: 1.06, 4: 1.0, 5: 1.12, 6: 1.17 }, MID = { 1: .30, 2: .40, 3: .50, 4: .39, 5: .57, 6: .65 };
const out = {}; const EL = 30 * Math.PI / 180, L = '.PNBRQK';
for (const [c, m] of [['w', BOX], ['b', EBONY]]) for (let k = 1; k < 7; k++) {
  const o = SCALE[k] * [0, .56, .62, .64, .60, .66, .69][k], ay = MID[k];
  out['p-' + c + L[k]] = { w: 640, h: 640, outW: 240, spp: 1100, pieces: [[0, 0, k === 2 ? .42 : k === 4 ? .2 : 0, k, m]], cam: [0, ay + 9 * Math.sin(EL), 9 * Math.cos(EL)], at: [0, ay, 0], ortho: o, sq: .76, env: 2, exp: c === 'w' ? .88 : .94, q: .9, contact: [.53, .5 + (ay * Math.cos(EL)) / (2 * o) + .02, .5 / o * .54, .5 / o * .25] };
}
// home: the Opera Game, one move before mate
const FEN = '1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4', men = []; let y = 0; for (const r of FEN.split('/')) { let x = 0; for (const ch of r) { if (+ch) x += +ch; else { const w = ch < 'a', k = L.indexOf(ch.toUpperCase()); men.push([x - 3.5, y - 3.5, k === 2 ? (w ? 1.3 : -1.2) : (x * 7 + y * 3) % 5 * .3, k, w ? BOX : EBONY]); x++; } } y++; }
// the knight on the Mac app icon (packaging/AppIcon.icns). Not used by the app itself, so render it to another folder
out['icon-knight'] = { ...out['p-wN'], w: 1400, h: 1400, outW: 1024, spp: 500, type: 'image/png', contact: null };
if (typeof module !== 'undefined') module.exports = out;
