// Content: bots, openings, lessons, drills, opening trainer, achievements.
// skill: d = search depth, n = evaluation noise (centipawns), b = chance of a careless move, t = think time (ms, strong bots)
const BOTS = [
  { id: 'pip', by: 'streamers learning live, like Jynxzi', name: 'Sam', kind: 'New to the game', r: 250, skill: { d: 1, n: 170, b: .42 }, style: 'Two weeks in. Knows how the pieces move, most of the time.', open: 'any', like: 'Look for free pieces. There will be some.', say: { hi: 'Fair warning, I learned this two weeks ago.', win: 'Wait, that was mate? I will take it.', lose: 'Good game. I see what I missed now.', cap: 'That was free, right?', ouch: 'I did not see that at all.' } },
  { id: 'biscuit', name: 'Tasha', kind: 'Takes everything', r: 400, skill: { d: 1, n: 120, b: .24 }, style: 'If it can be captured, it gets captured.', take: 45, open: 'e4', like: 'Set up captures that cost more than they win.', say: { hi: 'If you leave it there, I am taking it.', win: 'Told you. Everything has a price.', lose: 'Okay, I got greedy.', cap: 'Thank you very much.', ouch: 'That one was mine.' } },
  { id: 'clover', name: 'Mina', kind: 'Plays it safe', r: 600, skill: { d: 1, n: 75, b: .13 }, style: 'Careful and tidy. Avoids open positions.', timid: 1, open: 'd4', like: 'Build slowly, then break the position open.', say: { hi: 'No surprises, please. Let us keep it tidy.', win: 'Slow and steady did the work.', lose: 'I let you open it up. My mistake.', cap: 'That seemed safe enough.', ouch: 'I was worried about that.' } },
  { id: 'otto', name: 'Dre', kind: 'Park regular', r: 800, skill: { d: 2, n: 80, b: .09 }, style: 'Learned on the stone tables downtown. Lives for a knight fork.', open: 'e4', like: 'Check every knight jump before you move.', say: { hi: 'Sit down. First one is on the house.', win: 'That is how we do it at the park.', lose: 'Respect. Same time tomorrow?', cap: 'You were not using that.', ouch: 'All right, I see you.' } },
  { id: 'maple', by: 'the commentary of GothamChess', name: 'Leo', kind: 'Streams every game', r: 1000, skill: { d: 2, n: 48, b: .045 }, style: 'Gambits, traps and running commentary. Attacks from move three.', check: 25, open: 'gambit', like: 'Castle early and take the pawn only if it is safe.', say: { hi: 'Chat, watch this. I am offering a pawn on move two.', win: 'And THAT is why we play gambits.', lose: 'Okay. We are deleting that one.', cap: 'Chat, did you see it coming?', ouch: 'That was a mouse slip. Obviously.' } },
  { id: 'bruno', by: 'the simple endings of José Raúl Capablanca', name: 'Walt', kind: 'Trades you down', r: 1200, skill: { d: 3, n: 42, b: .03 }, style: 'Swaps pieces off and wins the ending. Forty years of club nights.', trade: 25, open: 'd4', like: 'Trade only when the ending favours you.', say: { hi: 'No rush. I have nowhere to be.', win: 'Endings win games. Always have.', lose: 'Well played. That took some patience.', cap: 'Fair trade.', ouch: 'I felt that one.' } },
  { id: 'olive', by: 'the slow squeeze of Anatoly Karpov', name: 'Evelyn', kind: 'Positional teacher', r: 1400, skill: { d: 4, n: 34, b: .015 }, style: 'Patient and precise. Weak pawns do not survive her.', open: 'd4', like: 'Have a plan. She always does.', say: { hi: 'Tell me your plan before you touch a piece.', win: 'You saw it one move too late.', lose: 'Excellent. I have nothing to correct.', cap: 'As expected.', ouch: 'An oversight. How unlike me.' } },
  { id: 'juno', by: 'the tactics of Judit Polgár', name: 'Nora', kind: 'Waits for one mistake', r: 1600, skill: { d: 5, n: 22, b: .006 }, style: 'Quiet until you slip. Then it is over quickly.', open: 'any', like: 'Blunder-check every single move.', say: { hi: 'Take your time. I only need one mistake.', win: 'There it was.', lose: 'You did not give me one.', cap: 'Noted.', ouch: 'Interesting.' } },
  { id: 'fenwick', by: 'the preparation of Garry Kasparov', name: 'Marcus', kind: 'Team captain', r: 1800, skill: { d: 7, n: 12, b: 0 }, style: 'Prepared, disciplined and never leaves a piece alone.', open: 'e4', like: 'Keep everything defended.', say: { hi: 'I have done my homework. Have you?', win: 'Preparation beats inspiration.', lose: 'That was a proper game. Thank you.', cap: 'One step closer.', ouch: 'Good. Now I have to work.' } },
  { id: 'vesper', by: 'the sacrifices of Mikhail Tal', name: 'Viktor', kind: 'Attacks at any price', r: 2000, skill: { d: 9, n: 5, b: 0 }, style: 'Calculates deep and sacrifices without blinking.', open: 'any', like: 'Stay calm and count the attackers.', say: { hi: 'Sound sacrifices or bad ones, you must still find the answer.', win: 'You were lost in the forest.', lose: 'Beautiful. I would have paid to watch that.', cap: 'The door is open now.', ouch: 'Material is only material.' } },
  { id: 'titan', by: 'the endgames of Magnus Carlsen', name: 'Anders', kind: 'The calm champion', r: 2200, skill: { d: 12, n: 0, b: 0, t: 500 }, style: 'Takes a level position and squeezes it for sixty moves.', open: 'e4', like: 'Reach move 40 without weaknesses.', say: { hi: 'Any position is fine. I will find something.', win: 'It was equal for a long time.', lose: 'Okay. You were better today.', cap: 'A small thing.', ouch: 'Hm. That is annoying.' } },
  { id: 'max', name: 'The Engine', kind: 'Full strength', r: 2400, skill: { d: 60, n: 0, b: 0, t: 1800 }, style: 'No personality and no mercy. The whole search, every move.', open: 'any', like: 'Play it to learn, not to win.', say: { hi: 'Ready.', win: 'Result as evaluated.', lose: 'Unexpected result. Logged.', cap: 'Material gained.', ouch: 'Recalculating.' } },
];

