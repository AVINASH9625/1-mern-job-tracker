import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { connectDatabase, disconnectDatabase, getDbInfo } from './config/db.js';
import { getJwtSecretStatus } from './utils/jwt.js';
import { ensureDemoUser } from './seed/seedDemo.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const startTime = Date.now();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

const allowedOrigin = process.env.CLIENT_URL?.trim();
app.use(
  cors({
    origin: allowedOrigin ? [allowedOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'] : true,
    credentials: true,
  })
);

app.use(express.json({ limit: '250kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please pause a minute and try again.' },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'NextRole MERN Job Tracker API',
    db: getDbInfo(),
    jwt: getJwtSecretStatus(),
    uptimeSeconds: Math.round((Date.now() - startTime) / 1000),
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/jobs', apiLimiter, jobRoutes);

// Serve built React frontend when available
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[NextRole API Error]', err);
  if (err?.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors || {})[0]?.message || 'Invalid data provided.';
    return res.status(400).json({ message: firstMsg });
  }
  return res.status(err?.status || 500).json({
    message: err?.message || 'Something went wrong on the server.',
  });
});

let serverInstance = null;

async function startServer() {
  const dbInfo = await connectDatabase();
  const demoUser = await ensureDemoUser();
  const jwtStatus = getJwtSecretStatus();

  serverInstance = app.listen(PORT, () => {
    console.log(`\nNextRole MERN API running on http://localhost:${PORT}`);
    console.log(`Database : ${dbInfo.label}`);
    console.log(`Demo User: ${demoUser.email} (ready for 1-click Demo Sign In)`);
    if (jwtStatus.usingEphemeralSecret) {
      console.log('JWT Note : Using ephemeral local dev secret (set JWT_SECRET in .env for production).');
    }
  });
}

async function shutdown(signal) {
  console.log(`\nReceived ${signal}, shutting down cleanly...`);
  if (serverInstance) {
    await new Promise((resolve) => serverInstance.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Failed to start NextRole API:', err);
  process.exit(1);
});
