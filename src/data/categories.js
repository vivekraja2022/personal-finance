export const EXPENSE_CATEGORIES = [
  { key: 'housing', label: 'Housing / Mortgage', color: '#6366f1' },
  { key: 'utilities', label: 'Utilities', color: '#0ea5e9' },
  { key: 'groceries', label: 'Groceries', color: '#10b981' },
  { key: 'transportation', label: 'Transportation', color: '#f59e0b' },
  { key: 'insurance', label: 'Insurance', color: '#8b5cf6' },
  { key: 'healthcare', label: 'Healthcare', color: '#ec4899' },
  { key: 'dining', label: 'Dining & Entertainment', color: '#ef4444' },
  { key: 'shopping', label: 'Shopping', color: '#f97316' },
  { key: 'travel', label: 'Travel', color: '#14b8a6' },
  { key: 'education', label: 'Education', color: '#3b82f6' },
  { key: 'debt', label: 'Debt Payments', color: '#a855f7' },
  { key: 'creditCardPayment', label: 'Credit Card Payment', color: '#f43f5e' },
  { key: 'loanPayment', label: 'Loan Payment', color: '#06b6d4' },
  { key: 'other', label: 'Other', color: '#64748b' },
]

export const EXPENSE_CATEGORY_MAP = Object.fromEntries(
  EXPENSE_CATEGORIES.map((c) => [c.key, c])
)

export function emptyExpenses() {
  return Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.key, 0]))
}
