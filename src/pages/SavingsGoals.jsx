import SavingsStats from '../components/savings/SavingsStats'
import SavingsGoalCard from '../components/savings/SavingsGoalCard'
import { useFinance } from '../context/FinanceContext'

export default function SavingsGoals() {
  const { enriched, goal, setGoal } = useFinance()

  if (enriched.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-400">
        No data yet — add a month from Monthly Finances to track savings progress.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SavingsGoalCard enriched={enriched} goal={goal} onSaveGoal={setGoal} />
      <SavingsStats enriched={enriched} />
    </div>
  )
}
