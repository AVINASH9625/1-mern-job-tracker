import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

let runtimeSecret = process.env.JWT_SECRET?.trim();
let usingEphemeralSecret = false;

if (!runtimeSecret) {
  // Generate a process-local random secret for local development only when JWT_SECRET is unset.
  runtimeSecret = crypto.randomBytes(48).toString('hex');
  usingEphemeralSecret = true;
}

export function getJwtSecretStatus() {
  return { usingEphemeralSecret };
}

export function signToken(userId) {
  return jwt.sign({ id: userId.toString() }, runtimeSecret, {
    expiresIn: '7d',
    issuer: 'nextrole-api',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, runtimeSecret, {
    issuer: 'nextrole-api',
  });
}
