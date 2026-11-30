# chat-app

A minimal real-time group chat for mobile, built with React Native (Expo) and Firebase. **I built it in a day (October 2022) by following a YouTube tutorial** to learn how to connect a React Native app to a Firebase backend. It is a learning exercise, not an original product.

## What it does

- **Login screen**: pick a username. There is no account; the app signs you in to Firebase **anonymously**.
- **Chat screen**: a single shared room built with [`react-native-gifted-chat`](https://github.com/FaridSafi/react-native-gifted-chat). Messages are written to and streamed from the Firebase **Realtime Database** (`messages` node), so every connected client sees new messages live.
- All Firebase access is in [`Fire.js`](Fire.js): init, anonymous auth, send, subscribe and parse.

## Stack

Expo SDK 46 · React Native 0.69 · react-navigation 4 (stack) · Firebase JS SDK 7 (Auth + Realtime Database) · react-native-gifted-chat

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
   npm start        # then open in Expo Go (SDK 46) or an emulator
   ```

Checked in November 2026: `npm ci` succeeds, `expo install --check` reports only a `react-native` patch-version mismatch, and the JS bundle builds (`expo export --platform android`). I did not run it on a device.
