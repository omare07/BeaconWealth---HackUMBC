import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightIcon,
  CheckIcon,
  StarIcon,
  AcademicCapIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  CodeBracketIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';
import { Button } from '../../components/common/Button';
import { BrandText, AccentText } from '../../components/marketing/effects/ProfessionalText';
import { ProfessionalFeatureCard, professionalFeatureModules } from '../../components/marketing/ui/ProfessionalFeatureCard';

export default function FeaturesPage() {
  const navigate = useNavigate();

  const detailedFeatures = [
    {
      ...professionalFeatureModules[0], // AI Tutor
      screenshot: "/api/placeholder/600/400",
      benefits: [
        "Learn complex financial concepts 3x faster",
        "Get instant answers to your questions",
        "Track your progress with detailed analytics",
        "Access personalized learning paths"
      ],
      demoComponent: (
        <div className="bg-background-secondary p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
            <span className="text-success-600 text-sm font-medium">AI Tutor Active</span>
          </div>
          <div className="text-text-secondary text-sm">
            "Explain the difference between growth and value investing..."
          </div>
        </div>
      )
    },
    {
      ...professionalFeatureModules[1], // Stock Explorer
      screenshot: "/api/placeholder/600/400",
      benefits: [
        "Access real-time market data",
        "Perform professional-grade analysis",
        "Research like institutional investors",
        "Make informed investment decisions"
      ],
      demoComponent: (
        <div className="bg-background-secondary p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-sm text-text-primary">AAPL</span>
            <span className="text-success-500 text-sm font-medium">+2.34%</span>
          </div>
          <div className="text-financial-small text-text-primary">$175.43</div>
        </div>
      )
    },
    {
      ...professionalFeatureModules[2], // Retirement Simulator
      screenshot: "/api/placeholder/600/400",
      benefits: [
        "Plan retirement with confidence",
        "Understand risk scenarios",
        "Optimize your savings strategy",
        "Track progress toward goals"
      ],
      demoComponent: (
        <div className="bg-background-secondary p-4 rounded-lg">
          <div className="text-center">
            <div className="text-financial-medium text-gold-500">$1.2M</div>
            <div className="text-text-secondary text-sm">Projected at 65</div>
          </div>
        </div>
      )
    },
    {
      ...professionalFeatureModules[3], // Portfolio Lab
      screenshot: "/api/placeholder/600/400",
      benefits: [
        "Code investment strategies safely",
        "Backtest with historical data",
        "Learn quantitative finance",
        "Build professional skills"
      ],
      demoComponent: (
        <div className="bg-navy-900 p-4 rounded-lg font-mono text-sm">
          <div className="text-success-400">def calculate_sharpe_ratio():</div>
          <div className="text-gray-300 ml-4">return (returns - risk_free) / std</div>
        </div>
      )
    },
    {
      ...professionalFeatureModules[4], // Quiz Arena
      screenshot: "/api/placeholder/600/400",
      benefits: [
        "Learn through competition",
        "Test your knowledge",
        "Track skill progression",
        "Connect with peers"
      ],
      demoComponent: (
        <div className="bg-background-secondary p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-text-primary text-sm">Current Streak</span>
            <span className="text-gold-500 font-bold">7 🔥</span>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-background-primary to-gold-50 py-20">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h1 className="display-xl text-text-primary">
              Powerful{' '}
              <BrandText text="Features" animation="fade-in" delay={300} />
              {' '}for Financial Mastery
            </h1>
            <p className="body-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
              Discover the comprehensive suite of tools that make BeaconWealth 
              the ultimate platform for financial education and analysis.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                onClick={() => navigate('/demo')}
              >
                Try All Features
              </Button>
              <Button
                variant="outline-primary"
                size="lg"
                onClick={() => navigate('/pricing')}
              >
                View Pricing
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-20">
            {detailedFeatures.map((feature, index) => (
              <div
                key={index}
                className={clsx(
                  'grid grid-cols-1 lg:grid-cols-2 gap-12 items-center',
                  index % 2 === 1 && 'lg:grid-flow-col-dense'
                )}
              >
                {/* Feature Content */}
                <div className={clsx(
                  'space-y-6',
                  index % 2 === 1 && 'lg:col-start-2'
                )}>
                  <div className="flex items-center space-x-3">
                    <div className={clsx(
                      'w-12 h-12 rounded-lg flex items-center justify-center',
                      feature.color === 'primary' && 'bg-primary-100 text-primary-500',
                      feature.color === 'success' && 'bg-success-100 text-success-500',
                      feature.color === 'warning' && 'bg-gold-100 text-gold-500',
                      feature.color === 'info' && 'bg-info-100 text-info-500',
                      feature.color === 'premium' && 'bg-gold-100 text-gold-600'
                    )}>
                      {feature.icon}
                    </div>
                    <div>
                      <h2 className={clsx(
                        'heading-xl',
                        feature.color === 'primary' && 'text-primary-500',
                        feature.color === 'success' && 'text-success-500',
                        feature.color === 'warning' && 'text-gold-500',
                        feature.color === 'info' && 'text-info-500',
                        feature.color === 'premium' && 'text-gold-600'
                      )}>
                        {feature.name}
                      </h2>
                    </div>
                  </div>

                  <p className="body-lg text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Key Features */}
                  <div>
                    <h3 className="heading-md text-text-primary mb-4">Key Features</h3>
                    <ul className="space-y-3">
                      {feature.features.map((item, idx) => (
                        <li key={idx} className="flex items-center space-x-3">
                          <CheckIcon className={clsx(
                            'w-5 h-5 flex-shrink-0',
                            feature.color === 'primary' && 'text-primary-500',
                            feature.color === 'success' && 'text-success-500',
                            feature.color === 'warning' && 'text-gold-500',
                            feature.color === 'info' && 'text-info-500',
                            feature.color === 'premium' && 'text-gold-600'
                          )} />
                          <span className="text-text-secondary">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Benefits */}
                  {feature.benefits && (
                    <div>
                      <h3 className="heading-md text-text-primary mb-4">Benefits</h3>
                      <ul className="space-y-3">
                        {feature.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex items-center space-x-3">
                            <StarIcon className={clsx(
                              'w-5 h-5 flex-shrink-0',
                              feature.color === 'primary' && 'text-primary-500',
                              feature.color === 'success' && 'text-success-500',
                              feature.color === 'warning' && 'text-gold-500',
                              feature.color === 'info' && 'text-info-500',
                              feature.color === 'premium' && 'text-gold-600'
                            )} />
                            <span className="text-text-secondary">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Demo Component */}
                  {feature.demoComponent && (
                    <div className="p-4 bg-background-secondary rounded-lg border border-primary">
                      <h4 className="text-sm font-medium text-text-primary mb-2">Live Preview</h4>
                      {feature.demoComponent}
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                    onClick={() => navigate(feature.href || '/demo')}
                    className={clsx(
                      feature.color === 'primary' && 'btn-primary',
                      feature.color === 'success' && 'bg-success-500 hover:bg-success-600 text-white',
                      feature.color === 'warning' && 'btn-premium',
                      feature.color === 'info' && 'btn-primary',
                      feature.color === 'premium' && 'btn-premium'
                    )}
                  >
                    {feature.ctaText}
                  </Button>
                </div>

                {/* Feature Visual */}
                <div className={clsx(
                  'relative',
                  index % 2 === 1 && 'lg:col-start-1'
                )}>
                  <div className="card-elevated p-8 bg-background-card">
                    <div className="aspect-video bg-background-secondary rounded-lg flex items-center justify-center">
                      <div className="text-center space-y-4">
                        <div className={clsx(
                          'w-16 h-16 mx-auto rounded-full flex items-center justify-center',
                          feature.color === 'primary' && 'bg-primary-100 text-primary-500',
                          feature.color === 'success' && 'bg-success-100 text-success-500',
                          feature.color === 'warning' && 'bg-gold-100 text-gold-500',
                          feature.color === 'info' && 'bg-info-100 text-info-500',
                          feature.color === 'premium' && 'bg-gold-100 text-gold-600'
                        )}>
                          {feature.icon}
                        </div>
                        <div className="text-text-secondary text-sm">
                          Interactive {feature.name} Demo
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-background-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-4">
              Seamlessly{' '}
              <AccentText text="Integrated" animation="fade-in" delay={200} />
            </h2>
            <p className="body-lg text-text-secondary max-w-3xl mx-auto">
              All modules work together to provide a comprehensive financial education experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Cross-Module Learning",
                description: "Knowledge from one module enhances understanding in others",
                icon: <AcademicCapIcon className="w-8 h-8" />,
                color: "success"
              },
              {
                title: "Unified Data Flow",
                description: "Real-time market data flows seamlessly across all modules",
                icon: <ChartBarIcon className="w-8 h-8" />,
                color: "primary"
              },
              {
                title: "Progressive Complexity",
                description: "Start simple and advance to professional-level analysis",
                icon: <TrophyIcon className="w-8 h-8" />,
                color: "warning"
              }
            ].map((integration, index) => (
              <div key={index} className="card-elevated p-6 text-center">
                <div className={clsx(
                  'w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center',
                  integration.color === 'primary' && 'bg-primary-100 text-primary-500',
                  integration.color === 'success' && 'bg-success-100 text-success-500',
                  integration.color === 'warning' && 'bg-gold-100 text-gold-500'
                )}>
                  {integration.icon}
                </div>
                <h3 className="heading-md text-text-primary mb-2">
                  {integration.title}
                </h3>
                <p className="text-text-secondary text-sm">
                  {integration.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h2 className="display-lg">
              Ready to Explore All{' '}
              <span className="text-gold-400">Features</span>?
            </h2>
            <p className="body-xl leading-relaxed opacity-90 max-w-2xl mx-auto">
              Start your journey with BeaconWealth today. Access all modules 
              with our comprehensive demo experience.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                variant="premium"
                size="hero"
                rightIcon={<ArrowRightIcon className="w-6 h-6" />}
                onClick={() => navigate('/demo')}
                className="bg-white text-primary-600 hover:bg-gold-50"
              >
                Start Free Demo
              </Button>
              <Button
                variant="outline-primary"
                size="hero"
                onClick={() => navigate('/pricing')}
                className="border-white text-white hover:bg-white hover:text-primary-600"
              >
                View Pricing Plans
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}