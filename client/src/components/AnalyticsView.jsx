import React from 'react';
import { Calendar, CheckCircle2, Mail, Sparkles } from 'lucide-react';
import SkillMatchOrb3D from './three/SkillMatchOrb3D.jsx';
import { PIPELINE_STAGES, STAGE_COLORS, formatRelativeDays, formatShortDate } from '../utils/formatters.js';

export default function AnalyticsView({ stats, jobs, theme, onInspectJobId }) {
  const maxDayCount = Math.max(1, ...(stats?.weeklySeries || []).map((d) => d.count));
  const totalJobs = Math.max(1, stats?.total || jobs.length || 1);

  return (
    <div className="analytics-grid">
      <section className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="panel-title">7-Day Application Cadence</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Rolling weekly momentum</span>
        </div>

        <div className="spark-bars">
          {(stats?.weeklySeries || []).map((item) => {
            const pct = Math.max(10, Math.round((item.count / maxDayCount) * 100));
            return (
              <div key={item.label} className="spark-col">
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  {item.count}
                </span>
                <div className="spark-bar" style={{ height: `${item.count === 0 ? 8 : pct}%`, opacity: item.count ? 1 : 0.25 }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.label}</span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 8 }}>
          <h3 style={{ fontSize: '0.92rem', margin: '0 0 10px' }}>Pipeline Stage Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PIPELINE_STAGES.map((stage) => {
              const count = stats?.statusCounts?.[stage] ?? 0;
              const pct = Math.round((count / totalJobs) * 100);
              return (
                <div key={stage} style={{ display: 'grid', gridTemplateColumns: '92px 1fr 44px', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{stage}</span>
                  <div className="progress-track" style={{ marginTop: 0, height: 8 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: STAGE_COLORS[stage] }}
                    />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', textAlign: 'right' }}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="panel-title">3D Skill Demand vs Your Resume</h2>
          <Sparkles size={17} style={{ color: 'var(--accent)' }} />
        </div>

        <SkillMatchOrb3D skills={stats?.topSkills || []} theme={theme} />

        <div className="skill-chip-cloud">
          {(stats?.topSkills || []).map((sk) => (
            <span key={sk.name} className={`skill-chip ${sk.owned ? 'owned' : 'missing'}`}>
              {sk.owned ? <CheckCircle2 size={13} /> : null}
              {sk.name} · {sk.count}
            </span>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Green nodes appear in your resume profile; amber nodes are skills requested by your target roles that you can learn or highlight next.
        </p>
      </section>

      <section className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={18} style={{ color: 'var(--accent)' }} />
          <h2 className="panel-title">Upcoming Interviews</h2>
        </div>
        {stats?.upcomingInterviews?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.upcomingInterviews.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nudge-strip"
                style={{ width: '100%', textAlign: 'left', border: '1px solid var(--border-subtle)' }}
                onClick={() => onInspectJobId(item.id)}
              >
                <div>
                  <strong>{item.company}</strong> — {item.role}
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {item.workMode} · {item.location}
                  </div>
                </div>
                <span className="brand-pill">
                  {formatShortDate(item.interviewDate)} ({formatRelativeDays(item.interviewDate)})
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
            No upcoming interviews scheduled yet. Add an interview date inside any card to track it here.
          </p>
        )}
      </section>

      <section className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Mail size={18} style={{ color: '#d97706' }} />
          <h2 className="panel-title">Human Follow-Up Nudges</h2>
        </div>
        {stats?.dueFollowUps?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.dueFollowUps.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nudge-strip"
                style={{ width: '100%', textAlign: 'left', border: '1px solid var(--border-subtle)' }}
                onClick={() => onInspectJobId(item.id)}
              >
                <div>
                  <strong>{item.company}</strong> — {item.role}
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {item.contactName ? `Contact: ${item.contactName}` : 'Click to generate personalized follow-up draft'}
                  </div>
                </div>
                <span className="priority-pill priority-High">
                  {item.overdue ? 'Overdue' : formatRelativeDays(item.followUpDate)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
            Every active application has a healthy follow-up rhythm.
          </p>
        )}
      </section>
    </div>
  );
}
