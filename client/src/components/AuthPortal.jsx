import React, { useState } from 'react';
import { ArrowRight, Box, Eye, EyeOff, Lock, Sparkles, UserCheck } from 'lucide-react';
import PipelineConstellation3D from './three/PipelineConstellation3D.jsx';

const PREVIEW_JOBS = [
  { id: 'p1', company: 'CRED', role: 'Product Frontend', status: 'Wishlist', priority: 'High', matchScore: 80 },
  { id: 'p2', company: 'Zepto', role: 'Full Stack Trainee', status: 'Applied', priority: 'High', matchScore: 80 },
  { id: 'p3', company: 'Postman', role: 'API Student Intern', status: 'Applied', priority: 'Medium', matchScore: 100 },
  { id: 'p4', company: 'BrowserStack', role: 'Web Platform Intern', status: 'Screening', priority: 'High', matchScore: 100 },
  { id: 'p5', company: 'Razorpay', role: 'MERN Engineering', status: 'Interview', priority: 'High', matchScore: 83 },
  { id: 'p6', company: 'Fractal Analytics', role: 'Data Analyst Intern', status: 'Offer', priority: 'High', matchScore: 80 },
];

export default function AuthPortal({ onLogin, onRegister, onDemoSignIn, theme }) {
  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    headline: 'Full Stack Developer',
    location: 'Mumbai, India',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin({ email: form.email, password: form.password });
      } else {
        await onRegister(form);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      await onDemoSignIn();
    } catch (err) {
      setError(err.message || 'Could not launch demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div>
          <div className="brand-lockup">
            <div className="brand-cube" aria-hidden="true">
              <Box size={20} strokeWidth={2.2} />
            </div>
            <div>
              <div className="brand-title">
                NextRole <span className="brand-pill">MERN 3D</span>
              </div>
              <div className="brand-sub">Built by Avinash Sahani · Mumbai</div>
            </div>
          </div>

          <h1 className="auth-hero-title">
            Your job search shouldn&apos;t feel like a dusty spreadsheet.
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '52ch', fontSize: '0.96rem' }}>
            Explore your application pipeline in interactive 3D, track rounds on a tactile Kanban board,
            measure live resume skill fit, and craft thoughtful follow-ups — backed by MongoDB, Express, React &amp; JWT.
          </p>
        </div>

        <PipelineConstellation3D jobs={PREVIEW_JOBS} theme={theme} compact />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <span className="meta-tag">MongoDB + Mongoose</span>
          <span className="meta-tag">Express REST API</span>
          <span className="meta-tag">JWT + bcrypt Security</span>
          <span className="meta-tag">Three.js 3D Stage</span>
        </div>
      </section>

      <section className="auth-form-pane">
        <div className="auth-card">
          <div className="demo-callout">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.94rem' }}>
              <UserCheck size={17} style={{ color: 'var(--accent)' }} />
              Instant Recruiter / Resume Preview
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Sign in with one click as <strong>Avinash Sahani</strong> (B.E. CS, CGPA 8.5, Mumbai) with 8 seeded
              applications, real JWT session, and live MongoDB persistence.
            </p>
            <button type="button" className="btn btn-primary" onClick={handleDemo} disabled={loading}>
              <Sparkles size={16} />
              {loading ? 'Opening Workspace...' : 'Continue as Demo User (Avinash)'}
              <ArrowRight size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
            <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            or use your own account
            <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          </div>

          <div className="view-tabs" style={{ width: '100%' }}>
            <button
              type="button"
              className={`view-tab ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`view-tab ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'register' && (
              <div className="field">
                <label>Full Name</label>
                <input
                  className="input"
                  placeholder="e.g. Rohan Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="field">
              <label>Email Address</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{ paddingRight: 40 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                  }}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-grid">
                <div className="field">
                  <label>Target Role</label>
                  <input
                    className="input"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>City</label>
                  <input
                    className="input"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-secondary" disabled={loading} style={{ marginTop: 4 }}>
              <Lock size={15} />
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In with JWT' : 'Create Account'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
