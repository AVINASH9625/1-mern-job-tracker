import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Send, Sparkles, Trash2, X } from 'lucide-react';
import {
  ALL_STATUSES,
  PRIORITIES,
  STAGE_COLORS,
  buildFollowUpDraft,
  formatShortDate,
  toDateInputValue,
} from '../utils/formatters.js';

export default function JobDrawerModal({
  job,
  user,
  onClose,
  onUpdateJob,
  onLogFollowUp,
  onDeleteJob,
}) {
  const [form, setForm] = useState(null);
  const [skillsText, setSkillsText] = useState('');
  const [activityNote, setActivityNote] = useState('');
  const [channel, setChannel] = useState('email');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!job) return;
    setForm({
      company: job.company || '',
      role: job.role || '',
      status: job.status || 'Applied',
      workMode: job.workMode || 'Hybrid',
      location: job.location || '',
      jobType: job.jobType || 'Internship',
      compensation: job.compensation || '',
      priority: job.priority || 'Medium',
      appliedDate: toDateInputValue(job.appliedDate),
      followUpDate: toDateInputValue(job.followUpDate),
      interviewDate: toDateInputValue(job.interviewDate),
      jobUrl: job.jobUrl || '',
      contactName: job.contactName || '',
      contactEmail: job.contactEmail || '',
      source: job.source || 'LinkedIn',
      notes: job.notes || '',
    });
    setSkillsText((job.requiredSkills || []).join(', '));
    setActivityNote('');
    setConfirmDelete(false);
    setCopied(false);
  }, [job]);

  if (!job || !form) return null;

  const draftMessage = buildFollowUpDraft(job, user, channel);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedSkills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await onUpdateJob(job.id, {
        ...form,
        requiredSkills: parsedSkills,
        followUpDate: form.followUpDate || null,
        interviewDate: form.interviewDate || null,
        activityNote: activityNote.trim() || undefined,
      });
      setActivityNote('');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draftMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} aria-label="Application details">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <span
              className="brand-pill"
              style={{
                background: `${STAGE_COLORS[job.status]}20`,
                color: STAGE_COLORS[job.status],
              }}
            >
              {job.status} · {job.matchScore ?? 80}% Resume Fit
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '8px 0 2px' }}>
              {job.company}
            </h2>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{job.role}</div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        {/* Matched vs Missing skills */}
        <div className="panel-card" style={{ padding: 14, gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700 }}>
            <Sparkles size={15} style={{ color: 'var(--accent)' }} />
            Resume Skill Breakdown
          </div>
          <div className="skill-chip-cloud">
            {(job.matchedSkills || []).map((sk) => (
              <span key={`m-${sk}`} className="skill-chip owned">
                ✓ {sk}
              </span>
            ))}
            {(job.missingSkills || []).map((sk) => (
              <span key={`g-${sk}`} className="skill-chip missing">
                + Learn/Add: {sk}
              </span>
            ))}
            {!(job.requiredSkills || []).length && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Add required skills below to calculate live match percentage.
              </span>
            )}
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-grid">
            <div className="field">
              <label>Company</label>
              <input
                className="input"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Role Title</label>
              <input
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Pipeline Stage</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Work Mode</label>
              <select
                className="select"
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div className="field">
              <label>Compensation / Stipend</label>
              <input
                className="input"
                placeholder="e.g. ₹35,000 / mo"
                value={form.compensation}
                onChange={(e) => setForm({ ...form, compensation: e.target.value })}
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
              <label>Interview Date</label>
              <input
                type="date"
                className="input"
                value={form.interviewDate}
                onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Follow-Up Reminder</label>
              <input
                type="date"
                className="input"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Recruiter / Contact Name</label>
              <input
                className="input"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Required Skills (comma-separated)</label>
              <input
                className="input"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React.js, Node.js, MongoDB, REST APIs"
              />
            </div>
            <div className="field full">
              <label>Job Posting Link</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  value={form.jobUrl}
                  onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
                  placeholder="https://..."
                />
                {form.jobUrl && (
                  <a href={form.jobUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                    <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>
            <div className="field full">
              <label>Prep Notes &amp; Round Feedback</label>
              <textarea
                rows={3}
                className="textarea"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Add Timeline Log Entry (optional)</label>
              <input
                className="input"
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder="e.g. Sent GitHub portfolio demo to hiring manager"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            {!confirmDelete ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                Delete
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => onDeleteJob(job.id)}
                >
                  Confirm Delete
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Humanized Follow-Up Composer */}
        <div className="panel-card" style={{ padding: 14, gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: '0.88rem' }}>Follow-Up Message Draft</strong>
            <div className="view-tabs" style={{ padding: 2 }}>
              <button
                type="button"
                className={`view-tab ${channel === 'email' ? 'active' : ''}`}
                style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                onClick={() => setChannel('email')}
              >
                Email
              </button>
              <button
                type="button"
                className={`view-tab ${channel === 'linkedin' ? 'active' : ''}`}
                style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                onClick={() => setChannel('linkedin')}
              >
                LinkedIn DM
              </button>
            </div>
          </div>

          <textarea
            readOnly
            rows={channel === 'email' ? 7 : 4}
            className="textarea"
            value={draftMessage}
            style={{ fontSize: '0.8rem', lineHeight: 1.45 }}
          />

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={handleCopyDraft}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Draft'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onLogFollowUp(job.id)}
            >
              <Send size={14} />
              Mark Follow-Up Sent
            </button>
          </div>
        </div>

        {/* Activity Timeline */}
        <div>
          <h4 style={{ margin: '0 0 8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Activity Timeline
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {(job.activityLog || []).map((entry, idx) => (
              <div
                key={`${entry.date}-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.8rem',
                  padding: '7px 10px',
                  borderRadius: 10,
                  background: 'var(--bg-page)',
                }}
              >
                <span>{entry.label}</span>
                <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {formatShortDate(entry.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
