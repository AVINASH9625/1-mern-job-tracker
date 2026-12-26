import React, { useState } from 'react';
import { RotateCcw, ShieldCheck, X } from 'lucide-react';

export default function ProfileModal({ user, onClose, onSaveProfile, onResetDemo }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    location: user?.location || '',
    phone: user?.phone || '',
    college: user?.college || '',
    graduationYear: user?.graduationYear || '',
    cgpa: user?.cgpa || '',
    weeklyGoal: user?.weeklyGoal || 6,
    skillsText: (user?.skills || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        name: form.name,
        headline: form.headline,
        location: form.location,
        phone: form.phone,
        college: form.college,
        graduationYear: form.graduationYear,
        cgpa: form.cgpa,
        weeklyGoal: Number(form.weeklyGoal) || 6,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: 0 }}>
              Resume Profile &amp; Matching Engine
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Skills listed here power real-time Resume Fit scores &amp; follow-up drafts.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close profile modal">
            <X size={18} />
          </button>
        </div>

        <div className="nudge-strip">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={16} style={{ color: '#059669' }} />
            Signed in as <strong>{user?.email}</strong>
          </span>
          {user?.isDemo && <span className="brand-pill">Resume Demo Profile</span>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-grid">
            <div className="field">
              <label>Full Name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Weekly Application Goal</label>
              <input
                type="number"
                min={1}
                max={35}
                className="input"
                value={form.weeklyGoal}
                onChange={(e) => setForm({ ...form, weeklyGoal: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Headline</label>
              <input
                className="input"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                className="input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>College / University</label>
              <input
                className="input"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Graduation</label>
              <input
                className="input"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              />
            </div>
            <div className="field">
              <label>CGPA</label>
              <input
                className="input"
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Your Resume Skills (comma-separated)</label>
              <textarea
                rows={3}
                className="textarea"
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {user?.isDemo ? (
              <button type="button" className="btn btn-secondary" onClick={onResetDemo}>
                <RotateCcw size={14} />
                Reset Demo Applications
              </button>
            ) : (
              <span />
            )}
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Updating...' : 'Save Resume Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
