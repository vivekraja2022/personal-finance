import Card from '../common/Card'
import TrendBadge from '../common/TrendBadge'
import { pctChange } from '../../utils/calculations'
import { formatCurrency, formatPercent, formatMonthLabel } from '../../utils/format'

const ROWS = [
  { key: 'totalIncome', label: 'Income', positiveIsGood: true, format: formatCurrency },
  { key: 'totalExpenses', label: 'Expenses', positiveIsGood: false, format: formatCurrency },
  { key: 'savings', label: 'Savings', positiveIsGood: true, format: formatCurrency },
  { key: 'savingsRate', label: 'Savings Rate', positiveIsGood: true, format: (v) => formatPercent(v) },
]

export default function MonthComparison({ current, previous }) {
  if (!current) return null

  return (
    <Card>
      <h3 className="mb-1 text-sm font-bold text-slate-800">This Month vs Previous Month</h3>
      <p className="mb-4 text-xs text-slate-400">
        {formatMonthLabel(current.month)} {previous ? `vs ${formatMonthLabel(previous.month)}` : '(no prior month)'}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="py-2 pr-4 font-semibold">Metric</th>
              <th className="py-2 pr-4 text-right font-semibold">This Month</th>
              <th className="py-2 pr-4 text-right font-semibold">Previous Month</th>
              <th className="py-2 text-right font-semibold">Change</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const curVal = current[row.key]
              const prevVal = previous ? previous[row.key] : null
              const change = previous ? pctChange(curVal, prevVal) : null
              return (
                <tr key={row.key} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 pr-4 font-medium text-slate-600">{row.label}</td>
                  <td className="py-3 pr-4 text-right font-bold text-slate-900">{row.format(curVal)}</td>
                  <td className="py-3 pr-4 text-right text-slate-500">
                    {previous ? row.format(prevVal) : '—'}
                  </td>
                  <td className="py-3 text-right">
                    <TrendBadge value={change} positiveIsGood={row.positiveIsGood} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
