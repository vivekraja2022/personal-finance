import { Wallet, TrendingUp, Percent, ArrowUpCircle, ArrowDownCircle, PiggyBank } from 'lucide-react'
import Card from '../common/Card'
import { formatCurrency, formatPercent, formatMonthLabel } from '../../utils/format'
import {
  totalSavingsBalance,
  averageMonthlySavings,
  highestSavingsMonth,
  lowestSavingsMonth,
} from '../../utils/calculations'

export default function SavingsStats({ enriched }) {
  const current = enriched[enriched.length - 1]
  const currentSavings = totalSavingsBalance(enriched)
  const avg = averageMonthlySavings(enriched)
  const highest = highestSavingsMonth(enriched)
  const lowest = lowestSavingsMonth(enriched)

  const items = [
    {
      label: 'Current Savings (Cash Balance)',
      value: formatCurrency(currentSavings),
      icon: PiggyBank,
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'This Month’s Savings',
      value: current ? formatCurrency(current.savings) : '—',
      icon: Wallet,
      iconClass: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Average Monthly Savings',
      value: formatCurrency(avg),
      icon: TrendingUp,
      iconClass: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Current Savings Rate',
      value: current ? formatPercent(current.savingsRate) : '—',
      icon: Percent,
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Highest Savings Month',
      value: highest ? formatCurrency(highest.savings) : '—',
      sub: highest ? formatMonthLabel(highest.month) : null,
      icon: ArrowUpCircle,
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Lowest Savings Month',
      value: lowest ? formatCurrency(lowest.savings) : '—',
      sub: lowest ? formatMonthLabel(lowest.month) : null,
      icon: ArrowDownCircle,
      iconClass: 'bg-rose-50 text-rose-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} className="flex items-start gap-3.5">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}>
            <item.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">{item.label}</p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">{item.value}</p>
            {item.sub && <p className="text-xs text-slate-400">{item.sub}</p>}
          </div>
        </Card>
      ))}
    </div>
  )
}
