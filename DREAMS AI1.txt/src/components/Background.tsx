import React, { useEffect, useRef } from 'react';

export const Background: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create gradient background with vertical lines
    const drawBackground = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Create gradient background (dark to slightly darker)
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#252422');
      gradient.addColorStop(0.3, '#2a2926');
      gradient.addColorStop(0.7, '#252422');
      gradient.addColorStop(1, '#201f1d');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw subtle vertical lines
      const lineCount = Math.floor(canvas.width / 40);
      
      for (let i = 0; i < lineCount; i++) {
        const x = (i * 40) + Math.random() * 20;
        const height = canvas.height + 100;
        const lineWidth = 0.5 + Math.random() * 0.5;
        
        ctx.beginPath();
        ctx.moveTo(x, -50);
        ctx.lineTo(x, height);
        
        // Create subtle gradient for lines - vertical glow effect
        const lineGradient = ctx.createLinearGradient(0, 0, 0, height);
        
        // Add purple accent occasionally
        if (i % 5 === 0) {
          lineGradient.addColorStop(0, 'rgba(86, 11, 173, 0.1)');
          lineGradient.addColorStop(0.3, 'rgba(86, 11, 173, 0.15)');
          lineGradient.addColorStop(0.5, 'rgba(86, 11, 173, 0.2)');
          lineGradient.addColorStop(0.7, 'rgba(86, 11, 173, 0.15)');
          lineGradient.addColorStop(1, 'rgba(86, 11, 173, 0.1)');
        } else {
          lineGradient.addColorStop(0, 'rgba(204, 197, 185, 0.1)');
          lineGradient.addColorStop(0.3, 'rgba(204, 197, 185, 0.15)');
          lineGradient.addColorStop(0.5, 'rgba(204, 197, 185, 0.2)');
          lineGradient.addColorStop(0.7, 'rgba(204, 197, 185, 0.15)');
          lineGradient.addColorStop(1, 'rgba(204, 197, 185, 0.1)');
        }
        
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      
      // Add some subtle particles
      const particles = [];
      const particleCount = 50;
      
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5,
          opacity: Math.random() * 0.15 + 0.05,
          color: Math.random() > 0.7 ? '#560bad' : '#ccc5b9'
        });
      }
      
      // Draw particles
      particles.forEach(particle => {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${particle.color}${Math.floor(particle.opacity * 255).toString(16).padStart(2, '0')}`;
        ctx.fill();
      });
    };
    
    // Initial draw
    drawBackground();
    
    // Animate subtle movement
    let animationFrameId: number;
    const animate = () => {
      drawBackground();
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
      />
      <div className="fixed inset-0 bg-gradient-to-br from-xai-medium/5 via-xai-medium to-xai-medium/90"></div>
      <div className="fixed inset-0 bg-xai-pattern opacity-1"></div>
      <div className="fixed inset-0">
        <div className="absolute w-[600px] h-[600px] top-1/4 -left-48 rounded-full bg-xai-purple/8 blur-3xl animate-pulse-xai" />
        <div className="absolute w-[400px] h-[400px] top-3/4 right-1/4 rounded-full bg-xai-light/8 blur-2xl animate-pulse-xai [animation-delay:1s]" />
        <div className="absolute w-[500px] h-[500px] bottom-1/4 -right-48 rounded-full bg-xai-purple/10 blur-3xl animate-pulse-xai [animation-delay:2s]" />
      </div>
    </>
  );
};