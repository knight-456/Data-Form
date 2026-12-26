import { NextResponse } from "next/server";

export type TApiKey = {
  id: string;
  name: string;
  key: string;
  environment: "LIVE" | "TEST";
  createdAt: string;
  lastUsed: string;
};

let developerKeys: TApiKey[] = [
  {
    id: "key-1",
    name: "BTL Mobile App Production Secret Key",
    key: "btl_live_sk_9f82a1b7c3d4e5f67890",
    environment: "LIVE",
    createdAt: "2026-07-20",
    lastUsed: "2 mins ago",
  },
  {
    id: "key-2",
    name: "BTL AI Gateway Test Key",
    key: "btl_test_sk_1a2b3c4d5e6f7a8b9c0d",
    environment: "TEST",
    createdAt: "2026-07-25",
    lastUsed: "1 hour ago",
  },
];

export async function GET() {
  return NextResponse.json({ success: true, keys: developerKeys });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name = "New Integration Secret Key", environment = "LIVE" } = body;

    const newKey: TApiKey = {
      id: `key-${Date.now()}`,
      name,
      key: `btl_${environment.toLowerCase()}_sk_${Math.random().toString(36).substring(2, 18)}${Math.random().toString(36).substring(2, 18)}`,
      environment,
      createdAt: new Date().toISOString().split("T")[0],
      lastUsed: "Never",
    };

    developerKeys.unshift(newKey);

    return NextResponse.json({ success: true, key: newKey }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to generate API Key", details: err?.message }, { status: 500 });
  }
}
