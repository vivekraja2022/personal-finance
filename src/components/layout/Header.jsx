import { Menu, Plus, FileUp } from 'lucide-react'

const TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Your financial snapshot at a glance' },
  finances: { title: 'Monthly Finances', subtitle: 'Add, edit and review monthly income & expenses' },
  expenses: { title: 'Expenses', subtitle: 'Breakdown of spending by category' },
  goals: { title: 'Savings Goals', subtitle: 'Track progress toward your target' },
  reports: { title: 'Reports', subtitle: 'Trends, breakdowns and exports' },
}

export default function Header({ activePage, onMenuClick, onAddClick, onImportClick }) {
  const meta = TITLES[activePage] || TITLES.dashboard
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{meta.title}</h1>
          <p className="hidden text-sm text-slate-400 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onImportClick}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:px-4"
        >
          <FileUp className="h-4 w-4" />
          <span className="hidden sm:inline">Import Statement</span>
        </button>
        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 sm:px-4"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Monthly Data</span>
        </button>
      </div>
    </header>
  )
}
