"use client";

import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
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
  ShieldCheck,
} from "lucide-react";
import type { IStorageFile, TFileType } from "@repo/db";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";

type TStorageUsage = {
  usedBytes: number;
  usedGb: number;
  totalGb: number;
  percentage: number;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function inferFileType(file: File): TFileType {
  if (file.type.startsWith("image/")) return "IMAGE";
  if (file.type.includes("zip") || file.type.includes("tar") || /\.(zip|tar|gz|rar)$/i.test(file.name)) {
    return "ARCHIVE";
  }
  if (/\.(ts|tsx|js|jsx|json|sql|py|go|rs|md|yml|yaml)$/i.test(file.name)) return "CODE";
  return "DOCUMENT";
}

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

  // Real Upload Modal State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState("General");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Preview & Share State
  const [previewFile, setPreviewFile] = useState<IStorageFile | null>(null);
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
      toast.error(err instanceof BtlApiError ? err.message : "Failed to load files.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const uploadViaPresignedUrl = (url: string, file: File): Promise<void> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url, true);
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else reject(new Error(`Storage upload failed (HTTP ${xhr.status})`));
      };
      xhr.onerror = () => reject(new Error("Network error uploading file to storage"));
      xhr.send(file);
    });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || isUploading) {
      toast.error("Please choose a file first.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    try {
      const contentType = selectedFile.type || "application/octet-stream";
      const presigned = await btlApiFetch<{
        success: true;
        objectKey: string;
        uploadUrl: string;
      }>("/storage/presign", {
        method: "POST",
        body: JSON.stringify({
          filename: selectedFile.name,
          contentType,
          sizeBytes: selectedFile.size,
        }),
      });

      await uploadViaPresignedUrl(presigned.uploadUrl, selectedFile);

      const saved = await btlApiFetch<{
        success: true;
        file: IStorageFile;
        usage: TStorageUsage;
      }>("/storage", {
        method: "POST",
        body: JSON.stringify({
          name: selectedFile.name,
          size: formatFileSize(selectedFile.size),
          sizeBytes: selectedFile.size,
          type: inferFileType(selectedFile),
          category: category.trim() || "General",
          storageKey: presigned.objectKey,
          mimeType: contentType,
        }),
      });

      setFiles((prev) => [saved.file, ...prev]);
      setUsage(saved.usage);
      setSelectedFile(null);
      setUploadModalOpen(false);
      toast.success(`Uploaded "${saved.file.name}"`);
    } catch (err) {
      toast.error(
        err instanceof BtlApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Upload failed."
      );
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = async (file: IStorageFile) => {
    try {
      const res = await btlApiFetch<{ success: true; downloadUrl: string }>(
        `/storage/${file.id}/download-url`
      );
      window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Download failed.");
    }
  };

  const copyShareLink = (file: IStorageFile) => {
    navigator.clipboard.writeText(file.url);
    setCopiedLink(true);
    toast.success("Link copied to clipboard");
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
      toast.error(err instanceof BtlApiError ? err.message : "Failed to update file.");
      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, starred: !nextStarred } : f))
      );
    }
  };

  const handleDeleteFile = async (file: IStorageFile) => {
    if (!window.confirm(`Delete "${file.name}" permanently?`)) return;
    const previous = files;
    setFiles((prev) => prev.filter((f) => f.id !== file.id));
    if (previewFile?.id === file.id) setPreviewFile(null);
    try {
      const data = await btlApiFetch<{ success: true; usage: TStorageUsage }>(
        `/storage/${file.id}`,
        { method: "DELETE" }
      );
      setUsage(data.usage);
      toast.success(`Deleted "${file.name}"`);
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Failed to delete file.");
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
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Drive
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Cloudflare R2 Presigned
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              Tenant-isolated encrypted file storage with direct presigned uploads &amp; downloads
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

      {/* Live Storage Usage Bar */}
      <div className="p-5 rounded-[22px] bg-card border border-border/50 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2 text-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Cloud Storage Quota</span>
          </div>
          <span className="text-muted-foreground font-semibold">
            {formatFileSize(usage.usedBytes)} / {usage.totalGb} GB Used ({usage.percentage}%)
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-muted overflow-hidden flex">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(usage.usedBytes > 0 ? 1 : 0, usage.percentage))}%` }}
          />
        </div>
        <div className="flex items-center gap-4 text-[11px] font-semibold text-muted-foreground pt-1">
          <span>{files.length} stored files</span>
          <span>Live usage from BTL API</span>
        </div>
      </div>

      {/* Filter & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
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

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="pl-9 pr-4 py-2 rounded-xl bg-card border border-border/50 text-xs font-medium text-foreground focus:outline-none focus:border-brand w-48 sm:w-64"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/60 border border-border/50">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "grid" ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "table" ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Files List */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-muted-foreground animate-pulse">
          Loading BTL Drive...
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="p-12 rounded-[24px] bg-card border border-border/40 text-center space-y-3">
          <HardDrive className="w-10 h-10 mx-auto text-muted-foreground" />
          <h3 className="text-sm font-bold text-foreground">No files found</h3>
          <p className="text-xs text-muted-foreground font-medium">Try adjusting your filter or upload a real file.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="p-5 rounded-[22px] bg-card border border-border/40 hover:border-brand/40 transition-all flex flex-col justify-between group shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="p-3 rounded-2xl bg-muted/60 border border-border/40">
                    {getFileIcon(file.type)}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStar(file.id)}
                    className="p-1.5 text-muted-foreground hover:text-amber-400 transition-colors cursor-pointer"
                    aria-label="Toggle star"
                  >
                    <Star className={`w-4 h-4 ${file.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>
                </div>
                <h3 className="text-xs font-bold text-foreground truncate">{file.name}</h3>
                <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{file.category}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-border/30 flex items-center justify-between text-[11px] text-muted-foreground font-medium">
                <span>{file.size}</span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground cursor-pointer"
                    aria-label="Preview file"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground cursor-pointer"
                    aria-label="Download file"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareFile(file)}
                    className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground cursor-pointer"
                    aria-label="Share file"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(file)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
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
        <div className="rounded-[22px] bg-card border border-border/40 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs font-medium min-w-[640px]">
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
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleDownload(file)}
                      className="p-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground cursor-pointer"
                      aria-label="Download file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      className="p-1.5 rounded-lg bg-muted/60 hover:bg-muted text-foreground cursor-pointer"
                      aria-label="Preview file"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                      aria-label="Delete file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REAL UPLOAD MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setUploadModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <CloudUpload className="w-5 h-5 text-brand" /> Upload to BTL Drive
              </h3>
              <button type="button" onClick={() => setUploadModalOpen(false)} aria-label="Close modal">
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) setSelectedFile(dropped);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border/60 hover:border-brand/60 rounded-2xl p-6 text-center space-y-2 bg-muted/20 cursor-pointer transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                <CloudUpload className="w-8 h-8 mx-auto text-brand" />
                {selectedFile ? (
                  <>
                    <p className="text-xs font-bold text-foreground truncate">{selectedFile.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatFileSize(selectedFile.size)} · Click to change
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold text-foreground">Drop a file here, or click to browse</p>
                    <p className="text-[11px] text-muted-foreground">Direct encrypted upload to Cloudflare R2 (up to 2 GB)</p>
                  </>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Category:</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="General"
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-xs text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              {isUploading && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-brand">
                    <span>Uploading to R2...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-brand transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading || !selectedFile}
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold text-xs hover:bg-brand/90 transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isUploading ? `Uploading (${uploadProgress}%)...` : "Upload File"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW DRAWER */}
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
                <button type="button" onClick={() => setPreviewFile(null)} aria-label="Close preview">
                  <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-muted/40 border border-border/30 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Preview Snippet:</span>
                  <pre className="p-3 rounded-lg bg-black/60 text-xs font-mono text-emerald-300 overflow-x-auto">
                    <code>{previewFile.contentSnippet || "// Download file to inspect full binary contents"}</code>
                  </pre>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-medium">
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                    <span className="block text-[10px] text-muted-foreground font-bold uppercase">Size</span>
                    <span className="font-bold text-foreground">{previewFile.size}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                    <span className="block text-[10px] text-muted-foreground font-bold uppercase">Owner</span>
                    <span className="font-bold text-foreground">{previewFile.owner}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-4 border-t border-border/40">
              <button
                type="button"
                onClick={() => handleDownload(previewFile)}
                className="flex-1 py-3 rounded-xl bg-brand text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download
              </button>
              <button
                type="button"
                onClick={() => setShareFile(previewFile)}
                className="flex-1 py-3 rounded-xl bg-muted text-foreground font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> Share Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE MODAL */}
      {shareFile && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShareFile(null)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Share2 className="w-4 h-4 text-brand" /> Share File Link
              </h3>
              <button type="button" onClick={() => setShareFile(null)} aria-label="Close modal">
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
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
                className="px-3 py-1.5 rounded-lg bg-brand text-primary-foreground text-xs font-bold shrink-0 cursor-pointer"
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
