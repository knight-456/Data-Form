import { NextResponse } from "next/server";
import { btlDb } from "@repo/db";

export async function GET() {
  const documents = btlDb.getDocuments();
  return NextResponse.json({ success: true, documents });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, content, authorName = "Jashwant Rana", category = "Engineering", tags = ["General"] } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const newDoc = btlDb.createDocument({
      title,
      content,
      authorId: "usr-1",
      authorName,
      status: "PUBLISHED",
      category,
      tags,
    });

    return NextResponse.json({ success: true, document: newDoc }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to create document", details: err?.message }, { status: 500 });
  }
}
