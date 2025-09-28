import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon, UserIcon, KeyIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { Button } from '../components/common/Button';

type AuthMode = 'login' | 'demo' | 'admin';

export default function AuthPage() {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<AuthMode>('demo');
  const [isLoading, setIsLoading] = useState(false);
  
  // Simple state management for UI purposes only
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const handleDemoLogin = () => {
    setIsLoading(true);
    // Simulate brief loading for better UX
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 500);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate brief loading for better UX
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 500);
  };

  const handleStandardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate brief loading for better UX
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 500);
  };

  const DemoLoginForm = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary-50 rounded-full flex items-center justify-center">
          <SparklesIcon className="w-8 h-8 text-primary-500" />
        </div>
        <h1 className="text-2xl font-display font-bold text-primary-600 mb-2">
          Demo Access
        </h1>
        <p className="text-text-secondary text-sm">
          Explore BeaconWealth with sample data
        </p>
      </div>

      <div className="card p-4 border-primary-200 bg-primary-50">
        <div className="text-center space-y-2">
          <p className="text-primary-600 font-mono text-sm font-bold">Demo Credentials:</p>
          <div className="space-y-1">
            <p className="text-primary-800 font-mono text-sm">demo@beaconwealth.com</p>
            <p className="text-primary-800 font-mono text-sm">DemoPassword123!</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-text-primary font-display font-bold text-sm">What's Included:</h3>
        <ul className="space-y-2 text-sm text-text-secondary">
          <li className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
            <span>All 5 modules unlocked</span>
          </li>
          <li className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
            <span>Sample financial data</span>
          </li>
          <li className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
            <span>AI Tutor conversations</span>
          </li>
          <li className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
            <span>Portfolio backtesting</span>
          </li>
        </ul>
      </div>

      <Button
        variant="primary"
        fullWidth
        size="lg"
        rightIcon={<ArrowRightIcon className="w-5 h-5" />}
        onClick={handleDemoLogin}
        disabled={isLoading}
      >
        {isLoading ? 'Connecting...' : 'Start Demo Experience'}
      </Button>
    </div>
  );

  const AdminLoginForm = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gold-50 rounded-full flex items-center justify-center">
          <KeyIcon className="w-8 h-8 text-gold-500" />
        </div>
        <h1 className="text-2xl font-display font-bold text-gold-600 mb-2">
          Admin Access
        </h1>
        <p className="text-text-secondary text-sm">
          Administrative controls and analytics
        </p>
      </div>

      <div className="card p-4 border-gold-200 bg-gold-50">
        <div className="text-center space-y-2">
          <p className="text-gold-600 font-mono text-sm font-bold">Admin Credentials:</p>
          <div className="space-y-1">
            <p className="text-gold-800 font-mono text-sm">Username: Admin</p>
            <p className="text-gold-800 font-mono text-sm">Password: admin123</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAdminLogin} className="space-y-4">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full px-4 py-3 bg-background-card border border-border-primary rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition-colors"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-background-card border border-border-primary rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-200 transition-colors"
        />
        <Button
          type="submit"
          variant="outline-premium"
          fullWidth
          size="lg"
          rightIcon={<ArrowRightIcon className="w-5 h-5" />}
          disabled={isLoading}
        >
          {isLoading ? 'Authenticating...' : 'Admin Login'}
        </Button>
      </form>
    </div>
  );

  const StandardLoginForm = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary-50 rounded-full flex items-center justify-center">
          <UserIcon className="w-8 h-8 text-primary-500" />
        </div>
        <h1 className="text-2xl font-display font-bold text-primary-600 mb-2">
          Sign In
        </h1>
        <p className="text-text-secondary text-sm">
          Access your BeaconWealth account
        </p>
      </div>

      <form onSubmit={handleStandardLogin} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 bg-background-card border border-border-primary rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-colors"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-background-card border border-border-primary rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-colors"
        />
        <Button
          type="submit"
          variant="primary"
          fullWidth
          size="lg"
          rightIcon={<ArrowRightIcon className="w-5 h-5" />}
          disabled={isLoading}
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-text-secondary text-sm">
          Don't have an account?{' '}
          <button className="text-primary-500 hover:text-primary-600 transition-colors">
            Sign up
          </button>
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background-primary text-text-primary">
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="card-elevated max-w-md w-full p-8">
          {/* Mode Selector */}
          <div className="flex justify-center mb-6">
            <div className="flex bg-background-secondary rounded-lg p-1 border border-border-primary">
              {(['demo', 'login', 'admin'] as AuthMode[]).map(mode => (
                <button
                  key={mode}
                  onClick={() => setAuthMode(mode)}
                  className={`
                    px-4 py-2 rounded-md text-sm font-medium transition-all uppercase tracking-wider
                    ${authMode === mode
                      ? mode === 'demo' ? 'bg-primary-500 text-white shadow-primary'
                      : mode === 'admin' ? 'bg-gold-500 text-navy-900 shadow-gold'
                      : 'bg-primary-500 text-white shadow-primary'
                      : 'text-text-secondary hover:text-text-primary'
                    }
                  `}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          
          {/* Auth Forms */}
          {authMode === 'demo' && <DemoLoginForm />}
          {authMode === 'admin' && <AdminLoginForm />}
          {authMode === 'login' && <StandardLoginForm />}

          {/* Back to Marketing */}
          <div className="mt-6 pt-6 border-t border-border-primary text-center">
            <button
              onClick={() => navigate('/')}
              className="text-text-secondary hover:text-primary-500 text-sm font-medium transition-colors"
            >
              ← Back to Marketing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}