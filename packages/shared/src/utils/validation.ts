// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation
export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, one uppercase, one lowercase, one number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Phone number validation (US format)
export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?1?[-.\s]?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})$/;
  return phoneRegex.test(phone);
};

// Stock symbol validation
export const isValidStockSymbol = (symbol: string): boolean => {
  const symbolRegex = /^[A-Z]{1,5}$/;
  return symbolRegex.test(symbol.toUpperCase());
};

// URL validation
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Number validation helpers
export const isPositiveNumber = (value: number): boolean => {
  return typeof value === 'number' && value > 0 && !isNaN(value);
};

export const isNonNegativeNumber = (value: number): boolean => {
  return typeof value === 'number' && value >= 0 && !isNaN(value);
};

export const isPercentage = (value: number): boolean => {
  return typeof value === 'number' && value >= 0 && value <= 100 && !isNaN(value);
};

export const isDecimalPercentage = (value: number): boolean => {
  return typeof value === 'number' && value >= 0 && value <= 1 && !isNaN(value);
};

// Age validation
export const isValidAge = (age: number): boolean => {
  return Number.isInteger(age) && age >= 0 && age <= 150;
};

// Date validation
export const isValidDate = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
};

export const isFutureDate = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValidDate(dateObj) && dateObj.getTime() > Date.now();
};

export const isPastDate = (date: string | Date): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return isValidDate(dateObj) && dateObj.getTime() < Date.now();
};

// String validation
export const isNonEmptyString = (value: string): boolean => {
  return typeof value === 'string' && value.trim().length > 0;
};

export const hasMinLength = (value: string, minLength: number): boolean => {
  return typeof value === 'string' && value.length >= minLength;
};

export const hasMaxLength = (value: string, maxLength: number): boolean => {
  return typeof value === 'string' && value.length <= maxLength;
};

// Financial validation
export const isValidCurrency = (amount: number): boolean => {
  return isNonNegativeNumber(amount) && Number.isFinite(amount);
};

export const isValidInterestRate = (rate: number): boolean => {
  return typeof rate === 'number' && rate >= 0 && rate <= 1 && !isNaN(rate);
};

// Array validation
export const isNonEmptyArray = <T>(arr: T[]): boolean => {
  return Array.isArray(arr) && arr.length > 0;
};

// Object validation
export const hasRequiredFields = <T extends Record<string, any>>(
  obj: T,
  requiredFields: (keyof T)[]
): boolean => {
  return requiredFields.every(field => 
    obj.hasOwnProperty(field) && obj[field] !== null && obj[field] !== undefined
  );
};

// Validation result type
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Comprehensive validation functions
export const validateEmail = (email: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!isNonEmptyString(email)) {
    errors.push('Email is required');
  } else if (!isValidEmail(email)) {
    errors.push('Please enter a valid email address');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validatePassword = (password: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!isNonEmptyString(password)) {
    errors.push('Password is required');
  } else {
    if (!hasMinLength(password, 8)) {
      errors.push('Password must be at least 8 characters long');
    }
    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/(?=.*\d)/.test(password)) {
      errors.push('Password must contain at least one number');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateRetirementScenario = (scenario: {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnRate: number;
  inflationRate: number;
}): ValidationResult => {
  const errors: string[] = [];
  
  if (!isValidAge(scenario.currentAge)) {
    errors.push('Please enter a valid current age');
  }
  
  if (!isValidAge(scenario.retirementAge)) {
    errors.push('Please enter a valid retirement age');
  } else if (scenario.retirementAge <= scenario.currentAge) {
    errors.push('Retirement age must be greater than current age');
  }
  
  if (!isValidAge(scenario.lifeExpectancy)) {
    errors.push('Please enter a valid life expectancy');
  } else if (scenario.lifeExpectancy <= scenario.retirementAge) {
    errors.push('Life expectancy must be greater than retirement age');
  }
  
  if (!isNonNegativeNumber(scenario.currentSavings)) {
    errors.push('Current savings must be a non-negative number');
  }
  
  if (!isNonNegativeNumber(scenario.monthlyContribution)) {
    errors.push('Monthly contribution must be a non-negative number');
  }
  
  if (!isValidInterestRate(scenario.annualReturnRate)) {
    errors.push('Annual return rate must be between 0% and 100%');
  }
  
  if (!isValidInterestRate(scenario.inflationRate)) {
    errors.push('Inflation rate must be between 0% and 100%');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};