import pino from 'pino';
import { getEnv } from './env.js';

export function createLogger() {
  const env = getEnv();
  const pretty = env.NODE_ENV !== 'production' && env.NODE_ENV !== 'test';
  return pino({
    level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
    ...(pretty
      ? {
          transport: {
            target: 'pino-pretty',
            options: { colorize: true, translateTime: 'SYS:standard' },
          },
        }
      : {}),
  });
}

export const logger = (() => {
  try {
    return createLogger();
  } catch {
    return pino({ level: 'info' });
  }
})();
