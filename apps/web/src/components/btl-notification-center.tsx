"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Activity } from "lucide-react";
import type { IActivityLog } from "@repo/db";
import { btlApiFetch } from "@/lib/btl-api";

export function BtlNotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [logs, setLogs] = useState<IActivityLog[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastSeenId, setLastSeenId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadActivity = async () => {
    try {
      const data = await btlApiFetch<{ success: true; logs: IActivityLog[] }>("/activity");
      setLogs(data.logs);
      if (!isOpen && data.logs.length > 0 && data.logs[0].id !== lastSeenId) {
        const unread = lastSeenId
          ? Math.max(0, data.logs.findIndex((l) => l.id === lastSeenId))
          : Math.min(data.logs.length, 3);
        setUnreadCount(unread);
      }
    } catch {
      // Quietly ignore when API server is offline during UI-only dev
    }
  };

  useEffect(() => {
    loadActivity();
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      loadActivity();
    }
  };

  const markAllRead = () => {
    setUnreadCount(0);
    if (logs.length > 0) setLastSeenId(logs[0].id);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Header Bell Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="relative p-2 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50 transition-all cursor-pointer"
        aria-label="BTL Activity Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-black text-[9px] flex items-center justify-center shadow-md animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Slide-out Event Drawer */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-card text-card-foreground border border-border/80 rounded-[28px] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[99999] animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand" />
              <h3 className="text-xs font-bold text-foreground">BTL Activity Feed</h3>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] font-bold text-brand hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-[11px] text-muted-foreground text-center py-4">
                No recent activity yet.
              </p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-muted/40 border border-border/30 text-xs font-medium space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground text-[11px]">{log.userName}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    <strong className="text-brand font-semibold">{log.action.replace(/_/g, " ")}</strong>: {log.entityName}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
