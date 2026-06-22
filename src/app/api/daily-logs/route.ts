import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const log = await prisma.dailyLog.upsert({
    where: { projectId_date: { projectId: body.projectId, date: new Date(body.date) } },
    update: { weather: body.weather, temperature: body.temperature, manpower: body.manpower, notes: body.notes },
    create: {
      date: new Date(body.date),
      weather: body.weather,
      temperature: body.temperature,
      manpower: body.manpower ?? 0,
      notes: body.notes,
      projectId: body.projectId,
      authorId: user.id,
    },
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json(log, { status: 201 });
}
