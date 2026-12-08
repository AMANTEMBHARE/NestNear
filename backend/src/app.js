import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import mongoose from 'mongoose';
import { getEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { writeLimiter } from './middleware/rateLimiters.js';
import { buildSwaggerSpec } from './docs/swagger.js';
import authRoutes from './routes/authRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

export function createApp() {
  const env = getEnv();
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  const origins = env.FRONTEND_ORIGIN.split(',').map((s) => s.trim());
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || origins.includes(origin)) return cb(null, true);
        return cb(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(writeLimiter);

  app.use((req, _res, next) => {
    logger.debug?.({ method: req.method, url: req.originalUrl });
    next();
  });

  const uploadAbs = path.resolve(env.UPLOAD_DIR);
  app.use('/uploads', express.static(uploadAbs));

  app.get('/api/v1/health', (_req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.status(ready ? 200 : 503).json({
      success: ready,
      message: 'NestNear API',
      data: {
        status: ready ? 'ok' : 'unavailable',
        db: ready ? 'connected' : 'disconnected',
        currency: env.CURRENCY,
        env: env.NODE_ENV,
      },
    });
  });

  if (env.NODE_ENV !== 'production') {
    const spec = buildSwaggerSpec();
    app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(spec));
    app.get('/api/v1/docs.json', (_req, res) => res.json(spec));
  }

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/listings', listingRoutes);
  app.use('/api/v1/provider', providerRoutes);
  app.use('/api/v1/student', studentRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/reports', reportRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
