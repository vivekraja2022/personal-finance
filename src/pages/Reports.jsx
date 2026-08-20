import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import Card from '../components/common/Card'
import { useFinance } from '../context/FinanceContext'
import { EXPENSE_CATEGORIES } from '../data/categories'
import { formatCompactCurrency, formatCurrency, formatPercent, formatMonthLabel } from '../utils/format'

function LineTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
      <p className="text-sm font-bold text-slate-800">{formatter(payload[0].value)}</p>
    </div>
  )
}

function TrendCard({ title, dataKey, color, data, formatter }) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-bold text-slate-800">{title}</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f6" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatter}
              width={54}
            />
            <Tooltip content={<LineTooltip formatter={formatter} />} />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

function toCSV(rows) {
  const header = [
    'Month', 'Salary', 'Other Income', 'Total Income',
    ...EXPENSE_CATEGORIES.map((c) => c.label),
    'Total Expenses', 'Savings', 'Savings Rate (%)',
  ]
  const lines = [header.join(',')]
  rows.forEach((r) => {
    const row = [
      r.month,
      r.salary,
      r.otherIncome,
      r.totalIncome,
      ...EXPENSE_CATEGORIES.map((c) => r.expenses[c.key] || 0),
      r.totalExpenses,
      r.savings.toFixed(2),
      r.savingsRate.toFixed(2),
    ]
    lines.push(row.join(','))
  })
  return lines.join('\n')
}

export default function Reports() {
  const { enriched } = useFinance()
  const years = useMemo(() => {
    const set = new Set(enriched.map((r) => r.month.slice(0, 4)))
    return Array.from(set).sort().reverse()
  }, [enriched])

  const [year, setYear] = useState('all')
  const [category, setCategory] = useState('all')

  const filtered = useMemo(() => {
    return year === 'all' ? enriched : enriched.filter((r) => r.month.startsWith(year))
  }, [enriched, year])

  const chartData = useMemo(
    () =>
      filtered.map((r) => ({
        month: formatMonthLabel(r.month),
        Income: Math.round(r.totalIncome),
        Expenses: Math.round(r.totalExpenses),
        Savings: Math.round(r.savings),
        SavingsRate: Number(r.savingsRate.toFixed(1)),
        Category: Math.round(category === 'all' ? 0 : r.expenses[category] || 0),
      })),
    [filtered, category]
  )

  const categoryBreakdown = useMemo(() => {
    const totals = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.key, 0]))
    filtered.forEach((r) => {
      EXPENSE_CATEGORIES.forEach((c) => {
        totals[c.key] += r.expenses[c.key] || 0
      })
    })
    const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0)
    return EXPENSE_CATEGORIES.map((c) => ({
      ...c,
      amount: totals[c.key],
      percent: grandTotal > 0 ? (totals[c.key] / grandTotal) * 100 : 0,
    })).sort((a, b) => b.amount - a.amount)
  }, [filtered])

  const handleExport = () => {
    const csv = toCSV(filtered)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial-report${year !== 'all' ? `-${year}` : ''}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (enriched.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-400">
        No data yet — add a month from Monthly Finances to generate reports.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Expense Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Download className="h-4 w-4" />
          Export Report (CSV)
        </button>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TrendCard title="Monthly Income Trend" dataKey="Income" color="#4f46e5" data={chartData} formatter={formatCompactCurrency} />
        <TrendCard title="Monthly Expense Trend" dataKey="Expenses" color="#e11d48" data={chartData} formatter={formatCompactCurrency} />
        <TrendCard title="Monthly Savings Trend" dataKey="Savings" color="#059669" data={chartData} formatter={formatCompactCurrency} />
        <TrendCard title="Savings Rate Trend" dataKey="SavingsRate" color="#d97706" data={chartData} formatter={(v) => `${v}%`} />
      </div>

      {category !== 'all' && (
        <TrendCard
          title={`${EXPENSE_CATEGORIES.find((c) => c.key === category)?.label} Trend`}
          dataKey="Category"
          color="#7c3aed"
          data={chartData}
          formatter={formatCompactCurrency}
        />
      )}

      <Card>
        <h3 className="mb-4 text-sm font-bold text-slate-800">Expense Category Breakdown {year !== 'all' ? `(${year})` : '(All Time)'}</h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-5">
          <div className="h-56 sm:col-span-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="amount" nameKey="label" innerRadius="55%" outerRadius="90%" paddingAngle={2}>
                  {categoryBreakdown.map((c) => (
                    <Cell key={c.key} fill={c.color} stroke="white" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1 sm:col-span-3">
            {categoryBreakdown.map((c) => (
              <li key={c.key} className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm hover:bg-slate-50">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.label}
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{formatCurrency(c.amount)}</span>
                  <span className="w-10 text-right text-xs text-slate-400">{formatPercent(c.percent, 0)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  )
}
