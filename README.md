# Project C.H.E.S.S.

A free chess trainer that runs entirely in your browser. Play twelve opponents with their own styles, get coached on every move, and find out exactly what is costing you games.

**[Play it now in your browser](https://just-him1.github.io/project-chess/)**, or see [three ways to play](#three-ways-to-play).

![Home screen with your next opponent, rating and daily training](docs/screenshots/home.png)

## Features
- **Twelve opponents**, from Sam, who learned two weeks ago (about 250), to the full engine. Each has a playing style and favourite openings, several inspired by famous players. You can give any of them your own name and photo, saved only on your device.
- **Live coach** that grades every move, explains in plain words what went wrong, and offers a take-back on blunders
- **Game review** with accuracy, an evaluation graph, key moments and a "fix my mistakes" replay
- **Insights** that show what costs you the most points and where to train it
- **Weak spot map**: the squares where your mistakes get punished most
- **Puzzle road**: 100 levels to climb, with a boss every tenth
- **Tournaments**: three knockout events against the bots
- **Puzzles**: rated training, a puzzle of the day, single themes and Puzzle Rush. Puzzles you miss come back on a schedule until they stick.
- **Lessons** from how the pieces move to the Greek gift, plus endgame drills against a tough defender
- **Openings**: sixteen to learn and play from memory
- **Famous games** where you guess the winner's moves
- **Analysis board** with engine lines, side lines, an opening book, position setup, and PGN and FEN import (chess.com and Lichess exports work)
- Clocks, premoves, two players on one screen, six board colours, five piece styles, light and dark mode, full keyboard control
- No accounts, no ads, no server. It works offline and your progress stays on your device.

![The coach explaining a blunder](docs/screenshots/coach.png)

![Game review with accuracy and an evaluation graph](docs/screenshots/review.png)

![Choosing an opponent](docs/screenshots/bots.png)

## Three ways to play

### Option 1: Play online

Open **https://just-him1.github.io/project-chess/** on any phone or computer. Nothing to install, and it is always the latest version.

### Option 2: Download the Mac app

1. Go to the [latest release](../../releases/latest) and download `ProjectCHESS-Mac-3.0.zip`.
2. Double-click the zip, then drag **Project CHESS** into your Applications folder.
3. Follow **First open** below. The app is not signed with an Apple developer certificate, so macOS blocks it the first time.

It works without internet. If Google Chrome is installed, the game gets its own window. Otherwise it opens in your default browser.

### Option 3: Let Claude Code install it

On a Mac, open [Claude Code](https://claude.com/claude-code), paste this repo's link, and say **"install this"**. `CLAUDE.md` tells it how to build and install the app for you.

Your rating is saved separately in each place you play, so progress on the website does not carry over to the app.

## First open (the "Open Anyway" steps)

This is only for Option 2, and you only do it once.

1. Double-click **Project CHESS**. macOS says it can't verify the app. Click **Done** (not "Move to Bin").
2. Open **System Settings, then Privacy & Security**, and scroll down to **Security**.
3. Next to the message about **Project CHESS**, click **Open Anyway**.
4. Enter your password or use Touch ID, then confirm.

The wording differs a little between macOS versions.

To uninstall, delete the app and the folder `~/Library/Application Support/ProjectCHESS`.

## Layout
- `index.html` - the whole app in one file, built from `src/`
- `src/` - the source code
- `tools/` - `node tools/build.js` rebuilds `index.html`; `tools/art/` renders the 3D piece set; the others make puzzles and test the bots
- `tests/test_engine.js` - checks the rules, engine, bots, lessons, openings and puzzles: `node tests/test_engine.js`
- `packaging/` - builds the Mac app: `bash packaging/build_app.sh`
- `archive/v1-chessjs.html` - the first prototype, kept for reference
- `CLAUDE.md` - notes for working on the project with Claude Code

## Good to know
Bot and puzzle ratings are estimates and will not match chess.com or Lichess exactly.

## License
MIT. Built with Claude.
