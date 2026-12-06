// Firebase settings come from EXPO_PUBLIC_* environment variables (see .env.example),
// which Expo inlines at build time. Nothing project-specific is committed.
// Each variable must be read as a literal `process.env.EXPO_PUBLIC_...` for Expo to inline it.

const emulatorHost = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST || "";
const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "";
const emulatorProject = projectId || "demo-chat-app";

export const emulator = emulatorHost
  ? {
      host: emulatorHost,
      authPort: Number(process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT || 9099),
      databasePort: Number(process.env.EXPO_PUBLIC_FIREBASE_DATABASE_EMULATOR_PORT || 9000),
    }
  : null;

export const firebaseConfig = emulator
  ? {
      // The emulators accept any API key; "demo-" project ids never reach real Firebase.
      apiKey: "demo-api-key",
      projectId: emulatorProject,
      authDomain: `${emulatorProject}.firebaseapp.com`,
      // The emulator applies database.rules.json to the project's default instance.
      databaseURL: `http://${emulator.host}:${emulator.databasePort}?ns=${emulatorProject}-default-rtdb`,
    }
  : {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
      databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
      projectId,
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    };

/** True when the app has enough settings to talk to Firebase (or the emulators). */
export const isFirebaseConfigured = Boolean(
  emulator || (firebaseConfig.apiKey && firebaseConfig.databaseURL && firebaseConfig.projectId)
);
