import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { PIPELINE_STAGES, PRIORITIES } from '../utils/formatters.js';

const QUICK_TEMPLATES = [
  {
    label: 'MERN Stack Intern',
    role: 'Full Stack Developer Intern (MERN)',
    requiredSkills: 'React.js, Node.js, Express.js, MongoDB, JWT, REST APIs',
    compensation: '₹35,000 / mo',
    workMode: 'Hybrid',
  },
  {
    label: 'Frontend React',
    role: 'Frontend React Developer Intern',
    requiredSkills: 'JavaScript, React.js, HTML5, CSS3, REST APIs, Git',
    compensation: '₹30,000 / mo',
    workMode: 'Remote',
  },
  {
    label: 'Data Analyst (Python/SQL)',
    role: 'Junior Data Analyst Intern',
    requiredSkills: 'Python, SQL, MySQL, Pandas, Excel',
    compensation: '₹28,000 / mo',
    workMode: 'Hybrid',
  },
];

export default function JobFormModal({ onClose, onCreateJob }) {
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Applied',
    workMode: 'Hybrid',
    location: 'Mumbai, Maharashtra',
    jobType: 'Internship',
    compensation: '₹35,000 / mo',
    priority: 'High',
    requiredSkills: 'React.js, Node.js, Express.js, MongoDB',
    contactName: '',
    jobUrl: '',
    source: 'LinkedIn',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const applyTemplate = (tpl) => {
    setForm((prev) => ({
      ...prev,
      role: tpl.role,
      requiredSkills: tpl.requiredSkills,
      compensation: tpl.compensation,
      workMode: tpl.workMode,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onCreateJob({
        ...form,
        requiredSkills: form.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: 0 }}>
              Add New Opportunity
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Log an application to watch it orbit in your 3D pipeline.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Sparkles size={13} /> Quick fill:
          </span>
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              className="stage-chip"
              onClick={() => applyTemplate(tpl)}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <div className="field">
              <label>Company *</label>
              <input
                className="input"
                placeholder="e.g. Swiggy, Flipkart, Atlassian"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="field">
              <label>Role Title *</label>
              <input
                className="input"
                placeholder="e.g. Full Stack Intern"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Stage</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {PIPELINE_STAGES.map((s) => (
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
              <label>Location</label>
              <input
                className="input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Compensation / Stipend</label>
              <input
                className="input"
                value={form.compensation}
                onChange={(e) => setForm({ ...form, compensation: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Recruiter / Contact Name</label>
              <input
                className="input"
                placeholder="Optional"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Required Skills (comma-separated for live Resume Fit score)</label>
              <input
                className="input"
                value={form.requiredSkills}
                onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Job URL</label>
              <input
                className="input"
                placeholder="https://careers.company.com/..."
                value={form.jobUrl}
                onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Personal Notes</label>
              <textarea
                rows={2}
                className="textarea"
                placeholder="Why this role fits, referral context, or prep focus..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving to MongoDB...' : 'Save Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
