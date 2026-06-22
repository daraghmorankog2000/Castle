import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects =
    user.role === "ADMIN" || user.role === "PM"
      ? await prisma.project.findMany({ orderBy: { createdAt: "desc" } })
      : await prisma.project.findMany({
          where: { members: { some: { userId: user.id } } },
          orderBy: { createdAt: "desc" },
        });

  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user || (user.role !== "ADMIN" && user.role !== "PM"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const project = await prisma.project.create({
    data: {
      name: body.name,
      address: body.address,
      client: body.client,
      status: body.status ?? "ACTIVE",
      budget: body.budget,
      startDate: new Date(body.startDate),
      endDate: body.endDate ? new Date(body.endDate) : null,
      description: body.description,
      members: { create: { userId: user.id, role: user.role } },
    },
  });
  return NextResponse.json(project, { status: 201 });
}
