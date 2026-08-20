import { useMemo } from 'react'
import { Wallet, CreditCard, PiggyBank, Percent, CalendarRange, Landmark } from 'lucide-react'
import KpiCard from '../components/dashboard/KpiCard'
import TrendChart from '../components/dashboard/TrendChart'
import ExpenseDonut from '../components/dashboard/ExpenseDonut'
import HealthIndicators from '../components/dashboard/HealthIndicators'
import MonthComparison from '../components/dashboard/MonthComparison'
import InsightsPanel from '../components/dashboard/InsightsPanel'
import SavingsGoalCard from '../components/savings/SavingsGoalCard'
import { useFinance } from '../context/FinanceContext'
import { formatCurrency, formatPercent } from '../utils/format'
import { pctChange, expenseTrend, savingsTrend } from '../utils/calculations'

export default function Dashboard() {
  const { enriched, goal, setGoal } = useFinance()

  const current = enriched[enriched.length - 1]
  const previous = enriched.length > 1 ? enriched[enriched.length - 2] : null

  const stats = useMemo(() => {
    if (!current) return null

    const year = current.month.slice(0, 4)
    const yearRecords = enriched.filter((r) => r.month.startsWith(year))
    const annualSavings = yearRecords.reduce((s, r) => s + r.savings, 0)
    const annualSavingsPrev = previous && previous.month.startsWith(year)
      ? yearRecords
          .filter((r) => r.month <= previous.month)
          .reduce((s, r) => s + r.savings, 0)
      : null

    const totalSavingsNow = enriched.reduce((s, r) => s + r.savings, 0)
    const totalSavingsPrev = previous
      ? enriched.filter((r) => r.month <= previous.month).reduce((s, r) => s + r.savings, 0)
      : null

    return {
      income: { value: current.totalIncome, trend: previous ? pctChange(current.totalIncome, previous.totalIncome) : null },
      expenses: { value: current.totalExpenses, trend: previous ? pctChange(current.totalExpenses, previous.totalExpenses) : null },
      savings: { value: current.savings, trend: previous ? pctChange(current.savings, previous.savings) : null },
      rate: { value: current.savingsRate, trend: previous ? current.savingsRate - previous.savingsRate : null },
      annual: { value: annualSavings, trend: previous ? pctChange(annualSavings, annualSavingsPrev) : null },
      totalBalance: { value: totalSavingsNow, trend: previous ? pctChange(totalSavingsNow, totalSavingsPrev) : null },
    }
  }, [current, previous, enriched])

  if (!current || !stats) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-400">
        No data yet — add your first month of income and expenses to populate the dashboard.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="Monthly Income"
          value={formatCurrency(stats.income.value)}
          icon={Wallet}
          iconClass="bg-indigo-50 text-indigo-600"
          trend={stats.income.trend}
          positiveIsGood
        />
        <KpiCard
          label="Monthly Expenses"
          value={formatCurrency(stats.expenses.value)}
          icon={CreditCard}
          iconClass="bg-rose-50 text-rose-600"
          trend={stats.expenses.trend}
          positiveIsGood={false}
        />
        <KpiCard
          label="Monthly Savings"
          value={formatCurrency(stats.savings.value)}
          icon={PiggyBank}
          iconClass="bg-emerald-50 text-emerald-600"
          trend={stats.savings.trend}
          positiveIsGood
        />
        <KpiCard
          label="Savings Rate"
          value={formatPercent(stats.rate.value)}
          icon={Percent}
          iconClass="bg-amber-50 text-amber-600"
          trend={stats.rate.trend}
          positiveIsGood
        />
        <KpiCard
          label="Annual Savings"
          value={formatCurrency(stats.annual.value)}
          icon={CalendarRange}
          iconClass="bg-violet-50 text-violet-600"
          trend={stats.annual.trend}
          positiveIsGood
          subtext={`${current.month.slice(0, 4)} to date`}
        />
        <KpiCard
          label="Total Savings / Cash Balance"
          value={formatCurrency(stats.totalBalance.value)}
          icon={Landmark}
          iconClass="bg-sky-50 text-sky-600"
          trend={stats.totalBalance.trend}
          positiveIsGood
        />
      </div>

      <TrendChart enriched={enriched} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <ExpenseDonut current={current} previous={previous} />
        </div>
        <div className="xl:col-span-2">
          <InsightsPanel enriched={enriched} goal={goal} />
        </div>
      </div>

      <HealthIndicators
        savingsRate={current.savingsRate}
        expenseTrend={expenseTrend(enriched)}
        savingsTrend={savingsTrend(enriched)}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <MonthComparison current={current} previous={previous} />
        </div>
        <div className="xl:col-span-2">
          <SavingsGoalCard enriched={enriched} goal={goal} onSaveGoal={setGoal} />
        </div>
      </div>
    </div>
  )
}
