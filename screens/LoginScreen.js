import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Fire from "../Fire";
import { MAX_NAME_LENGTH, validateName } from "../lib/messages";
import { colors } from "../theme";

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!Fire.configured) return <NotConfigured />;

  const join = async () => {
    const problem = validateName(name);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await Fire.signIn();
      navigation.navigate("Chat", { name: name.trim() });
    } catch (e) {
      setError("Could not connect to the chat server. Check your connection and try again.");
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.circle} />
      <View style={styles.content}>
        <Image source={require("../assets/chat.png")} style={styles.logo} />
        <Text style={styles.title}>Group chat</Text>
        <Text style={styles.subtitle}>Pick a username to join the conversation.</Text>

        <Text style={styles.label}>Username</Text>
        <TextInput
          style={[styles.input, error && styles.inputError]}
          placeholder="e.g. Sarah"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={(value) => {
            setName(value);
            if (error) setError(null);
          }}
          onSubmitEditing={join}
          maxLength={MAX_NAME_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="go"
          accessibilityLabel="Username"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.continue, loading && styles.continueDisabled]}
          onPress={join}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Join the chat"
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.continueText}>Join</Text>
              <Ionicons name="arrow-forward-sharp" size={22} color="#FFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function NotConfigured() {
  return (
    <View style={[styles.container, styles.notConfigured]}>
      <View style={styles.card}>
        <Ionicons name="cloud-offline-outline" size={36} color={colors.primary} />
        <Text style={styles.cardTitle}>Firebase is not configured</Text>
        <Text style={styles.cardText}>
          Copy <Text style={styles.code}>.env.example</Text> to <Text style={styles.code}>.env</Text> and fill in
          your Firebase web app settings, or run the local emulators with{" "}
          <Text style={styles.code}>npm run emulators</Text> and{" "}
          <Text style={styles.code}>npm run web:emulator</Text>. See the README.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  circle: {
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: "#FFF",
    position: "absolute",
    left: -120,
    top: -20,
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    paddingHorizontal: 32,
    paddingTop: 72,
  },
  logo: {
    width: 96,
    height: 96,
    alignSelf: "center",
    marginBottom: 32,
  },
  title: {
    fontWeight: "800",
    fontSize: 30,
    color: colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    marginTop: 6,
    marginBottom: 32,
  },
  label: {
    fontWeight: "700",
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FFF",
    borderRadius: 25,
    paddingHorizontal: 18,
    fontSize: 16,
    color: colors.text,
    fontWeight: "600",
    outlineColor: colors.primary,
  },
  inputError: {
    borderColor: colors.error,
  },
  error: {
    color: colors.error,
    marginTop: 8,
    marginLeft: 18,
    fontSize: 14,
  },
  continue: {
    marginTop: 40,
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 56,
    minWidth: 120,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: "center",
  },
  continueDisabled: {
    opacity: 0.7,
  },
  continueText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 17,
  },
  notConfigured: {
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    gap: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
  },
  code: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    color: colors.text,
  },
});
