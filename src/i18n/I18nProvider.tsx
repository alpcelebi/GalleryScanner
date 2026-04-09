import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';

import { APP_CONFIG } from '../constants/config';
import { I18nContext, Language, getTranslations } from './i18n';

const LANG_STORAGE_KEY = '@facelocal_language';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(APP_CONFIG.DEFAULT_LANGUAGE);

  useEffect(() => {
    async function loadLanguage() {
      try {
        const stored = await AsyncStorage.getItem(LANG_STORAGE_KEY);
        if (stored === 'tr' || stored === 'en') {
          setLang(stored);
        }
      } catch (error) {
        console.warn('[I18nProvider] Failed to load language preference:', error);
      }
    }

    void loadLanguage();
  }, []);

  async function setLanguage(nextLanguage: Language) {
    setLang(nextLanguage);
    try {
      await AsyncStorage.setItem(LANG_STORAGE_KEY, nextLanguage);
    } catch (error) {
      console.warn('[I18nProvider] Failed to persist language preference:', error);
    }
  }

  return (
    <I18nContext.Provider
      value={{
        lang,
        t: getTranslations(lang),
        setLanguage,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}
