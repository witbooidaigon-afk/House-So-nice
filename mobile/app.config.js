const DEFAULT_PROJECT_ID = "a361f20b-1bfc-4e57-adcf-8eb284fa20ce";

const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() || DEFAULT_PROJECT_ID;

const easConfig =
  projectId && projectId !== "YOUR_EAS_PROJECT_ID"
    ? { projectId }
    : undefined;

module.exports = {
  expo: {
    name: "House So Nice Photographer",
    slug: "house-so-nice-photographer",
    owner: "daigon2025",
    scheme: "housesonicephotographer",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "dark",
    plugins: [
      "expo-router",
      "expo-font",
      "expo-notifications",
      "react-native-edge-to-edge",
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "House So Nice uses your location to share live shoot progress while travelling or on site.",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "com.housesonice.photographer",
      infoPlist: {
        UIBackgroundModes: ["remote-notification"],
      },
    },
    android: {
      package: "com.housesonice.photographer",
      permissions: [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "POST_NOTIFICATIONS",
        "RECEIVE_BOOT_COMPLETED",
      ],
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
        },
      },
    },
    web: {
      bundler: "metro",
    },
    extra: {
      eas: easConfig,
    },
  },
};
