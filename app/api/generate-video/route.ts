import LumaAI from "lumaai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt, imageUrl } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const luma = new LumaAI({ authToken: process.env.LUMAAI_API_KEY });
    const params: Parameters<typeof luma.generations.create>[0] = {
      model: "ray-2",
      prompt,
      aspect_ratio: "16:9",
    };

    if (imageUrl) {
      params.keyframes = {
        frame0: { type: "image", url: imageUrl },
      };
    }

    const generation = await luma.generations.create(params);

    return NextResponse.json({ id: generation.id, state: generation.state });
  } catch (error) {
    console.error("generate-video error:", error);
    return NextResponse.json({ error: "Failed to start video generation" }, { status: 500 });
  }
}
