'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Locale } from '../types/portfolio';
import { en, type Dictionary } from './en';
import { id } from './id';

const STORAGE_KEY = 'yusuf-cinema-lang';
const LOCALE_EVENT = 'yusuf-cinema-lang-change';

function subscribeStoredLocale(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(LOCALE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(LOCALE_EVENT, callback);
  };
}

function readStoredLocale(): Locale | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'id' || stored === 'en') return stored;
  } catch {
    // Ignore storage failures
  }
  return null;
}

function readServerLocale(): Locale | null {
  return null;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [explicitLocale, setExplicitLocale] = useState<Locale | null>(initialLocale ?? null);
  const storedLocale = useSyncExternalStore(
    subscribeStoredLocale,
    readStoredLocale,
    readServerLocale,
  );

  const locale: Locale = explicitLocale ?? storedLocale ?? 'en';

  useEffect(() => {
    document.documentElement.lang = locale;
    if (initialLocale) {
      try {
        window.localStorage.setItem(STORAGE_KEY, initialLocale);
      } catch {
        // Ignore storage errors
      }
    }
  }, [locale, initialLocale]);

  const setLocale = useCallback((next: Locale) => {
    setExplicitLocale(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new Event(LOCALE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    const next: Locale = locale === 'en' ? 'id' : 'en';
    setLocale(next);
  }, [locale, setLocale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: locale === 'id' ? id : en,
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
