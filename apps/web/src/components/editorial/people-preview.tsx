"use client";

import { BookOpen } from "lucide-react";
import { EDITORIAL_PREVIEW_DATA } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";

export function PeoplePreview() {
  const { locale, dict } = useLocale();

  return (
    <section
      id="people"
      className="border-b border-border-subtle bg-surface-subtle py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-terracotta">
                {dict.people.sectionIndex}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-ivory-muted">
                {dict.people.eyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
              {dict.people.title}
            </h2>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <p className="text-sm leading-relaxed text-ivory-secondary sm:text-base">
              {dict.people.subtitle}
            </p>
            <p className="text-xs text-ivory-muted">{dict.people.previewNotice}</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {EDITORIAL_PREVIEW_DATA.readers.map((reader) => (
            <article
              key={reader.id}
              className="flex flex-col justify-between rounded-sm border border-border-subtle bg-canvas p-6 transition-colors duration-150 hover:border-border-strong"
            >
              <div>
                <div className="flex items-center gap-3.5 border-b border-border-subtle pb-4">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-border-strong font-serif text-sm font-semibold text-ivory"
                    style={{ backgroundColor: `${reader.accentColor}24` }}
                    aria-hidden="true"
                  >
                    {reader.initials}
                  </div>
                  <div className="min-w-0 text-start">
                    <h3 className="truncate font-editorial text-lg font-semibold text-ivory">
                      {reader.name[locale]}
                    </h3>
                    <p
                      dir="ltr"
                      className="truncate font-mono text-xs text-ivory-muted"
                    >
                      {reader.handle}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ivory-secondary">
                  {reader.bio[locale]}
                </p>

                <div className="mt-5 space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-ivory-muted">
                    {dict.people.sharedInterestsLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {reader.interests[locale].map((interest) => (
                      <Badge key={interest} variant="default">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-border-subtle pt-4 text-xs">
                <div>
                  <span className="text-ivory-muted">
                    {dict.people.favouriteAuthorsLabel}:{" "}
                  </span>
                  <span className="text-ivory-secondary">
                    {reader.favouriteAuthors[locale]}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-olive">
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {dict.people.currentlyReadingLabel}: {reader.readingNow[locale]}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
