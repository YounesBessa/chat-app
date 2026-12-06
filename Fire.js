import { initializeApp, getApps, getApp } from "firebase/app";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import {
  getDatabase,
  ref,
  push,
  serverTimestamp,
  onChildAdded,
  off,
} from "firebase/database";
import firebaseConfig from "./firebaseConfig";
import { createAuth } from "./firebaseAuth";

class Fire {
  constructor() {
    this.init();
    this.checkAuth();
  }

  init = () => {
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    this.auth = createAuth(this.app);
    this.database = getDatabase(this.app);
  };

  checkAuth = () => {
    onAuthStateChanged(this.auth, (user) => {
      if (!user) {
        signInAnonymously(this.auth);
      }
    });
  };

  send = (messages) => {
    messages.forEach((item) => {
      const message = {
        text: item.text,
        timestamp: serverTimestamp(),
        user: item.user,
      };

      push(this.db, message);
    });
  };

  parse = (message) => {
    const { user, text, timestamp } = message.val();
    const { key: _id } = message;
    const createdAt = new Date(timestamp);

    return {
      _id,
      createdAt,
      text,
      user,
    };
  };

  get = (callback) => {
    onChildAdded(this.db, (snapshot) => callback(this.parse(snapshot)));
  };

  off() {
    off(this.db);
  }

  get db() {
    return ref(this.database, "messages");
  }

  get uid() {
    return (this.auth.currentUser || {}).uid;
  }
}

export default new Fire();
