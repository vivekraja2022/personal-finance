import { Sparkles, TrendingUp, TrendingDown, Info } from 'lucide-react'
import Card from '../common/Card'
import { generateInsights } from '../../utils/insights'

const ICONS = {
  positive: { icon: TrendingUp, className: 'bg-emerald-50 text-emerald-600' },
  negative: { icon: TrendingDown, className: 'bg-rose-50 text-rose-600' },
  warning: { icon: TrendingDown, className: 'bg-amber-50 text-amber-600' },
  neutral: { icon: Info, className: 'bg-indigo-50 text-indigo-600' },
}

export default function InsightsPanel({ enriched, goal }) {
  const insights = generateInsights(enriched, goal)

  return (
    <Card>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Financial Insights</h3>
          <p className="text-xs text-slate-400">Auto-generated from your data</p>
        </div>
      </div>

      {insights.length === 0 ? (
        <p className="text-sm text-slate-400">Add a few months of data to unlock insights.</p>
      ) : (
        <ul className="space-y-3">
          {insights.map((insight, i) => {
            const meta = ICONS[insight.type] || ICONS.neutral
            const Icon = meta.icon
            return (
              <li key={i} className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.className}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <p className="text-sm leading-relaxed text-slate-600">{insight.text}</p>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
