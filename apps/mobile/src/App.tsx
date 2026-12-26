import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { askBtlAi } from "@repo/ai";
import { initialTasks } from "@repo/db/seed";

export default function BtlMobileApp() {
  const [aiStatus, setAiStatus] = React.useState("BTL AI Engine Ready");

  const testAi = async () => {
    setAiStatus("Thinking...");
    const res = await askBtlAi("Explain BTL Architecture for mobile");
    setAiStatus(res.text.slice(0, 100) + "...");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>BTL Mobile App</Text>
        <Text style={styles.subtitle}>Beyond The Limits Ecosystem</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🤖 BTL Mobile AI Copilot</Text>
        <Text style={styles.cardText}>{aiStatus}</Text>
        <TouchableOpacity style={styles.button} onPress={testAi}>
          <Text style={styles.buttonText}>Query BTL AI Engine</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📋 Mobile Tasks Sync</Text>
        {initialTasks.map((t) => (
          <View key={t.id} style={styles.taskRow}>
            <Text style={styles.taskTitle}>{t.title}</Text>
            <Text style={styles.taskStatus}>{t.status}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090d16",
    padding: 20,
  },
  header: {
    marginTop: 40,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
  },
  subtitle: {
    fontSize: 14,
    color: "#3b82f6",
    fontWeight: "600",
  },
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
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 12,
  },
  taskRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
  },
  taskTitle: {
    color: "#f8fafc",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  taskStatus: {
    color: "#38bdf8",
    fontSize: 10,
    fontWeight: "bold",
  },
});
