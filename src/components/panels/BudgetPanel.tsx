"use client";

export default function BudgetPanel({ project }: any) {
  const lines = project.budgetLines;
  const totals = lines.reduce(
    (acc: any, l: any) => ({
      budgeted: acc.budgeted + Number(l.budgeted),
      committed: acc.committed + Number(l.committed),
      actual: acc.actual + Number(l.actual),
    }),
    { budgeted: 0, committed: 0, actual: 0 }
  );

  const fmt = (n: number) => `€${n.toLocaleString("en-IE", { minimumFractionDigits: 0 })}`;

  function varianceClass(variance: number) {
    if (variance > 0) return "text-green-600";
    if (variance < 0) return "text-red-600";
    return "text-slate-600";
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-700">Budget & Cost Tracking</h2>
        <div className="text-xs text-slate-500">Overall budget: {fmt(Number(project.budget))}</div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
          <div className="text-xs text-blue-600 mb-1">Budgeted</div>
          <div className="text-xl font-bold text-blue-700">{fmt(totals.budgeted)}</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 text-center">
          <div className="text-xs text-yellow-600 mb-1">Committed</div>
          <div className="text-xl font-bold text-yellow-700">{fmt(totals.committed)}</div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-500 mb-1">Actual Spent</div>
          <div className="text-xl font-bold text-slate-700">{fmt(totals.actual)}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {lines.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No budget lines yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left">Cost Code</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-right">Budgeted</th>
                <th className="px-4 py-3 text-right">Committed</th>
                <th className="px-4 py-3 text-right">Actual</th>
                <th className="px-4 py-3 text-right">Variance</th>
                <th className="px-4 py-3 text-left">% Used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((line: any) => {
                const budgeted = Number(line.budgeted);
                const actual = Number(line.actual);
                const variance = budgeted - actual;
                const pct = budgeted > 0 ? Math.round((actual / budgeted) * 100) : 0;
                return (
                  <tr key={line.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400 font-mono text-xs">{line.costCode}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{line.description}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{fmt(budgeted)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{fmt(Number(line.committed))}</td>
                    <td className="px-4 py-3 text-right text-slate-800 font-medium">{fmt(actual)}</td>
                    <td className={`px-4 py-3 text-right font-medium ${varianceClass(variance)}`}>
                      {variance >= 0 ? "+" : ""}{fmt(variance)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${pct > 90 ? "bg-red-500" : pct > 70 ? "bg-yellow-500" : "bg-green-500"}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 w-8">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-semibold text-sm">
              <tr>
                <td className="px-4 py-3 text-slate-600" colSpan={2}>Total</td>
                <td className="px-4 py-3 text-right">{fmt(totals.budgeted)}</td>
                <td className="px-4 py-3 text-right">{fmt(totals.committed)}</td>
                <td className="px-4 py-3 text-right">{fmt(totals.actual)}</td>
                <td className={`px-4 py-3 text-right ${varianceClass(totals.budgeted - totals.actual)}`}>
                  {totals.budgeted - totals.actual >= 0 ? "+" : ""}{fmt(totals.budgeted - totals.actual)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
