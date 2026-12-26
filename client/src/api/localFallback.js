/**
 * Browser-local persistence engine activated automatically ONLY when the app
 * is hosted on a static host (e.g. GitHub Pages / Netlify) with no Express API.
 * Mirrors the exact Express/MongoDB contract so every feature works 100%.
 */

const DB_KEY = 'nextrole_static_store_v1';
const SESSION_USER_KEY = 'nextrole_static_session_user_id';
const JOB_STATUSES = ['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Archived'];

const daysAgoIso = (n) => new Date(Date.now() - n * 86400000).toISOString();
const daysFromNowIso = (n) => new Date(Date.now() + n * 86400000).toISOString();

const DEMO_USER_SEED = {
  id: 'demo-avinash-01',
  name: 'Avinash Sahani',
  email: 'sahaniavinash96@gmail.com',
  passwordHash: 'demo-avinash-2026',
  headline: 'Aspiring Full Stack Developer & Data Analyst · 3rd Yr CS (CGPA 8.5)',
  location: 'Mumbai, Maharashtra',
  phone: '+91-7972322471',
  college: 'Pravin Rohidas Patil College of Engineering and Technology',
  graduationYear: 'Expected 2028',
  cgpa: '8.5',
  skills: [
    'JavaScript',
    'React.js',
    'Node.js',
    'Express.js',
    'MongoDB',
    'HTML5',
    'CSS3',
    'REST APIs',
    'Python',
    'SQL',
    'Firebase',
    'MySQL',
    'WordPress',
    'Git',
  ],
  targetRoles: ['Full Stack Developer Intern', 'MERN Stack Trainee', 'Junior Data Analyst Intern'],
  weeklyGoal: 6,
  isDemo: true,
};

