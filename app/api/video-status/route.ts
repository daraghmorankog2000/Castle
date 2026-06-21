import LumaAI from "lumaai";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Generation ID is required" }, { status: 400 });
  }

  try {
    const luma = new LumaAI({ authToken: process.env.LUMAAI_API_KEY });
    const generation = await luma.generations.get(id);
    return NextResponse.json({
      id: generation.id,
      state: generation.state,
      video: generation.assets?.video ? { url: generation.assets.video } : undefined,
      failure_reason: generation.failure_reason,
    });
  } catch (error) {
    console.error("video-status error:", error);
    return NextResponse.json({ error: "Failed to get video status" }, { status: 500 });
  }
}
