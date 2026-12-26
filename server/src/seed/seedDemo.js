import User from '../models/User.js';
import Job from '../models/Job.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { fileURLToPath } from 'node:url';

const DEMO_EMAIL = 'sahaniavinash96@gmail.com';
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'Avinash@2026';

export const AVINASH_RESUME_PROFILE = {
  name: 'Avinash Sahani',
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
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
  targetRoles: [
    'Full Stack Developer Intern',
    'MERN Stack Trainee',
    'Junior Data Analyst Intern',
  ],
  weeklyGoal: 6,
  isDemo: true,
};

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

function daysFromNow(n) {
  return new Date(Date.now() + n * 24 * 60 * 60 * 1000);
}

export function buildDemoJobs(userId) {
  return [
    {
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
      appliedDate: daysAgo(9),
      followUpDate: daysFromNow(2),
      interviewDate: daysFromNow(2),
      jobUrl: 'https://razorpay.com/jobs/',
      contactName: 'Riya Deshmukh',
      contactEmail: 'riya.talent@razorpay-demo.in',
      source: 'Referral',
      notes:
        'Round 1 DSA + REST API architecture cleared! Round 2 focuses on React state management, JWT auth flows, and MongoDB indexing. Mention NextRole 3D & E-Commerce Razorpay integration.',
      accentColor: '#E85D2A',
      order: 1,
      activityLog: [
        { label: 'Technical Round 2 scheduled in 2 days', kind: 'interview', date: daysAgo(1) },
        { label: 'Moved from Screening → Interview', kind: 'status', date: daysAgo(3) },
        { label: 'Submitted application via college alumni referral', kind: 'created', date: daysAgo(9) },
      ],
    },
    {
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
      appliedDate: daysAgo(6),
      followUpDate: daysFromNow(0),
      interviewDate: null,
      jobUrl: 'https://www.browserstack.com/careers',
      contactName: 'Karan Mehta',
      contactEmail: 'karan.m@browserstack-demo.com',
      source: 'LinkedIn',
      notes:
        'Take-home UI + API responsiveness check submitted. Office is in Vikhroli / Lower Parel Mumbai — zero relocation needed!',
      accentColor: '#D97706',
      order: 2,
      activityLog: [
        { label: 'Completed online coding assessment (94/100)', kind: 'note', date: daysAgo(2) },
        { label: 'Moved from Applied → Screening', kind: 'status', date: daysAgo(4) },
        { label: 'Added to Applied stage', kind: 'created', date: daysAgo(6) },
      ],
    },
    {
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
      appliedDate: daysAgo(18),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://fractal.ai/careers/',
      contactName: 'Sneha Kulkarni',
      contactEmail: 'sneha.k@fractal-demo.ai',
      source: 'Company Careers',
      notes:
        'Summer internship offer received! Asked for 5 days to confirm joining dates around university semester exams (Pravin Rohidas Patil College, May/June break).',
      accentColor: '#059669',
      order: 3,
      activityLog: [
        { label: 'Received official internship offer letter!', kind: 'status', date: daysAgo(1) },
        { label: 'Completed SQL window functions & case study round', kind: 'interview', date: daysAgo(7) },
        { label: 'Added to Applied stage', kind: 'created', date: daysAgo(18) },
      ],
    },
    {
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
      appliedDate: daysAgo(5),
      followUpDate: daysAgo(1),
      interviewDate: null,
      jobUrl: 'https://www.zeptonow.com/careers',
      contactName: 'Arjun Nair',
      contactEmail: 'arjun.nair@zepto-demo.in',
      source: 'Wellfound',
      notes:
        'Applied directly to Mumbai Tech team. Follow-up reminder due — send a concise note highlighting MERN + REST API speed.',
      accentColor: '#2563EB',
      order: 4,
      activityLog: [
        { label: 'Application viewed on Wellfound', kind: 'note', date: daysAgo(3) },
        { label: 'Added to Applied stage', kind: 'created', date: daysAgo(5) },
      ],
    },
    {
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
      appliedDate: daysAgo(2),
      followUpDate: daysFromNow(4),
      interviewDate: null,
      jobUrl: 'https://www.postman.com/company/careers/',
      contactName: 'Aditi Rao',
      contactEmail: 'aditi@postman-demo.com',
      source: 'Company Careers',
      notes: 'Included link to my MERN API documentation & JWT auth showcase.',
      accentColor: '#2563EB',
      order: 5,
      activityLog: [{ label: 'Submitted application online', kind: 'created', date: daysAgo(2) }],
    },
    {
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
      appliedDate: daysAgo(1),
      followUpDate: daysFromNow(5),
      interviewDate: null,
      jobUrl: 'https://www.zoho.com/careers/',
      contactName: 'Vikram S.',
      contactEmail: 'campus@zoho-demo.com',
      source: 'Campus Drive',
      notes: 'Prepping OOP & Java basics alongside responsive CSS layouts.',
      accentColor: '#2563EB',
      order: 6,
      activityLog: [{ label: 'Registered via campus placement portal', kind: 'created', date: daysAgo(1) }],
    },
    {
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
      appliedDate: daysAgo(0),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://careers.cred.club/',
      contactName: '',
      contactEmail: '',
      source: 'Portfolio Target',
      notes:
        'Dream UI engineering team. Polish all 3D portfolio projects first, then send tailored Loom walkthrough + resume.',
      accentColor: '#7C3AED',
      order: 7,
      activityLog: [{ label: 'Saved to Wishlist — polishing portfolio demo first', kind: 'created', date: daysAgo(0) }],
    },
    {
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
      appliedDate: daysAgo(28),
      followUpDate: null,
      interviewDate: null,
      jobUrl: 'https://infyspringboard.onwingspan.com/',
      contactName: '',
      contactEmail: '',
      source: 'College Portal',
      notes: 'Completed cohort assessment; keeping archived for reference.',
      accentColor: '#64748B',
      order: 8,
      activityLog: [
        { label: 'Moved from Screening → Archived', kind: 'status', date: daysAgo(14) },
        { label: 'Added to Applied stage', kind: 'created', date: daysAgo(28) },
      ],
    },
  ];
}

export async function resetDemoJobsForUser(userId) {
  await Job.deleteMany({ user: userId });
  await Job.insertMany(buildDemoJobs(userId));
}

export async function ensureDemoUser() {
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create(AVINASH_RESUME_PROFILE);
    await Job.insertMany(buildDemoJobs(user._id));
    return user;
  }

  const jobCount = await Job.countDocuments({ user: user._id });
  if (jobCount === 0) {
    await Job.insertMany(buildDemoJobs(user._id));
  }
  return user;
}

const isDirectExecution = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectExecution) {
  (async () => {
    try {
      const dbInfo = await connectDatabase();
      const user = await ensureDemoUser();
      await resetDemoJobsForUser(user._id);
      console.log(`Seeded demo account (${user.email}) on ${dbInfo.label}`);
    } finally {
      await disconnectDatabase();
    }
  })();
}