function createDemoJobs(userId) {
  return [
    {
      id: 'job-1',
      user: userId,
      company: 'Razorpay',
      role: 'Full Stack Engineering Intern (MERN)',
      status: 'Interview',
      workMode: 'Hybrid',
      location: 'Bengaluru, Karnataka',
      jobType: 'Internship',
      compensation: '₹45,000 / mo',
      priority: 'High',
      requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'TypeScript'],
      appliedDate: daysAgoIso(9),
      followUpDate: daysFromNowIso(2),
      interviewDate: daysFromNowIso(2),
      jobUrl: 'https://razorpay.com/jobs/',
      contactName: 'Riya Deshmukh',
      contactEmail: 'riya.talent@razorpay-demo.in',
      source: 'Referral',
      notes: 'Round 1 DSA + REST API architecture cleared! Round 2 focuses on React state, JWT auth, and MongoDB indexing.',
      activityLog: [
        { label: 'Technical Round 2 scheduled in 2 days', kind: 'interview', date: daysAgoIso(1) },
        { label: 'Moved from Screening → Interview', kind: 'status', date: daysAgoIso(3) },
        { label: 'Submitted application via college alumni referral', kind: 'created', date: daysAgoIso(9) },
      ],
    },
    {
      id: 'job-2',
      user: userId,
      company: 'BrowserStack',
      role: 'Software Developer Intern — Web Platform',
      status: 'Screening',
      workMode: 'Hybrid',
      location: 'Mumbai, Maharashtra',
      jobType: 'Internship',
      compensation: '₹40,000 / mo',
      priority: 'High',
      requiredSkills: ['JavaScript', 'React.js', 'HTML5', 'CSS3', 'Node.js', 'Git'],
      appliedDate: daysAgoIso(6),
      followUpDate: daysFromNowIso(0),
      interviewDate: null,
      jobUrl: 'https://www.browserstack.com/careers',
      contactName: 'Karan Mehta',
      contactEmail: 'karan.m@browserstack-demo.com',
      source: 'LinkedIn',
      notes: 'Take-home UI + API responsiveness check submitted. Office is in Mumbai — zero relocation needed!',
      activityLog: [
        { label: 'Completed online coding assessment (94/100)', kind: 'note', date: daysAgoIso(2) },
        { label: 'Moved from Applied → Screening', kind: 'status', date: daysAgoIso(4) },
      ],
    },
    {
      id: 'job-3',
      user: userId,
      company: 'Fractal Analytics',
      role: 'Junior Data Analyst Intern (Python + SQL)',
      status: 'Offer',
      workMode: 'Hybrid',
      location: 'Mumbai, Maharashtra',
      jobType: 'Internship',
      compensation: '₹32,000 / mo',
      priority: 'High',
      requiredSkills: ['Python', 'SQL', 'MySQL', 'Excel', 'Pandas'],
      appliedDate: daysAgoIso(18),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://fractal.ai/careers/',
      contactName: 'Sneha Kulkarni',
      contactEmail: 'sneha.k@fractal-demo.ai',
      source: 'Company Careers',
      notes: 'Summer internship offer received! Confirming joining dates around semester exams.',
      activityLog: [
        { label: 'Received official internship offer letter!', kind: 'status', date: daysAgoIso(1) },
        { label: 'Completed SQL window functions & case study round', kind: 'interview', date: daysAgoIso(7) },
      ],
    },
    {
      id: 'job-4',
      user: userId,
      company: 'Zepto',
      role: 'Full Stack Trainee (Node.js & React)',
      status: 'Applied',
      workMode: 'On-site',
      location: 'Mumbai, Maharashtra',
      jobType: 'Internship',
      compensation: '₹35,000 / mo',
      priority: 'High',
      requiredSkills: ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'Redis'],
      appliedDate: daysAgoIso(5),
      followUpDate: daysAgoIso(1),
      interviewDate: null,
      jobUrl: 'https://www.zeptonow.com/careers',
      contactName: 'Arjun Nair',
      contactEmail: 'arjun.nair@zepto-demo.in',
      source: 'Wellfound',
      notes: 'Applied directly to Mumbai Tech team. Follow-up reminder due — send a concise MERN note.',
      activityLog: [
        { label: 'Application viewed on Wellfound', kind: 'note', date: daysAgoIso(3) },
        { label: 'Added to Applied stage', kind: 'created', date: daysAgoIso(5) },
      ],
    },
    {
      id: 'job-5',
      user: userId,
      company: 'Postman',
      role: 'Student Developer Intern — API Tools',
      status: 'Applied',
      workMode: 'Remote',
      location: 'Remote (India)',
      jobType: 'Internship',
      compensation: '₹50,000 / mo',
      priority: 'Medium',
      requiredSkills: ['JavaScript', 'Node.js', 'REST APIs', 'Express.js', 'Git'],
      appliedDate: daysAgoIso(2),
      followUpDate: daysFromNowIso(4),
      interviewDate: null,
      jobUrl: 'https://www.postman.com/company/careers/',
      contactName: 'Aditi Rao',
      contactEmail: 'aditi@postman-demo.com',
      source: 'Company Careers',
      notes: 'Included link to MERN API documentation & JWT auth showcase.',
      activityLog: [{ label: 'Submitted application online', kind: 'created', date: daysAgoIso(2) }],
    },
    {
      id: 'job-6',
      user: userId,
      company: 'Zoho',
      role: 'Web Developer Intern (Frontend & UI)',
      status: 'Applied',
      workMode: 'Hybrid',
      location: 'Chennai / Remote',
      jobType: 'Internship',
      compensation: '₹25,000 / mo',
      priority: 'Medium',
      requiredSkills: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Java'],
      appliedDate: daysAgoIso(1),
      followUpDate: daysFromNowIso(5),
      interviewDate: null,
      jobUrl: 'https://www.zoho.com/careers/',
      contactName: 'Vikram S.',
      contactEmail: 'campus@zoho-demo.com',
      source: 'Campus Drive',
      notes: 'Prepping OOP & Java basics alongside responsive CSS layouts.',
      activityLog: [{ label: 'Registered via campus placement portal', kind: 'created', date: daysAgoIso(1) }],
    },
    {
      id: 'job-7',
      user: userId,
      company: 'CRED',
      role: 'Product Frontend Intern (Interactive UI)',
      status: 'Wishlist',
      workMode: 'On-site',
      location: 'Bengaluru, Karnataka',
      jobType: 'Internship',
      compensation: '₹55,000 / mo',
      priority: 'High',
      requiredSkills: ['React.js', 'JavaScript', 'CSS3', 'Three.js', 'REST APIs'],
      appliedDate: daysAgoIso(0),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://careers.cred.club/',
      contactName: '',
      contactEmail: '',
      source: 'Portfolio Target',
      notes: 'Dream UI engineering team. Polish all 3D portfolio projects first.',
      activityLog: [{ label: 'Saved to Wishlist', kind: 'created', date: daysAgoIso(0) }],
    },
    {
      id: 'job-8',
      user: userId,
      company: 'Infosys Springboard',
      role: 'MERN & Cloud Trainee',
      status: 'Archived',
      workMode: 'Remote',
      location: 'Remote (India)',
      jobType: 'Internship',
      compensation: '₹18,000 / mo',
      priority: 'Low',
      requiredSkills: ['JavaScript', 'MongoDB', 'HTML5', 'CSS3', 'Python'],
      appliedDate: daysAgoIso(28),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://infyspringboard.onwingspan.com/',
      contactName: '',
      contactEmail: '',
      source: 'College Portal',
      notes: 'Completed cohort assessment; keeping archived for reference.',
      activityLog: [{ label: 'Moved from Screening → Archived', kind: 'status', date: daysAgoIso(14) }],
    },
  ];
}

