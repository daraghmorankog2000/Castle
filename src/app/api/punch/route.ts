import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const item = await prisma.punchItem.create({
    data: {
      title: body.title,
      description: body.description,
      location: body.location,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      projectId: body.projectId,
      assigneeId: body.assigneeId ?? null,
    },
    include: { assignee: { select: { name: true } } },
  });

  return NextResponse.json(item, { status: 201 });
}
