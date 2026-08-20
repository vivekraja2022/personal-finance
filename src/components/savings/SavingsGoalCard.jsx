import { useState } from 'react'
import { Target, Pencil, Calendar } from 'lucide-react'
import Card from '../common/Card'
import CircularProgress from '../common/CircularProgress'
import { formatCurrency, formatPercent, formatDate } from '../../utils/format'
import {
  totalSavingsBalance,
  goalProgress,
  remainingGoal,
  requiredMonthlySavings,
  monthsUntil,
} from '../../utils/calculations'
import GoalForm from './GoalForm'

export default function SavingsGoalCard({ enriched, goal, onSaveGoal }) {
  const [editing, setEditing] = useState(false)
  const currentSavings = totalSavingsBalance(enriched)

  if (!goal || !goal.goalAmount) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <Target className="h-8 w-8 text-slate-300" />
        <p className="text-sm font-medium text-slate-500">No savings goal set yet.</p>
        <button
          onClick={() => setEditing(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Set a Savings Goal
        </button>
        {editing && (
          <GoalForm
            goal={goal}
            onCancel={() => setEditing(false)}
            onSave={(g) => {
              onSaveGoal(g)
              setEditing(false)
            }}
          />
        )}
      </Card>
    )
  }

  const progress = goalProgress(goal, currentSavings)
  const remaining = remainingGoal(goal, currentSavings)
  const required = requiredMonthlySavings(goal, currentSavings)
  const months = monthsUntil(goal.targetDate)

  return (
    <Card>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Savings Goal</h3>
          <p className="text-xs text-slate-400">Target: {formatCurrency(goal.goalAmount)} by {formatDate(goal.targetDate)}</p>
        </div>
        <button
          onClick={() => setEditing(true)}
          className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
        <CircularProgress percent={progress} size={168} strokeWidth={14} color={progress >= 100 ? '#059669' : '#4f46e5'}>
          <div className="text-center">
            <p className="text-2xl font-extrabold text-slate-900">{formatPercent(progress, 0)}</p>
            <p className="text-[11px] font-medium text-slate-400">complete</p>
          </div>
        </CircularProgress>

        <div className="w-full max-w-xs space-y-3">
          <StatRow label="Current Savings" value={formatCurrency(currentSavings)} />
          <StatRow label="Remaining Amount" value={formatCurrency(remaining)} />
          <StatRow
            label="Required Monthly Savings"
            value={formatCurrency(required)}
            hint={`to reach goal in ${months} month${months === 1 ? '' : 's'}`}
          />
          <div className="flex items-center gap-2 pt-1 text-xs text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            Target date: {formatDate(goal.targetDate)}
          </div>
        </div>
      </div>

      {editing && (
        <GoalForm
          goal={goal}
          onCancel={() => setEditing(false)}
          onSave={(g) => {
            onSaveGoal(g)
            setEditing(false)
          }}
        />
      )}
    </Card>
  )
}

function StatRow({ label, value, hint }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0">
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        {hint && <p className="text-[10px] text-slate-300">{hint}</p>}
      </div>
      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  )
}
