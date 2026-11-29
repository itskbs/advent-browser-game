// Kleine Schach-Engine für Matt-in-N-Rätsel (ohne Rochade und en passant, Bauernumwandlung immer zur Dame).
// Brett: 8x8-Array, board[0] = 8. Reihe, Felder sind null oder 'wK', 'bP' usw.
const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const KING_DIRS = [...ROOK_DIRS, ...BISHOP_DIRS];
const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

export const other = (color) => (color === 'w' ? 'b' : 'w');

function findKing(board, color) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === color + 'K') return [r, c];
  return null;
}

// Wird das Feld (r, c) von Figuren der Farbe `by` angegriffen?
function attacked(board, r, c, by) {
  const pawnDir = by === 'w' ? 1 : -1; // Weiß-Bauern stehen eine Reihe "unterhalb" (größeres r) des Ziels
  for (const dc of [-1, 1]) {
    const pr = r + pawnDir, pc = c + dc;
    if (inBounds(pr, pc) && board[pr][pc] === by + 'P') return true;
  }
  for (const [dr, dc] of KNIGHT) {
    const nr = r + dr, nc = c + dc;
    if (inBounds(nr, nc) && board[nr][nc] === by + 'N') return true;
  }
  for (const [dr, dc] of KING_DIRS) {
    const nr = r + dr, nc = c + dc;
    if (inBounds(nr, nc) && board[nr][nc] === by + 'K') return true;
  }
  const slide = (dirs, kinds) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) { if (p[0] === by && kinds.includes(p[1])) return true; break; }
        nr += dr; nc += dc;
      }
    }
    return false;
  };
  return slide(ROOK_DIRS, 'RQ') || slide(BISHOP_DIRS, 'BQ');
}

export function inCheck(board, color) {
  const k = findKing(board, color);
  return k ? attacked(board, k[0], k[1], other(color)) : false;
}

export function applyMove(board, m) {
  const next = board.map((row) => row.slice());
  let piece = next[m.from[0]][m.from[1]];
  if (piece[1] === 'P' && (m.to[0] === 0 || m.to[0] === 7)) piece = piece[0] + 'Q';
  next[m.to[0]][m.to[1]] = piece;
  next[m.from[0]][m.from[1]] = null;
  return next;
}

function pseudoMoves(board, color) {
  const moves = [];
  const add = (r, c, nr, nc) => moves.push({ from: [r, c], to: [nr, nc] });
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = board[r][c];
    if (!p || p[0] !== color) continue;
    const kind = p[1];
    if (kind === 'P') {
      const dir = color === 'w' ? -1 : 1, start = color === 'w' ? 6 : 1;
      if (inBounds(r + dir, c) && !board[r + dir][c]) {
        add(r, c, r + dir, c);
        if (r === start && !board[r + 2 * dir][c]) add(r, c, r + 2 * dir, c);
      }
      for (const dc of [-1, 1]) {
        const nr = r + dir, nc = c + dc;
        if (inBounds(nr, nc) && board[nr][nc] && board[nr][nc][0] !== color) add(r, c, nr, nc);
      }
    } else if (kind === 'N' || kind === 'K') {
      for (const [dr, dc] of kind === 'N' ? KNIGHT : KING_DIRS) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && board[nr][nc]?.[0] !== color) add(r, c, nr, nc);
      }
    } else {
      const dirs = kind === 'R' ? ROOK_DIRS : kind === 'B' ? BISHOP_DIRS : KING_DIRS;
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const t = board[nr][nc];
          if (t && t[0] === color) break;
          add(r, c, nr, nc);
          if (t) break;
          nr += dr; nc += dc;
        }
      }
    }
  }
  return moves;
}

export function legalMoves(board, color) {
  return pseudoMoves(board, color).filter((m) => {
    if (board[m.to[0]][m.to[1]]?.[1] === 'K') return false; // Könige werden nie geschlagen
    return !inCheck(applyMove(board, m), color);
  });
}

export const isMate = (board, color) => inCheck(board, color) && legalMoves(board, color).length === 0;

// Kleinste Anzahl Weißzüge bis zum erzwungenen Matt (Weiß am Zug), höchstens maxN, sonst Infinity.
export function mateDistance(board, maxN) {
  if (maxN < 1) return Infinity;
  let best = Infinity;
  for (const m of legalMoves(board, 'w')) {
    const after = applyMove(board, m);
    const replies = legalMoves(after, 'b');
    if (replies.length === 0) {
      if (inCheck(after, 'b')) return 1; // Matt, kürzer geht es nicht
      continue; // Patt zählt nicht
    }
    if (maxN === 1) continue;
    let worst = 0;
    for (const reply of replies) {
      const d = mateDistance(applyMove(after, reply), Math.min(maxN - 1, best - 2));
      if (d === Infinity) { worst = Infinity; break; }
      worst = Math.max(worst, d);
    }
    if (worst !== Infinity) best = Math.min(best, worst + 1);
  }
  return best;
}

// Weißzug m führt bei bester Verteidigung weiter zum Matt in höchstens `left` Zügen (inklusive m)?
export function keepsMate(board, m, left) {
  const after = applyMove(board, m);
  const replies = legalMoves(after, 'b');
  if (replies.length === 0) return inCheck(after, 'b');
  if (left <= 1) return false;
  return replies.every((reply) => mateDistance(applyMove(after, reply), left - 1) <= left - 1);
}

// Beste Verteidigung: der Schwarzzug, nach dem Weiß am längsten bis zum Matt braucht.
export function bestReply(board, color = 'b', maxN = 4) {
  let pick = null, longest = -1;
  for (const m of legalMoves(board, color)) {
    const d = mateDistance(applyMove(board, m), maxN);
    const score = d === Infinity ? maxN + 1 : d;
    if (score > longest) { longest = score; pick = m; }
  }
  return pick;
}
