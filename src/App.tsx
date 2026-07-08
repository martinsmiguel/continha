import { useNavigationStore } from './stores/navigation-store'
import { LauncherHome } from './features/launcher'
import { MainMenu } from './features/launcher'
import { ProfileSelect } from './features/profile'
import { SinglePlayer, MultiPlayer } from './features/quadro'
import { Settings } from './features/settings'
import { FinancialDashboard } from './features/dashboard'
import { ThemeProvider } from './components/theme-provider'
import { Toaster } from 'sonner'

/**
 * Main App — renders the correct view based on the current AppView state.
 * This replaces the React Router with a state machine, matching the
 * Next.js game-launcher navigation pattern.
 */
function AppContent() {
  const { currentView } = useNavigationStore()

  switch (currentView) {
    case 'main-menu':
      return <MainMenu />
    case 'single-player':
      return <SinglePlayer />
    case 'multi-player':
      return <MultiPlayer />
    case 'settings':
      return <Settings />
    case 'profile-select':
      return <ProfileSelect />
    case 'financial-dashboard':
      return <FinancialDashboard />
    case 'launcher-home':
    default:
      return <LauncherHome />
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
      <Toaster
        position="bottom-right"
        richColors
      />
    </ThemeProvider>
  )
}
