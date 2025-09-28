import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRightIcon, 
  PlayIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  StarIcon,
  ChartBarIcon,
  AcademicCapIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { Button, HeroCTAButton, PrimaryButton } from '../../components/common/Button';
import { BrandText, AccentText, AnimatedCounter } from '../../components/marketing/effects/ProfessionalText';
import { ProfessionalFeatureCard, professionalFeatureModules } from '../../components/marketing/ui/ProfessionalFeatureCard';

export default function EnhancedLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-30" />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-background-primary to-gold-50" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-start">
            {/* Hero Content */}
            <div className="space-y-8 lg:pr-12">
              {/* Trust Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-50 border border-primary-200 rounded-full">
                <ShieldCheckIcon className="w-4 h-4 text-primary-500" />
                <span className="text-primary-700 font-medium text-sm">
                  Trusted by Financial Professionals
                </span>
              </div>
              
              {/* Hero Title */}
              <div className="space-y-4">
                <h1 className="display-2xl text-text-primary">
                  Master Finance with{' '}
                  <BrandText 
                    text="BeaconWealth" 
                    animation="fade-in"
                    delay={300}
                  />
                </h1>
                <p className="body-xl text-text-secondary max-w-2xl leading-relaxed">
                  The ultimate 5-in-1 interactive financial platform combining 
                  AI-powered education, real-time market analysis, and professional-grade 
                  portfolio management tools.
                </p>
              </div>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <HeroCTAButton
                  rightIcon={<ArrowRightIcon className="w-6 h-6" />}
                  onClick={() => navigate('/demo')}
                >
                  Start Free Demo
                </HeroCTAButton>
                <Button
                  variant="outline-primary"
                  size="hero"
                  leftIcon={<PlayIcon className="w-6 h-6" />}
                  onClick={() => navigate('/features')}
                >
                  Watch Demo
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center space-x-2">
                  <CheckCircleIcon className="w-5 h-5 text-success-500" />
                  <span className="text-text-muted text-sm">No Credit Card Required</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheckIcon className="w-5 h-5 text-primary-500" />
                  <span className="text-text-muted text-sm">Bank-Level Security</span>
                </div>
                <div className="flex items-center space-x-2">
                  <StarIcon className="w-5 h-5 text-gold-500" />
                  <span className="text-text-muted text-sm">Professional Grade</span>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative lg:mt-8">
              <div className="card-elevated p-8 bg-background-card">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="heading-md text-text-primary">Platform Overview</h3>
                    <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-primary-50 rounded-lg">
                      <div className="financial-large text-primary-500">
                        <AnimatedCounter value={5} suffix="+" delay={500} />
                      </div>
                      <div className="text-sm text-text-secondary">Modules</div>
                    </div>
                    <div className="text-center p-4 bg-success-50 rounded-lg">
                      <div className="financial-large text-success-500">
                        <AnimatedCounter value={1000} suffix="+" delay={700} />
                      </div>
                      <div className="text-sm text-text-secondary">Questions</div>
                    </div>
                    <div className="text-center p-4 bg-gold-50 rounded-lg">
                      <div className="financial-large text-gold-500">
                        <AnimatedCounter value={50} suffix="+" delay={900} />
                      </div>
                      <div className="text-sm text-text-secondary">Scenarios</div>
                    </div>
                    <div className="text-center p-4 bg-info-50 rounded-lg">
                      <div className="financial-large text-info-500">
                        <AnimatedCounter value={24} suffix="/7" delay={1100} />
                      </div>
                      <div className="text-sm text-text-secondary">Available</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-6">
              Five Powerful{' '}
              <AccentText text="Modules" animation="fade-in" delay={200} />
            </h2>
            <p className="body-xl text-text-secondary max-w-3xl mx-auto">
              Everything you need for financial education and analysis, 
              integrated into one seamless professional platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {professionalFeatureModules.map((module, index) => (
              <div
                key={index}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <ProfessionalFeatureCard
                  module={module}
                  variant="default"
                  onExplore={(module) => navigate(module.href || '/features')}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-4">
              Platform Statistics
            </h2>
            <p className="body-lg text-text-secondary">
              Built with comprehensive content and professional-grade features
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                <AcademicCapIcon className="w-8 h-8 text-primary-500" />
              </div>
              <div className="financial-large text-primary-500 mb-2">
                <AnimatedCounter value={1000} suffix="+" duration={2000} />
              </div>
              <div className="heading-md text-text-primary mb-2">Learning Resources</div>
              <div className="text-text-secondary">
                Comprehensive educational content and interactive materials
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-success-100 rounded-full flex items-center justify-center">
                <ChartBarIcon className="w-8 h-8 text-success-500" />
              </div>
              <div className="financial-large text-success-500 mb-2">
                <AnimatedCounter value={500} suffix="+" duration={2000} delay={200} />
              </div>
              <div className="heading-md text-text-primary mb-2">Market Indicators</div>
              <div className="text-text-secondary">
                Real-time data points and technical analysis tools
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gold-100 rounded-full flex items-center justify-center">
                <CurrencyDollarIcon className="w-8 h-8 text-gold-500" />
              </div>
              <div className="financial-large text-gold-500 mb-2">
                <AnimatedCounter value={100} suffix="+" duration={2000} delay={400} />
              </div>
              <div className="heading-md text-text-primary mb-2">Strategies</div>
              <div className="text-text-secondary">
                Pre-built templates and customizable investment strategies
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h2 className="display-lg">
              Ready to Master{' '}
              <span className="text-gold-400">Finance</span>?
            </h2>
            <p className="body-xl leading-relaxed opacity-90">
              Join the future of financial education with BeaconWealth's 
              interactive platform. Start exploring with full demo access.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                variant="premium"
                size="hero"
                rightIcon={<ArrowRightIcon className="w-6 h-6" />}
                onClick={() => navigate('/demo')}
                className="bg-white text-primary-600 hover:bg-gold-50"
              >
                Start Learning Now
              </Button>
              <Button
                variant="outline-primary"
                size="hero"
                onClick={() => navigate('/pricing')}
                className="border-white text-white hover:bg-white hover:text-primary-600"
              >
                View Pricing
              </Button>
            </div>

            {/* HackUMBC Badge */}
            <div className="inline-flex items-center space-x-3 px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg">
              <div className="w-4 h-4 bg-gold-400 rounded-full animate-pulse"></div>
              <div className="text-left">
                <div className="text-gold-400 font-semibold text-sm">
                  HackUMBC 2025 Project
                </div>
                <div className="text-white/80 text-sm">
                  Full platform demonstration available
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}