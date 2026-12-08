import { Router } from 'express';
import { z } from 'zod';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/authenticate.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validate } from '../middleware/validate.js';
import { objectId } from '../validators/common.js';

const router = Router();
router.post(
  '/',
  authenticate,
  csrfProtection,
  validate(
    z.object({
      body: z.object({
        targetType: z.enum(['listing', 'review', 'user']),
        targetId: objectId,
        reason: z.string().min(4).max(200),
        details: z.string().max(1000).optional(),
      }),
    })
  ),
  adminController.createReport
);

export default router;
