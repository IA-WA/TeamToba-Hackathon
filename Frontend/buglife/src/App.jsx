import { useState } from 'react'
import { DashboardShell } from './components/dashboard/DashboardShell'
import { DASHBOARD_VIEW_IDS } from './constants/appConstants'
import { useAuthToken } from './hooks/useAuthToken'
import { AiQueryPage } from './pages/AiQueryPage'
import { ForecastingPage } from './pages/ForecastingPage'
import { HistoricalAnalysisPage } from './pages/HistoricalAnalysisPage'
import { LoginPage } from './pages/LoginPage'
import { OverviewPage } from './pages/OverviewPage'
import './App.css'

function App() {
  const [activeDashboardView, setActiveDashboardView] = useState(
    DASHBOARD_VIEW_IDS.OVERVIEW,
  )
  const { authToken, handleLoginSuccess, handleSignOut } = useAuthToken({
    resetDashboardView: setActiveDashboardView,
  })

  if (!authToken) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <DashboardShell
      activeDashboardView={activeDashboardView}
      onNavigateDashboard={setActiveDashboardView}
      onSignOut={handleSignOut}
    >
      <ActiveDashboardPage
        activeDashboardView={activeDashboardView}
        onNavigateDashboard={setActiveDashboardView}
      />
    </DashboardShell>
  )
}

function ActiveDashboardPage({ activeDashboardView, onNavigateDashboard }) {
  if (activeDashboardView === DASHBOARD_VIEW_IDS.FORECASTING) {
    return <ForecastingPage />
  }

  if (activeDashboardView === DASHBOARD_VIEW_IDS.HISTORICAL_ANALYSIS) {
    return <HistoricalAnalysisPage />
  }

  if (activeDashboardView === DASHBOARD_VIEW_IDS.AI_QUERY) {
    return <AiQueryPage />
  }

  return <OverviewPage onNavigateDashboard={onNavigateDashboard} />
}

export default App
