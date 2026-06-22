import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
      rfis: { orderBy: { number: "asc" }, include: { creator: { select: { name: true } }, ballInCourt: { select: { name: true } }, responses: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "asc" } } } },
      dailyLogs: { orderBy: { date: "desc" }, take: 5, include: { author: { select: { name: true } } } },
      budgetLines: { orderBy: { costCode: "asc" } },
      submittals: { orderBy: { number: "asc" } },
      punchItems: { orderBy: { createdAt: "desc" }, include: { assignee: { select: { name: true } } } },
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}
