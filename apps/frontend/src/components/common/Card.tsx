import React from 'react';
import { clsx } from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'neon' | 'glass' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  neon?: boolean;
}

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  neon = false,
  className,
  ...props
}: CardProps) {
  const cardClasses = clsx(
    'card-default',
    'bg-background-card border border-border-primary',
    'transition-all duration-300 rounded-lg',
    {
      // Variants
      'bg-background-card border-border-primary': variant === 'default',
      'bg-background-card border-primary-500 shadow-md hover:shadow-lg hover:border-primary-600': variant === 'neon',
      'bg-background-secondary bg-opacity-80 backdrop-blur-sm border-border-secondary': variant === 'glass',
      'bg-background-card border-border-primary shadow-md hover:shadow-lg': variant === 'elevated',
      
      // Padding
      'p-0': padding === 'none',
      'p-3': padding === 'sm',
      'p-6': padding === 'md',
      'p-8': padding === 'lg',
      
      // Neon effect
      'shadow-md hover:shadow-lg hover:border-primary-500': neon,
    },
    className
  );

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
}

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: React.ReactNode;
  neon?: boolean;
}

export function StatCard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  neon = false,
}: StatCardProps) {
  const changeColor = {
    positive: 'text-success-500',
    negative: 'text-error-500',
    neutral: 'text-text-muted',
  }[changeType];

  return (
    <Card variant={neon ? 'neon' : 'default'} padding="md">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-mono text-text-muted uppercase tracking-wide">
            {title}
          </p>
          <p className="text-2xl font-retro font-bold text-text-primary mt-1">
            {value}
          </p>
          {change && (
            <p className={clsx('text-sm font-mono mt-1', changeColor)}>
              {change}
            </p>
          )}
        </div>
        {icon && (
          <div className="text-primary-500 opacity-80">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}