// Pure helpers between Firebase records and react-native-gifted-chat messages.

export const MAX_NAME_LENGTH = 24;
export const MAX_MESSAGE_LENGTH = 1000;
export const HISTORY_SIZE = 50;

/** Returns an error message for an invalid username, or null. */
export function validateName(name) {
  const trimmed = (name || "").trim();
  if (!trimmed) return "Please enter a username.";
  if (trimmed.length > MAX_NAME_LENGTH) return `Usernames are limited to ${MAX_NAME_LENGTH} characters.`;
  return null;
}

/** Builds the record written to `messages/` (the server fills in the timestamp). */
export function toRecord(message, user, timestamp) {
  const text = (message.text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!text) return null;
  return { text, timestamp, user: { _id: user._id, name: user.name } };
}

/** Converts a `messages/` snapshot value ({ key: record }) to GiftedChat messages, newest first. */
export function fromSnapshot(value) {
  return Object.entries(value || {})
    .filter(([, record]) => record && typeof record.text === "string" && record.user)
    .map(([key, record]) => ({
      _id: key,
      text: record.text,
      createdAt: new Date(typeof record.timestamp === "number" ? record.timestamp : Date.now()),
      user: { _id: record.user._id, name: record.user.name },
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}
