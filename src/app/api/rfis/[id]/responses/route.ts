import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { body: bodyText } = await req.json();

  const response = await prisma.rFIResponse.create({
    data: { body: bodyText, rfiId: id, authorId: user.id },
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json(response, { status: 201 });
}
