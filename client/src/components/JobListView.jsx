import React from 'react';
import { ExternalLink } from 'lucide-react';
import { ALL_STATUSES, STAGE_COLORS, formatShortDate } from '../utils/formatters.js';

export default function JobListView({ jobs, onMoveStatus, onSelectJob }) {
  if (!jobs.length) {
    return (
      <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          No matching roles found. Try clearing your filters or add a new application.
        </p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <table className="jobs-table">
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Stage</th>
            <th>Work Mode</th>
            <th>Compensation</th>
            <th>Resume Fit</th>
            <th>Applied</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} style={{ cursor: 'pointer' }} onClick={() => onSelectJob(job)}>
              <td>
                <div style={{ fontWeight: 700 }}>{job.company}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{job.role}</div>
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                <select
                  className="select"
                  value={job.status}
                  onChange={(e) => onMoveStatus(job.id, e.target.value)}
                  style={{
                    width: 'auto',
                    padding: '5px 10px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    borderColor: STAGE_COLORS[job.status],
                  }}
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <span>{job.workMode}</span>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{job.location}</div>
              </td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                {job.compensation || '—'}
              </td>
              <td>
                <span className="match-pill">{job.matchScore ?? 80}%</span>
              </td>
              <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                {formatShortDate(job.appliedDate)}
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                {job.jobUrl ? (
                  <a
                    href={job.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost"
                    title="Open job posting"
                  >
                    <ExternalLink size={15} />
                  </a>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
