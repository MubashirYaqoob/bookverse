import * as React from "react";
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLocaleConfig,
  type SupportedLocale,
  type TranslationDictionary,
} from "@bookverse/config";

interface MobileLocaleContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  dict: TranslationDictionary;
  isRtl: boolean;
  writingDirection: "ltr" | "rtl";
  textAlign: "left" | "right";
  rowDirection: "row" | "row-reverse";
}

const MobileLocaleContext = React.createContext<MobileLocaleContextValue | null>(
  null,
);

export function MobileLocaleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocale] = React.useState<SupportedLocale>(DEFAULT_LOCALE);

  const value = React.useMemo<MobileLocaleContextValue>(() => {
    const config = getLocaleConfig(locale);
    return {
      locale,
      setLocale,
      dict: getDictionary(locale),
      isRtl: config.isRtl,
      writingDirection: config.dir,
      textAlign: config.isRtl ? "right" : "left",
      rowDirection: config.isRtl ? "row-reverse" : "row",
    };
  }, [locale]);

  return (
    <MobileLocaleContext.Provider value={value}>
      {children}
    </MobileLocaleContext.Provider>
  );
}

export function useMobileLocale(): MobileLocaleContextValue {
  const ctx = React.useContext(MobileLocaleContext);
  if (!ctx) {
    throw new Error("useMobileLocale must be used within a MobileLocaleProvider");
  }
  return ctx;
}
