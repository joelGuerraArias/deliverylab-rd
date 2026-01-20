import React, { useState, useEffect, useCallback } from 'react';
import { useInterval } from '../hooks/useInterval';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 200;

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Cell = 'empty' | 'wall' | 'dot' | 'powerPellet' | 'ghost' | 'pacman';

interface Position {
  x: number;
  y: number;
}

interface Ghost {
  position: Position;
  direction: Direction;
  color: string;
}

const INITIAL_MAZE = [
  "WWWWWWWWWWWWWWWWWWWW",
  "W......W.....W.....W",
  "WOWWW..WWWW..W.WWW.W",
  "W.................WW",
  "W.WWW.WW.WWWW.W...W",
  "W.....W....W...W..W",
  "WWWW..WWW..W.WWWW.W",
  "W..W...............W",
  "W..W.WW.WWWWW.WW..W",
  "W.....W.....W.....W",
  "W.WW..W..W..W..WW.W",
  "W..W.....W.....W..W",
  "WW.WWWWW.W.WWWWW.WW",
  "W.................W",
  "W.WW.WWW.O.WWW.WW.W",
  "W....W.......W....W",
  "WWWW.W.WWWWW.W.WWWW",
  "W.................W",
  "W.WWWWWWWWWWWWWWW.W",
  "WWWWWWWWWWWWWWWWWWWW"
];

