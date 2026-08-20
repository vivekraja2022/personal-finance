import Card from '../common/Card'
import TrendBadge from '../common/TrendBadge'

export default function KpiCard({ label, value, icon: Icon, iconClass, trend, positiveIsGood = true, subtext }) {
  return (
    <Card className="animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <TrendBadge value={trend} positiveIsGood={positiveIsGood} />
        {subtext && <span className="text-xs text-slate-400">{subtext}</span>}
      </div>
    </Card>
  )
}
