import React from 'react';
import { clsx } from 'clsx';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'aqua' | 'teal' | 'coral' | 'cyan' | 'white';
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function LoadingSpinner({
  size = 'md',
  color = 'aqua',
  message,
  fullScreen = false,
  className,
}: LoadingSpinnerProps) {
  const sizeClasses = clsx({
    'w-4 h-4': size === 'sm',
    'w-6 h-6': size === 'md',
    'w-8 h-8': size === 'lg',
    'w-12 h-12': size === 'xl',
  });

  const colorClasses = clsx({
    'border-aqua-light': color === 'aqua',
    'border-aqua-muted': color === 'teal',
    'border-coral-accent': color === 'coral',
    'border-aqua-dark': color === 'cyan',
    'border-white': color === 'white',
  });

  const spinner = (
    <div className={clsx('flex flex-col items-center justify-center space-y-4', className)}>
      <div
        className={clsx(
          'border-2 border-transparent rounded-full animate-spin',
          sizeClasses,
          colorClasses
        )}
        style={{
          borderTopColor: 'currentColor',
          borderRightColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: 'transparent',
        }}
      />
      {message && (
        <div className="text-center">
          <p className="text-sm font-mono text-gray-300 animate-pulse">
            {message}
          </p>
          <div className="flex items-center justify-center space-x-1 mt-2">
            <div className="w-1 h-1 bg-aqua-light rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-1 bg-aqua-light rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-1 bg-aqua-light rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-retro-dark bg-opacity-90 backdrop-blur-sm">
        <div className="retro-card p-8">
          {spinner}
        </div>
      </div>
    );
  }

  return spinner;
}

// Preset loading spinners for common use cases
export function PageLoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="lg" message={message} />
    </div>
  );
}

export function InlineLoadingSpinner() {
  return <LoadingSpinner size="sm" className="inline-flex" />;
}

export function FullScreenLoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return <LoadingSpinner size="xl" message={message} fullScreen />;
}