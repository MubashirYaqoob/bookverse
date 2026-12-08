"use client";

import { LOCALE_METADATA, type SupportedLocale } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

const LOCALES: readonly SupportedLocale[] = ["en", "ur"];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, dict } = useLocale();

  return (
    <div
      role="group"
      aria-label={dict.nav.languageLabel}
      className={cn(
        "inline-flex items-center rounded-sm border border-border-subtle bg-surface-subtle p-0.5",
        className,
      )}
    >
      {LOCALES.map((code) => {
        const meta = LOCALE_METADATA[code];
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            lang={meta.code}
            className={cn(
              "min-h-[34px] rounded-xs px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta",
              active
                ? "bg-surface-elevated text-ivory"
                : "text-ivory-muted hover:text-ivory",
            )}
          >
            {meta.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
