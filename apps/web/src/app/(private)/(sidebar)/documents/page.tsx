"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Save,
  Sparkles,
  Search,
  Bold,
  Italic,
  Heading,
  Code,
  List,
  Quote,
  Check,
  RefreshCw,
  Tag,
  Calendar,
  User,
  X,
  Share2,
} from "lucide-react";
import { IDocument } from "@repo/db";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<IDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<IDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [aiWorking, setAiWorking] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/btl/documents");
      const data = await res.json();
      if (data.success && data.documents.length > 0) {
        setDocuments(data.documents);
        selectDoc(data.documents[0]);
      }
    } catch (err) {
      console.error("[BTL Docs Error]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const selectDoc = (doc: IDocument) => {
    setActiveDoc(doc);
    setTitle(doc.title);
    setContent(doc.content);
  };

  const handleCreateNew = () => {
    const newDoc: IDocument = {
      id: `doc-${Date.now()}`,
      title: "Untitled Technical Specification",
      content: "Write your technical specification, design system guidelines, or architectural draft here...",
      authorId: "usr-1",
      authorName: "Jashwant Rana",
      status: "DRAFT",
      category: "Engineering",
      tags: ["Draft", "Spec"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDocuments((prev) => [newDoc, ...prev]);
    selectDoc(newDoc);
  };

  const handleSaveDoc = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);

    try {
      const res = await fetch("/api/btl/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          authorName: "Jashwant Rana",
          category: activeDoc?.category || "Engineering",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setDocuments((prev) =>
          prev.map((d) => (d.id === activeDoc?.id ? data.document : d))
        );
        setActiveDoc(data.document);
      }
    } catch (err) {
      console.error("Save doc error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleAiAction = async (actionType: "summarize" | "grammar" | "expand") => {
    if (!content.trim() || aiWorking) return;
    setAiWorking(true);

    let promptText = "";
    if (actionType === "summarize") promptText = `Summarize this technical document:\n\n${content}`;
    if (actionType === "grammar") promptText = `Polish grammar and structure of this text:\n\n${content}`;
    if (actionType === "expand") promptText = `Expand this technical specification with architecture details:\n\n${content}`;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText }),
      });

      const data = await res.json();
      if (data.success && data.result) {
        if (actionType === "summarize") {
          setContent((prev) => `${prev}\n\n---\n### 🤖 AI Executive Summary\n${data.result}`);
        } else {
          setContent(data.result);
        }
      }
    } catch (err) {
      console.error("AI action error:", err);
    } finally {
      setAiWorking(false);
    }
  };

  const insertFormatting = (prefix: string, suffix = "") => {
    setContent((prev) => `${prev}\n${prefix}sample text${suffix}`);
  };

  const filteredDocs = documents.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden bg-background">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-border/50 bg-card/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-md">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Docs
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                Rich Text & AI Suite
              </span>
            </h1>
            <p className="text-xs text-muted-foreground font-medium">Enterprise document creation & technical specs editor</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCreateNew}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-muted/60 hover:bg-muted text-foreground text-xs font-bold transition-all border border-border/50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Document</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDoc}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand text-primary-foreground text-xs font-bold transition-all shadow-md hover:bg-brand/90 cursor-pointer disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? "Saving..." : "Save Document"}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Sidebar List + Docs Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Document List */}
        <div className="w-80 border-r border-border/40 bg-card/40 flex flex-col overflow-hidden hidden md:flex">
          {/* Search Bar */}
          <div className="p-4 border-b border-border/40">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search specs & docs..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted/50 border border-border/50 text-xs font-medium text-foreground focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {/* Documents List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="p-8 text-center text-xs font-bold text-muted-foreground animate-pulse">
                Loading BTL Documents...
              </div>
            ) : filteredDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => selectDoc(doc)}
                className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer border ${
                  activeDoc?.id === doc.id
                    ? "bg-brand/10 border-brand text-foreground shadow-sm"
                    : "bg-card/60 hover:bg-muted border-border/30 text-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                    {doc.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{doc.status}</span>
                </div>
                <h3 className="text-xs font-bold text-foreground line-clamp-1">{doc.title}</h3>
                <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1">{doc.content}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right Editor Area */}
        {activeDoc ? (
          <div className="flex-1 flex flex-col bg-card overflow-hidden">
            {/* Formatting & AI Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 px-6 border-b border-border/40 bg-muted/20">
              {/* Text Formatting Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => insertFormatting("**", "**")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Bold"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("*", "*")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Italic"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("### ")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Heading"
                >
                  <Heading className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("```ts\n", "\n```")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Code block"
                >
                  <Code className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("* ")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="List item"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Inline BTL AI Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAiAction("summarize")}
                  disabled={aiWorking}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>✨ AI Summarize</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAiAction("grammar")}
                  disabled={aiWorking}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand/10 hover:bg-brand/20 text-brand border border-brand/30 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>✨ Fix Grammar</span>
                </button>
              </div>
            </div>

            {/* Document Content Canvas */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 max-w-4xl mx-auto w-full">
              {/* Document Title Input */}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Document Title..."
                className="w-full text-2xl sm:text-3xl font-black text-foreground bg-transparent border-none focus:outline-none placeholder:text-muted-foreground/40"
              />

              {/* Document Meta Info */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground pb-4 border-b border-border/30">
                <div className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-brand" />
                  <span>{activeDoc.authorName}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-brand" />
                  <span>{activeDoc.updatedAt.split("T")[0]}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/50 font-bold">
                  {activeDoc.category}
                </span>
              </div>

              {/* Content Textarea */}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing technical documentation, architecture specs, or notes..."
                className="w-full h-[450px] bg-transparent text-sm leading-relaxed text-foreground font-mono focus:outline-none resize-none placeholder:text-muted-foreground/40"
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-xs font-bold text-muted-foreground">
            Select a document from the left sidebar or create a new specification.
          </div>
        )}
      </div>
    </div>
  );
}
