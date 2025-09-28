import React, { useRef, useEffect, useState } from 'react';

interface MatrixRainProps {
  density?: number;
  speed?: number;
  characters?: string;
  color?: string;
  className?: string;
}

export function MatrixRain({ 
  density = 0.8, 
  speed = 50, 
  characters = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン",
  color = "#87d4d4",
  className = ""
}: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      setDimensions({ width: rect.width, height: rect.height });
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    // Matrix rain variables
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = [];

    // Initialize drops
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * canvas.height;
    }

    let animationId: number;

    const draw = () => {
      // Create fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Set text properties
      ctx.fillStyle = color;
      ctx.font = `${fontSize}px monospace`;
      ctx.textAlign = 'center';

      // Draw characters
      for (let i = 0; i < drops.length; i++) {
        // Random character
        const char = characters[Math.floor(Math.random() * characters.length)];
        
        // Draw character
        ctx.fillText(char, i * fontSize + fontSize / 2, drops[i]);

        // Move drop down
        drops[i] += fontSize;

        // Reset drop if it goes off screen or randomly
        if (drops[i] > canvas.height || Math.random() > density) {
          drops[i] = 0;
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    // Start animation
    const interval = setInterval(draw, 1000 / speed);

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', updateSize);
    };
  }, [density, speed, characters, color]);

  return (
    <canvas 
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none opacity-20 ${className}`}
      style={{ width: '100%', height: '100%' }}
    />
  );
}