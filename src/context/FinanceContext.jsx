import { createContext, useContext, useMemo, useCallback } from 'react'
import { useLocalStorage } from '../utils/useLocalStorage'
import { enrichAll } from '../utils/calculations'
import { emptyExpenses } from '../data/categories'

const FinanceContext = createContext(null)

export function FinanceProvider({ children }) {
  const [records, setRecords] = useLocalStorage('budget-app:records', [])
  const [goal, setGoal] = useLocalStorage('budget-app:goal', null)

  const enriched = useMemo(() => enrichAll(records), [records])

  const upsertRecord = useCallback((record) => {
    setRecords((prev) => {
      const exists = prev.some((r) => r.month === record.month)
      if (exists) {
        return prev.map((r) => (r.month === record.month ? { ...r, ...record, id: r.id } : r))
      }
      return [...prev, { ...record, id: record.id || `m-${record.month}` }]
    })
  }, [setRecords])

  const deleteRecord = useCallback((month) => {
    setRecords((prev) => prev.filter((r) => r.month !== month))
  }, [setRecords])

  const clearAllData = useCallback(() => {
    setRecords([])
    setGoal(null)
  }, [setRecords, setGoal])

  // Merges imported-statement deltas (per month: category expense sums, salary,
  // otherIncome) into existing records additively, creating new months as needed.
  const applyImportedMonths = useCallback((deltasByMonth) => {
    setRecords((prev) => {
      const byMonth = new Map(prev.map((r) => [r.month, r]))
      for (const [month, delta] of Object.entries(deltasByMonth)) {
        const existing = byMonth.get(month)
        if (existing) {
          const mergedExpenses = { ...existing.expenses }
          for (const [cat, amt] of Object.entries(delta.expenses)) {
            mergedExpenses[cat] = (mergedExpenses[cat] || 0) + amt
          }
          byMonth.set(month, {
            ...existing,
            salary: (Number(existing.salary) || 0) + (delta.salary || 0),
            otherIncome: (Number(existing.otherIncome) || 0) + (delta.otherIncome || 0),
            expenses: mergedExpenses,
          })
        } else {
          byMonth.set(month, {
            id: `m-${month}`,
            month,
            salary: delta.salary || 0,
            otherIncome: delta.otherIncome || 0,
            expenses: { ...emptyExpenses(), ...delta.expenses },
          })
        }
      }
      return Array.from(byMonth.values())
    })
  }, [setRecords])

  const value = useMemo(
    () => ({
      records,
      enriched,
      goal,
      setGoal,
      upsertRecord,
      deleteRecord,
      clearAllData,
      applyImportedMonths,
    }),
    [records, enriched, goal, setGoal, upsertRecord, deleteRecord, clearAllData, applyImportedMonths]
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
  return ctx
}
