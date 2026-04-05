export type PieceType = 'pawn' | 'king';
export type PieceColor = 'player' | 'enemy';

export interface Piece {
  type: PieceType;
  color: PieceColor;
  id: string;
}

export type BoardState = (Piece | null)[][];

export interface GameState {
  board: BoardState;
  turn: PieceColor;
  moveCount: number;
  movesUntilShift: number;
  nextPieces: PieceType[];
  gameOver: boolean;
  winner: PieceColor | 'draw' | null;
  lastMove: { from: [number, number]; to: [number, number] } | null;
}

export const INITIAL_MOVES_UNTIL_SHIFT = 6;
export const BOARD_SIZE = 8;

export const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 1,
  king: 3,
};

export function createPiece(type: PieceType, color: PieceColor): Piece {
  return {
    type,
    color,
    id: Math.random().toString(36).substring(2, 9),
  };
}
