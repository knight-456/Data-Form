import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { mobileApiFetch } from "../../lib/api";

export function AiCopilotCard() {
  const [aiStatus, setAiStatus] = React.useState(
    "Connected via apps/api (/api/v1/ai/chat)."
  );
  const [loading, setLoading] = React.useState(false);

  const queryAi = async () => {
    setLoading(true);
    setAiStatus("Thinking...");
    try {
      const res = await mobileApiFetch<{
        success: true;
        result: string;
        source: string;
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          prompt: "Explain BTL Architecture for mobile",
        }),
      });
      setAiStatus(res.result.slice(0, 220));
    } catch {
      setAiStatus("Unable to reach /api/v1/ai/chat.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>BTL Mobile AI Copilot</Text>
      <Text style={styles.cardText}>{aiStatus}</Text>
      <TouchableOpacity
        style={[styles.button, loading && styles.disabled]}
        onPress={queryAi}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Querying..." : "Query BTL AI API"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#131b2e",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 12,
    color: "#94a3b8",
    marginBottom: 12,
    lineHeight: 18,
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#ffffff", fontWeight: "bold", fontSize: 12 },
});
