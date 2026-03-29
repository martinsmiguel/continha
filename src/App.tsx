import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Welcome, Profiles, Menu, Planners, WizardCreate, Dashboard, Invite, Settings } from './pages'

function App() {
  return (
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
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </Router>
  )
}

export default App
