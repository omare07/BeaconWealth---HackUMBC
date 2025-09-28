import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';

interface ProfessionalTextProps {
  text: string;
  className?: string;
  variant?: 'gradient' | 'highlight' | 'emphasis' | 'accent';
  animation?: 'none' | 'fade-in' | 'slide-up' | 'scale-in' | 'typing';
  delay?: number;
  duration?: number;
}

export function ProfessionalText({ 
  text, 
  className = "",
  variant = 'gradient',
  animation = 'none',
  delay = 0,
  duration = 1000
}: ProfessionalTextProps) {
  const [isVisible, setIsVisible] = useState(animation === 'none');
  const [displayText, setDisplayText] = useState(animation === 'typing' ? '' : text);

  useEffect(() => {
    if (animation === 'none') return;

    const timer = setTimeout(() => {
      if (animation === 'typing') {
        let currentIndex = 0;
        const typingInterval = setInterval(() => {
          if (currentIndex <= text.length) {
            setDisplayText(text.slice(0, currentIndex));
            currentIndex++;
          } else {
            clearInterval(typingInterval);
          }
        }, 50);
        return () => clearInterval(typingInterval);
      } else {
        setIsVisible(true);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, animation, delay]);

  const variantClasses = {
    gradient: 'bg-gradient-to-r from-primary-500 to-gold-500 bg-clip-text text-transparent',
    highlight: 'text-primary-500 relative',
    emphasis: 'text-text-accent font-semibold',
    accent: 'text-gold-500 font-medium'
  };

  const animationClasses = {
    'none': '',
    'fade-in': isVisible ? 'animate-fade-in' : 'opacity-0',
    'slide-up': isVisible ? 'animate-slide-up' : 'opacity-0 translate-y-4',
    'scale-in': isVisible ? 'animate-scale-in' : 'opacity-0 scale-95',
    'typing': 'font-mono'
  };

  return (
    <span
      className={clsx(
        'transition-all duration-300',
        variantClasses[variant],
        animationClasses[animation],
        className
      )}
      style={{
        animationDuration: `${duration}ms`,
        animationDelay: `${delay}ms`
      }}
    >
      {displayText}
      {animation === 'typing' && displayText.length < text.length && (
        <span className="animate-pulse text-primary-500">|</span>
      )}
      {variant === 'highlight' && (
        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary-500 to-gold-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
      )}
    </span>
  );
}

// Professional text presets
export function BrandText(props: Omit<ProfessionalTextProps, 'variant'>) {
  return (
    <ProfessionalText
      {...props}
      variant="gradient"
      className={clsx('font-bold', props.className)}
    />
  );
}

export function AccentText(props: Omit<ProfessionalTextProps, 'variant'>) {
  return (
    <ProfessionalText
      {...props}
      variant="accent"
      className={clsx('font-medium', props.className)}
    />
  );
}

export function HighlightText(props: Omit<ProfessionalTextProps, 'variant'>) {
  return (
    <ProfessionalText
      {...props}
      variant="highlight"
      className={clsx('group cursor-pointer', props.className)}
    />
  );
}

export function TypewriterText(props: Omit<ProfessionalTextProps, 'animation'>) {
  return (
    <ProfessionalText
      {...props}
      animation="typing"
      className={clsx('font-mono', props.className)}
    />
  );
}

// Professional animated counter component
interface AnimatedCounterProps {
  value: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  decimals?: number;
}

export function AnimatedCounter({
  value,
  duration = 2000,
  delay = 0,
  prefix = '',
  suffix = '',
  className = '',
  decimals = 0
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
      let startTime: number;
      const startValue = 0;
      const endValue = value;

      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = startValue + (endValue - startValue) * easeOutQuart;
        
        setCount(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, duration, delay]);

  return (
    <span
      className={clsx(
        'font-mono font-bold transition-all duration-300',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        className
      )}
    >
      {prefix}{count.toFixed(decimals)}{suffix}
    </span>
  );
}

// Professional progress indicator
interface ProgressIndicatorProps {
  progress: number;
  className?: string;
  showPercentage?: boolean;
  variant?: 'primary' | 'gold' | 'success';
  size?: 'sm' | 'md' | 'lg';
}

export function ProgressIndicator({
  progress,
  className = '',
  showPercentage = true,
  variant = 'primary',
  size = 'md'
}: ProgressIndicatorProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);

    return () => clearTimeout(timer);
  }, [progress]);

  const variantClasses = {
    primary: 'bg-primary-500',
    gold: 'bg-gold-500',
    success: 'bg-success-500'
  };

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  return (
    <div className={clsx('w-full', className)}>
      <div className={clsx(
        'w-full bg-gray-200 rounded-full overflow-hidden',
        sizeClasses[size]
      )}>
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-1000 ease-out',
            variantClasses[variant]
          )}
          style={{ width: `${Math.min(Math.max(animatedProgress, 0), 100)}%` }}
        />
      </div>
      {showPercentage && (
        <div className="mt-1 text-right">
          <span className="text-sm font-medium text-text-secondary">
            {Math.round(animatedProgress)}%
          </span>
        </div>
      )}
    </div>
  );
}