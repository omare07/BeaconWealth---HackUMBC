import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Bars3Icon, 
  XMarkIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../common/Button';
import { clsx } from 'clsx';

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Features', href: '/features' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Demo', href: '/demo' },
];

export function MarketingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className={clsx(
      'header-professional',
      isScrolled && 'scrolled'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img
              src="/Beacon Wealth - Banner.png"
              alt="BeaconWealth"
              className="h-8 w-auto transition-all duration-200 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={clsx(
                  'nav-link',
                  location.pathname === item.href && 'active'
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/auth')}
              className="text-text-secondary hover:text-text-primary"
            >
              Sign In
            </Button>
            
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRightIcon className="w-4 h-4" />}
              onClick={() => navigate('/demo')}
              className="btn-primary"
            >
              Start Demo
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMobileMenu}
              className="p-2 text-text-secondary hover:text-text-primary transition-colors focus-ring rounded-md"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation - Simple show/hide with CSS */}
        <div 
          className={clsx(
            "md:hidden border-t border-border-primary bg-background-card shadow-lg",
            mobileMenuOpen ? "block" : "hidden"
          )}
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={clsx(
                  'block px-3 py-2 rounded-md text-base font-medium transition-colors',
                  location.pathname === item.href
                    ? 'text-text-accent bg-primary-50'
                    : 'text-text-secondary hover:text-text-primary hover:bg-background-secondary'
                )}
                onClick={closeMobileMenu}
              >
                {item.name}
              </Link>
            ))}
            
            <div className="pt-4 space-y-2">
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => {
                  navigate('/auth');
                  closeMobileMenu();
                }}
                className="justify-center text-text-secondary hover:text-text-primary"
              >
                Sign In
              </Button>
              
              <Button
                variant="primary"
                size="sm"
                fullWidth
                rightIcon={<ArrowRightIcon className="w-4 h-4" />}
                onClick={() => {
                  navigate('/demo');
                  closeMobileMenu();
                }}
                className="btn-primary justify-center"
              >
                Start Demo
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}