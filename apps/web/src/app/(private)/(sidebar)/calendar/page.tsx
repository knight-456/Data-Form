"use client";

import React, { useState } from "react";
import { Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight, Clock, User, X, Check } from "lucide-react";

type TEvent = {
  id: string;
  title: string;
  category: "Sprint Release" | "Design Review" | "AI Maintenance" | "Client Demo";
  date: string;
  time: string;
  author: string;
};

export default function CalendarPage() {
  const [events, setEvents] = useState<TEvent[]>([
    {
      id: "evt-1",
      title: "v2.5.0 BTL AI & Drive Cloud Production Release",
      category: "Sprint Release",
      date: "2026-07-28",
      time: "10:00 AM",
      author: "Jashwant Rana",
    },
    {
      id: "evt-2",
      title: "Mobile Location Deduplication Architecture Review",
      category: "Design Review",
      date: "2026-07-29",
      time: "02:30 PM",
      author: "Ashutosh Anand",
    },
    {
      id: "evt-3",
      title: "Google Gemini AI Free Tier Token Telemetry Audit",
      category: "AI Maintenance",
      date: "2026-07-30",
      time: "11:00 AM",
      author: "Jashwant Rana",
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TEvent["category"]>("Sprint Release");
  const [date, setDate] = useState("2026-07-31");
  const [time, setTime] = useState("11:00 AM");

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newEvt: TEvent = {
      id: `evt-${Date.now()}`,
      title,
      category,
      date,
      time,
      author: "Jashwant Rana",
    };

    setEvents((prev) => [...prev, newEvt]);
    setTitle("");
    setModalOpen(false);
  };

  const getCategoryBadge = (cat: TEvent["category"]) => {
    switch (cat) {
      case "Sprint Release":
        return "bg-brand/10 text-brand border-brand/20";
      case "AI Maintenance":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "Design Review":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Calendar Suite
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Sprint Schedule Planner
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Team sprint planning, architectural reviews & AI maintenance calendar
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Event</span>
        </button>
      </div>

      {/* Events List Grid */}
      <div className="space-y-3">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-brand/40 transition-all shadow-sm flex items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getCategoryBadge(evt.category)}`}>
                  {evt.category}
                </span>
                <span className="text-xs font-bold text-foreground">{evt.title}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground font-semibold">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand" />
                  <span>{evt.date} at {evt.time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{evt.author}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD EVENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-brand" /> Schedule Sprint Event
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Event Title:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. BTL Drive S3 Chunked Upload Review"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Category:</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="Sprint Release">Sprint Release</option>
                  <option value="Design Review">Design Review</option>
                  <option value="AI Maintenance">AI Maintenance</option>
                  <option value="Client Demo">Client Demo</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Date:</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Time:</label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold hover:bg-brand/90 transition-all cursor-pointer shadow-md mt-2"
              >
                Schedule Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
