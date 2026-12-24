# Project C.H.E.S.S.

A single-file chess trainer: play bots, get a live coach, work through lessons, aiming at a ~1000 rating. Offline, no accounts, no online play.

## If the user says "install this"
Mac only. On another system, point them to https://just-him1.github.io/project-chess/ instead.
1. If the repo isn't here yet, clone https://github.com/Just-Him1/project-chess and work inside it.
2. Run `bash packaging/build_app.sh`.
3. Run `mkdir -p ~/Applications && ditto "dist/Project CHESS.app" ~/Applications/"Project CHESS.app"`.
4. Run `open ~/Applications/"Project CHESS.app"` and tell the user where the app is.
Built locally, the app does not trigger the macOS "can't verify" warning. No keys, logins or admin rights are needed.

## Layout
- `index.html` - the whole app (HTML, CSS, JS in one file, zero dependencies, no build step). This is the current version (v2).
- `tests/test_engine.js` - engine and lesson tests. Run `node tests/test_engine.js` after any engine change.
- `packaging/` - Mac app: launcher script, Info.plist (holds the version), icon and `build_app.sh`. The launcher copies `index.html` to `~/Library/Application Support/ProjectCHESS` and opens it, in a Chrome app window if Chrome is installed.
- `docs/screenshots/` - images used by the README.
- `archive/v1-chessjs.html` - the first build (chess.js from a CDN, glyph pieces, count-up move timer). Kept for reference only. It was laggy; do not develop it further.

## Architecture of index.html
- **Engine:** own mailbox/0x88 board in an `Int8Array(128)`. `gen()` makes pseudo-legal moves, `mk()` plays one and rejects it if the king is left in check, `un()` undoes it. Handles castling, en passant, promotion (auto-queen; the engine also generates knight promotions), check, mate, stalemate, 50-move and threefold repetition.
- **Search:** `ab()` alpha-beta with check extension, `qs()` quiescence search, `an()` iterative deepening with a time limit and capture-first move ordering. Evaluation `ev()` is material plus centre control, pawn advancement and a few small bonuses.
- **Bots:** table `LV` = `[depth, random-move chance, eval noise]` for the five levels labelled ~400, ~600, ~800, ~1000, ~1200. These labels are approximate and have never been calibrated against real ratings.
- **Coach:** after each of the player's moves, `coach()` searches the position before the move (depth 3, 400 ms) and compares the played move to the best one. Loss in centipawns gives Best / Good / Inaccuracy / Mistake / Blunder, and the accuracy % uses `100*exp(-loss/300)`. On a blunder (loss >= 250, and rating estimate under 1100) it offers "Take back <move>" or "Keep <move> and play on". It also shows the opponent's best reply.
- **Hints:** two presses. The first highlights the piece, the second the destination.
- **Rating estimate:** Elo-style update, K = 40, against the bot's nominal rating. Starts at 400, goal 1000. Saved in `localStorage` under key `chess` (rating, finished lessons, bots beaten). A flagged clock counts as a loss.
- **Clock:** 10:00 countdown that only runs on the player's turn, paused while the bot or coach thinks. Hits zero = loss on time.
- **UI:** CSS grid board (`minmax(0,1fr)` rows and columns so squares stay even), pieces drawn as inline SVG (`SH` shapes, filled per colour), slide animation on moves, eval bar, red dot showing whose turn it is, training path card, coach log.
- **Lessons:** `LS` array of 5 puzzles (free pieces, knight fork, back-rank mate, ladder mate, Scholar's mate pattern). Each has a FEN, the solution as `from+to`, a hint and a win message.

## Known limits and untested spots
- The engine runs on the main thread. The thinking budgets are short, but a Web Worker would make it fully non-blocking. This is the likeliest fix for any remaining choppiness.
- Promotion is always to a queen.
- Draws by insufficient material are not detected; such games end by repetition or the 50-move rule.
- The tests cover the engine and lessons, not the UI.
- Changing the bot level mid-game takes effect at once, including for the rating update.
- Bot strength labels are guesses.
- Only 5 lessons.

## Backlog
1. Move the engine into a Web Worker.
2. More lessons: pins, skewers, discovered attacks, basic openings, king and pawn endgames, mate with king and queen.
3. Promotion choice, move list with undo/redo, PGN export.
4. Review mode: replay the finished game and list every blunder.
5. Installable offline app (PWA).

## State to know about
- `gid` changes on every new game or lesson; delayed bot and coach callbacks go through `later()` so stale ones are dropped.
- Each game is rated once (`G.rated`), even if the player undoes a finished game.

## Publishing
GitHub Pages serves `index.html` from the root of the main branch, so a push to main updates the website. App users only get changes from a new release: raise both version values in `packaging/Info.plist`, update the zip name in the README, run `bash packaging/build_app.sh --zip`, and attach the zip to the release.
