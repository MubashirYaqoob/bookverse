import { Pressable, StyleSheet, Text, View } from "react-native";
import { LOCALE_METADATA, type SupportedLocale } from "@bookverse/config";
import { useMobileLocale } from "../i18n/locale-context";
import { mobileTheme } from "../theme/tokens";

const LOCALES: readonly SupportedLocale[] = ["en", "ur"];

export function LanguageTogglePill() {
  const { locale, setLocale, dict, rowDirection } = useMobileLocale();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={dict.nav.languageLabel}
      style={[styles.container, { flexDirection: rowDirection }]}
    >
      {LOCALES.map((code) => {
        const meta = LOCALE_METADATA[code];
        const active = locale === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => setLocale(code)}
            style={({ pressed }) => [
              styles.option,
              active && styles.optionActive,
              pressed && styles.optionPressed,
            ]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {meta.nativeLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: mobileTheme.radii.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderSubtle,
    backgroundColor: mobileTheme.colors.bgSurfaceSubtle,
    padding: 2,
    gap: 2,
  },
  option: {
    minHeight: 36,
    minWidth: 48,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: mobileTheme.radii.xs,
  },
  optionActive: {
    backgroundColor: mobileTheme.colors.bgSurfaceElevated,
  },
  optionPressed: {
    opacity: 0.78,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  labelActive: {
    color: mobileTheme.colors.textPrimary,
  },
});
