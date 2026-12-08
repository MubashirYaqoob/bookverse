"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import { BRAND_CONFIG } from "@bookverse/config";
import { useLocale } from "@/components/i18n/locale-provider";
import { LanguageSwitcher } from "@/components/editorial/language-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function EditorialNavbar({ brandCodename }: { brandCodename: string }) {
  const { dict } = useLocale();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [authNoticeVisible, setAuthNoticeVisible] = React.useState(false);

  const navLinks = [
    { href: "#discover", label: dict.nav.discover },
    { href: "#library", label: dict.nav.library },
    { href: "#communities", label: dict.nav.communities },
    { href: "#people", label: dict.nav.people },
  ];

  const handlePreviewAuthClick = () => {
    setAuthNoticeVisible((prev) => !prev);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          <a
            href="#discover"
            className="font-serif text-xl font-semibold tracking-tight text-ivory transition-colors hover:text-terracotta-hover"
          >
            {brandCodename || BRAND_CONFIG.codename}
          </a>
          <Badge variant="brass" className="hidden sm:inline-flex">
            {dict.nav.codenameTag}
          </Badge>
        </div>

        <nav
          aria-label={dict.footer.navigationTitle}
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ivory-secondary transition-colors duration-150 hover:text-ivory"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LanguageSwitcher />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handlePreviewAuthClick}
          >
            {dict.nav.signIn}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePreviewAuthClick}
          >
            {dict.nav.getStarted}
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={dict.footer.navigationTitle}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border-subtle bg-surface text-ivory"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {authNoticeVisible ? (
        <div className="border-t border-border-subtle bg-surface-elevated px-5 py-2.5 text-center text-xs text-ivory-secondary sm:px-8">
          <span className="font-medium text-terracotta-hover">
            {dict.nav.previewModeBadge}:
          </span>{" "}
          {dict.nav.authNotice}
        </div>
      ) : null}

      {menuOpen ? (
        <div className="border-t border-border-subtle bg-surface px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-ivory-secondary hover:text-ivory"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-border-subtle pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={handlePreviewAuthClick}
              >
                {dict.nav.signIn}
              </Button>
              <Button
                type="button"
                size="sm"
                className="flex-1"
                onClick={handlePreviewAuthClick}
              >
                {dict.nav.getStarted}
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