const OPENINGS = `A00|Polish Opening|b4
A00|Grob Opening|g4
A00|Van Geet Opening|Nc3
A00|Hungarian Opening|g3
A00|Van't Kruijs Opening|e3
A00|Mieses Opening|d3
A01|Nimzo-Larsen Attack|b3
A02|Bird Opening|f4
A02|Bird Opening: From's Gambit|f4 e5
A04|Réti Opening|Nf3
A05|King's Indian Attack|Nf3 Nf6 g3
A07|King's Indian Attack|Nf3 d5 g3
A09|Réti Gambit|Nf3 d5 c4
A10|English Opening|c4
A13|English Opening: Agincourt Defense|c4 e6
A15|English Opening: Anglo-Indian Defense|c4 Nf6
A20|English Opening: King's English|c4 e5
A25|English Opening: Closed Sicilian Reversed|c4 e5 Nc3 Nc6
A29|English Opening: Four Knights|c4 e5 Nc3 Nf6 Nf3 Nc6
A30|English Opening: Symmetrical|c4 c5
A40|Queen's Pawn Game|d4
A40|Englund Gambit|d4 e5
A40|Horwitz Defense|d4 e6
A40|Modern Defense|d4 g6
A43|Old Benoni Defense|d4 c5
A45|Indian Defense|d4 Nf6
A45|Trompowsky Attack|d4 Nf6 Bg5
A46|Indian Defense: Knights Variation|d4 Nf6 Nf3
A46|London System|d4 Nf6 Nf3 e6 Bf4
A48|London System|d4 Nf6 Nf3 g6 Bf4
A48|London System|d4 Nf6 Bf4
A51|Budapest Gambit|d4 Nf6 c4 e5
A56|Benoni Defense|d4 Nf6 c4 c5
A57|Benko Gambit|d4 Nf6 c4 c5 d5 b5
A60|Modern Benoni|d4 Nf6 c4 c5 d5 e6
A80|Dutch Defense|d4 f5
A83|Dutch Defense: Staunton Gambit|d4 f5 e4
A84|Dutch Defense|d4 f5 c4
A87|Dutch Defense: Leningrad|d4 f5 c4 Nf6 g3 g6
B00|King's Pawn Opening|e4
B00|Nimzowitsch Defense|e4 Nc6
B00|Owen's Defense|e4 b6
B00|St. George Defense|e4 a6
B01|Scandinavian Defense|e4 d5
B01|Scandinavian Defense: Main Line|e4 d5 exd5 Qxd5 Nc3 Qa5
B01|Scandinavian Defense: Mieses-Kotrč|e4 d5 exd5 Qxd5
B01|Scandinavian Defense: Modern|e4 d5 exd5 Nf6
B02|Alekhine's Defense|e4 Nf6
B03|Alekhine's Defense: Four Pawns Attack|e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4
B06|Modern Defense|e4 g6
B07|Pirc Defense|e4 d6 d4 Nf6
B07|Pirc Defense|e4 d6
B08|Pirc Defense: Classical|e4 d6 d4 Nf6 Nc3 g6 Nf3
B09|Pirc Defense: Austrian Attack|e4 d6 d4 Nf6 Nc3 g6 f4
B10|Caro-Kann Defense|e4 c6
B12|Caro-Kann Defense: Advance|e4 c6 d4 d5 e5
B12|Caro-Kann Defense: Advance, Short|e4 c6 d4 d5 e5 Bf5 Nf3
B13|Caro-Kann Defense: Exchange|e4 c6 d4 d5 exd5 cxd5
B14|Caro-Kann Defense: Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4
B15|Caro-Kann Defense|e4 c6 d4 d5 Nc3
B17|Caro-Kann Defense: Karpov|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7
B18|Caro-Kann Defense: Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5
B20|Sicilian Defense|e4 c5
B21|Sicilian Defense: Smith-Morra Gambit|e4 c5 d4 cxd4 c3
B21|Sicilian Defense: Grand Prix Attack|e4 c5 f4
B22|Sicilian Defense: Alapin|e4 c5 c3
B23|Sicilian Defense: Closed|e4 c5 Nc3
B27|Sicilian Defense|e4 c5 Nf3
B30|Sicilian Defense: Old Sicilian|e4 c5 Nf3 Nc6
B30|Sicilian Defense: Rossolimo Attack|e4 c5 Nf3 Nc6 Bb5
B32|Sicilian Defense: Open|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4
B33|Sicilian Defense: Sveshnikov|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5
B34|Sicilian Defense: Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6
B40|Sicilian Defense: French Variation|e4 c5 Nf3 e6
B41|Sicilian Defense: Kan|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
B44|Sicilian Defense: Taimanov|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6
B50|Sicilian Defense|e4 c5 Nf3 d6
B51|Sicilian Defense: Moscow|e4 c5 Nf3 d6 Bb5+
B54|Sicilian Defense: Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4
B56|Sicilian Defense: Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
B70|Sicilian Defense: Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
B76|Sicilian Defense: Dragon, Yugoslav Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3
B80|Sicilian Defense: Scheveningen|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
B90|Sicilian Defense: Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
B90|Sicilian Defense: Najdorf, English Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3
B94|Sicilian Defense: Najdorf, Main Line|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5
C00|French Defense|e4 e6
C00|French Defense: Normal|e4 e6 d4 d5
C01|French Defense: Exchange|e4 e6 d4 d5 exd5 exd5
C02|French Defense: Advance|e4 e6 d4 d5 e5
C02|French Defense: Advance, Main Line|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3
C03|French Defense: Tarrasch|e4 e6 d4 d5 Nd2
C10|French Defense: Paulsen|e4 e6 d4 d5 Nc3
C10|French Defense: Rubinstein|e4 e6 d4 d5 Nc3 dxe4
C11|French Defense: Classical|e4 e6 d4 d5 Nc3 Nf6
C15|French Defense: Winawer|e4 e6 d4 d5 Nc3 Bb4
C20|King's Pawn Game|e4 e5
C20|King's Pawn Game: Wayward Queen Attack|e4 e5 Qh5
C21|Center Game|e4 e5 d4 exd4 Qxd4
C21|Danish Gambit|e4 e5 d4 exd4 c3
C23|Bishop's Opening|e4 e5 Bc4
C24|Bishop's Opening: Berlin Defense|e4 e5 Bc4 Nf6
C25|Vienna Game|e4 e5 Nc3
C26|Vienna Game: Falkbeer|e4 e5 Nc3 Nf6
C29|Vienna Gambit|e4 e5 Nc3 Nf6 f4
C30|King's Gambit|e4 e5 f4
C31|King's Gambit: Falkbeer Countergambit|e4 e5 f4 d5
C33|King's Gambit Accepted|e4 e5 f4 exf4
C34|King's Gambit Accepted: King's Knight|e4 e5 f4 exf4 Nf3
C40|King's Knight Opening|e4 e5 Nf3
C40|Damiano Defense|e4 e5 Nf3 f6
C40|Elephant Gambit|e4 e5 Nf3 d5
C40|Latvian Gambit|e4 e5 Nf3 f5
C41|Philidor Defense|e4 e5 Nf3 d6
C42|Petrov's Defense|e4 e5 Nf3 Nf6
C42|Petrov's Defense: Classical|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4
C42|Petrov's Defense: Stafford Gambit|e4 e5 Nf3 Nf6 Nxe5 Nc6
C44|King's Knight Opening: Normal|e4 e5 Nf3 Nc6
C44|Ponziani Opening|e4 e5 Nf3 Nc6 c3
C44|Scotch Game|e4 e5 Nf3 Nc6 d4
C44|Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4
C45|Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4
C45|Scotch Game: Classical|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5
C45|Scotch Game: Schmidt|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6
C46|Three Knights Opening|e4 e5 Nf3 Nc6 Nc3
C47|Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6
C48|Four Knights Game: Spanish|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5
C50|Italian Game|e4 e5 Nf3 Nc6 Bc4
C50|Italian Game: Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5
C50|Italian Game: Hungarian Defense|e4 e5 Nf3 Nc6 Bc4 Be7
C51|Italian Game: Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4
C53|Italian Game: Classical|e4 e5 Nf3 Nc6 Bc4 Bc5 c3
C54|Italian Game: Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3
C54|Italian Game: Center Attack|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4
C55|Italian Game: Two Knights Defense|e4 e5 Nf3 Nc6 Bc4 Nf6
C57|Two Knights Defense: Knight Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5
C57|Two Knights Defense: Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7
C57|Two Knights Defense: Traxler|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5
C58|Two Knights Defense: Polerio|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5
C60|Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
C61|Ruy Lopez: Bird's Defense|e4 e5 Nf3 Nc6 Bb5 Nd4
C62|Ruy Lopez: Steinitz Defense|e4 e5 Nf3 Nc6 Bb5 d6
C63|Ruy Lopez: Schliemann Defense|e4 e5 Nf3 Nc6 Bb5 f5
C64|Ruy Lopez: Classical|e4 e5 Nf3 Nc6 Bb5 Bc5
C65|Ruy Lopez: Berlin Defense|e4 e5 Nf3 Nc6 Bb5 Nf6
C67|Ruy Lopez: Open Berlin|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4
C68|Ruy Lopez: Exchange|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6
C70|Ruy Lopez: Morphy Defense|e4 e5 Nf3 Nc6 Bb5 a6
C77|Ruy Lopez: Morphy Defense|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6
C80|Ruy Lopez: Open|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4
C84|Ruy Lopez: Closed|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7
C88|Ruy Lopez: Closed|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3
C89|Ruy Lopez: Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5
D00|Queen's Pawn Game|d4 d5
D00|London System|d4 d5 Bf4
D00|Blackmar-Diemer Gambit|d4 d5 e4 dxe4 Nc3
D00|Blackmar-Diemer Gambit|d4 d5 e4
D02|Queen's Pawn Game: Zukertort|d4 d5 Nf3
D02|London System|d4 d5 Nf3 Nf6 Bf4
D04|Colle System|d4 d5 Nf3 Nf6 e3
D06|Queen's Gambit|d4 d5 c4
D07|Queen's Gambit: Chigorin Defense|d4 d5 c4 Nc6
D08|Queen's Gambit: Albin Countergambit|d4 d5 c4 e5
D10|Slav Defense|d4 d5 c4 c6
D11|Slav Defense|d4 d5 c4 c6 Nf3
D13|Slav Defense: Exchange|d4 d5 c4 c6 cxd5 cxd5
D15|Slav Defense: Three Knights|d4 d5 c4 c6 Nf3 Nf6 Nc3
D20|Queen's Gambit Accepted|d4 d5 c4 dxc4
D30|Queen's Gambit Declined|d4 d5 c4 e6
D32|Tarrasch Defense|d4 d5 c4 e6 Nc3 c5
D35|Queen's Gambit Declined: Normal|d4 d5 c4 e6 Nc3 Nf6
D35|Queen's Gambit Declined: Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5
D43|Semi-Slav Defense|d4 d5 c4 e6 Nc3 Nf6 Nf3 c6
D53|Queen's Gambit Declined: Modern|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7
D70|Neo-Grünfeld Defense|d4 Nf6 c4 g6 g3 d5
D80|Grünfeld Defense|d4 Nf6 c4 g6 Nc3 d5
D85|Grünfeld Defense: Exchange|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5
E00|Indian Defense: East Indian|d4 Nf6 c4 e6
E01|Catalan Opening|d4 Nf6 c4 e6 g3
E10|Bogo-Indian Defense|d4 Nf6 c4 e6 Nf3 Bb4+
E12|Queen's Indian Defense|d4 Nf6 c4 e6 Nf3 b6
E20|Nimzo-Indian Defense|d4 Nf6 c4 e6 Nc3 Bb4
E32|Nimzo-Indian Defense: Classical|d4 Nf6 c4 e6 Nc3 Bb4 Qc2
E40|Nimzo-Indian Defense: Rubinstein|d4 Nf6 c4 e6 Nc3 Bb4 e3
E60|King's Indian Defense|d4 Nf6 c4 g6
E70|King's Indian Defense: Normal|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6
E76|King's Indian Defense: Four Pawns Attack|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4
E80|King's Indian Defense: Sämisch|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3
E91|King's Indian Defense: Classical|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2`.split('\n').map(l => { const [eco, name, m] = l.split('|'); return { eco, name, moves: m.split(' ') }; });

