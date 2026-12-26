import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { mobileApiFetch, type MobileTask } from "../../lib/api";

const NEXT_STATUS: Record<MobileTask["status"], MobileTask["status"]> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "IN_REVIEW",
  IN_REVIEW: "COMPLETED",
  COMPLETED: "TODO",
};

export function TasksCard() {
  const [tasks, setTasks] = React.useState<MobileTask[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadTasks = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mobileApiFetch<{ success: true; tasks: MobileTask[] }>(
        "/tasks"
      );
      setTasks(data.tasks);
    } catch {
      setError("Failed to load tasks from BTL API.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const cycleStatus = async (task: MobileTask) => {
    const nextStatus = NEXT_STATUS[task.status];
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    try {
      const res = await mobileApiFetch<{ success: true; task: MobileTask }>(
        `/tasks/${task.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.task : t)));
    } catch {
      loadTasks();
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.cardTitle}>Mobile Tasks Sync</Text>
        <TouchableOpacity onPress={loadTasks}>
          <Text style={styles.refresh}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.muted}>Loading tasks from /api/v1/tasks...</Text>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : tasks.length === 0 ? (
        <Text style={styles.muted}>No tasks yet.</Text>
      ) : (
        tasks.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={styles.taskRow}
            onPress={() => cycleStatus(t)}
          >
            <View style={styles.taskMeta}>
              <Text style={styles.taskTitle}>{t.title}</Text>
              <Text style={styles.taskSub}>
                {t.priority} · tap to advance
              </Text>
            </View>
            <Text style={styles.taskStatus}>{t.status}</Text>
          </TouchableOpacity>
        ))
      )}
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#ffffff" },
  refresh: { fontSize: 12, color: "#38bdf8", fontWeight: "600" },
  muted: { fontSize: 12, color: "#94a3b8", paddingVertical: 8 },
  error: { fontSize: 12, color: "#fb7185", paddingVertical: 8 },
  taskRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
  },
  taskMeta: { flex: 1, paddingRight: 10 },
  taskTitle: { color: "#f8fafc", fontSize: 13, fontWeight: "600" },
  taskSub: { color: "#64748b", fontSize: 11, marginTop: 2 },
  taskStatus: { color: "#38bdf8", fontSize: 10, fontWeight: "bold" },
});
