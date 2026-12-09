import { initializeApp, getApps, getApp } from "firebase/app";
import { connectAuthEmulator, signInAnonymously } from "firebase/auth";
import {
  connectDatabaseEmulator,
  getDatabase,
  limitToLast,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp,
  update,
} from "firebase/database";
import { emulator, firebaseConfig, isFirebaseConfigured } from "./firebaseSettings";
import { createAuth } from "./firebaseAuth";
import { HISTORY_SIZE, fromSnapshot, toRecord } from "./lib/messages";

// All Firebase access lives here: lazy init, anonymous sign-in, send and subscribe.
class Fire {
  services = null;

  get configured() {
    return isFirebaseConfigured;
  }

  init() {
    if (this.services) return this.services;
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const auth = createAuth(app);
    const database = getDatabase(app);
    if (emulator) {
      connectAuthEmulator(auth, `http://${emulator.host}:${emulator.authPort}`, { disableWarnings: true });
      connectDatabaseEmulator(database, emulator.host, emulator.databasePort);
    }
    this.services = { app, auth, database };
    return this.services;
  }

  /** Signs in anonymously (or reuses the saved session) and resolves with the uid. */
  async signIn() {
    const { auth } = this.init();
    if (auth.currentUser) return auth.currentUser.uid;
    const { user } = await signInAnonymously(auth);
    return user.uid;
  }

  get uid() {
    return this.services?.auth.currentUser?.uid;
  }

  get messagesRef() {
    return ref(this.init().database, "messages");
  }

  /**
   * Sends messages one by one. Each message is written together with `lastPost/<uid>` in a
   * single atomic update: the database rules use it to allow one message per 2 seconds per user.
   */
  send = async (messages, user) => {
    const { database } = this.init();
    for (const message of messages) {
      const record = toRecord(message, user, serverTimestamp());
      if (!record) continue;
      const key = push(this.messagesRef).key;
      await update(ref(database), {
        [`messages/${key}`]: record,
        [`lastPost/${user._id}`]: serverTimestamp(),
      });
    }
  };

  /** Streams the latest messages (newest first); returns the unsubscribe function. */
  subscribe(onMessages, onError) {
    const latest = query(this.messagesRef, orderByChild("timestamp"), limitToLast(HISTORY_SIZE));
    return onValue(latest, (snapshot) => onMessages(fromSnapshot(snapshot.val())), onError);
  }
}

export default new Fire();
