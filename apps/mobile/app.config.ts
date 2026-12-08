import type { ExpoConfig, ConfigContext } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "BOOKVERSE",
  slug: "bookverse",
  scheme: process.env.EXPO_PUBLIC_APP_SCHEME ?? "bookverse",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  backgroundColor: "#0E0F12",
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.bookverse.app.placeholder",
  },
  android: {
    package: "com.bookverse.app.placeholder",
    adaptiveIcon: {
      backgroundColor: "#0E0F12",
    },
  },
  plugins: ["expo-router", "expo-secure-store"],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? undefined,
    },
  },
});
