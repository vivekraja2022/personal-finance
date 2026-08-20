import { EXPENSE_CATEGORIES } from '../data/categories'

export const HEALTH_THRESHOLDS = {
  savingsRate: [
    { min: 30, label: 'Excellent', tone: 'excellent' },
    { min: 20, label: 'Good', tone: 'good' },
    { min: 10, label: 'Fair', tone: 'fair' },
    { min: -Infinity, label: 'Needs Improvement', tone: 'poor' },
  ],
}

export function totalExpensesOf(record) {
  return EXPENSE_CATEGORIES.reduce((sum, c) => sum + (Number(record.expenses?.[c.key]) || 0), 0)
}

export function totalIncomeOf(record) {
  return (Number(record.salary) || 0) + (Number(record.otherIncome) || 0)
}

export function enrichRecord(record) {
  const totalIncome = totalIncomeOf(record)
  const totalExpenses = totalExpensesOf(record)
  const savings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0
  return { ...record, totalIncome, totalExpenses, savings, savingsRate }
}

export function enrichAll(records) {
  return [...records]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(enrichRecord)
}

export function annualSavings(enriched, year) {
  return enriched
    .filter((r) => r.month.startsWith(String(year)))
    .reduce((sum, r) => sum + r.savings, 0)
}

export function averageMonthlySavings(enriched) {
  if (enriched.length === 0) return 0
  return enriched.reduce((sum, r) => sum + r.savings, 0) / enriched.length
}

export function totalSavingsBalance(enriched) {
  return enriched.reduce((sum, r) => sum + r.savings, 0)
}

export function highestSavingsMonth(enriched) {
  if (enriched.length === 0) return null
  return enriched.reduce((best, r) => (r.savings > best.savings ? r : best), enriched[0])
}

export function lowestSavingsMonth(enriched) {
  if (enriched.length === 0) return null
  return enriched.reduce((worst, r) => (r.savings < worst.savings ? r : worst), enriched[0])
}

export function getMonthRecord(enriched, monthStr) {
  return enriched.find((r) => r.month === monthStr) || null
}

export function previousMonthOf(enriched, monthStr) {
  const idx = enriched.findIndex((r) => r.month === monthStr)
  if (idx <= 0) return null
  return enriched[idx - 1]
}

export function pctChange(current, previous) {
  if (!Number.isFinite(previous) || previous === 0) return current === 0 ? 0 : null
  return ((current - previous) / Math.abs(previous)) * 100
}

function trendFromChange(pct, { flatBand = 2 } = {}) {
  if (pct === null) return 'stable'
  if (pct > flatBand) return 'increasing'
  if (pct < -flatBand) return 'decreasing'
  return 'stable'
}

export function expenseTrend(enriched) {
  if (enriched.length < 2) return 'stable'
  const curr = enriched[enriched.length - 1]
  const prev = enriched[enriched.length - 2]
  return trendFromChange(pctChange(curr.totalExpenses, prev.totalExpenses))
}

export function savingsTrend(enriched) {
  if (enriched.length < 2) return 'stable'
  const curr = enriched[enriched.length - 1]
  const prev = enriched[enriched.length - 2]
  return trendFromChange(pctChange(curr.savings, prev.savings))
}

export function savingsRateHealth(rate) {
  return HEALTH_THRESHOLDS.savingsRate.find((t) => rate >= t.min)
}

export function goalProgress(goal, currentSavings) {
  if (!goal || !goal.goalAmount) return 0
  return Math.min(100, Math.max(0, (currentSavings / goal.goalAmount) * 100))
}

export function remainingGoal(goal, currentSavings) {
  if (!goal) return 0
  return Math.max(0, goal.goalAmount - currentSavings)
}

export function monthsUntil(targetDate, from = new Date()) {
  const target = new Date(targetDate + 'T00:00:00')
  const months =
    (target.getFullYear() - from.getFullYear()) * 12 + (target.getMonth() - from.getMonth())
  return Math.max(1, months)
}

export function requiredMonthlySavings(goal, currentSavings, from = new Date()) {
  if (!goal) return 0
  const remaining = remainingGoal(goal, currentSavings)
  const months = monthsUntil(goal.targetDate, from)
  return remaining / months
}

export function categoryTotals(record) {
  const total = totalExpensesOf(record)
  return EXPENSE_CATEGORIES.map((c) => {
    const amount = Number(record.expenses?.[c.key]) || 0
    return {
      ...c,
      amount,
      percent: total > 0 ? (amount / total) * 100 : 0,
    }
  }).sort((a, b) => b.amount - a.amount)
}

export function filterByRange(enriched, range) {
  if (range === 'all') return enriched
  if (range === 'ytd') {
    const year = new Date().getFullYear()
    return enriched.filter((r) => r.month.startsWith(String(year)))
  }
  const n = range === '6m' ? 6 : 12
  return enriched.slice(-n)
}
