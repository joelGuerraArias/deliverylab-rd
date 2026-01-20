import React, { useEffect, useRef } from 'react';

export const DesertBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      symbol: string;
    }> = [];

    const duneSymbols = ['⊗', '◈', '◇', '⬡', '⬢'];

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 12 + 8,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: Math.random() * 0.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        symbol: duneSymbols[Math.floor(Math.random() * duneSymbols.length)]
      });
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(26, 15, 15, 0.1)'; // Desert night background
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = '12px "Cinzel"';
      particles.forEach(particle => {
        ctx.fillStyle = `rgba(218, 165, 32, ${particle.opacity})`; // Spice gold color
        ctx.fillText(particle.symbol, particle.x, particle.y);

        particle.y += particle.speedY;
        particle.x += particle.speedX;

        if (particle.y > canvas.height) {
          particle.y = 0;
          particle.x = Math.random() * canvas.width;
        }
        if (particle.x < 0 || particle.x > canvas.width) {
          particle.speedX *= -1;
        }
      });

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ opacity: 0.3 }}
      />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(218,165,32,0.1),transparent_50%)]" />
      <div className="fixed inset-0 bg-sand-pattern opacity-5" />
      <div className="fixed inset-0">
        <div className="absolute w-[500px] h-[500px] top-1/4 -left-48 rounded-full bg-spice-orange/5 blur-3xl animate-desert-wind" />
        <div className="absolute w-[300px] h-[300px] top-3/4 right-1/4 rounded-full bg-spice-gold/5 blur-2xl animate-desert-wind [animation-delay:1s]" />
        <div className="absolute w-[400px] h-[400px] bottom-1/4 -right-48 rounded-full bg-desert-night/5 blur-3xl animate-desert-wind [animation-delay:2s]" />
      </div>
    </>
  );
};