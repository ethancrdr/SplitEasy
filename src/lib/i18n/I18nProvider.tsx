'use client';

import * as React from 'react';
import { en } from './dictionaries/en';
import { es } from './dictionaries/es';
import type { Dictionary } from './types';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  type Locale,
} from './config';

const dictionaries: Record<Locale, Dictionary> = { en, es };

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = React.createContext<I18nContextValue | null>(null);

type Path<T> = T extends object
  ? { [K in keyof T & string]: Path<T[K]> | `${keyof T & string}` }
  : never;

function get(obj: Dictionary, path: string): unknown {
  const parts = path.split('.');
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return cur;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const v = vars[key];
    return v == null ? `{${key}}` : String(v);
  });
}

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (stored && (stored === 'en' || stored === 'es')) return stored;
    const nav = window.navigator?.language?.toLowerCase() ?? '';
    if (nav.startsWith('es')) return 'es';
    return DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<Locale>(DEFAULT_LOCALE);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setLocaleState(detectInitialLocale());
    setHydrated(true);
  }, []);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      /* noop */
    }
  }, []);

  React.useEffect(() => {
    if (hydrated && typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale, hydrated]);

  const t = React.useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
      const raw = get(dict, key);
      if (typeof raw === 'string') return interpolate(raw, vars);
      // fallback to EN
      const fallback = get(dictionaries[DEFAULT_LOCALE], key);
      if (typeof fallback === 'string') return interpolate(fallback, vars);
      return key;
    },
    [locale]
  );

  const value = React.useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = React.useContext(I18nContext);
  if (!ctx) {
    // Safe fallback so server-rendered pages don't crash before hydration
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (k: string) => k,
    };
  }
  return ctx;
}

export function useT() {
  return useI18n().t;
}

export type { Dictionary };
