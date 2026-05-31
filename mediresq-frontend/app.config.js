export default {
  expo: {
    name: "mediresq-frontend",
    slug: "mediresq-frontend",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.swatadru.mediresq",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY"
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription: "MediResQ needs your location to find nearby hospitals and dispatch ambulances.",
        NSLocationAlwaysAndWhenInUseUsageDescription: "MediResQ needs your location to dispatch the nearest ambulance to you.",
        NSPhotoLibraryUsageDescription: "MediResQ needs access to your photos to update your profile picture."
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
      package: "com.swatadru.mediresq",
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
        projectId: "5e0172ba-3db9-4a0f-a639-af811ba45c33"
      }
    },
    owner: "swatadru",
    plugins: [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "MediResQ needs your location to dispatch the nearest ambulance to you.",
          "locationWhenInUsePermission": "MediResQ needs your location to show nearby hospitals and dispatch ambulances.",
          "isAndroidBackgroundLocationEnabled": false
        }
      ],
      "expo-image-picker",
      "expo-font",
      [
        "@stripe/stripe-react-native",
        {
          "merchantIdentifier": "merchant.com.mediresq",
          "enableGooglePay": true
        }
      ]
    ]
  }
};
