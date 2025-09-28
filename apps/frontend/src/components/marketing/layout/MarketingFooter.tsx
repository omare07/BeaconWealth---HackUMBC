import React from 'react';
import { Link } from 'react-router-dom';
import { 
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../common/Button';

const footerLinks = {
  product: [
    { name: 'AI Tutor', href: '/features#ai-tutor' },
    { name: 'Stock Explorer', href: '/features#stock-explorer' },
    { name: 'Retirement Simulator', href: '/features#retirement-simulator' },
    { name: 'Portfolio Lab', href: '/features#portfolio-lab' },
    { name: 'Quiz Arena', href: '/features#quiz-arena' },
  ],
  company: [
    { name: 'About', href: '/about' },
    { name: 'Demo', href: '/demo' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Features', href: '/features' },
  ],
  resources: [
    { name: 'Documentation', href: '#' },
    { name: 'API Reference', href: '#' },
    { name: 'Support Center', href: '#' },
    { name: 'System Status', href: '#' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '#' },
    { name: 'Terms of Service', href: '#' },
    { name: 'Cookie Policy', href: '#' },
    { name: 'Security', href: '#' },
  ],
};

const socialLinks = [
  { name: 'GitHub', href: '#', icon: '🔗' },
  { name: 'LinkedIn', href: '#', icon: '💼' },
  { name: 'Twitter', href: '#', icon: '🐦' },
];

export function MarketingFooter() {
  return (
    <footer className="bg-background-secondary border-t border-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <img
                  src="/Beacon Wealth - Banner.png"
                  alt="BeaconWealth"
                  className="h-8 w-auto"
                />
              </div>
              <p className="text-text-secondary text-base leading-relaxed mb-6 max-w-md">
                The ultimate 5-in-1 interactive financial platform combining AI-powered education, 
                real-time market analysis, and professional-grade portfolio management tools.
              </p>
              
              {/* Newsletter Signup */}
              <div className="mb-6">
                <h4 className="text-text-primary font-semibold mb-3">
                  Stay Updated
                </h4>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-3 py-2 border border-primary rounded-md bg-background-card text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    className="btn-primary"
                  >
                    Subscribe
                  </Button>
                </div>
              </div>

              {/* Demo Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-50 border border-primary-200 rounded-lg">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                <span className="text-primary-700 font-medium text-sm">
                  HackUMBC 2025 Project
                </span>
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h3 className="text-text-primary font-semibold mb-4">
                Platform
              </h3>
              <ul className="space-y-3">
                {footerLinks.product.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-text-secondary hover:text-text-accent text-sm transition-colors duration-200 flex items-center group"
                    >
                      <span>{link.name}</span>
                      <ArrowRightIcon className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-1 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="text-text-primary font-semibold mb-4">
                Company
              </h3>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-text-secondary hover:text-text-accent text-sm transition-colors duration-200 flex items-center group"
                    >
                      <span>{link.name}</span>
                      <ArrowRightIcon className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-1 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources Links */}
            <div>
              <h3 className="text-text-primary font-semibold mb-4">
                Resources
              </h3>
              <ul className="space-y-3">
                {footerLinks.resources.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-text-secondary hover:text-text-accent text-sm transition-colors duration-200 flex items-center group"
                    >
                      <span>{link.name}</span>
                      <ArrowRightIcon className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-1 transition-all duration-200" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Social */}
            <div>
              <h3 className="text-text-primary font-semibold mb-4">
                Connect
              </h3>
              
              {/* Contact Info */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center space-x-2 text-text-secondary text-sm">
                  <EnvelopeIcon className="w-4 h-4" />
                  <span>demo@beaconwealth.com</span>
                </div>
                <div className="flex items-center space-x-2 text-text-secondary text-sm">
                  <PhoneIcon className="w-4 h-4" />
                  <span>Demo Only</span>
                </div>
                <div className="flex items-center space-x-2 text-text-secondary text-sm">
                  <MapPinIcon className="w-4 h-4" />
                  <span>UMBC Campus</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex space-x-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    className="w-8 h-8 bg-background-card border border-primary rounded-md flex items-center justify-center text-text-secondary hover:text-text-accent hover:border-accent transition-all duration-200 hover-lift"
                    aria-label={social.name}
                  >
                    <span className="text-sm">{social.icon}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-primary py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
              <p className="text-text-muted text-sm">
                © 2025 BeaconWealth. Built for HackUMBC 2025.
              </p>
              <div className="flex items-center space-x-4">
                {footerLinks.legal.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-text-muted hover:text-text-secondary text-xs transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                <span className="text-success-600 font-medium text-sm">
                  Demo Active
                </span>
              </div>
              <div className="text-text-muted text-xs">
                No signup required
              </div>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="border-t border-primary py-6">
          <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-8 text-center">
            <div className="flex items-center space-x-2 text-text-muted text-sm">
              <span className="text-primary-500">🔒</span>
              <span>Bank-Level Security</span>
            </div>
            <div className="flex items-center space-x-2 text-text-muted text-sm">
              <span className="text-success-500">✓</span>
              <span>No Credit Card Required</span>
            </div>
            <div className="flex items-center space-x-2 text-text-muted text-sm">
              <span className="text-gold-500">⭐</span>
              <span>Professional Grade Platform</span>
            </div>
            <div className="flex items-center space-x-2 text-text-muted text-sm">
              <span className="text-primary-500">🎯</span>
              <span>Built for Financial Education</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}