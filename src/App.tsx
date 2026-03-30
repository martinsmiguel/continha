import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ErrorBoundary } from './components/ui'
import { Welcome, Profiles, Menu, Planners, WizardCreate, Dashboard, Invite, Settings, Transactions, NewTransaction, TransactionDetail, Members, Goals } from './pages'

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/planners" element={<Planners />} />
          <Route path="/wizard/create" element={<WizardCreate />} />
          <Route path="/invite" element={<Invite />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/transactions/new" element={<NewTransaction />} />
          <Route path="/transactions/:id" element={<TransactionDetail />} />
          <Route path="/members" element={<Members />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  )
}

export default App
