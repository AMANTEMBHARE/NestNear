import { Router } from 'express';
import * as listingController from '../controllers/listingController.js';
import * as bookingController from '../controllers/bookingController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { csrfProtection } from '../middleware/csrf.js';
import { listingUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../config/constants.js';
import { createListingSchema, listingIdParam, updateListingSchema } from '../validators/listingValidators.js';
import { bookingQuerySchema, updateBookingStatusSchema } from '../validators/bookingValidators.js';

const router = Router();
router.use(authenticate, authorize(ROLES.PROVIDER, ROLES.ADMIN));

router.get('/listings', listingController.mine);
router.get('/listings/:id', validate(listingIdParam), listingController.getOneForProvider);
router.post('/listings', csrfProtection, validate(createListingSchema), listingController.create);
router.patch('/listings/:id', csrfProtection, validate(updateListingSchema), listingController.update);
router.delete('/listings/:id', csrfProtection, validate(listingIdParam), listingController.remove);
router.post(
  '/listings/:id/photos',
  csrfProtection,
  validate(listingIdParam),
  listingUpload().array('photos', 6),
  listingController.addPhotos
);

router.get('/bookings', validate(bookingQuerySchema), bookingController.providerList);
router.patch('/bookings/:id', csrfProtection, validate(updateBookingStatusSchema), bookingController.updateStatus);

export default router;
