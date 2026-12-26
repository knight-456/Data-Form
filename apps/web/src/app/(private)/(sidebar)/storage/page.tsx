"use client";

import React, { useState, useEffect } from "react";
import {
  HardDrive,
  CloudUpload,
  Search,
  Grid,
  List,
  FileText,
  FileCode,
  Image as ImageIcon,
  Archive,
  Star,
  Share2,
  Eye,
  Download,
  Trash2,
  X,
  Check,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import type { IStorageFile, TFileType } from "@repo/db";
import { btlApiFetch } from "@/lib/btl-api";

type TStorageUsage = {
  usedBytes: number;
  usedGb: number;
  totalGb: number;
  percentage: number;
};

export default function StoragePage() {
  const [files, setFiles] = useState<IStorageFile[]>([]);
  const [usage, setUsage] = useState<TStorageUsage>({
    usedBytes: 0,
    usedGb: 0,
    totalGb: 100,
    percentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Upload Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadFileType, setUploadFileType] = useState<TFileType>("DOCUMENT");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Preview Drawer State
  const [previewFile, setPreviewFile] = useState<IStorageFile | null>(null);

  // Share Link Modal State
  const [shareFile, setShareFile] = useState<IStorageFile | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const data = await btlApiFetch<{
        success: true;
        files: IStorageFile[];
        usage: TStorageUsage;
      }>("/storage");
      setFiles(data.files);
      setUsage(data.usage);
    } catch (err) {
      console.error("[BTL Drive Error]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim() || isUploading) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate chunked upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25;
      });
    }, 250);

    setTimeout(async () => {
      try {
        const sizeMb = Number((Math.random() * 5 + 1).toFixed(1));
        const data = await btlApiFetch<{
          success: true;
          file: IStorageFile;
          usage: TStorageUsage;
        }>("/storage", {
          method: "POST",
          body: JSON.stringify({
            name: uploadFileName,
            type: uploadFileType,
            size: `${sizeMb} MB`,
            sizeBytes: Math.round(sizeMb * 1024 * 1024),
          }),
        });

        setFiles((prev) => [data.file, ...prev]);
        setUsage(data.usage);
        setUploadFileName("");
        setUploadModalOpen(false);
      } catch (err) {
        console.error("Upload error:", err);
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    }, 1200);
  };

  const copyShareLink = (file: IStorageFile) => {
    navigator.clipboard.writeText(file.url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const toggleStar = async (fileId: string) => {
    const target = files.find((f) => f.id === fileId);
    if (!target) return;
    const nextStarred = !target.starred;
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, starred: nextStarred } : f))
    );
    try {
      await btlApiFetch(`/storage/${fileId}`, {
        method: "PATCH",
        body: JSON.stringify({ starred: nextStarred }),
      });
    } catch (err) {
      console.error("Toggle star error:", err);
      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, starred: !nextStarred } : f))
      );
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    const previous = files;
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    if (previewFile?.id === fileId) setPreviewFile(null);
    try {
      const data = await btlApiFetch<{ success: true; usage: TStorageUsage }>(
        `/storage/${fileId}`,
        { method: "DELETE" }
      );
      setUsage(data.usage);
    } catch (err) {
      console.error("Delete file error:", err);
      setFiles(previous);
    }
  };

  const filteredFiles = files.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "ALL" || f.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getFileIcon = (type: TFileType) => {
    switch (type) {
      case "CODE":
        return <FileCode className="w-6 h-6 text-brand" />;
      case "IMAGE":
        return <ImageIcon className="w-6 h-6 text-emerald-400" />;
      case "ARCHIVE":
        return <Archive className="w-6 h-6 text-amber-400" />;
      default:
        return <FileText className="w-6 h-6 text-indigo-400" />;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Drive
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Cloud Storage Suite
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Secure enterprise file storage, specs repository & asset distribution
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
        >
          <CloudUpload className="w-4 h-4" />
          <span>Upload File</span>
        </button>
      </div>

      {/* Storage Capacity Usage Bar */}
      <div className="p-5 rounded-[22px] bg-card border border-border/50 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2 text-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Cloud Storage Quota</span>
          </div>
          <span className="text-muted-foreground font-semibold">
            {(usage.usedBytes / (1024 * 1024)).toFixed(2)} MB / {usage.totalGb} GB Used ({usage.percentage}%)
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-muted overflow-hidden flex">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(usage.usedBytes > 0 ? 1 : 0, usage.percentage))}%` }}
            title={`Used (${usage.percentage}%)`}
          />
        </div>
        <div className="flex items-center gap-4 text-[11px] font-semibold text-muted-foreground pt-1">
          <span>{files.length} stored files</span>
          <span>Live usage from BTL API</span>
        </div>
      </div>

      {/* Filter & View Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Type Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "DOCUMENT", "CODE", "IMAGE", "ARCHIVE"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedType === type
                  ? "bg-brand text-primary-foreground shadow-md"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/40"
              }`}
            >
              {type === "ALL" ? "All Files" : type}
            </button>
          ))}
        </div>

        {/* Search Bar & View Mode Toggle */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="pl-9 pr-4 py-2 rounded-xl bg-card border border-border/50 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand w-48 sm:w-64"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/60 border border-border/50">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "grid" ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "table" ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Files Display Section */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-muted-foreground animate-pulse">
          Loading BTL Drive Cloud Storage...
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="p-12 rounded-[24px] bg-card border border-border/40 text-center space-y-3">
          <HardDrive className="w-10 h-10 mx-auto text-muted-foreground" />
          <h3 className="text-sm font-bold text-foreground">No files found</h3>
          <p className="text-xs text-muted-foreground font-medium">Try adjusting your filter or upload a new file.</p>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-brand/40 transition-all duration-300 flex flex-col justify-between group shadow-sm"
            >
              <div>
                {/* Header: Icon, Star, Menu */}
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="p-3 rounded-2xl bg-muted/60 border border-border/40 group-hover:scale-105 transition-transform">
                    {getFileIcon(file.type)}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStar(file.id)}
                    className="p-1.5 text-muted-foreground hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    <Star className={`w-4 h-4 ${file.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>
                </div>

                <h3 className="text-xs font-bold text-foreground truncate group-hover:text-brand transition-colors">
                  {file.name}
                </h3>
                <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{file.category}</p>
              </div>

              {/* Footer: Size, Actions */}
              <div className="pt-4 mt-4 border-t border-border/30 flex items-center justify-between text-[11px] text-muted-foreground font-medium">
                <span>{file.size}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                    aria-label="Preview file"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareFile(file)}
                    className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                    aria-label="Share file"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(file.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                    aria-label="Delete file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="rounded-[22px] bg-card border border-border/40 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs font-medium">
            <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
              <tr>
                <th className="p-4">File Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Owner</th>
                <th className="p-4">Size</th>
                <th className="p-4">Updated</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-bold text-foreground flex items-center gap-3">
                    {getFileIcon(file.type)}
                    <span className="truncate max-w-[200px]">{file.name}</span>
                  </td>
                  <td className="p-4 text-muted-foreground">{file.category}</td>
                  <td className="p-4 text-muted-foreground">{file.owner}</td>
                  <td className="p-4 text-muted-foreground font-mono">{file.size}</td>
                  <td className="p-4 text-muted-foreground">{file.updatedAt}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      className="p-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareFile(file)}
                      className="p-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* UPLOAD FILE MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setUploadModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <CloudUpload className="w-5 h-5 text-brand" /> Upload to BTL Drive
              </h3>
              <button type="button" onClick={() => setUploadModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">File Name:</label>
                <input
                  type="text"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  placeholder="e.g. btl_mobile_architecture.pdf"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-xs text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">File Type:</label>
                <select
                  value={uploadFileType}
                  onChange={(e) => setUploadFileType(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-xs text-foreground focus:outline-none focus:border-brand"
                >
                  <option value="DOCUMENT">Document (PDF/Doc)</option>
                  <option value="CODE">Code Specification (TS/SQL)</option>
                  <option value="IMAGE">Image Asset (PNG/WebP)</option>
                  <option value="ARCHIVE">Archive (ZIP/TAR)</option>
                </select>
              </div>

              {/* Drag Drop Simulator Box */}
              <div className="border-2 border-dashed border-border/60 rounded-2xl p-6 text-center space-y-2 bg-muted/20">
                <CloudUpload className="w-8 h-8 mx-auto text-brand" />
                <p className="text-xs font-bold text-foreground">Drag and drop file here, or browse</p>
                <p className="text-[11px] text-muted-foreground">Supports files up to 2 GB</p>
              </div>

              {isUploading && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-brand">
                    <span>Uploading file...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-brand transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading}
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold text-xs hover:bg-brand/90 transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isUploading ? "Uploading Chunked File..." : "Start Upload"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FILE PREVIEW DRAWER */}
      {previewFile && (
        <div className="fixed inset-0 z-[99999] flex justify-end p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPreviewFile(null)} />
          <div className="relative z-10 w-full max-w-lg bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto space-y-6">
            <div>
              <div className="flex items-center justify-between border-b border-border/40 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  {getFileIcon(previewFile.type)}
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{previewFile.name}</h3>
                    <p className="text-xs text-muted-foreground">{previewFile.category}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setPreviewFile(null)}>
                  <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-muted/40 border border-border/30 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Preview Snippet:</span>
                  <pre className="p-3 rounded-lg bg-black/60 text-xs font-mono text-emerald-300 overflow-x-auto">
                    <code>{previewFile.contentSnippet || "// Binary file payload preview"}</code>
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-medium">
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                    <span className="block text-[10px] text-muted-foreground font-bold uppercase">File Size:</span>
                    <span className="font-bold text-foreground">{previewFile.size}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                    <span className="block text-[10px] text-muted-foreground font-bold uppercase">Owner:</span>
                    <span className="font-bold text-foreground">{previewFile.owner}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-border/40">
              <button
                type="button"
                onClick={() => setShareFile(previewFile)}
                className="flex-1 py-3 rounded-xl bg-brand text-primary-foreground font-bold text-xs flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" /> Share Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE LINK MODAL */}
      {shareFile && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShareFile(null)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Share2 className="w-4 h-4 text-brand" /> Share File Link
              </h3>
              <button type="button" onClick={() => setShareFile(null)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground font-medium">
              Anyone with this encrypted BTL link can view <strong className="text-foreground">{shareFile.name}</strong>.
            </p>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-muted/60 border border-border/50">
              <input
                type="text"
                readOnly
                value={shareFile.url}
                className="flex-1 bg-transparent text-xs font-mono text-foreground px-2 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => copyShareLink(shareFile)}
                className="px-3 py-1.5 rounded-lg bg-brand text-primary-foreground text-xs font-bold shrink-0"
              >
                {copiedLink ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
