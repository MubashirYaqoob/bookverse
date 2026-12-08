import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileLocale } from "../i18n/locale-context";
import { getUiFont, mobileTheme } from "../theme/tokens";

export type MobilePreviewTab = "home" | "library" | "communities" | "people";

export function MobileNavBar({
  activeTab,
  onSelectTab,
}: {
  activeTab: MobilePreviewTab;
  onSelectTab: (tab: MobilePreviewTab) => void;
}) {
  const { locale, dict, rowDirection } = useMobileLocale();
  const uiFont = getUiFont(locale);

  const tabs: { id: MobilePreviewTab; label: string }[] = [
    { id: "home", label: dict.mobile.tabHome },
    { id: "library", label: dict.mobile.tabLibrary },
    { id: "communities", label: dict.mobile.tabCommunities },
    { id: "people", label: dict.mobile.tabPeople },
  ];

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { flexDirection: rowDirection }]}
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelectTab(tab.id)}
            style={({ pressed }) => [
              styles.tab,
              pressed && styles.tabPressed,
            ]}
          >
            <View
              style={[
                styles.indicator,
                active && styles.indicatorActive,
              ]}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { fontFamily: uiFont },
                active && styles.labelActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.borderSubtle,
    backgroundColor: mobileTheme.colors.bgSurfaceSubtle,
    paddingHorizontal: mobileTheme.spacing[2],
    paddingBottom: mobileTheme.spacing[2],
  },
  tab: {
    flex: 1,
    minHeight: mobileTheme.touchTargetMinPx,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 6,
  },
  tabPressed: {
    opacity: 0.72,
  },
  indicator: {
    height: 2,
    width: 24,
    backgroundColor: "transparent",
  },
  indicatorActive: {
    backgroundColor: mobileTheme.colors.accentPrimary,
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
