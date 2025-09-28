import React from 'react';
import { ArrowRightIcon, CheckIcon, StarIcon } from '@heroicons/react/24/outline';
import { Button } from '../../common/Button';
import { clsx } from 'clsx';

interface FeatureModule {
  name: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'warning' | 'info' | 'premium';
  description: string;
  features: string[];
  benefits?: string[];
  demoComponent?: React.ReactNode;
  ctaText: string;
  href?: string;
  badge?: string;
}

interface ProfessionalFeatureCardProps {
  module: FeatureModule;
  onExplore?: (module: FeatureModule) => void;
  className?: string;
  variant?: 'default' | 'detailed' | 'compact' | 'premium';
}

export function ProfessionalFeatureCard({ 
  module, 
  onExplore, 
  className = '',
  variant = 'default'
}: ProfessionalFeatureCardProps) {
  const handleExplore = () => {
    if (onExplore) {
      onExplore(module);
    }
  };

  const colorClasses = {
    primary: {
      icon: 'text-primary-500 bg-primary-50',
      border: 'border-primary-200 hover:border-primary-300',
      accent: 'text-primary-500',
      button: 'text-primary-500 border-primary-500 hover:bg-primary-500 hover:text-white'
    },
    success: {
      icon: 'text-success-500 bg-success-50',
      border: 'border-success-200 hover:border-success-300',
      accent: 'text-success-500',
      button: 'text-success-500 border-success-500 hover:bg-success-500 hover:text-white'
    },
    warning: {
      icon: 'text-gold-500 bg-gold-50',
      border: 'border-gold-200 hover:border-gold-300',
      accent: 'text-gold-500',
      button: 'text-gold-500 border-gold-500 hover:bg-gold-500 hover:text-white'
    },
    info: {
      icon: 'text-info-500 bg-info-50',
      border: 'border-info-200 hover:border-info-300',
      accent: 'text-info-500',
      button: 'text-info-500 border-info-500 hover:bg-info-500 hover:text-white'
    },
    premium: {
      icon: 'text-gold-500 bg-gradient-to-br from-gold-50 to-gold-100',
      border: 'border-gold-300 hover:border-gold-400',
      accent: 'text-gold-600',
      button: 'text-gold-600 border-gold-500 hover:bg-gold-500 hover:text-white'
    }
  };

  if (variant === 'compact') {
    return (
      <div className={clsx('group cursor-pointer', className)} onClick={handleExplore}>
        <div className={clsx(
          'card-elevated card-interactive p-4 h-full',
          colorClasses[module.color].border
        )}>
          <div className="flex items-center space-x-4">
            <div className={clsx(
              'w-12 h-12 flex items-center justify-center rounded-lg flex-shrink-0',
              colorClasses[module.color].icon
            )}>
              {module.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={clsx(
                'font-semibold text-lg mb-1 truncate',
                colorClasses[module.color].accent
              )}>
                {module.name}
              </h3>
              <p className="text-text-secondary text-sm line-clamp-2">
                {module.description}
              </p>
            </div>
            <ArrowRightIcon className={clsx(
              'w-5 h-5 transition-transform duration-200 group-hover:translate-x-1 flex-shrink-0',
              colorClasses[module.color].accent
            )} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'premium') {
    return (
      <div className={clsx('group relative', className)}>
        <div className="card-premium p-8 h-full">
          {module.badge && (
            <div className="absolute -top-3 left-6">
              <span className="bg-gold-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                {module.badge}
              </span>
            </div>
          )}
          
          {/* Header */}
          <div className="text-center mb-6">
            <div className={clsx(
              'w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-xl',
              'bg-gradient-to-br from-gold-100 to-gold-200 text-gold-600',
              'group-hover:scale-110 transition-transform duration-300'
            )}>
              {module.icon}
            </div>
            <h3 className="text-2xl font-bold mb-2 text-gold-600">
              {module.name}
            </h3>
            <p className="text-text-secondary text-base leading-relaxed">
              {module.description}
            </p>
          </div>

          {/* Features */}
          <div className="mb-6">
            <ul className="space-y-3">
              {module.features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-3">
                  <CheckIcon className="w-5 h-5 text-gold-500 flex-shrink-0" />
                  <span className="text-text-secondary text-sm">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Benefits */}
          {module.benefits && (
            <div className="mb-6">
              <h4 className="font-semibold text-text-primary mb-3">Key Benefits</h4>
              <ul className="space-y-2">
                {module.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <StarIcon className="w-4 h-4 text-gold-500 flex-shrink-0" />
                    <span className="text-text-secondary text-sm">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Demo Component */}
          {module.demoComponent && (
            <div className="mb-6 p-4 bg-background-secondary rounded-lg border border-primary">
              {module.demoComponent}
            </div>
          )}

          {/* CTA */}
          <Button
            variant="premium"
            size="lg"
            fullWidth
            rightIcon={<ArrowRightIcon className="w-5 h-5" />}
            onClick={handleExplore}
          >
            {module.ctaText}
          </Button>
        </div>
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={clsx('group', className)}>
        <div className={clsx(
          'card-elevated card-interactive p-8 h-full',
          colorClasses[module.color].border
        )}>
          {/* Header */}
          <div className="text-center mb-6">
            <div className={clsx(
              'w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-xl',
              colorClasses[module.color].icon,
              'group-hover:scale-110 transition-transform duration-300'
            )}>
              {module.icon}
            </div>
            <h3 className={clsx(
              'text-2xl font-bold mb-2',
              colorClasses[module.color].accent
            )}>
              {module.name}
            </h3>
            <p className="text-text-secondary text-base leading-relaxed">
              {module.description}
            </p>
          </div>

          {/* Features */}
          <div className="mb-6">
            <ul className="space-y-3">
              {module.features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-3">
                  <CheckIcon className={clsx(
                    'w-5 h-5 flex-shrink-0',
                    colorClasses[module.color].accent
                  )} />
                  <span className="text-text-secondary text-sm">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Demo Component */}
          {module.demoComponent && (
            <div className="mb-6 p-4 bg-background-secondary rounded-lg border border-primary">
              {module.demoComponent}
            </div>
          )}

          {/* CTA */}
          <Button
            variant="outline-primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRightIcon className="w-5 h-5" />}
            onClick={handleExplore}
            className={colorClasses[module.color].button}
          >
            {module.ctaText}
          </Button>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={clsx('group cursor-pointer', className)} onClick={handleExplore}>
      <div className={clsx(
        'card-elevated card-interactive p-6 h-full',
        colorClasses[module.color].border
      )}>
        <div className="text-center space-y-4">
          <div className={clsx(
            'w-16 h-16 mx-auto flex items-center justify-center rounded-lg',
            colorClasses[module.color].icon,
            'group-hover:scale-110 transition-transform duration-300'
          )}>
            {module.icon}
          </div>
          <div>
            <h3 className={clsx(
              'text-xl font-bold mb-2',
              colorClasses[module.color].accent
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
            rightIcon={<ArrowRightIcon className="w-4 h-4" />}
            onClick={(e) => {
              e.stopPropagation();
              handleExplore();
            }}
            className={clsx(
              'transition-colors duration-200',
              colorClasses[module.color].accent,
              `hover:bg-${module.color}-50`
            )}
          >
            {module.ctaText}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Professional feature modules based on design spec
export const professionalFeatureModules: FeatureModule[] = [
  {
    name: "AI Financial Tutor",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    color: "success",
    description: "Learn finance with AI-powered explanations, interactive charts, and personalized guidance",
    features: ["Interactive Financial Charts", "Personalized Learning Paths", "Real-time Q&A Support", "Progress Tracking & Analytics"],
    benefits: ["Master complex concepts faster", "Get instant answers to questions", "Track your learning progress"],
    ctaText: "Start Learning",
    href: "/dashboard/tutor"
  },
  {
    name: "Stock Market Explorer",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    color: "primary",
    description: "Research and analyze stocks with real-time data, technical indicators, and market insights",
    features: ["Real-time Market Data", "Technical Analysis Tools", "Company Financial Profiles", "Market Trend Analysis"],
    benefits: ["Make informed investment decisions", "Understand market dynamics", "Research like a professional"],
    ctaText: "Explore Markets",
    href: "/dashboard/explorer"
  },
  {
    name: "Retirement Simulator",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: "warning",
    description: "Plan your retirement with Monte Carlo simulations, scenario analysis, and goal tracking",
    features: ["Monte Carlo Projections", "Multiple Scenario Planning", "Risk Analysis & Modeling", "Retirement Goal Tracking"],
    benefits: ["Plan with confidence", "Understand retirement risks", "Optimize your strategy"],
    ctaText: "Plan Retirement",
    href: "/dashboard/simulator"
  },
  {
    name: "Portfolio Laboratory",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
    color: "info",
    description: "Code and backtest financial strategies in a secure sandbox environment",
    features: ["Strategy Development IDE", "Historical Backtesting Engine", "Risk Metrics & Analytics", "Performance Visualization"],
    benefits: ["Test strategies safely", "Learn quantitative finance", "Build professional skills"],
    ctaText: "Start Coding",
    href: "/dashboard/portfolio-lab"
  },
  {
    name: "Quiz Arena",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    color: "premium",
    description: "Test your knowledge in multiplayer financial quiz battles and competitions",
    features: ["Multiplayer Quiz Battles", "Global Leaderboards", "Skill-based Progression", "Achievement System"],
    benefits: ["Learn through competition", "Track your expertise", "Connect with peers"],
    ctaText: "Join Arena",
    href: "/dashboard/quiz-arena",
    badge: "Popular"
  }
];