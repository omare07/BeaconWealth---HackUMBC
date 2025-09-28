import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRightIcon, 
  CheckIcon,
  ShieldCheckIcon,
  ClockIcon,
  StarIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { Button, HeroCTAButton, PremiumButton } from '../../components/common/Button';
import { BrandText, AccentText } from '../../components/marketing/effects/ProfessionalText';

export default function PricingPage() {
  const navigate = useNavigate();

  const handleTierSelect = () => {
    navigate('/demo');
  };

  const platformFeatures = [
    'Interactive Learning Modules',
    'AI-Powered Financial Tutor',
    'Real-time Market Data Access',
    'Portfolio Backtesting Engine',
    'Monte Carlo Simulations',
    'Collaborative Learning Environment',
    'Professional Analytics Suite',
    'Risk Assessment Tools',
    'Technical Analysis Indicators',
    'Educational Progress Tracking'
  ];

  const faqData = [
    {
      question: "Is the platform really completely free?",
      answer: "Yes! BeaconWealth provides complete access to all professional-grade financial education tools at no cost. No restrictions, time limits, or credit card requirements."
    },
    {
      question: "What makes this different from other financial education platforms?",
      answer: "Our platform combines AI-powered tutoring, real-time market data, advanced portfolio analysis, and collaborative learning in one comprehensive suite designed for serious financial education."
    },
    {
      question: "Can I use real financial data?",
      answer: "The platform includes comprehensive market data and analysis tools that demonstrate all capabilities with real-world scenarios and current market information."
    },
    {
      question: "Is my data secure on the platform?",
      answer: "Absolutely. We implement enterprise-grade security measures including encryption, secure authentication, and comprehensive data protection protocols."
    },
    {
      question: "Can I export my work and progress?",
      answer: "Yes! You can export your strategies, analysis results, learning progress, and certifications from all modules at any time."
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
              Professional{' '}
              <BrandText text="Financial Education" animation="fade-in" delay={300} />
            </h1>
            <p className="body-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
              Access comprehensive financial education and analysis tools designed for
              serious learners and professionals.{' '}
              <AccentText text="Completely free" className="font-semibold" />
              {' '}— no hidden costs, no limitations.
            </p>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center space-x-2">
                <ShieldCheckIcon className="w-5 h-5 text-success-500" />
                <span className="text-text-muted text-sm">Bank-Level Security</span>
              </div>
              <div className="flex items-center space-x-2">
                <ClockIcon className="w-5 h-5 text-primary-500" />
                <span className="text-text-muted text-sm">Instant Access</span>
              </div>
              <div className="flex items-center space-x-2">
                <StarIcon className="w-5 h-5 text-gold-500" />
                <span className="text-text-muted text-sm">Professional Grade</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Pricing Card Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-4">
              One Platform,{' '}
              <AccentText text="Complete Access" animation="fade-in" delay={200} />
            </h2>
            <p className="body-lg text-text-secondary">
              Everything you need for financial education and professional development
            </p>
          </div>
          
          <div className="flex justify-center">
            <div className="card-premium p-8 max-w-lg w-full text-center">
              {/* Popular Badge */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gold-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                  HackUMBC 2025 Special
                </span>
              </div>

              {/* Pricing Header */}
              <div className="mb-8">
                <div className="w-20 h-20 mx-auto mb-4 bg-gold-100 rounded-full flex items-center justify-center">
                  <CurrencyDollarIcon className="w-10 h-10 text-gold-500" />
                </div>
                <h3 className="heading-xl text-gold-600 mb-2">Complete Platform Access</h3>
                <div className="mb-4">
                  <span className="financial-large text-text-primary">FREE</span>
                  <span className="text-text-muted ml-2">/ forever</span>
                </div>
                <p className="text-text-secondary">
                  Full access to all professional financial education tools
                </p>
              </div>

              {/* Features List */}
              <div className="mb-8 text-left">
                <ul className="space-y-3">
                  {platformFeatures.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <CheckIcon className="w-5 h-5 text-gold-500 flex-shrink-0" />
                      <span className="text-text-secondary text-sm">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
              <PremiumButton
                size="lg"
                fullWidth
                rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                onClick={handleTierSelect}
              >
                Access Platform Now
              </PremiumButton>

              <p className="text-text-muted text-xs mt-4">
                No credit card required • Instant access • Full features
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Showcase Section */}
      <section className="py-20 bg-background-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-elevated p-12 bg-background-card">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center space-x-4 mb-6">
                <div className="w-6 h-6 bg-primary-500 rounded-full"></div>
                <h2 className="display-lg text-primary-700">
                  Professional Financial Education Platform
                </h2>
                <div className="w-6 h-6 bg-primary-500 rounded-full"></div>
              </div>
              
              <p className="body-xl text-text-secondary leading-relaxed max-w-4xl mx-auto">
                Experience enterprise-grade financial education tools with{' '}
                <AccentText text="complete free access" className="font-bold" />
                {' '}to all platform features. No credit card required, no time limits,
                no feature restrictions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Platform Features */}
              <div className="space-y-6">
                <h3 className="heading-lg text-text-primary flex items-center space-x-2">
                  <AcademicCapIcon className="w-6 h-6 text-primary-500" />
                  <span>Platform Features</span>
                </h3>
                <ul className="space-y-4">
                  {platformFeatures.slice(0, 6).map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <CheckIcon className="w-5 h-5 text-primary-500 flex-shrink-0" />
                      <span className="text-text-secondary">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Demo Access */}
              <div className="space-y-6">
                <h3 className="heading-lg text-text-primary flex items-center space-x-2">
                  <ChartBarIcon className="w-6 h-6 text-gold-500" />
                  <span>Demo Access</span>
                </h3>
                <div className="card-elevated p-6 bg-primary-50 border border-primary-200">
                  <div className="space-y-4">
                    <div>
                      <div className="text-primary-700 font-semibold text-sm mb-1">Demo User Access:</div>
                      <div className="font-mono text-text-secondary text-sm">demo@beaconwealth.com</div>
                      <div className="font-mono text-text-secondary text-sm">DemoPassword123!</div>
                    </div>
                    <div>
                      <div className="text-gold-600 font-semibold text-sm mb-1">Admin Access:</div>
                      <div className="font-mono text-text-secondary text-sm">Username: Admin</div>
                      <div className="font-mono text-text-secondary text-sm">Password: admin123</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-12">
              <HeroCTAButton
                rightIcon={<ArrowRightIcon className="w-6 h-6" />}
                onClick={() => navigate('/demo')}
              >
                Access Platform
              </HeroCTAButton>
              <Button
                variant="outline-primary"
                size="hero"
                onClick={() => navigate('/features')}
              >
                Explore Features
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-4">
              Frequently Asked{' '}
              <AccentText text="Questions" animation="fade-in" delay={200} />
            </h2>
          </div>

          <div className="space-y-6">
            {faqData.map((faq, index) => (
              <div key={index} className="card-elevated p-6 hover-lift">
                <h3 className="heading-md text-primary-600 mb-3">
                  {faq.question}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h2 className="display-lg">
              Ready to{' '}
              <span className="text-gold-400">Begin</span>?
            </h2>
            <p className="body-xl leading-relaxed opacity-90 max-w-2xl mx-auto">
              Join the future of financial education. Start exploring with
              complete platform access — no barriers, no limitations.
            </p>
            
            <Button
              variant="premium"
              size="hero"
              rightIcon={<ArrowRightIcon className="w-6 h-6" />}
              onClick={() => navigate('/demo')}
              className="bg-white text-primary-600 hover:bg-gold-50 mx-auto"
            >
              Access Platform
            </Button>

            <div className="text-sm text-white/80">
              Professional Platform • No signup required • Full feature access
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}