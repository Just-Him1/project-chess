# Project C.H.E.S.S.

A free chess trainer that runs entirely in your browser. Play against bots from roughly 400 to 1200, get coaching on every move, and work toward a 1000 rating.

**Play it: https://just-him1.github.io/project-chess/**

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

## Run it
Open `index.html` in any modern browser. That's it.

## Layout
- `index.html` - the whole app
- `archive/v1-chessjs.html` - the first prototype, kept for reference
- `tests/test_engine.js` - engine tests: `node tests/test_engine.js`
- `CLAUDE.md` - notes for working on the project with Claude Code

## Status
Early. Bot ratings are approximate, and there are only a few lessons so far. Pawns always promote to a queen.

## License
MIT. Built with Claude.
