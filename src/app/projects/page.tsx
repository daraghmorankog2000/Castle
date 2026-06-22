import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";

const STATUS_COLORS: Record<string, string> = {
  PRECONSTRUCTION: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  ON_HOLD: "bg-yellow-100 text-yellow-700",
  COMPLETE: "bg-slate-100 text-slate-600",
};

const STATUS_LABELS: Record<string, string> = {
  PRECONSTRUCTION: "Pre-Construction",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETE: "Complete",
};

export default async function ProjectsPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const projects =
    user.role === "ADMIN" || user.role === "PM"
      ? await prisma.project.findMany({ orderBy: { createdAt: "desc" } })
      : await prisma.project.findMany({
          where: { members: { some: { userId: user.id } } },
          orderBy: { createdAt: "desc" },
        });

  return (
    <div className="min-h-screen">
      <NavBar userName={user.name} userRole={user.role} />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Projects</h1>
            <p className="text-slate-500 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? "s" : ""}</p>
          </div>
          {(user.role === "ADMIN" || user.role === "PM") && (
            <Link href="/projects/new" className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition">
              + New Project
            </Link>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
            No projects yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition hover:border-orange-300 group">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="font-semibold text-slate-800 group-hover:text-orange-600 transition leading-tight">{p.name}</h2>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 shrink-0 ${STATUS_COLORS[p.status]}`}>
                    {STATUS_LABELS[p.status]}
                  </span>
                </div>
                <p className="text-slate-500 text-sm mb-1">{p.client}</p>
                <p className="text-slate-400 text-xs mb-3">{p.address}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span>Budget: €{Number(p.budget).toLocaleString()}</span>
                  <span>{new Date(p.startDate).toLocaleDateString("en-IE", { month: "short", year: "numeric" })}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
