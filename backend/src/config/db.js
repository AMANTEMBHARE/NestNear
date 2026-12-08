import mongoose from 'mongoose';
import { getEnv } from './env.js';
import { logger } from './logger.js';

export async function connectDb() {
  const { MONGODB_URI, NODE_ENV } = getEnv();
  mongoose.set('strictQuery', true);
  await mongoose.connect(MONGODB_URI, {
    autoIndex: NODE_ENV !== 'production',
  });
  logger.info({ uri: MONGODB_URI.replace(/\/\/.*@/, '//***@') }, 'MongoDB connected');
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
