import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { getEnv } from '../config/env.js';

const pathsFile = new URL('./paths.yaml', import.meta.url);

export function buildSwaggerSpec() {
  const env = getEnv();
  return {
    openapi: '3.0.3',
    info: {
      title: 'NestNear API',
      version: '1.0.0',
      description:
        'Student relocation platform API. Amounts are accepted as INR (rupees) in request bodies and stored internally as paise. Currency is INR.',
    },
    servers: [{ url: `${env.APP_URL}/api/v1` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        csrf: { type: 'apiKey', in: 'header', name: 'X-CSRF-Token' },
      },
    },
    tags: [
      { name: 'Auth' },
      { name: 'Listings' },
      { name: 'Student' },
      { name: 'Provider' },
      { name: 'Notifications' },
      { name: 'Admin' },
      { name: 'Health' },
    ],
    paths: parse(readFileSync(pathsFile, 'utf8')),
  };
}
