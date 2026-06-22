"use client";

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-slate-100 text-slate-600",
  UNDER_REVIEW: "bg-blue-100 text-blue-700",
  APPROVED: "bg-green-100 text-green-700",
  APPROVED_AS_NOTED: "bg-teal-100 text-teal-700",
  REVISE_RESUBMIT: "bg-orange-100 text-orange-700",
  REJECTED: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  APPROVED_AS_NOTED: "Approved as Noted",
  REVISE_RESUBMIT: "Revise & Resubmit",
  REJECTED: "Rejected",
};

export default function SubmittalPanel({ project }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-700">Submittals ({project.submittals.length})</h2>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {project.submittals.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No submittals yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Spec Section</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Ball in Court</th>
                <th className="px-4 py-3 text-left">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {project.submittals.map((s: any) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-400">{s.number}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.title}</td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{s.specSection ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[s.status]}`}>
                      {STATUS_LABELS[s.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{s.ballInCourt?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-400">{s.dueDate ? new Date(s.dueDate).toLocaleDateString("en-IE") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
