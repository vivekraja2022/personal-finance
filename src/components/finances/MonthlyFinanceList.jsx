import { useState } from 'react'
import { Pencil, Trash2, AlertTriangle } from 'lucide-react'
import Card from '../common/Card'
import { formatCurrency, formatPercent, formatMonthLabel } from '../../utils/format'

export default function MonthlyFinanceList({ enriched, onEdit, onDelete }) {
  const [pendingDelete, setPendingDelete] = useState(null)
  const sorted = [...enriched].sort((a, b) => b.month.localeCompare(a.month))

  if (sorted.length === 0) {
    return (
      <Card>
        <p className="text-sm text-slate-400">No monthly data yet. Add your first month to get started.</p>
      </Card>
    )
  }

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="px-5 py-3">Month</th>
              <th className="px-5 py-3 text-right">Income</th>
              <th className="px-5 py-3 text-right">Expenses</th>
              <th className="px-5 py-3 text-right">Savings</th>
              <th className="px-5 py-3 text-right">Savings Rate</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.month} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-5 py-3.5 font-semibold text-slate-800">{formatMonthLabel(r.month)}</td>
                <td className="px-5 py-3.5 text-right text-slate-600">{formatCurrency(r.totalIncome)}</td>
                <td className="px-5 py-3.5 text-right text-slate-600">{formatCurrency(r.totalExpenses)}</td>
                <td className={`px-5 py-3.5 text-right font-semibold ${r.savings >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {formatCurrency(r.savings)}
                </td>
                <td className="px-5 py-3.5 text-right text-slate-600">{formatPercent(r.savingsRate)}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => onEdit(r)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setPendingDelete(r.month)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setPendingDelete(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete {formatMonthLabel(pendingDelete)}?</h3>
            <p className="mt-1 text-sm text-slate-500">This will permanently remove this month's data. This can't be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(pendingDelete)
                  setPendingDelete(null)
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
