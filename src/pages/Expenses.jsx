import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import Card from '../components/common/Card'
import ExpenseDonut from '../components/dashboard/ExpenseDonut'
import { useFinance } from '../context/FinanceContext'
import { EXPENSE_CATEGORIES } from '../data/categories'
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '../utils/format'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-1.5 text-xs font-semibold text-slate-500">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-6 text-sm">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
            {p.name}
          </span>
          <span className="font-semibold text-slate-800">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function Expenses() {
  const { enriched } = useFinance()
  const sortedMonths = [...enriched].sort((a, b) => b.month.localeCompare(a.month))
  const [selectedMonth, setSelectedMonth] = useState(sortedMonths[0]?.month || '')

  const current = enriched.find((r) => r.month === selectedMonth)
  const idx = enriched.findIndex((r) => r.month === selectedMonth)
  const previous = idx > 0 ? enriched[idx - 1] : null

  const categoryComparisonData = useMemo(() => {
    if (!current) return []
    return EXPENSE_CATEGORIES.map((c) => ({
      name: c.label.length > 12 ? c.label.slice(0, 11) + '…' : c.label,
      fullName: c.label,
      This: current.expenses[c.key] || 0,
      Previous: previous ? previous.expenses[c.key] || 0 : 0,
    }))
  }, [current, previous])

  if (enriched.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-400">
        No expense data yet — add a month from Monthly Finances.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Select Month</h3>
          <p className="text-xs text-slate-400">View expense breakdown for any recorded month</p>
        </div>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          {sortedMonths.map((r) => (
            <option key={r.month} value={r.month}>
              {formatMonthLabel(r.month)}
            </option>
          ))}
        </select>
      </Card>

      {current && <ExpenseDonut current={current} previous={previous} />}

      <Card>
        <h3 className="mb-1 text-sm font-bold text-slate-800">Category Comparison</h3>
        <p className="mb-4 text-xs text-slate-400">
          {formatMonthLabel(selectedMonth)} {previous ? `vs ${formatMonthLabel(previous.month)}` : ''}
        </p>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryComparisonData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-35}
                textAnchor="end"
                height={70}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatCompactCurrency(v)}
                width={56}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="Previous" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={12} />
              <Bar dataKey="This" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
