export default {
  expo: {
    name: "MediResQ Driver",
    slug: "mediresq-driver-app",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.swatadru.mediresqdriver",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY"
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription: "MediResQ Driver needs your location to navigate to patients and hospitals.",
        NSLocationAlwaysAndWhenInUseUsageDescription: "MediResQ Driver needs your location to share real-time position with patients.",
        NSPhotoLibraryUsageDescription: "MediResQ Driver needs access to your photos to update your profile picture."
      }
    },
    android: {
      permissions: [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "INTERNET",
        "ACCESS_NETWORK_STATE"
      ],
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/android-icon-foreground.png",
        backgroundImage: "./assets/android-icon-background.png",
        monochromeImage: "./assets/android-icon-monochrome.png"
      },
      predictiveBackGestureEnabled: false,
      package: "com.swatadru.mediresqdriver",
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    extra: {
      eas: {
        projectId: "9b3029f7-fd7f-4a8e-a020-4fc6abb54e2e"
      }
    },
    owner: "swatadru",
    plugins: [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "MediResQ Driver needs your location to share real-time position with patients.",
          "locationWhenInUsePermission": "MediResQ Driver needs your location to navigate to patients and hospitals.",
          "isAndroidBackgroundLocationEnabled": false
        }
      ],
      "expo-image-picker",
      "expo-font"
    ]
  }
};
