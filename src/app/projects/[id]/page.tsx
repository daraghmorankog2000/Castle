import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import ProjectDashboard from "@/components/ProjectDashboard";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) redirect("/login");

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
      rfis: {
        orderBy: { number: "asc" },
        include: {
          creator: { select: { name: true } },
          ballInCourt: { select: { name: true } },
          responses: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
        },
      },
      dailyLogs: { orderBy: { date: "desc" }, include: { author: { select: { name: true } } } },
      budgetLines: { orderBy: { costCode: "asc" } },
      submittals: { orderBy: { number: "asc" }, include: { creator: { select: { name: true } }, ballInCourt: { select: { name: true } } } },
      punchItems: { orderBy: { createdAt: "desc" }, include: { assignee: { select: { name: true } } } },
    },
  });

  if (!project) notFound();

  return (
    <div className="min-h-screen">
      <NavBar userName={user.name} userRole={user.role} />
      <ProjectDashboard project={project as never} currentUser={user} />
    </div>
  );
}