export const Pacman: React.FC = () => {
  const [maze, setMaze] = useState<Cell[][]>([]);
  const [pacman, setPacman] = useState<Position>({ x: 1, y: 1 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPowerMode, setIsPowerMode] = useState(false);

  // Initialize maze
  useEffect(() => {
    const initialMaze: Cell[][] = INITIAL_MAZE.map(row => 
      row.split('').map(cell => {
        switch(cell) {
          case 'W': return 'wall';
          case 'O': return 'powerPellet';
          default: return 'dot';
        }
      })
    );

    setMaze(initialMaze);
    
    // Initialize ghosts
    const initialGhosts: Ghost[] = [
      { position: { x: 18, y: 1 }, direction: 'LEFT', color: 'red' },
      { position: { x: 1, y: 18 }, direction: 'RIGHT', color: 'pink' },
      { position: { x: 18, y: 18 }, direction: 'LEFT', color: 'cyan' },
      { position: { x: 9, y: 9 }, direction: 'UP', color: 'orange' }
    ];
    
    setGhosts(initialGhosts);
  }, []);

  const checkCollision = useCallback((pos: Position): boolean => {
    if (pos.x < 0 || pos.x >= GRID_SIZE || pos.y < 0 || pos.y >= GRID_SIZE) return true;
    return maze[pos.y]?.[pos.x] === 'wall';
  }, [maze]);

  const moveGhosts = useCallback(() => {
    setGhosts(prevGhosts => 
      prevGhosts.map(ghost => {
        const possibleDirections: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
        let newPosition = { ...ghost.position };
        let newDirection = ghost.direction;

        // Randomly change direction or when hitting a wall
        if (Math.random() < 0.2) {
          newDirection = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
        }

        switch(newDirection) {
          case 'UP': newPosition.y--; break;
          case 'DOWN': newPosition.y++; break;
          case 'LEFT': newPosition.x--; break;
          case 'RIGHT': newPosition.x++; break;
        }

        if (checkCollision(newPosition)) {
          return ghost;
        }

        return {
          ...ghost,
          position: newPosition,
          direction: newDirection
        };
      })
    );
  }, [checkCollision]);

  const movePacman = useCallback(() => {
    if (gameOver || isPaused) return;

    let newPosition = { ...pacman };

    switch(direction) {
      case 'UP': newPosition.y--; break;
      case 'DOWN': newPosition.y++; break;
      case 'LEFT': newPosition.x--; break;
      case 'RIGHT': newPosition.x++; break;
    }

    if (!checkCollision(newPosition)) {
      setPacman(newPosition);

      // Collect dots
      if (maze[newPosition.y][newPosition.x] === 'dot') {
        const newMaze = [...maze];
        newMaze[newPosition.y][newPosition.x] = 'empty';
        setMaze(newMaze);
        setScore(prev => prev + 10);
      }

      // Collect power pellets
      if (maze[newPosition.y][newPosition.x] === 'powerPellet') {
        const newMaze = [...maze];
        newMaze[newPosition.y][newPosition.x] = 'empty';
        setMaze(newMaze);
        setScore(prev => prev + 50);
        setIsPowerMode(true);
        setTimeout(() => setIsPowerMode(false), 10000);
      }

      // Check ghost collision
      ghosts.forEach(ghost => {
        if (ghost.position.x === newPosition.x && ghost.position.y === newPosition.y) {
          if (isPowerMode) {
            setScore(prev => prev + 200);
            setGhosts(prev => prev.filter(g => g !== ghost));
          } else {
            setGameOver(true);
          }
        }
      });
    }
  }, [pacman, direction, maze, ghosts, gameOver, isPaused, checkCollision, isPowerMode]);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (gameOver) return;

      switch(event.key) {
        case 'ArrowUp':
          setDirection('UP');
          break;
        case 'ArrowDown':
          setDirection('DOWN');
          break;
        case 'ArrowLeft':
          setDirection('LEFT');
          break;
        case 'ArrowRight':
          setDirection('RIGHT');
          break;
        case 'p':
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameOver]);

  useInterval(() => {
    if (!gameOver && !isPaused) {
      movePacman();
      moveGhosts();
    }
  }, INITIAL_SPEED);

  const resetGame = () => {
    const initialMaze: Cell[][] = INITIAL_MAZE.map(row => 
      row.split('').map(cell => {
        switch(cell) {
          case 'W': return 'wall';
          case 'O': return 'powerPellet';
          default: return 'dot';
        }
      })
    );

    setMaze(initialMaze);
    setPacman({ x: 1, y: 1 });
    setDirection('RIGHT');
    setGhosts([
      { position: { x: 18, y: 1 }, direction: 'LEFT', color: 'red' },
      { position: { x: 1, y: 18 }, direction: 'RIGHT', color: 'pink' },
      { position: { x: 18, y: 18 }, direction: 'LEFT', color: 'cyan' },
      { position: { x: 9, y: 9 }, direction: 'UP', color: 'orange' }
    ]);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setIsPowerMode(false);
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="mb-4 flex justify-between w-full max-w-[400px]">
        <div className="text-arcade-primary font-press-start">Score: {score}</div>
        <button
          onClick={() => setIsPaused(p => !p)}
          className="px-3 py-1 bg-arcade-primary/50 rounded hover:bg-arcade-primary/70 transition-colors font-press-start"
        >
          {isPaused ? 'RESUME' : 'PAUSE'}
        </button>
      </div>

      <div className="relative bg-black border-2 border-arcade-primary/50 rounded-lg overflow-hidden">
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
            <div className="text-center">
              <h3 className="text-xl mb-4 text-arcade-primary font-press-start">
                {gameOver ? 'GAME OVER!' : 'PAUSED'}
              </h3>
              {gameOver && (
                <>
                  <p className="text-arcade-primary mb-4 font-press-start">Final Score: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-4 py-2 bg-arcade-primary/50 rounded hover:bg-arcade-primary/70 transition-colors font-press-start"
                  >
                    PLAY AGAIN
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        <div
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          }}
        >
          {maze.map((row, y) =>
            row.map((cell, x) => (
              <div
                key={`${x}-${y}`}
                className={`
                  w-5 h-5 flex items-center justify-center
                  ${cell === 'wall' ? 'bg-arcade-primary/50' : 'bg-black'}
                `}
              >
                {cell === 'dot' && (
                  <div className="w-1 h-1 rounded-full bg-arcade-primary/80" />
                )}
                {cell === 'powerPellet' && (
                  <div className="w-3 h-3 rounded-full bg-arcade-primary animate-pulse" />
                )}
                {pacman.x === x && pacman.y === y && (
                  <div className="w-4 h-4 rounded-full bg-arcade-yellow" />
                )}
                {ghosts.map((ghost, index) =>
                  ghost.position.x === x && ghost.position.y === y ? (
                    <div
                      key={index}
                      className={`w-4 h-4 rounded-tr-full rounded-tl-full`}
                      style={{ backgroundColor: isPowerMode ? '#0000FF' : ghost.color }}
                    />
                  ) : null
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 text-sm text-arcade-primary/80 font-press-start">
        <p>Controls:</p>
        <ul className="list-disc list-inside">
          <li>Arrow Keys: Move Pacman</li>
          <li>P: Pause Game</li>
        </ul>
      </div>
    </div>
  );
};