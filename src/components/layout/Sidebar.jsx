import { useState } from 'react'
import { LayoutDashboard, Wallet, PieChart, Target, FileBarChart, TrendingUp, Trash2, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import { useFinance } from '../../context/FinanceContext'

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'finances', label: 'Monthly Finances', icon: Wallet },
  { key: 'expenses', label: 'Expenses', icon: PieChart },
  { key: 'goals', label: 'Savings Goals', icon: Target },
  { key: 'reports', label: 'Reports', icon: FileBarChart },
]

export default function Sidebar({ activePage, onNavigate, open, onClose }) {
  const { clearAllData } = useFinance()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center gap-2.5 px-6 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-200">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900">Wealthline</p>
            <p className="text-[11px] leading-tight text-slate-400">Personal Finance</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activePage === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavigate(item.key)
                  onClose?.()
                }}
                className={clsx(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                )}
              >
                <Icon className={clsx('h-4.5 w-4.5', active ? 'text-indigo-600' : 'text-slate-400')} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="mx-3 mb-5 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-600">All data stays local</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Your figures are stored only in this browser via localStorage. No account, no server.
          </p>
          <button
            onClick={() => setConfirmOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All Data
          </button>
        </div>
      </aside>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setConfirmOpen(false)} />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Clear all data?</h3>
            <p className="mt-1 text-sm text-slate-500">
              This removes every month of income/expenses and your savings goal from this browser. This can't be
              undone — use it when you're ready to load your own data via Import Statement.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllData()
                  setConfirmOpen(false)
                  onClose?.()
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Clear Data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
