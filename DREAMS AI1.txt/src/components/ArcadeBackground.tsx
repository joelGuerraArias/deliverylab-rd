import React, { useEffect, useRef } from 'react';

export const ArcadeBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Grid size
    const gridSize = 30;
    const sprites = ['👾', '🎮', '🕹️', '🎲', '🎯'];
    const positions: Array<{x: number; y: number; sprite: string; speed: number}> = [];

    // Initialize floating sprites
    for (let i = 0; i < 20; i++) {
      positions.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        sprite: sprites[Math.floor(Math.random() * sprites.length)],
        speed: 0.5 + Math.random() * 1.5
      });
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = 'rgba(255, 0, 128, 0.1)';
      ctx.lineWidth = 1;

      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw floating sprites
      ctx.font = '20px Arial';
      positions.forEach(pos => {
        pos.y -= pos.speed;
        if (pos.y < -30) {
          pos.y = canvas.height + 30;
          pos.x = Math.random() * canvas.width;
        }
        ctx.fillText(pos.sprite, pos.x, pos.y);
      });
    };

    const interval = setInterval(draw, 33);

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none opacity-70"
      />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,128,0.1),transparent_50%)]" />
      <div className="fixed inset-0">
        <div className="absolute w-[500px] h-[500px] top-1/4 -left-48 rounded-full bg-arcade-primary/5 blur-3xl animate-pulse" />
        <div className="absolute w-[300px] h-[300px] top-3/4 right-1/4 rounded-full bg-arcade-accent/5 blur-2xl animate-pulse [animation-delay:1s]" />
        <div className="absolute w-[400px] h-[400px] bottom-1/4 -right-48 rounded-full bg-arcade-secondary/5 blur-3xl animate-pulse [animation-delay:2s]" />
      </div>
    </>
  );
};