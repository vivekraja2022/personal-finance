import { TrendingUp, TrendingDown, Minus, Gauge } from 'lucide-react'
import Card from '../common/Card'
import { savingsRateHealth } from '../../utils/calculations'
import { formatPercent } from '../../utils/format'

const TREND_META = {
  increasing: { icon: TrendingUp, label: 'Increasing' },
  decreasing: { icon: TrendingDown, label: 'Decreasing' },
  stable: { icon: Minus, label: 'Stable' },
}

const TONE_CLASSES = {
  excellent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  good: 'bg-teal-50 text-teal-600 border-teal-100',
  fair: 'bg-amber-50 text-amber-600 border-amber-100',
  poor: 'bg-rose-50 text-rose-600 border-rose-100',
}

// good=true -> increasing is desirable (savings); good=false -> decreasing is desirable (expenses)
function trendTone(trend, good) {
  if (trend === 'stable') return 'bg-slate-100 text-slate-500 border-slate-200'
  const isPositive = good ? trend === 'increasing' : trend === 'decreasing'
  return isPositive
    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
    : 'bg-rose-50 text-rose-600 border-rose-100'
}

export default function HealthIndicators({ savingsRate, expenseTrend, savingsTrend }) {
  const health = savingsRateHealth(savingsRate)
  const ExpenseIcon = TREND_META[expenseTrend].icon
  const SavingsIcon = TREND_META[savingsTrend].icon

  return (
    <Card>
      <h3 className="mb-4 text-sm font-bold text-slate-800">Financial Health</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`rounded-xl border p-4 ${TONE_CLASSES[health.tone]}`}>
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Savings Rate</p>
          </div>
          <p className="mt-2 text-lg font-extrabold">{health.label}</p>
          <p className="text-xs opacity-80">{formatPercent(savingsRate)} of income saved</p>
        </div>

        <div className={`rounded-xl border p-4 ${trendTone(expenseTrend, false)}`}>
          <div className="flex items-center gap-2">
            <ExpenseIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Expense Trend</p>
          </div>
          <p className="mt-2 text-lg font-extrabold">{TREND_META[expenseTrend].label}</p>
          <p className="text-xs opacity-80">Compared with last month</p>
        </div>

        <div className={`rounded-xl border p-4 ${trendTone(savingsTrend, true)}`}>
          <div className="flex items-center gap-2">
            <SavingsIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Savings Trend</p>
          </div>
          <p className="mt-2 text-lg font-extrabold">{TREND_META[savingsTrend].label}</p>
          <p className="text-xs opacity-80">Compared with last month</p>
        </div>
      </div>
    </Card>
  )
}
