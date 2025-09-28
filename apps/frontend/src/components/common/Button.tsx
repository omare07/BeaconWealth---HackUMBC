import React from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 
    | 'primary'           // Primary blue, main CTAs
    | 'secondary'         // Gray outline, secondary actions
    | 'premium'           // Gold gradient, premium features
    | 'success'           // Green, positive actions
    | 'outline-primary'   // Blue outline
    | 'outline-premium'   // Gold outline
    | 'ghost'             // Transparent, subtle
    | 'link'              // Text-only, no background
    | 'financial'         // Monospace, data-focused
    | 'danger';           // Red, destructive actions
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  elevated?: boolean;      // Adds subtle shadow
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  elevated = false,
  rounded = 'md',
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = clsx(
    'inline-flex items-center justify-center font-medium',
    'transition-elegant focus-ring',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'relative overflow-hidden',
    {
      'w-full': fullWidth,
      'cursor-not-allowed': disabled || loading,
      'shadow-md hover:shadow-lg': elevated,
    }
  );

  const sizeClasses = clsx({
    'px-2 py-1 text-xs': size === 'xs',
    'px-3 py-1.5 text-sm': size === 'sm',
    'px-4 py-2 text-base': size === 'md',
    'px-6 py-3 text-lg': size === 'lg',
    'px-8 py-4 text-xl': size === 'xl',
    'px-12 py-6 text-2xl': size === 'hero',
  });

  const roundedClasses = clsx({
    'rounded-sm': rounded === 'sm',
    'rounded-md': rounded === 'md',
    'rounded-lg': rounded === 'lg',
    'rounded-full': rounded === 'full',
  });

  const variantClasses = clsx({
    // Primary - Main CTAs
    'btn-primary': variant === 'primary',
    
    // Secondary - Gray outline
    'btn-secondary': variant === 'secondary',
    
    // Premium - Gold gradient
    'btn-premium': variant === 'premium',
    
    // Success - Green
    'bg-success-500 text-white border border-success-500 hover:bg-success-600 hover:border-success-600 hover-lift':
      variant === 'success',
    
    // Outline Primary - Blue outline
    'btn-outline-primary': variant === 'outline-primary',
    
    // Outline Premium - Gold outline
    'bg-transparent text-gold-500 border border-gold-500 hover:bg-gold-500 hover:text-navy-900 hover-lift':
      variant === 'outline-premium',
    
    // Ghost - Transparent, subtle
    'bg-transparent text-text-secondary border border-transparent hover:bg-background-secondary hover:text-text-primary':
      variant === 'ghost',
    
    // Link - Text-only
    'bg-transparent text-text-accent border-none hover:text-primary-600 underline-offset-4 hover:underline p-0':
      variant === 'link',
    
    // Financial - Monospace, data-focused
    'btn-financial': variant === 'financial',
    
    // Danger - Red, destructive
    'bg-error-500 text-white border border-error-500 hover:bg-error-600 hover:border-error-600 hover-lift':
      variant === 'danger',
  });

  return (
    <button
      className={clsx(baseClasses, sizeClasses, roundedClasses, variantClasses, className)}
      disabled={disabled || loading}
      {...props}
    >
      {/* Loading spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="spinner w-4 h-4" />
        </div>
      )}
      
      {/* Content */}
      <span className={clsx(
        'flex items-center justify-center space-x-2',
        loading && 'opacity-0'
      )}>
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children && <span>{children}</span>}
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </span>
    </button>
  );
}

// Professional button presets for common use cases
export function PrimaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="primary" elevated {...props} />;
}

export function SecondaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="secondary" {...props} />;
}

export function PremiumButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="premium" elevated {...props} />;
}

export function OutlineButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="outline-primary" {...props} />;
}

export function GhostButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="ghost" {...props} />;
}

export function LinkButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="link" {...props} />;
}

export function FinancialButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="financial" {...props} />;
}

export function SuccessButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="success" elevated {...props} />;
}

export function DangerButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="danger" elevated {...props} />;
}

// Hero CTA button for landing pages
export function HeroCTAButton(props: Omit<ButtonProps, 'variant' | 'size' | 'elevated'>) {
  return (
    <Button 
      variant="primary" 
      size="hero" 
      elevated 
      rounded="lg"
      className="font-bold tracking-wide"
      {...props} 
    />
  );
}

// Premium CTA button for pricing pages
export function PremiumCTAButton(props: Omit<ButtonProps, 'variant' | 'elevated'>) {
  return (
    <Button 
      variant="premium" 
      elevated 
      rounded="lg"
      className="font-semibold"
      {...props} 
    />
  );
}