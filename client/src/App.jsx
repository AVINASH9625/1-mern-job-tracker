import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, CheckCircle2, Database, Search, SlidersHorizontal } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api/client.js';
import { ALL_STATUSES, getHumanGreeting } from './utils/formatters.js';
import AuthPortal from './components/AuthPortal.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import PipelineConstellation3D from './components/three/PipelineConstellation3D.jsx';
import KpiRibbon from './components/KpiRibbon.jsx';
import KanbanBoard from './components/KanbanBoard.jsx';
import JobListView from './components/JobListView.jsx';
import AnalyticsView from './components/AnalyticsView.jsx';
import JobDrawerModal from './components/JobDrawerModal.jsx';
import JobFormModal from './components/JobFormModal.jsx';
import ProfileModal from './components/ProfileModal.jsx';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('nextrole_theme') || 'daylight');
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);

  const [view, setView] = useState('board');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [toast, setToast] = useState('');

  const searchInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'midnight' ? 'midnight' : 'daylight');
    localStorage.setItem('nextrole_theme', theme);
  }, [theme]);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const loadWorkspace = useCallback(async () => {
    const [jobsRes, statsRes] = await Promise.all([api.listJobs(), api.getStats()]);
    setJobs(jobsRes.jobs || []);
    setStats(statsRes);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const healthRes = await api.health().catch(() => null);
        if (active && healthRes) setHealth(healthRes);

        const token = getStoredToken();
        if (!token) return;
        const meRes = await api.me();
        if (!active) return;
        setUser(meRes.user);
        await loadWorkspace();
      } catch {
        setStoredToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  // Keyboard shortcut `/` to focus search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleAuthSuccess = async (res) => {
    setStoredToken(res.token);
    setUser(res.user);
    const [, healthRes] = await Promise.all([
      loadWorkspace(),
      api.health().catch(() => null),
    ]);
    if (healthRes) setHealth(healthRes);
    showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`);
  };

  const handleLogin = async (creds) => {
    const res = await api.login(creds);
    await handleAuthSuccess(res);
  };

  const handleRegister = async (payload) => {
    const res = await api.register(payload);
    await handleAuthSuccess(res);
  };

  const handleDemoSignIn = async () => {
    const res = await api.demoSignIn();
    await handleAuthSuccess(res);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setJobs([]);
    setStats(null);
    setSelectedJobId(null);
  };

  const handleCreateJob = async (payload) => {
    const res = await api.createJob(payload);
    setJobs((prev) => [res.job, ...prev]);
    const statsRes = await api.getStats();
    setStats(statsRes);
    showToast(`Added ${res.job.company} to ${res.job.status}`);
  };

  const handleUpdateJob = async (id, payload) => {
    const res = await api.updateJob(id, payload);
    setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
    const statsRes = await api.getStats();
    setStats(statsRes);
    showToast(`Saved changes for ${res.job.company}`);
  };

  const handleMoveStatus = async (id, nextStatus) => {
    const target = jobs.find((j) => j.id === id);
    if (!target || target.status === nextStatus) return;

    // Optimistic update for responsive Kanban feel
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: nextStatus } : j)));
    try {
      const res = await api.updateJob(id, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
      const statsRes = await api.getStats();
      setStats(statsRes);
      showToast(`${target.company} → ${nextStatus}`);
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? target : j)));
      showToast(err.message || 'Could not update stage');
    }
  };

  const handleLogFollowUp = async (id) => {
    const res = await api.followUpJob(id);
    setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
    const statsRes = await api.getStats();
    setStats(statsRes);
    showToast(`Follow-up logged for ${res.job.company}`);
  };

  const handleDeleteJob = async (id) => {
    const target = jobs.find((j) => j.id === id);
    await api.deleteJob(id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setSelectedJobId(null);
    const statsRes = await api.getStats();
    setStats(statsRes);
    showToast(`Removed ${target?.company || 'application'}`);
  };

  const handleSaveProfile = async (payload) => {
    const res = await api.updateProfile(payload);
    setUser(res.user);
    await loadWorkspace();
    showToast('Resume profile updated — match scores recalculated');
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemoJobs();
    setJobs(res.jobs || []);
    const statsRes = await api.getStats();
    setStats(statsRes);
    setShowProfileModal(false);
    showToast('Demo workspace restored to 8 curated roles');
  };

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = jobs.filter((job) => {
      if (statusFilter && job.status !== statusFilter) return false;
      if (workModeFilter && job.workMode !== workModeFilter) return false;
      if (q) {
        const hay = `${job.company} ${job.role} ${job.location} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'match') {
      sorted.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    } else if (sortBy === 'company') {
      sorted.sort((a, b) => a.company.localeCompare(b.company));
    } else if (sortBy === 'applied') {
      sorted.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));
    }
    return sorted;
  }, [jobs, search, statusFilter, workModeFilter, sortBy]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) || null,
    [jobs, selectedJobId]
  );

  if (booting) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div className="panel-card" style={{ textAlign: 'center', padding: '28px 36px' }}>
          <div className="brand-title" style={{ justifyContent: 'center' }}>
            NextRole <span className="brand-pill">MERN 3D</span>
          </div>
          <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Connecting to MongoDB &amp; loading your career pipeline...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPortal
        theme={theme}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoSignIn={handleDemoSignIn}
      />
    );
  }

  const firstName = user.name?.split(' ')[0] || 'there';
  const dueFollowUp = stats?.dueFollowUps?.[0];

  return (
    <div className="app-shell">
      <HeaderBar
        user={user}
        view={view}
        onChangeView={setView}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'daylight' ? 'midnight' : 'daylight'))}
        onOpenNewJob={() => setShowNewJobModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        onLogout={handleLogout}
      />

      <main className="main-container">
        {/* Humanized Greeting + Live 3D Pipeline Stage */}
        <section className="cockpit-hero">
          <div className="greeting-card">
            <div>
              <span className="greeting-eyebrow">
                {user.location || 'Mumbai'} · {user.college ? 'Student Career Cockpit' : 'Career Cockpit'}
              </span>
              <h1 className="greeting-title">{getHumanGreeting(firstName)} — keep your momentum calm and focused.</h1>
              <p className="greeting-copy">
                {user.headline}. You have <strong>{stats?.activeCount ?? 0}</strong> active applications in flight
                {stats?.statusCounts?.Offer ? `, including ${stats.statusCounts.Offer} offer!` : '.'}
              </p>
            </div>

            {dueFollowUp ? (
              <div className="nudge-strip">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <BellRing size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <span>
                    <strong>{dueFollowUp.company}</strong> ({dueFollowUp.role}) is ready for a gentle follow-up.
                  </span>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 11px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                  onClick={() => setSelectedJobId(dueFollowUp.id)}
                >
                  Draft Note
                </button>
              </div>
            ) : (
              <div className="nudge-strip">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0 }} />
                  <span>Every active application is up to date — click any 3D token to review notes.</span>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 11px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                  onClick={() => setShowProfileModal(true)}
                >
                  Resume Skills
                </button>
              </div>
            )}
          </div>

          <PipelineConstellation3D
            jobs={filteredJobs}
            activeStatus={statusFilter}
            theme={theme}
            onSelectJob={(job) => setSelectedJobId(job.id)}
            onSelectStatus={(stage) => setStatusFilter(stage)}
          />
        </section>

        <KpiRibbon stats={stats} onInspectJobId={(id) => setSelectedJobId(id)} />

        {/* Filter & Search Toolbar */}
        <section className="toolbar" aria-label="Filter applications">
          <div className="search-box">
            <Search size={16} />
            <input
              ref={searchInputRef}
              className="input"
              placeholder="Search company, role, city, or skill... (press /)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <SlidersHorizontal size={15} style={{ color: 'var(--text-muted)' }} />
            <select
              className="select"
              aria-label="Filter by stage"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Stages</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="select"
              aria-label="Filter by work mode"
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
            >
              <option value="">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>

            <select
              className="select"
              aria-label="Sort applications"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recent">Sort: Recent</option>
              <option value="match">Sort: Resume Fit</option>
              <option value="applied">Sort: Applied Date</option>
              <option value="company">Sort: Company A–Z</option>
            </select>

            {(search || statusFilter || workModeFilter) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  setWorkModeFilter('');
                }}
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {view === 'board' && (
          <KanbanBoard
            jobs={filteredJobs}
            onMoveStatus={handleMoveStatus}
            onSelectJob={(job) => setSelectedJobId(job.id)}
          />
        )}

        {view === 'list' && (
          <JobListView
            jobs={filteredJobs}
            onMoveStatus={handleMoveStatus}
            onSelectJob={(job) => setSelectedJobId(job.id)}
          />
        )}

        {view === 'analytics' && (
          <AnalyticsView
            stats={stats}
            jobs={jobs}
            theme={theme}
            onInspectJobId={(id) => setSelectedJobId(id)}
          />
        )}
      </main>

      <footer className="footer-bar">
        <span>
          <strong>NextRole 3D</strong> — Crafted by Avinash Sahani · MERN Stack + JWT + Three.js
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Database size={14} />
          {health?.db?.label || 'MongoDB Connected'}
        </span>
      </footer>

      {selectedJob && (
        <JobDrawerModal
          job={selectedJob}
          user={user}
          onClose={() => setSelectedJobId(null)}
          onUpdateJob={handleUpdateJob}
          onLogFollowUp={handleLogFollowUp}
          onDeleteJob={handleDeleteJob}
        />
      )}

      {showNewJobModal && (
        <JobFormModal
          onClose={() => setShowNewJobModal(false)}
          onCreateJob={handleCreateJob}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfileModal(false)}
          onSaveProfile={handleSaveProfile}
          onResetDemo={handleResetDemo}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: '#10b981' }} />
          {toast}
        </div>
      )}
    </div>
  );
}
