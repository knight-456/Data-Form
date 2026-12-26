"use client";

import React, { useState, useEffect } from "react";
import {
  CheckSquare,
  Plus,
  Sparkles,
  Calendar,
  User,
  AlertCircle,
  Clock,
  CheckCircle2,
  X,
  Search,
  Filter,
} from "lucide-react";
import { ITask, TTaskPriority, TTaskStatus } from "@repo/db";

const columns: { id: TTaskStatus; title: string; color: string; bg: string }[] = [
  { id: "TODO", title: "To Do", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: "IN_PROGRESS", title: "In Progress", color: "text-brand", bg: "bg-brand/10 border-brand/20" },
  { id: "IN_REVIEW", title: "In Review", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { id: "COMPLETED", title: "Completed", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Add Task Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TTaskPriority>("HIGH");
  const [assigneeName, setAssigneeName] = useState("Jashwant Rana");
  const [dueDate, setDueDate] = useState("2026-08-10");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/btl/tasks");
      const data = await res.json();
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("[BTL Tasks Error]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAiTaskGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiGenerating) return;
    setAiGenerating(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Create a BTL Task ticket based on this prompt: "${aiPrompt}". Output formatted task details.`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const newTask: ITask = {
          id: `task-${Date.now()}`,
          title: aiPrompt,
          description: data.result,
          status: "TODO",
          priority: "HIGH",
          assigneeName: "Jashwant Rana",
          dueDate: "2026-08-15",
          tags: ["AI Generated", "Task Copilot"],
          createdAt: new Date().toISOString(),
        };
        setTasks((prev) => [newTask, ...prev]);
        setAiPrompt("");
      }
    } catch (err) {
      console.error("AI Task Generation error:", err);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleCreateTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await fetch("/api/btl/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
          assigneeName,
          dueDate,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTasks((prev) => [data.task, ...prev]);
        setTitle("");
        setDescription("");
        setModalOpen(false);
      }
    } catch (err) {
      console.error("Task submit error:", err);
    }
  };

  const moveTaskStatus = (taskId: string, newStatus: TTaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  const getPriorityBadge = (p: TTaskPriority) => {
    switch (p) {
      case "URGENT":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "MEDIUM":
        return "bg-brand/10 text-brand border-brand/20";
      default:
        return "bg-muted text-muted-foreground border-border/40";
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Tasks
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Kanban & AI Copilot
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Linear & Trello-style task management engine with automated AI ticket generator
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Task Ticket</span>
        </button>
      </div>

      {/* AI Task Generator Bar */}
      <form
        onSubmit={handleAiTaskGenerate}
        className="flex items-center gap-2 p-2 rounded-2xl bg-card border border-border/60 shadow-sm"
      >
        <div className="pl-3 text-amber-400">
          <Sparkles className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="AI Task Generator: e.g. 'Create a high-priority task for Android WorkManager location watchdog'..."
          className="flex-1 bg-transparent px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none font-medium"
        />
        <button
          type="submit"
          disabled={!aiPrompt.trim() || aiGenerating}
          className="px-4 py-2.5 rounded-xl bg-brand text-primary-foreground font-bold text-xs shadow-md hover:bg-brand/90 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{aiGenerating ? "Generating..." : "Generate AI Task"}</span>
        </button>
      </form>

      {/* 4-Column Kanban Board */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="p-4 rounded-[24px] bg-card/60 border border-border/40 flex flex-col justify-between space-y-4"
            >
              {/* Column Header */}
              <div className={`flex items-center justify-between p-3 rounded-2xl border ${col.bg}`}>
                <div className="flex items-center gap-2 font-bold text-xs">
                  <span className={`w-2 h-2 rounded-full ${col.color} bg-current`} />
                  <span className="text-foreground">{col.title}</span>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-background/80 text-muted-foreground">
                  {colTasks.length}
                </span>
              </div>

              {/* Column Task Cards */}
              <div className="space-y-3 min-h-[300px]">
                {loading ? (
                  <div className="p-6 text-center text-xs font-bold text-muted-foreground animate-pulse">
                    Loading tasks...
                  </div>
                ) : colTasks.length === 0 ? (
                  <div className="p-8 text-center text-xs font-medium text-muted-foreground/60 border border-dashed border-border/30 rounded-2xl">
                    No tasks in {col.title}
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl bg-card border border-border/40 hover:border-brand/40 transition-all shadow-sm space-y-3 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${getPriorityBadge(
                            task.priority
                          )}`}
                        >
                          {task.priority}
                        </span>
                        <div className="flex items-center gap-1">
                          {col.id !== "COMPLETED" && (
                            <button
                              type="button"
                              onClick={() => moveTaskStatus(task.id, "COMPLETED")}
                              className="p-1 text-muted-foreground hover:text-emerald-400 transition-colors cursor-pointer"
                              title="Mark Completed"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-foreground group-hover:text-brand transition-colors">
                          {task.title}
                        </h4>
                        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 font-medium">
                          {task.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border/30 flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-brand" />
                          <span>{task.assigneeName}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span>{task.dueDate}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE TASK MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-brand" /> Create Task Ticket
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Task Title:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Implement WebSocket Reconnection Backoff"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Description:</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details & technical requirements..."
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand h-24 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Priority:</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  >
                    <option value="URGENT">Urgent</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Due Date:</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold hover:bg-brand/90 transition-all cursor-pointer shadow-md mt-2"
              >
                Create Task Ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
