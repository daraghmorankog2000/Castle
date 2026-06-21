import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { script } = await req.json();
    if (!script?.trim()) {
      return NextResponse.json({ error: "Script is required" }, { status: 400 });
    }

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `You are an expert historical documentary filmmaker and visual storyteller. Analyze this historical script and break it into cinematic scenes for a short-form video.

SCRIPT:
${script}

Return a JSON object with this exact structure:
{
  "title": "Short compelling title for this historical story",
  "era": "Historical era/time period (e.g. 'Ancient Rome, 44 BC')",
  "scenes": [
    {
      "index": 0,
      "scriptSegment": "The exact portion of the script this scene covers (2-4 sentences max)",
      "visualDescription": "Detailed cinematic description of what should be seen: setting, lighting, mood, camera angle, key subjects. Write as if directing a cinematographer.",
      "imagePrompt": "Optimized prompt for AI image generation: photorealistic, historical accuracy, specific visual details, lighting, composition. Start with 'Photorealistic historical photograph of...'",
      "suggestedSearchTerms": ["term1", "term2", "term3"]
    }
  ]
}

Guidelines:
- Create 4-8 scenes that flow naturally
- Each scene should be visually distinct
- Prioritize historical accuracy and cinematic quality
- Image prompts should be detailed and specific
- Search terms should be useful for finding real historical stock photos
- Return ONLY valid JSON, no markdown or explanation`,
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";
    const text = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("analyze-script error:", error);
    return NextResponse.json({ error: "Failed to analyze script" }, { status: 500 });
  }
}
