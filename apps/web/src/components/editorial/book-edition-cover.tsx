"use client";

import type { EditorialBookPreview } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

interface BookEditionCoverProps {
  book: EditorialBookPreview;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BookEditionCover({
  book,
  size = "md",
  className,
}: BookEditionCoverProps) {
  const { locale, dict } = useLocale();

  const sizeClasses = {
    sm: "w-36 p-3.5",
    md: "w-44 p-4",
    lg: "w-52 p-5 sm:w-56",
  }[size];

  return (
    <div
      className={cn(
        "group relative aspect-[2/3] overflow-hidden rounded-book border border-border-strong bg-surface-folio shadow-book transition-transform duration-200 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        sizeClasses,
        className,
      )}
    >
      {/* Tactile clothbound spine crease */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 w-3 border-e border-black/30"
        style={{ backgroundColor: book.spineColor }}
      />
      {/* Top accent press rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: book.accentColor }}
      />

      <div className="relative flex h-full flex-col justify-between ps-3 text-start">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em] text-ivory-muted">
          <span className="truncate">{book.genre[locale]}</span>
          <span className="font-mono tabular-nums">{book.year}</span>
        </div>

        <div className="my-auto space-y-2 py-2">
          <div
            aria-hidden="true"
            className="h-px w-8"
            style={{ backgroundColor: book.accentColor }}
          />
          <h3
            className={cn(
              "font-editorial font-semibold text-ivory",
              size === "lg" ? "text-lg sm:text-xl" : "text-base",
            )}
          >
            {book.title[locale]}
          </h3>
        </div>

        <div className="space-y-1 border-t border-border-subtle pt-2.5">
          <p className="truncate text-xs text-ivory-secondary">
            {book.author[locale]}
          </p>
          <p className="text-[10px] tracking-wide text-ivory-muted">
            {dict.library.editionLabel} · {book.rightsBadge[locale]}
          </p>
        </div>
      </div>
    </div>
  );
}
