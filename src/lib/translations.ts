import ar from '@/locales/ar.json';
import en from '@/locales/en.json';

export type Language = 'ar' | 'en';

export const translations = {
  ar,
  en,
};

export const languageNames: Record<Language, string> = {
  ar: 'العربية',
  en: 'English',
};

export const direction: Record<Language, 'ltr' | 'rtl'> = {
  ar: 'rtl',
  en: 'ltr',
};

// Helper function to get nested translation value
export function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj) || path;
}

// Translation function
export function t(key: string, lang: Language = 'ar'): string {
  const translation = getNestedValue(translations[lang], key);
  return translation || getNestedValue(translations['ar'], key) || key;
}

