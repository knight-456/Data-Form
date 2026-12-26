import { NextResponse } from "next/server";
import { btlDb } from "@repo/db";

export async function GET() {
  const tasks = btlDb.getTasks();
  return NextResponse.json({ success: true, tasks });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, description = "", priority = "MEDIUM", status = "TODO", assigneeName = "Jashwant Rana", dueDate = "2026-08-10", tags = ["General"] } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Task title is required" },
        { status: 400 }
      );
    }

    const newTask = btlDb.createTask({
      title,
      description,
      status,
      priority,
      assigneeName,
      dueDate,
      tags,
    });

    return NextResponse.json({ success: true, task: newTask }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to create task", details: err?.message }, { status: 500 });
  }
}
