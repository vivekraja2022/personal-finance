import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import Card from '../common/Card'
import TrendBadge from '../common/TrendBadge'
import { categoryTotals, pctChange } from '../../utils/calculations'
import { formatCurrency, formatPercent, formatMonthLabel } from '../../utils/format'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="text-sm font-semibold text-slate-800">{d.label}</p>
      <p className="text-xs text-slate-500">
        {formatCurrency(d.amount)} · {formatPercent(d.percent)}
      </p>
    </div>
  )
}

export default function ExpenseDonut({ current, previous }) {
  const totals = useMemo(() => (current ? categoryTotals(current) : []), [current])
  const [selectedKey, setSelectedKey] = useState(null)

  // Derived at render time (not via effect) so switching months doesn't require
  // syncing state to a stale selection from the previous month's category list.
  const selected =
    (selectedKey && totals.find((t) => t.key === selectedKey)) || totals[0] || null
  const prevAmount = previous ? Number(previous.expenses?.[selected?.key]) || 0 : null
  const change = selected && previous ? pctChange(selected.amount, prevAmount) : null

  if (!current) {
    return (
      <Card>
        <p className="text-sm text-slate-400">No data for this month yet.</p>
      </Card>
    )
  }

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-800">Expense Breakdown</h3>
        <p className="text-xs text-slate-400">{formatMonthLabel(current.month)} · click a slice or row for details</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-5">
        <div className="relative sm:col-span-2">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={totals}
                  dataKey="amount"
                  nameKey="label"
                  innerRadius="62%"
                  outerRadius="92%"
                  paddingAngle={2}
                  onClick={(d) => setSelectedKey(d.key)}
                  cursor="pointer"
                >
                  {totals.map((t) => (
                    <Cell
                      key={t.key}
                      fill={t.color}
                      opacity={selected && t.key !== selected.key ? 0.35 : 1}
                      stroke="white"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[11px] font-medium text-slate-400">Total Spent</p>
            <p className="text-lg font-extrabold text-slate-900">{formatCurrency(current.totalExpenses)}</p>
          </div>
        </div>

        <div className="sm:col-span-3">
          {selected && (
            <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: selected.color }} />
                <p className="text-sm font-bold text-slate-800">{selected.label}</p>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-xl font-extrabold text-slate-900">{formatCurrency(selected.amount)}</p>
                <p className="text-xs font-medium text-slate-400">{formatPercent(selected.percent)} of total</p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-400">vs. previous month:</span>
                <TrendBadge value={change} positiveIsGood={false} />
              </div>
            </div>
          )}

          <ul className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {totals.map((t) => (
              <li key={t.key}>
                <button
                  onClick={() => setSelectedKey(t.key)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    selected?.key === t.key ? 'bg-indigo-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
                    {t.label}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{formatCurrency(t.amount)}</span>
                    <span className="w-10 text-right text-xs text-slate-400">{formatPercent(t.percent, 0)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}
