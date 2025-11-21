import strings from '../locales';

export const getTranslation = (key: string, language: string = 'en'): string => {
  try {
    const translatedString = strings.getString(key, language);
    return translatedString || key;
  } catch (error) {
    console.warn(`Translation not found for key: ${key}`);
    return key;
  }
};

export const setLanguage = (language: string) => {
  strings.setLanguage(language);
};

export const getCurrentLanguage = (): string => {
  return strings.getLanguage();
};

export const getSupportedLanguages = (): string[] => {
  return Object.keys(strings);
};

// Helper functions for common translations
export const t = (key: string, language?: string) => getTranslation(key, language);

// Translation helpers for dynamic content
export const translateWithParams = (key: string, params: Record<string, string>, language?: string): string => {
  const template = getTranslation(key, language);
  
  // Simple parameter replacement
  let translated = template;
  Object.keys(params).forEach(param => {
    translated = translated.replace(`{${param}}`, params[param]);
  });
  
  return translated;
};

// Currency formatting with localization
export const formatCurrency = (amount: number, currency: string = 'INR', language?: string): string => {
  const locale = getLocaleFromLanguage(language || getCurrentLanguage());
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: currency === 'INR' ? 2 : 2,
  }).format(amount);
};

// Date formatting with localization
export const formatDate = (date: Date | string, format: 'short' | 'long' | 'relative' = 'short', language?: string): string => {
  const locale = getLocaleFromLanguage(language || getCurrentLanguage());
  
  if (format === 'relative') {
    // For relative dates, we'd need a library like date-fns
    // For now, just return a formatted date
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString(locale);
  }
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (format === 'long') {
    return dateObj.toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  
  return dateObj.toLocaleDateString(locale);
};

// Number formatting with localization
export const formatNumber = (number: number, language?: string): string => {
  const locale = getLocaleFromLanguage(language || getCurrentLanguage());
  
  return new Intl.NumberFormat(locale).format(number);
};

// Percentage formatting with localization
export const formatPercentage = (percentage: number, language?: string): string => {
  const locale = getLocaleFromLanguage(language || getCurrentLanguage());
  
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(percentage / 100);
};

// Language to locale mapping
const getLocaleFromLanguage = (language: string): string => {
  const languageToLocale: Record<string, string> = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'bhojpuri': 'hi-IN', // Bhojpuri uses Hindi locale
    'ta': 'ta-IN',
    'te': 'te-IN',
    'kn': 'kn-IN',
    'bn': 'bn-IN',
    'mr': 'mr-IN',
  };
  
  return languageToLocale[language] || 'en-US';
};

// Language display names
export const getLanguageDisplayName = (code: string): string => {
  const displayNames: Record<string, string> = {
    'en': 'English',
    'hi': 'हिंदी (Hindi)',
    'bhojpuri': 'भोजपुरी (Bhojpuri)',
    'ta': 'தமிழ் (Tamil)',
    'te': 'తెలుగు (Telugu)',
    'kn': 'ಕನ್ನಡ (Kannada)',
    'bn': 'বাংলা (Bengali)',
    'mr': 'मराठी (Marathi)',
  };
  
  return displayNames[code] || code;
};

// Text direction (for RTL languages if any)
export const getTextDirection = (language: string): 'ltr' | 'rtl' => {
  const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
  return rtlLanguages.includes(language) ? 'rtl' : 'ltr';
};