function loadStore() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.jobs)) {
        return parsed;
      }
    }
  } catch {
    // reseed below
  }
  const initial = {
    users: [DEMO_USER_SEED],
    jobs: createDemoJobs(DEMO_USER_SEED.id),
  };
  localStorage.setItem(DB_KEY, JSON.stringify(initial));
  return initial;
}

function saveStore(store) {
  localStorage.setItem(DB_KEY, JSON.stringify(store));
}

function stripPassword(user) {
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}

function normSkill(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9+#]/g, '');
}

function computeMatch(userSkills = [], requiredSkills = []) {
  if (!requiredSkills.length) return { score: 82, matchedSkills: [], missingSkills: [] };
  const normUser = userSkills.map(normSkill);
  const matchedSkills = [];
  const missingSkills = [];
  for (const r of requiredSkills) {
    const rn = normSkill(r);
    const hit = normUser.some((u) => u === rn || (rn.length >= 3 && (u.includes(rn) || rn.includes(u))));
    if (hit) matchedSkills.push(r);
    else missingSkills.push(r);
  }
  return {
    score: Math.round((matchedSkills.length / requiredSkills.length) * 100),
    matchedSkills,
    missingSkills,
  };
}

function enrichJob(job, userSkills) {
  const m = computeMatch(userSkills, job.requiredSkills || []);
  return { ...job, matchScore: m.score, matchedSkills: m.matchedSkills, missingSkills: m.missingSkills };
}

function getActiveUser(store) {
  const uid = localStorage.getItem(SESSION_USER_KEY);
  const user = store.users.find((u) => u.id === uid);
  if (!user) {
    const err = new Error('Please sign in to access your job pipeline.');
    err.status = 401;
    throw err;
  }
  return user;
}

