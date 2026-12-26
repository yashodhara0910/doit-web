import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  Flame,
  BarChart3,
  Settings,
  LogOut,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Daily Tasks', icon: CheckSquare },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'reports', label: 'Progress Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, open, onClose, passwordRequired, onLogout }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">27</div>
        <div style={{ flex: 1 }}>
          <div className="brand-title">2027 Progress</div>
          <div className="brand-sub">RNSIT • CSE ’29</div>
        </div>
        {open && (
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close menu">
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="nav-list" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-item ${activePage === id ? 'active' : ''}`}
            onClick={() => {
              onNavigate(id);
              onClose();
            }}
          >
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-meta">10:00 PM IST nightly review</div>
        {passwordRequired && (
          <button type="button" className="nav-item" onClick={onLogout}>
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
