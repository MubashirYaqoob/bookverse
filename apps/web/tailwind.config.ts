import type { Config } from "tailwindcss";
import { DESIGN_TOKENS } from "../../packages/config/src/tokens";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: DESIGN_TOKENS.colors.bgCanvas,
        surface: {
          DEFAULT: DESIGN_TOKENS.colors.bgSurface,
          elevated: DESIGN_TOKENS.colors.bgSurfaceElevated,
          subtle: DESIGN_TOKENS.colors.bgSurfaceSubtle,
          folio: DESIGN_TOKENS.colors.bgFolio,
        },
        ivory: {
          DEFAULT: DESIGN_TOKENS.colors.textPrimary,
          secondary: DESIGN_TOKENS.colors.textSecondary,
          muted: DESIGN_TOKENS.colors.textMuted,
          inverse: DESIGN_TOKENS.colors.textInverse,
        },
        terracotta: {
          DEFAULT: DESIGN_TOKENS.colors.accentPrimary,
          hover: DESIGN_TOKENS.colors.accentPrimaryHover,
        },
        olive: DESIGN_TOKENS.colors.accentSecondary,
        brass: DESIGN_TOKENS.colors.accentBrass,
        border: {
          subtle: DESIGN_TOKENS.colors.borderSubtle,
          strong: DESIGN_TOKENS.colors.borderStrong,
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        urEditorial: ["var(--font-ur-editorial)", "var(--font-ur-ui)", "serif"],
        urUi: ["var(--font-ur-ui)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        book: DESIGN_TOKENS.shadows.bookCover,
        folio: DESIGN_TOKENS.shadows.cardSubtle,
      },
      borderRadius: {
        none: "0px",
        xs: "2px",
        sm: "4px",
        md: "8px",
        lg: "12px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
