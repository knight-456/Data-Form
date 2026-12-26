import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { mobileApiFetch, type MobileUser } from "./lib/api";
import { LoginScreen } from "./modules/auth/LoginScreen";
import { TasksCard } from "./modules/tasks/TasksCard";
import { AiCopilotCard } from "./modules/ai/AiCopilotCard";

export default function BtlMobileApp() {
  const [user, setUser] = React.useState<MobileUser | null>(null);
  const [checking, setChecking] = React.useState(true);

  React.useEffect(() => {
    mobileApiFetch<{ success: true; user: MobileUser }>("/auth/me")
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    try {
      await mobileApiFetch("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>BTL Mobile App</Text>
          <Text style={styles.subtitle}>Beyond The Limits Ecosystem</Text>
        </View>
        {user ? (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {checking ? (
        <Text style={styles.loading}>Checking session...</Text>
      ) : !user ? (
        <LoginScreen onSignedIn={setUser} />
      ) : (
        <>
          <Text style={styles.welcome}>
            Signed in as {user.name} ({user.role})
          </Text>
          <AiCopilotCard />
          <TasksCard />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#090d16", padding: 20 },
  header: {
    marginTop: 40,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#ffffff" },
  subtitle: { fontSize: 13, color: "#3b82f6", fontWeight: "600" },
  loading: { color: "#94a3b8", fontSize: 13, marginTop: 24 },
  welcome: { color: "#cbd5e1", fontSize: 12, marginBottom: 12 },
  logoutBtn: {
    borderWidth: 1,
    borderColor: "#334155",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  logoutText: { color: "#cbd5e1", fontSize: 11, fontWeight: "600" },
});
