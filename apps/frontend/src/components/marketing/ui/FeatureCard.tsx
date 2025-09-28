import React from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { Button } from '../../common/Button';
import { NeonBorder } from '../effects/NeonBorder';
import { clsx } from 'clsx';

interface FeatureModule {
  name: string;
  icon: React.ReactNode;
  color: 'green' | 'blue' | 'purple' | 'pink' | 'yellow';
  description: string;
  features: string[];
  demoComponent?: React.ReactNode;
  ctaText: string;
  href?: string;
}

interface FeatureCardProps {
  module: FeatureModule;
  onExplore?: (module: FeatureModule) => void;
  className?: string;
  variant?: 'default' | 'detailed' | 'compact';
}

export function FeatureCard({ 
  module, 
  onExplore, 
  className = '',
  variant = 'default'
}: FeatureCardProps) {
  const handleExplore = () => {
    if (onExplore) {
      onExplore(module);
    }
  };

  if (variant === 'compact') {
    return (
      <div className={clsx('group cursor-pointer', className)} onClick={handleExplore}>
        <NeonBorder
          color={module.color}
          className="p-4 bg-retro-gray hover:bg-retro-gray-light transition-all duration-300 transform hover:scale-105"
          rounded
        >
          <div className="flex items-center space-x-4">
            <div className={clsx(
              'w-12 h-12 flex items-center justify-center rounded-lg',
              `bg-neon-${module.color} bg-opacity-20 text-neon-${module.color}`
            )}>
              {module.icon}
            </div>
            <div className="flex-1">
              <h3 className={clsx(
                'font-retro font-bold text-lg mb-1',
                `text-neon-${module.color}`
              )}>
                {module.name}
              </h3>
              <p className="text-text-secondary text-sm">
                {module.description}
              </p>
            </div>
            <ArrowRightIcon className={clsx(
              'w-5 h-5 transition-transform duration-300 group-hover:translate-x-1',
              `text-neon-${module.color}`
            )} />
          </div>
        </NeonBorder>
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={clsx('group', className)}>
        <NeonBorder
          color={module.color}
          intensity="medium"
          className="p-8 bg-retro-gray hover:bg-retro-gray-light transition-all duration-300 transform hover:scale-105"
          rounded
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className={clsx(
              'w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-xl',
              `bg-neon-${module.color} bg-opacity-20 text-neon-${module.color}`,
              'group-hover:scale-110 transition-transform duration-300'
            )}>
              {module.icon}
            </div>
            <h3 className={clsx(
              'text-2xl font-retro font-bold mb-2',
              `text-neon-${module.color}`
            )}>
              {module.name}
            </h3>
            <p className="text-text-secondary text-base leading-relaxed">
              {module.description}
            </p>
          </div>

          {/* Features */}
          <div className="mb-6">
            <ul className="space-y-2">
              {module.features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <div className={clsx(
                    'w-2 h-2 rounded-full',
                    `bg-neon-${module.color}`
                  )} />
                  <span className="text-text-secondary text-sm font-mono">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Demo Component */}
          {module.demoComponent && (
            <div className="mb-6 p-4 bg-retro-dark rounded-lg border border-retro-light">
              {module.demoComponent}
            </div>
          )}

          {/* CTA */}
          <Button
            variant="outline"
            size="lg"
            fullWidth
            className={clsx(
              'font-mono uppercase tracking-wider',
              `text-neon-${module.color} border-neon-${module.color} hover:bg-neon-${module.color} hover:text-retro-dark`
            )}
            rightIcon={<ArrowRightIcon className="w-5 h-5" />}
            onClick={handleExplore}
          >
            {module.ctaText}
          </Button>
        </NeonBorder>
      </div>
    );
  }

  // Default variant
  return (
    <div className={clsx('group cursor-pointer', className)} onClick={handleExplore}>
      <NeonBorder
        color={module.color}
        className="p-6 bg-retro-gray hover:bg-retro-gray-light transition-all duration-300 transform hover:scale-105"
        rounded
      >
        <div className="text-center space-y-4">
          <div className={clsx(
            'w-16 h-16 mx-auto flex items-center justify-center rounded-lg',
            `bg-neon-${module.color} bg-opacity-20 text-neon-${module.color}`,
            'group-hover:scale-110 transition-transform duration-300'
          )}>
            {module.icon}
          </div>
          <div>
            <h3 className={clsx(
              'text-xl font-retro font-bold mb-2',
              `text-neon-${module.color}`
            )}>
              {module.name}
            </h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              {module.description}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className={clsx(
              'font-mono',
              `text-neon-${module.color} hover:bg-neon-${module.color} hover:bg-opacity-20`
            )}
            rightIcon={<ArrowRightIcon className="w-4 h-4" />}
            onClick={(e) => {
              e.stopPropagation();
              handleExplore();
            }}
          >
            {module.ctaText}
          </Button>
        </div>
      </NeonBorder>
    </div>
  );
}

// Preset feature modules based on design spec
export const featureModules: FeatureModule[] = [
  {
    name: "AI Tutor",
    icon: "AI",
    color: "green",
    description: "Learn finance with AI-powered explanations and interactive charts",
    features: ["Interactive Charts", "Personalized Learning", "Real-time Q&A", "Progress Tracking"],
    ctaText: "Try AI Tutor",
    href: "/dashboard/tutor"
  },
  {
    name: "Stock Explorer",
    icon: "STOCK",
    color: "blue",
    description: "Research and analyze stocks with real-time data and insights",
    features: ["Real-time Data", "Technical Analysis", "Company Profiles", "Market Trends"],
    ctaText: "Explore Stocks",
    href: "/dashboard/explorer"
  },
  {
    name: "Retirement Simulator",
    icon: "SIM",
    color: "yellow",
    description: "Plan your retirement with Monte Carlo projections and scenarios",
    features: ["Monte Carlo Simulations", "Scenario Planning", "Risk Analysis", "Goal Tracking"],
    ctaText: "Plan Retirement",
    href: "/dashboard/simulator"
  },
  {
    name: "Portfolio Lab",
    icon: "LAB",
    color: "purple",
    description: "Code and backtest financial strategies in a secure sandbox",
    features: ["Strategy Coding", "Backtesting Engine", "Risk Metrics", "Performance Analytics"],
    ctaText: "Code Strategies",
    href: "/dashboard/portfolio-lab"
  },
  {
    name: "Quiz Arena",
    icon: "QUIZ",
    color: "pink",
    description: "Test your knowledge in multiplayer financial quiz battles",
    features: ["Multiplayer Battles", "Leaderboards", "Skill Progression", "Achievement System"],
    ctaText: "Join Arena",
    href: "/dashboard/quiz-arena"
  }
];