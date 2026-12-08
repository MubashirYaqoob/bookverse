export const DESIGN_TOKENS = {
  colors: {
    // Deep charcoal / ink black surfaces
    bgCanvas: "#0C0D10",
    bgSurface: "#14161B",
    bgSurfaceElevated: "#1C1F26",
    bgSurfaceSubtle: "#101216",
    bgFolio: "#181A21",

    // Warm ivory / paper white typography
    textPrimary: "#F4EFE6",
    textSecondary: "#BEB7AA",
    textMuted: "#867F74",
    textInverse: "#101114",

    // Terracotta / burnt orange primary & muted olive secondary accents
    accentPrimary: "#C96D42",
    accentPrimaryHover: "#DA7E53",
    accentPrimarySoft: "rgba(201, 109, 66, 0.14)",
    accentSecondary: "#7F9478",
    accentSecondarySoft: "rgba(127, 148, 120, 0.14)",
    accentBrass: "#C89B54",
    accentBrassSoft: "rgba(200, 155, 84, 0.14)",

    // Architectural hairlines
    borderSubtle: "#242730",
    borderStrong: "#383C48",

    // Functional semantic states
    statusSuccess: "#6FA883",
    statusWarning: "#D49A45",
    statusDanger: "#C96464",
    statusInfo: "#7292B5",
  },
  fonts: {
    en: {
      serif: "'Newsreader', 'Literata', Georgia, 'Times New Roman', serif",
      sans: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    },
    ur: {
      editorial: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'Noto Naskh Arabic', serif",
      ui: "'Noto Sans Arabic', 'Noto Naskh Arabic', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
  },
  spacing: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
    20: 80,
  },
  radii: {
    none: 0,
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    book: 3,
  },
  shadows: {
    bookCover: "0 20px 44px -18px rgba(0, 0, 0, 0.78)",
    cardSubtle: "0 12px 30px -18px rgba(0, 0, 0, 0.65)",
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  },
  typographyScale: {
    displayXl: { fontSize: 52, lineHeight: 58, fontWeight: "600" as const },
    displayLg: { fontSize: 34, lineHeight: 42, fontWeight: "600" as const },
    displayMd: { fontSize: 24, lineHeight: 32, fontWeight: "600" as const },
    headingSm: { fontSize: 18, lineHeight: 26, fontWeight: "600" as const },
    bodyLg: { fontSize: 16, lineHeight: 26, fontWeight: "400" as const },
    bodyMd: { fontSize: 14, lineHeight: 22, fontWeight: "400" as const },
    labelMd: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
    caption: { fontSize: 12, lineHeight: 16, fontWeight: "400" as const },
  },
  motion: {
    fastMs: 150,
    normalMs: 240,
    slowMs: 360,
  },
  touchTargetMinPx: 44,
} as const;
