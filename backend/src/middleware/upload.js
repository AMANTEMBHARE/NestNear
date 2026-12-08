import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { getEnv } from '../config/env.js';
import { BadRequestError } from '../utils/AppError.js';

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function listingUpload() {
  const env = getEnv();
  const dest = path.resolve(env.UPLOAD_DIR, 'listings');
  fs.mkdirSync(dest, { recursive: true });
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `${req.params.id}-${Date.now()}${ext}`);
    },
  });
  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 6 },
    fileFilter: (_req, file, cb) => {
      if (!allowed.has(file.mimetype)) {
        return cb(new BadRequestError('Only JPEG, PNG and WebP images are allowed'));
      }
      cb(null, true);
    },
  });
}
