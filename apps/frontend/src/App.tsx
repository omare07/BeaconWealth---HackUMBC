import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';

// Layout components
import { AppShell } from './components/layout/AppShell';
import { MarketingLayout } from './components/marketing/layout/MarketingLayout';

// Shared components
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { ErrorFallback } from './components/common/ErrorFallback';

// Lazy load pages for better performance
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TutorPage = lazy(() => import('./pages/TutorPage'));
const ExplorerPage = lazy(() => import('./pages/ExplorerPage'));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage'));
const PortfolioLabPage = lazy(() => import('./pages/PortfolioLabPage'));
const QuizArenaPage = lazy(() => import('./pages/QuizArenaPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Marketing pages
const EnhancedLandingPage = lazy(() => import('./pages/marketing/EnhancedLandingPage'));
const FeaturesPage = lazy(() => import('./pages/marketing/FeaturesPage'));
const PricingPage = lazy(() => import('./pages/marketing/PricingPage'));
const DemoPage = lazy(() => import('./pages/marketing/DemoPage'));

function App() {
  return (
    <div className="min-h-screen bg-background-primary text-text-primary">
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Marketing Routes (Public) */}
            <Route path="/" element={<MarketingLayout />}>
              <Route index element={<EnhancedLandingPage />} />
              <Route path="features" element={<FeaturesPage />} />
              <Route path="pricing" element={<PricingPage />} />
              <Route path="demo" element={<DemoPage />} />
            </Route>
            
            {/* Enhanced Authentication */}
            <Route path="/auth/*" element={<AuthPage />} />
            
            {/* Protected dashboard routes */}
            <Route path="/dashboard" element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="tutor/*" element={<TutorPage />} />
              <Route path="explorer/*" element={<ExplorerPage />} />
              <Route path="simulator/*" element={<SimulatorPage />} />
              <Route path="portfolio-lab/*" element={<PortfolioLabPage />} />
              <Route path="quiz-arena/*" element={<QuizArenaPage />} />
              <Route path="profile/*" element={<ProfilePage />} />
            </Route>
            
            {/* Catch all route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

export default App;