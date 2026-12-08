/**
 * Capacitor Configuration for NihongoMaster JLPT (Android Play Store & iOS App Store).
 * Build static mobile web bundle first: npm run build:mobile
 * Then sync to Android/iOS native projects: npx cap sync
 */
const config = {
  appId: "id.belajarjepang.nihongomaster",
  appName: "NihongoMaster JLPT",
  webDir: "out",
  server: {
    androidScheme: "https",
    iosScheme: "capacitor",
    allowNavigation: ["belajarjepang.id", "*.belajarjepang.id"],
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#faf8f5",
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#faf8f5",
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: "#1e1b4b",
      androidScaleType: "CENTER_CROP",
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#ffffff",
    },
  },
};

export default config;
