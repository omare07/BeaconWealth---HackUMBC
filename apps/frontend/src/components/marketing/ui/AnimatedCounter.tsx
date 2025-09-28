import React, { useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';

interface AnimatedCounterProps {
  end: number;
  start?: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  color?: 'green' | 'blue' | 'purple' | 'pink' | 'yellow' | 'aqua';
  trigger?: 'immediate' | 'scroll';
  threshold?: number;
}

export function AnimatedCounter({
  end,
  start = 0,
  duration = 2000,
  suffix = '',
  prefix = '',
  className = '',
  color = 'green',
  trigger = 'scroll',
  threshold = 0.1,
}: AnimatedCounterProps) {
  const [count, setCount] = useState(start);
  const [isVisible, setIsVisible] = useState(trigger === 'immediate');
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  // Intersection Observer for scroll trigger
  useEffect(() => {
    if (trigger === 'scroll' && ref.current) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAnimated) {
            setIsVisible(true);
          }
        },
        { threshold, rootMargin: '0px 0px -100px 0px' }
      );

      observer.observe(ref.current);
      return () => observer.disconnect();
    }
  }, [trigger, threshold, hasAnimated]);

  // Counter animation
  useEffect(() => {
    if (!isVisible || hasAnimated) return;

    setHasAnimated(true);
    const startTime = Date.now();
    const startValue = start;
    const endValue = end;
    const totalChange = endValue - startValue;

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + totalChange * easeOut);

      setCount(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isVisible, hasAnimated, start, end, duration]);

  const colorClasses = {
    green: 'text-accent-coral',
    blue: 'text-neon-blue',
    purple: 'text-neon-purple',
    pink: 'text-neon-pink',
    yellow: 'text-neon-yellow',
    aqua: 'text-aqua-light',
  };

  return (
    <span
      ref={ref}
      className={clsx(
        'font-retro font-bold tabular-nums',
        colorClasses[color],
        'text-shadow-neon-sm',
        className
      )}
    >
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

// Preset counter components
interface StatCounterProps {
  value: number;
  label: string;
  suffix?: string;
  color?: 'green' | 'blue' | 'purple' | 'pink' | 'yellow' | 'aqua';
  className?: string;
}

export function StatCounter({ 
  value, 
  label, 
  suffix = '', 
  color = 'green',
  className = ''
}: StatCounterProps) {
  return (
    <div className={clsx('text-center', className)}>
      <AnimatedCounter
        end={value}
        suffix={suffix}
        color={color}
        className="text-3xl lg:text-4xl block mb-2"
      />
      <p className="text-gray-400 font-mono text-sm uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}

// Preset stats based on design spec
export const marketingStats = [
  {
    value: 50,
    suffix: '+',
    label: 'Quiz Questions',
    color: 'green' as const,
  },
  {
    value: 15,
    suffix: '+',
    label: 'Strategy Templates',
    color: 'blue' as const,
  },
  {
    value: 100,
    suffix: '%',
    label: 'Offline Capable',
    color: 'yellow' as const,
  },
  {
    value: 5,
    suffix: '',
    label: 'Integrated Modules',
    color: 'pink' as const,
  },
];

export function StatsSection({ className = '' }: { className?: string }) {
  return (
    <div className={clsx('grid grid-cols-2 lg:grid-cols-4 gap-8 text-center', className)}>
      {marketingStats.map((stat, index) => (
        <StatCounter
          key={index}
          value={stat.value}
          suffix={stat.suffix}
          label={stat.label}
          color={stat.color}
        />
      ))}
    </div>
  );
}

// Advanced counter with custom formatting
interface AdvancedCounterProps extends Omit<AnimatedCounterProps, 'end'> {
  value: number;
  formatter?: (value: number) => string;
  label?: string;
  description?: string;
}

export function AdvancedCounter({
  value,
  formatter,
  label,
  description,
  className = '',
  color = 'green',
  ...props
}: AdvancedCounterProps) {
  const formatValue = (num: number) => {
    if (formatter) return formatter(num);
    
    // Default formatting for large numbers
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className={clsx('text-center', className)}>
      <AnimatedCounter
        end={value}
        color={color}
        className="text-4xl lg:text-5xl block mb-2"
        {...props}
      />
      {label && (
        <h3 className={clsx(
          'font-retro font-bold text-lg mb-1',
          `text-neon-${color}`
        )}>
          {label}
        </h3>
      )}
      {description && (
        <p className="text-gray-400 text-sm">
          {description}
        </p>
      )}
    </div>
  );
}