// Adds newly mined puzzles to src/puzzles.txt: drops repeats, balances ratings, sorts.   node tools/merge_puzzles.js new.txt [more.txt ...]
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'src', 'puzzles.txt'), rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(l => l.split('|').length === 4) : [];
const seen = new Set(), band = {}, out = []; let old = 0;
for (const f of [F, ...process.argv.slice(2)]) for (const l of rd(f)) {
  const [r, th, fen, mv] = l.split('|'), k = fen.split(' ')[0].replace(/\d/g, '') + fen.split(' ')[1], b = Math.floor(r / 100); if (seen.has(k)) continue; seen.add(k);
  if (f === F) old++; else { if (b < 5 && (band[b] || 0) >= 90) continue; if (b >= 5 && (band[b] || 0) >= 260) continue; } // keep easy ones from crowding out the rest
  band[b] = (band[b] || 0) + 1; out.push(l);
}
out.sort((a, b) => parseInt(a) - parseInt(b)); fs.writeFileSync(F, out.join('\n') + '\n'); console.log(`${out.length} puzzles (${out.length - old} new)`); console.log(Object.entries(band).map(([b, n]) => b * 100 + ': ' + n).join('  '));