export const localFallbackApi = {
  async health() {
    return {
      ok: true,
      service: 'NextRole 3D (Static Browser Persistence)',
      db: { mode: 'browser-static', label: 'Browser LocalStorage (Static GitHub Pages Mode)' },
      jwt: { usingEphemeralSecret: false },
      uptimeSeconds: 1,
    };
  },

  async demoSignIn() {
    const store = loadStore();
    let demo = store.users.find((u) => u.email === DEMO_USER_SEED.email);
    if (!demo) {
      demo = { ...DEMO_USER_SEED };
      store.users.unshift(demo);
      store.jobs.push(...createDemoJobs(demo.id));
      saveStore(store);
    }
    localStorage.setItem(SESSION_USER_KEY, demo.id);
    return { token: `static-jwt-${demo.id}`, user: stripPassword(demo) };
  },

  async login({ email, password }) {
    const store = loadStore();
    const norm = String(email || '').trim().toLowerCase();
    const user = store.users.find((u) => u.email === norm);
    const validDemo = user?.isDemo && password === 'Avinash@2026';
    if (!user || (!validDemo && user.passwordHash !== password)) {
      throw new Error('Incorrect email or password.');
    }
    localStorage.setItem(SESSION_USER_KEY, user.id);
    return { token: `static-jwt-${user.id}`, user: stripPassword(user) };
  },

  async register(payload) {
    const store = loadStore();
    const email = String(payload.email || '').trim().toLowerCase();
    if (!payload.name || payload.name.trim().length < 2) throw new Error('Name must be at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if (!payload.password || payload.password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (store.users.some((u) => u.email === email)) throw new Error('An account with this email already exists.');

    const newUser = {
      id: `user-${Date.now()}`,
      name: payload.name.trim(),
      email,
      passwordHash: payload.password,
      headline: payload.headline || 'Full Stack Developer',
      location: payload.location || 'Mumbai, India',
      phone: '',
      college: '',
      graduationYear: '',
      cgpa: '',
      skills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      targetRoles: ['Full Stack Intern'],
      weeklyGoal: 6,
      isDemo: false,
    };
    store.users.push(newUser);
    saveStore(store);
    localStorage.setItem(SESSION_USER_KEY, newUser.id);
    return { token: `static-jwt-${newUser.id}`, user: stripPassword(newUser) };
  },

  async me() {
    const store = loadStore();
    const user = getActiveUser(store);
    return { user: stripPassword(user) };
  },

  async updateProfile(payload) {
    const store = loadStore();
    const user = getActiveUser(store);
    Object.assign(user, {
      name: payload.name ?? user.name,
      headline: payload.headline ?? user.headline,
      location: payload.location ?? user.location,
      phone: payload.phone ?? user.phone,
      college: payload.college ?? user.college,
      graduationYear: payload.graduationYear ?? user.graduationYear,
      cgpa: payload.cgpa ?? user.cgpa,
      weeklyGoal: payload.weeklyGoal ?? user.weeklyGoal,
      skills: Array.isArray(payload.skills) ? payload.skills : user.skills,
    });
    saveStore(store);
    return { user: stripPassword(user) };
  },

  async listJobs() {
    const store = loadStore();
    const user = getActiveUser(store);
    const jobs = store.jobs.filter((j) => j.user === user.id).map((j) => enrichJob(j, user.skills));
    return { jobs };
  },

  async getStats() {
    const store = loadStore();
    const user = getActiveUser(store);
    const jobs = store.jobs.filter((j) => j.user === user.id);
    const statusCounts = Object.fromEntries(JOB_STATUSES.map((s) => [s, 0]));
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 86400000;
    const skillFreq = new Map();

    let appliedThisWeek = 0;
    let totalMatch = 0;
    const dueFollowUps = [];
    const upcomingInterviews = [];

    for (const job of jobs) {
      statusCounts[job.status] = (statusCounts[job.status] || 0) + 1;
      const m = computeMatch(user.skills, job.requiredSkills || []);
      totalMatch += m.score;
      (job.requiredSkills || []).forEach((s) => skillFreq.set(s, (skillFreq.get(s) || 0) + 1));
      const appTime = new Date(job.appliedDate).getTime();
      if (!['Wishlist', 'Archived'].includes(job.status) && appTime >= sevenDaysAgo) appliedThisWeek += 1;
      if (job.followUpDate && !['Offer', 'Archived'].includes(job.status)) {
        const diffDays = Math.ceil((new Date(job.followUpDate).getTime() - now) / 86400000);
        if (diffDays <= 3) {
          dueFollowUps.push({
            id: job.id,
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
      if (job.interviewDate && new Date(job.interviewDate).getTime() >= now - 43200000) {
        upcomingInterviews.push({
          id: job.id,
          company: job.company,
          role: job.role,
          interviewDate: job.interviewDate,
          workMode: job.workMode,
          location: job.location,
        });
      }
    }

    const activeCount = jobs.filter((j) => !['Wishlist', 'Archived'].includes(j.status)).length;
    const progressed = statusCounts.Screening + statusCounts.Interview + statusCounts.Offer;
    const weeklySeries = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now - i * 86400000);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 86400000;
      const count = jobs.filter((j) => {
        const t = new Date(j.appliedDate).getTime();
        return t >= dayStart && t < dayEnd && j.status !== 'Wishlist';
      }).length;
      weeklySeries.push({ label: d.toLocaleDateString('en-IN', { weekday: 'short' }), count });
    }

    return {
      total: jobs.length,
      activeCount,
      appliedThisWeek,
      weeklyGoal: user.weeklyGoal || 6,
      responseRate: activeCount ? Math.round((progressed / activeCount) * 100) : 0,
      avgMatchScore: jobs.length ? Math.round(totalMatch / jobs.length) : 0,
      statusCounts,
      weeklySeries,
      topSkills: [...skillFreq.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({ name, count, owned: computeMatch(user.skills, [name]).score === 100 })),
      dueFollowUps: dueFollowUps.slice(0, 4),
      upcomingInterviews: upcomingInterviews.slice(0, 4),
    };
  },

  async createJob(payload) {
    const store = loadStore();
    const user = getActiveUser(store);
    const nowIso = new Date().toISOString();
    const status = JOB_STATUSES.includes(payload.status) ? payload.status : 'Applied';
    const newJob = {
      id: `job-${Date.now()}`,
      user: user.id,
      company: payload.company,
      role: payload.role,
      status,
      workMode: payload.workMode || 'Hybrid',
      location: payload.location || 'Mumbai, India',
      jobType: payload.jobType || 'Internship',
      compensation: payload.compensation || '',
      priority: payload.priority || 'Medium',
      requiredSkills: Array.isArray(payload.requiredSkills) ? payload.requiredSkills : [],
      appliedDate: nowIso,
      followUpDate: status === 'Applied' ? daysFromNowIso(6) : null,
      interviewDate: null,
      jobUrl: payload.jobUrl || '',
      contactName: payload.contactName || '',
      contactEmail: payload.contactEmail || '',
      source: payload.source || 'LinkedIn',
      notes: payload.notes || '',
      activityLog: [{ label: `Added to ${status} stage`, kind: 'created', date: nowIso }],
    };
    store.jobs.unshift(newJob);
    saveStore(store);
    return { job: enrichJob(newJob, user.skills) };
  },

  async updateJob(id, payload) {
    const store = loadStore();
    const user = getActiveUser(store);
    const job = store.jobs.find((j) => j.id === id && j.user === user.id);
    if (!job) throw new Error('Application not found.');
    const prev = job.status;
    Object.assign(job, payload);
    job.activityLog = job.activityLog || [];
    if (payload.status && payload.status !== prev) {
      job.activityLog.unshift({ label: `Moved from ${prev} → ${payload.status}`, kind: 'status', date: new Date().toISOString() });
    }
    if (payload.activityNote) {
      job.activityLog.unshift({ label: payload.activityNote, kind: 'note', date: new Date().toISOString() });
    }
    saveStore(store);
    return { job: enrichJob(job, user.skills) };
  },

  async followUpJob(id) {
    const store = loadStore();
    const user = getActiveUser(store);
    const job = store.jobs.find((j) => j.id === id && j.user === user.id);
    if (!job) throw new Error('Application not found.');
    job.followUpDate = daysFromNowIso(7);
    job.activityLog = job.activityLog || [];
    job.activityLog.unshift({
      label: job.contactName ? `Sent polite follow-up to ${job.contactName}` : 'Sent application follow-up note',
      kind: 'followup',
      date: new Date().toISOString(),
    });
    saveStore(store);
    return { job: enrichJob(job, user.skills) };
  },

  async deleteJob(id) {
    const store = loadStore();
    const user = getActiveUser(store);
    store.jobs = store.jobs.filter((j) => !(j.id === id && j.user === user.id));
    saveStore(store);
    return { deletedId: id };
  },

  async resetDemoJobs() {
    const store = loadStore();
    const user = getActiveUser(store);
    store.jobs = store.jobs.filter((j) => j.user !== user.id).concat(createDemoJobs(user.id));
    saveStore(store);
    return { jobs: store.jobs.filter((j) => j.user === user.id).map((j) => enrichJob(j, user.skills)) };
  },
};
