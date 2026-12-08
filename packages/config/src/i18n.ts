export type SupportedLocale = "en" | "ur";
export type TextDirection = "ltr" | "rtl";

export interface LocaleConfig {
  code: SupportedLocale;
  nativeLabel: string;
  shortLabel: string;
  dir: TextDirection;
  isRtl: boolean;
}

export const DEFAULT_LOCALE: SupportedLocale = "en";

export const LOCALE_METADATA: Record<SupportedLocale, LocaleConfig> = {
  en: {
    code: "en",
    nativeLabel: "English",
    shortLabel: "EN",
    dir: "ltr",
    isRtl: false,
  },
  ur: {
    code: "ur",
    nativeLabel: "اردو",
    shortLabel: "اردو",
    dir: "rtl",
    isRtl: true,
  },
} as const;

export interface TranslationDictionary {
  meta: {
    siteTitleSuffix: string;
    siteDescription: string;
  };
  nav: {
    codenameTag: string;
    discover: string;
    library: string;
    communities: string;
    people: string;
    languageLabel: string;
    signIn: string;
    getStarted: string;
    previewModeBadge: string;
    authNotice: string;
  };
  hero: {
    eyebrow: string;
    coreLoop: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    curatorialNote: string;
    featuredShelfLabel: string;
  };
  library: {
    sectionIndex: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    collectionHeading: string;
    previewBadge: string;
    verifiedRightsLabel: string;
    editionLabel: string;
  };
  communities: {
    sectionIndex: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    previewBadge: string;
    sampleThreadLabel: string;
    illustrativeCountNote: string;
  };
  people: {
    sectionIndex: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    sharedInterestsLabel: string;
    favouriteAuthorsLabel: string;
    currentlyReadingLabel: string;
    previewNotice: string;
  };
  closing: {
    eyebrow: string;
    title: string;
    description: string;
    primaryAction: string;
    milestoneNote: string;
  };
  footer: {
    codenameNotice: string;
    architectureNote: string;
    navigationTitle: string;
    languagesTitle: string;
    foundationTitle: string;
    foundationStatus: string;
  };
  mobile: {
    editionLabel: string;
    readingRoomEyebrow: string;
    shelfSectionTitle: string;
    communitiesSectionTitle: string;
    peopleSectionTitle: string;
    previewBanner: string;
    tabHome: string;
    tabLibrary: string;
    tabCommunities: string;
    tabPeople: string;
  };
}

