# Project C.H.E.S.S.

A free chess trainer that runs entirely in your browser. Play against bots from roughly 400 to 1200, get coaching on every move, and work toward a 1000 rating.

**[Play it now in your browser](https://just-him1.github.io/project-chess/)**, or see [three ways to play](#three-ways-to-play).

![A game against a bot](docs/screenshots/game.png)

## Features
- Five bot levels, with an Elo-style rating estimate that moves as you win and lose
- Live coach: grades every move (Best, Good, Inaccuracy, Mistake, Blunder), shows what was better, and offers a take-back on blunders
- Two-step hints, an evaluation bar and a game accuracy score
- Five starter lessons: free pieces, forks, back-rank mate, ladder mate, Scholar's mate
- 10-minute game clock
- Full rules: castling, en passant, promotion, check, mate, stalemate, repetition and the 50-move rule
- No accounts, no ads, no server. Your progress is saved in your browser.

![The coach explaining a blunder](docs/screenshots/coach.png)

![A knight fork lesson](docs/screenshots/lesson.png)

## Three ways to play

### Option 1: Play online

Open **https://just-him1.github.io/project-chess/** on any phone or computer. Nothing to install, and it is always the latest version.

### Option 2: Download the Mac app

1. Go to the [latest release](../../releases/latest) and download `ProjectCHESS-Mac-1.1.zip`.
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
- `index.html` - the whole app
- `archive/v1-chessjs.html` - the first prototype, kept for reference
- `packaging/` - builds the Mac app: `bash packaging/build_app.sh`
- `tests/test_engine.js` - engine tests: `node tests/test_engine.js`
- `CLAUDE.md` - notes for working on the project with Claude Code

## Status
Early. Bot ratings are approximate, and there are only a few lessons so far. Pawns always promote to a queen.

## License
MIT. Built with Claude.
