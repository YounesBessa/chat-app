import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bubble, GiftedChat, Send } from "react-native-gifted-chat";
import { Ionicons } from "@expo/vector-icons";
import Fire from "../Fire";
import { MAX_MESSAGE_LENGTH } from "../lib/messages";
import { colors } from "../theme";

export default function ChatScreen({ navigation, route }) {
  const [messages, setMessages] = useState(null); // null = still loading
  const [error, setError] = useState(null);
  const name = route.params?.name;

  const user = useMemo(() => ({ _id: Fire.uid, name }), [name]);

  useEffect(() => {
    // Opened without signing in (e.g. page reload on web): back to the login screen.
    if (!name || !Fire.uid) {
      navigation.replace("Login");
      return undefined;
    }
    return Fire.subscribe(setMessages, (e) => {
      console.warn(e);
      setError("Messages could not be loaded (permission denied or offline).");
    });
  }, [name, navigation]);

  const onSend = (newMessages) =>
    Fire.send(newMessages, user)
      .then(() => setError(null))
      .catch((e) => {
        console.warn(e);
        // The database allows one message per 2 seconds per user (see database.rules.json).
        setError(
          /permission/i.test(String(e?.message || e?.code))
            ? "Slow down a little: one message every 2 seconds."
            : "Your message could not be sent."
        );
      });

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Leave the chat"
        >
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Group chat</Text>
          <Text style={styles.subtitle}>Signed in as {name}</Text>
        </View>
        <View style={styles.online} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {messages === null && !error ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <View style={styles.chat}>
          <GiftedChat
            messages={messages || []}
            onSend={onSend}
            user={user}
            isUsernameVisible
            isSendButtonAlwaysVisible
            textInputProps={{ placeholder: "Write a message…", maxLength: MAX_MESSAGE_LENGTH }}
            renderChatEmpty={() => (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No messages yet. Say hello!</Text>
              </View>
            )}
            renderSend={(props) => <Send {...props} textStyle={styles.send} />}
            renderBubble={(props) => (
              <Bubble
                {...props}
                wrapperStyle={{
                  right: { backgroundColor: colors.primary },
                  left: { backgroundColor: "#FFF" },
                }}
              />
            )}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: {
    padding: 4,
    marginRight: 8,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
  },
  online: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#3CC47C",
    marginRight: 8,
  },
  error: {
    backgroundColor: "#FDECEC",
    color: colors.error,
    padding: 10,
    textAlign: "center",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chat: {
    flex: 1,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ scaleY: -1 }],
  },
  send: {
    color: colors.primary,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
  },
});
