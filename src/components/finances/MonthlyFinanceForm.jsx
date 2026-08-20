import { useMemo, useState } from 'react'
import Modal from '../common/Modal'
import { EXPENSE_CATEGORIES, emptyExpenses } from '../../data/categories'
import { formatCurrency, formatPercent } from '../../utils/format'
import { totalIncomeOf, totalExpensesOf } from '../../utils/calculations'

function currentMonthStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export default function MonthlyFinanceForm({ record, existingMonths = [], onSave, onCancel }) {
  const isEdit = Boolean(record)
  const [month, setMonth] = useState(record?.month || currentMonthStr())
  const [salary, setSalary] = useState(record?.salary ?? '')
  const [otherIncome, setOtherIncome] = useState(record?.otherIncome ?? '')
  const [expenses, setExpenses] = useState(record?.expenses || emptyExpenses())
  const [error, setError] = useState('')

  const draft = {
    salary: Number(salary) || 0,
    otherIncome: Number(otherIncome) || 0,
    expenses: Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.key, Number(expenses[c.key]) || 0])),
  }
  const totalIncome = totalIncomeOf(draft)
  const totalExpenses = totalExpensesOf(draft)
  const savings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0

  const monthConflict = useMemo(() => {
    if (isEdit) return false
    return existingMonths.includes(month)
  }, [month, existingMonths, isEdit])

  const handleExpenseChange = (key, value) => {
    setExpenses((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!month) {
      setError('Please select a month.')
      return
    }
    if (monthConflict) {
      setError('This month already has data. Edit it from the Monthly Finances list instead.')
      return
    }
    onSave({
      id: record?.id,
      month,
      salary: draft.salary,
      otherIncome: draft.otherIncome,
      expenses: draft.expenses,
    })
  }

  return (
    <Modal
      title={isEdit ? 'Edit Monthly Finances' : 'Add Monthly Finances'}
      subtitle={isEdit ? `Editing ${month}` : 'Enter income and expenses for the month'}
      onClose={onCancel}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <section>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Income</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Month</label>
              <input
                type="month"
                required
                disabled={isEdit}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Salary / Take-home Pay</label>
              <input
                type="number"
                min="0"
                step="10"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Other Income</label>
              <input
                type="number"
                min="0"
                step="10"
                value={otherIncome}
                onChange={(e) => setOtherIncome(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Expenses</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EXPENSE_CATEGORIES.map((cat) => (
              <div key={cat.key}>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.label}
                </label>
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={expenses[cat.key] ?? ''}
                  onChange={(e) => handleExpenseChange(cat.key, e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-4">
          <SummaryStat label="Total Income" value={formatCurrency(totalIncome)} />
          <SummaryStat label="Total Expenses" value={formatCurrency(totalExpenses)} />
          <SummaryStat
            label="Savings"
            value={formatCurrency(savings)}
            valueClass={savings >= 0 ? 'text-emerald-600' : 'text-rose-600'}
          />
          <SummaryStat label="Savings Rate" value={formatPercent(savingsRate)} />
        </section>

        {(error || monthConflict) && (
          <p className="text-sm font-medium text-rose-600">{error || 'This month already has data.'}</p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {isEdit ? 'Save Changes' : 'Add Month'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function SummaryStat({ label, value, valueClass = 'text-slate-900' }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className={`text-base font-extrabold ${valueClass}`}>{value}</p>
    </div>
  )
}
