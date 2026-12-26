import { Router } from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { signToken } from '../utils/jwt.js';
import { pickAllowedFields, sanitizeStringArray } from '../utils/sanitize.js';
import { ensureDemoUser } from '../seed/seedDemo.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, [
      'name',
      'email',
      'password',
      'headline',
      'location',
      'skills',
      'targetRoles',
      'weeklyGoal',
    ]);

    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const password = typeof payload.password === 'string' ? payload.password : '';

    if (name.length < 2) {
      return res.status(400).json({ message: 'Please enter your name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Try signing in instead.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      headline: typeof payload.headline === 'string' && payload.headline.trim()
        ? payload.headline.trim().slice(0, 120)
        : 'Full Stack Developer',
      location: typeof payload.location === 'string' && payload.location.trim()
        ? payload.location.trim().slice(0, 80)
        : 'Mumbai, India',
      skills: Array.isArray(payload.skills) && payload.skills.length > 0
        ? sanitizeStringArray(payload.skills)
        : ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      targetRoles: Array.isArray(payload.targetRoles) && payload.targetRoles.length > 0
        ? sanitizeStringArray(payload.targetRoles, 10, 50)
        : ['Full Stack Intern', 'Frontend Developer'],
      weeklyGoal: Number.isFinite(Number(payload.weeklyGoal))
        ? Math.min(35, Math.max(1, Number(payload.weeklyGoal)))
        : 6,
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, ['email', 'password']);
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const password = typeof payload.password === 'string' ? payload.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Both email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const token = signToken(user._id);
    return res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.post('/demo', async (_req, res, next) => {
  try {
    const demoUser = await ensureDemoUser();
    const token = signToken(demoUser._id);
    return res.json({ token, user: demoUser.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', protect, (req, res) => {
  return res.json({ user: req.user.toSafeObject() });
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body, [
      'name',
      'headline',
      'location',
      'phone',
      'college',
      'graduationYear',
      'cgpa',
      'skills',
      'targetRoles',
      'weeklyGoal',
    ]);

    if (typeof payload.name === 'string') {
      const trimmed = payload.name.trim();
      if (trimmed.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      req.user.name = trimmed.slice(0, 80);
    }
    if (typeof payload.headline === 'string') req.user.headline = payload.headline.trim().slice(0, 120);
    if (typeof payload.location === 'string') req.user.location = payload.location.trim().slice(0, 80);
    if (typeof payload.phone === 'string') req.user.phone = payload.phone.trim().slice(0, 30);
    if (typeof payload.college === 'string') req.user.college = payload.college.trim().slice(0, 140);
    if (typeof payload.graduationYear === 'string') req.user.graduationYear = payload.graduationYear.trim().slice(0, 30);
    if (typeof payload.cgpa === 'string') req.user.cgpa = payload.cgpa.trim().slice(0, 20);
    if (Array.isArray(payload.skills)) req.user.skills = sanitizeStringArray(payload.skills, 30, 40);
    if (Array.isArray(payload.targetRoles)) req.user.targetRoles = sanitizeStringArray(payload.targetRoles, 12, 50);
    if (payload.weeklyGoal !== undefined) {
      const goal = Number(payload.weeklyGoal);
      if (Number.isFinite(goal)) {
        req.user.weeklyGoal = Math.min(35, Math.max(1, Math.round(goal)));
      }
    }

    await req.user.save();
    return res.json({ user: req.user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

export default router;
