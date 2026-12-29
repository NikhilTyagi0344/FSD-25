import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import fs from 'node:fs';
import helmet from 'helmet';
import path from 'node:path';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'node:url';

import { env } from './config/env.js';
import { isDatabaseConnected } from './config/db.js';
import { verifyCsrf } from './middleware/csrfMiddleware.js';
import { errorHandler, notFoundApiHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import opportunityRoutes from './routes/opportunityRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import savedRoutes from './routes/savedRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  // Trust Render / reverse proxy headers so secure cookies and rate limiters work properly
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          frameSrc: ["'self'", 'blob:'],
          objectSrc: ["'self'", 'blob:'],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  const allowedOrigins = new Set([
    env.CLIENT_URL,
    'http://localhost:5175',
    'http://127.0.0.1:5175',
  ]);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(cookieParser(env.COOKIE_SECRET));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (!env.isTest) {
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 600,
      standardHeaders: true,
      legacyHeaders: false,
    });
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many authentication attempts. Please try again shortly.',
      },
    });
    app.use('/api', apiLimiter);
    app.use('/api/auth/login', authLimiter);
    app.use('/api/auth/admin/login', authLimiter);
    app.use('/api/auth/register', authLimiter);
  }

  // Public health check endpoint
  app.get('/api/health', (_req, res) => {
    const dbReady = isDatabaseConnected();
    res.status(dbReady ? 200 : 503).json({
      success: dbReady,
      status: dbReady ? 'healthy' : 'degraded',
      service: 'InternTrack API',
      database: dbReady ? 'connected' : 'disconnected',
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  // Enforce double-submit CSRF token check across API mutations
  app.use('/api', verifyCsrf);

  // Domain API routers
  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/companies', companyRoutes);
  app.use('/api/opportunities', opportunityRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/saved', savedRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/admin', adminRoutes);

  // Unknown API routes always return structured JSON errors
  app.use('/api/*', notFoundApiHandler);

  // Serve built React SPA in production (single-origin deployment on Render)
  const clientDistDir = path.resolve(__dirname, '../client/dist');
  const indexHtmlPath = path.join(clientDistDir, 'index.html');

  if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(indexHtmlPath);
    });
  }

  app.use(errorHandler);
  return app;
}
