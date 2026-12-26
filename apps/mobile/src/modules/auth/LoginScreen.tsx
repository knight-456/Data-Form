import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { mobileApiFetch, MobileApiError, type MobileUser } from "../../lib/api";

interface LoginScreenProps {
  onSignedIn: (user: MobileUser) => void;
}

export function LoginScreen({ onSignedIn }: LoginScreenProps) {
  const [email, setEmail] = React.useState("jashwant@beyondthelimits.dev");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await mobileApiFetch<{ success: true; user: MobileUser }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        }
      );
      onSignedIn(data.user);
    } catch (err) {
      setError(
        err instanceof MobileApiError
          ? err.message
          : "Unable to reach BTL API. Check EXPO_PUBLIC_API_URL."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Sign in to Beyond The Limits</Text>
      <Text style={styles.subtitle}>
        Connects securely to apps/api (/api/v1) with HttpOnly session cookies.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email address"
        placeholderTextColor="#64748b"
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />

      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor="#64748b"
        secureTextEntry
        style={styles.input}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Signing in..." : "Sign In"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#131b2e",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#1e293b",
    marginTop: 24,
  },
  title: { color: "#ffffff", fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  subtitle: { color: "#94a3b8", fontSize: 12, marginBottom: 16, lineHeight: 18 },
  error: {
    color: "#fb7185",
    backgroundColor: "#88133733",
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#0b1120",
    color: "#f8fafc",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 13,
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#ffffff", fontWeight: "bold", fontSize: 13 },
});
