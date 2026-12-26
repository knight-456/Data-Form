"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, X, RefreshCw, Cpu } from "lucide-react";
import { btlApiFetch } from "@/lib/btl-api";

type TMessage = {
  id: string;
  sender: "user" | "ai";
  text: string;
  source?: string;
  time: string;
};

const quickPrompts = [
  { label: "Explain BTL Architecture", icon: "🏛️" },
  { label: "Summarize Jashwant's Experience", icon: "👤" },
  { label: "Create a Task Ticket", icon: "📋" },
  { label: "Summarize BTL Products & Docs", icon: "📄" },
];

export function BtlAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<TMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "👋 Hi! I am **BTL AI** — the intelligent copilot powering Beyond The Limits. Ask me about BTL Architecture, Jashwant's work, task tickets, or docs!",
      source: "btl-local-ai",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputPrompt.trim();
    if (!textToSend || isGenerating) return;

    const userMsg: TMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInputPrompt("");
    setIsGenerating(true);

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("model" as const),
        content: m.text,
      }));
      const data = await btlApiFetch<{
        success: true;
        result: string;
        source?: string;
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ prompt: textToSend, history }),
      });

      const aiMsg: TMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.result,
        source: data.source,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errorMsg: TMessage = {
        id: `err-${Date.now()}`,
        sender: "ai",
        text: "⚠️ Failed to connect to AI engine. Please check your internet connection or try again.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* Floating BTL AI Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 left-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-brand via-blue-600 to-indigo-600 text-white font-bold text-xs shadow-[0_10px_30px_rgba(59,130,246,0.4)] hover:scale-105 transition-all cursor-pointer group"
      >
        <Sparkles className="w-4 h-4 text-amber-300 animate-pulse group-hover:rotate-12 transition-transform" />
        <span>BTL AI Assistant</span>
        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-white/20 text-white border border-white/30">
          FREE
        </span>
      </button>

      {/* Slide-in BTL AI Assistant Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex justify-end p-2 sm:p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative z-10 w-full max-w-md h-[92vh] max-h-[700px] my-auto bg-card text-card-foreground border border-border/80 rounded-[28px] shadow-[0_0_80px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-muted/30 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-brand to-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    BTL AI Copilot
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      100% FREE
                    </span>
                  </h3>
                  <p className="text-[11px] font-semibold text-muted-foreground">Beyond The Limits Platform Intelligence</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Prompts Carousel Bar */}
            <div className="px-4 py-2 border-b border-border/30 bg-muted/20 flex gap-2 overflow-x-auto no-scrollbar">
              {quickPrompts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSend(item.label)}
                  disabled={isGenerating}
                  className="px-3 py-1.5 rounded-xl bg-muted/60 hover:bg-muted border border-border/50 text-[11px] font-bold text-muted-foreground hover:text-foreground shrink-0 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] p-3.5 rounded-[20px] text-xs font-medium leading-relaxed shadow-sm ${
                      msg.sender === "user"
                        ? "bg-brand text-primary-foreground rounded-tr-none"
                        : "bg-muted/80 text-foreground border border-border/40 rounded-tl-none"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  </div>
                  <div className="flex items-center gap-2 mt-1 px-1 text-[10px] text-muted-foreground font-semibold">
                    <span>{msg.time}</span>
                    {msg.source === "google-gemini-free" && (
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Gemini Free
                      </span>
                    )}
                    {msg.source === "btl-local-ai" && (
                      <span className="text-brand font-bold flex items-center gap-1">
                        <Cpu className="w-3 h-3" /> BTL Engine
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-muted/50 border border-border/30 w-fit text-xs font-bold text-muted-foreground animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin text-brand" />
                  <span>BTL AI is thinking...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-border/50 bg-muted/20">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  placeholder="Ask BTL AI about architecture, docs, tasks..."
                  className="flex-1 bg-muted/60 border border-border/50 rounded-2xl px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand transition-colors font-medium"
                />
                <button
                  type="submit"
                  disabled={!inputPrompt.trim() || isGenerating}
                  className="p-2.5 rounded-2xl bg-brand text-primary-foreground hover:bg-brand/90 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
