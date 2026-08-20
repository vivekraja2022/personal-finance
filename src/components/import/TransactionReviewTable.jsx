import { X } from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../../data/categories'
import { formatCurrency, formatDate } from '../../utils/format'

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'exclude', label: 'Exclude' },
]

const INCOME_CATEGORIES = [
  { key: 'salary', label: 'Salary' },
  { key: 'otherIncome', label: 'Other Income' },
]

export default function TransactionReviewTable({ monthGroup, onChange, onRemove }) {
  const { month, transactions } = monthGroup

  const expenseTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  const incomeTotal = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)
  const excludedCount = transactions.filter((t) => t.type === 'exclude').length

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
        <p className="text-sm font-bold text-slate-800">{formatMonthTitle(month)}</p>
        <div className="flex gap-4 text-xs">
          <span className="font-semibold text-emerald-600">+{formatCurrency(incomeTotal)} income</span>
          <span className="font-semibold text-rose-600">-{formatCurrency(expenseTotal)} expenses</span>
          {excludedCount > 0 && <span className="text-slate-400">{excludedCount} excluded</span>}
        </div>
      </div>

      <div className="max-h-72 overflow-y-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-white text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Description</th>
              <th className="px-4 py-2 text-right">Amount</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className={`border-b border-slate-50 last:border-0 ${tx.type === 'exclude' ? 'opacity-50' : ''}`}>
                <td className="whitespace-nowrap px-4 py-2 text-slate-500">{formatDate(tx.date)}</td>
                <td className="max-w-[220px] truncate px-4 py-2 text-slate-700" title={tx.description}>
                  {tx.description}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right font-semibold text-slate-800">
                  {formatCurrency(tx.amount)}
                </td>
                <td className="px-4 py-2">
                  <select
                    value={tx.type}
                    onChange={(e) => {
                      const type = e.target.value
                      const category =
                        type === 'expense' ? 'other' : type === 'income' ? 'otherIncome' : null
                      onChange(tx.id, { type, category })
                    }}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                  >
                    {TYPE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2">
                  {tx.type !== 'exclude' && (
                    <select
                      value={tx.category || ''}
                      onChange={(e) => onChange(tx.id, { category: e.target.value })}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                    >
                      {(tx.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                        <option key={c.key} value={c.key}>{c.label}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => onRemove(tx.id)}
                    className="rounded-lg p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                    title="Remove"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatMonthTitle(monthStr) {
  const [y, m] = monthStr.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
