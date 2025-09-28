import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { MarketingHeader } from './MarketingHeader';
import { MarketingFooter } from './MarketingFooter';

export function MarketingLayout() {
  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const initialTheme = savedTheme || systemTheme;
    
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  return (
    <div className="min-h-screen bg-background-primary text-text-primary transition-colors duration-300">
      {/* Marketing Header */}
      <MarketingHeader />
      
      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>
      
      {/* Marketing Footer */}
      <MarketingFooter />
    </div>
  );
}