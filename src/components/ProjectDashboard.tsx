"use client";
import { useState } from "react";
import RFIPanel from "./panels/RFIPanel";
import DailyLogPanel from "./panels/DailyLogPanel";
import BudgetPanel from "./panels/BudgetPanel";
import SubmittalPanel from "./panels/SubmittalPanel";
import PunchPanel from "./panels/PunchPanel";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  PRECONSTRUCTION: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  ON_HOLD: "bg-yellow-100 text-yellow-700",
  COMPLETE: "bg-slate-100 text-slate-600",
};

const TABS = ["Dashboard", "RFIs", "Daily Logs", "Budget", "Submittals", "Punch List"] as const;
type Tab = typeof TABS[number];

export default function ProjectDashboard({ project, currentUser }: { project: any; currentUser: any }) {
  const [tab, setTab] = useState<Tab>("Dashboard");
  const [projectData, setProjectData] = useState(project);

  const openRFIs = projectData.rfis.filter((r: any) => r.status === "OPEN").length;
  const openPunch = projectData.punchItems.filter((p: any) => p.status !== "COMPLETE").length;
  const totalBudget = projectData.budgetLines.reduce((s: number, l: any) => s + Number(l.budgeted), 0);
  const totalActual = projectData.budgetLines.reduce((s: number, l: any) => s + Number(l.actual), 0);
  const variance = totalBudget - totalActual;

  function refresh() {
    fetch(`/api/projects/${project.id}`)
      .then((r) => r.json())
      .then(setProjectData);
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/projects" className="text-orange-500 hover:underline text-sm">← Projects</Link>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">{projectData.name}</h1>
          <p className="text-slate-500 text-sm">{projectData.client} · {projectData.address}</p>
        </div>
        <span className={`text-sm px-3 py-1 rounded-full font-medium ${STATUS_COLORS[projectData.status]}`}>
          {projectData.status.replace(/_/g, " ")}
        </span>
      </div>

      <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition -mb-px ${
              tab === t ? "border-orange-500 text-orange-600" : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Open RFIs" value={openRFIs} color="text-red-600" sub="awaiting response" />
            <KpiCard label="Punch Items Open" value={openPunch} color="text-orange-600" sub="outstanding" />
            <KpiCard label="Total Budget" value={`€${(totalBudget / 1000).toFixed(0)}k`} color="text-slate-800" sub="contracted" />
            <KpiCard label="Budget Variance" value={`${variance >= 0 ? "+" : ""}€${(variance / 1000).toFixed(0)}k`} color={variance >= 0 ? "text-green-600" : "text-red-600"} sub="vs actual" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-700 mb-3">Recent Daily Logs</h2>
            {projectData.dailyLogs.slice(0, 3).length === 0 ? (
              <p className="text-slate-400 text-sm">No logs yet.</p>
            ) : (
              <div className="space-y-3">
                {projectData.dailyLogs.slice(0, 3).map((log: any) => (
                  <div key={log.id} className="flex gap-4 items-start">
                    <div className="text-xs text-slate-400 w-24 shrink-0 pt-0.5">
                      {new Date(log.date).toLocaleDateString("en-IE", { day: "numeric", month: "short" })}
                    </div>
                    <div>
                      <div className="text-sm text-slate-700">{log.notes ?? "No notes."}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{log.author.name} · {log.manpower} workers · {log.weather}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-700 mb-3">Open RFIs</h2>
            {projectData.rfis.filter((r: any) => r.status === "OPEN").length === 0 ? (
              <p className="text-slate-400 text-sm">No open RFIs.</p>
            ) : (
              <div className="space-y-2">
                {projectData.rfis.filter((r: any) => r.status === "OPEN").map((rfi: any) => (
                  <div key={rfi.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div>
                      <span className="text-xs text-slate-400 mr-2">RFI-{rfi.number}</span>
                      <span className="text-sm text-slate-700">{rfi.title}</span>
                    </div>
                    <span className="text-xs text-slate-500">Ball in court: {rfi.ballInCourt?.name ?? "—"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "RFIs" && <RFIPanel project={projectData} currentUser={currentUser} onRefresh={refresh} />}
      {tab === "Daily Logs" && <DailyLogPanel project={projectData} currentUser={currentUser} onRefresh={refresh} />}
      {tab === "Budget" && <BudgetPanel project={projectData} />}
      {tab === "Submittals" && <SubmittalPanel project={projectData} currentUser={currentUser} onRefresh={refresh} />}
      {tab === "Punch List" && <PunchPanel project={projectData} currentUser={currentUser} onRefresh={refresh} />}
    </main>
  );
}

function KpiCard({ label, value, color, sub }: { label: string; value: string | number; color: string; sub: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
    </div>
  );
}
