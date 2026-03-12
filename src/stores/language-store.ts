'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Language, t as translate, direction } from '@/lib/translations';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: 'ltr' | 'rtl';
  t: (key: string) => string;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'ar',
      dir: 'rtl',
      
      setLanguage: (lang: Language) => {
        set({ 
          language: lang, 
          dir: direction[lang] 
        });
      },
      
      t: (key: string) => {
        return translate(key, get().language);
      },
    }),
    {
      name: 'language-storage',
    }
  )
);

