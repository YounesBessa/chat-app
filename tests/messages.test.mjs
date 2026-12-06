import test from "node:test";
import assert from "node:assert/strict";
import { fromSnapshot, toRecord, validateName } from "../lib/messages.js";

test("usernames are required and length-limited", () => {
  assert.equal(validateName("  "), "Please enter a username.");
  assert.match(validateName("x".repeat(25)), /24 characters/);
  assert.equal(validateName(" Sarah "), null);
});

test("toRecord trims text, drops empty messages and keeps only id and name", () => {
  const user = { _id: "u1", name: "Sarah", avatar: "ignored" };
  assert.deepEqual(toRecord({ text: "  hi  " }, user, 123), { text: "hi", timestamp: 123, user: { _id: "u1", name: "Sarah" } });
  assert.equal(toRecord({ text: "   " }, user, 123), null);
  assert.equal(toRecord({ text: "a".repeat(1200) }, user, 1).text.length, 1000);
});

test("fromSnapshot returns valid messages, newest first", () => {
  const messages = fromSnapshot({
    a: { text: "first", timestamp: 1000, user: { _id: "u1", name: "Sarah" } },
    b: { text: "second", timestamp: 2000, user: { _id: "u2", name: "Karim" } },
    broken: { timestamp: 3000 },
  });
  assert.deepEqual(messages.map((m) => m._id), ["b", "a"]);
  assert.equal(messages[0].createdAt.getTime(), 2000);
  assert.deepEqual(fromSnapshot(null), []);
});
