import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ActiveJourneyPage from './pages/ActiveJourneyPage';
import TrustedContactPage from './pages/TrustedContactPage';
import CommunityMapPage from './pages/CommunityMapPage';
import SecurityDashboardPage from './pages/SecurityDashboardPage';
import PrivacySettingsPage from './pages/PrivacySettingsPage';
import SafetyCheckModal from './components/SafetyCheckModal';
import { useJourney } from './hooks/useJourney';

export default function App() {
  const {
    journey,
    riskFactors,
    showSafetyCheck,
    isAssessing,
    startJourney,
    confirmSafe,
    requestHelp,
    triggerEmergency,
    endJourney,
    updateEnvironment,
    simulateRouteDeviation,
    simulateProlongedStop,
    simulateOverdue,
    triggerSafetyCheck,
    simulateNoResponse,
    simulateCritical,
    simulateSafeResponse,
    resetDemo,
    runFullEmergencyDemo,
  } = useJourney();

  const isActiveJourney = journey && journey.status !== 'NOT_STARTED';

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', background: 'var(--surface-0)' }}>
        <Header />

        <main>
          <Routes>
            <Route
              path="/"
              element={
                isActiveJourney ? (
                  <ActiveJourneyPage
                    journey={journey}
                    riskFactors={riskFactors}
                    onConfirmSafe={confirmSafe}
                    onTriggerEmergency={triggerEmergency}
                    onEndJourney={endJourney}
                    onSimulateRouteDeviation={simulateRouteDeviation}
                    onSimulateProlongedStop={simulateProlongedStop}
                    onSimulateOverdue={simulateOverdue}
                    onTriggerSafetyCheck={triggerSafetyCheck}
                    onSimulateNoResponse={simulateNoResponse}
                    onSimulateCritical={simulateCritical}
                    onSimulateSafeResponse={simulateSafeResponse}
                    isAssessing={isAssessing}
                    onUpdateEnvironment={updateEnvironment}
                    onReset={resetDemo}
                  />
                ) : (
                  <HomePage onStartJourney={startJourney} onRunFullDemo={runFullEmergencyDemo} />
                )
              }
            />
            <Route path="/trusted-contact" element={<TrustedContactPage />} />
            <Route path="/community" element={<CommunityMapPage />} />
            <Route path="/security" element={<SecurityDashboardPage />} />
            <Route path="/privacy" element={<PrivacySettingsPage />} />
          </Routes>
        </main>

        {showSafetyCheck && (
          <SafetyCheckModal
            onConfirmSafe={confirmSafe}
            onNeedHelp={requestHelp}
          />
        )}
      </div>
    </BrowserRouter>
  );
}
