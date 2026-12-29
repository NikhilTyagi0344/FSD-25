import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from InternTrack/.env if present (development convenience)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';
const isTest = NODE_ENV === 'test';

function requireInProduction(name, fallback) {
  const value = process.env[name];
  if (isProduction) {
    if (!value || value.startsWith('replace-with-')) {
      throw new Error(`Missing required production environment variable: ${name}`);
    }
    return value;
  }
  return value || fallback;
}

export const env = {
  NODE_ENV,
  isProduction,
  isTest,
  PORT: Number(process.env.PORT || 5002),
  MONGO_URI: requireInProduction(
    'MONGO_URI',
    isTest ? 'mongodb://127.0.0.1:27017/interntrack_test' : 'mongodb://127.0.0.1:27017/interntrack'
  ),
  JWT_SECRET: requireInProduction('JWT_SECRET', 'interntrack-dev-jwt-secret-change-me'),
  COOKIE_SECRET: requireInProduction('COOKIE_SECRET', 'interntrack-dev-cookie-secret-change-me'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5175',
  CSRF_ENABLED: (process.env.CSRF_ENABLED || 'true').toLowerCase() === 'true',
  MAX_RESUME_SIZE_MB: Number(process.env.MAX_RESUME_SIZE_MB || 2),
  get MAX_RESUME_SIZE_BYTES() {
    return this.MAX_RESUME_SIZE_MB * 1024 * 1024;
  },
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@interntrack.edu',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  AUTO_SEED_IF_EMPTY: (process.env.AUTO_SEED_IF_EMPTY || 'false').toLowerCase() === 'true',
};
