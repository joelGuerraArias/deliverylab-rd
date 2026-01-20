import React, { useEffect, useRef } from 'react';

export const CypherBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cypher = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%";
    const cypherChars = cypher.split('');
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops: number[] = [];

    for (let i = 0; i < columns; i++) {
      drops[i] = 1;
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(34, 35, 35, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Only use green color for the code rain
      ctx.fillStyle = '#07e5a0';
      ctx.font = `${fontSize}px "Share Tech Mono"`;

      for (let i = 0; i < drops.length; i++) {
        const text = cypherChars[Math.floor(Math.random() * cypherChars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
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
        className="fixed inset-0 z-0 pointer-events-none opacity-50"
      />
      <div className="fixed inset-0 bg-cypher-black"></div>
      <div className="fixed inset-0">
        <div className="absolute w-[500px] h-[500px] top-1/4 -left-48 rounded-full bg-cypher-white/5 blur-3xl animate-pulse-cypher" />
        <div className="absolute w-[300px] h-[300px] top-3/4 right-1/4 rounded-full bg-cypher-white/5 blur-2xl animate-pulse-cypher [animation-delay:1s]" />
        <div className="absolute w-[400px] h-[400px] bottom-1/4 -right-48 rounded-full bg-cypher-white/5 blur-3xl animate-pulse-cypher [animation-delay:2s]" />
      </div>
    </>
  );
};