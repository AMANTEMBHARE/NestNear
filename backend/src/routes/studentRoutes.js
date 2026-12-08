import { Router } from 'express';
import { z } from 'zod';
import * as favoriteController from '../controllers/favoriteController.js';
import * as bookingController from '../controllers/bookingController.js';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../config/constants.js';
import { objectId } from '../validators/common.js';
import { bookingQuerySchema, createBookingSchema, updateBookingStatusSchema } from '../validators/bookingValidators.js';
import { createReviewSchema, updateReviewSchema } from '../validators/reviewValidators.js';

const router = Router();
router.use(authenticate, authorize(ROLES.STUDENT, ROLES.ADMIN));

router.get('/favorites', favoriteController.list);
router.post(
  '/favorites',
  csrfProtection,
  validate(z.object({ body: z.object({ listingId: objectId }) })),
  favoriteController.add
);
router.delete(
  '/favorites/:listingId',
  csrfProtection,
  validate(z.object({ params: z.object({ listingId: objectId }) })),
  favoriteController.remove
);

router.get('/bookings', validate(bookingQuerySchema), bookingController.mine);
router.post('/bookings', csrfProtection, validate(createBookingSchema), bookingController.create);
router.get('/bookings/:id', bookingController.getOne);
router.patch('/bookings/:id', csrfProtection, validate(updateBookingStatusSchema), bookingController.updateStatus);

router.post('/reviews', csrfProtection, validate(createReviewSchema), reviewController.create);
router.patch('/reviews/:id', csrfProtection, validate(updateReviewSchema), reviewController.update);
router.delete('/reviews/:id', csrfProtection, reviewController.remove);

export default router;
