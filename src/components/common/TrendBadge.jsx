import { ArrowUp, ArrowDown, Minus } from 'lucide-react'
import clsx from 'clsx'

// direction: 'up' | 'down' | 'flat'. `positiveIsGood` flips coloring for metrics
// where a decrease is the desirable outcome (e.g. expenses).
export default function TrendBadge({ value, positiveIsGood = true, suffix = '%', decimals = 1 }) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
        <Minus className="h-3 w-3" /> N/A
      </span>
    )
  }

  const direction = value > 0.05 ? 'up' : value < -0.05 ? 'down' : 'flat'
  const isGood =
    direction === 'flat' ? null : positiveIsGood ? direction === 'up' : direction === 'down'

  const Icon = direction === 'up' ? ArrowUp : direction === 'down' ? ArrowDown : Minus

  const colorClass =
    isGood === null
      ? 'bg-slate-100 text-slate-500'
      : isGood
      ? 'bg-emerald-50 text-emerald-600'
      : 'bg-rose-50 text-rose-600'

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        colorClass
      )}
    >
      <Icon className="h-3 w-3" />
      {Math.abs(value).toFixed(decimals)}
      {suffix}
    </span>
  )
}
