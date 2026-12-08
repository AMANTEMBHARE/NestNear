import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authenticate.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();
router.use(authenticate);
router.get('/', notificationController.list);
router.patch('/read-all', csrfProtection, notificationController.markAll);
router.patch('/:id/read', csrfProtection, notificationController.markOne);

export default router;
