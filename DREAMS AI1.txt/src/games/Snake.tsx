import React, { useState, useEffect, useCallback } from 'react';
import { useInterval } from '../hooks/useInterval';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREASE = 5;
const INITIAL_SNAKE = [
  { x: 8, y: 8 },
  { x: 8, y: 9 },
];

interface Position {
  x: number;
  y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export const Snake: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [isPaused, setIsPaused] = useState(false);

  const createFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    
    // Ensure food doesn't spawn on snake
    return snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)
      ? createFood()
      : newFood;
  }, [snake]);

  const checkCollision = (head: Position): boolean => {
    // Wall collision
    if (
      head.x < 0 ||
      head.x >= GRID_SIZE ||
      head.y < 0 ||
      head.y >= GRID_SIZE
    ) {
      return true;
    }

    // Self collision (skip the last segment as it will be removed)
    return snake.slice(0, -1).some(
      segment => segment.x === head.x && segment.y === head.y
    );
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    const newSnake = [...snake];
    const head = { ...newSnake[0] };

    switch (direction) {
      case 'UP':
        head.y -= 1;
        break;
      case 'DOWN':
        head.y += 1;
        break;
      case 'LEFT':
        head.x -= 1;
        break;
      case 'RIGHT':
        head.x += 1;
        break;
    }

    if (checkCollision(head)) {
      setIsGameOver(true);
      return;
    }

    newSnake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      setScore(prev => prev + 10);
      setFood(createFood());
      setSpeed(prev => Math.max(prev - SPEED_INCREASE, 50));
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, direction, food, isGameOver, isPaused, createFood]);

  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (isGameOver) return;

    switch (event.key) {
      case 'ArrowUp':
        if (direction !== 'DOWN') setDirection('UP');
        break;
      case 'ArrowDown':
        if (direction !== 'UP') setDirection('DOWN');
        break;
      case 'ArrowLeft':
        if (direction !== 'RIGHT') setDirection('LEFT');
        break;
      case 'ArrowRight':
        if (direction !== 'LEFT') setDirection('RIGHT');
        break;
      case 'p':
        setIsPaused(prev => !prev);
        break;
    }
  }, [direction, isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useInterval(moveSnake, speed);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(createFood());
    setDirection('UP');
    setIsGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setIsPaused(false);
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="mb-4 flex justify-between w-full max-w-[400px]">
        <div className="text-cypher-white">Score: {score}</div>
        <button
          onClick={() => setIsPaused(p => !p)}
          className="px-3 py-1 bg-cypher-white/20 rounded hover:bg-cypher-white/30"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <div className="relative bg-black border-2 border-cypher-white/30 rounded-lg overflow-hidden">
        {(isGameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
            <div className="text-center">
              <h3 className="text-xl mb-4 text-cypher-white">
                {isGameOver ? 'Game Over!' : 'Paused'}
              </h3>
              {isGameOver && (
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

        <div
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
            position: 'relative',
          }}
          className="bg-black"
        >
          {/* Food */}
          <div
            style={{
              width: CELL_SIZE - 2,
              height: CELL_SIZE - 2,
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
              position: 'absolute',
            }}
            className="bg-red-500 rounded-full animate-pulse"
          />

          {/* Snake */}
          {snake.map((segment, index) => (
            <div
              key={index}
              style={{
                width: CELL_SIZE - 2,
                height: CELL_SIZE - 2,
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
                position: 'absolute',
              }}
              className={`${
                index === 0
                  ? 'bg-cypher-white rounded-lg'
                  : 'bg-cypher-white/70 rounded-sm'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 text-sm text-cypher-white/70">
        <p>Controls:</p>
        <ul className="list-disc list-inside">
          <li>Arrow Keys: Move Snake</li>
          <li>P: Pause Game</li>
        </ul>
      </div>
    </div>
  );
};