export const LOCALE_DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en: {
    meta: {
      siteTitleSuffix: "Editorial Reading Room & Literary Communities",
      siteDescription:
        "A calm digital bookstore, authorized PDF library, and intellectual social network built around Discover, Read, Discuss, and Connect.",
    },
    nav: {
      codenameTag: "Internal Codename",
      discover: "Discover",
      library: "Library",
      communities: "Communities",
      people: "People",
      languageLabel: "Language",
      signIn: "Sign in",
      getStarted: "Get started",
      previewModeBadge: "Editorial Design Preview",
      authNotice: "Authentication & member accounts begin in Milestone 1.",
    },
    hero: {
      eyebrow: "00 · Issue I — The Quiet Reading Room",
      coreLoop: "Discover → Read → Discuss → Connect",
      headline: "Where books are read slowly, and ideas find company.",
      subheadline:
        "An independent reading room and intellectual network for students, researchers, and lifelong readers. Explore curated editions, rights-verified PDFs, and thoughtful literary circles.",
      primaryCta: "Explore the Library",
      secondaryCta: "Visit Reading Circles",
      curatorialNote:
        "Visual preview only — static editorial showcase ahead of backend implementation.",
      featuredShelfLabel: "On the Folio Table",
    },
    library: {
      sectionIndex: "01",
      eyebrow: "Curated Digital Library",
      title: "Shelves arranged like an independent bookshop.",
      subtitle:
        "Browse editions across philosophy, South Asian literature, essays, and primary scholarship—with clear distribution rights on every digital text.",
      collectionHeading: "Autumn Folio · Editions & Verified Texts",
      previewBadge: "Illustrative Catalog Preview",
      verifiedRightsLabel: "Verified Distribution Rights",
      editionLabel: "Edition",
    },
    communities: {
      sectionIndex: "02",
      eyebrow: "Intellectual Circles",
      title: "Rooms built for patient, high-signal conversation.",
      subtitle:
        "Structured reading circles with dedicated text channels, moderated announcements, and shared reading lists—without algorithmic noise.",
      previewBadge: "Illustrative Community Preview",
      sampleThreadLabel: "Latest Salon Prompt",
      illustrativeCountNote: "Illustrative member count",
    },
    people: {
      sectionIndex: "03",
      eyebrow: "Kindred Readers",
      title: "Follow minds through the books they keep.",
      subtitle:
        "Discover readers, translators, and researchers through shared intellectual interests, favourite authors, and marginalia—connected by thoughtful following.",
      sharedInterestsLabel: "Shared Interests",
      favouriteAuthorsLabel: "Favourite Authors",
      currentlyReadingLabel: "Currently Reading",
      previewNotice: "Illustrative reader profiles · Live follow graph arrives in Milestone 4.",
    },
    closing: {
      eyebrow: "Colophon · Working Foundation",
      title: "Built for deep reading, in English and Urdu alike.",
      description:
        "Designed from day one as a bilingual editorial space for Web, iOS, and Android—keeping typography, rights stewardship, and calm community discourse at the center.",
      primaryAction: "Return to Top",
      milestoneNote: "Milestone 0 UI & Bilingual Design Foundation",
    },
    footer: {
      codenameNotice: "BOOKVERSE is an internal working codename; final public brand name undecided.",
      architectureNote: "Next.js Web · Expo Mobile · Shared Supabase Architecture",
      navigationTitle: "Sections",
      languagesTitle: "Reading Language",
      foundationTitle: "Foundation Status",
      foundationStatus: "Static editorial preview · No backend features active",
    },
    mobile: {
      editionLabel: "Folio Preview",
      readingRoomEyebrow: "Discover · Read · Discuss · Connect",
      shelfSectionTitle: "Curated Bookshelf",
      communitiesSectionTitle: "Reading Circles",
      peopleSectionTitle: "Kindred Readers",
      previewBanner: "Static Design Preview · Milestone 0",
      tabHome: "Home",
      tabLibrary: "Library",
      tabCommunities: "Circles",
      tabPeople: "People",
    },
  },
  ur: {
    meta: {
      siteTitleSuffix: "ادبی مطالعہ گاہ اور فکری حلقے",
      siteDescription:
        "مطالعے، مستند کتب کی اشاعت اور سنجیدہ فکری گفتگو کے لیے ایک پُرسکون ادبی و سماجی پلیٹ فارم۔",
    },
    nav: {
      codenameTag: "ابتدائی نام",
      discover: "دریافت کریں",
      library: "کتب خانہ",
      communities: "حلقے",
      people: "اہلِ ذوق",
      languageLabel: "زبان",
      signIn: "لاگ اِن",
      getStarted: "آغاز کریں",
      previewModeBadge: "ڈیزائن پیش نظارہ",
      authNotice: "اکاؤنٹ اور لاگ اِن کی سہولت اگلے مرحلے میں شامل کی جائے گی۔",
    },
    hero: {
      eyebrow: "۰۰ · شمارہ اوّل — پُرسکون مطالعہ گاہ",
      coreLoop: "کھوجیں ← پڑھیں ← گفتگو کریں ← جُڑیں",
      headline: "جہاں کتابیں ٹھہر کر پڑھی جائیں، اور خیال کو ہم نشیں ملیں۔",
      subheadline:
        "طلبہ، محققین اور مطالعے کے شوقین افراد کے لیے ایک بامقصد ادبی دنیا۔ منتخب کتب، مستند حقوق کے ساتھ پی ڈی ایف متون اور سنجیدہ فکری حلقوں کا سنگم۔",
      primaryCta: "کتب خانہ دیکھیں",
      secondaryCta: "فکری حلقوں میں جائیں",
      curatorialNote:
        "یہ صرف ڈیزائن کا پیش نظارہ ہے — بیک اینڈ فیچرز اگلے مراحل میں فعال ہوں گے۔",
      featuredShelfLabel: "میزِ مطالعہ پر",
    },
    library: {
      sectionIndex: "۰۱",
      eyebrow: "منتخب کتب خانہ",
      title: "کتابوں کی الماریاں، ایک نفیس کتب فروش کے انداز میں۔",
      subtitle:
        "فلسفہ، اردو ادب، تاریخ اور تحقیقی مضامین کی دنیا میں قدم رکھیں — ہر ڈیجیٹل کتاب واضح اشاعتی حقوق کی تفصیل کے ساتھ۔",
      collectionHeading: "خزاں کا انتخاب · نایاب و مستند ایڈیشن",
      previewBadge: "مثالی فہرستِ کتب",
      verifiedRightsLabel: "مصدقہ حقوقِ اشاعت",
      editionLabel: "ایڈیشن",
    },
    communities: {
      sectionIndex: "۰۲",
      eyebrow: "فکری و ادبی حلقے",
      title: "ایسی نشستیں جو ٹھہراؤ اور معیاری گفتگو کے لیے بنی ہیں۔",
      subtitle:
        "موضوعاتی چینلز، منظم اعلانات اور مشترکہ مطالعے کی فہرستوں کے ساتھ پُرسکون حلقے — غیر ضروری شور سے پاک۔",
      previewBadge: "مثالی حلقہ پیش نظارہ",
      sampleThreadLabel: "تازہ گفتگو کا موضوع",
      illustrativeCountNote: "مثالی تعدادِ قارئین",
    },
    people: {
      sectionIndex: "۰۳",
      eyebrow: "ہم ذوق قارئین",
      title: "لوگوں کو ان کی پسندیدہ کتابوں کے آئینے میں پہچانیں۔",
      subtitle:
        "مشترکہ علمی دلچسپیوں، پسندیدہ مصنفین اور زیرِ مطالعہ کتابوں کی بنیاد پر قارئین، مترجمین اور محققین سے جُڑیں۔",
      sharedInterestsLabel: "مشترکہ دلچسپیاں",
      favouriteAuthorsLabel: "پسندیدہ مصنفین",
      currentlyReadingLabel: "زیرِ مطالعہ",
      previewNotice: "مثالی قارئین پروفائلز · فالو کرنے کی سہولت اگلے مرحلے میں آئے گی۔",
    },
    closing: {
      eyebrow: "اختتامیہ · بنیادی ڈھانچہ",
      title: "اردو اور انگریزی دونوں زبانوں میں یکساں وقار کے ساتھ۔",
      description:
        "ویب، آئی او ایس اور اینڈرائیڈ کے لیے ابتدا ہی سے دو لسانی ادبی تجربے پر مبنی — جہاں خوشخطی، حقوقِ اشاعت اور سنجیدہ مکالمہ مرکز میں ہیں۔",
      primaryAction: "اوپر جائیں",
      milestoneNote: "مرحلہ صفر · ڈیزائن اور دو لسانی بنیاد",
    },
    footer: {
      codenameNotice: "BOOKVERSE فی الحال ایک اندرونی نام ہے؛ حتمی عوامی نام ابھی طے ہونا باقی ہے۔",
      architectureNote: "نیکسٹ جے ایس ویب · ایکسپو موبائل · مشترکہ سپا بیس",
      navigationTitle: "حصے",
      languagesTitle: "زبانِ مطالعہ",
      foundationTitle: "حیثیت",
      foundationStatus: "جامد ڈیزائن پیش نظارہ · بیک اینڈ ابھی فعال نہیں",
    },
    mobile: {
      editionLabel: "ادبی پیش نظارہ",
      readingRoomEyebrow: "کھوجیں · پڑھیں · گفتگو کریں · جُڑیں",
      shelfSectionTitle: "منتخب الماری",
      communitiesSectionTitle: "فکری حلقے",
      peopleSectionTitle: "ہم ذوق قارئین",
      previewBanner: "ڈیزائن پیش نظارہ · مرحلہ صفر",
      tabHome: "سرورق",
      tabLibrary: "کتب خانہ",
      tabCommunities: "حلقے",
      tabPeople: "اہلِ ذوق",
    },
  },
} as const;

export function getDictionary(locale: SupportedLocale): TranslationDictionary {
  return LOCALE_DICTIONARIES[locale];
}

export function getLocaleConfig(locale: SupportedLocale): LocaleConfig {
  return LOCALE_METADATA[locale];
}
