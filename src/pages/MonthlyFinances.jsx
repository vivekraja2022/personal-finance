import { useState } from 'react'
import { FileUp } from 'lucide-react'
import MonthlyFinanceList from '../components/finances/MonthlyFinanceList'
import MonthlyFinanceForm from '../components/finances/MonthlyFinanceForm'
import { useFinance } from '../context/FinanceContext'

export default function MonthlyFinances({ formOpen, setFormOpen, onImportClick }) {
  const { enriched, upsertRecord, deleteRecord } = useFinance()
  const [editingRecord, setEditingRecord] = useState(null)

  const closeForm = () => {
    setFormOpen(false)
    setEditingRecord(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={onImportClick}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <FileUp className="h-4 w-4" />
          Import PDF Statement
        </button>
      </div>

      <MonthlyFinanceList
        enriched={enriched}
        onEdit={(record) => {
          setEditingRecord(record)
          setFormOpen(true)
        }}
        onDelete={deleteRecord}
      />

      {formOpen && (
        <MonthlyFinanceForm
          record={editingRecord}
          existingMonths={enriched.map((r) => r.month)}
          onSave={(record) => {
            upsertRecord(record)
            closeForm()
          }}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}
