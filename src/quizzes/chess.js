// Schachrätsel (Matt in N Zügen) mit anklickbarem Brett: weiße Figur wählen, dann Zielfeld.
// Schwarz antwortet automatisch mit der besten Verteidigung. Ein Zug zählt als richtig, solange
// Weiß danach bei bester Verteidigung weiterhin rechtzeitig mattsetzen kann; sonst beginnt das Rätsel von vorn.
import { legalMoves, applyMove, inCheck, mateDistance, keepsMate, bestReply } from './chessEngine.js';

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

export async function runChess(ui, house) {
  const { quiz, npc } = house;
  const total = quiz.moves ?? mateDistance(quiz.board, 4);

  for (;;) {
    let board = quiz.board.map((row) => row.slice());
    let left = total;
    const ctrl = await ui.chessBoard(
      npc.name,
      `${quiz.question}\n\nWeiß ist am Zug und setzt in ${total === 1 ? 'einem Zug' : `${total} Zügen`} matt. ` +
      'Wähle eine weiße Figur, dann das Zielfeld.\n(Esc = später wiederkommen)'
    );

    let from = null;
    let outcome = null; // 'solved' | 'later' | 'wrong'

    while (!outcome) {
      const moves = legalMoves(board, 'w');
      const movable = moves.map((m) => m.from).filter((f, i, a) => a.findIndex((x) => x[0] === f[0] && x[1] === f[1]) === i);
      const targets = from ? moves.filter((m) => m.from[0] === from[0] && m.from[1] === from[1]).map((m) => m.to) : movable;
      ctrl.render(board, targets, from);

      const picked = await ctrl.pick();
      if (!picked) { outcome = 'later'; break; }
      const [r, c] = picked;

      if (!from) {
        if (board[r][c]?.[0] === 'w' && movable.some((f) => f[0] === r && f[1] === c)) from = [r, c];
        continue;
      }
      if (r === from[0] && c === from[1]) { from = null; continue; }
      if (board[r][c]?.[0] === 'w') { if (movable.some((f) => f[0] === r && f[1] === c)) from = [r, c]; continue; }

      const move = moves.find((m) => m.from[0] === from[0] && m.from[1] === from[1] && m.to[0] === r && m.to[1] === c);
      if (!move) continue; // Klick auf ein unmögliches Feld ignorieren
      from = null;

      if (!keepsMate(board, move, left)) { outcome = 'wrong'; break; }

      board = applyMove(board, move);
      left--;
      const replies = legalMoves(board, 'b');
      if (replies.length === 0) {
        ctrl.render(board, [], null);
        outcome = inCheck(board, 'b') ? 'solved' : 'wrong';
        break;
      }
      ctrl.render(board, [], null);
      await sleep(550);
      board = applyMove(board, bestReply(board, 'b', left));
    }

    if (outcome === 'solved') await sleep(900); // Mattstellung kurz stehen lassen
    ctrl.close();
    if (outcome === 'later') return false;
    if (outcome === 'solved') return true;
    await ui.say(npc.name, house.wrong[Math.floor(Math.random() * house.wrong.length)]);
  }
}
