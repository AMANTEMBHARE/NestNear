import mongoose from 'mongoose';
import { getEnv } from './env.js';
import { logger } from './logger.js';
import * as models from '../models/index.js';

export async function connectDb() {
  const { MONGODB_URI, NODE_ENV } = getEnv();
  mongoose.set('strictQuery', true);
  await mongoose.connect(MONGODB_URI, {
    autoIndex: NODE_ENV !== 'production',
  });
  if (NODE_ENV === 'production') {
    await Promise.all(Object.values(models).map((model) => model.createIndexes()));
  }
  logger.info('MongoDB ready');
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
