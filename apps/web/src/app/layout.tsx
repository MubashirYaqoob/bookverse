import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Newsreader,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Arabic,
} from "next/font/google";
import { BRAND_CONFIG, DEFAULT_LOCALE, getDictionary } from "@bookverse/config";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-ur-editorial",
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-ur-ui",
  display: "swap",
});

const defaultDict = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: `${BRAND_CONFIG.codename} — ${defaultDict.meta.siteTitleSuffix}`,
  description: defaultDict.meta.siteDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      dir="ltr"
      className={`dark ${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable} ${notoNastaliqUrdu.variable} ${notoSansArabic.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ivory antialiased selection:bg-terracotta/30 selection:text-ivory">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
