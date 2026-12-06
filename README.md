# chat-app

A minimal real-time group chat for mobile, built with React Native (Expo) and Firebase. **I built it in a day (October 2022) by following a YouTube tutorial** to learn how to connect a React Native app to a Firebase backend. It is a learning exercise, not an original product.

## What it does

- **Login screen**: pick a username. There is no account; the app signs you in to Firebase **anonymously**.
- **Chat screen**: a single shared room built with [`react-native-gifted-chat`](https://github.com/FaridSafi/react-native-gifted-chat). Messages are written to and streamed from the Firebase **Realtime Database** (`messages` node), so every connected client sees new messages live.
- All Firebase access is in [`Fire.js`](Fire.js): init, anonymous auth, send, subscribe and parse, using the modular (v9+) Firebase API. Auth setup is split per platform: [`firebaseAuth.native.js`](firebaseAuth.native.js) keeps the anonymous session in AsyncStorage on iOS/Android, [`firebaseAuth.js`](firebaseAuth.js) uses the browser default on web.

## Stack

Expo SDK 58 · React Native 0.88 · React 19.3 · React Navigation 7 (native stack) · Firebase JS SDK 13 (modular; Auth + Realtime Database) · react-native-gifted-chat 3

Upgraded in December 2026 from Expo SDK 46 / React Native 0.69 / react-navigation 4 / Firebase 7.

## Requirements

- Node.js 22.13+ or 24.3+ (the range Expo SDK 58 supports; see `engines` in `package.json`)
- npm 10+
- Expo Go for SDK 58 on a device, an Android emulator / iOS simulator, or a web browser

## Run it

1. Create a Firebase project, enable **Anonymous** sign-in, and create a **Realtime Database**.
2. Copy the config template and fill in your web app's values:
   ```bash
   cp firebaseConfig.example.js firebaseConfig.js
   ```
   `firebaseConfig.js` is git-ignored. Include `databaseURL`: the Realtime Database needs it.
3. Install and start:
   ```bash
   npm install
   npm start        # then press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
   ```

When adding or upgrading Expo-related packages, use `npx expo install <pkg>` so versions match the SDK, and run `npx expo-doctor` to check the project.

`package.json` has two npm `overrides` that clear transitive advisories: `@grpc/grpc-js` (pulled in by Firebase's Firestore package, which this app does not use) and `minimatch` (pulled in by Expo's build tooling). Remove them once upstream releases ship the fixed versions.

Checked in December 2026: `npm install` succeeds, `npx expo-doctor` passes 20/20 checks, `npm audit` reports 0 vulnerabilities, and `npx expo export` builds the web and Android bundles. The web build was opened in a browser and the login and chat screens render. I did not run it on a device or against a live Firebase project.
