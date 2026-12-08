"use client";

import { MessageSquareQuote, Users } from "lucide-react";
import { EDITORIAL_PREVIEW_DATA } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";

export function CommunitiesPreview() {
  const { locale, dict } = useLocale();

  return (
    <section
      id="communities"
      className="border-b border-border-subtle bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-terracotta">
                {dict.communities.sectionIndex}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-ivory-muted">
                {dict.communities.eyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
              {dict.communities.title}
            </h2>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <p className="text-sm leading-relaxed text-ivory-secondary sm:text-base">
              {dict.communities.subtitle}
            </p>
            <Badge variant="brass">{dict.communities.previewBadge}</Badge>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {EDITORIAL_PREVIEW_DATA.communities.map((community) => (
            <article
              key={community.id}
              className="flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-6 transition-colors duration-150 hover:border-border-strong"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-none"
                    style={{ backgroundColor: community.accentColor }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-ivory-muted">
                    {community.topic[locale]}
                  </span>
                </div>

                <h3 className="mt-5 font-editorial text-2xl font-semibold text-ivory">
                  {community.name[locale]}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory-secondary">
                  {community.description[locale]}
                </p>
              </div>

              <div className="mt-6 space-y-4">
                <div className="border-s-2 border-terracotta/70 bg-surface-elevated/70 p-3.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ivory-muted">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                    {dict.communities.sampleThreadLabel}
                  </p>
                  <p className="text-xs leading-relaxed text-ivory">
                    {community.promptSnippet[locale]}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-ivory-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {community.illustrativeMembers[locale]}
                  </span>
                  <span>{dict.communities.illustrativeCountNote}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
