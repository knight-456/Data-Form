"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Check, Sparkles, X, Activity, FileText, CheckSquare, HardDrive } from "lucide-react";
import { initialActivityLogs } from "@repo/db";

export function BtlNotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = () => {
    setUnreadCount(0);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Header Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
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
            {initialActivityLogs.map((log: any) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-muted/40 border border-border/30 text-xs font-medium space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground text-[11px]">{log.userName}</span>
                  <span className="text-[10px] text-muted-foreground">Just now</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  <strong className="text-brand font-semibold">{log.action.replace("_", " ")}</strong>: {log.entityName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
