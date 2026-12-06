import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";

// On iOS/Android, persist the (anonymous) session in AsyncStorage so the
// user keeps the same uid across app restarts.
export function createAuth(app) {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    // initializeAuth throws if Auth was already initialised (e.g. fast refresh).
    return getAuth(app);
  }
}