// Lesson step kinds:
//  stars: collect every star with one piece    move: find a move (sol = accepted UCI moves, mate = any checkmate counts)
//  line:  sol is the full line, you play every other move    quiz: pick an answer    show: just read
const COURSES = [
  { id: 'pieces', icon: 'play', title: 'How the pieces move', blurb: 'Six pieces, six ways to move. Reach every marked square.', steps: [
    { k: 'stars', fen: '7k/8/8/8/8/8/8/R6K w', stars: ['a6', 'f6'], say: 'The **rook** slides in straight lines, as far as it likes. Reach both marked squares.', win: 'Rooks love open lines. Remember that later.' },
    { k: 'stars', fen: 'k7/8/8/8/8/8/8/2B4K w', stars: ['g5', 'd8'], say: 'The **bishop** slides diagonally, so it never leaves its colour. Reach the marked squares.', win: 'You start with two bishops, one for each colour.' },
    { k: 'stars', fen: '7k/8/8/8/8/8/8/3Q3K w', stars: ['a4', 'c6', 'c2'], say: 'The **queen** is a rook and a bishop in one. She is your strongest piece.', win: 'Powerful, but losing her hurts. Keep her safe.' },
    { k: 'stars', fen: '7k/8/8/8/8/8/8/1N5K w', stars: ['c3', 'd5', 'f6'], say: 'The **knight** moves in an L: two squares one way, one to the side. It is the only piece that jumps over others.', win: 'A knight always lands on the opposite colour. Handy for spotting its targets.' },
    { k: 'stars', fen: '7k/8/8/8/8/8/8/4K3 w', stars: ['d2', 'e3', 'f4'], say: 'The **king** moves one square in any direction. Lose him and you lose the game.', win: 'Slow, but he becomes a real fighter in the endgame.' },
    { k: 'move', fen: '7k/8/8/3p4/4P3/8/8/4K3 w', sol: ['e4d5'], say: 'A **pawn** walks forward, but captures diagonally. Take the black pawn.', hint: 'The pawn on e4 can hit d5.', win: 'Exactly. Forward to move, diagonal to take.' },
    { k: 'move', fen: '6k1/8/8/q7/8/8/8/R2n2K1 w', sol: ['a1a5'], say: 'Rough values: pawn 1, knight 3, bishop 3, rook 5, queen 9. You can take the knight **or** the queen. Take the better one.', hint: 'Nine is more than three.', win: 'Nine points for one move. Good shopping.' },
  ] },
  { id: 'rules', icon: 'book', title: 'Rules that surprise people', blurb: 'Castling, en passant, promotion and stalemate.', steps: [
    { k: 'move', fen: '4r2k/8/8/8/B7/8/8/4K3 w', sol: ['a4e8'], say: 'Your king is in **check**. You can move him, block, or capture the attacker. Find the capture.', hint: 'Your bishop sees all the way to e8.', win: 'Capturing the attacker is often the best way out.' },
    { k: 'move', fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq', sol: ['e1g1', 'e1c1'], say: '**Castling** moves king and rook together. Neither can have moved before, the path must be clear, and the king cannot cross an attacked square. Move your king two squares sideways.', hint: 'Drag the king from e1 to g1 or c1.', win: 'King tucked away and rook in the game. Best two-for-one in chess.' },
    { k: 'move', fen: 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6', sol: ['e5f6'], say: '**En passant**: Black just pushed the f-pawn two squares, landing beside yours. For this one move you may take it as if it had moved only one.', hint: 'Capture diagonally to f6, behind the pawn.', win: 'Strange but legal. The chance disappears if you wait.' },
    { k: 'move', fen: '8/4P1k1/8/8/8/8/6K1/8 w', sol: ['e7e8q'], say: 'A pawn that reaches the far side **promotes**. Make a queen.', hint: 'Push to e8 and pick the queen.', win: 'From weakest to strongest in one step.' },
    { k: 'quiz', fen: '7k/5Q2/6K1/8/8/8/8/8 b', say: 'It is Black’s turn. The king is **not** in check, but he has no legal move. What is the result?', opts: ['White wins', 'Draw by stalemate', 'Black must pass'], a: 1, win: 'Stalemate is a draw, even with an extra queen. Always leave the king a move until you can mate.' },
    { k: 'move', fen: '7k/8/6K1/8/8/8/5Q2/8 w', sol: ['f2f8'], mate: 1, say: 'Now do it right. Do not play Qf7, that is stalemate. Give **checkmate**.', hint: 'Check him along the back row. Your king covers the exits.', win: 'Checkmate: in check, with no way out.' },
  ] },
  { id: 'safety', icon: 'target', title: 'Stop giving pieces away', blurb: 'The habit that wins the most games under 1000.', steps: [
    { k: 'move', fen: '4k3/8/8/3q4/4P3/8/8/4K3 w', sol: ['e4d5'], old: 1, say: 'Before every move, ask: **what can be taken for free?**', hint: 'Something of Black’s is standing next to a pawn.', win: 'A pawn eats a queen. Efficient.' },
    { k: 'quiz', fen: '3r2k1/5ppp/2p5/3n4/8/8/3R1PPP/3R2K1 w', say: 'Two of your rooks aim at the knight on d5. Can you win it?', opts: ['Yes, two attackers beat one', 'No, the pawn takes back'], a: 1, win: 'The c6 pawn recaptures, so you would lose a rook for a knight. Count **values**, not just attackers.' },
    { k: 'move', fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3PN3/8/PPP1PPPP/R1BQKBNR w KQkq', sol: ['e4c3', 'e4g3', 'e4f6', 'e4d2'], say: 'Your knight is attacked by a pawn. **Save it.** Moving it or trading it both work.', hint: 'Step back to c3 or g3, or trade on f6.', win: 'Attacked by something cheaper? Always deal with it.' },
    { k: 'move', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq', sol: ['f8c5', 'g8f6', 'f8e7', 'd7d6'], say: 'Now you are Black. Nothing hangs, so do something useful: **develop a new piece** or support your centre.', hint: 'Bring out the g8 knight or the f8 bishop.', win: 'When nothing is hanging, improve your worst piece.' },
    { k: 'quiz', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq', say: 'White just played Ng5. What is the threat?', opts: ['Taking on h7', 'Taking on f7 with knight or bishop', 'Nothing, relax'], a: 1, win: 'Knight and bishop both hit f7. After **every** enemy move ask: what does it attack now?' },
  ] },
  { id: 'forks', icon: 'bolt', title: 'Forks', blurb: 'One piece, two targets, no good answer.', steps: [
    { k: 'move', fen: 'r3k3/5ppp/8/1N6/8/8/5PPP/4K3 w', sol: ['b5c7'], old: 2, say: 'A **fork** attacks two things at once. Check the king and hit the rook together.', hint: 'Jump towards the king.', win: 'He must move the king, then you take the rook.' },
    { k: 'move', fen: '4k3/5ppp/8/r1n5/8/1P5P/5PP1/1R4K1 w', sol: ['b3b4'], say: 'Even a pawn can fork. Attack the rook **and** the knight.', hint: 'One step forward.', win: 'Only one of them can run.' },
    { k: 'move', fen: '4k3/pp3ppp/8/8/1b6/8/3P1PPP/3QK3 w', sol: ['d1a4'], say: 'Queens fork loose pieces. Find a check that also hits the bishop.', hint: 'Look at the diagonal towards e8.', win: 'A loose piece plus an open king is a queen fork waiting to happen.' },
    { k: 'move', fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w', sol: ['d5e7'], say: 'The best fork of all: king and queen.', hint: 'Which square touches both g8 and c8?', win: 'The royal fork.' },
  ] },
  { id: 'pins', icon: 'target', title: 'Pins and skewers', blurb: 'Win pieces by lining them up.', steps: [
    { k: 'move', fen: '4k3/8/4n3/8/8/8/8/R5K1 w', sol: ['a1e1'], say: 'A **pin** freezes a piece because something bigger stands behind it. Pin the knight to its king.', hint: 'Put your rook on the same file.', win: 'That knight cannot move at all now.' },
    { k: 'move', fen: '4k3/8/4n3/8/3P4/8/8/4R1K1 w', sol: ['d4d5'], say: 'Now attack the frozen piece with something **cheap**.', hint: 'A pawn is as cheap as it gets.', win: 'Pin it, then pile on. The knight falls.' },
    { k: 'move', fen: '3q4/8/8/3k4/8/8/8/R5K1 w', sol: ['a1d1'], say: 'A **skewer** is a pin in reverse: the big piece is in front and has to step aside. Win the queen.', hint: 'Check the king along the d-file.', win: 'King moves, queen falls.' },
    { k: 'quiz', fen: '4k3/8/3n4/8/1b6/2N5/8/3RK3 w', say: 'Your knight on c3 is pinned to your king by the bishop. Which statement is true?', opts: ['The knight can still move if it captures', 'The knight cannot move at all'], a: 1, win: 'Moving it would put your own king in check, so it is illegal. Break pins early.' },
  ] },
  { id: 'discover', icon: 'eye', title: 'Discovered attacks', blurb: 'Move one piece and unleash another.', steps: [
    { k: 'move', fen: '1q2k3/8/8/4N3/8/8/8/4R1K1 w', sol: ['e5c6'], say: 'Your knight blocks your rook. Move it and the rook gives check. So where should the knight land?', hint: 'Attack the queen.', win: 'He has to answer the check, and you take the queen.' },
    { k: 'move', fen: 'r1b1kbnr/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq', sol: ['d3b5'], say: 'A real opening trap. Black grabbed a pawn on d4. Your bishop is in front of your queen. Move it with **check**.', hint: 'Check along the diagonal to e8.', win: 'He must deal with the check, then Qxd4. This one happens in real games.' },
  ] },
  { id: 'mates', icon: 'crown', title: 'Checkmate patterns', blurb: 'Learn the shapes and you will start seeing them.', steps: [
    { k: 'move', fen: '7k/R7/8/8/8/8/1R6/4K3 w', sol: ['b2b8'], mate: 1, old: 4, say: '**Ladder mate.** One rook cuts off a row, the other checks on the next.', hint: 'The seventh row is already sealed.', win: 'Works with a queen and rook too.' },
    { k: 'move', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w', sol: ['e1e8'], mate: 1, old: 3, say: '**Back-rank mate.** His own pawns are his prison.', hint: 'Slide the rook all the way.', win: 'And give your own king an escape square before it happens to you.' },
    { k: 'move', fen: '4k3/8/4K3/8/1Q6/8/8/8 w', sol: ['b4e7', 'b4b8'], mate: 1, say: '**Queen and king.** Put the queen right in his face, protected by your king.', hint: 'The square between the kings.', win: 'The kiss of death. You will finish many games like this.' },
    { k: 'move', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq', sol: ['h5f7'], mate: 1, old: 5, say: '**Scholar’s mate.** Queen and bishop gang up on f7.', hint: 'Both pieces aim at the same pawn.', win: 'Know it so nobody does it to you.' },
    { k: 'move', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w', sol: ['g5f7'], mate: 1, say: '**Smothered mate.** The king is buried by his own army.', hint: 'Only a knight can reach him.', win: 'Beautiful, and more common than you think.' },
    { k: 'line', fen: 'r4rk1/5Npp/8/8/2Q5/8/6PP/6K1 w', sol: ['f7h6', 'g8h8', 'c4g8', 'f8g8', 'h6f7'], say: 'The full trick, three moves long. Start with a **double check**.', hint: 'Knight to h6, then give up your queen on g8, then back to f7.', win: 'You sacrificed a queen and mated with a knight. Frame it.' },
    { k: 'line', fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k', sol: ['b3b8', 'd7b8', 'd1d8'], say: 'The most famous finish in chess: Morphy at the Paris Opera, 1858. Give up the queen, then mate.', hint: 'Force the knight off the d-file.', win: 'Every piece did a job. That is what development buys.' },
  ] },
  { id: 'opening', icon: 'flag', title: 'Opening principles', blurb: 'Five habits instead of fifty memorised moves.', steps: [
    { k: 'move', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq', sol: ['e2e4', 'd2d4', 'c2c4', 'g1f3'], say: 'Habit 1: **take space in the centre.** Make a good first move.', hint: 'Push a centre pawn two squares.', win: 'From the centre, pieces reach everything.' },
    { k: 'move', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq', sol: ['g1f3', 'b1c3', 'f1c4'], say: 'Habit 2: **develop with purpose.** Bring out a piece, ideally with a threat.', hint: 'The g1 knight can attack e5.', win: 'New piece out, and Black has to react.' },
    { k: 'move', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq', sol: ['e1g1', 'c2c3', 'd2d3'], say: 'Habit 3: **castle early.** You are ready right now.', hint: 'King two squares towards the rook.', win: 'Aim to castle before move ten.' },
    { k: 'quiz', fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq', say: 'White’s queen came out on move two. Why is that usually bad?', opts: ['It is illegal', 'She gets chased while the other side develops', 'She blocks the king'], a: 1, win: 'Habit 4: every attack on the queen gives your opponent a free move.' },
    { k: 'move', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq', sol: ['g7g6', 'd8e7', 'd8f6'], say: 'Habit 5: **ask what they threaten.** White wants Qxf7 mate. Stop it.', hint: 'Block the queen with a pawn, or guard f7 with your own queen.', win: 'Now the white queen has to run, and you are the one developing.' },
  ] },
  { id: 'endgames', icon: 'flag', title: 'Endgame essentials', blurb: 'Turn a small lead into a full point.', steps: [
    { k: 'move', fen: '4k3/8/4K3/4P3/8/8/8/8 w', sol: ['e6d6', 'e6f6'], say: 'King **in front** of the pawn, on the sixth row: always winning. Step aside and let the pawn through.', hint: 'Move your king sideways, not the pawn.', win: 'The king leads, the pawn follows.' },
    { k: 'move', fen: '8/8/8/P6k/8/8/8/K7 w', sol: ['a5a6'], say: 'Can the black king catch this pawn? Count the moves, then **run**.', hint: 'Three moves to promote, and he needs many more.', win: 'He is outside the “square” of the pawn, so he never makes it.' },
    { k: 'move', fen: 'r7/8/P7/8/8/2k5/6P1/4R1K1 w', sol: ['e1a1', 'e1e6'], say: 'Rooks belong **behind** passed pawns, or protecting them from the side.', hint: 'Get the rook to the a-file.', win: 'The further the pawn runs, the more room the rook gets.' },
    { k: 'line', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w', sol: ['c1d1', 'd8e7', 'd1d4'], say: 'The **bridge** (Lucena position), the most important rook endgame. First push the king away with a check, then bring the rook to the fourth row.', hint: 'Check on d1, then Rd4 to shield your king later.', win: 'Your king walks out, and the rook blocks the checks. Won every time.' },
  ] },
  { id: 'mates2', icon: 'crown', title: 'More mating patterns', blurb: 'Six named finishes from real games.', steps: [
    { k: 'move', fen: '5rk1/5ppp/8/7Q/8/3B4/5PPP/6K1 w', sol: ['h5h7'], mate: 1, say: '**Queen and bishop battery.** They aim at the same square next to the king. Finish it.', hint: 'The bishop protects h7.', win: 'The most common attacking mate of all.' },
    { k: 'move', fen: '5rk1/5p1p/5PpQ/8/8/8/6PP/6K1 w', sol: ['h6g7'], mate: 1, say: '**Lolli’s mate.** A pawn on f6 is a thorn in the king’s side. Use it.', hint: 'Land next to the king, protected by the pawn.', win: 'A pawn on the sixth row next to a king is worth a piece.' },
    { k: 'move', fen: '5r2/4Nppk/8/8/8/3R4/8/6K1 w', sol: ['d3h3'], mate: 1, say: '**Anastasia’s mate.** The knight takes away g8 and g6. Now use the open edge.', hint: 'Swing the rook to the h-file.', win: 'Knight and rook work beautifully at the edge.' },
    { k: 'move', fen: '7k/R7/5N2/8/8/8/8/6K1 w', sol: ['a7h7'], mate: 1, say: '**Arabian mate**, one of the oldest known. The knight guards the rook and the escape square.', hint: 'Put the rook right next to the king.', win: 'Over a thousand years old, and it still works.' },
    { k: 'move', fen: '2kr4/3n1ppp/8/8/5B2/3B4/5PPP/6K1 w', sol: ['d3a6'], mate: 1, say: '**Boden’s mate.** Two bishops cross like scissors on a king castled long.', hint: 'One bishop already covers b8 and c7. Bring the other to the long side.', win: 'Watch for this whenever the c-pawn has moved.' },
    { k: 'move', fen: '3rkr2/8/8/8/8/7Q/8/6K1 w', sol: ['h3e6'], mate: 1, say: '**Epaulette mate.** The king’s own rooks sit on his shoulders and block him.', hint: 'Check from two squares in front of him.', win: 'Named after the shoulder pads on a uniform.' },
  ] },
  { id: 'plans', icon: 'eye', title: 'Making a plan', blurb: 'What to do when there is no tactic.', steps: [
    { k: 'move', fen: 'r4rk1/pp3ppp/2n5/8/8/2N5/PP3PPP/R4RK1 w', sol: ['a1d1', 'f1d1', 'a1e1', 'f1e1'], say: 'No threats, nothing hanging. Start with the easiest plan: put a **rook on an open file**.', hint: 'The d-file and e-file have no pawns.', win: 'Rooks need open roads. Get there first.' },
    { k: 'move', fen: '3r1rk1/pp3ppp/3p4/4p3/4P3/2N5/PP3PPP/R4RK1 w', sol: ['c3d5'], say: 'An **outpost** is a square no enemy pawn can ever attack. Find one for your knight.', hint: 'Black’s c and e pawns can no longer guard d5.', win: 'A knight there is worth almost a rook.' },
    { k: 'quiz', fen: 'r4rk1/pp3ppp/2n5/3q4/3N4/4B3/PP1Q1PPP/R4RK1 w', say: 'You are a full piece ahead. What is the best general plan?', opts: ['Attack at all costs', 'Trade pieces, keep pawns', 'Trade pawns, keep pieces'], a: 1, win: 'Each trade makes your extra piece matter more. Keep pawns, because one of them will become a queen.' },
    { k: 'quiz', fen: '6k1/pp3p1p/2p3p1/8/8/2P5/P1P2PPP/6K1 w', say: 'Look at White’s two pawns on the c-file. What is wrong with doubled pawns?', opts: ['They cannot protect each other', 'They move slower', 'They cannot promote'], a: 0, win: 'And they leave neighbouring files thin. Accept them only if you get something in return.' },
    { k: 'move', fen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq', sol: ['e1g1', 'c1g5', 'c1e3', 'h2h3', 'c3a4', 'c3d5'], say: 'Both sides are developed. Before starting anything, ask: **is my king safe?**', hint: 'You can castle right now.', win: 'Safe king first, plans second.' },
    { k: 'quiz', fen: 'r1b2rk1/pp1n1ppp/2p1p3/3p4/3P4/2N1P3/PP3PPP/R1B2RK1 b', say: 'Which black piece is the “bad” one here?', opts: ['The knight on d7', 'The bishop on c8', 'The rook on f8'], a: 1, win: 'It is stuck behind its own pawns on light squares. Improve or trade your worst piece first.' },
  ] },
  { id: 'attack', icon: 'fire', title: 'Attacking the king', blurb: 'When to go for it, and how to break in.', steps: [
    { k: 'quiz', fen: 'r1bq1rk1/ppp1bppp/2np1n2/4p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R w KQ', say: 'You want to attack Black’s king. How many pieces do you usually need nearby?', opts: ['One strong queen', 'More attackers than defenders', 'All of them'], a: 1, win: 'Count attackers and defenders around the king. If you have more, go. If not, bring another piece.' },
    { k: 'line', fen: 'rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ', sol: ['d3h7', 'g8h7', 'f3g5', 'h7g8', 'd1h5'], say: 'The **Greek gift**, the most famous bishop sacrifice. Three moves: bishop, knight, queen.', hint: 'Give the bishop on h7, check from g5, then bring the queen to h5.', win: 'There is no good defence to mate on h7. Look for it when no knight guards the king from f6.' },
    { k: 'quiz', fen: '2kr3r/ppp2ppp/2n1bn2/3qp3/8/2NP1N2/PPP1BPPP/R2Q1RK1 b', say: 'The kings are castled on opposite sides. What is the usual plan for both players?', opts: ['Trade queens', 'Push pawns at the enemy king', 'Wait for a mistake'], a: 1, win: 'Your own king is far away, so those pawns are free to run. The faster attack wins.' },
    { k: 'move', fen: 'r4rk1/ppp2p1p/3p2pQ/4n3/4P3/2N4R/PPP2PPP/6K1 w', sol: ['h6h7'], mate: 1, say: 'Queen and rook on the same file. Deliver.', hint: 'The rook on h3 protects h7.', win: 'Doubling heavy pieces on an open file next to the king is often decisive.' },
  ] },
  { id: 'end2', icon: 'flag', title: 'Endgame tricks', blurb: 'Four ideas that save or win half points.', steps: [
    { k: 'line', fen: '8/ppp5/8/PPP5/6k1/8/8/6K1 w', sol: ['b5b6', 'a7b6', 'c5c6', 'b7c6', 'a5a6'], say: 'The **breakthrough**. Three pawns against three, and no king is near. Give two away to promote the third.', hint: 'Start with the middle pawn.', win: 'Pure magic. It works because your pawns are further up the board.' },
    { k: 'quiz', fen: '1k6/8/8/8/P7/8/5B2/K7 w', say: 'A whole bishop and a pawn ahead. But the pawn promotes on a8, a **light** square, and your bishop is on **dark** squares. Can White win?', opts: ['Yes, easily', 'No, it is a draw'], a: 1, win: 'The king sits in the corner and can never be chased out. Remember the “wrong bishop” when you are losing.' },
    { k: 'move', fen: '8/q1P1k3/8/8/8/8/6PP/7K w', sol: ['c7c8n'], say: 'A new queen is not always best. Promote to the piece that wins **right now**.', hint: 'Which piece could check on e7 and hit a7 at once?', win: 'A knight, with a royal fork. That is underpromotion.' },
    { k: 'move', fen: '4k3/R7/8/3PK3/8/8/8/1r6 b', sol: ['b1b6'], say: 'You are defending as Black. The **Philidor defence**: keep your rook on the sixth row so the white king cannot come forward.', hint: 'Slide the rook up to b6.', win: 'When the pawn steps forward, run your rook to the far end and check from behind. It is a draw.' },
  ] },
];

const DRILLS = [
  { id: 'rr', title: 'Two rooks', goal: 'mate', fen: '4k3/8/8/8/8/8/8/R3K2R w - - 0 1', tip: 'Climb the ladder: cut off one row at a time.' },
  { id: 'q', title: 'Queen and king', goal: 'mate', fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', tip: 'Shrink his box with the queen, then bring your king. Beware of stalemate.' },
  { id: 'r', title: 'Rook and king', goal: 'mate', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', tip: 'Face the kings off, then check from the side to push him back.' },
  { id: 'kp', title: 'King and pawn', goal: 'win', fen: '4k3/8/8/8/4K3/8/4P3/8 w - - 0 1', tip: 'Lead with the king. Push the pawn only when he has to give way.' },
  { id: 'hold', title: 'Hold the draw', goal: 'draw', side: 1, fen: '8/8/8/4k3/4P3/4K3/8/8 b - - 0 1', tip: 'Step straight back and stay in front of the pawn.' },
  { id: 'bb', title: 'Two bishops', goal: 'mate', fen: '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1', tip: 'Side by side, bishops build a wall. Drive him into a corner.' },
  { id: 'up', title: 'Convert an extra knight', goal: 'win', fen: 'r1bqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', tip: 'When ahead, trade pieces, not pawns.' },
];

// Opening trainer. notes are keyed by ply (0 = White's first move) and shown when that move is played.
const LINES = [
  { id: 'italian', name: 'Italian Game', side: 0, level: 'Beginner', idea: 'Fast development aimed at f7. The friendliest way to learn 1.e4.', line: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3', notes: { 0: 'Claims the centre and frees the bishop and queen.', 2: 'Develops and attacks e5.', 4: 'Aims straight at f7, Black’s weakest pawn.', 6: 'Prepares d4 later and gives the bishop a home on c2.', 8: 'Solid. Protects e4 so your pieces are free.', 10: 'King safe, rook ready.', 12: 'Backs up e4 before you expand.', 14: 'Tucks the bishop away from ...Na5 tricks.' } },
  { id: 'london', name: 'London System', side: 0, level: 'Beginner', idea: 'The same safe setup against almost anything.', line: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3', notes: { 0: 'Takes the centre with a protected pawn.', 2: 'The London bishop goes out before e3 locks it in.', 4: 'Opens the way for the other bishop.', 6: 'Watches e5, your future outpost.', 8: 'The pyramid: b2, c3, d4, e3. Very hard to break.', 10: 'Supports e4 and keeps the c-pawn flexible.', 12: 'Keeps the good bishop. If they take, you get the h-file.', 14: 'Points at h7. An attack is coming.' } },
  { id: 'qg', name: 'Queen’s Gambit', side: 0, level: 'Intermediate', idea: 'Offer a side pawn to win the centre.', line: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4', notes: { 0: 'Centre first.', 2: 'If Black takes, you get the whole centre.', 4: 'More pressure on d5.', 6: 'Pins the knight that guards d5.', 8: 'Frees the last bishop.', 10: 'Ready to castle.', 12: 'Keeps the pin.' } },
  { id: 'ruy', name: 'Ruy Lopez', side: 0, level: 'Intermediate', idea: 'Long-term pressure on e5. A champion’s favourite for 150 years.', line: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3', notes: { 0: 'Best by test.', 2: 'Attacks e5.', 4: 'Leans on the knight that protects e5.', 6: 'Keeps the pressure instead of trading.', 8: 'e4 is not really hanging. You win it back.', 10: 'Now e4 is protected.', 12: 'The Spanish bishop finds its best diagonal.', 14: 'Gives the bishop a retreat and prepares d4.', 16: 'Stops ...Bg4 before building with d4.' } },
  { id: 'scotch', name: 'Scotch Gambit', side: 0, level: 'Attacker', idea: 'A pawn for speed. Great fun against unprepared opponents.', line: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4', notes: { 0: 'Open lines, please.', 2: 'Attacks e5.', 4: 'Blows the centre open at once.', 6: 'Do not recapture yet. Develop and eye f7.', 8: 'Kicks the knight.', 10: 'Pins the other knight instead of retreating.', 12: 'Now you win the pawn back with a great position.' } },
  { id: 'caro', name: 'Caro-Kann Defense', side: 1, level: 'Beginner', idea: 'A rock-solid answer to 1.e4 with easy development.', line: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7', notes: { 1: 'Prepares ...d5 with support.', 3: 'Challenges the centre right away.', 5: 'Trades to free your bishop.', 7: 'The point: this bishop gets out before ...e6.', 9: 'Keeps it safe.', 11: 'Makes room so the bishop is not trapped.', 13: 'Stops Ne5 and prepares ...Ngf6.' } },
  { id: 'french', name: 'French Defense', side: 1, level: 'Intermediate', idea: 'Let White take space, then attack the base of the pawn chain.', line: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4', notes: { 1: 'Supports ...d5.', 3: 'Hits e4.', 5: 'Attack the chain at its base, always.', 7: 'More pressure on d4.', 9: 'Targets d4 and b2 at once.', 11: 'Clamps the queenside. The b3 square is weak now.' } },
  { id: 'sicilian', name: 'Sicilian Najdorf', side: 1, level: 'Advanced', idea: 'Unbalanced from move one. You play for a win as Black.', line: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7', notes: { 1: 'Fights for d4 from the side.', 3: 'Controls e5 and frees the bishop.', 5: 'A side pawn for a centre pawn. Good deal.', 7: 'Develops and hits e4.', 9: 'The Najdorf. Keeps pieces off b5 and prepares ...b5.', 11: 'Gains space and kicks the knight.', 13: 'Simple development, ready to castle.' } },
  { id: 'e5', name: 'Two Knights Defense', side: 1, level: 'Beginner', idea: 'Meet the Italian actively and learn to handle Ng5.', line: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6', notes: { 1: 'Equal share of the centre.', 3: 'Protects e5.', 5: 'Develops and hits e4.', 7: 'The only good way to block the attack on f7.', 9: 'Not ...Nxd5, which walks into the Fried Liver. Hit the bishop.', 11: 'Block and offer a pawn for activity.', 13: 'You are a pawn down but every piece comes out with tempo.' } },
  { id: 'kid', name: 'King’s Indian Defense', side: 1, level: 'Advanced', idea: 'Give White the centre, castle, then storm the king.', line: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6', notes: { 1: 'Stops e4 for now.', 3: 'Prepares a home for the bishop.', 5: 'The King’s Indian bishop, aimed at the centre.', 7: 'Holds back e5.', 9: 'Safe first, attack later.', 11: 'Now strike the centre.', 13: 'Adds pressure on d4 and invites d5.' } },
  { id: 'liver', name: 'Fried Liver Attack', side: 0, level: 'Attacker', idea: 'Punish a natural mistake with a knight sacrifice. Everyone falls for it once.', line: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3', notes: { 0: 'Open the lines.', 2: 'Attacks e5.', 4: 'Aims at f7.', 6: 'Two attackers on f7, one defender.', 8: 'Black’s best is ...Na5. Taking back is the mistake you want.', 10: 'The sacrifice. The king has to come out.', 12: 'Check, and a second attacker on d5. The king must step forward to hold it.', 14: 'A third attacker on d5. Black’s king is stuck in the open.' } },
  { id: 'vienna', name: 'Vienna Gambit', side: 0, level: 'Attacker', idea: 'Sharp and fun. A prepared opponent does fine, but most people are not prepared.', line: 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3', notes: { 0: 'Takes the centre.', 2: 'Protects e4 first, so f4 comes with more punch.', 4: 'Strike. If ...exf4, then e5 chases the knight.', 6: 'Opens the f-file for your rook.', 8: 'Develops and stops ...Qh4+.', 10: 'A strong centre, and e5 is protected.', 12: 'Challenges the knight and points at h7.' } },
  { id: 'catalan', name: 'Catalan Opening', side: 0, level: 'Advanced', idea: 'A bishop on g2 that presses on Black’s queenside all game.', line: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4', notes: { 0: 'Centre.', 2: 'More space.', 4: 'Prepares the bishop that defines this opening.', 6: 'Looks through d5 all the way to b7.', 8: 'Develops and gets ready to castle.', 10: 'Safe first. The c4 pawn can wait.', 12: 'Comes for the pawn.', 14: 'Pawn regained, and the g2 bishop is a monster.' } },
  { id: 'scandi', name: 'Scandinavian Defense', side: 1, level: 'Beginner', idea: 'Hit e4 on move one. Little theory, and the same setup every time.', line: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6', notes: { 1: 'Challenges White at once.', 3: 'Takes back. The queen will be chased once, and that is fine.', 5: 'Safe here, and it pins the knight after d4.', 7: 'Develops and watches e4 and d5.', 9: 'Gives the queen a way home.', 11: 'Bishop out before ...e6.', 13: 'A solid shell, like the Caro-Kann.' } },
  { id: 'slav', name: 'Slav Defense', side: 1, level: 'Intermediate', idea: 'Support d5 without locking in your bishop. The sturdiest answer to the Queen’s Gambit.', line: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4', notes: { 1: 'Takes a share of the centre.', 3: 'Protects d5 and keeps the c8 bishop free.', 5: 'Develops and backs up d5.', 7: 'Now take. ...b5 is a real threat to keep the pawn.', 9: 'The bishop gets out. That is why you played ...c6.', 11: 'Opens the way for the other bishop.', 13: 'Pins the knight and fights for e4.' } },
  { id: 'nimzo', name: 'Nimzo-Indian Defense', side: 1, level: 'Advanced', idea: 'Pin the knight, stop e4, and be flexible about everything else.', line: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6', notes: { 1: 'Stops e4 for now.', 3: 'Opens the bishop’s diagonal.', 5: 'The pin means White cannot play e4.', 7: 'King safe early.', 9: 'Now claim the centre with a pawn too.', 11: 'Hits d4 from the side.', 13: 'More pressure on d4. All your pieces have a job.' } },
];

// Famous games. You play the winner's moves (side), starting at ply "from". Notes appear after the move at that ply.
const MASTERS = [
  { id: 'opera', name: 'The Opera Game', who: 'Paul Morphy v two noblemen', year: 1858, side: 0, from: 6, blurb: 'Played in a box during an opera. The best lesson in development ever.', line: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#', notes: { 12: 'Hits f7 and b7 at once.', 14: 'He could win the b7 pawn, but prefers another piece in play.', 18: 'A knight for two pawns, because Black’s king is stuck in the middle.', 22: 'Every white piece now takes part.', 24: 'Removes a defender. Material does not matter here.', 30: 'The queen goes, so the rook can mate.' } },
  { id: 'legal', name: 'Légal’s trap', who: 'Kermur de Légal v Saint Brie', year: 1750, side: 0, from: 4, blurb: 'Gives up the queen on move five and mates two moves later.', line: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', notes: { 8: 'The pinned knight moves anyway. If Black takes the queen, he is mated.', 12: 'Three minor pieces, no queen needed.' } },
  { id: 'reti', name: 'Eleven moves in Vienna', who: 'Richard Réti v Savielly Tartakower', year: 1910, side: 0, from: 8, blurb: 'A queen sacrifice, a double check and mate.', line: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#', notes: { 14: 'Leaves the knight hanging on purpose.', 16: 'Pulls the king onto the d-file.', 18: 'Double check. The king has to move, and every square loses.' } },
  { id: 'immortal', name: 'The Immortal Game', who: 'Adolf Anderssen v Lionel Kieseritzky', year: 1851, side: 0, from: 16, blurb: 'He gives up a bishop, both rooks and the queen.', line: 'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#', notes: { 20: 'Leaves the bishop to chase the queen.', 26: 'Threatens to trap her.', 34: 'Offers both rooks. Time matters more.', 36: 'Cuts the black queen off from the defence.', 42: 'The last big gift. Three light pieces do the rest.' } },
  { id: 'evergreen', name: 'The Evergreen Game', who: 'Adolf Anderssen v Jean Dufresne', year: 1852, side: 0, from: 14, blurb: 'A quiet rook move sets up one of the great combinations.', line: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#', notes: { 32: 'Opens the e-file towards the king.', 36: 'The quiet move. The last piece joins before the storm.', 40: 'Drags the king into a double check.', 46: 'Bishop, bishop and a pawn. Enough.' } },
  { id: 'lasker', name: 'The king walk', who: 'Edward Lasker v George Thomas', year: 1912, side: 0, from: 14, blurb: 'The black king is marched across the whole board and mated.', line: 'd4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#', notes: { 18: 'Eyes h7.', 20: 'Stunning. The king is pulled out and never gets home.', 26: 'Keep checking, keep pushing him forward.', 34: 'Mate by moving the king. Castling long would also have been mate.' } },
  { id: 'rubinstein', name: 'Rubinstein’s Immortal', who: 'Georg Rotlewi v Akiba Rubinstein', year: 1907, side: 1, from: 29, blurb: 'You are Black. Every piece hangs, and White is lost.', line: 'd4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3 Rxc3 gxh4 Rd2 Qxd2 Bxe4+ Qg2 Rh3', notes: { 35: 'The last piece arrives. Now everything points at White’s king.', 39: 'Eyes f2 and h2. The queen is coming next.', 43: 'The queen is attacked, and he ignores it.', 45: 'Another rook. Overload everything.', 49: 'White resigned. Mate on h2 cannot be stopped.' } },
  { id: 'century', name: 'The Game of the Century', who: 'Donald Byrne v Bobby Fischer', year: 1956, side: 1, from: 21, blurb: 'You are Black. Fischer was thirteen.', line: 'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#', notes: { 21: 'A knight to the edge that cannot be taken.', 25: 'Opens the centre while White’s king is still there.', 33: 'The famous move. He offers his queen.', 35: 'Now the checks begin.', 45: 'The dust settles. He has plenty of pieces for the queen, and his king is safe.', 81: 'Every black piece worked together.' } },
];

const BADGES = [
  ['road', 'On the road', 'Reach level 25 on the puzzle road', 'flag'], ['cup', 'Champion', 'Win a tournament', 'trophy'], ['first', 'First win', 'Beat any bot', 'trophy'], ['clean', 'Clean game', 'Win with no blunders', 'star'], ['sharp', 'Sharpshooter', 'Win with 90% accuracy or better', 'target'], ['giant', 'Giant slayer', 'Beat a bot rated 200 above you', 'bolt'], ['r1000', 'Four digits', 'Reach a 1000 rating', 'crown'],
  ['streak3', 'Warming up', 'Train 3 days in a row', 'fire'], ['streak7', 'On fire', 'Train 7 days in a row', 'fire'], ['pz50', 'Puzzle fan', 'Solve 50 puzzles', 'puzzle'], ['pz250', 'Puzzle addict', 'Solve 250 puzzles', 'puzzle'], ['rush15', 'Rush hour', 'Score 15 in Puzzle Rush', 'clock'],
  ['course1', 'Student', 'Finish a course', 'learn'], ['courseall', 'Graduate', 'Finish every course', 'learn'], ['drills', 'Finisher', 'Complete every endgame drill', 'flag'], ['book3', 'Well read', 'Learn 3 openings', 'book'], ['master', 'Time traveller', 'Finish a famous game', 'book'], ['vision20', 'Eagle eye', 'Find 20 squares in 30 seconds', 'eye'], ['review5', 'Honest look', 'Review 5 games', 'chart'], ['all', 'Clean sweep', 'Beat everyone from Sam to Nora', 'crown'],
];
if (typeof module !== 'undefined') module.exports = { BOTS, OPENINGS, COURSES, DRILLS, LINES, MASTERS, BADGES };
