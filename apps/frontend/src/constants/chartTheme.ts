// T. Rowe Price Professional Chart Theme
// Modern finance dashboard color scheme and styling constants

export const TRowePriceColors = {
  // Primary Brand Colors
  primary: {
    blue: '#0074CC',
    blueLight: '#007BFF',
    blueDark: '#005BA3',
  },
  
  // Navy/Dark Blue Range
  navy: {
    dark: '#0B1E39',
    medium: '#142B4D',
    light: '#1E3A5F',
  },
  
  // Gold/Yellow Accent
  gold: {
    primary: '#F2B200',
    light: '#FFCC4D',
    dark: '#D49C00',
  },
  
  // Professional Grays
  gray: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
  },
  
  // Chart-specific colors
  chart: {
    // Performance indicators
    positive: '#10B981', // Green for gains
    negative: '#EF4444', // Red for losses
    neutral: '#6B7280',  // Gray for neutral
    
    // Data series colors (professional palette)
    series: [
      '#0074CC', // Primary blue
      '#F2B200', // Gold
      '#10B981', // Green
      '#EF4444', // Red
      '#8B5CF6', // Purple
      '#06B6D4', // Cyan
      '#F59E0B', // Amber
      '#EC4899', // Pink
    ],
    
    // Background and grid
    background: '#FFFFFF',
    backgroundDark: '#F8FAFC',
    grid: '#E2E8F0',
    gridDark: '#CBD5E1',
    
    // Text colors
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
  }
};

export const ChartTheme = {
  // Common chart styling
  common: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: {
      xs: 10,
      sm: 11,
      md: 12,
      lg: 14,
      xl: 16,
    },
    borderRadius: 8,
    strokeWidth: {
      thin: 1,
      medium: 2,
      thick: 3,
    },
    opacity: {
      low: 0.1,
      medium: 0.3,
      high: 0.7,
      full: 1.0,
    }
  },
  
  // Grid styling
  grid: {
    stroke: TRowePriceColors.chart.grid,
    strokeDasharray: '3 3',
    strokeWidth: 1,
    opacity: 0.6,
  },
  
  // Axis styling
  axis: {
    stroke: TRowePriceColors.chart.textSecondary,
    fontSize: 11,
    fontWeight: 500,
    tick: {
      fill: TRowePriceColors.chart.textSecondary,
      fontSize: 10,
    },
    label: {
      fill: TRowePriceColors.chart.textMuted,
      fontSize: 11,
      fontWeight: 500,
    }
  },
  
  // Tooltip styling
  tooltip: {
    backgroundColor: '#FFFFFF',
    border: `1px solid ${TRowePriceColors.gray[200]}`,
    borderRadius: 8,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    color: TRowePriceColors.chart.textPrimary,
    fontSize: 12,
    fontWeight: 500,
    padding: '12px',
  },
  
  // Legend styling
  legend: {
    fontSize: 11,
    fontWeight: 500,
    color: TRowePriceColors.chart.textSecondary,
    iconType: 'rect' as const,
    wrapperStyle: {
      paddingTop: '16px',
      fontSize: '11px',
      fontWeight: 500,
    }
  },
  
  // Line chart specific
  line: {
    strokeWidth: 2.5,
    dot: {
      r: 4,
      strokeWidth: 2,
      fill: '#FFFFFF',
    },
    activeDot: {
      r: 5,
      strokeWidth: 2,
      fill: '#FFFFFF',
    }
  },
  
  // Bar chart specific
  bar: {
    radius: [4, 4, 0, 0] as [number, number, number, number],
    minHeight: 1,
  },
  
  // Area chart specific
  area: {
    fillOpacity: 0.1,
    strokeWidth: 2,
  },
  
  // Pie chart specific
  pie: {
    innerRadius: 60,
    outerRadius: 120,
    paddingAngle: 2,
    cornerRadius: 4,
  }
};

// Utility functions for chart styling
export const getSeriesColor = (index: number): string => {
  return TRowePriceColors.chart.series[index % TRowePriceColors.chart.series.length];
};

export const getPerformanceColor = (value: number): string => {
  if (value > 0) return TRowePriceColors.chart.positive;
  if (value < 0) return TRowePriceColors.chart.negative;
  return TRowePriceColors.chart.neutral;
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPercentage = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value / 100);
};

export const formatCompactNumber = (value: number): string => {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
  return formatCurrency(value);
};

// Chart container styling
export const ChartContainer = {
  padding: '24px',
  backgroundColor: TRowePriceColors.chart.background,
  borderRadius: ChartTheme.common.borderRadius,
  border: `1px solid ${TRowePriceColors.gray[200]}`,
  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
};

// Responsive breakpoints for charts
export const ChartBreakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

// Chart height presets
export const ChartHeights = {
  xs: 200,
  sm: 250,
  md: 300,
  lg: 400,
  xl: 500,
};