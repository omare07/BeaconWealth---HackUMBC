import React from 'react';
import { CheckIcon } from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

interface PricingTier {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  popular?: boolean;
  neonColor: 'green' | 'blue' | 'purple' | 'pink' | 'yellow';
  disabled?: boolean;
}

interface PricingCardProps {
  tier: PricingTier;
  onSelect?: (tier: PricingTier) => void;
  className?: string;
}

export function PricingCard({ tier, onSelect, className = '' }: PricingCardProps) {
  const handleSelect = () => {
    if (!tier.disabled && onSelect) {
      onSelect(tier);
    }
  };

  return (
    <div className={clsx('relative max-w-lg mx-auto', className)}>
      {/* Popular Badge */}
      {tier.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2 text-sm font-semibold rounded-full shadow-lg">
            RECOMMENDED
          </div>
        </div>
      )}

      <div
        className={clsx(
          'professional-card p-8 transition-all duration-300 group cursor-pointer',
          'border-2 border-gray-200 hover:border-blue-500 transform hover:scale-105 hover:shadow-xl',
          'bg-white rounded-xl',
          {
            'opacity-75': tier.disabled,
            'cursor-not-allowed': tier.disabled,
          }
        )}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h3 className="text-3xl font-bold mb-3 text-gray-900">
            {tier.name}
          </h3>
          <div className="mb-4">
            <span className="text-5xl font-bold text-blue-600">
              {tier.price}
            </span>
            {tier.period && (
              <span className="text-gray-500 text-lg ml-2">
                {tier.period}
              </span>
            )}
          </div>
          <p className="text-gray-600 text-base leading-relaxed">
            {tier.description}
          </p>
        </div>

        {/* Features */}
        <div className="mb-8">
          <ul className="space-y-4">
            {tier.features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-3">
                <CheckIcon className="w-5 h-5 mt-0.5 flex-shrink-0 text-blue-600" />
                <span className="text-gray-700 text-sm leading-relaxed">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA Button */}
        <button
          className={clsx(
            'w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-300',
            'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-1',
            'focus:outline-none focus:ring-4 focus:ring-blue-200',
            {
              'opacity-50 cursor-not-allowed': tier.disabled,
            }
          )}
          disabled={tier.disabled}
          onClick={handleSelect}
        >
          {tier.cta}
        </button>

        {/* Special messaging for platform */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-blue-700 font-semibold text-sm">
              PROFESSIONAL PLATFORM
            </span>
          </div>
          <p className="text-blue-600 text-sm">
            Enterprise-grade financial education and analysis tools
          </p>
        </div>
      </div>
    </div>
  );
}

// Single free tier pricing - T. Rowe Price professional styling
export const pricingTiers: PricingTier[] = [
  {
    name: "Beacon Wealth Platform",
    price: "Free",
    period: "Complete Access",
    description: "Comprehensive Financial Education & Tools Platform",
    features: [
      "5 Interactive Learning Modules",
      "AI-Powered Financial Tutor",
      "Real-time Market Data & Analysis",
      "Advanced Portfolio Backtesting",
      "Collaborative Learning Environment",
      "Professional-Grade Analytics",
      "Risk Assessment Tools",
      "Educational Resources Library",
      "Progress Tracking & Certification",
      "Community Features & Discussions"
    ],
    cta: "Access Platform",
    popular: true,
    neonColor: "blue"
  }
];