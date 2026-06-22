"use client";
import { useState } from "react";

const STATUS_BADGE: Record<string, string> = {
  OPEN: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  COMPLETE: "bg-green-100 text-green-700",
};

export default function PunchPanel({ project, currentUser, onRefresh }: any) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", location: "", dueDate: "", assigneeId: "" });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/punch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, projectId: project.id }),
    });
    setLoading(false);
    setShowForm(false);
    setForm({ title: "", description: "", location: "", dueDate: "", assigneeId: "" });
    onRefresh();
  }

  async function updateStatus(itemId: string, status: string) {
    await fetch(`/api/punch/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    onRefresh();
  }

  const open = project.punchItems.filter((p: any) => p.status !== "COMPLETE");
  const done = project.punchItems.filter((p: any) => p.status === "COMPLETE");

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-700">Punch List ({project.punchItems.length} items · {done.length} complete)</h2>
        {(currentUser.role === "ADMIN" || currentUser.role === "PM") && (
          <button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition">
            + Add Item
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={createItem} className="bg-white border border-slate-200 rounded-xl p-5 mb-4 space-y-3">
          <h3 className="font-semibold text-slate-700">New Punch Item</h3>
          <input required placeholder="Title" value={form.title} onChange={set("title")}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <input placeholder="Location (e.g. Level 2 – Suite 201)" value={form.location} onChange={set("location")}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <textarea placeholder="Description (optional)" value={form.description} onChange={set("description")} rows={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Assign to</label>
              <select value={form.assigneeId} onChange={set("assigneeId")}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option value="">— Select —</option>
                {project.members.map((m: any) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Due Date</label>
              <input type="date" value={form.dueDate} onChange={set("dueDate")}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-1.5 text-sm text-slate-500">Cancel</button>
            <button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-60">
              {loading ? "Saving…" : "Add Item"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {project.punchItems.length === 0 && <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-sm">No punch items yet.</div>}
        {[...open, ...done].map((item: any) => (
          <div key={item.id} className={`bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4 ${item.status === "COMPLETE" ? "opacity-60" : ""}`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[item.status]}`}>{item.status.replace(/_/g, " ")}</span>
                <span className="font-medium text-slate-800 text-sm">{item.title}</span>
              </div>
              {item.location && <p className="text-xs text-slate-400 mt-1">{item.location}</p>}
              {item.description && <p className="text-sm text-slate-500 mt-1">{item.description}</p>}
              <p className="text-xs text-slate-400 mt-1">Assigned: {item.assignee?.name ?? "—"}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              {item.status === "OPEN" && (
                <button onClick={() => updateStatus(item.id, "IN_PROGRESS")}
                  className="text-xs bg-yellow-50 hover:bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-lg">Start</button>
              )}
              {item.status !== "COMPLETE" && (
                <button onClick={() => updateStatus(item.id, "COMPLETE")}
                  className="text-xs bg-green-50 hover:bg-green-100 text-green-700 px-2.5 py-1 rounded-lg">Complete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
