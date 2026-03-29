import { GlassCard } from "./components/base"
import { GlassButton } from "./components/base"
import { GlassInput } from "./components/base"

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-4">Continha</h1>
        <p className="text-white/80 mb-8">React migration in progress...</p>

        <div className="space-y-4">
          <GlassCard padding="lg">
            <h2 className="text-xl font-semibold text-white mb-4">Liquid Glass Design System</h2>
            <p className="text-white/70 mb-4">Testing custom components with Tailwind CSS</p>
            
            <div className="space-y-4">
              <GlassInput placeholder="Enter your name..." />
              <GlassButton>Click me</GlassButton>
            </div>
          </GlassCard>

          <GlassCard padding="md" variant="hover">
            <h3 className="text-lg font-semibold text-white mb-2">Hover Effect</h3>
            <p className="text-white/70">This card has a hover effect</p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

export default App
