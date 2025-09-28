import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlayCircleIcon,
  ClipboardIcon,
  CheckIcon,
  ArrowRightIcon,
  PlayIcon,
  ShieldCheckIcon,
  ClockIcon,
  UserIcon,
  KeyIcon
} from '@heroicons/react/24/outline';
import { Button, PrimaryButton, PremiumButton } from '../../components/common/Button';
import { BrandText } from '../../components/marketing/effects/ProfessionalText';

export default function DemoPage() {
  const navigate = useNavigate();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const demoCredentials = {
    user: {
      email: 'demo@beaconwealth.com',
      password: 'DemoPassword123!'
    },
    admin: {
      username: 'Admin',
      password: 'admin123'
    }
  };

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-background-primary to-gold-50 py-20">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            {/* Hero Icon */}
            <div className="w-20 h-20 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
              <PlayCircleIcon className="w-12 h-12 text-primary-500" />
            </div>

            {/* Hero Title */}
            <div className="space-y-4">
              <h1 className="display-xl text-text-primary">
                Experience{' '}
                <BrandText text="BeaconWealth" animation="fade-in" delay={300} />
              </h1>
              <p className="body-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
                Access the full BeaconWealth platform with pre-loaded sample data. 
                No signup required, no credit card needed.
              </p>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center space-x-2">
                <ShieldCheckIcon className="w-5 h-5 text-success-500" />
                <span className="text-text-muted text-sm">Secure Demo Environment</span>
              </div>
              <div className="flex items-center space-x-2">
                <ClockIcon className="w-5 h-5 text-primary-500" />
                <span className="text-text-muted text-sm">Instant Access</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckIcon className="w-5 h-5 text-gold-500" />
                <span className="text-text-muted text-sm">Full Feature Access</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Credentials Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Demo User Access */}
            <div className="card-elevated p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                  <UserIcon className="w-8 h-8 text-primary-500" />
                </div>
                <h3 className="heading-lg text-text-primary mb-2">Demo User Access</h3>
                <p className="text-text-secondary">
                  Standard user experience with full platform access
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={demoCredentials.user.email}
                      readOnly
                      className="w-full px-4 py-3 bg-background-secondary border border-primary rounded-lg text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      onClick={() => copyToClipboard(demoCredentials.user.email, 'user-email')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-text-muted hover:text-text-accent transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedField === 'user-email' ? (
                        <CheckIcon className="w-4 h-4 text-success-500" />
                      ) : (
                        <ClipboardIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={demoCredentials.user.password}
                      readOnly
                      className="w-full px-4 py-3 bg-background-secondary border border-primary rounded-lg text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      onClick={() => copyToClipboard(demoCredentials.user.password, 'user-password')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-text-muted hover:text-text-accent transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedField === 'user-password' ? (
                        <CheckIcon className="w-4 h-4 text-success-500" />
                      ) : (
                        <ClipboardIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <PrimaryButton
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                  onClick={() => navigate('/auth')}
                >
                  Launch Demo Platform
                </PrimaryButton>
              </div>
            </div>

            {/* Admin Access */}
            <div className="card-premium p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-gold-100 rounded-full flex items-center justify-center">
                  <KeyIcon className="w-8 h-8 text-gold-500" />
                </div>
                <h3 className="heading-lg text-gold-600 mb-2">Admin Access</h3>
                <p className="text-text-secondary">
                  Administrative privileges with full system control
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">
                    Username
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={demoCredentials.admin.username}
                      readOnly
                      className="w-full px-4 py-3 bg-gold-50 border border-gold-300 rounded-lg text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                    <button
                      onClick={() => copyToClipboard(demoCredentials.admin.username, 'admin-username')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-text-muted hover:text-gold-600 transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedField === 'admin-username' ? (
                        <CheckIcon className="w-4 h-4 text-success-500" />
                      ) : (
                        <ClipboardIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={demoCredentials.admin.password}
                      readOnly
                      className="w-full px-4 py-3 bg-gold-50 border border-gold-300 rounded-lg text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    />
                    <button
                      onClick={() => copyToClipboard(demoCredentials.admin.password, 'admin-password')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-text-muted hover:text-gold-600 transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedField === 'admin-password' ? (
                        <CheckIcon className="w-4 h-4 text-success-500" />
                      ) : (
                        <ClipboardIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <PremiumButton
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                  onClick={() => navigate('/auth')}
                >
                  Launch Admin Panel
                </PremiumButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Features Section */}
      <section className="py-20 bg-background-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="display-lg text-text-primary mb-4">
              What's Included in the Demo
            </h2>
            <p className="body-lg text-text-secondary">
              Experience the full power of BeaconWealth with pre-loaded data and scenarios
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "AI Financial Tutor",
                description: "Interactive learning with sample portfolios and market scenarios",
                icon: "🤖",
                features: ["Sample Q&A sessions", "Interactive charts", "Learning progress tracking"]
              },
              {
                title: "Stock Market Explorer",
                description: "Real-time data with historical analysis and technical indicators",
                icon: "📈",
                features: ["Live market data", "Technical analysis", "Company profiles"]
              },
              {
                title: "Retirement Simulator",
                description: "Monte Carlo simulations with various retirement scenarios",
                icon: "🎯",
                features: ["Sample portfolios", "Risk analysis", "Goal tracking"]
              },
              {
                title: "Portfolio Laboratory",
                description: "Code editor with pre-built strategies and backtesting",
                icon: "⚗️",
                features: ["Sample strategies", "Backtesting engine", "Performance metrics"]
              },
              {
                title: "Quiz Arena",
                description: "Financial knowledge testing with leaderboards",
                icon: "🏆",
                features: ["Sample questions", "Multiplayer mode", "Achievement system"]
              },
              {
                title: "Admin Dashboard",
                description: "Complete system overview and management tools",
                icon: "⚙️",
                features: ["User management", "System analytics", "Configuration tools"]
              }
            ].map((feature, index) => (
              <div key={index} className="card-elevated p-6 text-center">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="heading-md text-text-primary mb-2">{feature.title}</h3>
                <p className="text-text-secondary text-sm mb-4">{feature.description}</p>
                <ul className="space-y-1">
                  {feature.features.map((item, idx) => (
                    <li key={idx} className="flex items-center text-xs text-text-muted">
                      <CheckIcon className="w-3 h-3 text-success-500 mr-2 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Start Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h2 className="display-lg text-text-primary">
              Ready to Get Started?
            </h2>
            <p className="body-lg text-text-secondary">
              Choose your preferred way to explore BeaconWealth
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                variant="primary"
                size="hero"
                rightIcon={<ArrowRightIcon className="w-6 h-6" />}
                onClick={() => navigate('/auth')}
              >
                Launch Demo Now
              </Button>
              <Button
                variant="outline-primary"
                size="hero"
                leftIcon={<PlayIcon className="w-6 h-6" />}
                onClick={() => navigate('/features')}
              >
                Watch 2-Minute Tour
              </Button>
            </div>

            {/* HackUMBC Badge */}
            <div className="inline-flex items-center space-x-3 px-8 py-4 bg-primary-50 border border-primary-200 rounded-lg">
              <div className="w-4 h-4 bg-primary-500 rounded-full animate-pulse"></div>
              <div className="text-left">
                <div className="text-primary-700 font-semibold text-sm">
                  HackUMBC 2025 Project
                </div>
                <div className="text-primary-600 text-sm">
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