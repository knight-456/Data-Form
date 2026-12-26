import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    metrics: {
      mrr: 18450,
      activeUsers: 1420,
      storageGbUsed: 42.5,
      aiTokensUsed: 1245000,
    },
    revenueData: [
      { month: "Jan", revenue: 12400, users: 850 },
      { month: "Feb", revenue: 13800, users: 920 },
      { month: "Mar", revenue: 14900, users: 1040 },
      { month: "Apr", revenue: 16100, users: 1180 },
      { month: "May", revenue: 17200, users: 1300 },
      { month: "Jun", revenue: 18450, users: 1420 },
    ],
  });
}
