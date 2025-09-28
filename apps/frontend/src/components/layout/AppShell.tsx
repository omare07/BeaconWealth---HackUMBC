import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { toggleSidebar, setWindowSize } from '../../store/slices/uiSlice';
import { 
  Bars3Icon, 
  XMarkIcon,
  HomeIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  CalculatorIcon,
  CodeBracketIcon,
  TrophyIcon,
  UserIcon,
  Cog6ToothIcon,
  BellIcon,
} from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'AI Tutor', href: '/dashboard/tutor', icon: ChatBubbleLeftRightIcon },
  { name: 'Stock Explorer', href: '/dashboard/explorer', icon: MagnifyingGlassIcon },
  { name: 'Retirement Simulator', href: '/dashboard/simulator', icon: CalculatorIcon },
  { name: 'Portfolio Lab', href: '/dashboard/portfolio-lab', icon: CodeBracketIcon },
  { name: 'Quiz Arena', href: '/dashboard/quiz-arena', icon: TrophyIcon },
];

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { sidebarCollapsed, demoMode } = useAppSelector((state) => state.ui);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      dispatch(setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      }));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch]);

  // Auto-close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavigation = (href: string) => {
    navigate(href);
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleHamburgerClick = () => {
    if (window.innerWidth < 1024) {
      toggleMobileMenu();
    } else {
      dispatch(toggleSidebar());
    }
  };

  return (
    <div className="min-h-screen bg-background-primary text-text-primary">
      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-50 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar - Simple show/hide logic */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-background-card border-r border-border-primary shadow-lg
        transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarCollapsed ? 'lg:-translate-x-full' : ''}
      `}>
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between px-4 border-b border-border-primary">
            <div className="flex items-center">
              <img
                src="/Beacon Wealth - Banner.png"
                alt="BeaconWealth"
                className="h-8 w-auto"
              />
            </div>
            <button
              onClick={closeMobileMenu}
              className="lg:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Demo mode indicator */}
          {demoMode && (
            <div className="mx-4 mt-4 p-3 bg-primary-50 border border-primary-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-mono text-primary-600">DEMO MODE</span>
              </div>
              <p className="text-xs text-text-muted mt-1">
                Exploring with sample data
              </p>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || 
                             (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
              
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={`
                    w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg
                    transition-all duration-200 group
                    ${isActive
                      ? 'bg-primary-50 text-primary-600 border border-primary-200'
                      : 'text-text-secondary hover:text-text-primary hover:bg-background-secondary'
                    }
                  `}
                >
                  <item.icon className={`
                    w-5 h-5 mr-3 transition-colors duration-200
                    ${isActive ? 'text-primary-600' : 'text-text-muted group-hover:text-text-secondary'}
                  `} />
                  <span className="truncate">{item.name}</span>
                  {isActive && (
                    <div className="ml-auto w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* User section */}
          <div className="border-t border-border-primary p-4">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-600">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {user.email}
                  </p>
                </div>
                <button
                  onClick={() => handleNavigation('/dashboard/profile')}
                  className="p-1 text-text-secondary hover:text-text-primary transition-colors"
                >
                  <UserIcon className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavigation('/auth/login')}
                className="w-full btn-primary text-center"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={`
        transition-all duration-300 ease-in-out
        ${sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-64'}
      `}>
        {/* Top bar */}
        <header className="header-professional">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* Left side */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handleHamburgerClick}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-md"
                aria-label="Toggle menu"
              >
                <Bars3Icon className="w-6 h-6" />
              </button>
              
              {/* Breadcrumbs */}
              <nav className="hidden sm:flex items-center space-x-2 text-sm">
                <span className="text-text-muted">BeaconWealth</span>
                {location.pathname !== '/dashboard' && (
                  <>
                    <span className="text-text-muted">/</span>
                    <span className="text-primary-600 font-mono capitalize">
                      {location.pathname.split('/').pop()?.replace('-', ' ')}
                    </span>
                  </>
                )}
              </nav>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Demo mode toggle */}
              {demoMode && (
                <div className="hidden sm:flex items-center space-x-2 px-3 py-1 bg-primary-50 border border-primary-200 rounded-full">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-mono text-primary-600">DEMO</span>
                </div>
              )}

              {/* Notifications */}
              <button className="p-2 text-text-secondary hover:text-text-primary transition-colors relative">
                <BellIcon className="w-6 h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-error-500 rounded-full"></span>
              </button>

              {/* Settings */}
              <button
                onClick={() => handleNavigation('/dashboard/profile/settings')}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                <Cog6ToothIcon className="w-6 h-6" />
              </button>

              {/* User menu */}
              {isAuthenticated && user && (
                <button
                  onClick={() => handleNavigation('/dashboard/profile')}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-background-secondary transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-600">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  </div>
                  <span className="hidden md:block text-sm font-medium text-gray-900">
                    {user.firstName}
                  </span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>

      {/* Global loading overlay */}
      <div className="fixed bottom-4 right-4 z-50">
        {/* Connection status indicator */}
        <div className="flex items-center space-x-2 px-3 py-2 bg-background-card border border-border-primary rounded-lg shadow-sm">
          <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-mono text-text-secondary">ONLINE</span>
        </div>
      </div>
    </div>
  );
}