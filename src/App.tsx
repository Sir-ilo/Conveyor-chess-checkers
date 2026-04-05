import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  RotateCcw, 
  Trophy, 
  Skull, 
  Info, 
  Clock, 
  ArrowDown,
  ShieldAlert,
  Flame
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  PieceType, 
  PieceColor, 
  BoardState, 
  GameState, 
  INITIAL_MOVES_UNTIL_SHIFT, 
  BOARD_SIZE, 
  createPiece,
  PIECE_VALUES
} from './types';
import { getValidMoves, getInitialBoard, Move } from './engine';

export default function App() {
  const [game, setGame] = useState<GameState>({
    board: getInitialBoard(),
    turn: 'player',
    moveCount: 0,
    movesUntilShift: INITIAL_MOVES_UNTIL_SHIFT,
    nextPieces: ['pawn', 'pawn', 'pawn', 'pawn', 'king'],
    gameOver: false,
    winner: null,
    lastMove: null,
  });

  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Check for game over
  useEffect(() => {
    const playerPieces = game.board.flat().filter(p => p?.color === 'player');
    const enemyPieces = game.board.flat().filter(p => p?.color === 'enemy');

    if (playerPieces.length === 0 && !game.gameOver) {
      setGame(prev => ({ ...prev, gameOver: true, winner: 'enemy' }));
    } else if (enemyPieces.length === 0 && !game.gameOver) {
      setGame(prev => ({ ...prev, gameOver: true, winner: 'player' }));
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [game.board, game.gameOver]);

  const shiftBoard = useCallback(() => {
    setGame(prev => {
      const newBoard: BoardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
      
      // Shift everything DOWN (towards player at rank 0)
      for (let r = 1; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          newBoard[r - 1][c] = prev.board[r][c];
        }
      }

      // Spawn new pieces at the top (rank 7)
      const nextPiece = prev.nextPieces[0];
      const newNextPieces = [...prev.nextPieces.slice(1)];
      
      // AI Spawner logic
      const spawnTypes: PieceType[] = ['pawn', 'pawn', 'pawn', 'king'];
      while (newNextPieces.length < 5) {
        newNextPieces.push(spawnTypes[Math.floor(Math.random() * spawnTypes.length)]);
      }

      // Place the next piece in a valid dark square at the top
      const validCols = Array.from({ length: BOARD_SIZE }, (_, i) => i).filter(c => (7 + c) % 2 === 0);
      const spawnCol = validCols[Math.floor(Math.random() * validCols.length)];
      newBoard[7][spawnCol] = createPiece(nextPiece, 'enemy');

      return {
        ...prev,
        board: newBoard,
        movesUntilShift: INITIAL_MOVES_UNTIL_SHIFT,
        nextPieces: newNextPieces,
      };
    });
  }, []);

  const handleSquareClick = (r: number, c: number) => {
    if (game.gameOver || game.turn !== 'player' || isAiThinking) return;

    const piece = game.board[r][c];

    if (selectedSquare) {
      const move = validMoves.find(m => m.to[0] === r && m.to[1] === c);
      if (move) {
        executeMove(move);
        return;
      }
    }

    if (piece && piece.color === 'player') {
      setSelectedSquare([r, c]);
      setValidMoves(getValidMoves(r, c, game.board));
    } else {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  const executeMove = (move: Move) => {
    setGame(prev => {
      const newBoard = prev.board.map(row => [...row]);
      const piece = newBoard[move.from[0]][move.from[1]]!;
      
      // Kinging logic
      let finalType = piece.type;
      if (piece.color === 'player' && move.to[0] === BOARD_SIZE - 1) finalType = 'king';
      if (piece.color === 'enemy' && move.to[0] === 0) finalType = 'king';

      newBoard[move.to[0]][move.to[1]] = { ...piece, type: finalType };
      newBoard[move.from[0]][move.from[1]] = null;

      if (move.captured) {
        newBoard[move.captured[0]][move.captured[1]] = null;
      }

      const nextMoveCount = prev.moveCount + 1;
      const nextMovesUntilShift = prev.movesUntilShift - 1;

      return {
        ...prev,
        board: newBoard,
        turn: prev.turn === 'player' ? 'enemy' : 'player',
        moveCount: nextMoveCount,
        movesUntilShift: nextMovesUntilShift <= 0 ? INITIAL_MOVES_UNTIL_SHIFT : nextMovesUntilShift,
        lastMove: { from: move.from, to: move.to }
      };
    });

    setSelectedSquare(null);
    setValidMoves([]);

    if (game.movesUntilShift === 1) {
      setTimeout(shiftBoard, 500);
    }
  };

  // AI Turn
  useEffect(() => {
    if (game.turn === 'enemy' && !game.gameOver) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const allMoves: Move[] = [];
        for (let r = 0; r < BOARD_SIZE; r++) {
          for (let c = 0; c < BOARD_SIZE; c++) {
            const piece = game.board[r][c];
            if (piece && piece.color === 'enemy') {
              allMoves.push(...getValidMoves(r, c, game.board));
            }
          }
        }

        if (allMoves.length > 0) {
          // Priority: Jumps > Moving Forward
          const jumps = allMoves.filter(m => m.captured);
          const move = jumps.length > 0 
            ? jumps[Math.floor(Math.random() * jumps.length)] 
            : allMoves[Math.floor(Math.random() * allMoves.length)];
          executeMove(move);
        } else {
          setGame(prev => ({ ...prev, turn: 'player' }));
        }
        setIsAiThinking(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [game.turn, game.gameOver, shiftBoard]);

  const resetGame = () => {
    setGame({
      board: getInitialBoard(),
      turn: 'player',
      moveCount: 0,
      movesUntilShift: INITIAL_MOVES_UNTIL_SHIFT,
      nextPieces: ['pawn', 'pawn', 'pawn', 'king', 'pawn'],
      gameOver: false,
      winner: null,
      lastMove: null,
    });
    setSelectedSquare(null);
    setValidMoves([]);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans flex flex-col items-center justify-center p-4 md:p-8">
      {/* Header */}
      <div className="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
        <div className="flex flex-col">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
            CONVEYOR CHECKERS
          </h1>
          <p className="text-neutral-500 font-medium flex items-center gap-2 mt-1">
            <ShieldAlert size={16} className="text-emerald-500" />
            Protect the Emerald pieces. The conveyor shifts DOWN.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-neutral-900/50 border border-neutral-800 px-4 py-2 rounded-xl flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Next Shift</span>
              <div className="flex gap-1">
                {[...Array(INITIAL_MOVES_UNTIL_SHIFT)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 w-6 rounded-full transition-all duration-500 ${
                      i < INITIAL_MOVES_UNTIL_SHIFT - game.movesUntilShift 
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' 
                        : 'bg-neutral-800'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="h-8 w-px bg-neutral-800 mx-1" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Moves</span>
              <span className="text-xl font-mono font-bold text-emerald-400 leading-none">{game.moveCount}</span>
            </div>
          </div>
          
          <button 
            onClick={resetGame}
            className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl hover:bg-neutral-800 hover:border-neutral-700 transition-all active:scale-95 group"
          >
            <RotateCcw size={20} className="group-hover:rotate-[-45deg] transition-transform text-emerald-400" />
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">
        {/* Main Board Area */}
        <div className="relative group">
          <div className="absolute -inset-4 border-2 border-dashed border-neutral-800/50 rounded-[2rem] pointer-events-none overflow-hidden">
             <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(16,185,129,0.05)_50%,transparent_100%)] animate-pulse" />
          </div>

          <div className="bg-neutral-900 p-2 rounded-2xl shadow-2xl border border-neutral-800 overflow-hidden">
            <div className="grid grid-cols-8 grid-rows-8 aspect-square w-full max-w-[600px] mx-auto relative">
              {game.board.map((row, r) => (
                row.map((piece, c) => {
                  const isDark = (r + c) % 2 === 0;
                  const isSelected = selectedSquare?.[0] === r && selectedSquare?.[1] === c;
                  const isValidMove = validMoves.some(m => m.to[0] === r && m.to[1] === c);
                  const isLastMove = game.lastMove && ((game.lastMove.from[0] === r && game.lastMove.from[1] === c) || (game.lastMove.to[0] === r && game.lastMove.to[1] === c));

                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleSquareClick(r, c)}
                      className={`
                        relative flex items-center justify-center cursor-pointer transition-all duration-200
                        ${isDark ? 'bg-neutral-800/80' : 'bg-neutral-900'}
                        ${isSelected ? 'ring-4 ring-inset ring-emerald-500 z-10' : ''}
                        ${isLastMove ? 'bg-emerald-500/10' : ''}
                        hover:brightness-125
                      `}
                    >
                      {isValidMove && (
                        <div className="absolute w-4 h-4 rounded-full bg-emerald-500/40 animate-pulse" />
                      )}

                      <AnimatePresence mode="popLayout">
                        {piece && (
                          <motion.div
                            key={piece.id}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            className={`
                              w-4/5 h-4/5 rounded-full shadow-xl flex items-center justify-center border-4
                              ${piece.color === 'player' 
                                ? 'bg-emerald-600 border-emerald-400 text-emerald-100' 
                                : 'bg-rose-600 border-rose-400 text-rose-100'}
                            `}
                          >
                            {piece.type === 'king' && <Flame size={24} className="animate-pulse" />}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {r === 0 && (
                        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                      )}
                    </div>
                  );
                })
              ))}

              <AnimatePresence>
                {game.gameOver && (
                  <motion.div 
                    initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                    animate={{ opacity: 1, backdropFilter: 'blur(8px)' }}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 rounded-lg"
                  >
                    <motion.div
                      initial={{ scale: 0.8, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      className="bg-neutral-900 border border-neutral-800 p-8 rounded-3xl shadow-2xl text-center max-w-xs"
                    >
                      {game.winner === 'player' ? (
                        <>
                          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trophy size={40} className="text-emerald-400" />
                          </div>
                          <h2 className="text-3xl font-black mb-2">VICTORY</h2>
                          <p className="text-neutral-400 mb-6">The Emerald army has conquered the conveyor.</p>
                        </>
                      ) : (
                        <>
                          <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Skull size={40} className="text-rose-400" />
                          </div>
                          <h2 className="text-3xl font-black mb-2">DEFEAT</h2>
                          <p className="text-neutral-400 mb-6">Your pieces fell into the abyss.</p>
                        </>
                      )}
                      <button 
                        onClick={resetGame}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                      >
                        <RotateCcw size={18} />
                        RETRY
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          <div className="flex justify-between mt-4 px-4">
            <div className="flex items-center gap-2 text-rose-500/50 animate-bounce">
              <ArrowDown size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">ABYSS FLOW</span>
              <ArrowDown size={16} />
            </div>
            <div className="flex items-center gap-2 text-rose-500/50 animate-bounce">
              <ArrowDown size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">ABYSS FLOW</span>
              <ArrowDown size={16} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
            <h3 className="text-xs font-black text-neutral-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <ChevronRight size={14} className="text-rose-500" />
              Incoming Enemies
            </h3>
            <div className="flex flex-col gap-3">
              {game.nextPieces.map((type, i) => (
                <motion.div 
                  key={i}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`
                    flex items-center justify-between p-3 rounded-xl border
                    ${i === 0 ? 'bg-rose-500/10 border-rose-500/30 ring-1 ring-rose-500/20' : 'bg-neutral-800/30 border-neutral-800'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 ${i === 0 ? 'bg-rose-600 border-rose-400' : 'bg-neutral-700 border-neutral-600'}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${i === 0 ? 'text-rose-100' : 'text-neutral-500'}`}>
                      {type}
                    </span>
                  </div>
                  {i === 0 && <span className="text-[10px] font-black bg-rose-500 text-white px-2 py-0.5 rounded-full">NEXT</span>}
                </motion.div>
              ))}
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
            <h3 className="text-xs font-black text-neutral-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <Clock size={14} className="text-emerald-500" />
              Battle Log
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-400">Turn</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${game.turn === 'player' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`} />
                  <span className="text-sm font-bold uppercase">{game.turn === 'player' ? 'Your Move' : 'AI Thinking...'}</span>
                </div>
              </div>
              <div className="h-px bg-neutral-800" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-400">Emeralds Left</span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  {game.board.flat().filter(p => p?.color === 'player').length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-rose-950/10 border border-rose-500/20 rounded-2xl p-5">
            <p className="text-xs text-rose-300/70 leading-relaxed">
              <strong className="text-rose-300 block mb-1">WARNING</strong>
              The conveyor moves DOWN. Pieces on the bottom row fall into the abyss. Reach the top row to promote your pieces to Kings!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
