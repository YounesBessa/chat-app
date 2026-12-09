// Tests database.rules.json against the Realtime Database emulator.
// Run with: npm run test:rules  (starts the emulator, needs Java 21+)
import { after, before, beforeEach, test } from "node:test";
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

const NOW = { ".sv": "timestamp" };
let env;

before(async () => {
  const [host, port] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST || "127.0.0.1:9000").split(":");
  env = await initializeTestEnvironment({
    projectId: "demo-chat-app",
    database: { host, port: Number(port), rules: readFileSync("database.rules.json", "utf8") },
  });
});
after(() => env?.cleanup());
beforeEach(() => env.clearDatabase());

const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database();
const message = (uid, text = "hello") => ({ text, timestamp: NOW, user: { _id: uid, name: "Sarah" } });
const post = (uid, key, msg = message(uid)) =>
  db(uid).ref().update({ [`messages/${key}`]: msg, [`lastPost/${uid}`]: NOW });
const latest = (uid, limit = 50) => db(uid).ref("messages").orderByChild("timestamp").limitToLast(limit).get();

test("signed-out visitors can't read or write", async () => {
  await assertFails(latest(null));
  await assertFails(db(null).ref("messages/m1").set(message("alice")));
});

test("signed-in users can read the latest 50 messages, but not more or unbounded", async () => {
  await assertSucceeds(latest("alice"));
  await assertFails(latest("alice", 51));
  await assertFails(db("alice").ref("messages").get());
});

test("a message is accepted only together with lastPost", async () => {
  await assertSucceeds(post("alice", "m1"));
  await assertFails(db("bob").ref("messages/m2").set(message("bob")));
});

test("one message per 2 seconds per user", async () => {
  await assertSucceeds(post("alice", "m1"));
  await assertFails(post("alice", "m2"));
  await assertSucceeds(post("bob", "m3"));
});

test("users can't post as someone else or touch their lastPost", async () => {
  await assertFails(post("alice", "m1", message("bob")));
  await assertFails(db("alice").ref("lastPost/bob").set(NOW));
});

test("messages are validated and can't be edited or deleted", async () => {
  await assertFails(post("alice", "m1", message("alice", "")));
  await assertFails(post("alice", "m2", message("alice", "x".repeat(1001))));
  await assertFails(post("alice", "m3", { ...message("alice"), extra: true }));
  await assertFails(post("alice", "m4", { ...message("alice"), timestamp: 1 }));
  await env.withSecurityRulesDisabled((ctx) =>
    ctx.database().ref("messages/old").set({ text: "hi", timestamp: 1, user: { _id: "alice", name: "Sarah" } })
  );
  await assertFails(db("alice").ref("messages/old/text").set("edited"));
  await assertFails(db("alice").ref("messages/old").remove());
});
