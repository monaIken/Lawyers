'use client';

import { useEffect } from 'react';
import { useLanguageStore } from '@/stores/language-store';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguageStore();

  useEffect(() => {
    // Set initial direction based on stored language
    document.documentElement.dir = dir;
    document.documentElement.lang = dir === 'rtl' ? 'ar' : 'en';
  }, [dir]);

  return <>{children}</>;
}

