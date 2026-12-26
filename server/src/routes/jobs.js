import { Router } from 'express';
import mongoose from 'mongoose';
import Job, { JOB_STATUSES, WORK_MODES, JOB_TYPES, PRIORITIES } from '../models/Job.js';
import { protect } from '../middleware/auth.js';
import { escapeRegex, pickAllowedFields, sanitizeStringArray } from '../utils/sanitize.js';
import { resetDemoJobsForUser } from '../seed/seedDemo.js';

const router = Router();

const ACCENT_BY_STATUS = {
  Wishlist: '#7C3AED',
  Applied: '#2563EB',
  Screening: '#D97706',
  Interview: '#E85D2A',
  Offer: '#059669',
  Archived: '#64748B',
};

function normalizeSkillToken(skill) {
  return String(skill).toLowerCase().replace(/[^a-z0-9+#]/g, '');
}

function computeResumeMatch(userSkills = [], requiredSkills = []) {
  if (!requiredSkills.length) {
    return { score: 82, matchedSkills: [], missingSkills: [] };
  }
  const normalizedUser = userSkills.map((s) => ({ raw: s, norm: normalizeSkillToken(s) }));
  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of requiredSkills) {
    const reqNorm = normalizeSkillToken(reqSkill);
    const hit = normalizedUser.some(
      (u) => u.norm === reqNorm || (reqNorm.length >= 3 && (u.norm.includes(reqNorm) || reqNorm.includes(u.norm)))
    );
    if (hit) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const score = Math.round((matchedSkills.length / requiredSkills.length) * 100);
  return { score, matchedSkills, missingSkills };
}

function enrichJob(jobDoc, userSkills) {
  const plain = jobDoc.toObject ? jobDoc.toObject() : jobDoc;
  const match = computeResumeMatch(userSkills, plain.requiredSkills || []);
  return {
    ...plain,
    id: plain._id.toString(),
    matchScore: match.score,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
  };
}

function parseOptionalDate(val) {
  if (val === null || val === '') return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { status, workMode, priority, search, sort = 'recent' } = req.query;
    const filter = { user: req.user._id };

    if (typeof status === 'string' && JOB_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (typeof workMode === 'string' && WORK_MODES.includes(workMode)) {
      filter.workMode = workMode;
    }
    if (typeof priority === 'string' && PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }
    if (typeof search === 'string' && search.trim()) {
      const safeRx = new RegExp(escapeRegex(search.trim().slice(0, 80)), 'i');
      filter.$or = [
        { company: safeRx },
        { role: safeRx },
        { location: safeRx },
        { requiredSkills: safeRx },
        { notes: safeRx },
      ];
    }

    const sortSpec =
      sort === 'applied'
        ? { appliedDate: -1, createdAt: -1 }
        : sort === 'company'
          ? { company: 1 }
          : { order: 1, updatedAt: -1 };

    const jobs = await Job.find(filter).sort(sortSpec);
    const enriched = jobs.map((j) => enrichJob(j, req.user.skills));

    if (sort === 'match') {
      enriched.sort((a, b) => b.matchScore - a.matchScore);
    }

    return res.json({ jobs: enriched });
  } catch (err) {
    return next(err);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const jobs = await Job.find({ user: req.user._id });
    const statusCounts = Object.fromEntries(JOB_STATUSES.map((s) => [s, 0]));
    const skillFrequency = new Map();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    let appliedThisWeek = 0;
    let totalMatch = 0;
    const dueFollowUps = [];
    const upcomingInterviews = [];

    for (const job of jobs) {
      statusCounts[job.status] = (statusCounts[job.status] || 0) + 1;
      const match = computeResumeMatch(req.user.skills, job.requiredSkills || []);
      totalMatch += match.score;

      for (const sk of job.requiredSkills || []) {
        skillFrequency.set(sk, (skillFrequency.get(sk) || 0) + 1);
      }

      if (job.status !== 'Wishlist' && job.status !== 'Archived' && job.appliedDate >= sevenDaysAgo) {
        appliedThisWeek += 1;
      }

      if (job.followUpDate && job.status !== 'Offer' && job.status !== 'Archived') {
        const diffDays = Math.ceil((job.followUpDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 3) {
          dueFollowUps.push({
            id: job._id.toString(),
            company: job.company,
            role: job.role,
            followUpDate: job.followUpDate,
            overdue: diffDays < 0,
            daysDelta: diffDays,
            contactName: job.contactName,
            contactEmail: job.contactEmail,
          });
        }
      }

      if (job.interviewDate && job.interviewDate >= new Date(now.getTime() - 12 * 60 * 60 * 1000)) {
        upcomingInterviews.push({
          id: job._id.toString(),
          company: job.company,
          role: job.role,
          interviewDate: job.interviewDate,
          workMode: job.workMode,
          location: job.location,
        });
      }
    }

    upcomingInterviews.sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));
    dueFollowUps.sort((a, b) => a.daysDelta - b.daysDelta);

    const activeCount = jobs.filter((j) => !['Wishlist', 'Archived'].includes(j.status)).length;
    const responseCount = statusCounts.Screening + statusCounts.Interview + statusCounts.Offer;
    const responseRate = activeCount > 0 ? Math.round((responseCount / activeCount) * 100) : 0;
    const avgMatchScore = jobs.length > 0 ? Math.round(totalMatch / jobs.length) : 0;

    // 7-day rolling application sparkline
    const weeklySeries = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      const label = dayStart.toLocaleDateString('en-IN', { weekday: 'short' });
      const count = jobs.filter(
        (j) => j.appliedDate && j.appliedDate >= dayStart && j.appliedDate < dayEnd && j.status !== 'Wishlist'
      ).length;
      weeklySeries.push({ label, count });
    }

    const topSkills = Array.from(skillFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({
        name,
        count,
        owned: computeResumeMatch(req.user.skills, [name]).score === 100,
      }));

    return res.json({
      total: jobs.length,
      activeCount,
      appliedThisWeek,
      weeklyGoal: req.user.weeklyGoal || 6,
      responseRate,
      avgMatchScore,
      statusCounts,
      weeklySeries,
      topSkills,
      dueFollowUps: dueFollowUps.slice(0, 4),
      upcomingInterviews: upcomingInterviews.slice(0, 4),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, [
      'company',
      'role',
      'status',
      'workMode',
      'location',
      'jobType',
      'compensation',
      'priority',
      'requiredSkills',
      'appliedDate',
      'followUpDate',
      'interviewDate',
      'jobUrl',
      'contactName',
      'contactEmail',
      'source',
      'notes',
    ]);

    const company = typeof payload.company === 'string' ? payload.company.trim() : '';
    const role = typeof payload.role === 'string' ? payload.role.trim() : '';
    if (!company || !role) {
      return res.status(400).json({ message: 'Company name and role title are required.' });
    }

    const status = JOB_STATUSES.includes(payload.status) ? payload.status : 'Applied';
    const workMode = WORK_MODES.includes(payload.workMode) ? payload.workMode : 'Hybrid';
    const jobType = JOB_TYPES.includes(payload.jobType) ? payload.jobType : 'Internship';
    const priority = PRIORITIES.includes(payload.priority) ? payload.priority : 'Medium';

    const appliedDate = parseOptionalDate(payload.appliedDate) || new Date();
    let followUpDate = parseOptionalDate(payload.followUpDate);
    if (followUpDate === undefined) {
      followUpDate = status === 'Applied'
        ? new Date(appliedDate.getTime() + 6 * 24 * 60 * 60 * 1000)
        : null;
    }

    const interviewDate = parseOptionalDate(payload.interviewDate) ?? null;

    const job = await Job.create({
      user: req.user._id,
      company: company.slice(0, 100),
      role: role.slice(0, 120),
      status,
      workMode,
      location: typeof payload.location === 'string' && payload.location.trim()
        ? payload.location.trim().slice(0, 100)
        : 'Mumbai, India',
      jobType,
      compensation: typeof payload.compensation === 'string' ? payload.compensation.trim().slice(0, 60) : '',
      priority,
      requiredSkills: sanitizeStringArray(payload.requiredSkills, 15, 36),
      appliedDate,
      followUpDate,
      interviewDate,
      jobUrl: typeof payload.jobUrl === 'string' ? payload.jobUrl.trim().slice(0, 500) : '',
      contactName: typeof payload.contactName === 'string' ? payload.contactName.trim().slice(0, 80) : '',
      contactEmail: typeof payload.contactEmail === 'string' ? payload.contactEmail.trim().slice(0, 120) : '',
      source: typeof payload.source === 'string' && payload.source.trim()
        ? payload.source.trim().slice(0, 60)
        : 'LinkedIn',
      notes: typeof payload.notes === 'string' ? payload.notes.trim().slice(0, 3000) : '',
      accentColor: ACCENT_BY_STATUS[status] || '#E85D2A',
      activityLog: [
        {
          label: `Added to ${status} stage`,
          kind: 'created',
          date: new Date(),
        },
      ],
    });

    return res.status(201).json({ job: enrichJob(job, req.user.skills) });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job identifier.' });
    }

    const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const payload = pickAllowedFields(req.body, [
      'company',
      'role',
      'status',
      'workMode',
      'location',
      'jobType',
      'compensation',
      'priority',
      'requiredSkills',
      'appliedDate',
      'followUpDate',
      'interviewDate',
      'jobUrl',
      'contactName',
      'contactEmail',
      'source',
      'notes',
      'order',
      'activityNote',
    ]);

    const prevStatus = job.status;

    if (typeof payload.company === 'string' && payload.company.trim()) {
      job.company = payload.company.trim().slice(0, 100);
    }
    if (typeof payload.role === 'string' && payload.role.trim()) {
      job.role = payload.role.trim().slice(0, 120);
    }
    if (JOB_STATUSES.includes(payload.status)) {
      job.status = payload.status;
      job.accentColor = ACCENT_BY_STATUS[payload.status] || job.accentColor;
    }
    if (WORK_MODES.includes(payload.workMode)) job.workMode = payload.workMode;
    if (JOB_TYPES.includes(payload.jobType)) job.jobType = payload.jobType;
    if (PRIORITIES.includes(payload.priority)) job.priority = payload.priority;
    if (typeof payload.location === 'string') job.location = payload.location.trim().slice(0, 100);
    if (typeof payload.compensation === 'string') job.compensation = payload.compensation.trim().slice(0, 60);
    if (Array.isArray(payload.requiredSkills)) {
      job.requiredSkills = sanitizeStringArray(payload.requiredSkills, 15, 36);
    }
    if (payload.appliedDate !== undefined) {
      const parsed = parseOptionalDate(payload.appliedDate);
      if (parsed !== undefined) job.appliedDate = parsed || job.appliedDate;
    }
    if (payload.followUpDate !== undefined) {
      const parsed = parseOptionalDate(payload.followUpDate);
      if (parsed !== undefined) job.followUpDate = parsed;
    }
    if (payload.interviewDate !== undefined) {
      const parsed = parseOptionalDate(payload.interviewDate);
      if (parsed !== undefined) job.interviewDate = parsed;
    }
    if (typeof payload.jobUrl === 'string') job.jobUrl = payload.jobUrl.trim().slice(0, 500);
    if (typeof payload.contactName === 'string') job.contactName = payload.contactName.trim().slice(0, 80);
    if (typeof payload.contactEmail === 'string') job.contactEmail = payload.contactEmail.trim().slice(0, 120);
    if (typeof payload.source === 'string') job.source = payload.source.trim().slice(0, 60);
    if (typeof payload.notes === 'string') job.notes = payload.notes.trim().slice(0, 3000);
    if (typeof payload.order === 'number' && Number.isFinite(payload.order)) job.order = payload.order;

    if (job.status !== prevStatus) {
      job.activityLog.unshift({
        label: `Moved from ${prevStatus} → ${job.status}`,
        kind: 'status',
        date: new Date(),
      });
    }

    if (typeof payload.activityNote === 'string' && payload.activityNote.trim()) {
      job.activityLog.unshift({
        label: payload.activityNote.trim().slice(0, 180),
        kind: 'note',
        date: new Date(),
      });
    }

    job.activityLog = job.activityLog.slice(0, 20);
    await job.save();
    return res.json({ job: enrichJob(job, req.user.skills) });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/follow-up', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job identifier.' });
    }
    const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const nextFollowUp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    job.followUpDate = nextFollowUp;
    job.activityLog.unshift({
      label: job.contactName
        ? `Sent polite follow-up to ${job.contactName}`
        : 'Sent application follow-up note',
      kind: 'followup',
      date: new Date(),
    });
    job.activityLog = job.activityLog.slice(0, 20);
    await job.save();

    return res.json({ job: enrichJob(job, req.user.skills) });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job identifier.' });
    }
    const deleted = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-demo', async (req, res, next) => {
  try {
    if (!req.user.isDemo) {
      return res.status(403).json({ message: 'Demo reset is only available on the demo workspace.' });
    }
    await resetDemoJobsForUser(req.user._id);
    const jobs = await Job.find({ user: req.user._id }).sort({ order: 1, updatedAt: -1 });
    return res.json({ jobs: jobs.map((j) => enrichJob(j, req.user.skills)) });
  } catch (err) {
    return next(err);
  }
});

export default router;
