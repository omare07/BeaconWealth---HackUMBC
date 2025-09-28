import React from 'react';
import { clsx } from 'clsx';

interface NeonBorderProps {
  children: React.ReactNode;
  color?: 'green' | 'blue' | 'purple' | 'pink' | 'yellow' | 'aqua';
  intensity?: 'low' | 'medium' | 'high';
  animated?: boolean;
  className?: string;
  borderWidth?: 'thin' | 'medium' | 'thick';
  rounded?: boolean;
}

const colorClasses = {
  green: {
    border: 'border-aqua-light',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua-lg',
  },
  blue: {
    border: 'border-aqua-muted',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua',
  },
  purple: {
    border: 'border-aqua-dark',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua',
  },
  pink: {
    border: 'border-coral-accent',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua',
  },
  yellow: {
    border: 'border-coral-accent',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua',
  },
  aqua: {
    border: 'border-aqua-light',
    shadow: 'shadow-aqua',
    shadowLg: 'shadow-aqua-lg',
    glow: 'hover:shadow-aqua-lg',
  },
};

export function NeonBorder({
  children,
  color = 'green',
  intensity = 'medium',
  animated = false,
  className = '',
  borderWidth = 'medium',
  rounded = false,
}: NeonBorderProps) {
  const colorConfig = colorClasses[color];

  const borderWidthClasses = {
    thin: 'border',
    medium: 'border-2',
    thick: 'border-4',
  };

  const intensityClasses = {
    low: colorConfig.shadow,
    medium: colorConfig.shadow,
    high: colorConfig.shadowLg,
  };

  return (
    <div
      className={clsx(
        'relative',
        borderWidthClasses[borderWidth],
        colorConfig.border,
        intensityClasses[intensity],
        colorConfig.glow,
        'transition-all duration-300',
        {
          'animate-border-flow': animated,
          'rounded-lg': rounded,
        },
        className
      )}
    >
      {children}
      
      {/* Animated border flow effect */}
      {animated && (
        <div
          className={clsx(
            'absolute inset-0 opacity-50 pointer-events-none',
            borderWidthClasses[borderWidth],
            colorConfig.border,
            'animate-border-flow',
            {
              'rounded-lg': rounded,
            }
          )}
          style={{
            background: `linear-gradient(45deg, transparent, currentColor, transparent)`,
            backgroundSize: '200% 200%',
            animation: 'border-flow 3s linear infinite',
          }}
        />
      )}
    </div>
  );
}

// Preset neon border components
export function NeonCard({ 
  children, 
  className = '', 
  ...props 
}: Omit<NeonBorderProps, 'children'> & { children: React.ReactNode; className?: string }) {
  return (
    <NeonBorder
      {...props}
      className={clsx('p-6 bg-retro-gray', className)}
      rounded
    >
      {children}
    </NeonBorder>
  );
}

export function NeonButton({ 
  children, 
  onClick,
  className = '', 
  ...props 
}: Omit<NeonBorderProps, 'children'> & { 
  children: React.ReactNode; 
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button onClick={onClick} className="group">
      <NeonBorder
        {...props}
        className={clsx(
          'px-6 py-3 bg-transparent cursor-pointer transition-all duration-300',
          'group-hover:bg-opacity-10 group-active:scale-95',
          className
        )}
        rounded
        animated
      >
        {children}
      </NeonBorder>
    </button>
  );
}

export function NeonHighlight({ 
  children, 
  className = '', 
  ...props 
}: Omit<NeonBorderProps, 'children' | 'borderWidth'> & { 
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <NeonBorder
      {...props}
      borderWidth="thin"
      className={clsx('px-2 py-1 bg-retro-dark bg-opacity-50', className)}
      rounded
    >
      {children}
    </NeonBorder>
  );
}