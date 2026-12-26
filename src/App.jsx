import React, { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { api, setToken } from './api/client';
import Sidebar from './components/Sidebar';
import DailyReviewModal from './components/DailyReviewModal';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import GoalsPage from './pages/GoalsPage';
import HabitsPage from './pages/HabitsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [auth, setAuth] = useState({ loading: true, passwordRequired: false, authenticated: false });
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const checkAuth = () => {
    api('/api/auth/status')
      .then((res) => setAuth({ loading: false, ...res }))
      .catch(() => setAuth({ loading: false, passwordRequired: false, authenticated: false, offline: true }));
  };

  useEffect(() => { checkAuth(); }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setToken(res.token);
      setPassword('');
      checkAuth();
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setToken('');
    checkAuth();
  };

  if (auth.loading) {
    return <div className="auth-screen"><div className="page-subtitle">Loading 2027 Progress Tracker...</div></div>;
  }

  if (auth.offline) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <h1 className="page-title" style={{ marginBottom: 8 }}>Backend Offline</h1>
          <p className="page-subtitle" style={{ marginBottom: 16 }}>
            Start the Spring Boot backend on port 8080 and click Retry.
          </p>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={checkAuth}>Retry Connection</button>
        </div>
      </div>
    );
  }

  if (auth.passwordRequired && !auth.authenticated) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div className="brand-icon">27</div>
            <div>
              <div className="brand-title">2027 Progress Tracker</div>
              <div className="brand-sub">Personal Workspace</div>
            </div>
          </div>
          <form className="form-stack" onSubmit={handleLogin}>
            <div className="field">
              <label>Access Password</label>
              <input
                className="input"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {authError && <div className="notice error">{authError}</div>}
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-icon" style={{ width: 28, height: 28, fontSize: '0.78rem' }}>27</div>
          <strong style={{ fontSize: '0.92rem' }}>2027 Progress</strong>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
          <Menu size={20} />
        </button>
      </div>

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        passwordRequired={auth.passwordRequired}
        onLogout={handleLogout}
      />

      <main className="main-content">
        {activePage === 'dashboard' && (
          <DashboardPage
            onNavigate={setActivePage}
            onOpenReview={() => setReviewOpen(true)}
            refreshKey={refreshKey}
          />
        )}
        {activePage === 'tasks' && <TasksPage onOpenReview={() => setReviewOpen(true)} />}
        {activePage === 'goals' && <GoalsPage />}
        {activePage === 'habits' && <HabitsPage />}
        {activePage === 'reports' && <ReportsPage />}
        {activePage === 'settings' && <SettingsPage />}
      </main>

      <DailyReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
