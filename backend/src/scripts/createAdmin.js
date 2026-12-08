import { loadEnv, getEnv } from '../config/env.js';
import { connectDb, disconnectDb } from '../config/db.js';
import { createAdminAccount } from '../services/authService.js';
import { logger } from '../config/logger.js';

loadEnv();

async function main() {
  const env = getEnv();
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running create-admin');
  }
  await connectDb();
  const admin = await createAdminAccount({
    name: env.ADMIN_NAME || 'Administrator',
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  });
  logger.info({ email: admin.email, id: admin._id.toString() }, 'Admin account ready');
  await disconnectDb();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
