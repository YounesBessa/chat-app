# chat-app

A minimal real-time group chat for mobile and web: pick a username and talk in a single shared room, with messages synced live through Firebase.

<!-- DEMO: https://... -->

![Screenshot](docs/screenshots/main.png)

> Personal learning project (October 2022): built in one day by following a YouTube tutorial, to learn how to connect a React Native app to Firebase. Not an original product; since upgraded to Expo SDK 58 and polished a little.

## Features

- Pick a username (validated) and join; you are signed in to Firebase **anonymously**, no account needed.
- One shared chat room built with `react-native-gifted-chat`: every connected client sees new messages live.
- Shows the last 50 messages with sender names, loading, empty and error states.
- Runs on Android, iOS (Expo Go) and in the browser (Expo web).
- Database security rules: only signed-in users can read (latest 50 messages only), messages can only be created (not edited or deleted) under your own user id, with length limits and at most one message every 2 seconds per user. The rules are tested against the Firebase emulator (`npm run test:rules`, needs Java 21+).
- A clear "Firebase is not configured" screen instead of a crash when settings are missing.

## Tech stack

**Expo SDK 58 · React Native 0.88 · React 19 · React Navigation 7 · Firebase JS SDK 13 (Anonymous Auth + Realtime Database)**

## Run it locally

Without a Firebase project, using the local emulators (needs Java 21+ for the Database emulator):

```bash
npm install
npm run emulators      # terminal 1: Auth + Realtime Database emulators (project "demo-chat-app")
npm run web:emulator   # terminal 2: Expo web, pointed at the emulators by .env.emulator
```

With your own Firebase project: enable **Anonymous** sign-in, create a **Realtime Database**, publish `database.rules.json` as its rules, then copy `.env.example` to `.env`, fill in the web app values and run `npm start` (press `w` for web, `a` / `i` for a device, or scan the QR code with Expo Go). `npm test` runs the unit tests.

**Static web build** (e.g. Cloudflare Pages): set the `EXPO_PUBLIC_FIREBASE_*` variables in the build environment, build command `npx expo export --platform web`, output folder `dist`. Add the Pages domain to *Authentication > Settings > Authorized domains* in Firebase.

## How it works

```
LoginScreen --signIn()--> Fire.js --anonymous auth--> Firebase Auth
ChatScreen  --send()/subscribe()--> Fire.js <--live updates-- Realtime Database (/messages)
```

- All Firebase access is in `Fire.js`: lazy init, anonymous sign-in, `send` and `subscribe` (last 50 messages ordered by server timestamp).
- `firebaseSettings.js` builds the Firebase config from `EXPO_PUBLIC_*` variables, or points at the local emulators when `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` is set.
- `lib/messages.js` converts between database records and GiftedChat messages (unit-tested with `node:test`).
- Auth persistence is per platform: AsyncStorage on iOS/Android (`firebaseAuth.native.js`), the browser default on web (`firebaseAuth.js`).

<details><summary>Project structure</summary>

```
App.js                    navigation (Login -> Chat)
screens/LoginScreen.js    username form, sign-in, "not configured" screen
screens/ChatScreen.js     header + GiftedChat room
Fire.js                   Firebase access (auth, send, subscribe)
firebaseSettings.js       config from env vars / emulator switch
firebaseAuth(.native).js  auth persistence per platform
lib/messages.js           record <-> message helpers
theme.js                  colours
database.rules.json       Realtime Database security rules
firebase.json             emulator ports and rules file
tests/                    node:test unit tests
```

</details>

<details><summary>Configuration</summary>

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | Web API key of the Firebase app |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | e.g. `my-project.firebaseapp.com` |
| `EXPO_PUBLIC_FIREBASE_DATABASE_URL` | Realtime Database URL (required) |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project id |
| `EXPO_PUBLIC_FIREBASE_APP_ID` | Web app id |
| `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` | Set (e.g. `localhost`) to use the emulators instead of a real project |
| `EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT`, `EXPO_PUBLIC_FIREBASE_DATABASE_EMULATOR_PORT` | Emulator ports (default 9099 and 9000) |

Firebase web keys end up in the client bundle by design; access is controlled by `database.rules.json`. `.env` is git-ignored. When adding Expo packages, use `npx expo install <pkg>` and check with `npx expo-doctor`.

`package.json` has two npm `overrides` that clear transitive advisories (`@grpc/grpc-js` from Firebase's unused Firestore package, `minimatch` from Expo tooling); remove them once upstream ships fixed versions.

</details>

## Notes

- Tested on the web build (390 px mobile width) against the Firebase emulators; not re-tested on a physical device since the upgrade.
- Anonymous auth means usernames are not reserved: two people can pick the same name.

## Team & credits

Built by Younès Bessa following a YouTube React Native + Firebase chat tutorial; chat UI by [react-native-gifted-chat](https://github.com/FaridSafi/react-native-gifted-chat).
