import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const rfi = await prisma.rFI.update({
    where: { id },
    data: { status: body.status, ballInCourtId: body.ballInCourtId },
    include: { creator: { select: { name: true } }, ballInCourt: { select: { name: true } } },
  });

  return NextResponse.json(rfi);
}
