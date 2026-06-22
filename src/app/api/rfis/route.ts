import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const lastRFI = await prisma.rFI.findFirst({
    where: { projectId: body.projectId },
    orderBy: { number: "desc" },
  });

  const rfi = await prisma.rFI.create({
    data: {
      number: (lastRFI?.number ?? 0) + 1,
      title: body.title,
      description: body.description,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      projectId: body.projectId,
      creatorId: user.id,
      ballInCourtId: body.ballInCourtId ?? null,
    },
    include: { creator: { select: { name: true } }, ballInCourt: { select: { name: true } } },
  });

  return NextResponse.json(rfi, { status: 201 });
}
