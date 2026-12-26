import { NextResponse } from "next/server";
import { askBtlAi, TChatMessage } from "@repo/ai";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, history = [], apiKey } = body as {
      prompt: string;
      history?: TChatMessage[];
      apiKey?: string;
    };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const aiResult = await askBtlAi(prompt, history, apiKey);

    return NextResponse.json({
      success: true,
      result: aiResult.text,
      source: aiResult.source,
    });
  } catch (error: any) {
    console.error("[BTL AI Route Error]:", error);
    return NextResponse.json(
      { error: "Failed to generate AI response", details: error?.message },
      { status: 500 }
    );
  }
}
