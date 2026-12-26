import { NextResponse } from "next/server";

export type TBtlFile = {
  id: string;
  name: string;
  size: string;
  sizeBytes: number;
  type: "DOCUMENT" | "IMAGE" | "CODE" | "ARCHIVE";
  category: string;
  owner: string;
  updatedAt: string;
  url: string;
  starred: boolean;
  contentSnippet?: string;
};

let storageFiles: TBtlFile[] = [
  {
    id: "file-1",
    name: "btl_architecture_v2.pdf",
    size: "14.2 MB",
    sizeBytes: 14889779,
    type: "DOCUMENT",
    category: "Architecture Specs",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-27",
    url: "https://beyondthelimits.dev/files/btl_architecture_v2.pdf",
    starred: true,
    contentSnippet: "Beyond The Limits Monorepo Specification: Next.js 15 App Router, Turborepo, @repo/ui, @repo/ai, @repo/db.",
  },
  {
    id: "file-2",
    name: "haversine_dedup_algorithm.ts",
    size: "2.4 KB",
    sizeBytes: 2457,
    type: "CODE",
    category: "Geolocation Engine",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-26",
    url: "https://beyondthelimits.dev/files/haversine_dedup_algorithm.ts",
    starred: true,
    contentSnippet: `function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}`,
  },
  {
    id: "file-3",
    name: "leadsforce_attendance_preview.webp",
    size: "428 KB",
    sizeBytes: 438272,
    type: "IMAGE",
    category: "App Media",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-25",
    url: "/resume/jashwant_photo.webp",
    starred: false,
  },
  {
    id: "file-4",
    name: "sqlite_persistence_fsm.sql",
    size: "18.6 KB",
    sizeBytes: 19046,
    type: "CODE",
    category: "Database Schemas",
    owner: "Ashutosh Anand",
    updatedAt: "2026-07-24",
    url: "https://beyondthelimits.dev/files/sqlite_persistence_fsm.sql",
    starred: false,
    contentSnippet: "CREATE TABLE fsm_state_logs (id TEXT PRIMARY KEY, state TEXT, timestamp DATETIME);",
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    usage: {
      usedGb: 42.5,
      totalGb: 100,
      percentage: 42.5,
    },
    files: storageFiles,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, size = "1.2 MB", type = "DOCUMENT", category = "General Upload" } = body;

    if (!name) {
      return NextResponse.json({ error: "File name is required" }, { status: 400 });
    }

    const newFile: TBtlFile = {
      id: `file-${Date.now()}`,
      name,
      size,
      sizeBytes: 1200000,
      type,
      category,
      owner: "Jashwant Rana",
      updatedAt: new Date().toISOString().split("T")[0],
      url: `https://beyondthelimits.dev/files/${encodeURIComponent(name)}`,
      starred: false,
      contentSnippet: `File preview content generated for ${name}`,
    };

    storageFiles.unshift(newFile);

    return NextResponse.json({ success: true, file: newFile }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to upload file", details: err?.message }, { status: 500 });
  }
}
