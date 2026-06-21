import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");
  if (!query) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=9&orientation=landscape`;
    const response = await fetch(url, {
      headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` },
    });

    if (!response.ok) throw new Error(`Unsplash API error: ${response.status}`);
    const data = await response.json();

    const photos = data.results.map((p: {
      id: string;
      urls: { regular: string; thumb: string };
      alt_description: string | null;
      user: { name: string };
    }) => ({
      id: p.id,
      urls: { regular: p.urls.regular, thumb: p.urls.thumb },
      alt_description: p.alt_description,
      user: { name: p.user.name },
    }));

    return NextResponse.json({ photos });
  } catch (error) {
    console.error("search-photos error:", error);
    return NextResponse.json({ error: "Failed to search photos" }, { status: 500 });
  }
}
