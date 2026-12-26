import React from 'react';
import { BarChart3, Box, Kanban, List, LogOut, Moon, Plus, Sun, UserCheck } from 'lucide-react';
import { getCompanyInitials } from '../utils/formatters.js';

export default function HeaderBar({
  user,
  view,
  onChangeView,
  theme,
  onToggleTheme,
  onOpenNewJob,
  onOpenProfile,
  onLogout,
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-lockup">
          <div className="brand-cube" aria-hidden="true">
            <Box size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title">
              NextRole <span className="brand-pill">MERN 3D</span>
            </div>
            <div className="brand-sub">Career pipeline · JWT secured</div>
          </div>
        </div>

        <nav className="view-tabs" aria-label="Workspace views">
          <button
            type="button"
            className={`view-tab ${view === 'board' ? 'active' : ''}`}
            onClick={() => onChangeView('board')}
          >
            <Kanban size={15} />
            Board
          </button>
          <button
            type="button"
            className={`view-tab ${view === 'list' ? 'active' : ''}`}
            onClick={() => onChangeView('list')}
          >
            <List size={15} />
            Table
          </button>
          <button
            type="button"
            className={`view-tab ${view === 'analytics' ? 'active' : ''}`}
            onClick={() => onChangeView('analytics')}
          >
            <BarChart3 size={15} />
            Insights
          </button>
        </nav>

        <div className="topbar-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'daylight' ? 'Switch to Midnight Desk theme' : 'Switch to Warm Daylight Studio'}
            aria-label="Toggle color theme"
          >
            {theme === 'daylight' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <button type="button" className="btn btn-secondary" onClick={onOpenProfile}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                background: 'var(--accent)',
                color: '#fff',
                fontSize: '0.7rem',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
              }}
            >
              {getCompanyInitials(user?.name || 'AS')}
            </span>
            <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
            {user?.isDemo && <UserCheck size={14} style={{ color: '#059669' }} />}
          </button>

          <button type="button" className="btn btn-primary" onClick={onOpenNewJob}>
            <Plus size={16} />
            Add Role
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
