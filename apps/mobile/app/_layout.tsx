import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileLocaleProvider } from "../src/i18n/locale-context";
import { mobileTheme } from "../src/theme/tokens";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MobileLocaleProvider>
        <StatusBar style="light" backgroundColor={mobileTheme.colors.bgCanvas} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: mobileTheme.colors.bgCanvas },
          }}
        />
      </MobileLocaleProvider>
    </SafeAreaProvider>
  );
}
