import { Router } from 'express';
import { z } from 'zod';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validate } from '../middleware/validate.js';
import { ROLES, LISTING_STATUS, PROVIDER_VERIFICATION, REPORT_STATUS } from '../config/constants.js';
import { objectId } from '../validators/common.js';

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/stats', adminController.stats);
router.get('/users', adminController.listUsers);
router.patch(
  '/users/:id/active',
  csrfProtection,
  validate(z.object({ params: z.object({ id: objectId }), body: z.object({ isActive: z.boolean() }) })),
  adminController.setUserActive
);
router.patch(
  '/providers/:id/verify',
  csrfProtection,
  validate(
    z.object({
      params: z.object({ id: objectId }),
      body: z.object({
        status: z.enum(Object.values(PROVIDER_VERIFICATION)),
        note: z.string().max(300).optional(),
      }),
    })
  ),
  adminController.verifyProvider
);
router.get('/listings', adminController.listListings);
router.patch(
  '/listings/:id/moderate',
  csrfProtection,
  validate(
    z.object({
      params: z.object({ id: objectId }),
      body: z.object({ status: z.enum(Object.values(LISTING_STATUS)) }),
    })
  ),
  adminController.moderateListing
);
router.get('/bookings', adminController.listBookings);
router.get('/reviews', adminController.listReviews);
router.patch(
  '/reviews/:id/hide',
  csrfProtection,
  validate(z.object({ params: z.object({ id: objectId }), body: z.object({ isHidden: z.boolean() }) })),
  adminController.hideReview
);
router.get('/reports', adminController.listReports);
router.patch(
  '/reports/:id',
  csrfProtection,
  validate(
    z.object({
      params: z.object({ id: objectId }),
      body: z.object({
        status: z.enum(Object.values(REPORT_STATUS)),
        adminNote: z.string().max(500).optional(),
      }),
    })
  ),
  adminController.resolveReport
);

export default router;
