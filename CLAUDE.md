# Project C.H.E.S.S.

A chess trainer that runs entirely in the browser: twelve opponents with their own styles, a live coach, game review, puzzles, lessons, openings and an analysis board. Offline, no accounts, no online play.

## If the user says "install this"
Mac only. On another system, point them to https://just-him1.github.io/project-chess/ instead.
1. If the repo isn't here yet, clone https://github.com/Just-Him1/project-chess and work inside it.
2. Run `bash packaging/build_app.sh`.
3. Run `mkdir -p ~/Applications && ditto "dist/Project CHESS.app" ~/Applications/"Project CHESS.app"`.
4. Run `open ~/Applications/"Project CHESS.app"` and tell the user where the app is.
Built locally, the app does not trigger the macOS "can't verify" warning. No keys, logins or admin rights are needed.

## Layout
- `index.html` - the whole app in one file, **built** from `src/`. Never edit it by hand: change `src/`, then run `node tools/build.js`.
- `src/` - the source, joined in this order:
  - `engine.js` rules, search, evaluation, notation (also runs inside Web Workers) · `motifs.js` finds forks, pins, skewers, loose pieces · `bot.js` how each bot picks a move
  - `people.js` opponent portraits · `art.js` pieces and icons (all original artwork) · `art/` the rendered pieces and home picture, inlined by the build · `data.js` bots, openings, lessons, drills, opening trainer, famous games, milestones · `puzzles.txt` the puzzle set
  - `core.js` helpers, saved data, sound, workers, opening lookup, PGN · `coach.js` grades moves and writes the explanations · `board.js` the board
  - `play.js` choosing a bot, live games, drills · `puzzles_ui.js` · `learn.js` · `review.js` game review and analysis board · `app.js` home, profile, settings, navigation
  - `style.css`, `index.src.html` (page shell)
- `tests/test_engine.js` - rules, search, bots, every lesson, opening and puzzle, and that `index.html` matches `src/`. Run `node tests/test_engine.js` after any change.
- `tools/` - `build.js`; `make_puzzles.js` mines new puzzles from self-play; `merge_puzzles.js` adds them to `src/puzzles.txt` without repeats; `bot_ladder.js` checks that each bot beats the one below; `art/render.js` renders `src/art/` with a small path tracer in headless Chrome (`render.html` holds the shapes and materials, `scenes.js` the pictures).
- `packaging/` - Mac app: launcher script, Info.plist (holds the version), icon and `build_app.sh`. The launcher copies `index.html` to `~/Library/Application Support/ProjectCHESS` and opens it, in a Chrome app window if Chrome is installed.
- `docs/screenshots/` - images used by the README.
- `archive/v1-chessjs.html` - the first prototype. Reference only.

## Rules to keep
- One self-contained file, no dependencies, no network requests, works from `file://`.
- Saved data lives in `localStorage` key `chess2` (see `Store` in `core.js`). The key `chess` belongs to version 1: it is read once to carry progress over and must never be changed or deleted. New fields need a default in `fresh()`.
- Bot ids (`pip`, `otto`, `max`...) are stored in saved games. Names, portraits and text can change, ids cannot.
- Opponents are original characters. `by` may credit a real player's style, but never use a real person's name, face or invented quotes as a character. Users can set their own name and photo per bot (`custom` in saved data): always clean them with `safeName` and `okPhoto`.
- Escape anything a user can type or import with `esc()` before putting it in HTML.

## How it works
- **Engine:** 0x88 board with piece lists, Zobrist hashing, transposition table, alpha-beta with null move, late move reductions, killer/history ordering, quiescence with static exchange evaluation, tapered evaluation. About a million positions a second.
- **Workers:** `Brain.ask(name, {cmd, start, moves, opts})`. Each name is its own worker (`bot`, `coach`, `lab`, `rev0`-`rev3`). `Brain.cancel(name)` kills it, and its promise resolves to `null`, so callers must handle `null`. Without worker support it thinks briefly on the page.
- **Stale answers:** every screen keeps a `tok` counter. Bump it on any change (take-back, new game, leaving) and compare after each `await`.
- **Bots:** `skill` = `{d: depth, n: noise, b: chance of a careless move, t: ms}`. After changing any, run `node tools/bot_ladder.js 60 4`. The ratings are approximate and are not calibrated against humans.
- **Coach:** `Coach.judge` compares win chances before and after a move; `Coach.explain` turns the engine's reply into words using `motifs.js`.
- **Rating:** Elo, K = 40 for the first 20 games, then 24. Wins with hints or take-backs count half. Only games from the normal start position are rated.
- **Reviews:** `getReview(game)` in `review.js` runs once per game and starts by itself when a bot game ends. It also stores `acc`, `ph` (accuracy by phase) and `k` (kinds of mistake, from `Coach.kind`), which feed Insights on the profile.
- **Spaced repetition:** `GAPS` in `core.js` holds the days between reviews. Missed puzzles are in `pz.miss` and `pz.due`, openings in `lineDue`, each as `[box, next date]`.
- **Daily plan:** `planCard()` in `app.js`; `dayLog()` counts what was done today.
- **Extras** (`extras.js`): puzzle road (`road` = levels done; bosses need a clean solve), tournaments (`cup` = the event in progress, `cups` = wins; leaving a match forfeits it), weak spot map (`sq` on each reviewed game), custom names and photos.
- **Screens:** `route()` calls a `page...` function, which sets `cur = {board, leave(), key(k)}`.

## Look
- Layout follows the conventions chess players know: sidebar on the left, board in the middle, one panel on the right with a big main button. The logo, artwork and wording are our own; never copy another site's.
- Colours come from the golden angle: pick a main hue (teal, 175), take the accent 137.5 degrees back round the wheel (orange, 37.5), and make the light shade by multiplying saturation by .382 and the dark shade by multiplying brightness by .382. They are the first variables in `style.css`: `--m`, `--a`, `--li`, `--dk`. Main colour = act or done, accent = current item.
- The coach and opponents talk in speech bubbles (`.bub`). Sentence case, no confetti.
- Check changes in dark and light, at 360, 820 and 1280 wide and in phone landscape. Text contrast is at least 4.5:1.

## Known limits
- Bot and puzzle ratings are estimates.
- Puzzle ratings come from how deep the engine must look, not from human results.
- The browser tests used during development are not in the repo; the test file covers everything except the interface.

## Backlog
1. More lessons, famous games and opening lines.
2. Installable offline web app (PWA).

## Publishing
GitHub Pages serves `index.html` from the root of the main branch, so a push to main updates the website. App users only get changes from a new release: run `node tools/build.js`, raise both version values in `packaging/Info.plist`, update the zip name in the README, run `bash packaging/build_app.sh --zip`, and attach the zip to the release.
