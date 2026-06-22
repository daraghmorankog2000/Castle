"use client";
import { useState } from "react";

export default function DailyLogPanel({ project, currentUser, onRefresh }: any) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({ date: today, weather: "", temperature: "", manpower: "", notes: "" });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/daily-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, manpower: parseInt(form.manpower) || 0, projectId: project.id }),
    });
    setLoading(false);
    setShowForm(false);
    onRefresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-700">Daily Logs ({project.dailyLogs.length})</h2>
        <button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition">
          + Add Log
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 mb-4 space-y-3">
          <h3 className="font-semibold text-slate-700">New Daily Log</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Date</label>
              <input type="date" required value={form.date} onChange={set("date")}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Manpower (workers)</label>
              <input type="number" value={form.manpower} onChange={set("manpower")}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Weather</label>
              <input value={form.weather} onChange={set("weather")} placeholder="e.g. Overcast"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Temperature</label>
              <input value={form.temperature} onChange={set("temperature")} placeholder="e.g. 14°C"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={4}
              placeholder="Site activity, delays, notable events…"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-1.5 text-sm text-slate-500">Cancel</button>
            <button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-60">
              {loading ? "Saving…" : "Save Log"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {project.dailyLogs.length === 0 && <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-sm">No logs yet.</div>}
        {project.dailyLogs.map((log: any) => (
          <div key={log.id} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-800">
                {new Date(log.date).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </span>
              <div className="flex gap-3 text-xs text-slate-500">
                {log.weather && <span>🌤 {log.weather}</span>}
                {log.temperature && <span>{log.temperature}</span>}
                <span>👷 {log.manpower} workers</span>
              </div>
            </div>
            <p className="text-sm text-slate-600 whitespace-pre-wrap">{log.notes ?? "—"}</p>
            <p className="text-xs text-slate-400 mt-2">Logged by {log.author.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
