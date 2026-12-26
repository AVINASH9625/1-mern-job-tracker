import React from 'react';
import { CalendarClock, Flame, Sparkles, TrendingUp } from 'lucide-react';
import TiltCard from './TiltCard.jsx';
import { formatRelativeDays } from '../utils/formatters.js';

export default function KpiRibbon({ stats, onInspectJobId }) {
  const goalPct = stats
    ? Math.min(100, Math.round((stats.appliedThisWeek / Math.max(stats.weeklyGoal, 1)) * 100))
    : 0;

  const nextInterview = stats?.upcomingInterviews?.[0];
  const nextFollowUp = stats?.dueFollowUps?.[0];

  return (
    <section className="kpi-grid" aria-label="Career metrics">
      <TiltCard>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Weekly Momentum</span>
            <Flame size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <div className="kpi-value">
            {stats?.appliedThisWeek ?? 0} / {stats?.weeklyGoal ?? 6}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${goalPct}%` }} />
          </div>
          <div className="kpi-foot">
            {goalPct >= 100
              ? 'Goal hit this week — steady consistency wins.'
              : `${Math.max((stats?.weeklyGoal ?? 6) - (stats?.appliedThisWeek ?? 0), 0)} more thoughtful applications to hit weekly goal`}
          </div>
        </div>
      </TiltCard>

      <TiltCard>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Response Rate</span>
            <TrendingUp size={16} style={{ color: '#2563eb' }} />
          </div>
          <div className="kpi-value">{stats?.responseRate ?? 0}%</div>
          <div className="kpi-foot">
            {(stats?.statusCounts?.Screening ?? 0) +
              (stats?.statusCounts?.Interview ?? 0) +
              (stats?.statusCounts?.Offer ?? 0)}{' '}
            of {stats?.activeCount ?? 0} active applications progressed
          </div>
        </div>
      </TiltCard>

      <TiltCard>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Avg Resume Fit</span>
            <Sparkles size={16} style={{ color: '#059669' }} />
          </div>
          <div className="kpi-value">{stats?.avgMatchScore ?? 0}%</div>
          <div className="kpi-foot">Live overlap across your resume skills &amp; saved JDs</div>
        </div>
      </TiltCard>

      <TiltCard>
        <div
          className="kpi-card"
          style={{ cursor: nextInterview || nextFollowUp ? 'pointer' : 'default' }}
          onClick={() => {
            const target = nextInterview || nextFollowUp;
            if (target && onInspectJobId) onInspectJobId(target.id);
          }}
        >
          <div className="kpi-top">
            <span>{nextInterview ? 'Next Interview' : 'Follow-Up Radar'}</span>
            <CalendarClock size={16} style={{ color: '#d97706' }} />
          </div>
          <div className="kpi-value" style={{ fontSize: '1.22rem', paddingTop: 4 }}>
            {nextInterview
              ? `${nextInterview.company} · ${formatRelativeDays(nextInterview.interviewDate)}`
              : nextFollowUp
                ? `${nextFollowUp.company} · ${nextFollowUp.overdue ? 'Overdue' : 'Due soon'}`
                : 'All caught up'}
          </div>
          <div className="kpi-foot">
            {nextInterview
              ? nextInterview.role
              : nextFollowUp
                ? 'Click to draft a human follow-up note'
                : 'No pending interviews or overdue nudges'}
          </div>
        </div>
      </TiltCard>
    </section>
  );
}
