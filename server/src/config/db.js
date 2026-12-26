import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;
let connectionInfo = {
  mode: 'disconnected',
  label: 'Disconnected',
};

export function getDbInfo() {
  return connectionInfo;
}

export async function connectDatabase() {
  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri) {
    await mongoose.connect(configuredUri, {
      serverSelectionTimeoutMS: 8000,
    });
    const isAtlas = configuredUri.includes('mongodb+srv://') || configuredUri.includes('mongodb.net');
    connectionInfo = {
      mode: isAtlas ? 'atlas' : 'external',
      label: isAtlas ? 'MongoDB Atlas' : 'External MongoDB',
    };
    return connectionInfo;
  }

  // Try a local MongoDB daemon first if already running on default port
  const localUri = 'mongodb://127.0.0.1:27017/nextrole';
  try {
    await mongoose.connect(localUri, {
      serverSelectionTimeoutMS: 1200,
    });
    connectionInfo = {
      mode: 'local',
      label: 'Local MongoDB (27017)',
    };
    return connectionInfo;
  } catch {
    await mongoose.disconnect().catch(() => {});
  }

  // Start embedded MongoDB with persistent WiredTiger storage inside server/.mongo-data
  const dbPath = path.resolve(__dirname, '../../.mongo-data');
  const cacheDir = path.resolve(__dirname, '../../node_modules/.cache/mongodb-memory-server');
  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });

  const binaryOptions = { downloadDir: cacheDir };
  try {
    const cachedFiles = fs.readdirSync(cacheDir);
    const cachedMongod = cachedFiles.find((f) => f.startsWith('mongod-'));
    if (cachedMongod) {
      binaryOptions.systemBinary = path.join(cacheDir, cachedMongod);
    }
  } catch {
    // Let mongodb-memory-server locate/download binary automatically
  }

  try {
    memoryServer = await MongoMemoryServer.create({
      binary: binaryOptions,
      instance: {
        dbName: 'nextrole',
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    const uri = memoryServer.getUri('nextrole');
    await mongoose.connect(uri);
    connectionInfo = {
      mode: 'embedded-persistent',
      label: 'Embedded MongoDB (Persistent Local)',
    };
    return connectionInfo;
  } catch {
    // Fallback to clean in-memory instance if local lock/storage fails
    memoryServer = await MongoMemoryServer.create({
      binary: binaryOptions,
      instance: { dbName: 'nextrole' },
    });
    const uri = memoryServer.getUri('nextrole');
    await mongoose.connect(uri);
    connectionInfo = {
      mode: 'embedded-memory',
      label: 'Embedded MongoDB (In-Memory)',
    };
    return connectionInfo;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
}
