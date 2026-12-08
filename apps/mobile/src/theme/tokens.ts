import { Platform } from "react-native";
import { DESIGN_TOKENS, type SupportedLocale } from "@bookverse/config";

export const mobileTheme = {
  colors: DESIGN_TOKENS.colors,
  spacing: DESIGN_TOKENS.spacing,
  radii: DESIGN_TOKENS.radii,
  typographyScale: DESIGN_TOKENS.typographyScale,
  touchTargetMinPx: DESIGN_TOKENS.touchTargetMinPx,
  fonts: {
    enSerif: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "serif",
    }),
    enSans: Platform.select({
      ios: "System",
      android: "sans-serif",
      default: "sans-serif",
    }),
    urEditorial: Platform.select({
      ios: "GeezaPro-Bold",
      android: "serif",
      default: "serif",
    }),
    urUi: Platform.select({
      ios: "GeezaPro",
      android: "sans-serif",
      default: "sans-serif",
    }),
    mono: Platform.select({
      ios: "Menlo",
      android: "monospace",
      default: "monospace",
    }),
  },
} as const;

export function getEditorialFont(locale: SupportedLocale) {
  return locale === "ur" ? mobileTheme.fonts.urEditorial : mobileTheme.fonts.enSerif;
}

export function getUiFont(locale: SupportedLocale) {
  return locale === "ur" ? mobileTheme.fonts.urUi : mobileTheme.fonts.enSans;
}
