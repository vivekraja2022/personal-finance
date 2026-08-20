import { useState } from 'react'
import Modal from '../common/Modal'

export default function GoalForm({ goal, onSave, onCancel }) {
  const [goalAmount, setGoalAmount] = useState(goal?.goalAmount ?? 50000)
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!goalAmount || !targetDate) return
    onSave({ goalAmount: Number(goalAmount), targetDate })
  }

  return (
    <Modal title="Savings Goal" subtitle="Set a target amount and date" onClose={onCancel} maxWidth="max-w-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">Goal Amount ($)</label>
          <input
            type="number"
            min="0"
            step="100"
            required
            value={goalAmount}
            onChange={(e) => setGoalAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">Target Date</label>
          <input
            type="date"
            required
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Goal
          </button>
        </div>
      </form>
    </Modal>
  )
}
