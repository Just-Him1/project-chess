// Joins src/ into the single, self-contained index.html.   node tools/build.js   (--check only compares)
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '..', 'src'), rd = f => fs.readFileSync(path.join(S, f), 'utf8');
const strip = t => t.replace(/^if \(typeof module !== 'undefined'\).*$/gm, '').trimEnd();
const pic = n => 'data:image/webp;base64,' + fs.readFileSync(path.join(S, 'art', n + '.webp')).toString('base64');
const js = ['engine.js', 'motifs.js', 'bot.js'].map(f => strip(rd(f))).concat(`const PICS = ${JSON.stringify(Object.fromEntries('wb'.split('').flatMap(c => 'PNBRQK'.split('').map(k => ['p-' + c + k, pic('p-' + c + k)]))))};`, ['people.js', 'art.js', 'data.js'].map(f => strip(rd(f)))).concat('const PUZZLES = `' + rd('puzzles.txt').trim() + '`;', ['core.js', 'coach.js', 'board.js', 'play.js', 'puzzles_ui.js', 'extras.js', 'learn.js', 'review.js', 'app.js'].map(f => strip(rd(f)))).join('\n\n');
if (js.includes('</script')) throw new Error('A source file contains a closing script tag');
const html = rd('index.src.html').replace('/*CSS*/', () => '\n' + rd('style.css').trim() + '\n').replace('/*JS*/', () => "'use strict';\n" + js), out = path.join(__dirname, '..', 'index.html');
if (process.argv.includes('--check')) { const ok = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === html; console.log(ok ? 'index.html is up to date' : 'index.html is out of date: run node tools/build.js'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(out, html); console.log(`Built index.html (${(html.length / 1024).toFixed(0)} KB)`);
