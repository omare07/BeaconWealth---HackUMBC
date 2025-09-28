import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';

interface GlitchTextProps {
  text: string;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
  trigger?: 'hover' | 'always' | 'interval';
  intervalMs?: number;
  glitchColors?: {
    primary?: string;
    secondary?: string;
  };
}

export function GlitchText({ 
  text, 
  className = "",
  intensity = 'medium',
  trigger = 'hover',
  intervalMs = 3000,
  glitchColors = {
    primary: '#ed9c82',
    secondary: '#7bc4c5'
  }
}: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(trigger === 'always');

  useEffect(() => {
    if (trigger === 'interval') {
      const interval = setInterval(() => {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 500);
      }, intervalMs);

      return () => clearInterval(interval);
    }
  }, [trigger, intervalMs]);

  const intensityClasses = {
    low: 'animate-glitch-slow',
    medium: 'animate-glitch',
    high: 'animate-glitch-fast'
  };

  const handleMouseEnter = () => {
    if (trigger === 'hover') {
      setIsGlitching(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover') {
      setIsGlitching(false);
    }
  };

  return (
    <span
      className={clsx(
        'relative inline-block',
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-text={text}
    >
      <span
        className={clsx(
          'relative z-10',
          isGlitching && intensityClasses[intensity]
        )}
        style={{
          '--glitch-color-1': glitchColors.primary,
          '--glitch-color-2': glitchColors.secondary,
        } as React.CSSProperties}
      >
        {text}
      </span>
      
      {/* Glitch layers */}
      {isGlitching && (
        <>
          <span
            className="absolute top-0 left-0 w-full h-full z-0 animate-glitch-anim opacity-80"
            style={{ 
              color: glitchColors.primary,
              clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)'
            }}
            aria-hidden="true"
          >
            {text}
          </span>
          <span
            className="absolute top-0 left-0 w-full h-full z-0 animate-glitch-anim2 opacity-80"
            style={{ 
              color: glitchColors.secondary,
              clipPath: 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)'
            }}
            aria-hidden="true"
          >
            {text}
          </span>
        </>
      )}
    </span>
  );
}

// Preset glitch text components
export function HeroGlitchText(props: Omit<GlitchTextProps, 'className' | 'intensity'>) {
  return (
    <GlitchText
      {...props}
      className="text-6xl font-retro font-bold text-white"
      intensity="high"
    />
  );
}

export function SubtleGlitchText(props: Omit<GlitchTextProps, 'intensity' | 'trigger'>) {
  return (
    <GlitchText
      {...props}
      intensity="low"
      trigger="interval"
      intervalMs={5000}
    />
  );
}