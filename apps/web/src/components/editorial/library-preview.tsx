"use client";

import { ShieldCheck } from "lucide-react";
import { EDITORIAL_PREVIEW_DATA } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { BookEditionCover } from "@/components/editorial/book-edition-cover";
import { Badge } from "@/components/ui/badge";

export function LibraryPreview() {
  const { locale, dict } = useLocale();

  return (
    <section
      id="library"
      className="border-b border-border-subtle bg-surface-subtle py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 border-b border-border-subtle pb-10 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-terracotta">
                {dict.library.sectionIndex}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-ivory-muted">
                {dict.library.eyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
              {dict.library.title}
            </h2>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <p className="text-sm leading-relaxed text-ivory-secondary sm:text-base">
              {dict.library.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="olive">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.library.verifiedRightsLabel}
              </Badge>
              <Badge variant="default">{dict.library.previewBadge}</Badge>
            </div>
          </div>
        </div>

        {/* Bookstore Shelf Header */}
        <div className="mt-10 flex items-center justify-between">
          <h3 className="font-editorial text-xl font-semibold text-ivory">
            {dict.library.collectionHeading}
          </h3>
          <span className="hidden font-mono text-xs text-ivory-muted sm:inline">
            04 {dict.library.editionLabel}
          </span>
        </div>

        {/* Curated Bookshelf Grid / Horizontal Scroll */}
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {EDITORIAL_PREVIEW_DATA.books.map((book) => (
            <article
              key={book.id}
              className="flex flex-col items-start gap-4 border-b border-border-subtle pb-6 lg:border-b-0 lg:pb-0"
            >
              <BookEditionCover book={book} size="md" className="w-full max-w-[200px]" />

              <div className="space-y-1.5 text-start">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-olive">
                  <span>{book.rightsBadge[locale]}</span>
                </div>
                <h4 className="font-editorial text-lg font-semibold text-ivory">
                  {book.title[locale]}
                </h4>
                <p className="text-xs font-medium text-ivory-secondary">
                  {book.author[locale]} · {book.genre[locale]}
                </p>
                <p className="text-xs leading-relaxed text-ivory-muted">
                  {book.note[locale]}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Subtle physical shelf ledge */}
        <div
          aria-hidden="true"
          className="mt-10 hidden h-2 w-full border-y border-border-strong bg-surface lg:block"
        />
      </div>
    </section>
  );
}
