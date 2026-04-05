import { PieceType, PieceColor, BoardState, createPiece, BOARD_SIZE } from './types';

export interface Move {
  from: [number, number];
  to: [number, number];
  captured?: [number, number];
}

export function getValidMoves(r: number, c: number, board: BoardState): Move[] {
  const piece = board[r][c];
  if (!piece) return [];

  const moves: Move[] = [];
  const color = piece.color;
  const isKing = piece.type === 'king';

  const onBoard = (tr: number, tc: number) => tr >= 0 && tr < BOARD_SIZE && tc >= 0 && tc < BOARD_SIZE;
  const isEmpty = (tr: number, tc: number) => board[tr][tc] === null;
  const isEnemy = (tr: number, tc: number) => board[tr][tc] !== null && board[tr][tc]!.color !== color;

  // Directions: 
  // Player moves UP (r increases)
  // Enemy moves DOWN (r decreases)
  const directions: [number, number][] = [];
  if (color === 'player' || isKing) directions.push([1, 1], [1, -1]);
  if (color === 'enemy' || isKing) directions.push([-1, 1], [-1, -1]);

  for (const [dr, dc] of directions) {
    // Simple move
    const tr = r + dr;
    const tc = c + dc;
    if (onBoard(tr, tc) && isEmpty(tr, tc)) {
      moves.push({ from: [r, c], to: [tr, tc] });
    }

    // Jump move
    const jr = r + 2 * dr;
    const jc = c + 2 * dc;
    if (onBoard(jr, jc) && isEmpty(jr, jc) && onBoard(tr, tc) && isEnemy(tr, tc)) {
      moves.push({ from: [r, c], to: [jr, jc], captured: [tr, tc] });
    }
  }

  return moves;
}

export function getInitialBoard(): BoardState {
  const board: BoardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

  // Player at bottom (ranks 0, 1, 2)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if ((r + c) % 2 === 0) {
        board[r][c] = createPiece('pawn', 'player');
      }
    }
  }

  // Enemy at top (ranks 5, 6, 7)
  for (let r = 5; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if ((r + c) % 2 === 0) {
        board[r][c] = createPiece('pawn', 'enemy');
      }
    }
  }

  return board;
}
