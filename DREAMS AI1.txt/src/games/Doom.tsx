import React, { useEffect, useRef, useState } from 'react';

const PLAYER_SIZE = 40;
const ENEMY_SIZE = 30;
const BULLET_SIZE = 5;
const ENEMY_SPEED = 2;
const BULLET_SPEED = 8;

interface GameState {
  playerX: number;
  playerY: number;
  mouseX: number;
  mouseY: number;
  enemies: Array<{ x: number; y: number }>;
  bullets: Array<{ x: number; y: number; dx: number; dy: number }>;
  score: number;
  health: number;
  gameOver: boolean;
}

export const Doom: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameStateRef = useRef<GameState>({
    playerX: 0,
    playerY: 0,
    mouseX: 0,
    mouseY: 0,
    enemies: [],
    bullets: [],
    score: 0,
    health: 100,
    gameOver: false
  });
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [gameOver, setGameOver] = useState(false);

  const spawnEnemy = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const side = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
    let x, y;

    switch (side) {
      case 0: // top
        x = Math.random() * canvas.width;
        y = -ENEMY_SIZE;
        break;
      case 1: // right
        x = canvas.width + ENEMY_SIZE;
        y = Math.random() * canvas.height;
        break;
      case 2: // bottom
        x = Math.random() * canvas.width;
        y = canvas.height + ENEMY_SIZE;
        break;
      default: // left
        x = -ENEMY_SIZE;
        y = Math.random() * canvas.height;
        break;
    }

    gameStateRef.current.enemies.push({ x, y });
  };

  const shoot = () => {
    const { playerX, playerY, mouseX, mouseY } = gameStateRef.current;
    const angle = Math.atan2(mouseY - playerY, mouseX - playerX);
    const dx = Math.cos(angle) * BULLET_SPEED;
    const dy = Math.sin(angle) * BULLET_SPEED;
    gameStateRef.current.bullets.push({ x: playerX, y: playerY, dx, dy });
  };

  const handleMouseMove = (e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || gameStateRef.current.gameOver) return;
    
    const rect = canvas.getBoundingClientRect();
    gameStateRef.current.mouseX = e.clientX - rect.left;
    gameStateRef.current.mouseY = e.clientY - rect.top;
    gameStateRef.current.playerX = Math.max(PLAYER_SIZE/2, Math.min(canvas.width - PLAYER_SIZE/2, gameStateRef.current.mouseX));
    gameStateRef.current.playerY = Math.max(PLAYER_SIZE/2, Math.min(canvas.height - PLAYER_SIZE/2, gameStateRef.current.mouseY));
  };

  const handleClick = () => {
    if (!gameStateRef.current.gameOver) {
      shoot();
    }
  };

  const resetGame = () => {
    gameStateRef.current = {
      playerX: canvasRef.current?.width ? canvasRef.current.width / 2 : 0,
      playerY: canvasRef.current?.height ? canvasRef.current.height / 2 : 0,
      mouseX: 0,
      mouseY: 0,
      enemies: [],
      bullets: [],
      score: 0,
      health: 100,
      gameOver: false
    };
    setScore(0);
    setHealth(100);
    setGameOver(false);
  };

  const updateGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = gameStateRef.current;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!state.gameOver) {
      // Update bullets
      state.bullets = state.bullets.filter(bullet => {
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
        return (
          bullet.x >= 0 &&
          bullet.x <= canvas.width &&
          bullet.y >= 0 &&
          bullet.y <= canvas.height
        );
      });

      // Update enemies
      state.enemies = state.enemies.filter(enemy => {
        const dx = state.playerX - enemy.x;
        const dy = state.playerY - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        enemy.x += Math.cos(angle) * ENEMY_SPEED;
        enemy.y += Math.sin(angle) * ENEMY_SPEED;

        // Check collision with player
        if (distance < (PLAYER_SIZE + ENEMY_SIZE) / 2) {
          state.health -= 25;
          setHealth(state.health);
          if (state.health <= 0) {
            state.gameOver = true;
            setGameOver(true);
          }
          return false;
        }

        // Check collision with bullets
        for (const bullet of state.bullets) {
          const bulletDx = bullet.x - enemy.x;
          const bulletDy = bullet.y - enemy.y;
          const bulletDistance = Math.sqrt(bulletDx * bulletDx + bulletDy * bulletDy);
          
          if (bulletDistance < (BULLET_SIZE + ENEMY_SIZE) / 2) {
            state.score += 10;
            setScore(state.score);
            return false;
          }
        }

        return true;
      });
    }

    // Draw player
    ctx.fillStyle = '#07e5a0';
    ctx.beginPath();
    ctx.arc(state.playerX, state.playerY, PLAYER_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw enemies
    ctx.fillStyle = '#ff0000';
    state.enemies.forEach(enemy => {
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, ENEMY_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw bullets
    ctx.fillStyle = '#f0f6f0';
    state.bullets.forEach(bullet => {
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, BULLET_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Request next frame
    requestAnimationFrame(updateGame);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 800;
    canvas.height = 600;

    // Initialize player position
    gameStateRef.current.playerX = canvas.width / 2;
    gameStateRef.current.playerY = canvas.height / 2;

    // Set up event listeners
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    // Start game loop
    updateGame();

    // Spawn enemies periodically
    const spawnInterval = setInterval(spawnEnemy, 1000);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      clearInterval(spawnInterval);
    };
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex justify-between w-full max-w-[800px]">
        <div className="text-cypher-green">Score: {score}</div>
        <div className="text-cypher-green">Health: {health}</div>
      </div>
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="border-2 border-cypher-green/50 rounded-lg"
          style={{ cursor: 'crosshair' }}
        />
        
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-xl mb-4 text-cypher-green">Game Over!</h3>
              <p className="text-cypher-green mb-4">Final Score: {score}</p>
              <button
                onClick={resetGame}
                className="px-4 py-2 bg-cypher-green/50 rounded hover:bg-cypher-green/70"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-cypher-green/80">
        <p>Controls:</p>
        <ul className="list-disc list-inside">
          <li>Mouse Movement: Aim and Move</li>
          <li>Click: Shoot</li>
        </ul>
      </div>
    </div>
  );
};