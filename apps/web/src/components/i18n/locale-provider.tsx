"use client";

import * as React from "react";
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLocaleConfig,
  type SupportedLocale,
  type TranslationDictionary,
} from "@bookverse/config";

const LOCALE_STORAGE_KEY = "bookverse.locale";

interface LocaleContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  dict: TranslationDictionary;
  isRtl: boolean;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

function isSupportedLocale(value: string | null): value is SupportedLocale {
  return value === "en" || value === "ur";
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<SupportedLocale>(DEFAULT_LOCALE);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isSupportedLocale(saved)) {
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage access issues in restricted browser contexts.
    }
  }, []);

  React.useEffect(() => {
    const config = getLocaleConfig(locale);
    document.documentElement.lang = config.code;
    document.documentElement.dir = config.dir;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage write issues.
    }
  }, [locale]);

  const setLocale = React.useCallback((next: SupportedLocale) => {
    setLocaleState(next);
  }, []);

  const value = React.useMemo<LocaleContextValue>(() => {
    const config = getLocaleConfig(locale);
    return {
      locale,
      setLocale,
      dict: getDictionary(locale),
      isRtl: config.isRtl,
    };
  }, [locale, setLocale]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}
