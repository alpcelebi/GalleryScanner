import { createContext, useContext } from 'react';

import { APP_CONFIG } from '../constants/config';
import { en } from './locales/en';
import { tr } from './locales/tr';

export type Language = 'tr' | 'en';
export type Translations = typeof tr;

const translations: Record<Language, Translations> = {
  tr,
  en,
};

export function getTranslations(lang: Language): Translations {
  return translations[lang];
}

export function interpolate(
  template: string,
  vars: Record<string, string | number> = {}
): string {
  return Object.entries(vars).reduce((result, [key, value]) => {
    return result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }, template);
}

export interface I18nContextType {
  lang: Language;
  t: Translations;
  setLanguage: (lang: Language) => void | Promise<void>;
}

export const I18nContext = createContext<I18nContextType>({
  lang: APP_CONFIG.DEFAULT_LANGUAGE,
  t: tr,
  setLanguage: () => undefined,
});

export function useI18n(): I18nContextType {
  return useContext(I18nContext);
}
