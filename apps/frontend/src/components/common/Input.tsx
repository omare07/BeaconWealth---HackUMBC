import React from 'react';
import { clsx } from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  neon?: boolean;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  neon = false,
  className,
  ...props
}: InputProps) {
  const inputClasses = clsx(
    'retro-input',
    'w-full px-4 py-2 bg-background-card border-2 border-aqua-dark',
    'text-text-primary placeholder-text-muted font-mono',
    'focus:outline-none focus:border-aqua-light transition-colors duration-300',
    {
      'border-coral-accent focus:border-coral-accent': error,
      'shadow-aqua-sm focus:shadow-aqua': neon,
      'pl-10': leftIcon,
      'pr-10': rightIcon,
    },
    className
  );

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-mono text-text-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">{leftIcon}</span>
          </div>
        )}
        <input className={inputClasses} {...props} />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <span className="text-gray-400">{rightIcon}</span>
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-coral-accent font-mono">{error}</p>
      )}
    </div>
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  neon?: boolean;
}

export function Textarea({
  label,
  error,
  neon = false,
  className,
  ...props
}: TextareaProps) {
  const textareaClasses = clsx(
    'retro-input',
    'w-full px-4 py-2 bg-background-card border-2 border-aqua-dark',
    'text-text-primary placeholder-text-muted font-mono resize-none',
    'focus:outline-none focus:border-aqua-light transition-colors duration-300',
    {
      'border-coral-accent focus:border-coral-accent': error,
      'shadow-aqua-sm focus:shadow-aqua': neon,
    },
    className
  );

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-mono text-text-secondary">
          {label}
        </label>
      )}
      <textarea className={textareaClasses} {...props} />
      {error && (
        <p className="text-sm text-coral-accent font-mono">{error}</p>
      )}
    </div>
  );
}