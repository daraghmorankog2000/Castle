"use client";
import { useState } from "react";

const STATUS_BADGE: Record<string, string> = {
  OPEN: "bg-red-100 text-red-700",
  ANSWERED: "bg-yellow-100 text-yellow-700",
  CLOSED: "bg-slate-100 text-slate-500",
};

export default function RFIPanel({ project, currentUser, onRefresh }: any) {
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", ballInCourtId: "" });
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function createRFI(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/rfis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, projectId: project.id }),
    });
    setLoading(false);
    setShowForm(false);
    setForm({ title: "", description: "", dueDate: "", ballInCourtId: "" });
    onRefresh();
  }

  async function updateStatus(rfiId: string, status: string) {
    await fetch(`/api/rfis/${rfiId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    onRefresh();
    setSelected(null);
  }

  async function addResponse(rfiId: string) {
    if (!reply.trim()) return;
    await fetch(`/api/rfis/${rfiId}/responses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: reply }),
    });
    setReply("");
    onRefresh();
  }

  const members = project.members ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-700">RFIs ({project.rfis.length})</h2>
        <button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition">
          + New RFI
        </button>
      </div>

      {showForm && (
        <form onSubmit={createRFI} className="bg-white border border-slate-200 rounded-xl p-5 mb-4 space-y-3">
          <h3 className="font-semibold text-slate-700">New RFI</h3>
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <textarea required placeholder="Description / question" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Ball in Court</label>
              <select value={form.ballInCourtId} onChange={(e) => setForm((f) => ({ ...f, ballInCourtId: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option value="">— Select —</option>
                {members.map((m: any) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Due Date</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
            <button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-60">
              {loading ? "Saving…" : "Create RFI"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {project.rfis.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No RFIs yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Ball in Court</th>
                <th className="px-4 py-3 text-left">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {project.rfis.map((rfi: any) => (
                <tr key={rfi.id} onClick={() => setSelected(rfi)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="px-4 py-3 text-slate-400">{rfi.number}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{rfi.title}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[rfi.status]}`}>{rfi.status}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{rfi.ballInCourt?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-400">{rfi.dueDate ? new Date(rfi.dueDate).toLocaleDateString("en-IE") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl w-full max-w-lg shadow-xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">RFI-{selected.number}</span>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              <h3 className="font-semibold text-slate-800 mt-1">{selected.title}</h3>
              <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{selected.description}</p>
              <div className="flex gap-3 mt-3 text-xs text-slate-500">
                <span>By: {selected.creator?.name}</span>
                <span>Ball in court: {selected.ballInCourt?.name ?? "—"}</span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[selected.status]}`}>{selected.status}</span>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Responses</h4>
              {selected.responses?.length === 0 && <p className="text-sm text-slate-400">No responses yet.</p>}
              {selected.responses?.map((r: any) => (
                <div key={r.id} className="bg-slate-50 rounded-lg p-3 text-sm">
                  <div className="text-slate-700 whitespace-pre-wrap">{r.body}</div>
                  <div className="text-xs text-slate-400 mt-1">{r.author.name} · {new Date(r.createdAt).toLocaleDateString("en-IE")}</div>
                </div>
              ))}
              <textarea placeholder="Add a response…" value={reply} onChange={(e) => setReply(e.target.value)} rows={2}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              <div className="flex gap-2 justify-between">
                <div className="flex gap-2">
                  {selected.status !== "CLOSED" && (
                    <button onClick={() => updateStatus(selected.id, "CLOSED")} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg">Mark Closed</button>
                  )}
                  {selected.status === "OPEN" && (
                    <button onClick={() => updateStatus(selected.id, "ANSWERED")} className="text-xs bg-yellow-50 hover:bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg">Mark Answered</button>
                  )}
                </div>
                <button onClick={() => addResponse(selected.id)} className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-4 py-1.5 rounded-lg">Reply</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
