import { useState } from 'react'
import { FinanceProvider } from './context/FinanceContext'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import MonthlyFinances from './pages/MonthlyFinances'
import Expenses from './pages/Expenses'
import SavingsGoals from './pages/SavingsGoals'
import Reports from './pages/Reports'
import ImportStatementModal from './components/import/ImportStatementModal'

const PAGES = {
  dashboard: Dashboard,
  finances: MonthlyFinances,
  expenses: Expenses,
  goals: SavingsGoals,
  reports: Reports,
}

function AppShell() {
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [financeFormOpen, setFinanceFormOpen] = useState(false)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const ActivePageComponent = PAGES[activePage] || Dashboard

  const handleAddClick = () => {
    setActivePage('finances')
    setFinanceFormOpen(true)
  }

  return (
    <div className="flex min-h-screen bg-[#f6f7fb]">
      <Sidebar activePage={activePage} onNavigate={setActivePage} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-1 flex-col lg:pl-0">
        <Header
          activePage={activePage}
          onMenuClick={() => setSidebarOpen(true)}
          onAddClick={handleAddClick}
          onImportClick={() => setImportModalOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activePage === 'finances' ? (
            <MonthlyFinances
              formOpen={financeFormOpen}
              setFormOpen={setFinanceFormOpen}
              onImportClick={() => setImportModalOpen(true)}
            />
          ) : (
            <ActivePageComponent />
          )}
        </main>
      </div>

      {importModalOpen && (
        <ImportStatementModal
          onClose={() => setImportModalOpen(false)}
          onDone={() => {
            setImportModalOpen(false)
            setActivePage('finances')
          }}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  )
}
