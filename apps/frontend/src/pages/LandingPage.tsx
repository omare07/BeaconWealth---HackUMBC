import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  SparklesIcon,
  ChartBarIcon,
  CalculatorIcon,
  CodeBracketIcon,
  TrophyIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

export default function LandingPage() {
  const navigate = useNavigate();
  
  const modules = [
    {
      icon: SparklesIcon,
      name: 'AI Tutor',
      description: 'Learn finance with AI-powered explanations and interactive charts',
      color: 'text-aqua-light',
      href: '/dashboard/tutor'
    },
    {
      icon: ChartBarIcon,
      name: 'Stock Explorer',
      description: 'Research and analyze stocks with real-time data and insights',
      color: 'text-aqua-muted',
      href: '/dashboard/explorer'
    },
    {
      icon: CalculatorIcon,
      name: 'Retirement Simulator',
      description: 'Plan your retirement with Monte Carlo projections',
      color: 'text-coral-accent',
      href: '/dashboard/simulator'
    },
    {
      icon: CodeBracketIcon,
      name: 'Portfolio Lab',
      description: 'Code and backtest financial strategies in a secure sandbox',
      color: 'text-aqua-dark',
      href: '/dashboard/portfolio-lab'
    },
    {
      icon: TrophyIcon,
      name: 'Quiz Arena',
      description: 'Test your knowledge in multiplayer financial quiz battles',
      color: 'text-aqua-soft',
      href: '/dashboard/quiz-arena'
    }
  ];

  return (
    <div className="min-h-screen bg-retro-dark">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-aqua-light/10 via-transparent to-aqua-muted/10" />
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-6xl font-retro font-bold text-white">
                <span className="text-aqua-light">Beacon</span>Wealth
              </h1>
              <p className="text-2xl text-gray-300 max-w-3xl mx-auto">
                The Ultimate 5-in-1 Interactive Financial Platform
              </p>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Master finance through AI tutoring, stock exploration, retirement planning, 
                portfolio coding, and multiplayer quizzes.
              </p>
            </div>
            
            <div className="flex justify-center space-x-4">
              <Button
                variant="primary"
                size="lg"
                neon
                rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                onClick={() => navigate('/dashboard')}
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                size="lg"
                neon
                onClick={() => navigate('/dashboard')}
              >
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-retro font-bold text-white mb-4">
            Five Powerful Modules
          </h2>
          <p className="text-xl text-gray-400">
            Everything you need for financial education and analysis
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modules.map((module, index) => (
            <Card
              key={index}
              variant="neon"
              padding="lg"
              className="group cursor-pointer hover:scale-105 transition-transform duration-300"
              onClick={() => navigate(module.href)}
            >
              <div className="text-center space-y-4">
                <module.icon className={`w-16 h-16 mx-auto ${module.color} group-hover:scale-110 transition-transform duration-300`} />
                <div>
                  <h3 className={`text-xl font-retro font-bold ${module.color} mb-2`}>
                    {module.name}
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {module.description}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  neon
                  size="sm"
                  rightIcon={<ArrowRightIcon className="w-4 h-4" />}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(module.href);
                  }}
                >
                  Explore
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-retro-gray border-t border-retro-light">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-retro font-bold text-aqua-light">50+</p>
              <p className="text-gray-400">Quiz Questions</p>
            </div>
            <div>
              <p className="text-3xl font-retro font-bold text-aqua-muted">15+</p>
              <p className="text-gray-400">Strategy Templates</p>
            </div>
            <div>
              <p className="text-3xl font-retro font-bold text-coral-accent">100%</p>
              <p className="text-gray-400">Offline Capable</p>
            </div>
            <div>
              <p className="text-3xl font-retro font-bold text-aqua-soft">5</p>
              <p className="text-gray-400">Integrated Modules</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-retro font-bold text-white">
            Ready to Master Finance?
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Join thousands of learners who are building their financial knowledge 
            with BeaconWealth's interactive platform.
          </p>
          <Button
            variant="primary"
            size="xl"
            neon
            rightIcon={<ArrowRightIcon className="w-6 h-6" />}
            onClick={() => navigate('/dashboard')}
          >
            Start Learning Now
          </Button>
        </div>
      </div>
    </div>
  );
}