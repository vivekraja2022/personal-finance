import { EXPENSE_CATEGORIES } from '../data/categories'
import {
  pctChange,
  goalProgress,
  requiredMonthlySavings,
  averageMonthlySavings,
  totalSavingsBalance,
  remainingGoal,
} from './calculations'
import { formatCurrency, formatPercent, formatMonthLabel } from './format'

export function generateInsights(enriched, goal) {
  const insights = []
  if (enriched.length === 0) return insights

  const curr = enriched[enriched.length - 1]
  const prev = enriched.length > 1 ? enriched[enriched.length - 2] : null

  if (prev) {
    const savingsChange = pctChange(curr.savings, prev.savings)
    if (savingsChange !== null && Math.abs(savingsChange) >= 1) {
      insights.push({
        type: savingsChange >= 0 ? 'positive' : 'negative',
        text: `Your savings ${savingsChange >= 0 ? 'increased' : 'decreased'} by ${formatPercent(
          Math.abs(savingsChange)
        )} compared with last month.`,
      })
    }

    // Fastest growing expense category
    let fastest = null
    for (const cat of EXPENSE_CATEGORIES) {
      const currAmt = curr.expenses[cat.key] || 0
      const prevAmt = prev.expenses[cat.key] || 0
      const change = pctChange(currAmt, prevAmt)
      if (change !== null && currAmt >= 50 && (!fastest || change > fastest.change)) {
        fastest = { ...cat, change, currAmt, prevAmt }
      }
    }
    if (fastest && fastest.change >= 10) {
      insights.push({
        type: 'warning',
        text: `${fastest.label} is your fastest-growing expense category, up ${formatPercent(
          fastest.change
        )} from last month.`,
      })
    }

    const expenseChange = pctChange(curr.totalExpenses, prev.totalExpenses)
    if (expenseChange !== null && expenseChange <= -5) {
      insights.push({
        type: 'positive',
        text: `Great job — total expenses dropped ${formatPercent(
          Math.abs(expenseChange)
        )} versus ${formatMonthLabel(prev.month)}.`,
      })
    }
  }

  insights.push({
    type: curr.savingsRate >= 20 ? 'positive' : curr.savingsRate >= 10 ? 'neutral' : 'warning',
    text: `You are currently saving ${formatPercent(curr.savingsRate)} of your monthly income.`,
  })

  if (goal && goal.goalAmount > 0) {
    const currentSavings = totalSavingsBalance(enriched)
    const progress = goalProgress(goal, currentSavings)
    const avgSavings = averageMonthlySavings(enriched.slice(-6))
    if (progress >= 100) {
      insights.push({
        type: 'positive',
        text: `You've reached your savings goal of ${formatCurrency(goal.goalAmount)}!`,
      })
    } else if (avgSavings > 0) {
      const monthsToGoal = Math.ceil(remainingGoal(goal, currentSavings) / avgSavings)
      insights.push({
        type: 'neutral',
        text: `At your current average savings rate, you are on track to reach your savings goal in ${monthsToGoal} month${
          monthsToGoal === 1 ? '' : 's'
        }.`,
      })
    } else {
      insights.push({
        type: 'warning',
        text: `At your current savings pace, you won't reach your goal by the target date — consider increasing monthly savings.`,
      })
    }

    const required = requiredMonthlySavings(goal, currentSavings)
    if (required > avgSavings) {
      insights.push({
        type: 'warning',
        text: `To hit your goal by the target date, you need to save ${formatCurrency(
          required
        )}/month — ${formatCurrency(Math.max(0, required - avgSavings))} more than your recent average.`,
      })
    }
  }

  // Top expense category this month
  const topCategory = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    amount: curr.expenses[c.key] || 0,
  })).sort((a, b) => b.amount - a.amount)[0]
  if (topCategory && curr.totalExpenses > 0) {
    insights.push({
      type: 'neutral',
      text: `${topCategory.label} is your largest expense category this month at ${formatCurrency(
        topCategory.amount
      )} (${formatPercent((topCategory.amount / curr.totalExpenses) * 100)} of spending).`,
    })
  }

  return insights
}
