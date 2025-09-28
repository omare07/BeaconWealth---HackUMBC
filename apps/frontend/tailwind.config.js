/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui-components/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Professional Primary Blues - T. Rowe Price Inspired
        primary: {
          50: '#f0f8ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0074CC', // Main brand blue
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        // Navy/Dark Blues - Authority & Depth
        navy: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569', // Navy light
          700: '#334155',
          800: '#142B4D', // Navy
          900: '#0B1E39', // Navy dark
          950: '#081729', // Navy darker
        },
        // Gold/Yellow - Premium & Success
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#FFCC4D', // Gold light
          500: '#F2B200', // Primary gold
          600: '#d97706',
          700: '#b45309', // Gold dark
          800: '#92400e',
          900: '#78350f',
        },
        // Professional Neutrals
        gray: {
          50: '#F4F4F4',   // Light gray
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#222222',   // Dark gray
          900: '#111111',   // Black
        },
        // Semantic Colors
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#FFCC4D',
          500: '#F2B200',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        info: {
          50: '#f0f8ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0074CC',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        // Theme-aware colors
        background: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          elevated: 'var(--bg-elevated)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          accent: 'var(--text-accent)',
        },
        border: {
          primary: 'var(--border-primary)',
          secondary: 'var(--border-secondary)',
          accent: 'var(--border-accent)',
        },
      },
      fontFamily: {
        // Professional typography system
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Georgia', 'Times New Roman', 'Times', 'serif'],
        mono: ['JetBrains Mono', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
        display: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
        // Professional display sizes
        'display-2xl': ['clamp(3.5rem, 8vw, 7rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-xl': ['clamp(2.5rem, 6vw, 4.5rem)', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'heading-xl': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.3' }],
        'heading-lg': ['clamp(1.5rem, 2.5vw, 2rem)', { lineHeight: '1.3' }],
        'heading-md': ['clamp(1.25rem, 2vw, 1.5rem)', { lineHeight: '1.4' }],
        'body-xl': ['1.25rem', { lineHeight: '1.6' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        'financial-lg': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'financial-md': ['1.5rem', { lineHeight: '1.3' }],
        'financial-sm': ['1rem', { lineHeight: '1.4' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
      },
      animation: {
        // Professional animations
        'slide-up': 'slide-up 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        'slide-down': 'slide-down 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        'fade-in': 'fade-in 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        'scale-in': 'scale-in 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
        'bounce-subtle': 'bounce-subtle 2s infinite',
        'hover-lift': 'hover-lift 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        'spin-elegant': 'spin-elegant 1s linear infinite',
        'chart-draw': 'chart-draw 1.5s cubic-bezier(0.19, 1, 0.22, 1) forwards',
        'count-up': 'count-up 0.6s cubic-bezier(0.25, 1, 0.5, 1) forwards',
        'skeleton-pulse': 'skeleton-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'slide-up': {
          'from': { 
            opacity: '0',
            transform: 'translateY(20px)',
          },
          'to': { 
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'slide-down': {
          'from': { 
            opacity: '0',
            transform: 'translateY(-20px)',
          },
          'to': { 
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'fade-in': {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        'scale-in': {
          'from': { 
            opacity: '0',
            transform: 'scale(0.9)',
          },
          'to': { 
            opacity: '1',
            transform: 'scale(1)',
          },
        },
        'bounce-subtle': {
          '0%, 100%': {
            transform: 'translateY(0)',
            animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)',
          },
          '50%': {
            transform: 'translateY(-5px)',
            animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)',
          },
        },
        'hover-lift': {
          'from': { transform: 'translateY(0) rotateX(0deg)' },
          'to': { transform: 'translateY(-8px) rotateX(5deg)' },
        },
        'spin-elegant': {
          'from': { transform: 'rotate(0deg)' },
          'to': { transform: 'rotate(360deg)' },
        },
        'chart-draw': {
          'from': {
            strokeDasharray: '1000',
            strokeDashoffset: '1000',
          },
          'to': {
            strokeDasharray: '1000',
            strokeDashoffset: '0',
          },
        },
        'count-up': {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        'skeleton-pulse': {
          '0%': { opacity: '1' },
          '50%': { opacity: '0.4' },
          '100%': { opacity: '1' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        // Professional shadow system
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'DEFAULT': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        'primary': '0 4px 14px 0 rgba(0, 116, 204, 0.15)',
        'primary-lg': '0 10px 25px rgba(0, 116, 204, 0.15)',
        'gold': '0 4px 14px 0 rgba(242, 178, 0, 0.15)',
        'gold-lg': '0 10px 25px rgba(242, 178, 0, 0.15)',
        'success': '0 4px 14px 0 rgba(34, 197, 94, 0.15)',
        'error': '0 4px 14px 0 rgba(239, 68, 68, 0.15)',
        // Theme-aware shadows
        'card': 'var(--shadow-md)',
        'card-hover': 'var(--shadow-lg)',
      },
      borderRadius: {
        'sm': '0.125rem',
        'DEFAULT': '0.25rem',
        'md': '0.375rem',
        'lg': '0.5rem',
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg, #0074CC 0%, #38bdf8 100%)',
        'gradient-premium': 'linear-gradient(135deg, #0B1E39 0%, #142B4D 50%, #0074CC 100%)',
        'gradient-gold': 'linear-gradient(135deg, #F2B200 0%, #FFCC4D 100%)',
        'hero-pattern': 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'><defs><pattern id=\'grid\' width=\'10\' height=\'10\' patternUnits=\'userSpaceOnUse\'><path d=\'M 10 0 L 0 0 0 10\' fill=\'none\' stroke=\'%23e2e8f0\' stroke-width=\'0.5\'/></pattern></defs><rect width=\'100\' height=\'100\' fill=\'url(%23grid)\'/></svg>")',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'elegant': 'cubic-bezier(0.25, 1, 0.5, 1)',
        'professional': 'cubic-bezier(0.19, 1, 0.22, 1)',
      },
      screens: {
        'xs': '475px',
        '3xl': '1600px',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
      aspectRatio: {
        '4/3': '4 / 3',
        '3/2': '3 / 2',
        '2/3': '2 / 3',
        '9/16': '9 / 16',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    function({ addUtilities, addComponents, theme }) {
      addUtilities({
        // Professional transitions
        '.transition-smooth': {
          transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
        },
        '.transition-elegant': {
          transition: 'all 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        },
        '.transition-professional': {
          transition: 'all 0.2s cubic-bezier(0.19, 1, 0.22, 1)',
        },
        // Professional hover effects
        '.hover-lift': {
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 25px rgba(0, 116, 204, 0.15)',
          },
        },
        '.hover-lift-lg': {
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 40px rgba(0, 116, 204, 0.15)',
          },
        },
        // Professional glow effects
        '.glow-primary': {
          boxShadow: '0 0 0 1px rgba(0, 116, 204, 0.1)',
          transition: 'box-shadow 0.2s ease',
          '&:hover': {
            boxShadow: '0 0 0 1px rgba(0, 116, 204, 0.2), 0 4px 12px rgba(0, 116, 204, 0.15)',
          },
        },
        '.glow-gold': {
          boxShadow: '0 0 0 1px rgba(242, 178, 0, 0.1)',
          transition: 'box-shadow 0.2s ease',
          '&:hover': {
            boxShadow: '0 0 0 1px rgba(242, 178, 0, 0.2), 0 4px 12px rgba(242, 178, 0, 0.15)',
          },
        },
        // Typography utilities
        '.text-balance': {
          textWrap: 'balance',
        },
        '.text-pretty': {
          textWrap: 'pretty',
        },
        // Accessibility utilities
        '.sr-only': {
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: '0',
        },
        '.not-sr-only': {
          position: 'static',
          width: 'auto',
          height: 'auto',
          padding: '0',
          margin: '0',
          overflow: 'visible',
          clip: 'auto',
          whiteSpace: 'normal',
        },
        // Focus utilities
        '.focus-ring': {
          '&:focus': {
            outline: '2px solid var(--text-accent)',
            outlineOffset: '2px',
          },
          '&:focus:not(:focus-visible)': {
            outline: 'none',
          },
          '&:focus-visible': {
            outline: '2px solid var(--text-accent)',
            outlineOffset: '2px',
            boxShadow: '0 0 0 4px rgba(0, 116, 204, 0.15)',
          },
        },
      });

      addComponents({
        // Professional button components
        '.btn': {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: theme('fontFamily.sans'),
          fontWeight: '500',
          transition: 'all 0.2s ease',
          borderRadius: theme('borderRadius.md'),
          cursor: 'pointer',
          '&:focus': {
            outline: '2px solid var(--text-accent)',
            outlineOffset: '2px',
          },
          '&:disabled': {
            opacity: '0.5',
            cursor: 'not-allowed',
          },
        },
        '.btn-primary': {
          backgroundColor: 'var(--primary-blue)',
          color: 'var(--white)',
          border: '1px solid var(--primary-blue)',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--primary-blue-dark)',
            borderColor: 'var(--primary-blue-dark)',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px rgba(0, 116, 204, 0.3)',
          },
        },
        '.btn-secondary': {
          backgroundColor: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-primary)',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-accent)',
            color: 'var(--text-accent)',
          },
        },
        '.btn-outline': {
          backgroundColor: 'transparent',
          color: 'var(--text-accent)',
          border: '1px solid var(--border-accent)',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--text-accent)',
            color: 'var(--white)',
            transform: 'translateY(-1px)',
          },
        },
        '.btn-ghost': {
          backgroundColor: 'transparent',
          color: 'var(--text-secondary)',
          border: '1px solid transparent',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
          },
        },
        '.btn-premium': {
          background: 'var(--gradient-gold)',
          color: 'var(--navy-dark)',
          border: '1px solid var(--gold)',
          fontWeight: '600',
          '&:hover:not(:disabled)': {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px rgba(242, 178, 0, 0.3)',
          },
        },
        // Professional card components
        '.card': {
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          borderRadius: theme('borderRadius.xl'),
          transition: 'all 0.2s ease',
        },
        '.card-elevated': {
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          borderRadius: theme('borderRadius.xl'),
          boxShadow: 'var(--shadow-md)',
          transition: 'all 0.2s ease',
        },
        '.card-interactive': {
          cursor: 'pointer',
          '&:hover': {
            borderColor: 'var(--border-accent)',
            boxShadow: '0 4px 12px rgba(0, 116, 204, 0.1)',
            transform: 'translateY(-2px)',
          },
        },
        '.card-premium': {
          backgroundColor: 'var(--bg-card)',
          border: '2px solid var(--gold)',
          borderRadius: theme('borderRadius.xl'),
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            height: '4px',
            background: 'var(--gradient-gold)',
          },
        },
        // Professional header
        '.header-professional': {
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--border-primary)',
          position: 'sticky',
          top: '0',
          zIndex: '50',
          transition: 'all 0.2s ease',
          '[data-theme="dark"] &': {
            background: 'rgba(8, 23, 41, 0.95)',
          },
          '&.scrolled': {
            background: 'rgba(255, 255, 255, 0.98)',
            boxShadow: 'var(--shadow-sm)',
            '[data-theme="dark"] &': {
              background: 'rgba(8, 23, 41, 0.98)',
            },
          },
        },
      });
    },
  ],
}