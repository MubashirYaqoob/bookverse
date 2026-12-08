"use client";

import { ArrowUp } from "lucide-react";
import { BRAND_CONFIG } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { LanguageSwitcher } from "@/components/editorial/language-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function EditorialFooter({ brandCodename }: { brandCodename: string }) {
  const { dict } = useLocale();

  return (
    <footer className="bg-canvas">
      {/* Closing Editorial Callout */}
      <div className="border-b border-border-subtle py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-4">
            <Badge variant="olive">{dict.closing.eyebrow}</Badge>
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
              {dict.closing.title}
            </h2>
            <p className="text-sm leading-relaxed text-ivory-secondary sm:text-base">
              {dict.closing.description}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <Button asChild variant="outline" size="lg">
              <a href="#discover">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                <span>{dict.closing.primaryAction}</span>
              </a>
            </Button>
            <span className="font-mono text-xs text-ivory-muted">
              {dict.closing.milestoneNote}
            </span>
          </div>
        </div>
      </div>

      {/* Colophon Footer */}
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-12">
        <div className="space-y-3 md:col-span-5">
          <p className="font-serif text-xl font-semibold text-ivory">
            {brandCodename || BRAND_CONFIG.codename}
          </p>
          <p className="text-xs leading-relaxed text-ivory-secondary">
            {dict.footer.codenameNotice}
          </p>
          <p className="font-mono text-[11px] text-ivory-muted">
            {dict.footer.architectureNote}
          </p>
        </div>

        <div className="space-y-3 md:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wider text-ivory-muted">
            {dict.footer.navigationTitle}
          </p>
          <ul className="space-y-2 text-xs text-ivory-secondary">
            <li>
              <a href="#discover" className="hover:text-ivory">
                {dict.nav.discover}
              </a>
            </li>
            <li>
              <a href="#library" className="hover:text-ivory">
                {dict.nav.library}
              </a>
            </li>
            <li>
              <a href="#communities" className="hover:text-ivory">
                {dict.nav.communities}
              </a>
            </li>
            <li>
              <a href="#people" className="hover:text-ivory">
                {dict.nav.people}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wider text-ivory-muted">
            {dict.footer.languagesTitle}
          </p>
          <LanguageSwitcher />
        </div>

        <div className="space-y-3 md:col-span-3">
          <p className="text-xs font-medium uppercase tracking-wider text-ivory-muted">
            {dict.footer.foundationTitle}
          </p>
          <p className="text-xs leading-relaxed text-ivory-secondary">
            {dict.footer.foundationStatus}
          </p>
        </div>
      </div>
    </footer>
  );
}
