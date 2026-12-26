import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please sign in to access your job pipeline.' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing authentication token.' });
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists. Please sign in again.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    const isExpired = err?.name === 'TokenExpiredError';
    return res.status(401).json({
      message: isExpired
        ? 'Your session expired. Please sign in again.'
        : 'Invalid session token. Please sign in again.',
    });
  }
}
