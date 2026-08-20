import { useMemo, useState } from 'react'
import { FileUp, FileText, Loader2, CheckCircle2, AlertTriangle, Trash2, CreditCard, Landmark } from 'lucide-react'
import Modal from '../common/Modal'
import TransactionReviewTable from './TransactionReviewTable'
import { extractPdfLines } from '../../utils/pdfText'
import { parseTransactions, groupTransactionsByMonth, computeMonthlyDeltas } from '../../utils/statementParser'
import { formatCurrency, formatMonthLabel } from '../../utils/format'
import { useFinance } from '../../context/FinanceContext'

function currentMonthStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const STEPS = ['upload', 'parsing', 'review', 'done']

export default function ImportStatementModal({ onClose, onDone }) {
  const { applyImportedMonths } = useFinance()

  const [step, setStep] = useState('upload')
  const [statementType, setStatementType] = useState('credit')
  const [statementMonth, setStatementMonth] = useState(currentMonthStr())
  const [files, setFiles] = useState([])
  const [fileErrors, setFileErrors] = useState([])
  const [transactions, setTransactions] = useState([])
  const [importedMonths, setImportedMonths] = useState([])

  const monthGroups = useMemo(() => groupTransactionsByMonth(transactions), [transactions])

  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files || []).filter((f) => f.type === 'application/pdf')
    setFiles((prev) => [...prev, ...picked])
    e.target.value = ''
  }

  const removeFile = (name) => {
    setFiles((prev) => prev.filter((f) => f.name !== name))
  }

  const handleParse = async () => {
    if (files.length === 0) return
    setStep('parsing')
    setFileErrors([])

    const [year, month] = statementMonth.split('-').map(Number)
    const allTransactions = []
    const errors = []

    for (const file of files) {
      try {
        const lines = await extractPdfLines(file)
        const parsed = parseTransactions(lines, {
          statementType,
          statementMonth: month,
          statementYear: year,
          sourceName: file.name,
        })
        if (parsed.length === 0) {
          errors.push(`${file.name}: no transactions detected (may be a scanned/image PDF).`)
        } else {
          allTransactions.push(...parsed)
        }
      } catch (err) {
        errors.push(`${file.name}: could not be read (${err.message || 'unknown error'}).`)
      }
    }

    setFileErrors(errors)

    if (allTransactions.length === 0) {
      setStep('upload')
      return
    }

    setTransactions(allTransactions)
    setStep('review')
  }

  const updateTransaction = (id, patch) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  const removeTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const handleImport = () => {
    const deltas = computeMonthlyDeltas(transactions)
    applyImportedMonths(deltas)
    setImportedMonths(Object.keys(deltas).sort())
    setStep('done')
  }

  const startOver = () => {
    setFiles([])
    setFileErrors([])
    setTransactions([])
    setImportedMonths([])
    setStep('upload')
  }

  const totals = useMemo(() => {
    const included = transactions.filter((t) => t.type !== 'exclude')
    return {
      count: included.length,
      income: included.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      expenses: included.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    }
  }, [transactions])

  return (
    <Modal
      title="Import Bank / Credit Card Statement"
      subtitle="Upload a PDF statement to auto-fill income and expenses"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <StepIndicator step={step} />

      {step === 'upload' && (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Statement Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatementType('credit')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    statementType === 'credit'
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Credit Card
                </button>
                <button
                  type="button"
                  onClick={() => setStatementType('bank')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    statementType === 'bank'
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Landmark className="h-4 w-4" />
                  Bank Account
                </button>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Statement Month</label>
              <input
                type="month"
                value={statementMonth}
                onChange={(e) => setStatementMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-1 text-[11px] text-slate-400">Used to resolve dates that don't include a year.</p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-500">Statement PDF(s)</label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-8 text-center hover:border-indigo-300 hover:bg-indigo-50/30">
              <FileUp className="h-6 w-6 text-slate-400" />
              <span className="text-sm font-medium text-slate-600">Click to select PDF statement(s)</span>
              <span className="text-xs text-slate-400">Text-based PDFs only — scanned images aren't supported</span>
              <input type="file" accept="application/pdf" multiple className="hidden" onChange={handleFileChange} />
            </label>

            {files.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {files.map((f) => (
                  <li key={f.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="flex items-center gap-2 truncate text-slate-600">
                      <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate">{f.name}</span>
                    </span>
                    <button onClick={() => removeFile(f.name)} className="text-slate-300 hover:text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {fileErrors.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              {fileErrors.map((err, i) => (
                <p key={i} className="flex items-start gap-2 text-xs text-amber-700">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {err}
                </p>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleParse}
              disabled={files.length === 0}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              Parse Statement{files.length > 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}

      {step === 'parsing' && (
        <div className="mt-10 flex flex-col items-center gap-3 py-10">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          <p className="text-sm font-medium text-slate-500">Reading statement text and detecting transactions…</p>
        </div>
      )}

      {step === 'review' && (
        <div className="mt-5 space-y-4">
          {fileErrors.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              {fileErrors.map((err, i) => (
                <p key={i} className="text-xs text-amber-700">{err}</p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <SummaryTile label="Transactions" value={totals.count} />
            <SummaryTile label="Income to add" value={formatCurrency(totals.income)} tone="positive" />
            <SummaryTile label="Expenses to add" value={formatCurrency(totals.expenses)} tone="negative" />
          </div>

          <p className="text-xs text-slate-400">
            Review each transaction below — adjust type/category or remove rows before importing. Amounts add on
            top of any existing data for that month.
          </p>

          <div className="max-h-[46vh] space-y-4 overflow-y-auto pr-1">
            {monthGroups.map((group) => (
              <TransactionReviewTable
                key={group.month}
                monthGroup={group}
                onChange={updateTransaction}
                onRemove={removeTransaction}
              />
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              onClick={startOver}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
            >
              Start Over
            </button>
            <button
              onClick={handleImport}
              disabled={totals.count === 0}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              Import {totals.count} Transaction{totals.count === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="mt-6 flex flex-col items-center gap-3 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-base font-bold text-slate-900">Import complete</p>
          <p className="max-w-sm text-sm text-slate-500">
            Updated {importedMonths.length} month{importedMonths.length === 1 ? '' : 's'}:{' '}
            {importedMonths.map(formatMonthLabel).join(', ')}
          </p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={startOver}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
            >
              Import More
            </button>
            <button
              onClick={() => onDone?.(importedMonths)}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function StepIndicator({ step }) {
  const idx = STEPS.indexOf(step)
  const labels = ['Upload', 'Parse', 'Review', 'Done']
  return (
    <div className="flex items-center gap-2">
      {labels.map((label, i) => (
        <div key={label} className="flex flex-1 items-center gap-2">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
              i < idx ? 'bg-indigo-600 text-white' : i === idx ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-400'
            }`}
          >
            {i + 1}
          </div>
          <span className={`text-xs font-medium ${i <= idx ? 'text-slate-700' : 'text-slate-300'}`}>{label}</span>
          {i < labels.length - 1 && <div className={`h-px flex-1 ${i < idx ? 'bg-indigo-300' : 'bg-slate-100'}`} />}
        </div>
      ))}
    </div>
  )
}

function SummaryTile({ label, value, tone }) {
  const toneClass = tone === 'positive' ? 'text-emerald-600' : tone === 'negative' ? 'text-rose-600' : 'text-slate-900'
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[11px] font-semibold text-slate-400">{label}</p>
      <p className={`text-lg font-extrabold ${toneClass}`}>{value}</p>
    </div>
  )
}
