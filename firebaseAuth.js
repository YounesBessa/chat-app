import { getAuth } from "firebase/auth";

// Web: getAuth uses the browser's IndexedDB persistence by default.
export function createAuth(app) {
  return getAuth(app);
}
