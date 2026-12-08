"use client";

import { ArrowDownRight, ArrowUpRight, BookMarked } from "lucide-react";
import { EDITORIAL_PREVIEW_DATA } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { BookEditionCover } from "@/components/editorial/book-edition-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const { dict, isRtl } = useLocale();
  const [leadBook, secondBook, thirdBook] = EDITORIAL_PREVIEW_DATA.books;

  return (
    <section
      id="discover"
      className="relative overflow-hidden border-b border-border-subtle bg-canvas"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-24">
        {/* Editorial Left/Start Column */}
        <div className="animate-editorial-in space-y-7 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="terracotta">{dict.nav.previewModeBadge}</Badge>
            <span className="font-mono text-xs tracking-wider text-ivory-muted">
              {dict.hero.eyebrow}
            </span>
          </div>

          <h1 className="font-editorial text-4xl font-semibold tracking-tight text-ivory sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
            {dict.hero.headline}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ivory-secondary sm:text-lg">
            {dict.hero.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Button asChild size="lg">
              <a href="#library">
                <span>{dict.hero.primaryCta}</span>
                {isRtl ? (
                  <ArrowDownRight className="h-4 w-4 scale-x-[-1]" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                )}
              </a>
            </Button>

            <Button asChild variant="outline" size="lg">
              <a href="#communities">{dict.hero.secondaryCta}</a>
            </Button>
          </div>

          <div className="flex flex-col gap-2 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-xs tracking-wide text-brass">
              {dict.hero.coreLoop}
            </span>
            <span className="text-xs text-ivory-muted">
              {dict.hero.curatorialNote}
            </span>
          </div>
        </div>

        {/* Overlapping Physical Book-Cover Composition */}
        <div className="relative lg:col-span-5">
          <div className="rounded-md border border-border-subtle bg-surface-subtle p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-border-subtle pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-ivory-muted">
                <BookMarked className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                {dict.hero.featuredShelfLabel}
              </span>
              <span className="font-mono text-[11px] text-ivory-muted">
                01–03
              </span>
            </div>

            <div className="relative flex min-h-[340px] items-center justify-center sm:min-h-[380px]">
              {thirdBook ? (
                <div className="absolute end-2 top-4 hidden rotate-3 opacity-80 sm:block">
                  <BookEditionCover book={thirdBook} size="sm" />
                </div>
              ) : null}

              {secondBook ? (
                <div className="absolute start-2 bottom-3 -rotate-3 opacity-90">
                  <BookEditionCover book={secondBook} size="sm" />
                </div>
              ) : null}

              {leadBook ? (
                <div className="relative z-10">
                  <BookEditionCover book={leadBook} size="lg" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
