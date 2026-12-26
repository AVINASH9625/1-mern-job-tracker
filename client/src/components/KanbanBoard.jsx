import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, Clock, MapPin, Sparkles } from 'lucide-react';
import TiltCard from './TiltCard.jsx';
import {
  PIPELINE_STAGES,
  STAGE_COLORS,
  formatRelativeDays,
  formatShortDate,
  getCompanyInitials,
} from '../utils/formatters.js';

export default function KanbanBoard({ jobs, onMoveStatus, onSelectJob }) {
  const [draggedJobId, setDraggedJobId] = useState(null);
  const [dropTargetStage, setDropTargetStage] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const archivedJobs = jobs.filter((j) => j.status === 'Archived');

  const handleDrop = (stage) => {
    setDropTargetStage('');
    if (!draggedJobId) return;
    const job = jobs.find((j) => j.id === draggedJobId);
    setDraggedJobId(null);
    if (job && job.status !== stage) {
      onMoveStatus(job.id, stage);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="kanban-scroll">
        <div className="kanban-grid">
          {PIPELINE_STAGES.map((stage, stageIdx) => {
            const stageJobs = jobs.filter((j) => j.status === stage);
            return (
              <section
                key={stage}
                className={`kanban-column ${dropTargetStage === stage ? 'drop-active' : ''}`}
                aria-label={`${stage} stage`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dropTargetStage !== stage) setDropTargetStage(stage);
                }}
                onDragLeave={() => {
                  if (dropTargetStage === stage) setDropTargetStage('');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDrop(stage);
                }}
              >
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <span className="stage-dot" style={{ background: STAGE_COLORS[stage] }} />
                    <span>{stage}</span>
                  </div>
                  <span className="kanban-count">{stageJobs.length}</span>
                </div>

                {stageJobs.length === 0 ? (
                  <div
                    style={{
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 14,
                      padding: '26px 14px',
                      textAlign: 'center',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Drag a card here or add a role to {stage}
                  </div>
                ) : (
                  stageJobs.map((job) => {
                    const prevStage = stageIdx > 0 ? PIPELINE_STAGES[stageIdx - 1] : null;
                    const nextStage =
                      stageIdx < PIPELINE_STAGES.length - 1 ? PIPELINE_STAGES[stageIdx + 1] : null;

                    const isFollowUpDue =
                      job.followUpDate &&
                      !['Offer', 'Archived'].includes(job.status) &&
                      new Date(job.followUpDate).getTime() <= Date.now() + 2 * 24 * 60 * 60 * 1000;

                    return (
                      <TiltCard
                        key={job.id}
                        draggable
                        onDragStart={() => setDraggedJobId(job.id)}
                        onDragEnd={() => {
                          setDraggedJobId(null);
                          setDropTargetStage('');
                        }}
                        onClick={() => onSelectJob(job)}
                      >
                        <article className="job-card">
                          <div className="job-card-sheen" aria-hidden="true" />
                          <div className="job-card-head">
                            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', minWidth: 0 }}>
                              <div
                                className="company-badge"
                                style={{ background: STAGE_COLORS[job.status] || '#e85d2a' }}
                              >
                                {getCompanyInitials(job.company)}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div className="job-company">{job.company}</div>
                                <div className="job-role">{job.role}</div>
                              </div>
                            </div>
                            <span className={`priority-pill priority-${job.priority}`}>{job.priority}</span>
                          </div>

                          <div className="job-meta-row">
                            <span className="meta-tag">
                              <MapPin size={12} />
                              {job.workMode}
                            </span>
                            {job.compensation && (
                              <span className="meta-tag">
                                <Briefcase size={12} />
                                {job.compensation}
                              </span>
                            )}
                          </div>

                          <div className="match-bar-wrap">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)' }}>
                              <Sparkles size={12} style={{ color: '#059669' }} />
                              Resume fit
                            </span>
                            <span className="match-pill">{job.matchScore ?? 80}%</span>
                          </div>

                          <div className="progress-track" style={{ marginTop: -4, height: 5 }}>
                            <div
                              className="progress-fill"
                              style={{
                                width: `${job.matchScore ?? 80}%`,
                                background:
                                  (job.matchScore ?? 80) >= 75
                                    ? 'linear-gradient(90deg, #059669, #10b981)'
                                    : 'linear-gradient(90deg, #d97706, #f59e0b)',
                              }}
                            />
                          </div>

                          <div className="job-card-foot">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Clock size={12} />
                              {isFollowUpDue
                                ? `Follow up ${formatRelativeDays(job.followUpDate)}`
                                : `Applied ${formatShortDate(job.appliedDate)}`}
                            </span>

                            <div className="stage-steppers" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="step-mini-btn"
                                disabled={!prevStage}
                                title={prevStage ? `Move back to ${prevStage}` : 'First stage'}
                                onClick={() => prevStage && onMoveStatus(job.id, prevStage)}
                              >
                                <ArrowLeft size={12} />
                              </button>
                              <button
                                type="button"
                                className="step-mini-btn"
                                disabled={!nextStage}
                                title={nextStage ? `Advance to ${nextStage}` : 'Final stage'}
                                onClick={() => nextStage && onMoveStatus(job.id, nextStage)}
                              >
                                <ArrowRight size={12} />
                              </button>
                            </div>
                          </div>
                        </article>
                      </TiltCard>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      </div>

      {archivedJobs.length > 0 && (
        <div className="archived-strip">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Archived applications ({archivedJobs.length})
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: '0.8rem' }}
              onClick={() => setShowArchived((s) => !s)}
            >
              {showArchived ? 'Hide archived' : 'Show archived'}
            </button>
          </div>
          {showArchived && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              {archivedJobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onSelectJob(job)}
                >
                  <strong>{job.company}</strong> · {job.role}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
