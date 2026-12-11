import React, { useState, useEffect, useCallback } from 'react';
import { Alert, Snackbar, ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme/theme';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ProfilesPage from './pages/ProfilesPage';
import ScenariosPage from './pages/ScenariosPage';
import SimulationPage from './pages/SimulationPage';
import ButterflyPage from './pages/ButterflyPage';
import ComparePage from './pages/ComparePage';
import AnalyticsPage from './pages/AnalyticsPage';
import HistoryPage from './pages/HistoryPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import { echoApi } from './api/client';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [engineOnline, setEngineOnline] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [simProfileId, setSimProfileId] = useState(null);
  const [simScenarioId, setSimScenarioId] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

  const notify = useCallback((message, severity = 'info') => {
    setToast({ open: true, message, severity });
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [health, dash, prof, scen, hist] = await Promise.all([
        echoApi.health(),
        echoApi.getDashboard(),
        echoApi.getProfiles(),
        echoApi.getScenarios(),
        echoApi.getHistory(),
      ]);
      setEngineOnline(health.status === 'ok');
      setDashboard(dash);
      setProfiles(prof.profiles || []);
      setScenarios(scen.scenarios || []);
      setHistory(hist.history || []);
      setError('');
    } catch (err) {
      setEngineOnline(false);
      setError('Cannot connect to C++17 Crow API Server (http://127.0.0.1:18080). Start build/echo_api.exe first.');
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleSelectProfileForSim = (pid) => {
    setSimProfileId(pid);
    setActivePage('simulate');
  };

  const handleRunScenario = (sid) => {
    setSimScenarioId(sid);
    setActivePage('simulate');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage dashboard={dashboard} onNavigate={setActivePage} error={error} />;
      case 'profiles':
        return (
          <ProfilesPage
            profiles={profiles}
            history={history}
            onRefresh={refreshAll}
            onSelectForSim={handleSelectProfileForSim}
            onNotify={notify}
          />
        );
      case 'scenarios':
        return (
          <ScenariosPage
            scenarios={scenarios}
            onRefresh={refreshAll}
            onRunScenario={handleRunScenario}
            onNotify={notify}
          />
        );
      case 'simulate':
        return (
          <SimulationPage
            profiles={profiles}
            scenarios={scenarios}
            initialProfileId={simProfileId}
            initialScenarioId={simScenarioId}
            onRefresh={refreshAll}
            onNavigate={setActivePage}
            onNotify={notify}
          />
        );
      case 'butterfly':
        return (
          <ButterflyPage
            profiles={profiles}
            scenarios={scenarios}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        );
      case 'compare':
        return (
          <ComparePage
            profiles={profiles}
            scenarios={scenarios}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        );
      case 'analytics':
        return <AnalyticsPage profiles={profiles} onNotify={notify} />;
      case 'history':
        return <HistoryPage history={history} onRefresh={refreshAll} onNotify={notify} />;
      case 'reports':
        return <ReportsPage onNotify={notify} />;
      case 'settings':
        return <SettingsPage onRefresh={refreshAll} onNotify={notify} />;
      default:
        return <DashboardPage dashboard={dashboard} onNavigate={setActivePage} error={error} />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Layout activePage={activePage} onNavigate={setActivePage} engineOnline={engineOnline}>
        {renderPage()}
      </Layout>
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((t) => ({ ...t, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
