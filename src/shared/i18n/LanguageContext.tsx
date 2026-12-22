import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { enDictionary } from './en';
import { filDictionary } from './fil';
import type { SupportedLanguage, TranslationDictionary, TranslationKey } from './types';

export interface LanguageContextValue {
  readonly language: SupportedLanguage;
  readonly dictionary: TranslationDictionary;
  readonly setLanguage: (lang: SupportedLanguage) => void;
  readonly toggleLanguage: () => void;
  readonly t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const DICTIONARIES: Record<SupportedLanguage, TranslationDictionary> = {
  en: enDictionary,
  fil: filDictionary,
};

function formatMessage(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) {
    return template;
  }
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const replacement = vars[key];
    return replacement === undefined ? match : String(replacement);
  });
}

function readPersistedLanguage(): SupportedLanguage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const saved = window.localStorage.getItem(APP_CONFIG.languageStorageKey);
    return saved === 'fil' || saved === 'en' ? saved : null;
  } catch {
    return null;
  }
}

function persistLanguage(lang: SupportedLanguage): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(APP_CONFIG.languageStorageKey, lang);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  dictionary: enDictionary,
  setLanguage: () => undefined,
  toggleLanguage: () => undefined,
  t: (key, vars) => formatMessage(enDictionary[key], vars),
});

export interface LanguageProviderProps {
  readonly children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  // Always hydrate in deterministic 'en' first to avoid SSR/prerender hydration mismatch
  const [language, setLanguageState] = useState<SupportedLanguage>('en');

  useEffect(() => {
    const saved = readPersistedLanguage();
    if (saved && saved !== 'en') {
      setLanguageState(saved);
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((next: SupportedLanguage) => {
    setLanguageState(next);
    persistLanguage(next);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = next;
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: SupportedLanguage = prev === 'en' ? 'fil' : 'en';
      persistLanguage(next);
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = next;
      }
      return next;
    });
  }, []);

  const dictionary = DICTIONARIES[language];

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      formatMessage(dictionary[key] || enDictionary[key], vars),
    [dictionary],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      dictionary,
      setLanguage,
      toggleLanguage,
      t,
    }),
    [language, dictionary, setLanguage, toggleLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
