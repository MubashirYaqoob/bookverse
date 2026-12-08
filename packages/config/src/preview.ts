import type { SupportedLocale } from "./i18n";

export interface EditorialBookPreview {
  id: string;
  accentColor: string;
  spineColor: string;
  year: string;
  rightsBadge: Record<SupportedLocale, string>;
  title: Record<SupportedLocale, string>;
  author: Record<SupportedLocale, string>;
  genre: Record<SupportedLocale, string>;
  note: Record<SupportedLocale, string>;
}

export interface EditorialCommunityPreview {
  id: string;
  accentColor: string;
  topic: Record<SupportedLocale, string>;
  name: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  promptSnippet: Record<SupportedLocale, string>;
  illustrativeMembers: Record<SupportedLocale, string>;
}

export interface EditorialReaderPreview {
  id: string;
  initials: string;
  accentColor: string;
  name: Record<SupportedLocale, string>;
  handle: string;
  bio: Record<SupportedLocale, string>;
  interests: Record<SupportedLocale, readonly string[]>;
  favouriteAuthors: Record<SupportedLocale, string>;
  readingNow: Record<SupportedLocale, string>;
}

/**
 * Static design-preview fixtures ONLY.
 * Strictly isolated from production/database entities; never treated as live user data.
 */
export const EDITORIAL_PREVIEW_DATA = {
  books: [
    {
      id: "preview-book-1",
      accentColor: "#C96D42",
      spineColor: "#8A4526",
      year: "1924",
      rightsBadge: {
        en: "Public Domain",
        ur: "عوامی ملکیت",
      },
      title: {
        en: "The Architecture of Quiet Hours",
        ur: "خاموش ساعتوں کی تعمیر",
      },
      author: {
        en: "H. M. Siddiqui",
        ur: "حامد محمود صدیقی",
      },
      genre: {
        en: "Philosophy & Essays",
        ur: "فلسفہ و انشائیہ",
      },
      note: {
        en: "Reflections on solitude, notebook culture, and unhurried scholarship.",
        ur: "تنہائی، بیاض نویسی اور ٹھہرے ہوئے مطالعے پر فکر انگیز مضامین۔",
      },
    },
    {
      id: "preview-book-2",
      accentColor: "#7F9478",
      spineColor: "#4E5F49",
      year: "1968",
      rightsBadge: {
        en: "Author Permission",
        ur: "اجازتِ مصنف",
      },
      title: {
        en: "Lamps of the Courtyard",
        ur: "آنگن کے روشن چراغ",
      },
      author: {
        en: "Zehra Bano",
        ur: "زہرہ بانو",
      },
      genre: {
        en: "Urdu Literature",
        ur: "اردو ادب و خطوط",
      },
      note: {
        en: "Literary letters and cultural sketches from mid-century Lahore.",
        ur: "لاہور کی ادبی محفلوں، خطوط اور تہذیبی نقوش کا مرقع۔",
      },
    },
    {
      id: "preview-book-3",
      accentColor: "#C89B54",
      spineColor: "#856431",
      year: "2021",
      rightsBadge: {
        en: "CC BY-SA 4.0",
        ur: "تخلیقی اجازت نامہ",
      },
      title: {
        en: "On Marginalia & Memory",
        ur: "حاشیے اور یادداشت",
      },
      author: {
        en: "Dr. Tariq Masood",
        ur: "ڈاکٹر طارق مسعود",
      },
      genre: {
        en: "History of Books",
        ur: "تاریخِ کتب",
      },
      note: {
        en: "How readers across centuries conversed in the margins of manuscripts.",
        ur: "صدیوں پر پھیلی مخطوطات کے حاشیوں میں قارئین کے مکالمات کی تاریخ۔",
      },
    },
    {
      id: "preview-book-4",
      accentColor: "#7292B5",
      spineColor: "#445A73",
      year: "1909",
      rightsBadge: {
        en: "Public Domain",
        ur: "عوامی ملکیت",
      },
      title: {
        en: "Letters from a Northern Library",
        ur: "شمالی کتب خانے کے خطوط",
      },
      author: {
        en: "Eleanor Vance",
        ur: "ایلینور وینس",
      },
      genre: {
        en: "Correspondence",
        ur: "مکتوب نگاری",
      },
      note: {
        en: "A winter correspondence on translation, catalogues, and rare printings.",
        ur: "ترجمے، فہرست سازی اور نادر مطبوعات پر مشتمل سردیوں کے خطوط۔",
      },
    },
  ] satisfies readonly EditorialBookPreview[],

  communities: [
    {
      id: "preview-comm-1",
      accentColor: "#C96D42",
      topic: {
        en: "South Asian Letters",
        ur: "جنوبی ایشیائی ادب",
      },
      name: {
        en: "Lahore & Delhi Modernism",
        ur: "حلقۂ ادبِ جدید",
      },
      description: {
        en: "Slow readings of 20th-century Urdu prose, progressive essays, and literary journals.",
        ur: "بیسویں صدی کی اردو نثر، افسانے اور ادبی جرائد کا اجتماعی مطالعہ اور گفتگو۔",
      },
      promptSnippet: {
        en: "Reading notes on chapter IV: rhythm in classical Urdu prose.",
        ur: "چوتھے باب پر تاثرات: کلاسیکی اردو نثر میں آہنگ اور اختصار۔",
      },
      illustrativeMembers: {
        en: "1.4k readers (preview)",
        ur: "۱.۴ ہزار قارئین (مثالی)",
      },
    },
    {
      id: "preview-comm-2",
      accentColor: "#7F9478",
      topic: {
        en: "Primary Texts",
        ur: "بنیادی متون",
      },
      name: {
        en: "Slow Philosophy Seminar",
        ur: "سست رو فلسفہ",
      },
      description: {
        en: "One primary text per month, chapter-by-chapter annotations, and weekly reflection prompts.",
        ur: "ہر ماہ ایک بنیادی فلسفیانہ متن، باب وار حاشیہ آرائی اور ہفتہ وار مباحث۔",
      },
      promptSnippet: {
        en: "Week 2 thread: Comparing translation choices on ethical attention.",
        ur: "دوسرا ہفتہ: اخلاقی توجہ کے تصور پر مختلف تراجم کا تقابلی جائزہ۔",
      },
      illustrativeMembers: {
        en: "920 readers (preview)",
        ur: "۹۲۰ قارئین (مثالی)",
      },
    },
    {
      id: "preview-comm-3",
      accentColor: "#C89B54",
      topic: {
        en: "Scholarship & Print",
        ur: "تحقیق و طباعت",
      },
      name: {
        en: "Archival & Open Editions",
        ur: "محافظِ متون و اشاعت",
      },
      description: {
        en: "Curating public-domain works, Creative Commons scholarship, and clean digital typography.",
        ur: "عوامی ملکیت کی کتب، تحقیقی مضامین اور معیاری ڈیجیٹل طباعت کی ترویج۔",
      },
      promptSnippet: {
        en: "Checklist: verifying license provenance for 19th-century monographs.",
        ur: "رہنمائی: انیسویں صدی کی مطبوعات کے حقوقِ اشاعت کی تصدیق کیسے کریں۔",
      },
      illustrativeMembers: {
        en: "640 readers (preview)",
        ur: "۶۴۰ قارئین (مثالی)",
      },
    },
  ] satisfies readonly EditorialCommunityPreview[],

  readers: [
    {
      id: "preview-reader-1",
      initials: "AM",
      accentColor: "#C96D42",
      name: {
        en: "Amina Mehmood",
        ur: "آمنہ محمود",
      },
      handle: "@amina_reads",
      bio: {
        en: "Researcher in comparative literature. Collecting bilingual essays and nineteenth-century travelogues.",
        ur: "تقابلی ادب کی محقق۔ دو لسانی مضامین اور پرانے سفرنامے جمع کرنے کا شوق۔",
      },
      interests: {
        en: ["Urdu Prose", "Translation", "Travelogues"],
        ur: ["اردو نثر", "فنِ ترجمہ", "سفرنامے"],
      },
      favouriteAuthors: {
        en: "Qurratulain Hyder, Jorge Luis Borges",
        ur: "قرۃ العین حیدر، خورخے لوئیس بورخیس",
      },
      readingNow: {
        en: "Lamps of the Courtyard",
        ur: "آنگن کے روشن چراغ",
      },
    },
    {
      id: "preview-reader-2",
      initials: "SK",
      accentColor: "#7F9478",
      name: {
        en: "Saadullah Khan",
        ur: "سعد اللہ خان",
      },
      handle: "@saad_marginalia",
      bio: {
        en: "Physics graduate student reading history of science, logic, and classical Persian poetry.",
        ur: "طبیعیات کا طالب علم؛ تاریخِ سائنس، منطق اور کلاسیکی شاعری کا دلدادہ۔",
      },
      interests: {
        en: ["History of Science", "Epistemology", "Poetry"],
        ur: ["تاریخِ سائنس", "علمیات", "شاعری"],
      },
      favouriteAuthors: {
        en: "Ibn al-Haytham, Simone Weil",
        ur: "ابن الہیثم، سیمون ویل",
      },
      readingNow: {
        en: "The Architecture of Quiet Hours",
        ur: "خاموش ساعتوں کی تعمیر",
      },
    },
    {
      id: "preview-reader-3",
      initials: "NR",
      accentColor: "#C89B54",
      name: {
        en: "Nadia Rahman",
        ur: "نادیہ رحمان",
      },
      handle: "@nadia_folio",
      bio: {
        en: "Typographer and archivist documenting South Asian independent presses and open-license editions.",
        ur: "خطاطی و طباعت کی محقق؛ برصغیر کے آزاد اشاعتی اداروں کی دستاویز سازی۔",
      },
      interests: {
        en: ["Typography", "Book History", "Open Access"],
        ur: ["خوشخطی", "تاریخِ کتب", "آزاد اشاعت"],
      },
      favouriteAuthors: {
        en: "Intizar Hussain, Alberto Manguel",
        ur: "انتظار حسین، البرتو مانگوئل",
      },
      readingNow: {
        en: "On Marginalia & Memory",
        ur: "حاشیے اور یادداشت",
      },
    },
  ] satisfies readonly EditorialReaderPreview[],
} as const;
