import React, { useState, useEffect, useCallback } from 'react';
import { useInterval } from '../hooks/useInterval';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const INITIAL_SPEED = 800;

const TETROMINOS = {
  I: { shape: [[1, 1, 1, 1]], color: 'cyan' },
  J: { shape: [[1, 0, 0], [1, 1, 1]], color: 'blue' },
  L: { shape: [[0, 0, 1], [1, 1, 1]], color: 'orange' },
  O: { shape: [[1, 1], [1, 1]], color: 'yellow' },
  S: { shape: [[0, 1, 1], [1, 1, 0]], color: 'green' },
  T: { shape: [[0, 1, 0], [1, 1, 1]], color: 'purple' },
  Z: { shape: [[1, 1, 0], [0, 1, 1]], color: 'red' }
};

export const Tetris: React.FC = () => {
  const [board, setBoard] = useState<(string | null)[][]>(createEmptyBoard());
  const [currentPiece, setCurrentPiece] = useState(getRandomPiece());
  const [position, setPosition] = useState({ x: 4, y: 0 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);

  function createEmptyBoard() {
    return Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null)
    );
  }

  function getRandomPiece() {
    const pieces = Object.keys(TETROMINOS);
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    return {
      shape: TETROMINOS[randomPiece as keyof typeof TETROMINOS].shape,
      color: TETROMINOS[randomPiece as keyof typeof TETROMINOS].color
    };
  }

  const checkCollision = useCallback((newX: number, newY: number, piece = currentPiece.shape) => {
    return piece.some((row, dy) =>
      row.some((cell, dx) => {
        if (cell) {
          const boardX = newX + dx;
          const boardY = newY + dy;
          return (
            boardX < 0 ||
            boardX >= BOARD_WIDTH ||
            boardY >= BOARD_HEIGHT ||
            (boardY >= 0 && board[boardY][boardX])
          );
        }
        return false;
      })
    );
  }, [board, currentPiece]);

  const rotatePiece = useCallback(() => {
    const rotated = currentPiece.shape[0].map((_, i) =>
      currentPiece.shape.map(row => row[i]).reverse()
    );
    if (!checkCollision(position.x, position.y, rotated)) {
      setCurrentPiece({ ...currentPiece, shape: rotated });
    }
  }, [currentPiece, position, checkCollision]);

  const moveHorizontally = useCallback((delta: number) => {
    if (!checkCollision(position.x + delta, position.y)) {
      setPosition(prev => ({ ...prev, x: prev.x + delta }));
    }
  }, [position, checkCollision]);

  const moveDown = useCallback(() => {
    if (!checkCollision(position.x, position.y + 1)) {
      setPosition(prev => ({ ...prev, y: prev.y + 1 }));
      return true;
    }
    return false;
  }, [position, checkCollision]);

  const hardDrop = useCallback(() => {
    let newY = position.y;
    while (!checkCollision(position.x, newY + 1)) {
      newY++;
    }
    setPosition(prev => ({ ...prev, y: newY }));
    return false;
  }, [position, checkCollision]);

  const mergePiece = useCallback(() => {
    const newBoard = board.map(row => [...row]);
    currentPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          const boardY = y + position.y;
          const boardX = x + position.x;
          if (boardY >= 0) {
            newBoard[boardY][boardX] = currentPiece.color;
          }
        }
      });
    });
    return newBoard;
  }, [board, currentPiece, position]);

  const clearLines = useCallback((boardToCheck: (string | null)[][]) => {
    let linesCleared = 0;
    const newBoard = boardToCheck.reduce((acc, row) => {
      if (row.every(cell => cell !== null)) {
        linesCleared++;
        acc.unshift(Array(BOARD_WIDTH).fill(null));
      } else {
        acc.push(row);
      }
      return acc;
    }, [] as (string | null)[][]);

    if (linesCleared > 0) {
      // Calculate score based on number of lines cleared and current level
      const linePoints = [0, 100, 300, 500, 800];
      const points = linePoints[linesCleared] * level;
      setScore(prev => prev + points);
      setLines(prev => {
        const newLines = prev + linesCleared;
        // Level up every 10 lines
        if (Math.floor(newLines / 10) > Math.floor(prev / 10)) {
          setLevel(prev => prev + 1);
          setSpeed(prev => Math.max(100, prev - 50)); // Increase speed with each level
        }
        return newLines;
      });
      return newBoard;
    }

    return boardToCheck;
  }, [level]);

  const spawnNewPiece = useCallback(() => {
    const newPiece = getRandomPiece();
    setCurrentPiece(newPiece);
    setPosition({ x: 4, y: 0 });

    if (checkCollision(4, 0, newPiece.shape)) {
      setGameOver(true);
    }
  }, [checkCollision]);

  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (gameOver || isPaused) return;

    switch (event.key) {
      case 'ArrowLeft':
        moveHorizontally(-1);
        break;
      case 'ArrowRight':
        moveHorizontally(1);
        break;
      case 'ArrowDown':
        moveDown();
        break;
      case 'ArrowUp':
        rotatePiece();
        break;
      case ' ':
        hardDrop();
        break;
      case 'p':
        setIsPaused(prev => !prev);
        break;
    }
  }, [gameOver, isPaused, moveHorizontally, moveDown, rotatePiece, hardDrop]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);

  useInterval(() => {
    if (!gameOver && !isPaused) {
      if (!moveDown()) {
        const mergedBoard = mergePiece();
        const clearedBoard = clearLines(mergedBoard);
        setBoard(clearedBoard);
        spawnNewPiece();
      }
    }
  }, speed);

  const resetGame = () => {
    setBoard(createEmptyBoard());
    setCurrentPiece(getRandomPiece());
    setPosition({ x: 4, y: 0 });
    setScore(0);
    setGameOver(false);
    setSpeed(INITIAL_SPEED);
    setLevel(1);
    setLines(0);
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="mb-4 flex justify-between w-full max-w-xs">
        <div className="text-cypher-white">Score: {score}</div>
        <div className="text-cypher-white">Level: {level}</div>
        <button
          onClick={() => setIsPaused(p => !p)}
          className="px-3 py-1 bg-cypher-white/20 rounded hover:bg-cypher-white/30"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <div className="relative bg-black border-2 border-cypher-white/30 rounded-lg overflow-hidden">
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-xl mb-4 text-cypher-white">
                {gameOver ? 'Game Over!' : 'Paused'}
              </h3>
              {gameOver && (
                <>
                  <p className="text-cypher-white mb-4">Final Score: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-4 py-2 bg-cypher-white/20 rounded hover:bg-cypher-white/30"
                  >
                    Play Again
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="grid gap-px bg-cypher-white/10" 
             style={{ 
               gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1.5rem)`,
               gridTemplateRows: `repeat(${BOARD_HEIGHT}, 1.5rem)`
             }}>
          {board.map((row, y) =>
            row.map((cell, x) => {
              const isPieceCell = currentPiece.shape.some((row, dy) =>
                row.some((value, dx) =>
                  value && y === position.y + dy && x === position.x + dx
                )
              );

              return (
                <div
                  key={`${y}-${x}`}
                  className={`w-6 h-6 border border-cypher-white/10 ${
                    cell ? `bg-${cell}-500` : 
                    isPieceCell ? `bg-${currentPiece.color}-500` : 
                    'bg-black'
                  }`}
                />
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 text-sm text-cypher-white/70">
        <p>Controls:</p>
        <ul className="list-disc list-inside">
          <li>Arrow Keys: Move</li>
          <li>Up Arrow: Rotate</li>
          <li>Space: Hard Drop</li>
          <li>P: Pause</li>
        </ul>
      </div>
    </div>
  );
};